-- Housing condition describes furnishing only. Existing non-housing
-- marketplace condition values remain unchanged.
CREATE OR REPLACE FUNCTION public.marketplace_listing_details_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  allowed_conditions text[];
BEGIN
  IF TG_OP = 'INSERT' AND (NEW.region IS NULL OR btrim(NEW.region) = '') THEN
    RAISE EXCEPTION 'A French region is required';
  END IF;
  IF NEW.region IS NOT NULL AND NEW.region NOT IN (
    'Auvergne-Rhône-Alpes', 'Bourgogne-Franche-Comté', 'Bretagne', 'Centre-Val de Loire',
    'Corse', 'Grand Est', 'Hauts-de-France', 'Île-de-France', 'Normandie',
    'Nouvelle-Aquitaine', 'Occitanie', 'Pays de la Loire', 'Provence-Alpes-Côte d''Azur',
    'Guadeloupe', 'Guyane', 'Martinique', 'Mayotte', 'La Réunion'
  ) THEN
    RAISE EXCEPTION 'Select a valid French region';
  END IF;
  IF char_length(btrim(NEW.city)) > 20 THEN
    RAISE EXCEPTION 'City must be 20 characters or fewer';
  END IF;
  IF char_length(NEW.description) > 1000 OR char_length(COALESCE(NEW.description_fr, '')) > 1000 THEN
    RAISE EXCEPTION 'Descriptions must be 1000 characters or fewer';
  END IF;
  allowed_conditions := CASE WHEN NEW.listing_type = 'housing'
    THEN ARRAY['Furnished', 'Unfurnished']
    ELSE ARRAY['New with tags', 'New without tags', 'Very good', 'Good', 'Satisfactory']
  END;
  IF NEW.condition IS NOT NULL AND NEW.condition <> '' AND NOT (NEW.condition = ANY(allowed_conditions)) THEN
    RAISE EXCEPTION 'Select a valid condition for this listing type';
  END IF;
  RETURN NEW;
END;
$$;

ALTER TABLE public.marketplace_listings
  DROP CONSTRAINT IF EXISTS marketplace_listings_housing_condition_check;

ALTER TABLE public.marketplace_listings
  ADD CONSTRAINT marketplace_listings_housing_condition_check
  CHECK (
    listing_type <> 'housing'
    OR condition IS NULL
    OR condition IN ('Furnished', 'Unfurnished')
  ) NOT VALID;
