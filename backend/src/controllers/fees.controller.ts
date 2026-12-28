import 'server-only';
import { isFeeKey, MAX_FEE_PAISE, sportsFeeEvents } from '../../domain/fees';
import { saveFees } from '../services/fees.service';
import { isAdminCookie } from '../services/admin-auth';
import { isSameOriginRequest } from '../services/same-origin';

export async function updateFees(request: Request) {
  if (!isSameOriginRequest(request) || !isAdminCookie(request.headers.get('cookie'))) {
    return Response.json({ error: 'Admin sign-in required.' }, { status: 403 });
  }
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return Response.json({ error: 'Send JSON fee amounts.' }, { status: 415 });
  }

  let body: unknown;
  try { body = await request.json(); } catch {
    return Response.json({ error: 'Invalid fee data.' }, { status: 400 });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return Response.json({ error: 'Invalid fee data.' }, { status: 422 });
  }
  const entries = Object.entries(body);
  if (!entries.length || entries.length > sportsFeeEvents.length + 1 ||
    entries.some(([key, value]) => !isFeeKey(key) || typeof value !== 'number' ||
      !Number.isInteger(value) || value < 0 || value > MAX_FEE_PAISE)) {
    return Response.json({ error: 'Enter valid amounts for the listed fees.' }, { status: 422 });
  }
  try {
    await saveFees(entries.map(([key, paise]) => ({ key, paise: paise as number })));
    return Response.json({ saved: true });
  } catch {
    return Response.json({ error: 'Fees could not be saved. Try again.' }, { status: 503 });
  }
}
