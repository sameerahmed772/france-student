-- Enforce marketplace trust rules in the database, not only in the browser.

CREATE OR REPLACE FUNCTION public.marketplace_is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT public.has_role(auth.uid(), 'admin');
$$;

CREATE OR REPLACE FUNCTION public.enforce_marketplace_profile_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NOT public.marketplace_is_admin() THEN
      NEW.user_id := auth.uid();
      NEW.verified := false;
      NEW.verification_status := 'pending';
      NEW.admin_notes := NULL;
    END IF;
  ELSIF NOT public.marketplace_is_admin() THEN
    NEW.user_id := OLD.user_id;
    NEW.verified := OLD.verified;
    NEW.verification_status := OLD.verification_status;
    NEW.admin_notes := OLD.admin_notes;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS marketplace_profiles_guard ON public.marketplace_profiles;
CREATE TRIGGER marketplace_profiles_guard
  BEFORE INSERT OR UPDATE ON public.marketplace_profiles
  FOR EACH ROW EXECUTE FUNCTION public.enforce_marketplace_profile_changes();

CREATE OR REPLACE FUNCTION public.enforce_marketplace_listing_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  seller_verified boolean;
BEGIN
  IF NEW.price_eur < 0 OR (NEW.agency_fee_eur IS NOT NULL AND NEW.agency_fee_eur < 0) THEN
    RAISE EXCEPTION 'Listing prices cannot be negative';
  END IF;

  IF NEW.listing_type NOT IN ('sell', 'housing') THEN
    RAISE EXCEPTION 'Invalid marketplace listing type';
  END IF;

  IF NEW.listing_type = 'housing' AND NOT NEW.is_housing THEN
    NEW.is_housing := true;
  END IF;

  SELECT verified INTO seller_verified
  FROM public.marketplace_profiles
  WHERE user_id = NEW.seller_id;

  IF NOT public.marketplace_is_admin() THEN
    IF TG_OP = 'INSERT' AND NOT COALESCE(seller_verified, false) THEN
      RAISE EXCEPTION 'Marketplace seller verification is required';
    END IF;
    IF TG_OP = 'UPDATE' THEN
      NEW.seller_id := OLD.seller_id;
      NEW.approved := OLD.approved;
      NEW.admin_notes := OLD.admin_notes;
      NEW.is_active := OLD.is_active;
    END IF;
    NEW.approved := false;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS marketplace_listings_guard ON public.marketplace_listings;
CREATE TRIGGER marketplace_listings_guard
  BEFORE INSERT OR UPDATE ON public.marketplace_listings
  FOR EACH ROW EXECUTE FUNCTION public.enforce_marketplace_listing_changes();

CREATE OR REPLACE FUNCTION public.enforce_marketplace_message_rules()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  listing_seller uuid;
  listing_visible boolean;
BEGIN
  IF NEW.sender_id IS DISTINCT FROM auth.uid() AND NOT public.marketplace_is_admin() THEN
    RAISE EXCEPTION 'Message sender does not match the signed-in account';
  END IF;

  SELECT seller_id, (approved AND is_active) INTO listing_seller, listing_visible
  FROM public.marketplace_listings
  WHERE id = NEW.listing_id;

  IF NOT COALESCE(listing_visible, false) AND NOT public.marketplace_is_admin() THEN
    RAISE EXCEPTION 'Messages are only allowed on active approved listings';
  END IF;
  IF NEW.recipient_id IS DISTINCT FROM listing_seller THEN
    RAISE EXCEPTION 'Messages must be addressed to the listing seller';
  END IF;
  IF NEW.sender_id = NEW.recipient_id THEN
    RAISE EXCEPTION 'You cannot message your own listing';
  END IF;
  IF NEW.body IS NULL OR length(btrim(NEW.body)) < 1 OR length(NEW.body) > 2000 THEN
    RAISE EXCEPTION 'Messages must contain between 1 and 2000 characters';
  END IF;
  IF NEW.body ~* '(@|https?://|www\.|[0-9][0-9 .()/-]{7,}[0-9])' THEN
    RAISE EXCEPTION 'Contact details and external links are not allowed in marketplace chat';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS marketplace_messages_guard ON public.marketplace_messages;
CREATE TRIGGER marketplace_messages_guard
  BEFORE INSERT ON public.marketplace_messages
  FOR EACH ROW EXECUTE FUNCTION public.enforce_marketplace_message_rules();

DROP POLICY IF EXISTS "Users manage own marketplace profile" ON public.marketplace_profiles;
CREATE POLICY "Users create own marketplace profile"
  ON public.marketplace_profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins create marketplace profiles"
  ON public.marketplace_profiles FOR INSERT TO authenticated
  WITH CHECK (public.marketplace_is_admin());
CREATE POLICY "Users update public marketplace profile"
  ON public.marketplace_profiles FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR public.marketplace_is_admin())
  WITH CHECK (auth.uid() = user_id OR public.marketplace_is_admin());

DROP POLICY IF EXISTS "Users create marketplace listings" ON public.marketplace_listings;
CREATE POLICY "Verified users create marketplace listings"
  ON public.marketplace_listings FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = seller_id
    AND EXISTS (
      SELECT 1 FROM public.marketplace_profiles p
      WHERE p.user_id = auth.uid() AND p.verified = true
    )
  );

DROP POLICY IF EXISTS "Sellers update own marketplace listings" ON public.marketplace_listings;
CREATE POLICY "Sellers update own marketplace listings"
  ON public.marketplace_listings FOR UPDATE TO authenticated
  USING (auth.uid() = seller_id OR public.marketplace_is_admin())
  WITH CHECK (auth.uid() = seller_id OR public.marketplace_is_admin());

CREATE INDEX IF NOT EXISTS marketplace_listings_browse_idx
  ON public.marketplace_listings (approved, is_active, listing_type, category, city, created_at DESC);
CREATE INDEX IF NOT EXISTS marketplace_messages_conversation_idx
  ON public.marketplace_messages (listing_id, created_at DESC);
CREATE INDEX IF NOT EXISTS marketplace_reports_status_idx
  ON public.marketplace_reports (status, created_at DESC);

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'marketplace-photos',
  'marketplace-photos',
  true,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY "Anyone can view marketplace photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'marketplace-photos');

CREATE POLICY "Verified sellers upload marketplace photos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'marketplace-photos'
    AND (storage.foldername(name))[1] = 'marketplace'
    AND (storage.foldername(name))[2] = auth.uid()::text
    AND EXISTS (
      SELECT 1 FROM public.marketplace_profiles p
      WHERE p.user_id = auth.uid() AND p.verified = true
    )
  );

CREATE POLICY "Users manage own marketplace photos"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'marketplace-photos'
    AND ((storage.foldername(name))[2] = auth.uid()::text OR public.marketplace_is_admin())
  );
