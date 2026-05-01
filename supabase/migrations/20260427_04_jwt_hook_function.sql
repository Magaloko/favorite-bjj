-- supabase/migrations/20260427_04_jwt_hook_function.sql
-- Custom Access Token hook: embeds gym_id and role from profiles into JWT app_metadata.
-- After this migration is applied, you must enable the hook in the Supabase Dashboard:
--   Authentication → Hooks → Custom Access Token → select `custom_access_token_hook` → Enable

CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_gym_id UUID;
  v_role TEXT;
  v_claims jsonb;
BEGIN
  v_claims := event -> 'claims';

  SELECT gym_id, role
  INTO v_gym_id, v_role
  FROM profiles
  WHERE id = (event ->> 'user_id')::uuid;

  IF v_gym_id IS NOT NULL THEN
    v_claims := jsonb_set(
      v_claims,
      '{app_metadata}',
      COALESCE(v_claims -> 'app_metadata', '{}'::jsonb)
        || jsonb_build_object('gym_id', v_gym_id::text, 'role', v_role)
    );
  END IF;

  RETURN jsonb_build_object('claims', v_claims);
END;
$$;

GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(jsonb) TO supabase_auth_admin;
REVOKE EXECUTE ON FUNCTION public.custom_access_token_hook(jsonb) FROM authenticated, anon, public;
