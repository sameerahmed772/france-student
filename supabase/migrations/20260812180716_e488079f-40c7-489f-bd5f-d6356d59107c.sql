-- 1) Prevent spoofing user_id on inserts
DROP POLICY IF EXISTS "Anyone can submit a request" ON public.contact_requests;
CREATE POLICY "Anonymous can submit a request"
  ON public.contact_requests FOR INSERT TO anon
  WITH CHECK (user_id IS NULL);
CREATE POLICY "Users submit requests as themselves"
  ON public.contact_requests FOR INSERT TO authenticated
  WITH CHECK (user_id IS NULL OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Anyone can leave feedback" ON public.content_feedback;
CREATE POLICY "Anonymous can leave feedback"
  ON public.content_feedback FOR INSERT TO anon
  WITH CHECK (user_id IS NULL);
CREATE POLICY "Users leave feedback as themselves"
  ON public.content_feedback FOR INSERT TO authenticated
  WITH CHECK (user_id IS NULL OR auth.uid() = user_id);

-- 2) ai_questions: let users insert and read their own rows
CREATE POLICY "Users insert own ai questions"
  ON public.ai_questions FOR INSERT TO authenticated
  WITH CHECK (user_id IS NULL OR auth.uid() = user_id);
CREATE POLICY "Anonymous insert ai questions"
  ON public.ai_questions FOR INSERT TO anon
  WITH CHECK (user_id IS NULL);
CREATE POLICY "Users read own ai questions"
  ON public.ai_questions FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
GRANT SELECT, INSERT ON public.ai_questions TO authenticated;
GRANT INSERT ON public.ai_questions TO anon;

-- 3) SECURITY DEFINER trigger functions must not be callable from the API
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

-- 4) user_tool_data: keep admin access read-only explicitly (no ALL/anon write path)
REVOKE ALL ON public.user_tool_data FROM anon;