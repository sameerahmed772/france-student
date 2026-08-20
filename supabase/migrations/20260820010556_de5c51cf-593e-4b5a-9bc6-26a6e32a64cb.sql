CREATE TABLE public.request_timeline (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id uuid REFERENCES public.contact_requests(id) ON DELETE CASCADE NOT NULL,
    actor_id uuid REFERENCES auth.users(id) NOT NULL,
    action_type text NOT NULL,
    description text NOT NULL,
    created_at timestamptz DEFAULT now() NOT NULL
);

GRANT SELECT ON public.request_timeline TO authenticated;
GRANT ALL ON public.request_timeline TO service_role;

ALTER TABLE public.request_timeline ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all timeline entries"
ON public.request_timeline
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_request_timeline_request_id ON public.request_timeline(request_id);
