import type { Country } from "./content";
import { WORLD_COUNTRIES, type WorldCountry } from "./world-countries";

/* ------------------------------------------------------------------ */
/* Official platforms (single source of truth for links)               */
/* ------------------------------------------------------------------ */

export type OfficialLink = { label: string; url: string; note: string };

export const OFFICIAL_PLATFORMS = {
  campusFrance: {
    label: "Campus France",
    url: "https://www.campusfrance.org/en",
    note: "National agency for the promotion of French higher education — programme search and country pages.",
  },
  etudesEnFrance: {
    label: "Études en France (EEF)",
    url: "https://pastel.diplomatie.gouv.fr/etudesenfrance/",
    note: "The pre-consular online application platform used by countries connected to the EEF procedure.",
  },
  monMaster: {
    label: "Mon Master",
    url: "https://www.monmaster.gouv.fr",
    note: "National platform for applying to the first year of a national master's degree (M1).",
  },
  parcoursup: {
    label: "Parcoursup",
    url: "https://www.parcoursup.gouv.fr",
    note: "National platform for first-year undergraduate admission (licence, BUT, BTS, CPGE).",
  },
  franceVisas: {
    label: "France-Visas",
    url: "https://france-visas.gouv.fr/en/web/france-visas/",
    note: "Official visa portal: visa wizard, document list and appointment booking.",
  },
  anef: {
    label: "ANEF — Séjour",
    url: "https://administration-etrangers-en-france.interieur.gouv.fr",
    note: "Validate your VLS-TS after arrival and file residence permit renewals online.",
  },
  crous: {
    label: "CROUS / MesServices Étudiant",
    url: "https://www.messervices.etudiant.gouv.fr",
    note: "Student housing, DSE grant file and CROUS services.",
  },
} as const satisfies Record<string, OfficialLink>;

export type Scholarship = { name: string; who: string; url: string };

const ERASMUS: Scholarship = {
  name: "Erasmus+",
  who: "EU/EEA and programme-country students on exchange or joint master's degrees",
  url: "https://erasmus-plus.ec.europa.eu",
};
const EIFFEL: Scholarship = {
  name: "Eiffel Excellence Scholarship",
  who: "Outstanding international master's and PhD candidates — nominated by the French institution, not by the student",
  url: "https://www.campusfrance.org/en/eiffel-scholarship-program-of-excellence",
};
const CROUS_GRANT: Scholarship = {
  name: "CROUS bourse sur critères sociaux",
  who: "Students meeting residence conditions (EU/EEA/Swiss and some long-term residents)",
  url: "https://www.messervices.etudiant.gouv.fr",
};
const EMBASSY = (country: string): Scholarship => ({
  name: `French Embassy scholarship — ${country}`,
  who: `Applicants residing in ${country}; calls usually open between November and March`,
  url: "https://www.campusfrance.org/en/scholarships-french-government",
});

/* ------------------------------------------------------------------ */
/* Per-country profile                                                 */
/* ------------------------------------------------------------------ */

export type ApplicationRoute = "eef" | "direct" | "eu";

type Profile = {
  route: ApplicationRoute;
  spaces: string;
  calendar: string;
  diploma: string;
  languageNote: string;
  documents: string;
  funding: string;
  visaNote: string;
  arrival: string;
  mistakes: string[];
  scholarships: Scholarship[];
};

const asia = (name: string) => EMBASSY(name);

