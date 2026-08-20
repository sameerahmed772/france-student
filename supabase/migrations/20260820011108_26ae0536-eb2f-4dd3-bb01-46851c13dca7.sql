-- Revoke public execute on internal SLA functions
REVOKE ALL ON FUNCTION public.set_request_sla_deadline() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_request_sla_deadline() TO service_role;
