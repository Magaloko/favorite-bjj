-- supabase/migrations/20260427_08_admin_cluster_gym_id.sql
-- Add gym_id to admin cluster. Idempotent.

DO $$
DECLARE
  favbjj_id UUID := (SELECT id FROM gyms WHERE slug='favbjj');
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'audit_log', 'broadcasts', 'notifications', 'push_subscriptions',
    'notification_settings', 'gear', 'groups', 'group_members',
    'competitions', 'tournaments', 'tournament_entries',
    'gym_directions', 'timers', 'contract_settings'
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
