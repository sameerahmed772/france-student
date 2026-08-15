ALTER TABLE public.marketplace_profiles
  ADD COLUMN IF NOT EXISTS banned boolean NOT NULL DEFAULT false;

ALTER TABLE public.marketplace_listings
  ADD COLUMN IF NOT EXISTS availability_status text NOT NULL DEFAULT 'available';

ALTER TABLE public.marketplace_listings
  DROP CONSTRAINT IF EXISTS marketplace_listings_availability_status_check;

ALTER TABLE public.marketplace_listings
  ADD CONSTRAINT marketplace_listings_availability_status_check
  CHECK (availability_status IN ('available', 'sold', 'rented'));

DROP POLICY IF EXISTS "Anyone can read approved marketplace listings" ON public.marketplace_listings;
CREATE POLICY "Anyone can read approved marketplace listings"
  ON public.marketplace_listings FOR SELECT
  USING (
    approved = true
    AND (is_active = true OR availability_status IN ('sold', 'rented'))
  );

CREATE OR REPLACE FUNCTION public.marketplace_contact_text(text_value text)
RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT COALESCE(text_value, '') ~* '(@|https?://|www\.|[0-9][0-9 .()/-]{7,}[0-9])';
$$;

CREATE OR REPLACE FUNCTION public.enforce_marketplace_profile_changes()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NOT public.marketplace_is_admin() THEN
      NEW.user_id := auth.uid(); NEW.verified := false; NEW.verification_status := 'pending';
      NEW.admin_notes := NULL; NEW.banned := false;
    END IF;
  ELSIF NOT public.marketplace_is_admin() THEN
    NEW.user_id := OLD.user_id; NEW.verified := OLD.verified;
    NEW.verification_status := OLD.verification_status; NEW.admin_notes := OLD.admin_notes;
    NEW.banned := OLD.banned;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_marketplace_listing_changes()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE seller_verified boolean; seller_banned boolean;
BEGIN
  IF NEW.price_eur < 0 OR NEW.agency_fee_eur < 0 THEN
    RAISE EXCEPTION 'Prices and fees cannot be negative';
  END IF;
  IF NEW.listing_type NOT IN ('sell', 'housing') THEN
    RAISE EXCEPTION 'Invalid marketplace listing type';
  END IF;
  IF NEW.listing_type = 'housing' THEN NEW.is_housing := true; END IF;
  IF NEW.availability_status IS NULL THEN NEW.availability_status := 'available'; END IF;
  IF NEW.availability_status NOT IN ('available', 'sold', 'rented') THEN
    RAISE EXCEPTION 'Invalid marketplace availability status';
  END IF;
  IF public.marketplace_contact_text(NEW.title) OR public.marketplace_contact_text(NEW.description) THEN
    RAISE EXCEPTION 'URLs, email addresses and phone numbers are not allowed in listings';
  END IF;
  SELECT verified, banned INTO seller_verified, seller_banned FROM public.marketplace_profiles WHERE user_id = NEW.seller_id;
  IF NOT public.marketplace_is_admin() AND COALESCE(seller_banned, false) THEN RAISE EXCEPTION 'This marketplace account is banned'; END IF;
  IF NOT public.marketplace_is_admin() AND TG_OP = 'INSERT' AND NOT COALESCE(seller_verified, false) THEN RAISE EXCEPTION 'Marketplace seller verification is required'; END IF;
  IF NOT public.marketplace_is_admin() AND TG_OP = 'UPDATE' THEN
    NEW.seller_id := OLD.seller_id; NEW.approved := OLD.approved; NEW.admin_notes := OLD.admin_notes; NEW.is_active := OLD.is_active; NEW.approved := false;
  END IF;
  IF NEW.availability_status IN ('sold', 'rented') THEN NEW.is_active := false; END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_marketplace_message_rules()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE listing_seller uuid; listing_visible boolean; sender_banned boolean;
BEGIN
  IF NEW.sender_id IS DISTINCT FROM auth.uid() AND NOT public.marketplace_is_admin() THEN
    RAISE EXCEPTION 'You can only send messages as yourself';
  END IF;
  IF NEW.body IS NULL OR length(btrim(NEW.body)) < 1 OR length(NEW.body) > 2000 THEN
    RAISE EXCEPTION 'Message must be between 1 and 2000 characters';
  END IF;
  SELECT banned INTO sender_banned FROM public.marketplace_profiles WHERE user_id = NEW.sender_id;
  IF NOT public.marketplace_is_admin() AND COALESCE(sender_banned, false) THEN RAISE EXCEPTION 'This marketplace account is banned'; END IF;
  IF public.marketplace_contact_text(NEW.body) THEN RAISE EXCEPTION 'Contact details and external links are not allowed in marketplace chat'; END IF;
  SELECT seller_id, (approved AND is_active) INTO listing_seller, listing_visible FROM public.marketplace_listings WHERE id = NEW.listing_id;
  IF NOT public.marketplace_is_admin() AND NOT COALESCE(listing_visible, false) THEN RAISE EXCEPTION 'Messages are only allowed on active approved listings'; END IF;
  IF NEW.recipient_id IS DISTINCT FROM listing_seller OR NEW.sender_id = NEW.recipient_id THEN RAISE EXCEPTION 'Invalid marketplace conversation participants'; END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.deactivate_banned_marketplace_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NEW.banned AND NOT OLD.banned THEN
    UPDATE public.marketplace_listings SET is_active = false WHERE seller_id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS marketplace_ban_effect ON public.marketplace_profiles;
CREATE TRIGGER marketplace_ban_effect
  AFTER UPDATE OF banned ON public.marketplace_profiles
  FOR EACH ROW EXECUTE FUNCTION public.deactivate_banned_marketplace_user();
