CREATE TABLE public.content_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  content_key text NOT NULL,
  content_label text,
  page_path text,
  helpful boolean NOT NULL,
  comment text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX content_feedback_key_idx ON public.content_feedback (content_key);
GRANT INSERT ON public.content_feedback TO anon;
GRANT SELECT, INSERT, DELETE ON public.content_feedback TO authenticated;
GRANT ALL ON public.content_feedback TO service_role;
ALTER TABLE public.content_feedback ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can leave feedback" ON public.content_feedback FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins read feedback" ON public.content_feedback FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete feedback" ON public.content_feedback FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));