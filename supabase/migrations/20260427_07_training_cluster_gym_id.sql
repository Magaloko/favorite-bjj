-- supabase/migrations/20260427_07_training_cluster_gym_id.sql
-- Add gym_id to training cluster. Idempotent.

DO $$
DECLARE
  favbjj_id UUID := (SELECT id FROM gyms WHERE slug='favbjj');
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'training_logs', 'training_reports',
    'curriculum', 'curriculum_sessions',
    'quizzes', 'quiz_tasks',
    'coach_profiles', 'coach_notes', 'session_notes',
    'badges', 'badge_assignments',
    'sparring_ratings'
  ];
BEGIN
  IF favbjj_id IS NULL THEN
    RAISE EXCEPTION 'Favorite BJJ gym not found — apply 20260427_01_gyms_foundation.sql first';
  END IF;

  FOREACH tbl IN ARRAY tables LOOP
    IF to_regclass('public.' || tbl) IS NULL THEN
      RAISE NOTICE 'Skipping %: table does not exist', tbl;
      CONTINUE;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.columns
               WHERE table_schema='public' AND table_name=tbl AND column_name='gym_id') THEN
      RAISE NOTICE 'Skipping %: gym_id already exists', tbl;
      CONTINUE;
    END IF;

    EXECUTE format('ALTER TABLE %I ADD COLUMN gym_id UUID REFERENCES gyms(id) DEFAULT %L', tbl, favbjj_id);
    EXECUTE format('UPDATE %I SET gym_id = $1 WHERE gym_id IS NULL', tbl) USING favbjj_id;
    EXECUTE format('ALTER TABLE %I ALTER COLUMN gym_id SET NOT NULL', tbl);
    EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON %I (gym_id)', tbl || '_gym_id_idx', tbl);
    RAISE NOTICE 'Added gym_id to %', tbl;
  END LOOP;
END $$;
