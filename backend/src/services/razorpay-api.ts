import 'server-only';
import { getRazorpayConfig } from '../config/razorpay';

type RazorpayOrder = { id: string; amount: number; currency: string; receipt: string };
export type RazorpayPayment = {
  id: string; order_id: string; amount: number; currency: string; status: string; captured: boolean;
};

async function razorpayRequest(path: string, init: RequestInit = {}) {
  const config = getRazorpayConfig();
  if (!config) throw new Error('Razorpay Test Mode is not configured.');
  const response = await fetch(`https://api.razorpay.com/v1/${path}`, {
    ...init,
    headers: {
      Authorization: `Basic ${Buffer.from(`${config.keyId}:${config.keySecret}`).toString('base64')}`,
      'Content-Type': 'application/json',
    },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Razorpay API returned ${response.status}.`);
  return response.json() as Promise<unknown>;
}

export async function createRazorpayOrder(receipt: string, amountPaise: number): Promise<RazorpayOrder> {
  const result = await razorpayRequest('orders', {
    method: 'POST',
    body: JSON.stringify({ amount: amountPaise, currency: 'INR', receipt, partial_payment: false }),
  });
  if (!result || typeof result !== 'object') throw new Error('Invalid Razorpay order response.');
  const order = result as Partial<RazorpayOrder>;
  if (!/^order_[A-Za-z0-9]+$/.test(order.id ?? '') || order.amount !== amountPaise ||
      order.currency !== 'INR' || order.receipt !== receipt) {
    throw new Error('Razorpay order did not match the requested fee.');
  }
  return order as RazorpayOrder;
}

export async function fetchRazorpayPayment(paymentId: string): Promise<RazorpayPayment> {
  if (!/^pay_[A-Za-z0-9]+$/.test(paymentId)) throw new Error('Invalid payment ID.');
  const result = await razorpayRequest(`payments/${paymentId}`);
  if (!result || typeof result !== 'object') throw new Error('Invalid Razorpay payment response.');
  const payment = result as Partial<RazorpayPayment>;
  if (payment.id !== paymentId || typeof payment.order_id !== 'string' ||
      typeof payment.amount !== 'number' || typeof payment.currency !== 'string' ||
      typeof payment.status !== 'string' || typeof payment.captured !== 'boolean') {
    throw new Error('Invalid Razorpay payment response.');
  }
  return payment as RazorpayPayment;
}
