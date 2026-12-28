import { adminAuthReady, adminCookieHeader, checkAdminPassword, clearAdminCookieHeader, createAdminSession } from '@recursion/backend/admin-auth';
import { isSameOriginRequest } from '@recursion/backend/same-origin';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return Response.json({ error: 'Invalid request origin.' }, { status: 403 });
  if (!adminAuthReady()) return Response.json({ error: 'Admin access is not configured.' }, { status: 503 });
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return Response.json({ error: 'Send JSON data.' }, { status: 415 });
  }
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: 'Invalid request.' }, { status: 400 }); }
  const password = body && typeof body === 'object' && 'password' in body ? body.password : null;
  if (typeof password !== 'string' || !checkAdminPassword(password)) {
    return Response.json({ error: 'Incorrect password or too many attempts. Try again later.' }, { status: 401 });
  }
  const secure = request.headers.get('x-forwarded-proto') === 'https' || new URL(request.url).protocol === 'https:';
  return Response.json({ signedIn: true }, { headers: {
    'Set-Cookie': adminCookieHeader(createAdminSession(), secure), 'Cache-Control': 'no-store',
  } });
}

export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) return Response.json({ error: 'Invalid request origin.' }, { status: 403 });
  const secure = request.headers.get('x-forwarded-proto') === 'https' || new URL(request.url).protocol === 'https:';
  return Response.json({ signedOut: true }, { headers: {
    'Set-Cookie': clearAdminCookieHeader(secure), 'Cache-Control': 'no-store',
  } });
}
