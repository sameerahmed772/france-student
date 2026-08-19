-- 1.1 Boost Protection Trigger
-- Prevent non-admin users from manipulating boost fields on marketplace_listings.
-- Boost updates may only come from admin procedures or service-role (e.g. Stripe webhook).

CREATE OR REPLACE FUNCTION public.enforce_marketplace_listing_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  seller_verified boolean;
  seller_banned boolean;
  is_admin boolean := public.marketplace_is_admin();
BEGIN
  -- Price validation
  IF NEW.price_eur < 0 OR (NEW.agency_fee_eur IS NOT NULL AND NEW.agency_fee_eur < 0) THEN
    RAISE EXCEPTION 'Prices and fees cannot be negative';
  END IF;

  -- Type validation
  IF NEW.listing_type NOT IN ('sell', 'housing') THEN
    RAISE EXCEPTION 'Invalid marketplace listing type';
  END IF;
  IF NEW.listing_type = 'housing' THEN
    NEW.is_housing := true;
  END IF;

  -- Availability status validation
  IF NEW.availability_status IS NULL THEN
    NEW.availability_status := 'available';
  END IF;
  IF NEW.availability_status NOT IN ('available', 'sold', 'rented') THEN
    RAISE EXCEPTION 'Invalid marketplace availability status';
  END IF;

  -- Contact-info check on title/description
  IF public.marketplace_contact_text(NEW.title) OR public.marketplace_contact_text(NEW.description) THEN
    RAISE EXCEPTION 'URLs, email addresses and phone numbers are not allowed in listings';
  END IF;

  -- Seller verification & ban checks
  SELECT verified, banned INTO seller_verified, seller_banned
  FROM public.marketplace_profiles
  WHERE user_id = NEW.seller_id;

  IF NOT is_admin AND COALESCE(seller_banned, false) THEN
    RAISE EXCEPTION 'This marketplace account is banned';
  END IF;
  IF NOT is_admin AND TG_OP = 'INSERT' AND NOT COALESCE(seller_verified, false) THEN
    RAISE EXCEPTION 'Marketplace seller verification is required';
  END IF;

  -- Non-admin UPDATE restrictions
  IF NOT is_admin AND TG_OP = 'UPDATE' THEN
    -- Immutable admin-controlled fields
    NEW.seller_id        := OLD.seller_id;
    NEW.approved         := OLD.approved;
    NEW.admin_notes      := OLD.admin_notes;
    NEW.is_active        := OLD.is_active;
    NEW.approved         := false;

    -- *** BOOST FIELD PROTECTION ***
    -- Non-admin users cannot alter any boost-related columns.
    NEW.boost_level        := OLD.boost_level;
    NEW.boost_expires_at   := OLD.boost_expires_at;
    NEW.boost_requested_at := OLD.boost_requested_at;
    NEW.boost_note         := OLD.boost_note;
  END IF;

  -- Non-admin INSERT: lock boost fields to defaults
  IF NOT is_admin AND TG_OP = 'INSERT' THEN
    NEW.boost_level        := 'none';
    NEW.boost_expires_at   := NULL;
    NEW.boost_requested_at := NULL;
    NEW.boost_note         := NULL;
  END IF;

  -- Sold/rented listings become inactive
  IF NEW.availability_status IN ('sold', 'rented') THEN
    NEW.is_active := false;
  END IF;

  RETURN NEW;
END;
$$;

-- Re-apply the trigger (idempotent)
DROP TRIGGER IF EXISTS marketplace_listings_guard ON public.marketplace_listings;
CREATE TRIGGER marketplace_listings_guard
  BEFORE INSERT OR UPDATE ON public.marketplace_listings
  FOR EACH ROW EXECUTE FUNCTION public.enforce_marketplace_listing_changes();

-- Ensure trigger function is not directly callable by clients
REVOKE ALL ON FUNCTION public.enforce_marketplace_listing_changes() FROM PUBLIC, anon, authenticated;

NOTIFY pgrst, 'reload schema';
