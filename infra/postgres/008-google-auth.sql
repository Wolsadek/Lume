ALTER TABLE app_users ALTER COLUMN password_hash DROP NOT NULL;
CREATE TABLE IF NOT EXISTS auth_identities (
  provider text NOT NULL,
  provider_subject text NOT NULL,
  user_id bigint NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (provider, provider_subject),
  UNIQUE (provider, user_id)
);
