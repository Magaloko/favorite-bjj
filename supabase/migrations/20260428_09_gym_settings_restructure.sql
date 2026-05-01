-- supabase/migrations/20260428_09_gym_settings_restructure.sql
-- Restructure gym_settings from single-row (id=1) pattern to per-gym row (gym_id PK).

DO $$
DECLARE
  favbjj_id UUID := (SELECT id FROM gyms WHERE slug='favbjj');
BEGIN
  IF favbjj_id IS NULL THEN
    RAISE EXCEPTION 'Favorite BJJ gym not found — apply 20260427_01_gyms_foundation.sql first';
  END IF;

  -- Skip if already restructured (gym_id is PK)
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints tc
    JOIN information_schema.constraint_column_usage cc
      ON tc.constraint_name = cc.constraint_name
    WHERE tc.table_name = 'gym_settings'
      AND tc.constraint_type = 'PRIMARY KEY'
      AND cc.column_name = 'gym_id'
  ) THEN
    RAISE NOTICE 'gym_settings already restructured, skipping';
    RETURN;
  END IF;

  -- Add gym_id column if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'gym_settings' AND column_name = 'gym_id'
  ) THEN
    EXECUTE format('ALTER TABLE gym_settings ADD COLUMN gym_id UUID REFERENCES gyms(id) DEFAULT %L', favbjj_id);
  END IF;

  -- Backfill the existing single row
  UPDATE gym_settings SET gym_id = favbjj_id WHERE gym_id IS NULL;

  -- Make NOT NULL
  ALTER TABLE gym_settings ALTER COLUMN gym_id SET NOT NULL;

  -- Drop old PK on id, drop the id column itself, make gym_id the new PK
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_name = 'gym_settings' AND constraint_name = 'gym_settings_pkey'
  ) THEN
    ALTER TABLE gym_settings DROP CONSTRAINT gym_settings_pkey;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'gym_settings' AND column_name = 'id'
  ) THEN
    ALTER TABLE gym_settings DROP COLUMN id;
  END IF;

  ALTER TABLE gym_settings ADD PRIMARY KEY (gym_id);

  -- Drop the temp default now that backfill is done
  ALTER TABLE gym_settings ALTER COLUMN gym_id DROP DEFAULT;

  RAISE NOTICE 'gym_settings restructured: gym_id is now PK';
END $$;
