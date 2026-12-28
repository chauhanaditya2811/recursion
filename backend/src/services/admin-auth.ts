import 'server-only';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const ADMIN_COOKIE = 'lunova_admin';
const SESSION_SECONDS = 8 * 60 * 60;
const authState = globalThis as typeof globalThis & {
  lunovaLoginFailures?: { count: number; until: number };
};

function sessionSecret() {
  const value = process.env.ADMIN_SESSION_SECRET?.trim();
  return value && /^[a-f0-9]{64}$/i.test(value) ? Buffer.from(value, 'hex') : null;
}

export function adminAuthReady() {
  return Boolean(sessionSecret() && process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length >= 20);
}

function digest(value: string) { return createHash('sha256').update(value).digest(); }

export function checkAdminPassword(password: string) {
  if (!adminAuthReady() || password.length > 512) return false;
  const now = Date.now();
  const state = authState.lunovaLoginFailures;
  if (state && state.count >= 8 && state.until > now) return false;
  const valid = timingSafeEqual(digest(password), digest(process.env.ADMIN_PASSWORD!));
  authState.lunovaLoginFailures = valid ? undefined : {
    count: (state && state.until > now ? state.count : 0) + 1,
    until: now + 15 * 60_000,
  };
  return valid;
}

export function createAdminSession() {
  const secret = sessionSecret();
  if (!secret) throw new Error('Admin session secret is not configured');
  const payload = `v1.${Math.floor(Date.now() / 1000) + SESSION_SECONDS}.${randomBytes(16).toString('hex')}`;
  const signature = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

export function isAdminCookie(cookieHeader: string | null) {
  const secret = sessionSecret();
  if (!secret || !cookieHeader) return false;
  const raw = cookieHeader.split(';').map(part => part.trim())
    .find(part => part.startsWith(`${ADMIN_COOKIE}=`))?.slice(ADMIN_COOKIE.length + 1);
  if (!raw || !/^v1\.\d{10}\.[a-f0-9]{32}\.[A-Za-z0-9_-]{43}$/.test(raw)) return false;
  const parts = raw.split('.');
  if (Number(parts[1]) <= Math.floor(Date.now() / 1000)) return false;
  const payload = parts.slice(0, 3).join('.');
  const expected = createHmac('sha256', secret).update(payload).digest();
  const received = Buffer.from(parts[3], 'base64url');
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export function adminCookieHeader(token: string, secure: boolean) {
  return `${ADMIN_COOKIE}=${token}; Path=/; Max-Age=${SESSION_SECONDS}; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}`;
}

export function clearAdminCookieHeader(secure: boolean) {
  return `${ADMIN_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}`;
}