export const COUNTRY_PROFILES: Record<string, Profile> = {
  bangladesh: {
    route: "eef",
    spaces: "Campus France Bangladesh — Dhaka (interview held on site)",
    calendar: "Open the EEF file from October; interviews usually run January–May for a September intake.",
    diploma: "HSC plus a bachelor's from a UGC-recognised university; expect an academic evaluation of grading scales.",
    languageNote: "IELTS/TOEFL for English-taught masters; A2–B2 French for francophone programmes.",
    documents: "HSC/bachelor transcripts, attestation from the Education Board, passport, and certified English translations.",
    funding: "Proof of roughly €{{visa.proof_of_resources_annual}}/year ({{visa.proof_of_resources_monthly}} €/month) via a sponsor affidavit and six months of bank statements.",
    visaNote: "VLS-TS étudiant filed at VFS Dhaka after the EEF 'attestation'; validate on ANEF within 3 months of arrival.",
    arrival: "Most students land at CDG via a Gulf hub — plan an overnight buffer before enrolment appointments.",
    mistakes: ["Sponsor bank statements with unexplained large deposits", "Board attestation requested too late", "Name order differing between passport and transcripts"],
    scholarships: [EIFFEL, asia("Bangladesh"), ERASMUS],
  },
  india: {
    route: "eef",
    spaces: "Campus France India — New Delhi, Mumbai, Bengaluru, Chennai, Kolkata, Hyderabad, Pune, Ahmedabad, Puducherry",
    calendar: "EEF opens in October; most business and engineering schools run rolling rounds from November to April.",
    diploma: "Three-year Indian bachelor's is accepted for many master's programmes; some universities ask for a 4-year degree or a bridging year.",
    languageNote: "English-taught masters dominate; IELTS 6.5 / TOEFL 90 is the common bar, French not required.",
    documents: "Consolidated marksheets, degree certificate, WES-style evaluation when asked, passport, SOP and LORs.",
    funding: "Around €{{visa.proof_of_resources_annual}}/year shown through an education loan sanction letter, FD, or parental bank statements.",
    visaNote: "VLS-TS filed at VFS after the Campus France NOC; classes-préparatoires and exchange routes differ.",
    arrival: "Direct flights to CDG from Delhi, Mumbai and Bengaluru; book CROUS or private housing before departure.",
    mistakes: ["Applying to M1 outside Mon Master deadlines", "Education loan letter without disbursement schedule", "Ignoring the mandatory Campus France interview slot"],
    scholarships: [EIFFEL, { name: "Charpak Scholarship (Master's / Research Internship / Exchange)", who: "Indian nationals studying in India", url: "https://www.inde.campusfrance.org/charpak-scholarship-programme" }, ERASMUS],
  },
  nigeria: {
    route: "eef",
    spaces: "Campus France Nigeria — Abuja and Lagos",
    calendar: "Start the EEF file in October; document legalisation alone can take 6–10 weeks.",
    diploma: "WAEC/NECO plus a university degree with NYSC certificate where applicable.",
    languageNote: "English-taught masters are the main route; French programmes require a DELF B2.",
    documents: "Degree certificate and transcripts legalised by the Ministry of Education and Foreign Affairs, plus sworn French translations.",
    funding: "About €{{visa.proof_of_resources_annual}}/year; sponsor letters must match the sponsor's own bank and tax documents.",
    visaNote: "VLS-TS at the consulate in Lagos/Abuja after the EEF interview; expect additional document checks.",
    arrival: "Plan CDG arrival, then domiciliation and OFII/ANEF validation in the first weeks.",
    mistakes: ["Unlegalised transcripts", "Sponsor with no traceable income", "Booking a visa appointment before the EEF attestation"],
    scholarships: [EIFFEL, EMBASSY("Nigeria"), ERASMUS],
  },
  cameroon: {
    route: "eef",
    spaces: "Campus France Cameroun — Yaoundé and Douala",
    calendar: "EEF campaign typically opens in October and closes early; the interview is competitive.",
    diploma: "Baccalauréat camerounais or licence; motivation and coherence of the study project weigh heavily.",
    languageNote: "Francophone route; anglophone applicants should document their French level.",
    documents: "Relevés de notes, diplômes, acte de naissance, and certified copies for the consular file.",
    funding: "€{{visa.proof_of_resources_annual}}/year, usually via a French or Cameroonian guarantor with payslips and bank statements.",
    visaNote: "VLS-TS at the consulate after the EEF acceptance; refusals often cite an inconsistent study project.",
    arrival: "Confirm accommodation and a bank appointment before departure — the first month is administratively dense.",
    mistakes: ["A study project unrelated to the previous diploma", "Guarantor documents older than 3 months", "Missing the EEF deadline"],
    scholarships: [EIFFEL, EMBASSY("Cameroon"), { name: "Bourse d'excellence Major", who: "Top bacheliers from French schools abroad", url: "https://www.aefe.fr" }],
  },
  morocco: {
    route: "eef",
    spaces: "Campus France Maroc — Casablanca, Rabat, Marrakech, Fès, Tanger, Agadir, Oujda",
    calendar: "Two campaigns per year; the main one runs November–March for the September intake.",
    diploma: "Baccalauréat marocain for Parcoursup (DAP for some tracks), licence for master's applications.",
    languageNote: "Francophone applicants generally exempt from a language test; check the DAP requirement for licence 1.",
    documents: "Relevés de notes, diplôme, CIN, acte de naissance, and Campus France Maroc payment receipt.",
    funding: "€{{visa.proof_of_resources_annual}}/year via a Moroccan guarantor, Office des Changes allowance or a French guarantor.",
    visaNote: "VLS-TS through TLScontact after the EEF file; renewals then run on ANEF.",
    arrival: "Frequent direct flights to Paris, Lyon and Marseille; CROUS demand is high in Île-de-France.",
    mistakes: ["Confusing the DAP procedure with the standard EEF procedure", "Applying to L1 outside Parcoursup", "Transfer allowance requested too late"],
    scholarships: [EIFFEL, EMBASSY("Morocco"), ERASMUS],
  },
  algeria: {
    route: "eef",
    spaces: "Campus France Algérie — Alger, Oran, Annaba, Constantine",
    calendar: "The campaign opens early (October) and consular appointment slots are the real bottleneck.",
    diploma: "Baccalauréat algérien (DAP for licence 1) or licence LMD for master's entry.",
    languageNote: "French is the working language for most files; TCF may still be requested by the institution.",
    documents: "Relevés de notes, diplôme, extrait de naissance 12S, plus certified copies.",
    funding: "€{{visa.proof_of_resources_annual}}/year — the allocation touristique alone is rarely sufficient, add a guarantor.",
    visaNote: "VLS-TS via VFS/TLS after the EEF attestation; plan several weeks for the appointment.",
    arrival: "Air Algérie and ASL routes to Paris, Lyon, Marseille and Toulouse.",
    mistakes: ["Waiting for admission before booking the consular slot", "Incomplete 12S birth certificate", "Underestimating the housing search in Paris"],
    scholarships: [EIFFEL, EMBASSY("Algeria"), { name: "Programme PROFAS B+", who: "Algerian doctoral candidates in co-supervision", url: "https://www.campusfrance.org/fr/profas-b" }],
  },
  tunisia: {
    route: "eef",
    spaces: "Campus France Tunisie — Tunis, Sfax, Sousse",
    calendar: "Main campaign November–March; DAP for licence 1 closes earlier, in December.",
    diploma: "Baccalauréat tunisien or licence appliquée/fondamentale.",
    languageNote: "Francophone route; engineering and business schools may add an English requirement.",
    documents: "Relevés de notes, diplôme, extrait de naissance, and Campus France registration receipt.",
    funding: "€{{visa.proof_of_resources_annual}}/year via a guarantor plus proof of transfer capacity from the Banque Centrale.",
    visaNote: "VLS-TS at the consulate in Tunis after the EEF file; validate on ANEF within 3 months.",
    arrival: "Direct flights to Paris, Lyon, Marseille, Toulouse and Nice.",
    mistakes: ["Missing the DAP deadline", "Guarantor without proof of income", "Not keeping certified copies of every document"],
    scholarships: [EIFFEL, EMBASSY("Tunisia"), ERASMUS],
  },
  pakistan: {
    route: "eef",
    spaces: "Campus France Pakistan — Islamabad (with sessions in Lahore and Karachi)",
    calendar: "Open the EEF file from October; HEC attestation adds several weeks.",
    diploma: "16 years of education (BS/MSc) is the usual bar for master's entry; HEC attestation expected.",
    languageNote: "IELTS/TOEFL for English-taught masters; French only for francophone programmes.",
    documents: "HEC-attested degrees and transcripts, passport, and certified translations where required.",
    funding: "€{{visa.proof_of_resources_annual}}/year, typically shown with parental bank statements plus a sponsorship affidavit.",
    visaNote: "VLS-TS at the consulate in Islamabad after the EEF attestation.",
    arrival: "Usually via a Gulf hub to CDG; secure housing before travel.",
    mistakes: ["Missing HEC attestation", "Bank balance parked days before the application", "Weak, generic statement of purpose"],
    scholarships: [EIFFEL, EMBASSY("Pakistan"), ERASMUS],
  },
  china: {
    route: "eef",
    spaces: "Campus France Chine — Beijing, Shanghai, Guangzhou, Chengdu, Wuhan, Shenyang, Jinan, Hangzhou",
    calendar: "EEF plus the mandatory pre-consular interview; start 8–10 months before the intake.",
    diploma: "Gaokao score for undergraduate entry, 学士学位 (bachelor) plus 学信网 verification for master's.",
    languageNote: "TCF/TEF or DELF for French programmes; IELTS/TOEFL for English-taught tracks.",
    documents: "CSSD/CHSI verification reports, notarised translations, passport and study plan.",
    funding: "€{{visa.proof_of_resources_annual}}/year with bank certificates; sponsor relationship must be documented.",
    visaNote: "VLS-TS issued after the Campus France interview and evaluation; visa centres in several cities.",
    arrival: "Direct flights to CDG from Beijing, Shanghai and Guangzhou.",
    mistakes: ["Skipping CHSI/CSSD verification", "Language certificate expired at interview", "Study plan that does not match the previous degree"],
    scholarships: [EIFFEL, EMBASSY("China"), { name: "France Excellence — Chine", who: "Chinese master's applicants", url: "https://www.campusfrance.org/en/scholarships-french-government" }],
  },
  vietnam: {
    route: "eef",
    spaces: "Campus France Vietnam — Hanoi, Ho Chi Minh City, Da Nang",
    calendar: "EEF campaign with interview; francophone tracks (PFIEV, USTH) have their own calendars.",
    diploma: "Vietnamese bachelor's degree with a translated, notarised transcript.",
    languageNote: "Strong francophone network; DELF B2 opens more university places than English-only files.",
    documents: "Degree, transcript, notarised translations, passport, and the study project.",
    funding: "€{{visa.proof_of_resources_annual}}/year via family bank statements and a sponsorship letter.",
    visaNote: "VLS-TS at the consulate in Hanoi or HCMC after the EEF attestation.",
    arrival: "Direct flights to CDG from Hanoi and HCMC.",
    mistakes: ["Notarised translations older than accepted", "Applying only to Paris institutions", "Late DELF registration"],
    scholarships: [EIFFEL, EMBASSY("Vietnam"), ERASMUS],
  },
  indonesia: {
    route: "eef",
    spaces: "Campus France Indonésie — Jakarta, Bandung, Surabaya, Yogyakarta",
    calendar: "EEF with interview; scholarship calls (LPDP, embassy) run earlier than admissions.",
    diploma: "S1 degree with transcripts; some schools ask for a credit conversion note.",
    languageNote: "English-taught masters are common; DELF A2–B1 helps with daily life and internships.",
    documents: "Ijazah and transkrip with certified translations, passport, motivation letter.",
    funding: "€{{visa.proof_of_resources_annual}}/year, often combined with an LPDP award letter.",
    visaNote: "VLS-TS at the embassy in Jakarta after the EEF step.",
    arrival: "Usually via a Gulf or Asian hub to CDG.",
    mistakes: ["Award letter arriving after the visa appointment", "Untranslated ijazah", "Underestimating the winter arrival costs"],
    scholarships: [EIFFEL, { name: "LPDP (Indonesia Endowment Fund)", who: "Indonesian nationals admitted to eligible French institutions", url: "https://lpdp.kemenkeu.go.id" }, EMBASSY("Indonesia")],
  },
  brazil: {
    route: "eef",
    spaces: "Campus France Brésil — São Paulo, Rio de Janeiro, Brasília, Belo Horizonte, Curitiba",
    calendar: "EEF plus institution deadlines; double-degree agreements follow the university's own calendar.",
    diploma: "Diploma de graduação with histórico escolar; engineering double degrees (BRAFITEC) are well established.",
    languageNote: "DELF B2 is often required for university tracks; grandes écoles accept English-taught masters.",
    documents: "Diploma, histórico, apostille (Hague), sworn translation, passport.",
    funding: "€{{visa.proof_of_resources_annual}}/year via family statements or a CAPES/CNPq award.",
    visaNote: "VLS-TS at the consulate (São Paulo, Rio, Brasília, Recife) after the EEF file.",
    arrival: "Direct flights to CDG from São Paulo and Rio.",
    mistakes: ["Apostille missing on the diploma", "Applying outside BRAFITEC when a partner agreement exists", "Late CAF file after arrival"],
    scholarships: [EIFFEL, { name: "BRAFITEC / BRAFAGRI", who: "Brazilian engineering and agronomy students at partner universities", url: "https://www.campusfrance.org/fr/brafitec" }, EMBASSY("Brazil")],
  },
  mexico: {
    route: "eef",
    spaces: "Campus France Mexique — Mexico City, Guadalajara, Monterrey, Puebla",
    calendar: "EEF campaign; exchange and double-degree routes (MEXFITEC) start a year ahead.",
    diploma: "Título de licenciatura with certificado de estudios and apostille.",
    languageNote: "DELF B2 for university programmes; English-taught masters available in grandes écoles.",
    documents: "Título, certificado, apostille, sworn translation, passport, CURP where requested.",
    funding: "€{{visa.proof_of_resources_annual}}/year via family statements or a CONAHCYT award.",
    visaNote: "VLS-TS at the consulate in Mexico City after the EEF step.",
    arrival: "Direct flights to CDG from Mexico City and Cancún.",
    mistakes: ["Apostille from the wrong authority", "Missing sworn (traducteur assermenté) translation", "Assuming the exchange route needs no visa"],
    scholarships: [EIFFEL, { name: "MEXFITEC", who: "Mexican engineering students at partner universities", url: "https://www.campusfrance.org/fr/mexfitec" }, EMBASSY("Mexico")],
  },
  usa: {
    route: "direct",
    spaces: "No Études en France procedure — apply directly to institutions; Campus France USA offers guidance only.",
    calendar: "Institution deadlines drive everything; Mon Master applies to public-university M1 entry.",
    diploma: "US bachelor's degree with official transcripts; GPA conversion is done by the institution.",
    languageNote: "English-taught masters widely available; French programmes ask for DELF/TCF B2.",
    documents: "Official transcripts, diploma, passport, CV and motivation letter (no legalisation in most cases).",
    funding: "€{{visa.proof_of_resources_annual}}/year for the visa file — loans, family support or assistantship contracts are accepted.",
    visaNote: "VLS-TS étudiant booked directly with VFS Global; no Campus France interview required.",
    arrival: "Direct flights to CDG/ORY from most US hubs; open a French bank account in the first week.",
    mistakes: ["Assuming the Schengen 90-day rule covers a full semester", "Missing the ANEF validation deadline", "Booking the visa appointment too late in summer"],
    scholarships: [EIFFEL, { name: "Fulbright U.S. Student Program — France", who: "US citizens for study or teaching in France", url: "https://fr.usembassy.gov" }, { name: "Chateaubriand Fellowship", who: "US doctoral students collaborating with French labs", url: "https://www.chateaubriand-fellowship.org" }],
  },
  canada: {
    route: "direct",
    spaces: "No Études en France procedure — direct application; Campus France Canada provides orientation.",
    calendar: "Institution deadlines; Mon Master for public M1, Parcoursup for a first-year licence.",
    diploma: "Canadian bachelor's or DEC/CEGEP; Québec applicants benefit from established agreements.",
    languageNote: "Francophone applicants are usually exempt from a language test.",
    documents: "Transcripts, diploma, passport; Québec civil status documents where requested.",
    funding: "€{{visa.proof_of_resources_annual}}/year via bank statements or a provincial loan confirmation.",
    visaNote: "VLS-TS at VFS Global (Montréal, Toronto, Vancouver, Ottawa); no EEF step.",
    arrival: "Direct flights to CDG from Montréal, Toronto and Vancouver.",
    mistakes: ["Confusing exchange status with degree-seeking status", "Late ANEF validation", "Not requesting transcripts in French where useful"],
    scholarships: [EIFFEL, { name: "Frontenac Scholarship (FRQ–France)", who: "Québec doctoral students in co-supervision", url: "https://frq.gouv.qc.ca" }, EMBASSY("Canada")],
  },
  uk: {
    route: "direct",
    spaces: "No Études en France procedure — apply directly; post-Brexit the UK is a third country.",
    calendar: "Institution deadlines; Parcoursup for licence 1 and Mon Master for M1 still apply.",
    diploma: "A-levels for undergraduate entry, UK bachelor's (including 3-year degrees) for master's.",
    languageNote: "English-taught masters are plentiful; DELF B2 needed for most public-university tracks.",
    documents: "Transcripts, degree certificate, passport; no legalisation for most UK documents.",
    funding: "€{{visa.proof_of_resources_annual}}/year for a stay over 90 days — student finance letters are accepted.",
    visaNote: "A long-stay VLS-TS is required for programmes over 90 days; short exchanges may stay visa-free.",
    arrival: "Eurostar or short flights; register with a French bank and CAF quickly.",
    mistakes: ["Assuming pre-Brexit free movement still applies", "Travelling on the 90-day rule for a full year", "Missing the ANEF validation"],
    scholarships: [EIFFEL, { name: "Entente Cordiale Scholarship", who: "UK postgraduate students studying in France", url: "https://www.britishcouncil.fr" }, ERASMUS],
  },
  ireland: {
    route: "eu",
    spaces: "EU route — no visa and no Études en France file; apply straight to the institution.",
    calendar: "Parcoursup (licence) and Mon Master (M1) national calendars, or the school's own deadlines.",
    diploma: "Irish Leaving Certificate for undergraduate entry, Irish honours bachelor's for master's.",
    languageNote: "DELF/TCF B2 for public-university programmes; English-taught masters need no French test.",
    documents: "Leaving Cert / degree transcripts, EU passport or national ID card, European Health Insurance Card.",
    funding: "No financial-proof requirement for entry; still budget €800–1,200/month for living costs.",
    visaNote: "No visa and no residence permit — free movement applies; register only with the university.",
    arrival: "Direct flights Dublin/Cork to Paris, Lyon, Marseille and Nice.",
    mistakes: ["Missing the Parcoursup/Mon Master deadline", "Assuming EHIC replaces a French social security number for a full year", "Skipping the CAF housing-aid application"],
    scholarships: [ERASMUS, CROUS_GRANT, { name: "HEA / Irish institution mobility grants", who: "Irish students on exchange with a French partner", url: "https://erasmus-plus.ec.europa.eu" }],
  },
  switzerland: {
    route: "eu",
    spaces: "Swiss route — no visa for study; apply directly to the institution.",
    calendar: "Parcoursup or Mon Master national calendars, or the grande école's own admissions round.",
    diploma: "Maturité gymnasiale for undergraduate entry, Swiss bachelor's for master's; Bologna credits transfer directly.",
    languageNote: "Francophone applicants are normally exempt from a language test.",
    documents: "Maturité or bachelor transcripts, Swiss passport/ID, proof of health cover (LAMal or CEAM).",
    funding: "No financial-proof requirement; frontalier and cross-border situations have their own tax rules.",
    visaNote: "Swiss nationals enjoy free movement — no visa or residence permit for studies.",
    arrival: "TGV Lyria and short flights from Geneva, Zurich and Basel.",
    mistakes: ["Keeping only LAMal cover without checking French reimbursement", "Missing Parcoursup deadlines", "Assuming CROUS housing is open without a DSE file"],
    scholarships: [ERASMUS, { name: "Swiss-European Mobility Programme (SEMP)", who: "Students at Swiss universities on exchange in France", url: "https://www.movetia.ch" }, CROUS_GRANT],
  },
  germany: {
    route: "eu",
    spaces: "EU route — no visa and no EEF file; apply directly or through the national platforms.",
    calendar: "Parcoursup for licence 1, Mon Master for M1; Franco-German UFA programmes have earlier deadlines.",
    diploma: "Abitur for undergraduate entry, German bachelor's for master's; ECTS transfer directly.",
    languageNote: "DELF/TCF B2 for French-taught programmes; AbiBac holders are usually exempt.",
    documents: "Abitur or Bachelorzeugnis, EU ID card, EHIC, and transcripts of records.",
    funding: "No financial-proof requirement; BAföG can often be used abroad.",
    visaNote: "Free movement — no visa or residence permit.",
    arrival: "ICE/TGV connections to Paris, Strasbourg and Lyon.",
    mistakes: ["Missing the UFA double-degree deadline", "Not requesting a French social security number for internships", "Forgetting CAF housing aid"],
    scholarships: [ERASMUS, { name: "Université franco-allemande (UFA/DFH) mobility grant", who: "Students in accredited Franco-German double degrees", url: "https://www.dfh-ufa.org" }, CROUS_GRANT],
  },
  spain: {
    route: "eu",
    spaces: "EU route — no visa and no EEF file; direct or platform application.",
    calendar: "Parcoursup for licence 1, Mon Master for M1; Erasmus+ exchanges follow the home university's calendar.",
    diploma: "Título de Bachillerato with EBAU for undergraduate entry, Spanish grado for master's.",
    languageNote: "DELF/TCF B2 for public universities; several grandes écoles teach in English.",
    documents: "Academic transcripts, EU ID card, EHIC, Erasmus learning agreement when on exchange.",
    funding: "No financial-proof requirement for entry.",
    visaNote: "Free movement — no visa or residence permit.",
    arrival: "Frequent flights and TGV connections from Barcelona and Madrid.",
    mistakes: ["Assuming EBAU results arrive before Parcoursup confirmation", "Not signing the learning agreement before departure", "Skipping the CAF application"],
    scholarships: [ERASMUS, CROUS_GRANT, { name: "Becas MEC / regional mobility grants", who: "Spanish students studying abroad", url: "https://www.becaseducacion.gob.es" }],
  },
  italy: {
    route: "eu",
    spaces: "EU route — no visa and no EEF file; direct or platform application.",
    calendar: "Parcoursup for licence 1, Mon Master for M1; Franco-Italian double degrees open earlier.",
    diploma: "Diploma di maturità for undergraduate entry, laurea triennale for master's.",
    languageNote: "DELF/TCF B2 for French-taught programmes; ESABAC holders are usually exempt.",
    documents: "Transcripts, EU ID card, EHIC, and the diploma supplement.",
    funding: "No financial-proof requirement for entry.",
    visaNote: "Free movement — no visa or residence permit.",
    arrival: "Direct flights and TGV connections from Milan and Turin.",
    mistakes: ["Late Parcoursup confirmation", "Not converting the laurea grade for the application", "Forgetting to open a French bank account for CAF"],
    scholarships: [ERASMUS, { name: "Université franco-italienne (UFI/UIF) Vinci programme", who: "Students in Franco-Italian double degrees and co-supervised PhDs", url: "https://www.universite-franco-italienne.org" }, CROUS_GRANT],
  },
};

