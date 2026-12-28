import 'server-only';
import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { FEST_FEE_KEY } from '../../domain/fees';
import { getEventById } from '../../domain/events';
import { getPool } from '../config/database';
import { getRazorpayConfig } from '../config/razorpay';
import { createRazorpayOrder, fetchRazorpayPayment } from './razorpay-api';
import { verifyCheckoutSignature } from './razorpay-signatures';
import { issuePass, passPath } from './pass.service';
import { findApplication } from './application.service';

export class PaymentError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

type OrderRow = {
  id: string; registration_id: string; razorpay_order_id: string | null;
  razorpay_payment_id: string | null; amount_paise: number; currency: string;
  status: 'creating' | 'created' | 'paid'; created_at: Date;
};

function passName(eventId: string | null) {
  return eventId ? getEventById(eventId)?.name ?? 'sports event' : 'all technical and non-technical events';
}

async function getOrCreateLocalOrder(registrationId: string, amountPaise: number): Promise<{ row: OrderRow; fresh: boolean }> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const id = randomUUID();
    const inserted = await getPool().query<OrderRow>(
      `INSERT INTO payment_orders (id, registration_id, amount_paise)
       VALUES ($1,$2,$3) ON CONFLICT (registration_id) DO NOTHING RETURNING *`,
      [id, registrationId, amountPaise],
    );
    if (inserted.rows[0]) return { row: inserted.rows[0], fresh: true };
    const found = await getPool().query<OrderRow>('SELECT * FROM payment_orders WHERE registration_id = $1', [registrationId]);
    const row = found.rows[0];
    if (!row) continue;
    if (row.status === 'creating') {
      const stale = await getPool().query(
        `DELETE FROM payment_orders WHERE id = $1 AND status = 'creating'
         AND created_at < now() - interval '60 seconds'`, [row.id],
      );
      if (stale.rowCount) continue;
      throw new PaymentError('Payment order is being prepared. Try again shortly.', 409);
    }
    if (row.status === 'paid') throw new PaymentError('This registration is already paid.', 409);
    if (row.amount_paise !== amountPaise) {
      throw new PaymentError('The fee changed after this payment order was created. Contact the organisers.', 409);
    }
    return { row, fresh: false };
  }
  throw new PaymentError('Could not prepare a payment order. Try again.', 503);
}

export async function preparePayment(applicationToken: string, expectedAmountPaise: number) {
  const application = await findApplication(applicationToken);
  if (!application) throw new PaymentError('Application not found. Use your private status link.', 404);
  if (application.status !== 'accepted') throw new PaymentError('Admin approval is required before payment.', 403);
  if (application.payment_status === 'paid') throw new PaymentError('This application is already paid.', 409);
  const feeKey = application.event_id ?? FEST_FEE_KEY;
  const fee = await getPool().query<{ amount_paise: number }>(
    'SELECT amount_paise FROM registration_fees WHERE fee_key = $1', [feeKey],
  );
  const amountPaise = fee.rows[0]?.amount_paise;
  if (!amountPaise || amountPaise <= 0) throw new PaymentError('The fee is not ready for payment yet.', 409);
  if (expectedAmountPaise !== amountPaise) throw new PaymentError('The fee changed. Refresh the page before paying.', 409);

  const registrationId = application.id;
  const { row, fresh } = await getOrCreateLocalOrder(registrationId, amountPaise);
  let orderId = row.razorpay_order_id;
  if (fresh) {
    try {
      const razorpayOrder = await createRazorpayOrder(row.id, amountPaise);
      const updated = await getPool().query<OrderRow>(
        `UPDATE payment_orders SET razorpay_order_id = $2, status = 'created'
         WHERE id = $1 AND status = 'creating' RETURNING *`, [row.id, razorpayOrder.id],
      );
      if (!updated.rows[0]) throw new Error('Payment order could not be saved.');
      orderId = razorpayOrder.id;
    } catch (error) {
      await getPool().query("DELETE FROM payment_orders WHERE id = $1 AND status = 'creating'", [row.id]).catch(() => {});
      throw error;
    }
  }
  if (!orderId) throw new PaymentError('Payment order is not ready. Try again.', 503);
  await getPool().query(
    "UPDATE registrations SET payment_status = 'pending' WHERE id = $1 AND payment_status = 'unpaid'",
    [registrationId],
  );
  return {
    registrationId, orderId, amountPaise, currency: 'INR',
    keyId: getRazorpayConfig()!.keyId, passName: passName(application.event_id),
    participantName: application.participant_name, email: application.email,
  };
}

