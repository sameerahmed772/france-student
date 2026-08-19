-- 1.3 Auth Activity Hardening
-- Ensure auth_activity can only be written via server-side SECURITY DEFINER functions.
-- Confirms the revocations from 20260815260000 and adds a safe insert function.

-- Double-confirm: no direct INSERT for client roles
REVOKE INSERT ON public.auth_activity FROM anon;
REVOKE INSERT ON public.auth_activity FROM authenticated;

-- Drop any lingering insert policies
DROP POLICY IF EXISTS "Anonymous log auth activity" ON public.auth_activity;
DROP POLICY IF EXISTS "Users log own auth activity" ON public.auth_activity;

-- Create a strict SECURITY DEFINER function for server-side auth logging.
-- This validates all parameters and auto-attributes the caller's identity.
CREATE OR REPLACE FUNCTION public.log_auth_event(
  p_email text,
  p_event text,
  p_detail text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  allowed_events text[] := ARRAY[
    'signup', 'email_verified', 'sign_in_failed',
    'verification_code_sent', 'password_reset_requested',
    'password_reset_completed', 'role_granted', 'role_revoked'
  ];
BEGIN
  -- Validate event type
  IF p_event IS NULL OR NOT (p_event = ANY(allowed_events)) THEN
    RAISE EXCEPTION 'Invalid auth activity event type';
  END IF;

  -- Validate email
  IF p_email IS NOT NULL AND char_length(p_email) > 320 THEN
    RAISE EXCEPTION 'Email too long';
  END IF;

  -- Validate detail
  IF p_detail IS NOT NULL AND char_length(p_detail) > 500 THEN
    RAISE EXCEPTION 'Detail too long';
  END IF;

  INSERT INTO public.auth_activity (user_id, email, event, detail)
  VALUES (
    auth.uid(),  -- automatically attributed, NULL for anon callers
    lower(btrim(COALESCE(p_email, ''))),
    p_event,
    btrim(p_detail)
  );
END;
$$;

-- Only service_role and authenticated can call this function
REVOKE ALL ON FUNCTION public.log_auth_event(text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.log_auth_event(text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.log_auth_event(text, text, text) TO service_role;

NOTIFY pgrst, 'reload schema';
