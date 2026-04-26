-- Rate-limiting table for lead form submissions
CREATE TABLE IF NOT EXISTS lead_requests (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ip_address  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lead_requests_ip_time
  ON lead_requests (ip_address, created_at DESC);

-- RPC: inserts lead with built-in rate limit (max 3 per IP per 15 min)
CREATE OR REPLACE FUNCTION insert_lead_with_rate_limit(
  p_full_name  TEXT,
  p_email      TEXT,
  p_phone      TEXT,
  p_message    TEXT,
  p_source     TEXT,
  p_ip_address TEXT
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  recent_count INT;
  new_lead_id  UUID;
BEGIN
  SELECT COUNT(*) INTO recent_count
  FROM public.lead_requests
  WHERE ip_address = p_ip_address
    AND created_at > NOW() - INTERVAL '15 minutes';

  IF recent_count >= 3 THEN
    RETURN jsonb_build_object('error', 'Zu viele Anfragen. Bitte versuche es später erneut.');
  END IF;

  INSERT INTO public.lead_requests (ip_address) VALUES (p_ip_address);

  INSERT INTO public.leads (full_name, email, phone, message, source, status)
  VALUES (p_full_name, p_email, p_phone, p_message, p_source, 'new')
  ON CONFLICT DO NOTHING
  RETURNING id INTO new_lead_id;

  IF new_lead_id IS NULL THEN
    RETURN jsonb_build_object('error', 'Diese E-Mail wurde bereits eingetragen.');
  END IF;

  RETURN jsonb_build_object('success', true, 'id', new_lead_id);
END;
$$;

-- Replace open INSERT policy with locked-down one (only via RPC now)
DROP POLICY IF EXISTS "leads_public_insert" ON leads;
CREATE POLICY "leads_public_insert" ON leads FOR INSERT WITH CHECK (FALSE);
