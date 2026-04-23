-- Add equipment tracking to attendances
ALTER TABLE attendances
  ADD COLUMN IF NOT EXISTS missing_gear text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS gear_note    text;
