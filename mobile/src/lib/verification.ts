export function normalizeNin(input: string): string {
  return input.replace(/\D/g, '');
}

export function isValidNin(input: string): boolean {
  return /^\d{11}$/.test(normalizeNin(input));
}

export function maskNin(input: string): string {
  const digits = normalizeNin(input);
  if (digits.length < 4) return '••••';
  return `•••••••${digits.slice(-4)}`;
}

/**
 * Computes a SHA-256 hex digest using Web Crypto when available so raw NIN
 * never leaves the device unmasked (NDPA 2023 data minimisation).
 */
export async function hashReference(value: string): Promise<string> {
  const clean = normalizeNin(value);
  if (typeof globalThis.crypto?.subtle?.digest === 'function') {
    const bytes = new TextEncoder().encode(`gigmasta-nin:${clean}`);
    const buf = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Lightweight deterministic fallback hash if SubtleCrypto is unavailable in runtime
  let h = 2166136261;
  for (let i = 0; i < clean.length; i++) {
    h ^= clean.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv32_${(h >>> 0).toString(16).padStart(8, '0')}`;
}
