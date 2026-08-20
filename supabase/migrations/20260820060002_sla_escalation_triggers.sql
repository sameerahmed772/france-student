-- Trigger to set escalation based on priority change or SLA breach
CREATE OR REPLACE FUNCTION public.check_request_escalation()
RETURNS trigger AS 64347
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
64347 LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_check_escalation ON public.contact_requests;
CREATE TRIGGER tr_check_escalation
BEFORE UPDATE ON public.contact_requests
FOR EACH ROW EXECUTE FUNCTION public.check_request_escalation();

-- Revoke public execute on new trigger function
REVOKE ALL ON FUNCTION public.check_request_escalation() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_request_escalation() TO service_role;
