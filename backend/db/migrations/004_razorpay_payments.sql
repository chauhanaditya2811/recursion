ALTER TABLE registrations
  ADD COLUMN payment_status text NOT NULL DEFAULT 'unpaid'
  CHECK (payment_status IN ('unpaid', 'pending', 'paid'));

CREATE TABLE payment_orders (
  id uuid PRIMARY KEY,
  registration_id uuid NOT NULL UNIQUE REFERENCES registrations(id),
  razorpay_order_id text UNIQUE,
  razorpay_payment_id text UNIQUE,
  amount_paise integer NOT NULL CHECK (amount_paise > 0),
  currency text NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  status text NOT NULL DEFAULT 'creating' CHECK (status IN ('creating', 'created', 'paid')),
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz,
  CHECK ((status = 'creating' AND razorpay_order_id IS NULL)
    OR (status IN ('created', 'paid') AND razorpay_order_id IS NOT NULL))
);

CREATE TABLE payment_webhook_events (
  event_id text PRIMARY KEY,
  received_at timestamptz NOT NULL DEFAULT now()
);
