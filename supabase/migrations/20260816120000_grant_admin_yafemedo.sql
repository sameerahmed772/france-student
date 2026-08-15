-- Grant the explicitly approved admin role to the existing account only.
-- This is idempotent and does not make future signups admin automatically.
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role
FROM auth.users
WHERE lower(email) = 'yafemedo@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;
