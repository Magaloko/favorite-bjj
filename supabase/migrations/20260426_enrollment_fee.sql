ALTER TABLE gym_settings
  ADD COLUMN IF NOT EXISTS enrollment_fee integer NOT NULL DEFAULT 0;
