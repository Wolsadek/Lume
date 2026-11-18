CREATE TABLE IF NOT EXISTS notification_preferences (
  user_id bigint PRIMARY KEY REFERENCES app_users(id) ON DELETE CASCADE,
  weekly_digest_enabled boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS digest_deliveries (
  id bigserial PRIMARY KEY,
  user_id bigint NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  period_start date NOT NULL,
  period_end date NOT NULL,
  payload jsonb NOT NULL,
  status text NOT NULL CHECK (status IN ('pending_delivery','sent','failed','skipped')),
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz,
  error text,
  UNIQUE(user_id, period_start, period_end)
);

CREATE TABLE IF NOT EXISTS scheduler_runs (
  kind text NOT NULL CHECK (kind IN ('freehire_collection','digest_preview')),
  time_bucket timestamptz NOT NULL,
  status text NOT NULL CHECK (status IN ('started','completed','failed')),
  error text,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  PRIMARY KEY(kind, time_bucket)
);
