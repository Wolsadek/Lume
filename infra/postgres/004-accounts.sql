CREATE TABLE IF NOT EXISTS app_users (
  id bigserial PRIMARY KEY,
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS app_sessions (
  token_hash text PRIMARY KEY,
  user_id bigint NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE tracked_companies ADD COLUMN IF NOT EXISTS owner_id bigint REFERENCES app_users(id);
CREATE INDEX IF NOT EXISTS tracked_companies_owner_idx ON tracked_companies(owner_id);
CREATE TABLE IF NOT EXISTS user_profiles (
  user_id bigint PRIMARY KEY REFERENCES app_users(id) ON DELETE CASCADE,
  preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS job_feedback (
  user_id bigint NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  job_id bigint NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  sentiment text NOT NULL CHECK (sentiment IN ('liked','disliked')),
  reason text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, job_id)
);
