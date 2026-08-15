-- Keep exactly one production administrator while preserving every account's
-- normal member role and all user records.
DELETE FROM public.user_roles
WHERE role = 'admin'
  AND user_id NOT IN (
    SELECT id
    FROM auth.users
    WHERE lower(email) = 'yafemedo@gmail.com'
  );

INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role
FROM auth.users
WHERE lower(email) = 'yafemedo@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;
