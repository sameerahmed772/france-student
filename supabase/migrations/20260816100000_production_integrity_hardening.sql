-- Lock immutable offer fields and enforce room-request state transitions.
CREATE OR REPLACE FUNCTION public.marketplace_offer_guard()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE listing_owner uuid; listing_price integer; listing_live boolean;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.buyer_id IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'Offers must be sent by the signed-in buyer';
    END IF;
    SELECT seller_id, price_eur, (approved AND is_active AND availability_status = 'available')
      INTO listing_owner, listing_price, listing_live
      FROM public.marketplace_listings WHERE id = NEW.listing_id;
    IF NOT COALESCE(listing_live, false) THEN RAISE EXCEPTION 'Offers are only allowed on available listings'; END IF;
    IF NEW.seller_id IS DISTINCT FROM listing_owner OR NEW.buyer_id = NEW.seller_id THEN
      RAISE EXCEPTION 'Invalid offer participants';
    END IF;
    IF NEW.amount_eur < CEIL(listing_price * 0.4) THEN
      RAISE EXCEPTION 'Offers must be at least 40 percent of the listing price';
    END IF;
    IF public.marketplace_contact_text(NEW.message) THEN
      RAISE EXCEPTION 'Contact details and external links are not allowed in offers';
    END IF;
  ELSIF NOT public.marketplace_is_admin() THEN
    NEW.listing_id := OLD.listing_id;
    NEW.buyer_id := OLD.buyer_id;
    NEW.seller_id := OLD.seller_id;
    NEW.amount_eur := OLD.amount_eur;
    NEW.message := OLD.message;
    NEW.expires_at := OLD.expires_at;
    IF auth.uid() = OLD.buyer_id THEN
      IF OLD.status <> 'pending' OR NEW.status <> 'cancelled' THEN
        RAISE EXCEPTION 'Buyers can only cancel pending offers';
      END IF;
      NEW.counter_amount_eur := OLD.counter_amount_eur;
    ELSIF auth.uid() = OLD.seller_id THEN
      IF OLD.status <> 'pending' OR NEW.status NOT IN ('accepted', 'rejected', 'countered') THEN
        RAISE EXCEPTION 'Sellers can only resolve pending offers';
      END IF;
    ELSE
      RAISE EXCEPTION 'Not an offer participant';
    END IF;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.enforce_room_viewing_status_transition()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin') THEN
    IF OLD.status = 'completed' AND NEW.status <> OLD.status THEN
      RAISE EXCEPTION 'Completed room viewing requests are terminal';
    END IF;
    IF OLD.status IN ('cancelled', 'rejected') AND NEW.status <> OLD.status THEN
      RAISE EXCEPTION 'Cancelled or rejected room viewing requests are terminal';
    END IF;
    IF OLD.status = 'new' AND NEW.status NOT IN ('new', 'reviewing', 'rejected', 'cancelled') THEN
      RAISE EXCEPTION 'Invalid room viewing request transition';
    END IF;
    IF OLD.status = 'reviewing' AND NEW.status NOT IN ('reviewing', 'scheduled', 'rejected', 'cancelled') THEN
      RAISE EXCEPTION 'Invalid room viewing request transition';
    END IF;
    IF OLD.status = 'scheduled' AND NEW.status NOT IN ('scheduled', 'completed', 'cancelled') THEN
      RAISE EXCEPTION 'Invalid room viewing request transition';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS room_viewing_status_transition_guard ON public.room_viewing_requests;
CREATE TRIGGER room_viewing_status_transition_guard
  BEFORE UPDATE ON public.room_viewing_requests
  FOR EACH ROW EXECUTE FUNCTION public.enforce_room_viewing_status_transition();

REVOKE ALL ON FUNCTION public.enforce_room_viewing_status_transition() FROM PUBLIC, anon, authenticated;
