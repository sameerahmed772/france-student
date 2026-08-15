CREATE TABLE public.marketplace_deals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  closed_at timestamptz NOT NULL DEFAULT now(),
  listing_id uuid NOT NULL REFERENCES public.marketplace_listings(id) ON DELETE RESTRICT,
  seller_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  buyer_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  deal_type text NOT NULL CHECK (deal_type IN ('sell', 'housing')),
  final_price_eur integer NOT NULL CHECK (final_price_eur >= 0),
  service_fee_eur integer NOT NULL CHECK (service_fee_eur >= 0),
  notes text,
  status text NOT NULL DEFAULT 'closed' CHECK (status IN ('closed', 'cancelled'))
);

ALTER TABLE public.marketplace_deals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage marketplace deals"
  ON public.marketplace_deals FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE INDEX marketplace_deals_closed_at_idx
  ON public.marketplace_deals (status, closed_at DESC);

CREATE INDEX marketplace_deals_listing_idx
  ON public.marketplace_deals (listing_id);
