// Supabase Edge Function: paystack-initialize
// Deploy with: supabase functions deploy paystack-initialize
// Secrets required: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, PAYSTACK_SECRET_KEY

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const PAYSTACK_SECRET = Deno.env.get('PAYSTACK_SECRET_KEY') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }
  if (!PAYSTACK_SECRET || !SERVICE_KEY) {
    return Response.json({ error: 'Server payment secrets not configured.' }, { status: 503 });
  }

  const authHeader = req.headers.get('Authorization') ?? '';
  const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: authErr } = await userClient.auth.getUser();
  if (authErr || !userData.user?.email) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const reference = String(body.reference ?? '').trim();
  const idempotencyKey = (req.headers.get('Idempotency-Key') ?? reference).trim();
  const amountNgn = Math.round(Number(body.amountNgn ?? 0));
  const purpose = String(body.purpose ?? 'booking');
  const relatedId = String(body.relatedId ?? '');

  if (!reference || amountNgn <= 0) {
    return Response.json({ error: 'Valid reference and positive amountNgn required.' }, { status: 400 });
  }

  const adminClient = createClient(SUPABASE_URL, SERVICE_KEY);

  // Idempotent insert: prevent duplicate transaction initialization.
  const { error: insertErr } = await adminClient.from('payment_transactions').insert({
    reference,
    idempotency_key: idempotencyKey,
    user_id: userData.user.id,
    amount_ngn: amountNgn,
    purpose,
    related_id: relatedId,
    gateway: 'paystack',
    status: 'pending',
  });
  if (insertErr && insertErr.code !== '23505') {
    return Response.json({ error: insertErr.message }, { status: 500 });
  }

  const paystackRes = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: userData.user.email,
      amount: amountNgn * 100, // kobo
      reference,
      metadata: { purpose, relatedId, userId: userData.user.id },
    }),
  });

  const paystackData = await paystackRes.json();
  if (!paystackRes.ok || !paystackData?.data?.authorization_url) {
    return Response.json({ error: paystackData?.message ?? 'Paystack init failed' }, { status: 502 });
  }

  return Response.json({
    authorizationUrl: paystackData.data.authorization_url,
    reference,
  });
});
