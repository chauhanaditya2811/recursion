import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { Client } from 'pg';

try { process.loadEnvFile(new URL('../.env', import.meta.url)); }
catch (error) { if (error.code !== 'ENOENT') throw error; }

const base = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3193';
const origin = new URL(base).origin;
const email = `review-smoke-${randomUUID()}@example.invalid`;
const internalEmail = `review-smoke-${randomUUID()}@example.invalid`;
const draft = { eventId: '', affiliation: 'external', name: 'Review Smoke Test', email,
  college: 'Example Institute', level: 'UG', teamSize: 1, teammates: [], studentId: '', teammateIds: [] };
const client = new Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000 });
let createdId;
let internalId;

async function json(path, body, cookie) {
  const response = await fetch(new URL(path, base), { method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: JSON.stringify(body), redirect: 'manual' });
  return { response, body: await response.json() };
}

try {
  assert.ok(process.env.DATABASE_URL && process.env.ADMIN_PASSWORD, 'Local database and admin password are required');
  const submitted = await json('/api/applications', { draft });
  assert.equal(submitted.response.status, 201, JSON.stringify(submitted.body));
  createdId = submitted.body.id;
  const token = submitted.body.applicationUrl.split('/').pop();
  assert.ok(token);

  const pendingPage = await fetch(new URL(submitted.body.applicationUrl, base));
  assert.equal(pendingPage.status, 200);
  assert.match(await pendingPage.text(), /In review\./);

  const blocked = await json('/api/payments/orders', { applicationToken: token, expectedAmountPaise: 1 });
  assert.equal(blocked.response.status, 403);

  const noSession = await fetch(new URL('/admin/applications', base), { redirect: 'manual' });
  assert.ok(noSession.status === 303 || noSession.status === 307);

  const login = await json('/api/admin/session', { password: process.env.ADMIN_PASSWORD });
  assert.equal(login.response.status, 200);
  const cookie = login.response.headers.get('set-cookie')?.split(';')[0];
  assert.ok(cookie);

  const queue = await fetch(new URL('/admin/applications?status=submitted', base), { headers: { Cookie: cookie } });
  assert.equal(queue.status, 200);
  assert.match(await queue.text(), /Review Smoke Test/);

  const approved = await json(`/api/admin/applications/${createdId}/review`,
    { decision: 'accepted', note: 'Demo review completed.', verifiedIds: false }, cookie);
  assert.equal(approved.response.status, 200, JSON.stringify(approved.body));

  const approvedPage = await fetch(new URL(submitted.body.applicationUrl, base));
  assert.equal(approvedPage.status, 200);
  assert.match(await approvedPage.text(), /Approved\. Your next move\./);

  const wrongAmount = await json('/api/payments/orders', { applicationToken: token, expectedAmountPaise: 1 });
  assert.equal(wrongAmount.response.status, 409);

  const reviewedTwice = await json(`/api/admin/applications/${createdId}/review`,
    { decision: 'accepted', note: '', verifiedIds: false }, cookie);
  assert.equal(reviewedTwice.response.status, 409);

  const internal = await json('/api/applications', { draft: { ...draft,
    eventId: 'badminton-mens-singles', affiliation: 'internal', name: 'University Review Test',
    email: internalEmail, college: 'Pondicherry University', studentId: 'TEST1234',
  } });
  assert.equal(internal.response.status, 201, JSON.stringify(internal.body));
  internalId = internal.body.id;
  const unverified = await json(`/api/admin/applications/${internalId}/review`,
    { decision: 'accepted', note: '', verifiedIds: false }, cookie);
  assert.equal(unverified.response.status, 422);
  const rejected = await json(`/api/admin/applications/${internalId}/review`,
    { decision: 'rejected', note: 'Test application only.', verifiedIds: false }, cookie);
  assert.equal(rejected.response.status, 200);
  const rejectedPage = await fetch(new URL(internal.body.applicationUrl, base));
  assert.match(await rejectedPage.text(), /Test application only\./);
  console.log('Review flow passed: pending → approval gate → approved fee, ID check and rejection; admin access protected.');
} finally {
  if (createdId || internalId) {
    await client.connect();
    try {
      for (const [id, address] of [[createdId, email], [internalId, internalEmail]]) {
        if (!id) continue;
        const found = await client.query('SELECT id FROM registrations WHERE id = $1 AND email = $2', [id, address]);
        if (found.rowCount === 1) {
          const orders = await client.query('SELECT count(*)::int AS count FROM payment_orders WHERE registration_id = $1', [id]);
          assert.equal(orders.rows[0].count, 0, 'Smoke test must never create a Razorpay order');
          await client.query('DELETE FROM registrations WHERE id = $1', [id]);
        }
      }
    } finally { await client.end(); }
  }
}
