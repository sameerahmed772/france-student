-- Hardening SECURITY DEFINER functions
-- 1. record_marketplace_listing_view
REVOKE ALL ON FUNCTION public.record_marketplace_listing_view(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_marketplace_listing_view(uuid) TO anon, authenticated, service_role;
-- (Linter may still warn about anon/authenticated access, but this is required for the feature)

-- 2. has_role
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- 3. create_support_ticket
REVOKE ALL ON FUNCTION public.create_support_ticket(text, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_support_ticket(text, text, text, text) TO authenticated, service_role;

-- 4. marketplace_is_admin
REVOKE ALL ON FUNCTION public.marketplace_is_admin() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.marketplace_is_admin() TO authenticated, service_role;

-- 5. Touch up search_path for all SECURITY DEFINER functions to prevent search_path injection
ALTER FUNCTION public.record_marketplace_listing_view(uuid) SET search_path = public;
ALTER FUNCTION public.has_role(uuid, public.app_role) SET search_path = public;
ALTER FUNCTION public.create_support_ticket(text, text, text, text) SET search_path = public;
ALTER FUNCTION public.marketplace_is_admin() SET search_path = public;

-- Hardening RLS Policies
-- ai_questions: Ensure users can only select their own data, and admins can select all.
DROP POLICY IF EXISTS "Users read own ai questions" ON public.ai_questions;
CREATE POLICY "Users read own ai questions" ON public.ai_questions 
FOR SELECT TO authenticated 
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- user_tool_data: Ensure admins can also insert/update/delete tool data if needed, but with proper checks.
DROP POLICY IF EXISTS "Admins read tool data" ON public.user_tool_data;
CREATE POLICY "Admins manage all tool data" ON public.user_tool_data 
FOR ALL TO authenticated 
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Ensure newsletter_subscribers admin policies are robust
DROP POLICY IF EXISTS "Admins read subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Admins manage subscribers" ON public.newsletter_subscribers
FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Final schema reload
NOTIFY pgrst, 'reload schema';
