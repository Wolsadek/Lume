CREATE TABLE IF NOT EXISTS jobs (
  id bigserial PRIMARY KEY,
  source text NOT NULL,
  source_id text NOT NULL,
  title text NOT NULL,
  company text,
  url text,
  location text,
  countries text[],
  work_mode text,
  seniority text,
  posted_at timestamptz,
  closed_at timestamptz,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_checked_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source, source_id)
);
