CREATE TABLE public.site_settings (
  key text PRIMARY KEY,
  value text NOT NULL,
  label text NOT NULL,
  description text,
  category text NOT NULL DEFAULT 'general',
  source_url text,
  sort_order integer NOT NULL DEFAULT 0,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT ON public.site_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read site settings"
  ON public.site_settings FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Admins manage site settings"
  ON public.site_settings FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.site_settings (key, value, label, description, category, source_url, sort_order) VALUES
  ('visa.proof_of_resources_monthly', '615', 'Proof of financial resources (€/month)', 'Monthly resources a non-EU student must show for the long-stay student visa.', 'visa', 'https://www.campusfrance.org/en/financial-guarantee-student-visa-france', 10),
  ('visa.visa_fee_eur', '50', 'Long-stay visa fee (€)', 'Consular fee for the VLS-TS étudiant application.', 'visa', 'https://france-visas.gouv.fr/en/web/france-visas/', 20),
  ('visa.ofii_tax_eur', '50', 'OFII residence tax on validation (€)', 'Stamp duty paid when validating the VLS-TS after arrival.', 'visa', 'https://administration-etrangers-en-france.interieur.gouv.fr/particuliers/', 30),
  ('visa.cvec_eur', '105', 'CVEC contribution (€/year)', 'Student life and campus contribution paid before enrolment.', 'visa', 'https://cvec.etudiant.gouv.fr/', 40),
  ('visa.work_hours_per_year', '964', 'Work allowance (hours/year)', 'Hours a student residence permit holder may work per year.', 'visa', 'https://www.campusfrance.org/en/working-in-france-during-your-studies', 50),
  ('transport.idf_navigo_monthly', '90', 'Navigo Mois — Île-de-France (€/month)', 'All-zone monthly pass for students aged 26 and over.', 'transport', 'https://www.iledefrance-mobilites.fr/titres-et-tarifs/detail/forfait-navigo-mois', 60),
  ('transport.idf_imagine_r_monthly', '33', 'Imagine R Étudiant — Île-de-France (€/month)', 'Student annual pass for under-26s, billed monthly.', 'transport', 'https://www.imagine-r.com/', 70),
  ('transport.region_student_monthly', '35', 'Typical regional student pass (€/month)', 'Indicative monthly student pass outside Île-de-France; varies by network.', 'transport', 'https://www.campusfrance.org/en/transport-in-france', 80);