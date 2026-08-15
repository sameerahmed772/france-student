CREATE TABLE public.room_viewing_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  listing_id uuid REFERENCES public.accommodation_listings(id) ON DELETE SET NULL,
  room_reference text NOT NULL CHECK (char_length(room_reference) BETWEEN 3 AND 200),
  preferred_date date,
  alternate_date date,
  notes text,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewing', 'scheduled', 'completed', 'cancelled')),
  service_fee_eur integer CHECK (service_fee_eur IS NULL OR service_fee_eur >= 0),
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.room_viewing_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users create own room viewing requests" ON public.room_viewing_requests FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users and admins read room viewing requests" ON public.room_viewing_requests FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users cancel own room viewing requests" ON public.room_viewing_requests FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE INDEX room_viewing_requests_queue_idx ON public.room_viewing_requests (status, created_at DESC);
CREATE INDEX room_viewing_requests_user_idx ON public.room_viewing_requests (user_id, created_at DESC);

CREATE TRIGGER room_viewing_requests_updated_at BEFORE UPDATE ON public.room_viewing_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

NOTIFY pgrst, 'reload schema';
