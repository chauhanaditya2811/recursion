CREATE TABLE event_passes (
  id uuid PRIMARY KEY,
  registration_id uuid NOT NULL UNIQUE REFERENCES registrations(id),
  display_token_hash text NOT NULL UNIQUE,
  scan_token_hash text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  issued_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz
);

CREATE INDEX event_passes_status_idx ON event_passes (status);
