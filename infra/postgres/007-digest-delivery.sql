ALTER TABLE digest_deliveries ADD COLUMN IF NOT EXISTS attempts integer NOT NULL DEFAULT 0;
ALTER TABLE digest_deliveries DROP CONSTRAINT IF EXISTS digest_deliveries_status_check;
ALTER TABLE digest_deliveries ADD CONSTRAINT digest_deliveries_status_check CHECK (status IN ('pending_delivery','processing','sent','failed','skipped'));
ALTER TABLE scheduler_runs DROP CONSTRAINT IF EXISTS scheduler_runs_kind_check;
ALTER TABLE scheduler_runs ADD CONSTRAINT scheduler_runs_kind_check CHECK (kind IN ('freehire_collection','digest_preview','digest_delivery'));
