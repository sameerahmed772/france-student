-- Enable RLS on sla_configs
ALTER TABLE public.sla_configs ENABLE ROW LEVEL SECURITY;

-- Drop existing functions to recreate them with fixed search_path
DROP FUNCTION IF EXISTS public.set_request_sla_deadline() CASCADE;
DROP FUNCTION IF EXISTS public.check_request_escalation() CASCADE;

-- Recreate set_request_sla_deadline with search_path
CREATE OR REPLACE FUNCTION public.set_request_sla_deadline()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
    v_hours integer;
BEGIN
    SELECT response_time_hours INTO v_hours FROM public.sla_configs WHERE priority = NEW.priority;
    IF v_hours IS NOT NULL THEN
        NEW.sla_deadline := NEW.created_at + (v_hours || ' hours')::interval;
    END IF;
    RETURN NEW;
END;
$$;

-- Recreate check_request_escalation with search_path
CREATE OR REPLACE FUNCTION public.check_request_escalation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    -- Auto-escalate if priority is set to urgent
    IF NEW.priority = 'urgent' AND (OLD.priority IS NULL OR OLD.priority != 'urgent') THEN
        NEW.is_escalated := true;
        NEW.escalation_reason := COALESCE(NEW.escalation_reason, 'Priority set to Urgent');
    END IF;
    
    -- Recalculate SLA if priority changed
    IF NEW.priority != OLD.priority THEN
        DECLARE
            v_hours integer;
        BEGIN
            SELECT response_time_hours INTO v_hours FROM public.sla_configs WHERE priority = NEW.priority;
            IF v_hours IS NOT NULL THEN
                NEW.sla_deadline := NEW.created_at + (v_hours || ' hours')::interval;
            END IF;
        END;
    END IF;

    RETURN NEW;
END;
$$;

-- Restore triggers
CREATE TRIGGER tr_set_sla_deadline
BEFORE INSERT ON public.contact_requests
FOR EACH ROW EXECUTE FUNCTION public.set_request_sla_deadline();

CREATE TRIGGER tr_check_escalation
BEFORE UPDATE ON public.contact_requests
FOR EACH ROW EXECUTE FUNCTION public.check_request_escalation();

-- Revoke public execute
REVOKE ALL ON FUNCTION public.set_request_sla_deadline() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_request_sla_deadline() TO service_role;

REVOKE ALL ON FUNCTION public.check_request_escalation() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_request_escalation() TO service_role;