/* ------------------------------------------------------------------ */
/* Guide generation                                                    */
/* ------------------------------------------------------------------ */

export type GuideSection = {
  key: string;
  title: string;
  body: string;
  bullets: string[];
  links: OfficialLink[];
};

const P = OFFICIAL_PLATFORMS;


/* ------------------------------------------------------------------ */
/* Generated profile for every country without a hand-written one      */
/* ------------------------------------------------------------------ */

const WORLD_BY_SLUG: Record<string, WorldCountry> = Object.fromEntries(
  WORLD_COUNTRIES.map((c) => [c.slug, c]),
);

function generateProfile(country: Country): Profile {
  const w = WORLD_BY_SLUG[country.slug];
  const route: ApplicationRoute =
    country.campusFrance === "EU / EEA / Swiss — no visa"
      ? "eu"
      : country.campusFrance === "Direct application"
        ? "direct"
        : "eef";
  const name = country.name;
  const french = w?.french ?? country.language === "French required for some programmes";

  if (route === "eu") {
    return {
      route,
      spaces: `No Campus France procedure applies to ${name} — apply straight to French institutions.`,
      calendar:
        "Parcoursup runs January–March for undergraduate entry; Mon Master opens in late February for M1. Grandes écoles keep their own calendars.",
      diploma: `Secondary and higher-education diplomas from ${name} are read against the European framework (ECTS), usually without an equivalence procedure.`,
      languageNote:
        "French-taught programmes normally ask for B2 French (DELF/TCF); English-taught masters accept IELTS/TOEFL or a prior degree in English.",
      documents:
        "Valid national ID or passport, diplomas and transcripts, European Health Insurance Card, and a translation only when the school asks for one.",
      funding:
        "No visa financial proof is required, but budget roughly {{visa.proof_of_resources_monthly}} €/month for living costs; CAF housing aid is open to you.",
      visaNote: "Free movement: no visa, no residence permit, no ANEF validation. Register with your school only.",
      arrival: `Direct travel from ${name}; open a French bank account and request your carte Vitale in the first weeks.`,
      mistakes: [
        "Missing the Parcoursup or Mon Master deadline because no visa pressure forced an early start",
        "Assuming the EHIC replaces French social security registration for a full degree",
        "Signing a lease without Visale or a guarantor",
      ],
      scholarships: [ERASMUS, CROUS_GRANT, EIFFEL],
    };
  }

  const eef = route === "eef";
  return {
    route,
    spaces: eef
      ? `Campus France ${name} — the Études en France (EEF) platform and interview apply to your file.`
      : `${name} is not connected to Études en France: apply directly to institutions, then to the consulate for the visa.`,
    calendar: eef
      ? "Open the EEF file from October; interviews usually run January–May for a September intake."
      : "Apply from October to April depending on the institution, then book the visa appointment as soon as you have the acceptance letter.",
    diploma: `Secondary-school and university diplomas from ${name} are assessed by the institution; an ENIC-NARIC statement of comparability is often useful.`,
    languageNote: french
      ? "French is widely used in your country — DELF/TCF B2 opens French-taught programmes, while English-taught masters ask for IELTS/TOEFL."
      : "English-taught masters usually ask for IELTS 6.5 / TOEFL 90; French-taught programmes ask for DELF/TCF B2.",
    documents: `Passport, diplomas and transcripts with sworn French or English translations, birth certificate, and legalisation or apostille as required for documents issued in ${name}.`,
    funding:
      "Proof of roughly €{{visa.proof_of_resources_annual}}/year ({{visa.proof_of_resources_monthly}} €/month) through personal or sponsor bank statements, a scholarship letter, or a blocked account.",
    visaNote: eef
      ? "VLS-TS étudiant filed after the EEF attestation; validate it on ANEF within 3 months of arrival."
      : "VLS-TS étudiant filed on France-Visas and at the consulate or its outsourcing partner; validate on ANEF within 3 months of arrival.",
    arrival: `Plan your arrival a week before enrolment: accommodation, a French SIM, a bank account and proof of address come first.`,
    mistakes: [
      "Booking a visa appointment before the acceptance or attestation is issued",
      "Names spelled differently across passport, diplomas and bank documents",
      "Forgetting to validate the VLS-TS on ANEF within 3 months",
    ],
    scholarships: [EIFFEL, EMBASSY(name), ERASMUS],
  };
}

