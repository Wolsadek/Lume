CREATE TABLE IF NOT EXISTS tracked_companies (
  id bigserial PRIMARY KEY,
  name text NOT NULL,
  careers_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tracked_programs (
  id bigserial PRIMARY KEY,
  company_id bigint NOT NULL REFERENCES tracked_companies(id),
  name text NOT NULL,
  reminder_date date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS program_editions (
  id bigserial PRIMARY KEY,
  program_id bigint NOT NULL REFERENCES tracked_programs(id),
  opened_on date NOT NULL,
  source_url text NOT NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
