-- Web Push subscriptions. One row per browser/device per user.
-- Endpoint is globally unique (browser-assigned). Service role used for sending.

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id  UUID        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  endpoint    TEXT        NOT NULL UNIQUE,
  p256dh      TEXT        NOT NULL,
  auth        TEXT        NOT NULL,
  role        TEXT        NOT NULL DEFAULT 'member',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_push_subs_profile ON push_subscriptions(profile_id);
CREATE INDEX IF NOT EXISTS idx_push_subs_role    ON push_subscriptions(role);

ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;

-- Users manage only their own subscriptions
DO $$ BEGIN
  CREATE POLICY "push_subs_own_select" ON push_subscriptions
    FOR SELECT USING (profile_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "push_subs_own_insert" ON push_subscriptions
    FOR INSERT WITH CHECK (profile_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "push_subs_own_delete" ON push_subscriptions
    FOR DELETE USING (profile_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Service role (SUPABASE_SERVICE_ROLE_KEY) bypasses RLS automatically
-- and is used for server-side fan-out when sending push notifications
