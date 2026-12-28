import { createHash, createHmac } from 'node:crypto';

export type PassTokenPurpose = 'display' | 'scan';

export function getPassSecret() {
  const value = process.env.PASS_TOKEN_SECRET?.trim();
  return value && /^[a-f0-9]{64}$/i.test(value) ? Buffer.from(value, 'hex') : null;
}

export function createPassToken(registrationId: string, purpose: PassTokenPurpose) {
  const secret = getPassSecret();
  if (!secret) throw new Error('PASS_TOKEN_SECRET is required for event passes');
  return createHmac('sha256', secret)
    .update(`lunova-pass-v1:${purpose}:${registrationId}`)
    .digest('base64url');
}

export function hashPassToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export function validPassToken(token: string) {
  return /^[A-Za-z0-9_-]{43}$/.test(token);
}
