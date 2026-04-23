-- notification_settings: controls which event types fire email / telegram notifications.
-- Stored as a JSONB column on a singleton row (id = 1).
-- Structure: { "session.created": { "email": true, "telegram": true }, ... }
-- Defaults: all events enabled for both channels (backwards-compatible).

CREATE TABLE IF NOT EXISTS notification_settings (
  id          INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  settings    JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed with all known event types — all enabled by default
INSERT INTO notification_settings (id, settings) VALUES (1, '{
  "lead.created":        {"email": true, "telegram": true},
  "lead.status_changed": {"email": true, "telegram": true},
  "user.registered":     {"email": true, "telegram": true},
  "user.login":          {"email": false, "telegram": false},
  "booking.created":     {"email": true, "telegram": true},
  "booking.cancelled":   {"email": true, "telegram": true},
  "checkin.recorded":    {"email": false, "telegram": true},
  "session.created":     {"email": true, "telegram": true},
  "session.updated":     {"email": true, "telegram": true},
  "session.cancelled":   {"email": true, "telegram": true},
  "belt.promoted":       {"email": true, "telegram": true},
  "member.updated":      {"email": false, "telegram": false},
  "member.role_changed": {"email": true, "telegram": true},
  "classtype.upserted":  {"email": false, "telegram": true},
  "classtype.deleted":   {"email": true, "telegram": true},
  "gym.info_updated":    {"email": false, "telegram": true},
  "gym.hours_updated":   {"email": false, "telegram": true},
  "gym.policies_updated":{"email": false, "telegram": true},
  "waitlist.promoted":   {"email": true, "telegram": true},
  "training.reminder":   {"email": true, "telegram": true},
  "member.belt_promoted":{"email": true, "telegram": true},
  "trial.confirmation":  {"email": true, "telegram": true},
  "monthly.report":      {"email": true, "telegram": false},
  "birthday.wish":       {"email": true, "telegram": false}
}'::jsonb)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE notification_settings ENABLE ROW LEVEL SECURITY;

-- Readable only by authenticated staff/owner (not anon)
CREATE POLICY "notification_settings readable by owner"
  ON notification_settings FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role IN ('owner', 'developer', 'coach')
  ));

CREATE POLICY "notification_settings writable by owner"
  ON notification_settings FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role IN ('owner', 'developer')
  ))
  WITH CHECK (true);
