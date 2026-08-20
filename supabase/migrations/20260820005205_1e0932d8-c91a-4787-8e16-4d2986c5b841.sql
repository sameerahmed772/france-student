-- Add consent and protection fields to contact_requests
ALTER TABLE public.contact_requests 
ADD COLUMN IF NOT EXISTS consent_privacy boolean NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS consent_marketing boolean NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS bot_score float4 DEFAULT 0.0;

-- Update RLS policies to enforce consent_privacy for inserts
DROP POLICY IF EXISTS "Anyone can submit contact requests" ON public.contact_requests;
CREATE POLICY "Anyone can submit contact requests"
ON public.contact_requests
FOR INSERT
TO anon, authenticated
WITH CHECK (
  consent_privacy = true 
  AND (char_length(full_name) >= 2)
  AND (char_length(message) >= 15)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.contact_requests TO authenticated;
GRANT INSERT ON public.contact_requests TO anon;
GRANT ALL ON public.contact_requests TO service_role;