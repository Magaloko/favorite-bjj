-- Add contract_url column to gym_settings
-- Stores the public URL (e.g. Supabase Storage) to the membership contract PDF.
-- The developer can set this URL from the Admin Developer Panel.

ALTER TABLE gym_settings
  ADD COLUMN IF NOT EXISTS contract_url TEXT;
