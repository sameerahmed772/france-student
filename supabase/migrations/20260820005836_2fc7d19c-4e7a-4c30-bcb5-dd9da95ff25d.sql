-- Migration to enhance contact_requests for triage and tagging
-- Name: 20260820060000_contact_inbox_triage

-- Add new columns for triage and tagging
ALTER TABLE public.contact_requests 
ADD COLUMN IF NOT EXISTS tags text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
ADD COLUMN IF NOT EXISTS assigned_to uuid REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS last_activity_at timestamptz DEFAULT now();

-- Create index for performance on large queues
CREATE INDEX IF NOT EXISTS idx_contact_requests_status ON public.contact_requests(status);
CREATE INDEX IF NOT EXISTS idx_contact_requests_priority ON public.contact_requests(priority);
CREATE INDEX IF NOT EXISTS idx_contact_requests_last_activity ON public.contact_requests(last_activity_at);

-- Update last_activity_at on changes
CREATE OR REPLACE FUNCTION public.update_contact_request_activity()
RETURNS TRIGGER AS $$
BEGIN
    NEW.last_activity_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_contact_requests_activity ON public.contact_requests;
CREATE TRIGGER tr_contact_requests_activity
BEFORE UPDATE ON public.contact_requests
FOR EACH ROW
EXECUTE FUNCTION public.update_contact_request_activity();

-- Grants
GRANT UPDATE (status, admin_notes, tags, priority, assigned_to) ON public.contact_requests TO authenticated;
