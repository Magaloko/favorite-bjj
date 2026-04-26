-- supabase/migrations/20260426_enrollment_fee.sql
ALTER TABLE gym_settings
  ADD COLUMN IF NOT EXISTS enrollment_fee integer NOT NULL DEFAULT 0
    CHECK (enrollment_fee >= 0);
