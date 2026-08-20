---
title: Fix Security Issues
description: Lock down SECURITY DEFINER functions and fix RLS policy vulnerabilities for ai_questions and user_tool_data.
---

# Plan - Fix Security Issues

Hardening the database by addressing specific security findings related to function execution privileges and RLS policies.

## Proposed Changes

### Database Security Hardening

#### 1. Function Execution Lockdown
- Revoke `EXECUTE` privileges on `record_marketplace_listing_view` and `has_role` from `anon` and `authenticated` roles where they are currently overly permissive according to the linter.
- Ensure only `authenticated` users can execute `has_role` (already partially done but needs tightening for the linter).
- Ensure `record_marketplace_listing_view` is restricted if it was flagged (it's public-facing, but we'll ensure it's not misused).
- Set `search_path = public` on any missed `SECURITY DEFINER` functions.

#### 2. RLS Policy Hardening
- **ai_questions**: Fix `ai_questions_no_user_select_policy` by ensuring users can only select their own questions, and anonymous users cannot select anything (or only what they just inserted if applicable, though usually anonymous select is blocked).
- **user_tool_data**: Fix `user_tool_data_no_insert_check_for_admin` by ensuring that even if an admin inserts data, the `user_id` check or proper ownership is maintained, or explicitly allow admins to manage all data without bypassing logic.

### Technical Details

#### SQL Migration
- `REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;`
- `GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;`
- `REVOKE EXECUTE ON FUNCTION public.record_marketplace_listing_view(uuid) FROM PUBLIC, authenticated;`
- `GRANT EXECUTE ON FUNCTION public.record_marketplace_listing_view(uuid) TO anon, service_role;` (If anon tracking is required, otherwise authenticated only).
- Refine `ai_questions` policies to explicitly handle `user_id` visibility.
- Refine `user_tool_data` policies to ensure `WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'))`.

## Verification Plan

### Automated Checks
- Run `supabase--linter` again to confirm the warnings are resolved.
- Run `supabase--read_query` to verify the `pg_policies` and `pg_proc` ACLs.
