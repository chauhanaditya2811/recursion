import 'server-only';
import { getRazorpayConfig, getRazorpayWebhookSecret, paymentsReady } from '../config/razorpay';
import { PaymentError, preparePayment, processCapturedWebhook, verifyPayment } from '../services/payment.service';
import { verifyWebhookSignature } from '../services/razorpay-signatures';
import { isSameOriginRequest } from '../services/same-origin';

async function readBody(request: Request, limit: number) {
  const reader = request.body?.getReader();
  if (!reader) throw new PaymentError('Request body is required.', 400);
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) throw new PaymentError('Request body is too large.', 413);
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  return Buffer.concat(chunks);
}

async function readJson(request: Request, limit: number): Promise<unknown> {
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    throw new PaymentError('Send JSON data.', 415);
  }
  try { return JSON.parse((await readBody(request, limit)).toString('utf8')); }
  catch (error) {
    if (error instanceof PaymentError) throw error;
    throw new PaymentError('Send valid JSON data.', 400);
  }
}

function requireSameOrigin(request: Request) {
  if (!isSameOriginRequest(request)) {
    throw new PaymentError('This request must come from the registration page.', 403);
  }
}

function handleError(error: unknown) {
  if (error instanceof PaymentError) return Response.json({ error: error.message }, { status: error.status });
  const code = error instanceof Error && 'code' in error ? error.code : error instanceof Error ? error.name : 'unknown';
  console.error('Razorpay payment operation failed:', code);
  return Response.json({ error: 'Payment service is temporarily unavailable. Try again.' }, { status: 503 });
}

export async function createPaymentOrder(request: Request) {
  if (!paymentsReady()) return Response.json({ error: 'Test payments are not configured yet.' }, { status: 503 });
  try {
    requireSameOrigin(request);
    const data = await readJson(request, 16_384);
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new PaymentError('Check registration details.', 422);
    const { applicationToken, expectedAmountPaise } = data as Record<string, unknown>;
    if (typeof applicationToken !== 'string' || typeof expectedAmountPaise !== 'number' || !Number.isInteger(expectedAmountPaise) ||
        expectedAmountPaise <= 0) throw new PaymentError('Check registration and fee details.', 422);
    const order = await preparePayment(applicationToken, expectedAmountPaise);
    return Response.json(order, { status: 201 });
  } catch (error) { return handleError(error); }
}

export async function verifyCheckoutPayment(request: Request) {
  if (!getRazorpayConfig()) return Response.json({ error: 'Test payments are not configured yet.' }, { status: 503 });
  try {
    requireSameOrigin(request);
    const data = await readJson(request, 2048);
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new PaymentError('Check payment details.', 422);
    const { orderId, paymentId, signature } = data as Record<string, unknown>;
    if (typeof orderId !== 'string' || !/^order_[A-Za-z0-9]+$/.test(orderId) ||
        typeof paymentId !== 'string' || !/^pay_[A-Za-z0-9]+$/.test(paymentId) ||
        typeof signature !== 'string' || !/^[a-f0-9]{64}$/i.test(signature)) {
      throw new PaymentError('Check payment details.', 422);
    }
    return Response.json(await verifyPayment(orderId, paymentId, signature));
  } catch (error) { return handleError(error); }
}

export async function receiveRazorpayWebhook(request: Request) {
  const webhookSecret = getRazorpayWebhookSecret();
  if (!webhookSecret) return Response.json({ error: 'Webhook is not configured.' }, { status: 503 });
  try {
    const body = await readBody(request, 262_144);
    const signature = request.headers.get('x-razorpay-signature') ?? '';
    if (!verifyWebhookSignature(body, signature, webhookSecret)) {
      throw new PaymentError('Invalid webhook signature.', 401);
    }
    let payload: unknown;
    try { payload = JSON.parse(body.toString('utf8')); }
    catch { throw new PaymentError('Invalid webhook body.', 400); }
    if (!payload || typeof payload !== 'object') throw new PaymentError('Invalid webhook body.', 400);
    const event = payload as Record<string, unknown>;
    if (event.event !== 'payment.captured') return Response.json({ received: true });
    const eventId = request.headers.get('x-razorpay-event-id') ?? '';
    if (!/^[A-Za-z0-9_-]{1,120}$/.test(eventId)) throw new PaymentError('Webhook event ID is missing.', 400);
    const wrapper = event.payload as { payment?: { entity?: unknown } } | undefined;
    const payment = wrapper?.payment?.entity;
    if (!payment || typeof payment !== 'object') throw new PaymentError('Invalid payment event.', 422);
    const entity = payment as Record<string, unknown>;
    if (typeof entity.id !== 'string' || !/^pay_[A-Za-z0-9]+$/.test(entity.id) ||
        typeof entity.order_id !== 'string' || !/^order_[A-Za-z0-9]+$/.test(entity.order_id) ||
        typeof entity.amount !== 'number' || !Number.isInteger(entity.amount) ||
        typeof entity.currency !== 'string' || typeof entity.status !== 'string' ||
        typeof entity.captured !== 'boolean') throw new PaymentError('Invalid payment event.', 422);
    await processCapturedWebhook(eventId, {
      id: entity.id, order_id: entity.order_id, amount: entity.amount,
      currency: entity.currency, status: entity.status, captured: entity.captured,
    });
    return Response.json({ received: true });
  } catch (error) { return handleError(error); }
}
