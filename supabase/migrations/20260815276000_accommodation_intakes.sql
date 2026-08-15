ALTER TABLE public.accommodation_listings
  ADD COLUMN IF NOT EXISTS intake text NOT NULL DEFAULT 'september'
  CHECK (intake IN ('september', 'february'));

NOTIFY pgrst, 'reload schema';
