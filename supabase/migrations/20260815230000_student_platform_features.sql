ALTER TABLE public.marketplace_listings
  ADD COLUMN IF NOT EXISTS title_fr text,
  ADD COLUMN IF NOT EXISTS description_fr text,
  ADD COLUMN IF NOT EXISTS view_count integer NOT NULL DEFAULT 0;

CREATE POLICY "Sellers read own marketplace listings" ON public.marketplace_listings FOR SELECT TO authenticated
  USING (auth.uid() = seller_id);

CREATE TABLE public.marketplace_favorites (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  listing_id uuid NOT NULL REFERENCES public.marketplace_listings(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, listing_id)
);

CREATE TABLE public.marketplace_saved_searches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  query text NOT NULL DEFAULT '',
  listing_type text NOT NULL DEFAULT 'all' CHECK (listing_type IN ('all', 'sell', 'housing')),
  city text,
  min_price_eur integer CHECK (min_price_eur IS NULL OR min_price_eur >= 0),
  max_price_eur integer CHECK (max_price_eur IS NULL OR max_price_eur >= 0),
  filters jsonb NOT NULL DEFAULT '{}'::jsonb,
  alerts_enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.marketplace_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES public.marketplace_listings(id) ON DELETE CASCADE,
  buyer_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount_eur integer NOT NULL CHECK (amount_eur >= 0),
  message text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'countered', 'expired', 'cancelled')),
  counter_amount_eur integer CHECK (counter_amount_eur IS NULL OR counter_amount_eur >= 0),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '48 hours'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.marketplace_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.student_deadlines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 140),
  category text NOT NULL DEFAULT 'general' CHECK (category IN ('university', 'visa', 'housing', 'caf', 'scholarship', 'general')),
  due_date date NOT NULL,
  notes text,
  completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.guidance_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject text NOT NULL CHECK (char_length(subject) BETWEEN 3 AND 160),
  category text NOT NULL DEFAULT 'general',
  details text NOT NULL CHECK (char_length(details) BETWEEN 10 AND 4000),
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'reviewing', 'waiting_for_student', 'resolved', 'closed')),
  admin_response text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.marketplace_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_saved_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_deadlines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guidance_cases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own marketplace favorites" ON public.marketplace_favorites FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users manage own marketplace saved searches" ON public.marketplace_saved_searches FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Offer participants and admins can read offers" ON public.marketplace_offers FOR SELECT TO authenticated
  USING (auth.uid() IN (buyer_id, seller_id) OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Buyers create their own offers" ON public.marketplace_offers FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "Offer participants and admins update offers" ON public.marketplace_offers FOR UPDATE TO authenticated
  USING (auth.uid() IN (buyer_id, seller_id) OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (auth.uid() IN (buyer_id, seller_id) OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users read own marketplace notifications" ON public.marketplace_notifications FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users mark own marketplace notifications read" ON public.marketplace_notifications FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users manage own student deadlines" ON public.student_deadlines FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users read own guidance cases" ON public.guidance_cases FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users create own guidance cases" ON public.guidance_cases FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins update guidance cases" ON public.guidance_cases FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.marketplace_offer_guard()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE listing_owner uuid; listing_price integer; listing_live boolean;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.buyer_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Offers must be sent by the signed-in buyer'; END IF;
    SELECT seller_id, price_eur, (approved AND is_active AND availability_status = 'available')
      INTO listing_owner, listing_price, listing_live FROM public.marketplace_listings WHERE id = NEW.listing_id;
    IF NOT COALESCE(listing_live, false) THEN RAISE EXCEPTION 'Offers are only allowed on available listings'; END IF;
    IF NEW.seller_id IS DISTINCT FROM listing_owner OR NEW.buyer_id = NEW.seller_id THEN RAISE EXCEPTION 'Invalid offer participants'; END IF;
    IF NEW.amount_eur < CEIL(listing_price * 0.4) THEN RAISE EXCEPTION 'Offers must be at least 40 percent of the listing price'; END IF;
    IF public.marketplace_contact_text(NEW.message) THEN RAISE EXCEPTION 'Contact details and external links are not allowed in offers'; END IF;
  ELSIF NOT public.marketplace_is_admin() THEN
    NEW.listing_id := OLD.listing_id; NEW.buyer_id := OLD.buyer_id; NEW.seller_id := OLD.seller_id;
    IF auth.uid() = OLD.buyer_id THEN
      IF NEW.status NOT IN ('cancelled') THEN RAISE EXCEPTION 'Buyers can only cancel an offer'; END IF;
    ELSIF auth.uid() = OLD.seller_id THEN
      IF NEW.status NOT IN ('accepted', 'rejected', 'countered') THEN RAISE EXCEPTION 'Sellers can accept, reject or counter an offer'; END IF;
    ELSE RAISE EXCEPTION 'Not an offer participant';
    END IF;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.marketplace_multilingual_contact_guard()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF public.marketplace_contact_text(NEW.title_fr) OR public.marketplace_contact_text(NEW.description_fr) THEN
    RAISE EXCEPTION 'URLs, email addresses and phone numbers are not allowed in listings';
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.record_marketplace_listing_view(target_listing_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  UPDATE public.marketplace_listings
  SET view_count = view_count + 1
  WHERE id = target_listing_id AND approved = true AND availability_status = 'available';
END;
$$;

GRANT EXECUTE ON FUNCTION public.record_marketplace_listing_view(uuid) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.marketplace_offer_notify()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE listing_title text; recipient uuid; notification_title text; notification_body text;
BEGIN
  SELECT title INTO listing_title FROM public.marketplace_listings WHERE id = NEW.listing_id;
  IF TG_OP = 'INSERT' THEN
    recipient := NEW.seller_id; notification_title := 'New offer received'; notification_body := format('%s EUR for %s', NEW.amount_eur, listing_title);
  ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
    recipient := CASE WHEN NEW.status = 'countered' THEN NEW.buyer_id ELSE NEW.buyer_id END;
    notification_title := CASE NEW.status WHEN 'accepted' THEN 'Offer accepted' WHEN 'rejected' THEN 'Offer declined' WHEN 'countered' THEN 'Counter-offer received' ELSE 'Offer updated' END;
    notification_body := format('%s: %s', listing_title, NEW.status);
  ELSE RETURN NEW;
  END IF;
  INSERT INTO public.marketplace_notifications (user_id, type, title, body, link)
  VALUES (recipient, 'offer', notification_title, notification_body, '/marketplace');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS marketplace_offers_guard ON public.marketplace_offers;
CREATE TRIGGER marketplace_offers_guard BEFORE INSERT OR UPDATE ON public.marketplace_offers
  FOR EACH ROW EXECUTE FUNCTION public.marketplace_offer_guard();
DROP TRIGGER IF EXISTS marketplace_multilingual_contact_guard ON public.marketplace_listings;
CREATE TRIGGER marketplace_multilingual_contact_guard BEFORE INSERT OR UPDATE ON public.marketplace_listings
  FOR EACH ROW EXECUTE FUNCTION public.marketplace_multilingual_contact_guard();
DROP TRIGGER IF EXISTS marketplace_offers_notify ON public.marketplace_offers;
CREATE TRIGGER marketplace_offers_notify AFTER INSERT OR UPDATE ON public.marketplace_offers
  FOR EACH ROW EXECUTE FUNCTION public.marketplace_offer_notify();
DROP TRIGGER IF EXISTS guidance_cases_updated_at ON public.guidance_cases;
CREATE TRIGGER guidance_cases_updated_at BEFORE UPDATE ON public.guidance_cases
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX marketplace_favorites_listing_idx ON public.marketplace_favorites (listing_id);
CREATE INDEX marketplace_saved_searches_user_idx ON public.marketplace_saved_searches (user_id, created_at DESC);
CREATE INDEX marketplace_offers_listing_idx ON public.marketplace_offers (listing_id, created_at DESC);
CREATE INDEX marketplace_notifications_user_idx ON public.marketplace_notifications (user_id, read_at, created_at DESC);
CREATE INDEX student_deadlines_user_idx ON public.student_deadlines (user_id, completed, due_date);
CREATE INDEX guidance_cases_status_idx ON public.guidance_cases (status, created_at DESC);
