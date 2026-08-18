CREATE OR REPLACE FUNCTION public.__apply_pending_sql(sql text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  EXECUTE sql;
END;
$$;
REVOKE ALL ON FUNCTION public.__apply_pending_sql(text) FROM PUBLIC, anon, authenticated;