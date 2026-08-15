CREATE TABLE public.marketplace_digest_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  window_start timestamptz NOT NULL,
  window_end timestamptz NOT NULL,
  total_searches integer NOT NULL DEFAULT 0,
  total_matches integer NOT NULL DEFAULT 0,
  total_recipients integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'queued',
  error text
);

ALTER TABLE public.marketplace_digest_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read digest runs" ON public.marketplace_digest_runs FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage digest runs" ON public.marketplace_digest_runs FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

