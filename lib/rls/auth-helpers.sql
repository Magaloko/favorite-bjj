-- lib/rls/auth-helpers.sql
-- Documentation copy of the auth helper installed by
-- supabase/migrations/20260427_03_jwt_hook.sql. Kept in sync with that migration.

-- Returns the current user's gym_id.
-- 1) JWT path: reads from app_metadata.gym_id (set by the auth hook in Task 4)
-- 2) Fallback path: queries profiles.gym_id (set by Task 3)
--
-- Both paths are tolerant of the other not yet existing during migration sequence:
--   - JWT may not have the claim yet (returns NULL there, falls through)
--   - profiles.gym_id may not exist yet (the column-existence check skips the query)
--
-- Lives in `public` schema (not `auth`) for Supabase Dashboard SQL Editor compatibility.
-- RLS policies reference it as `public.current_gym_id()`.

CREATE OR REPLACE FUNCTION public.current_gym_id()
RETURNS UUID
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_gym_id UUID;
  v_has_column BOOLEAN;
BEGIN
  -- JWT path
  v_gym_id := NULLIF(auth.jwt() -> 'app_metadata' ->> 'gym_id', '')::uuid;
  IF v_gym_id IS NOT NULL THEN
    RETURN v_gym_id;
  END IF;

  -- Fallback path: only query profiles.gym_id if column exists yet
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'gym_id'
  ) INTO v_has_column;

  IF v_has_column THEN
    EXECUTE 'SELECT gym_id FROM public.profiles WHERE id = auth.uid()' INTO v_gym_id;
  END IF;

  RETURN v_gym_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.current_gym_id() TO authenticated, anon;

COMMENT ON FUNCTION public.current_gym_id() IS
  'Returns current user gym_id from JWT app_metadata, fallback to profiles table';