export function getCountryProfile(slug: string): Profile | undefined {
  return COUNTRY_PROFILES[slug];
}

export function getCountryGuide(country: Country): GuideSection[] {
  const p = COUNTRY_PROFILES[country.slug] ?? generateProfile(country);
  const isEu = p.route === "eu";
  const isEef = p.route === "eef";

  const sections: GuideSection[] = [
    {
      key: "admissions",
      title: "Admissions",
      body: `${p.diploma} ${p.calendar}`,
      bullets: [
        "Licence 1 (first undergraduate year) — apply on Parcoursup.",
        "Master 1 in a public university — apply on Mon Master.",
        "Grandes écoles and private schools — apply on the school's own portal.",
        p.languageNote,
      ],
      links: [P.parcoursup, P.monMaster, P.campusFrance],
    },
    {
      key: "campus-france",
      title: isEef ? "Campus France / Études en France" : "Campus France guidance",
      body: isEef
        ? `${country.name} is connected to the Études en France (EEF) procedure: you build the online file, pay the Campus France fee, attend the interview, then receive the attestation your consulate requires. ${p.spaces}`
        : `${p.spaces} You can still use Campus France resources for programme search, grade equivalence and scholarship calls.`,
      bullets: [
        p.spaces,
        isEef
          ? "The consulate will not process the visa file without the Campus France attestation."
          : "No Campus France attestation is required for your visa or enrolment file.",
        "Keep the same email address across Campus France, Parcoursup, Mon Master and the school portals.",
      ],
      links: isEef ? [P.etudesEnFrance, P.campusFrance] : [P.campusFrance],
    },
    isEu
      ? {
          key: "eu-route",
          title: "EU / EEA / Swiss & Ireland application route",
          body: `As a national of ${country.name}, free movement applies: no student visa, no residence permit and no Études en France file. Your application goes straight to Parcoursup, Mon Master or the institution, and enrolment is completed with your ID card or passport.`,
          bullets: [
            "No visa, no VLS-TS validation and no ANEF renewal.",
            "Bring your European Health Insurance Card, then register with French social security if you stay a full year or take a paid internship.",
            "Tuition at public universities is charged at the reduced national rate, not the international rate.",
            "You can work without any hour limit or work-permit formality.",
            "CAF housing aid and CROUS services are open to you — apply as soon as you have a lease and a French bank account.",
          ],
          links: [P.parcoursup, P.monMaster, P.crous],
        }
      : {
          key: "visa",
          title: "Visa",
          body: p.visaNote,
          bullets: [
            "Use the France-Visas wizard to generate your exact document list before booking.",
            "VLS-TS étudiant must be validated online within 3 months of arrival.",
            "Renewals are filed on ANEF, ideally 2–4 months before expiry.",
          ],
          links: [P.franceVisas, P.anef],
        },
    {
      key: "documents",
      title: "Documents",
      body: p.documents,
      bullets: [
        "Use one consistent spelling of your name across every document.",
        isEu
          ? "No legalisation or apostille is needed for EU/EEA/Swiss civil-status and academic documents."
          : "Check whether your country requires apostille (Hague) or full consular legalisation.",
        "Keep certified digital scans — you will re-upload them for housing, CAF and the bank.",
      ],
      links: [P.campusFrance],
    },
    {
      key: "financial-proof",
      title: "Financial proof",
      body: p.funding,
      bullets: [
        isEu
          ? "No resource threshold for entry — budget realistically for rent, which is the largest cost."
          : "The reference figure is about €{{visa.proof_of_resources_monthly}}/month for the visa file.",
        "A guarantor file is usually needed for private housing, even when the visa file is complete.",
        "Scholarship award letters strengthen both the admission and the visa file.",
      ],
      links: [P.crous],
    },
    {
      key: "scholarships",
      title: "Scholarships available",
      body: `Funding routes commonly used by students from ${country.name}. Deadlines usually fall months before admission results, so track them in parallel with your application.`,
      bullets: p.scholarships.map((s) => `${s.name} — ${s.who}`),
      links: p.scholarships.map((s) => ({ label: s.name, url: s.url, note: s.who })),
    },
    {
      key: "arrival",
      title: "Arrival",
      body: p.arrival,
      bullets: [
        "Week 1: SIM card, transport pass, proof of address (attestation d'hébergement or lease).",
        "Week 1–2: open a French bank account and request your RIB.",
        isEu ? "Week 2: request your EHIC replacement or French social security registration." : "Week 2: validate the VLS-TS on ANEF.",
      ],
      links: [P.crous],
    },
    {
      key: "first-30-days",
      title: "First 30 days",
      body: "University enrolment, social security registration, CAF housing aid and student insurance — done in this order, the first month stays manageable.",
      bullets: [
        "Complete administrative enrolment and pay the CVEC before your student card is issued.",
        "Register for social security (assurance maladie) with your enrolment certificate.",
        "File the CAF housing-aid application in the month you move in — it is not retroactive.",
      ],
      links: [P.crous, P.anef],
    },
    {
      key: "common-mistakes",
      title: "Common mistakes",
      body: `The recurring blockers reported by students from ${country.name}.`,
      bullets: p.mistakes,
      links: [],
    },
    {
      key: "official-links",
      title: "Official links",
      body: "Every step above points back to a government or national-platform source. Check the date on each official page before acting on it.",
      bullets: [],
      links: [P.campusFrance, P.etudesEnFrance, P.monMaster, P.parcoursup, P.franceVisas, P.anef, P.crous],
    },
  ];

  return sections;
}
