-- 1. Create Internal Admin Notes Table
CREATE TABLE IF NOT EXISTS public.internal_admin_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type TEXT NOT NULL,
    entity_id UUID NOT NULL,
    note TEXT NOT NULL,
    admin_id UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.internal_admin_notes TO authenticated;
GRANT ALL ON public.internal_admin_notes TO service_role;

ALTER TABLE public.internal_admin_notes ENABLE ROW LEVEL SECURITY;

-- Only admins can see/modify notes (has_role check)
-- Note: has_role must be security definer to work in RLS
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'internal_admin_notes' 
        AND policyname = 'Admins can manage notes'
    ) THEN
        CREATE POLICY "Admins can manage notes"
        ON public.internal_admin_notes
        FOR ALL
        TO authenticated
        USING (public.has_role(auth.uid(), 'admin'));
    END IF;
END
$$;

-- 2. Marketplace Listing Boost Protection Trigger
CREATE OR REPLACE FUNCTION public.tr_lock_listing_boost()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- If boost_level is changed by anyone other than an admin
    IF NEW.boost_level IS DISTINCT FROM OLD.boost_level AND NOT public.has_role(auth.uid(), 'admin') THEN
        RAISE EXCEPTION 'Unauthorized boost modification';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS lock_listing_boost ON public.marketplace_listings;
CREATE TRIGGER lock_listing_boost
BEFORE UPDATE OF boost_level ON public.marketplace_listings
FOR EACH ROW
EXECUTE FUNCTION public.tr_lock_listing_boost();

-- 3. Secure auth_activity
ALTER TABLE public.auth_activity ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'auth_activity' 
        AND policyname = 'Users can insert their own activity'
    ) THEN
        CREATE POLICY "Users can insert their own activity"
        ON public.auth_activity
        FOR INSERT
        TO authenticated
        WITH CHECK (auth.uid() = user_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'auth_activity' 
        AND policyname = 'Admins can view all activity'
    ) THEN
        CREATE POLICY "Admins can view all activity"
        ON public.auth_activity
        FOR SELECT
        TO authenticated
        USING (public.has_role(auth.uid(), 'admin'));
    END IF;
END
$$;

-- 4. Revoke public execution of security functions (optional hardening)
-- Revoke from public role to ensure only explicit roles can execute
REVOKE EXECUTE ON FUNCTION public.has_role FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role TO authenticated, service_role;
