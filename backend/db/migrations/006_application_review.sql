ALTER TABLE registrations
  ADD COLUMN application_token_hash text UNIQUE,
  ADD COLUMN student_id text,
  ADD COLUMN teammate_ids text[] NOT NULL DEFAULT '{}',
  ADD COLUMN reviewed_at timestamptz,
  ADD COLUMN review_note text,
  ADD COLUMN identity_verified_at timestamptz;

UPDATE registrations SET status = 'accepted', reviewed_at = now()
WHERE payment_status = 'paid' AND status = 'submitted';

CREATE INDEX registrations_review_queue_idx ON registrations (status, created_at DESC);
