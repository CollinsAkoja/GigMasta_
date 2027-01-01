/**
 * Client-side Paystack contract ONLY.
 * Never store Paystack secret keys in the mobile app — initialize & verify
 * transactions via a Supabase Edge Function or backend API with idempotency keys
 * and webhook signature verification (SRS Sec. 9.4).
 */
export interface InitPaymentInput {
  reference: string;
  amountNgn: number;
  purpose: 'booking' | 'track_purchase' | 'weekly_subscription' | 'store_asset';
  relatedId: string;
}

export interface InitPaymentResult {
  authorizationUrl: string;
  reference: string;
}

export async function initializePayment(input: InitPaymentInput): Promise<InitPaymentResult> {
  const baseUrl = process.env.EXPO_PUBLIC_API_URL;
  if (!baseUrl) {
    throw new Error('Set EXPO_PUBLIC_API_URL to your backend / Supabase Edge Function endpoint.');
  }
  const res = await fetch(`${baseUrl}/api/v1/payments/initialize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': input.reference },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error('Payment initialization failed');
  return res.json();
}
