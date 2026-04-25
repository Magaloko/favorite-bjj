-- profiles: invite system + contact fields
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS invite_code      text UNIQUE,
  ADD COLUMN IF NOT EXISTS telegram_handle  text,
  ADD COLUMN IF NOT EXISTS whatsapp         text;

-- tournament_participants
CREATE TABLE IF NOT EXISTS tournament_participants (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id       uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  profile_id          uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  weight_class        text,
  division            text,
  placement           int CHECK (placement BETWEEN 1 AND 3),
  placement_source    text CHECK (placement_source IN ('admin', 'member')),
  placement_confirmed boolean NOT NULL DEFAULT false,
  confirmed_by        uuid REFERENCES profiles(id),
  confirmed_at        timestamptz,
  notes               text,
  registered_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE(tournament_id, profile_id)
);

ALTER TABLE tournament_participants ENABLE ROW LEVEL SECURITY;

-- Members: SELECT own rows
CREATE POLICY "tp_member_select"
  ON tournament_participants FOR SELECT
  TO authenticated
  USING (profile_id = auth.uid());

-- Members: UPDATE own unconfirmed placement
CREATE POLICY "tp_member_update"
  ON tournament_participants FOR UPDATE
  TO authenticated
  USING (profile_id = auth.uid() AND placement_confirmed = false)
  WITH CHECK (profile_id = auth.uid());
