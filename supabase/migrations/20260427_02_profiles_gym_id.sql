-- supabase/migrations/20260427_02_profiles_gym_id.sql
-- Add gym_id to profiles, backfill all existing rows to Favorite BJJ, then enforce NOT NULL.

-- Add nullable column first (allows existing rows to remain valid during the ALTER)
ALTER TABLE profiles ADD COLUMN gym_id UUID REFERENCES gyms(id);

-- Backfill: every existing profile belongs to Favorite BJJ
UPDATE profiles
SET gym_id = (SELECT id FROM gyms WHERE slug = 'favbjj')
WHERE gym_id IS NULL;

-- Now enforce NOT NULL
ALTER TABLE profiles ALTER COLUMN gym_id SET NOT NULL;

CREATE INDEX IF NOT EXISTS profiles_gym_id_idx ON profiles (gym_id);
