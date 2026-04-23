-- RPC to update a single channel flag for one notification event type.
-- Uses JSONB path assignment to avoid overwriting the entire settings object.

CREATE OR REPLACE FUNCTION update_notification_channel(
  p_event_key TEXT,
  p_channel   TEXT,   -- 'email' or 'telegram'
  p_enabled   BOOLEAN
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Ensure row exists
  INSERT INTO notification_settings (id, settings)
  VALUES (1, '{}'::jsonb)
  ON CONFLICT (id) DO NOTHING;

  -- Merge the specific key->channel into settings
  UPDATE notification_settings
  SET
    settings   = jsonb_set(
                   COALESCE(settings, '{}'::jsonb),
                   ARRAY[p_event_key, p_channel],
                   to_jsonb(p_enabled),
                   true   -- create missing keys
                 ),
    updated_at = NOW()
  WHERE id = 1;
END;
$$;

-- Allow owner/developer roles to call this function
REVOKE ALL ON FUNCTION update_notification_channel(TEXT, TEXT, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION update_notification_channel(TEXT, TEXT, BOOLEAN)
  TO authenticated;
