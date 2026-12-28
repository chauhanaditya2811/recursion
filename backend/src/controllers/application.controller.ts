import 'server-only';
import { ApplicationError, reviewApplication, submitApplication } from '../services/application.service';
import { isAdminCookie } from '../services/admin-auth';
import { isSameOriginRequest } from '../services/same-origin';
import { parseRegistration } from '../validators/registration.validator';

async function readJson(request: Request, maxLength: number) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    throw new ApplicationError('Send JSON data.', 415);
  }
  const length = Number(request.headers.get('content-length'));
  if (Number.isFinite(length) && length > maxLength) throw new ApplicationError('Request is too large.', 413);
  const reader = request.body?.getReader();
  if (!reader) throw new ApplicationError('Send JSON data.', 400);
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxLength) {
      await reader.cancel().catch(() => {});
      throw new ApplicationError('Request is too large.', 413);
    }
    chunks.push(value);
  }
  const text = new TextDecoder().decode(Buffer.concat(chunks));
  try { return JSON.parse(text) as unknown; }
  catch { throw new ApplicationError('Invalid JSON data.', 400); }
}

function failure(error: unknown) {
  if (error instanceof ApplicationError) return Response.json({ error: error.message }, { status: error.status });
  const code = error instanceof Error && 'code' in error ? error.code : error instanceof Error ? error.name : 'unknown';
  console.error('Application operation failed:', code);
  return Response.json({ error: 'Application service is temporarily unavailable.' }, { status: 503 });
}

export async function createApplication(request: Request) {
  if (process.env.REGISTRATION_ENABLED !== 'true') {
    return Response.json({ error: 'Applications are not open yet.' }, { status: 503 });
  }
  try {
    if (!isSameOriginRequest(request)) throw new ApplicationError('Invalid request origin.', 403);
    const body = await readJson(request, 16_384);
    const draft = body && typeof body === 'object' && 'draft' in body ? parseRegistration(body.draft) : null;
    if (!draft) throw new ApplicationError('Check your application details.', 422);
    return Response.json(await submitApplication(draft), { status: 201 });
  } catch (error) { return failure(error); }
}

export async function reviewApplicationRequest(request: Request, id: string) {
  try {
    if (!isSameOriginRequest(request)) throw new ApplicationError('Invalid request origin.', 403);
    if (!isAdminCookie(request.headers.get('cookie'))) throw new ApplicationError('Admin sign-in required.', 401);
    const body = await readJson(request, 2048);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ApplicationError('Check review details.', 422);
    const { decision, note, verifiedIds } = body as Record<string, unknown>;
    if ((decision !== 'accepted' && decision !== 'rejected') || typeof note !== 'string' || note.length > 1000) {
      throw new ApplicationError('Check review details.', 422);
    }
    if (decision === 'rejected' && !note.trim()) throw new ApplicationError('Add a reason before rejecting.', 422);
    return Response.json(await reviewApplication(id, decision, note.trim(), verifiedIds === true));
  } catch (error) { return failure(error); }
}
