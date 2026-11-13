CREATE TABLE IF NOT EXISTS executions (
  id uuid PRIMARY KEY, source text NOT NULL, status text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(), finished_at timestamptz,
  error text, item_count integer
);
CREATE TABLE IF NOT EXISTS opportunities (
  id bigserial PRIMARY KEY, source text NOT NULL, source_id text NOT NULL,
  title text NOT NULL, organizer text, url text, format text, location text,
  event_start date, application_deadline date, source_status text,
  eligibility text, funding text, last_checked_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source, source_id)
);
