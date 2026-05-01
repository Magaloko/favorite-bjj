-- supabase/migrations/20260427_01_gyms_foundation.sql

CREATE TABLE gyms (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         TEXT UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])?$'),
  name         TEXT NOT NULL,
  sport        TEXT NOT NULL DEFAULT 'bjj',
  status       TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','deleted')),
  plan         TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free','pro')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by   UUID  -- references auth.users(id); FK omitted for Dashboard SQL Editor compatibility
);

CREATE INDEX gyms_slug_active_idx ON gyms (slug) WHERE status = 'active';

CREATE TABLE reserved_slugs (
  slug TEXT PRIMARY KEY
);

INSERT INTO reserved_slugs (slug) VALUES
  ('app'),('admin'),('api'),('www'),('mail'),('ftp'),('blog'),
  ('static'),('assets'),('discover'),('help'),('support'),('docs'),
  ('status'),('cdn'),('public'),('private'),('auth'),('account');

CREATE TABLE platform_settings (
  id            INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  apex_gym_id   UUID REFERENCES gyms(id),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO platform_settings (id) VALUES (1);

-- Insert Favorite BJJ as the first tenant
INSERT INTO gyms (slug, name, sport, status, plan)
VALUES ('favbjj', 'Favorite Brazilian Jiu Jitsu', 'bjj', 'active', 'free');

-- Wire it as the apex tenant
UPDATE platform_settings
SET apex_gym_id = (SELECT id FROM gyms WHERE slug = 'favbjj'),
    updated_at  = now()
WHERE id = 1;

-- RLS for foundation tables
ALTER TABLE gyms ENABLE ROW LEVEL SECURITY;
ALTER TABLE reserved_slugs ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_settings ENABLE ROW LEVEL SECURITY;

-- Public read for gyms.slug → enables tenant resolution before auth
CREATE POLICY gyms_public_read ON gyms FOR SELECT USING (status = 'active');
CREATE POLICY reserved_slugs_public_read ON reserved_slugs FOR SELECT USING (true);
CREATE POLICY platform_settings_public_read ON platform_settings FOR SELECT USING (true);
