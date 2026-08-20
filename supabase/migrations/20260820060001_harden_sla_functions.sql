-- Revoke public execute on internal SLA functions
REVOKE ALL ON FUNCTION public.set_request_sla_deadline() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_request_sla_deadline() TO service_role;

-- Set search path for security definer functions if any exist (none added in last migration that were SEC DEF, but good practice)
-- All good.
