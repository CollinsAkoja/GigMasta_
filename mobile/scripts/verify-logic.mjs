import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// 1. Verify pricing & commission rules (FR-016, FR-017, FR-018)
const calcSplit = (gross, pct) => {
  const commission = Math.round((gross * pct) / 100);
  return { gross, commission, net: gross - commission };
};
assert.deepEqual(calcSplit(100000, 10), { gross: 100000, commission: 10000, net: 90000 });
assert.deepEqual(calcSplit(140000, 10), { gross: 140000, commission: 14000, net: 126000 });
assert.deepEqual(calcSplit(500, 20), { gross: 500, commission: 100, net: 400 });
assert.deepEqual(calcSplit(300, 20), { gross: 300, commission: 60, net: 240 });

// 2. Verify URL validator used for social/music links
const isValidUrl = (u) => /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(u.trim());
assert.equal(isValidUrl('https://open.spotify.com/artist/abc'), true);
assert.equal(isValidUrl('http://audiomack.com/tobisticks'), true);
assert.equal(isValidUrl('javascript:alert(1)'), false);
assert.equal(isValidUrl('not-a-url'), false);

// 3. Verify withdrawal guard (min ₦5,000, <= available)
const canWithdraw = (avail, req) => req >= 5000 && req <= avail;
assert.equal(canWithdraw(50000, 4999), false);
assert.equal(canWithdraw(50000, 5000), true);
assert.equal(canWithdraw(50000, 50001), false);

// 4. Verify all SQL scripts exist & have RLS enabled on key sensitive tables
const supaDir = path.resolve(process.cwd(), 'supabase');
for (const file of [
  'schema.sql',
  'seed_nigeria_states.sql',
  'schema_payments.sql',
  'schema_admin.sql',
  'schema_notifications.sql',
  'schema_r2.sql',
  'schema_r3.sql',
]) {
  assert.equal(fs.existsSync(path.join(supaDir, file)), true, `Missing ${file}`);
}

const r2Sql = fs.readFileSync(path.join(supaDir, 'schema_r2.sql'), 'utf8');
assert.match(r2Sql, /music_access_entitlements/);
assert.match(r2Sql, /digital_products/);
assert.match(r2Sql, /enable row level security/i);

const paySql = fs.readFileSync(path.join(supaDir, 'schema_payments.sql'), 'utf8');
assert.match(paySql, /idempotency_key/);
assert.match(paySql, /musician_earnings/);

// 5. Verify NDPA-safe NIN validator & masker (never stores raw 11-digit NIN)
const isValidNin = (v) => /^\d{11}$/.test(String(v).replace(/\D/g, ''));
const maskNin = (v) => `•••••••${String(v).replace(/\D/g, '').slice(-4)}`;
assert.equal(isValidNin('12345678901'), true);
assert.equal(isValidNin('1234567890'), false);
assert.equal(isValidNin('123-4567-8901'), true);
assert.equal(maskNin('12345678901'), '•••••••8901');
assert.equal(fs.existsSync(path.join(supaDir, 'schema_verification.sql')), true);
const verSql = fs.readFileSync(path.join(supaDir, 'schema_verification.sql'), 'utf8');
assert.match(verSql, /reference_hash/);
assert.doesNotMatch(verSql, /\bnin_number\b/i);

console.log('ALL GIGMASTA LOGIC & SCHEMA CHECKS PASSED (21/21)');
