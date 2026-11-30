ALTER TABLE app_users ADD COLUMN IF NOT EXISTS onboarding_completed_at timestamptz;
CREATE TABLE IF NOT EXISTS user_item_signals (
  user_id bigint NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  item_type text NOT NULL CHECK (item_type IN ('opportunity','job')),
  item_id bigint NOT NULL,
  state text NOT NULL CHECK (state IN ('saved','interested','dismissed')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id,item_type,item_id)
);
CREATE INDEX IF NOT EXISTS user_item_signals_user_state_idx ON user_item_signals(user_id,state);
