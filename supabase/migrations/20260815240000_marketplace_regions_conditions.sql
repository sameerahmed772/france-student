ALTER TABLE public.marketplace_listings
  ADD COLUMN IF NOT EXISTS region text;

ALTER TABLE public.marketplace_listings
  DROP CONSTRAINT IF EXISTS marketplace_listings_region_check;
ALTER TABLE public.marketplace_listings
  ADD CONSTRAINT marketplace_listings_region_check CHECK (
    region IS NULL OR region IN (
      'Auvergne-Rhône-Alpes', 'Bourgogne-Franche-Comté', 'Bretagne', 'Centre-Val de Loire',
      'Corse', 'Grand Est', 'Hauts-de-France', 'Île-de-France', 'Normandie',
      'Nouvelle-Aquitaine', 'Occitanie', 'Pays de la Loire', 'Provence-Alpes-Côte d''Azur',
      'Guadeloupe', 'Guyane', 'Martinique', 'Mayotte', 'La Réunion'
    )
  ) NOT VALID;

ALTER TABLE public.marketplace_listings
  DROP CONSTRAINT IF EXISTS marketplace_listings_city_length_check;
ALTER TABLE public.marketplace_listings
  ADD CONSTRAINT marketplace_listings_city_length_check
  CHECK (char_length(city) BETWEEN 1 AND 20) NOT VALID;

ALTER TABLE public.marketplace_listings
  DROP CONSTRAINT IF EXISTS marketplace_listings_description_length_check;
ALTER TABLE public.marketplace_listings
  ADD CONSTRAINT marketplace_listings_description_length_check
  CHECK (char_length(description) BETWEEN 1 AND 1000) NOT VALID;

CREATE OR REPLACE FUNCTION public.marketplace_listing_details_guard()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE allowed_conditions text[];
BEGIN
  IF TG_OP = 'INSERT' AND (NEW.region IS NULL OR btrim(NEW.region) = '') THEN
    RAISE EXCEPTION 'A French region is required';
  END IF;
  IF NEW.region IS NOT NULL AND NEW.region NOT IN (
    'Auvergne-Rhône-Alpes', 'Bourgogne-Franche-Comté', 'Bretagne', 'Centre-Val de Loire',
    'Corse', 'Grand Est', 'Hauts-de-France', 'Île-de-France', 'Normandie',
    'Nouvelle-Aquitaine', 'Occitanie', 'Pays de la Loire', 'Provence-Alpes-Côte d''Azur',
    'Guadeloupe', 'Guyane', 'Martinique', 'Mayotte', 'La Réunion'
  ) THEN RAISE EXCEPTION 'Select a valid French region'; END IF;
  IF char_length(btrim(NEW.city)) > 20 THEN RAISE EXCEPTION 'City must be 20 characters or fewer'; END IF;
  IF char_length(NEW.description) > 1000 OR char_length(COALESCE(NEW.description_fr, '')) > 1000 THEN
    RAISE EXCEPTION 'Descriptions must be 1000 characters or fewer';
  END IF;
  allowed_conditions := CASE WHEN NEW.listing_type = 'housing'
    THEN ARRAY['New', 'Recently renovated', 'Very good', 'Good', 'Needs renovation']
    ELSE ARRAY['New with tags', 'New without tags', 'Very good', 'Good', 'Satisfactory']
  END;
  IF NEW.condition IS NOT NULL AND NEW.condition <> '' AND NOT (NEW.condition = ANY(allowed_conditions)) THEN
    RAISE EXCEPTION 'Select a valid condition for this listing type';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS marketplace_listing_details_guard ON public.marketplace_listings;
CREATE TRIGGER marketplace_listing_details_guard BEFORE INSERT OR UPDATE ON public.marketplace_listings
  FOR EACH ROW EXECUTE FUNCTION public.marketplace_listing_details_guard();

CREATE INDEX IF NOT EXISTS marketplace_listings_region_browse_idx
  ON public.marketplace_listings (region, listing_type, approved, is_active, created_at DESC);
