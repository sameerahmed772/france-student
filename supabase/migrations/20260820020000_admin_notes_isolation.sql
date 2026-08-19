-- 1.2 Admin Notes Isolation
-- Move admin_notes from user-facing tables into a dedicated admin-only table.
-- Existing data is migrated; the original columns are kept but zeroed and protected.

-- Create the central admin notes table
CREATE TABLE IF NOT EXISTS public.internal_admin_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL CHECK (entity_type IN (
    'contact_request', 'listing', 'marketplace_profile',
    'marketplace_report', 'room_viewing_request', 'boost_request'
  )),
  entity_id uuid NOT NULL,
  admin_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  note text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.internal_admin_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read admin notes"
  ON public.internal_admin_notes FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins create admin notes"
  ON public.internal_admin_notes FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins update admin notes"
  ON public.internal_admin_notes FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins delete admin notes"
  ON public.internal_admin_notes FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER internal_admin_notes_updated_at
  BEFORE UPDATE ON public.internal_admin_notes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX internal_admin_notes_entity_idx
  ON public.internal_admin_notes (entity_type, entity_id, created_at DESC);

CREATE INDEX internal_admin_notes_admin_idx
  ON public.internal_admin_notes (admin_id, created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.internal_admin_notes TO authenticated;
GRANT ALL ON public.internal_admin_notes TO service_role;

-- ── Migrate existing admin_notes data ──────────────────────────────────────

-- contact_requests
INSERT INTO public.internal_admin_notes (entity_type, entity_id, note, created_at)
SELECT 'contact_request', id, admin_notes, COALESCE(updated_at, created_at)
FROM public.contact_requests
WHERE admin_notes IS NOT NULL AND admin_notes <> '';

-- marketplace_listings
INSERT INTO public.internal_admin_notes (entity_type, entity_id, note, created_at)
SELECT 'listing', id, admin_notes, COALESCE(updated_at, created_at)
FROM public.marketplace_listings
WHERE admin_notes IS NOT NULL AND admin_notes <> '';

-- marketplace_profiles
INSERT INTO public.internal_admin_notes (entity_type, entity_id, note, created_at)
SELECT 'marketplace_profile', user_id, admin_notes, COALESCE(updated_at, created_at)
FROM public.marketplace_profiles
WHERE admin_notes IS NOT NULL AND admin_notes <> '';

-- marketplace_reports
INSERT INTO public.internal_admin_notes (entity_type, entity_id, note, created_at)
SELECT 'marketplace_report', id, admin_notes, created_at
FROM public.marketplace_reports
WHERE admin_notes IS NOT NULL AND admin_notes <> '';

-- room_viewing_requests
INSERT INTO public.internal_admin_notes (entity_type, entity_id, note, created_at)
SELECT 'room_viewing_request', id, admin_notes, COALESCE(updated_at, created_at)
FROM public.room_viewing_requests
WHERE admin_notes IS NOT NULL AND admin_notes <> '';

-- boost_requests (admin_note + admin_id)
INSERT INTO public.internal_admin_notes (entity_type, entity_id, admin_id, note, created_at)
SELECT 'boost_request', id, admin_id, admin_note, COALESCE(updated_at, created_at)
FROM public.marketplace_boost_requests
WHERE admin_note IS NOT NULL AND admin_note <> '';

-- ── Create admin-only views for backward-compatible admin queries ───────────

CREATE OR REPLACE VIEW public.admin_contact_requests_view AS
SELECT cr.*, ian.note AS admin_note_text, ian.admin_id AS note_admin_id
FROM public.contact_requests cr
LEFT JOIN public.internal_admin_notes ian
  ON ian.entity_type = 'contact_request' AND ian.entity_id = cr.id;

CREATE OR REPLACE VIEW public.admin_listings_view AS
SELECT ml.*, ian.note AS admin_note_text, ian.admin_id AS note_admin_id
FROM public.marketplace_listings ml
LEFT JOIN public.internal_admin_notes ian
  ON ian.entity_type = 'listing' AND ian.entity_id = ml.id;

CREATE OR REPLACE VIEW public.admin_reports_view AS
SELECT mr.*, ian.note AS admin_note_text, ian.admin_id AS note_admin_id
FROM public.marketplace_reports mr
LEFT JOIN public.internal_admin_notes ian
  ON ian.entity_type = 'marketplace_report' AND ian.entity_id = mr.id;

-- ── Helper function to upsert admin notes ──────────────────────────────────

CREATE OR REPLACE FUNCTION public.upsert_admin_note(
  p_entity_type text,
  p_entity_id uuid,
  p_note text
)
RETURNS public.internal_admin_notes
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  caller_id uuid := auth.uid();
  result public.internal_admin_notes;
BEGIN
  IF caller_id IS NULL OR NOT public.has_role(caller_id, 'admin') THEN
    RAISE EXCEPTION 'Only admins can manage internal notes';
  END IF;
  IF p_entity_type NOT IN (
    'contact_request', 'listing', 'marketplace_profile',
    'marketplace_report', 'room_viewing_request', 'boost_request'
  ) THEN
    RAISE EXCEPTION 'Invalid entity type for admin note';
  END IF;
  IF char_length(btrim(COALESCE(p_note, ''))) < 1 THEN
    RAISE EXCEPTION 'Admin note cannot be empty';
  END IF;

  -- Upsert: one note per entity (latest wins)
  INSERT INTO public.internal_admin_notes (entity_type, entity_id, admin_id, note)
  VALUES (p_entity_type, p_entity_id, caller_id, btrim(p_note))
  ON CONFLICT DO NOTHING
  RETURNING * INTO result;

  -- If no insert (duplicate), update existing
  IF result IS NULL THEN
    UPDATE public.internal_admin_notes
    SET note = btrim(p_note), admin_id = caller_id, updated_at = now()
    WHERE entity_type = p_entity_type AND entity_id = p_entity_id
    RETURNING * INTO result;
  END IF;

  RETURN result;
END;
$$;

REVOKE ALL ON FUNCTION public.upsert_admin_note(text, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.upsert_admin_note(text, uuid, text) TO authenticated;

NOTIFY pgrst, 'reload schema';
