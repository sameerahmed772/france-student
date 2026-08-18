ALTER FUNCTION public.marketplace_contact_text(text) SET search_path TO 'public';
REVOKE ALL ON FUNCTION public.marketplace_is_admin() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.marketplace_listing_details_guard() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.marketplace_contact_text(text) FROM PUBLIC, anon, authenticated;