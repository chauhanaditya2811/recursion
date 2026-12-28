import { createHash, randomBytes } from 'node:crypto';

export function newApplicationToken() {
  return randomBytes(32).toString('base64url');
}

export function hashApplicationToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export function validApplicationToken(token: string) {
  return /^[A-Za-z0-9_-]{43}$/.test(token);
}
