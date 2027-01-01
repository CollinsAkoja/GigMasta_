export const BOOKING_COMMISSION_PCT = 10;
export const DIGITAL_COMMISSION_PCT = 20;
export const SINGLE_TRACK_PRICE_NGN = 500;
export const WEEKLY_PASS_PRICE_NGN = 300;
export const MIN_WITHDRAWAL_NGN = 5000;

export function calculateSplit(grossNgn: number, commissionPct: number) {
  if (!Number.isFinite(grossNgn) || grossNgn < 0) {
    throw new Error('Gross amount must be a non-negative number.');
  }
  const commission = Math.round((grossNgn * commissionPct) / 100);
  return { gross: Math.round(grossNgn), commission, net: Math.round(grossNgn) - commission };
}

export function isValidExternalUrl(url: string): boolean {
  return /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(url.trim());
}

export function canRequestWithdrawal(availableNgn: number, requestedNgn: number): boolean {
  return (
    Number.isFinite(requestedNgn) &&
    requestedNgn >= MIN_WITHDRAWAL_NGN &&
    requestedNgn <= availableNgn
  );
}
