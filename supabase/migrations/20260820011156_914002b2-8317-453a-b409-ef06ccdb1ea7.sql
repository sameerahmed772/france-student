-- Policy for sla_configs
CREATE POLICY "Admins can view SLA configs"
ON public.sla_configs
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
