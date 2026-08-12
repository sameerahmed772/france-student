CREATE TABLE public.auth_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  email text,
  event text NOT NULL,
  detail text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.auth_activity TO authenticated;
GRANT INSERT ON public.auth_activity TO anon;
GRANT ALL ON public.auth_activity TO service_role;

ALTER TABLE public.auth_activity ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read auth activity" ON public.auth_activity
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users read own auth activity" ON public.auth_activity
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users log own auth activity" ON public.auth_activity
  FOR INSERT TO authenticated WITH CHECK (user_id IS NULL OR auth.uid() = user_id);

CREATE POLICY "Anonymous log auth activity" ON public.auth_activity
  FOR INSERT TO anon WITH CHECK (user_id IS NULL);

CREATE INDEX auth_activity_created_at_idx ON public.auth_activity (created_at DESC);

-- Only grant admin once the owner email is verified
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'member')
  ON CONFLICT DO NOTHING;

  IF NEW.email_confirmed_at IS NOT NULL AND lower(NEW.email) = 'yafemedo@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin')
    ON CONFLICT DO NOTHING;
  END IF;

  INSERT INTO public.auth_activity (user_id, email, event, detail)
  VALUES (NEW.id, NEW.email, 'signup', 'Account created');

  RETURN NEW;
END; $function$;

CREATE OR REPLACE FUNCTION public.handle_user_verified()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF lower(NEW.email) = 'yafemedo@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin')
    ON CONFLICT DO NOTHING;
  END IF;

  INSERT INTO public.auth_activity (user_id, email, event, detail)
  VALUES (NEW.id, NEW.email, 'email_verified', 'Email address confirmed');

  RETURN NEW;
END; $function$;

CREATE TRIGGER on_auth_user_confirmed
AFTER UPDATE OF email_confirmed_at ON auth.users
FOR EACH ROW
WHEN (OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL)
EXECUTE FUNCTION public.handle_user_verified();

CREATE OR REPLACE FUNCTION public.log_role_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  target_email text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    SELECT email INTO target_email FROM public.profiles WHERE id = NEW.user_id;
    INSERT INTO public.auth_activity (user_id, email, event, detail)
    VALUES (NEW.user_id, target_email, 'role_granted', NEW.role::text);
    RETURN NEW;
  ELSE
    SELECT email INTO target_email FROM public.profiles WHERE id = OLD.user_id;
    INSERT INTO public.auth_activity (user_id, email, event, detail)
    VALUES (OLD.user_id, target_email, 'role_revoked', OLD.role::text);
    RETURN OLD;
  END IF;
END; $function$;

CREATE TRIGGER user_roles_activity
AFTER INSERT OR DELETE ON public.user_roles
FOR EACH ROW EXECUTE FUNCTION public.log_role_change();

REVOKE EXECUTE ON FUNCTION public.handle_user_verified() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.log_role_change() FROM PUBLIC, anon, authenticated;
