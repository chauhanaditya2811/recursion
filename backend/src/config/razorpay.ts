import 'server-only';
import { getPassSecret } from '../services/pass-tokens';

export function getRazorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId?.startsWith('rzp_test_') || !keySecret) return null;
  return { keyId, keySecret };
}

export function getRazorpayWebhookSecret() {
  return process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || null;
}

export function paymentsReady() {
  return process.env.REGISTRATION_ENABLED === 'true' &&
    process.env.PAYMENTS_ENABLED === 'true' && Boolean(getRazorpayConfig()) &&
    Boolean(getPassSecret());
}
