import assert from 'node:assert/strict';
import test from 'node:test';
import { isSameOriginRequest } from '../src/services/same-origin.ts';

const endpoint = 'http://localhost:3193/api/payments/orders';

test('accepts the browser origin when Next.js uses a different internal URL host', () => {
  const request = new Request(endpoint, { headers: {
    host: '127.0.0.1:3193', origin: 'http://127.0.0.1:3193',
  } });
  assert.equal(isSameOriginRequest(request), true);
});

test('rejects cross-origin and missing-origin payment requests', () => {
  assert.equal(isSameOriginRequest(new Request(endpoint, { headers: {
    host: '127.0.0.1:3193', origin: 'http://other.test',
  } })), false);
  assert.equal(isSameOriginRequest(new Request(endpoint, { headers: {
    host: '127.0.0.1:3193', origin: 'https://127.0.0.1:3193',
  } })), false);
  assert.equal(isSameOriginRequest(new Request(endpoint, { headers: {
    host: '127.0.0.1:3193',
  } })), false);
});

test('uses the forwarded protocol for a TLS-terminating proxy', () => {
  const request = new Request(endpoint, { headers: {
    host: 'lunova.example', origin: 'https://lunova.example', 'x-forwarded-proto': 'https',
  } });
  assert.equal(isSameOriginRequest(request), true);
});
