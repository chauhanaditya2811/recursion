import { createHmac, timingSafeEqual } from 'node:crypto';

function matches(expected: string, received: string) {
  if (!/^[a-f0-9]{64}$/i.test(received)) return false;
  return timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(received, 'hex'));
}

export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string, secret: string) {
  const expected = createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
  return matches(expected, signature);
}

export function verifyWebhookSignature(body: Uint8Array, signature: string, secret: string) {
  const expected = createHmac('sha256', secret).update(body).digest('hex');
  return matches(expected, signature);
}
