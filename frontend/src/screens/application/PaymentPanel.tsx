'use client';

import { useState } from 'react';
import { loadRazorpayCheckout, openRazorpayCheckout, type CheckoutResponse } from '@/services/razorpay';

export function PaymentPanel({ token, amountPaise, ready }: {
  token: string; amountPaise: number; ready: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [pending, setPending] = useState<CheckoutResponse | null>(null);
  const [message, setMessage] = useState('');

  async function verify(response: CheckoutResponse) {
    setBusy(true);
    setMessage('Verifying your payment…');
    try {
      const result = await fetch('/api/payments/verify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: response.razorpay_order_id,
          paymentId: response.razorpay_payment_id, signature: response.razorpay_signature }),
      });
      const data = await result.json();
      if (!result.ok) throw new Error(data.error ?? 'Payment verification failed.');
      if (data.status === 'paid' && data.receipt?.passUrl) {
        window.location.assign(data.receipt.passUrl);
        return;
      }
      setPending(response);
      setMessage('Payment is still processing. Check its status shortly; do not pay again.');
    } catch (error) {
      setPending(response);
      setMessage(error instanceof Error ? error.message : 'Could not verify payment. Try checking its status.');
    } finally { setBusy(false); }
  }

  async function start() {
    if (!ready || busy || checkoutOpen) return;
    if (pending) { await verify(pending); return; }
    setBusy(true);
    setMessage('Preparing your Razorpay order…');
    try {
      const response = await fetch('/api/payments/orders', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationToken: token, expectedAmountPaise: amountPaise }),
      });
      const order = await response.json();
      if (!response.ok) throw new Error(order.error ?? 'Could not prepare payment.');
      await loadRazorpayCheckout();
      setCheckoutOpen(true);
      setMessage('');
      let completed = false;
      openRazorpayCheckout({
        key: order.keyId, amount: order.amountPaise, currency: order.currency, order_id: order.orderId,
        name: 'RECURSION ’27 × LUNOVA', description: order.passName,
        prefill: { name: order.participantName, email: order.email },
        theme: { color: '#bea7ff' },
        handler: result => { completed = true; setCheckoutOpen(false); void verify(result); },
        modal: { ondismiss: () => { setCheckoutOpen(false);
          if (!completed) setMessage('Checkout closed. Your application is still approved; you can retry.'); } },
      }, () => setMessage('Payment failed. Please retry in Razorpay Checkout.'));
    } catch (error) {
      setCheckoutOpen(false);
      setMessage(error instanceof Error ? error.message : 'Payment could not start.');
    } finally { setBusy(false); }
  }

  return <div className="application-pay">
    <button className="reg-primary" type="button" disabled={!ready || busy || checkoutOpen} onClick={() => void start()}>
      {busy ? 'Please wait…' : pending ? 'Check payment status' : 'Pay with Razorpay (test)'} <span aria-hidden="true">→</span>
    </button>
    {!ready && <p>Test payments are currently unavailable. Your approval stays saved.</p>}
    {message && <p role="status">{message}</p>}
  </div>;
}
