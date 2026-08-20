-- Add attachments column to contact_requests
ALTER TABLE public.contact_requests ADD COLUMN IF NOT EXISTS attachments JSONB DEFAULT '[]'::jsonb;

-- Ensure grants are correct
GRANT SELECT, INSERT, UPDATE ON public.contact_requests TO authenticated;
GRANT ALL ON public.contact_requests TO service_role;
GRANT SELECT, INSERT ON public.contact_requests TO anon;
