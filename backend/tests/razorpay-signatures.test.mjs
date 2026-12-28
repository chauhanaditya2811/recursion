import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';
import { verifyCheckoutSignature, verifyWebhookSignature } from '../src/services/razorpay-signatures.ts';

test('checkout signature binds the stored order and payment IDs', () => {
  const secret = 'test-secret';
  const signature = createHmac('sha256', secret).update('order_ABC|pay_XYZ').digest('hex');
  assert.equal(verifyCheckoutSignature('order_ABC', 'pay_XYZ', signature, secret), true);
  assert.equal(verifyCheckoutSignature('order_DIFFERENT', 'pay_XYZ', signature, secret), false);
  assert.equal(verifyCheckoutSignature('order_ABC', 'pay_DIFFERENT', signature, secret), false);
  assert.equal(verifyCheckoutSignature('order_ABC', 'pay_XYZ', 'invalid', secret), false);
});

test('webhook signature validates the exact raw bytes', () => {
  const secret = 'separate-webhook-secret';
  const body = Buffer.from('{"event":"payment.captured","payload":{}}');
  const signature = createHmac('sha256', secret).update(body).digest('hex');
  assert.equal(verifyWebhookSignature(body, signature, secret), true);
  assert.equal(verifyWebhookSignature(Buffer.from('{ "event":"payment.captured","payload":{}}'), signature, secret), false);
  assert.equal(verifyWebhookSignature(body, signature, 'wrong-secret'), false);
});
