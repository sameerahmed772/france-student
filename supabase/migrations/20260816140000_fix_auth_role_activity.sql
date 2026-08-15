-- Signup and email verification must never grant elevated access automatically.
-- Admin access is assigned only by an authorized admin through the existing RLS
-- protected role-management path.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'member')
  ON CONFLICT DO NOTHING;

  INSERT INTO public.auth_activity (user_id, email, event, detail)
  VALUES (NEW.id, NEW.email, 'signup', 'Account created; default member role assigned');
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_user_verified()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.auth_activity (user_id, email, event, detail)
  VALUES (NEW.id, NEW.email, 'email_verified', 'Email address confirmed');
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_role_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target_email text;
  actor_email text;
  changed_role public.app_role;
BEGIN
  changed_role := CASE WHEN TG_OP = 'INSERT' THEN NEW.role ELSE OLD.role END;
  -- Member creation/removal is not an admin-role event and must not appear as one.
  IF changed_role <> 'admin' THEN
    RETURN CASE WHEN TG_OP = 'INSERT' THEN NEW ELSE OLD END;
  END IF;

  SELECT email INTO target_email
  FROM public.profiles
  WHERE id = CASE WHEN TG_OP = 'INSERT' THEN NEW.user_id ELSE OLD.user_id END;

  SELECT email INTO actor_email
  FROM public.profiles
  WHERE id = auth.uid();

  INSERT INTO public.auth_activity (user_id, email, event, detail)
  VALUES (
    CASE WHEN TG_OP = 'INSERT' THEN NEW.user_id ELSE OLD.user_id END,
    target_email,
    CASE WHEN TG_OP = 'INSERT' THEN 'role_granted' ELSE 'role_revoked' END,
    CASE
      WHEN TG_OP = 'INSERT' THEN format('Admin role granted by authorized admin%s', CASE WHEN actor_email IS NULL THEN '' ELSE format(' (%s)', actor_email) END)
      ELSE format('Admin role removed by authorized admin%s', CASE WHEN actor_email IS NULL THEN '' ELSE format(' (%s)', actor_email) END)
    END
  );
  RETURN CASE WHEN TG_OP = 'INSERT' THEN NEW ELSE OLD END;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_user_verified() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.log_role_change() FROM PUBLIC, anon, authenticated;
