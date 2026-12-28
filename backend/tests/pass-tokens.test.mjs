import assert from 'node:assert/strict';
import test from 'node:test';
import { createPassToken, hashPassToken, validPassToken } from '../src/services/pass-tokens.ts';

test('pass links are stable per registration and separate from scan QR tokens', () => {
  const previous = process.env.PASS_TOKEN_SECRET;
  process.env.PASS_TOKEN_SECRET = 'ab'.repeat(32);
  try {
    const registrationId = 'e21ff16e-6d0e-473b-b625-93d61481ec96';
    const display = createPassToken(registrationId, 'display');
    const scan = createPassToken(registrationId, 'scan');
    assert.equal(display, createPassToken(registrationId, 'display'));
    assert.notEqual(display, scan);
    assert.equal(validPassToken(display), true);
    assert.equal(validPassToken(display + '!'), false);
    assert.notEqual(hashPassToken(display), display);
  } finally {
    if (previous === undefined) delete process.env.PASS_TOKEN_SECRET;
    else process.env.PASS_TOKEN_SECRET = previous;
  }
});
