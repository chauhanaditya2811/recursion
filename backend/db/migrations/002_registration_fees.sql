CREATE TABLE registration_fees (
  fee_key text PRIMARY KEY,
  amount_paise integer NOT NULL CHECK (amount_paise BETWEEN 0 AND 999999999),
  updated_at timestamptz NOT NULL DEFAULT now()
);