function receipt(registrationId: string, eventId: string | null, teamSize: number) {
  return { id: registrationId, passName: passName(eventId), teamSize, passUrl: passPath(registrationId) };
}

async function markCaptured(orderId: string, paymentId: string, amountPaise: number, currency: string,
  webhookEventId?: string) {
  const client: PoolClient = await getPool().connect();
  try {
    await client.query('BEGIN');
    if (webhookEventId) {
      const event = await client.query(
        'INSERT INTO payment_webhook_events (event_id) VALUES ($1) ON CONFLICT DO NOTHING', [webhookEventId],
      );
      if (!event.rowCount) { await client.query('COMMIT'); return { duplicate: true } as const; }
    }
    const found = await client.query<OrderRow & { event_id: string | null; team_size: number }>(
      `SELECT po.*, r.event_id, r.team_size FROM payment_orders po
       JOIN registrations r ON r.id = po.registration_id
       WHERE po.razorpay_order_id = $1 FOR UPDATE OF po, r`, [orderId],
    );
    const order = found.rows[0];
    if (!order) throw new PaymentError('Payment order is not recorded yet.', 503);
    if (order.amount_paise !== amountPaise || order.currency !== currency) {
      throw new PaymentError('Payment amount or currency does not match the order.', 422);
    }
    if (order.status === 'paid' && order.razorpay_payment_id !== paymentId) {
      throw new PaymentError('This order was already paid with another payment.', 409);
    }
    if (order.status !== 'paid') {
      await client.query(
        `UPDATE payment_orders SET status = 'paid', razorpay_payment_id = $2, paid_at = now()
         WHERE id = $1`, [order.id, paymentId],
      );
      await client.query("UPDATE registrations SET payment_status = 'paid' WHERE id = $1", [order.registration_id]);
    }
    await issuePass(client, order.registration_id);
    await client.query('COMMIT');
    return { receipt: receipt(order.registration_id, order.event_id, order.team_size) } as const;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally { client.release(); }
}

export async function verifyPayment(orderId: string, paymentId: string, signature: string) {
  const config = getRazorpayConfig();
  if (!config) throw new PaymentError('Razorpay is not configured.', 503);
  const found = await getPool().query<OrderRow & { event_id: string | null; team_size: number }>(
    `SELECT po.*, r.event_id, r.team_size FROM payment_orders po
     JOIN registrations r ON r.id = po.registration_id WHERE po.razorpay_order_id = $1`, [orderId],
  );
  const order = found.rows[0];
  if (!order || !verifyCheckoutSignature(order.razorpay_order_id!, paymentId, signature, config.keySecret)) {
    throw new PaymentError('Payment verification failed.', 400);
  }
  if (order.status === 'paid') {
    if (order.razorpay_payment_id !== paymentId) throw new PaymentError('Payment verification failed.', 400);
    const client = await getPool().connect();
    try { await issuePass(client, order.registration_id); }
    finally { client.release(); }
    return { status: 'paid', receipt: receipt(order.registration_id, order.event_id, order.team_size) } as const;
  }
  const payment = await fetchRazorpayPayment(paymentId);
  if (payment.order_id !== orderId || payment.amount !== order.amount_paise || payment.currency !== 'INR') {
    throw new PaymentError('Payment details do not match the order.', 422);
  }
  if (payment.status !== 'captured' || !payment.captured) return { status: 'pending' } as const;
  const marked = await markCaptured(orderId, paymentId, payment.amount, payment.currency);
  if (!('receipt' in marked)) throw new PaymentError('Payment confirmation is pending.', 503);
  return { status: 'paid', receipt: marked.receipt } as const;
}

export async function processCapturedWebhook(eventId: string, payment: {
  id: string; order_id: string; amount: number; currency: string; status: string; captured: boolean;
}) {
  if (payment.status !== 'captured' || !payment.captured) {
    throw new PaymentError('Webhook payment is not captured.', 422);
  }
  return markCaptured(payment.order_id, payment.id, payment.amount, payment.currency, eventId);
}
