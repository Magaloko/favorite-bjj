-- Add logo_url column to gym_settings
ALTER TABLE gym_settings
  ADD COLUMN IF NOT EXISTS logo_url TEXT;
