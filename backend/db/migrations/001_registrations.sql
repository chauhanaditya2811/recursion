CREATE TABLE registrations (
  id uuid PRIMARY KEY,
  event_id text NOT NULL,
  affiliation text NOT NULL CHECK (affiliation IN ('internal', 'external')),
  participant_name text NOT NULL,
  email text NOT NULL,
  institution text NOT NULL,
  study_level text NOT NULL CHECK (study_level IN ('UG', 'PG')),
  team_size integer NOT NULL CHECK (team_size >= 1),
  teammate_names text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'accepted', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (cardinality(teammate_names) = team_size - 1)
);

CREATE UNIQUE INDEX registrations_event_email_idx ON registrations (event_id, lower(email));
