-- 1.4 SECURITY DEFINER Function Lockdown
-- Comprehensive sweep: revoke direct execution from public/anon/authenticated
-- on all trigger functions and set search_path. Grant only where needed.

-- ── Switch set_updated_at to SECURITY INVOKER (no elevated access needed) ──
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ── Revoke all trigger functions from direct invocation ────────────────────
-- These are invoked by the database engine, not by client calls.

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_user_verified() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.log_role_change() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.enforce_marketplace_profile_changes() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.enforce_marketplace_listing_changes() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.enforce_marketplace_message_rules() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.deactivate_banned_marketplace_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.marketplace_offer_guard() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.marketplace_offer_notify() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.marketplace_multilingual_contact_guard() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.marketplace_boost_request_notify() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.enforce_marketplace_boost_request() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.enforce_room_viewing_request_changes() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.enforce_room_viewing_status_transition() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.prevent_closed_ticket_messages() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.touch_support_ticket() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.marketplace_message_notify() FROM PUBLIC, anon, authenticated;

-- ── Ensure SECURITY DEFINER helpers have proper grants ─────────────────────

-- has_role: needed by RLS policies, must be callable by authenticated
-- Already SECURITY DEFINER with search_path
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- marketplace_is_admin: used in RLS policies and triggers
REVOKE ALL ON FUNCTION public.marketplace_is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.marketplace_is_admin() TO authenticated, service_role;

-- marketplace_contact_text: IMMUTABLE SQL function, safe to keep accessible
-- (needed for client-side validation feedback, used in triggers)
REVOKE ALL ON FUNCTION public.marketplace_contact_text(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.marketplace_contact_text(text) TO anon, authenticated, service_role;

-- record_marketplace_listing_view: public-facing RPC
REVOKE ALL ON FUNCTION public.record_marketplace_listing_view(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_marketplace_listing_view(uuid) TO anon, authenticated, service_role;

-- create_support_ticket: authenticated-only RPC
REVOKE ALL ON FUNCTION public.create_support_ticket(text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_support_ticket(text, text, text, text) TO authenticated;

-- upsert_admin_note: authenticated-only (admin check is inside the function)
-- Already granted in the admin notes migration

-- log_auth_event: authenticated + service_role
-- Already granted in the auth hardening migration

NOTIFY pgrst, 'reload schema';
