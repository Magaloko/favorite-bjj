-- Coaches may only manage members of groups where they are the assigned coach.
-- Owners and developers retain full access.

DROP POLICY IF EXISTS "staff manage group_members" ON training_group_members;

CREATE POLICY "manage group_members"
  ON training_group_members FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
        AND role IN ('owner', 'developer')
    )
    OR EXISTS (
      SELECT 1 FROM training_groups tg
      JOIN profiles p ON p.id = auth.uid()
      WHERE tg.id = training_group_members.group_id
        AND tg.coach_id = auth.uid()
        AND p.role = 'coach'
    )
  );
