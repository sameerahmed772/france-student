-- Add attachments column to contact_requests
ALTER TABLE public.contact_requests ADD COLUMN IF NOT EXISTS attachments JSONB DEFAULT '[]'::jsonb;

-- Ensure grants are correct
GRANT SELECT, INSERT, UPDATE ON public.contact_requests TO authenticated;
GRANT ALL ON public.contact_requests TO service_role;
GRANT SELECT, INSERT ON public.contact_requests TO anon;

-- Storage policies for support-attachments bucket
-- Allow authenticated admins to read and upload
-- Allow anonymous users to upload (for the contact form)

DO $$ 
BEGIN
    -- Policy for admins to manage all support attachments
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE policyname = 'Admins can manage support attachments'
    ) THEN
        CREATE POLICY "Admins can manage support attachments"
        ON storage.objects FOR ALL
        TO authenticated
        USING (
            bucket_id = 'support-attachments' AND 
            public.has_role(auth.uid(), 'admin')
        );
    END IF;

    -- Policy for anyone (anon/auth) to upload support attachments
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE policyname = 'Anyone can upload support attachments'
    ) THEN
        CREATE POLICY "Anyone can upload support attachments"
        ON storage.objects FOR INSERT
        TO anon, authenticated
        WITH CHECK (bucket_id = 'support-attachments');
    END IF;
END $$;