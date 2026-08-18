GRANT EXECUTE ON FUNCTION public.__apply_pending_sql(text) TO service_role;
NOTIFY pgrst, 'reload schema';