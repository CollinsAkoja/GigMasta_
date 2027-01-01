// Supabase Edge Function: paystack-webhook
// Deploy with: supabase functions deploy paystack-webhook --no-verify-jwt
// Verifies x-paystack-signature (HMAC-SHA512), rejects duplicates, marks transactions verified,
// grants separate music/store entitlements, and appends immutable musician_earnings ledger rows.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const PAYSTACK_SECRET = Deno.env.get('PAYSTACK_SECRET_KEY') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

async function verifySignature(rawBody: string, signature: string): Promise<boolean> {
  if (!PAYSTACK_SECRET || !signature) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(PAYSTACK_SECRET),
    { name: 'HMAC', hash: 'SHA-512' },
    false,
    ['sign']
  );
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode(rawBody));
  const computed = Array.from(new Uint8Array(mac))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  if (computed.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < computed.length; i++) {
    diff |= computed.charCodeAt(i) ^ signature.charCodeAt(i);
  }
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });

  const rawBody = await req.text();
  const signature = req.headers.get('x-paystack-signature') ?? '';
  const valid = await verifySignature(rawBody, signature);
  if (!valid) return new Response('Invalid signature', { status: 401 });

  const payload = JSON.parse(rawBody);
  const eventType = String(payload?.event ?? 'unknown');
  const reference = String(payload?.data?.reference ?? '');
  const eventId = `${eventType}:${payload?.data?.id ?? reference}`;

  const adminClient = createClient(SUPABASE_URL, SERVICE_KEY);

  // Reject duplicate webhook deliveries via unique event_id constraint.
  const { error: logErr } = await adminClient.from('payment_webhook_events').insert({
    gateway: 'paystack',
    event_id: eventId,
    reference: reference || null,
    event_type: eventType,
    payload,
  });
  if (logErr) {
    if (logErr.code === '23505') return Response.json({ ok: true, duplicate: true });
    return Response.json({ error: logErr.message }, { status: 500 });
  }

  if (eventType !== 'charge.success' || !reference) {
    return Response.json({ ok: true });
  }

  const { data: txn } = await adminClient
    .from('payment_transactions')
    .update({ status: 'verified' })
    .eq('reference', reference)
    .select('user_id, amount_ngn, purpose, related_id, commission_pct')
    .maybeSingle();

  if (!txn) return Response.json({ ok: true, warning: 'transaction_not_found' });

  const gross = Number(txn.amount_ngn ?? 0);
  const commPct = Number(txn.commission_pct ?? (txn.purpose === 'booking' ? 10 : 20));
  const commAmount = Math.round((gross * commPct) / 100);

  // Grant independent entitlement / order & append immutable earnings rows.
  if (txn.purpose === 'track_purchase' && txn.related_id) {
    await adminClient.from('music_access_entitlements').upsert(
      {
        user_id: txn.user_id,
        entitlement_type: 'single_track',
        track_id: txn.related_id,
        payment_reference: reference,
        expires_at: null,
      },
      { onConflict: 'user_id,track_id,entitlement_type' }
    );

    const { data: track } = await adminClient
      .from('music_tracks')
      .select('artist_id, title')
      .eq('id', txn.related_id)
      .maybeSingle();

    if (track?.artist_id) {
      await adminClient.from('musician_earnings').insert([
        {
          musician_id: track.artist_id,
          payment_reference: reference,
          entry_type: 'credit',
          amount_ngn: gross,
          status: 'available',
          note: `Single-track sale: ${track.title}`,
        },
        {
          musician_id: track.artist_id,
          payment_reference: reference,
          entry_type: 'commission_debit',
          amount_ngn: commAmount,
          status: 'available',
          note: `Platform fee (${commPct}%)`,
        },
      ]);
    }
  } else if (txn.purpose === 'weekly_subscription') {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    await adminClient.from('music_access_entitlements').insert({
      user_id: txn.user_id,
      entitlement_type: 'platform_subscription',
      plan_id: 'weekly_listen',
      payment_reference: reference,
      expires_at: expiresAt,
    });
  } else if (txn.purpose === 'store_asset' && txn.related_id) {
    const { data: product } = await adminClient
      .from('digital_products')
      .select('creator_id, title, license_tier')
      .eq('id', txn.related_id)
      .maybeSingle();

    if (product) {
      await adminClient.from('product_orders').upsert(
        {
          buyer_id: txn.user_id,
          product_id: txn.related_id,
          payment_reference: reference,
          license_tier: product.license_tier,
        },
        { onConflict: 'buyer_id,product_id' }
      );
      await adminClient.from('musician_earnings').insert([
        {
          musician_id: product.creator_id,
          payment_reference: reference,
          entry_type: 'credit',
          amount_ngn: gross,
          status: 'available',
          note: `Creator store sale: ${product.title}`,
        },
        {
          musician_id: product.creator_id,
          payment_reference: reference,
          entry_type: 'commission_debit',
          amount_ngn: commAmount,
          status: 'available',
          note: `Platform fee (${commPct}%)`,
        },
      ]);
    }
  } else if (txn.purpose === 'booking' && txn.related_id) {
    const { data: booking } = await adminClient
      .from('bookings')
      .select('id, musician_id, reference')
      .eq('id', txn.related_id)
      .maybeSingle();

    if (booking?.musician_id) {
      await adminClient
        .from('bookings')
        .update({ status: 'confirmed' })
        .eq('id', booking.id);
      await adminClient.from('booking_status_history').insert({
        booking_id: booking.id,
        status: 'confirmed',
        note: `Verified Paystack payment (${reference})`,
      });
      await adminClient.from('musician_earnings').insert([
        {
          musician_id: booking.musician_id,
          payment_reference: reference,
          entry_type: 'credit',
          amount_ngn: gross,
          status: 'pending',
          note: `Booking held (${booking.reference})`,
        },
        {
          musician_id: booking.musician_id,
          payment_reference: reference,
          entry_type: 'commission_debit',
          amount_ngn: commAmount,
          status: 'pending',
          note: `Platform fee (${commPct}%)`,
        },
      ]);
    }
  }

  return Response.json({ ok: true });
});
