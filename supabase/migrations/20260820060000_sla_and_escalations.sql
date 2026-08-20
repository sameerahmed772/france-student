-- Add SLA-related columns to contact_requests
ALTER TABLE public.contact_requests
ADD COLUMN sla_deadline timestamptz,
ADD COLUMN is_escalated boolean DEFAULT false,
ADD COLUMN escalation_reason text,
ADD COLUMN last_reminded_at timestamptz;

-- Create SLA configuration table
CREATE TABLE public.sla_configs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    priority public.request_priority NOT NULL UNIQUE,
    response_time_hours integer NOT NULL,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Seed default SLA rules
INSERT INTO public.sla_configs (priority, response_time_hours) VALUES
('urgent', 4),
('high', 12),
('medium', 24),
('low', 48)
ON CONFLICT (priority) DO UPDATE SET response_time_hours = EXCLUDED.response_time_hours;

-- Trigger to set SLA deadline based on priority
CREATE OR REPLACE FUNCTION public.set_request_sla_deadline()
RETURNS trigger AS $$
DECLARE
    v_hours integer;
BEGIN
    SELECT response_time_hours INTO v_hours FROM public.sla_configs WHERE priority = NEW.priority;
    IF v_hours IS NOT NULL THEN
        NEW.sla_deadline := NEW.created_at + (v_hours || ' hours')::interval;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_set_sla_deadline
BEFORE INSERT ON public.contact_requests
FOR EACH ROW EXECUTE FUNCTION public.set_request_sla_deadline();

-- Grant access
GRANT SELECT ON public.sla_configs TO authenticated;
GRANT ALL ON public.sla_configs TO service_role;
GRANT ALL ON public.contact_requests TO authenticated;

-- Add comment for documentation
COMMENT ON COLUMN public.contact_requests.sla_deadline IS 'Calculated deadline based on priority SLA rules';
