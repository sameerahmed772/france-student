ALTER TABLE public.marketplace_listings
  ADD COLUMN IF NOT EXISTS boost_level text NOT NULL DEFAULT 'none' CHECK (boost_level IN ('none', 'standard', 'featured', 'premium')),
  ADD COLUMN IF NOT EXISTS boost_expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS boost_requested_at timestamptz,
  ADD COLUMN IF NOT EXISTS boost_note text;

CREATE TABLE public.marketplace_boost_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  listing_id uuid NOT NULL REFERENCES public.marketplace_listings(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  budget_eur integer NOT NULL CHECK (budget_eur >= 0),
  request_note text,
  package_key text NOT NULL DEFAULT 'auto' CHECK (package_key IN ('auto', 'standard', 'featured', 'premium')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'active', 'completed', 'cancelled')),
  admin_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  admin_note text,
  applied_package text CHECK (applied_package IN ('standard', 'featured', 'premium')),
  applied_fee_eur integer CHECK (applied_fee_eur IS NULL OR applied_fee_eur >= 0),
  starts_at timestamptz,
  ends_at timestamptz
);

ALTER TABLE public.marketplace_boost_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own boost requests"
  ON public.marketplace_boost_requests FOR SELECT TO authenticated
  USING (auth.uid() = seller_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users create own boost requests"
  ON public.marketplace_boost_requests FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Admins manage boost requests"
  ON public.marketplace_boost_requests FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE INDEX marketplace_boost_requests_status_idx
  ON public.marketplace_boost_requests (status, created_at DESC);

CREATE INDEX marketplace_boost_requests_listing_idx
  ON public.marketplace_boost_requests (listing_id, created_at DESC);

CREATE INDEX marketplace_listings_boost_idx
  ON public.marketplace_listings (boost_level, boost_expires_at DESC);

CREATE OR REPLACE FUNCTION public.marketplace_boost_request_notify()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.marketplace_notifications (user_id, type, title, body, link)
    VALUES (
      NEW.seller_id,
      'boost',
      'Boost request received',
      format('Boost request for listing %s is waiting for admin review.', NEW.listing_id),
      '/marketplace'
    );
  ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.marketplace_notifications (user_id, type, title, body, link)
    VALUES (
      NEW.seller_id,
      'boost',
      CASE NEW.status
        WHEN 'approved' THEN 'Boost request approved'
        WHEN 'rejected' THEN 'Boost request rejected'
        WHEN 'active' THEN 'Boost is now active'
        WHEN 'completed' THEN 'Boost finished'
        ELSE 'Boost request updated'
      END,
      COALESCE(NEW.admin_note, 'Your boost request status changed.'),
      '/marketplace'
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS marketplace_boost_request_notify ON public.marketplace_boost_requests;
CREATE TRIGGER marketplace_boost_request_notify
  AFTER INSERT OR UPDATE ON public.marketplace_boost_requests
  FOR EACH ROW EXECUTE FUNCTION public.marketplace_boost_request_notify();

