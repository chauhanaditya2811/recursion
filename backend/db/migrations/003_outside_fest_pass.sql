ALTER TABLE registrations ALTER COLUMN event_id DROP NOT NULL;

CREATE UNIQUE INDEX registrations_outside_email_idx
  ON registrations (lower(email))
  WHERE affiliation = 'external' AND event_id IS NULL;

ALTER TABLE registrations ADD CONSTRAINT registrations_event_scope_check CHECK (
  (affiliation = 'internal' AND event_id IS NOT NULL)
  OR (affiliation = 'external' AND (event_id IS NOT NULL OR (team_size = 1 AND cardinality(teammate_names) = 0)))
);
