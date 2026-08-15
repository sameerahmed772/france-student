-- Recovery migration for projects where the accommodation migration was marked
-- applied but the table was not present in the live database/schema cache.
CREATE TABLE IF NOT EXISTS public.accommodation_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  title text NOT NULL,
  city text NOT NULL,
  region text NOT NULL,
  address text NOT NULL,
  price_eur integer NOT NULL,
  agency_fee_eur integer,
  caf_eligible boolean NOT NULL DEFAULT false,
  domicile_provided boolean NOT NULL DEFAULT false,
  visale_accepted boolean NOT NULL DEFAULT false,
  minimum_stay_months integer NOT NULL DEFAULT 1,
  description text NOT NULL,
  amenities text[] NOT NULL DEFAULT '{}',
  image_urls text[] NOT NULL DEFAULT '{}',
  contact_name text,
  contact_email text,
  website_url text,
  is_active boolean NOT NULL DEFAULT true
);

ALTER TABLE public.accommodation_listings ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'accommodation_listings'
      AND policyname = 'Anyone can read active accommodation listings'
  ) THEN
    CREATE POLICY "Anyone can read active accommodation listings"
      ON public.accommodation_listings FOR SELECT
      USING (is_active = true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'accommodation_listings'
      AND policyname = 'Admins manage accommodation listings'
  ) THEN
    CREATE POLICY "Admins manage accommodation listings"
      ON public.accommodation_listings FOR ALL TO authenticated
      USING (public.has_role(auth.uid(), 'admin'))
      WITH CHECK (public.has_role(auth.uid(), 'admin'));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'accommodation_listings_updated_at'
      AND tgrelid = 'public.accommodation_listings'::regclass
  ) THEN
    CREATE TRIGGER accommodation_listings_updated_at
      BEFORE UPDATE ON public.accommodation_listings
      FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
END $$;

INSERT INTO storage.buckets (id, name, public)
VALUES ('accommodation-photos', 'accommodation-photos', true)
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public, name = EXCLUDED.name;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Anyone can view accommodation photos') THEN
    CREATE POLICY "Anyone can view accommodation photos" ON storage.objects FOR SELECT USING (bucket_id = 'accommodation-photos');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Admins upload accommodation photos') THEN
    CREATE POLICY "Admins upload accommodation photos" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'accommodation-photos' AND public.has_role(auth.uid(), 'admin'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Admins update accommodation photos') THEN
    CREATE POLICY "Admins update accommodation photos" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'accommodation-photos' AND public.has_role(auth.uid(), 'admin')) WITH CHECK (bucket_id = 'accommodation-photos' AND public.has_role(auth.uid(), 'admin'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Admins delete accommodation photos') THEN
    CREATE POLICY "Admins delete accommodation photos" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'accommodation-photos' AND public.has_role(auth.uid(), 'admin'));
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
