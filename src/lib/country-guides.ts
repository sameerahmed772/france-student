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

export type ApplicationRoute = "eef" | "direct" | "eu" | "eef-direct" | "special";

export type ProfileClassification =
  | "Category A"
  | "Category B"
  | "Category C"
  | "Category D"
  | "Category E";

type Profile = {
  route: ApplicationRoute;
  classification: ProfileClassification;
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
  lastVerified: string;
};

const asia = (name: string) => EMBASSY(name);

export const COUNTRY_PROFILES: Record<string, Profile> = {
  bangladesh: {
    route: "eef",
    classification: "Category A",
    lastVerified: "2024-05-24",
    spaces: "Campus France Bangladesh — Dhaka (Alliance Française de Dhaka)",
    calendar:
      "The Études en France (EEF) procedure for Bangladesh usually follows the standard timeline: platform opens in October, with a mid-February deadline for Licence 1 (DAP) and early March for Master 1 and other Licence levels. Pre-consular interviews are mandatory for all EEF applicants.",
    diploma:
      "For Master applications, a 4-year Bachelor degree from a UGC-recognized university is typically required. HSC/A-Level results are used for undergraduate applications. Expect rigorous verification of original certificates.",
    languageNote:
      "English-taught programs require IELTS (usually 6.0-7.0). French-taught programs require DELF/DALF B2 minimum. The interview may assess basic French even for English tracks.",
    documents:
      "Originals and photocopies of all academic certificates/transcripts, Passport (valid for at least 6 months), and HEC/Education Board verification where applicable. All Bengali documents must have sworn English/French translations.",
    funding:
      "Proof of €{{visa.proof_of_resources_annual}} annual resources. Strong evidence includes a blocked account (optional but recommended), sponsor's bank statements for 6 months, and an affidavit of support. The relationship to the sponsor must be biological or strictly documented.",
    visaNote:
      "Apply through VFS Global Dhaka after receiving the 'Accord de la commission' or attestation from EEF. The visa is a VLS-TS (Long Stay Student Visa) which must be validated on the ANEF portal after arrival.",
    arrival:
      "Most students arrive at CDG (Paris). Registration at the host institution and CROUS check-in are priorities. Bangladesh student associations in cities like Paris and Lyon offer integration support.",
    mistakes: [
      "Incomplete EEF file submission before the deadline",
      "Sponsor's bank statements lacking 'fresh funds' or traceable history",
      "Not accounting for the delay in Education Board document verification",
      "Confusing the general Campus France inquiry with the EEF application portal",
    ],
    scholarships: [EIFFEL, asia("Bangladesh"), ERASMUS, { name: "France Excellence Scholarship", who: "Bangladeshi students for Master/PhD", url: "https://www.bangladesh.campusfrance.org" }],
  },
  india: {
    route: "eef",
    classification: "Category A",
    lastVerified: "2024-05-24",
    spaces: "Campus France India — New Delhi, Mumbai, Bengaluru, Chennai, Kolkata, Hyderabad, Pune, Ahmedabad, Puducherry, Chandigarh, Jaipur",
    calendar:
      "The EEF campaign opens in October. The national deadline for 'Mon Master' (public universities) is typically in March. However, private Business and Engineering schools (Grandes Écoles) often operate on rolling admissions from October to June. It is critical to complete the Campus France 'Pre-Consular' process at least 4-6 weeks before your intended visa appointment.",
    diploma:
      "A 3-year Bachelor's degree is generally accepted for Master's programs, though some high-ranking public universities or specific 'Grandes Écoles' may prefer a 4-year degree (B.Tech/B.E.). Provisional certificates are accepted for final-year students.",
    languageNote:
      "IELTS (6.5+) or TOEFL (90+) is required for English-taught programs. For French-taught tracks, DELF/DALF B2 is the standard. Several schools now offer internal English tests or waivers based on medium of instruction (MOI) certificates.",
    documents:
      "Consolidated marksheets, Degree/Provisional Certificate, Passport (valid for 15+ months), SOP, and LORs. The 'Campus France NOC' is generated after your interview and is mandatory for the visa application.",
    funding:
      "Proof of €{{visa.proof_of_resources_annual}} annual resources. Strongest evidence: Education Loan sanction letter. Other options: Fixed Deposits, liquid funds in parent's/sponsor's account (6 months history), or an Income Tax Return (ITR) of the sponsor.",
    visaNote:
      "Submit your VLS-TS application at VFS Global. The 'Pre-Consular' interview at Campus France must be completed first. Ensure your VFS checklist matches the latest guidelines on France-Visas.gouv.fr.",
    arrival:
      "Direct flights to CDG/ORY. Students should apply for their 'Social Security' number and 'CAF' immediately. Indian student associations (like Yuvashakti) are active in major French cities.",
    mistakes: [
      "Missing the 'Mon Master' deadline while waiting for Campus France updates",
      "Loan letters without clear 'disbursement to university' clauses",
      "Not accounting for the 2-week processing time for the Campus France NOC",
      "Name discrepancies between Aadhaar, Passport, and Degree certificates",
    ],
    scholarships: [
      EIFFEL,
      {
        name: "Charpak Scholarship (Master's / Research / Exchange)",
        who: "Indian students for various levels of study in France",
        url: "https://www.inde.campusfrance.org/charpak-scholarship-programme",
      },
      {
        name: "Franco-Indian Education Trust Scholarships",
        who: "Indian students for Master's and specialized training",
        url: "https://www.francoindianeducationsupport.org",
      },
      ERASMUS,
    ],
  },
  nigeria: {
    route: "eef",
    classification: "Category A",
    lastVerified: "2024-05-24",
    spaces: "Campus France Nigeria — Abuja, Lagos, and Port Harcourt",
    calendar:
      "The EEF campaign begins in October. Deadlines for public universities are strictly March/April. Due to significant delays in degree legalization at the Ministry of Education and Ministry of Foreign Affairs, start your application 12 months in advance.",
    diploma:
      "University degree (B.Sc/B.A) with a minimum 2:1 (Upper Second Class) for top programs. The NYSC discharge certificate is often requested as part of the professional background.",
    languageNote:
      "Most Nigerian students apply for English-taught programs. IELTS is recommended but some schools accept 'English Language' proficiency letters from Nigerian universities.",
    documents:
      "Legalization of academic transcripts and certificates by the Federal Ministry of Education and the Ministry of Foreign Affairs in Abuja is mandatory before the Campus France interview.",
    funding:
      "Proof of €{{visa.proof_of_resources_annual}} annual resources. Consulates strictly scrutinize the 'traceability' of sponsor funds. Self-sponsorship requires substantial personal bank history. Blocked accounts (Studely/Fintiba) are highly effective.",
    visaNote:
      "Consular interview in Abuja or Lagos follows the Campus France interview. High refusal rates are often linked to 'financial capacity' or 'unclear study plans'. The VLS-TS must be validated via ANEF within 3 months of arrival.",
    arrival:
      "Usually via Gulf carriers or Air France to CDG. Students should secure temporary housing (AirBnb/Crous) before landing.",
    mistakes: [
      "Waiting until admission to start document legalization in Abuja",
      "Sponsors with high balances but no clear source of income (business docs needed)",
      "Inconsistent spelling between WAEC results and International Passport",
      "Applying for a visa without the Campus France attestation",
    ],
    scholarships: [EIFFEL, EMBASSY("Nigeria"), ERASMUS],
  },
  cameroon: {
    route: "eef",
    classification: "Category A",
    lastVerified: "2024-05-24",
    spaces: "Campus France Cameroun — Yaoundé and Douala",
    calendar:
      "The EEF campaign opens in October and often closes earlier than in other countries, typically by December for Licence 1. The interview stage is known to be highly competitive, so prepare your study project thoroughly and be ready to articulate your motivations.",
    diploma:
      "Baccalauréat camerounais or licence; motivation and coherence of the study project weigh heavily.",
    languageNote:
      "This is primarily a Francophone route. Anglophone applicants must provide strong proof of their French language level (DELF B2 minimum) to be considered for most university programmes.",
    documents:
      "Prepare your 'relevés de notes' (transcripts), diplomas, 'acte de naissance' (birth certificate), and have certified copies ready for the consular file.",
    funding:
      "Proof of €{{visa.proof_of_resources_annual}} annual resources is required, typically through a guarantor in France or Cameroon who can provide recent payslips and bank statements.",
    visaNote:
      "The VLS-TS application is submitted at the consulate after receiving the EEF acceptance. Refusals are common and often cite an inconsistent or poorly justified study project, so ensure your motivations are clear.",
    arrival:
      "Confirm accommodation and a bank appointment before departure — the first month is administratively dense.",
    mistakes: [
      "A study project unrelated to the previous diploma",
      "Guarantor documents older than 3 months",
      "Missing the EEF deadline",
    ],
    scholarships: [
      EIFFEL,
      EMBASSY("Cameroon"),
      {
        name: "Bourse d'excellence Major",
        who: "Top bacheliers from French schools abroad",
        url: "https://www.aefe.fr",
      },
    ],
  },
  morocco: {
    route: "eef",
    classification: "Category A",
    lastVerified: "2024-05-24",
    spaces: "Campus France Maroc — Casablanca, Rabat, Marrakech, Fès, Tanger, Agadir, Oujda",
    calendar:
      "There are two main application campaigns for the September intake. The primary one runs from November to March. Deadlines are strict, especially for DAP (Licence 1), and appointment slots fill up fast, so plan well in advance.",
    diploma:
      "Baccalauréat marocain for Parcoursup (DAP for some tracks), licence for master's applications.",
    languageNote:
      "While Francophone applicants are often exempt from language tests, always check the specific requirements for the 'Demande d'Admission Préalable' (DAP) for first-year university entry.",
    documents:
      "Your file must include transcripts ('relevés de notes'), your diploma, CIN, birth certificate ('acte de naissance'), and the receipt for the Campus France Maroc fee.",
    funding:
      "Financial proof of €{{visa.proof_of_resources_annual}} annual resources can be shown via a Moroccan guarantor, the 'dotation pour études à l'étranger' from the Office des Changes, or a French guarantor.",
    visaNote:
      "The VLS-TS application is processed through TLScontact after receiving the EEF attestation. Subsequent residence permit renewals are managed online via the ANEF platform.",
    arrival:
      "Frequent direct flights to Paris, Lyon and Marseille; CROUS demand is high in Île-de-France.",
    mistakes: [
      "Confusing the DAP procedure with the standard EEF procedure",
      "Applying to L1 outside Parcoursup",
      "Transfer allowance requested too late",
    ],
    scholarships: [EIFFEL, EMBASSY("Morocco"), ERASMUS],
  },
  algeria: {
    route: "eef",
    classification: "Category A",
    lastVerified: "2024-05-24",
    spaces: "Campus France Algérie — Alger, Oran, Annaba, Constantine",
    calendar:
      "The application campaign opens very early (October) for the following academic year. Securing a consular appointment slot is often the main challenge; it is advisable to book it as soon as you are eligible, even before receiving your final admission letter.",
    diploma: "Baccalauréat algérien (DAP for licence 1) or licence LMD for master's entry.",
    languageNote:
      "French is the working language for most files; TCF may still be requested by the institution.",
    documents:
      "Key documents are your transcripts ('relevés de notes'), diploma, and the specific 'extrait de naissance 12S' birth certificate, plus certified copies of everything.",
    funding:
      "Proof of €{{visa.proof_of_resources_annual}} annual resources is required. The standard 'allocation touristique' is insufficient; you must supplement it with a reliable guarantor.",
    visaNote:
      "The VLS-TS application is processed via VFS/TLS after receiving the EEF attestation. Plan several weeks in advance for the visa appointment, as slots can be limited, especially during peak season.",
    arrival: "Air Algérie and ASL routes to Paris, Lyon, Marseille and Toulouse.",
    mistakes: [
      "Waiting for admission before booking the consular slot",
      "Incomplete 12S birth certificate",
      "Underestimating the housing search in Paris",
    ],
    scholarships: [
      EIFFEL,
      EMBASSY("Algeria"),
      {
        name: "Programme PROFAS B+",
        who: "Algerian doctoral candidates in co-supervision",
        url: "https://www.campusfrance.org/fr/profas-b",
      },
    ],
  },
  tunisia: {
    route: "eef",
    classification: "Category A",
    lastVerified: "2024-05-24",
    spaces: "Campus France Tunisie — Tunis, Sfax, Sousse",
    calendar:
      "The main application campaign runs from November to March. Be aware that the DAP procedure for first-year university entry (Licence 1) closes much earlier, typically in December, requiring prompt action.",
    diploma: "Baccalauréat tunisien or licence appliquée/fondamentale.",
    languageNote:
      "Francophone route; engineering and business schools may add an English requirement.",
    documents:
      "Your file will need transcripts ('relevés de notes'), your diploma, a birth certificate ('extrait de naissance'), and the Campus France registration receipt.",
    funding:
      "Financial proof of €{{visa.proof_of_resources_annual}} annual resources is shown via a guarantor's file, supplemented by proof of transfer capacity ('attestation de virement') from the Tunisian Central Bank.",
    visaNote:
      "The VLS-TS application is submitted at the consulate in Tunis after receiving the EEF attestation. Remember to validate your VLS-TS on the ANEF platform within 3 months of your arrival in France.",
    arrival: "Direct flights to Paris, Lyon, Marseille, Toulouse and Nice.",
    mistakes: [
      "Missing the DAP deadline",
      "Guarantor without proof of income",
      "Not keeping certified copies of every document",
    ],
    scholarships: [EIFFEL, EMBASSY("Tunisia"), ERASMUS],
  },
  pakistan: {
    route: "eef",
    classification: "Category A",
    lastVerified: "2024-05-24",
    spaces: "Campus France Pakistan — Islamabad (with sessions in Lahore and Karachi)",
    calendar:
      "Start your EEF file in October for the following academic year. The mandatory HEC attestation for your degrees can take several weeks or months, so initiate this process immediately to avoid delays.",
    diploma:
      "16 years of education (BS/MSc) is the usual bar for master's entry; HEC attestation expected.",
    languageNote: "IELTS/TOEFL for English-taught masters; French only for francophone programmes.",
    documents:
      "Your application must include HEC-attested degrees and transcripts, a valid passport, and certified translations for any documents not in English or French.",
    funding:
      "Proof of €{{visa.proof_of_resources_annual}} annual resources is required. This is typically demonstrated with parental bank statements for the last 6 months, accompanied by a formal sponsorship affidavit.",
    visaNote:
      "The VLS-TS application is submitted at the consulate in Islamabad after receiving the EEF attestation. Ensure all documents are consistent and complete to avoid processing delays.",
    arrival: "Usually via a Gulf hub to CDG; secure housing before travel.",
    mistakes: [
      "Missing HEC attestation",
      "Bank balance parked days before the application",
      "Weak, generic statement of purpose",
    ],
    scholarships: [EIFFEL, EMBASSY("Pakistan"), ERASMUS],
  },
  china: {
    route: "eef",
    classification: "Category A",
    lastVerified: "2024-05-24",
    spaces:
      "Campus France Chine — Beijing, Shanghai, Guangzhou, Chengdu, Wuhan, Shenyang, Jinan, Hangzhou, Nanjing, Kunming",
    calendar:
      "The 'Hors-DAP' (Master/Licence 2+) campaign runs from October to March. The 'DAP' (Licence 1) deadline is early December. Academic verification through CSSD (学信网) is mandatory and must be initiated as soon as the EEF file is opened.",
    diploma:
      "Bachelor's degree (学士学位) for Master's entry. High school students need Gaokao scores for university admission. Verification reports (认证报告) from CSSD are required for all Chinese degrees.",
    languageNote:
      "DELF/DALF B2 is the minimum for French-taught programs. TCF/TEF scores must be valid at the time of the interview. English-taught programs require IELTS 6.5+ or TOEFL 90+.",
    documents:
      "CSSD/CHSI academic verification reports, notarized translations of Hukou and degrees, and a valid passport. All translations must be from a registered translation agency.",
    funding:
      "Proof of €{{visa.proof_of_resources_annual}} annual resources. Typically shown via a 'Bank Certificate' (存款证明) showing a frozen balance. The relationship to the sponsor (parents) must be proven via a Hukou or notarized kinship certificate.",
    visaNote:
      "Submit the VLS-TS file at TLScontact centers. The Campus France interview report is transmitted electronically to the consulate. Validate the visa on the ANEF website within 3 months of arrival.",
    arrival:
      "Direct flights to CDG are frequent. Join the 'Chinese Students and Scholars Association' (CSSA) in your city for local support.",
    mistakes: [
      "Delaying the CSSD verification which can take 30+ days",
      "Expired language test results during the consular processing",
      "Mismatch between the 'Study Plan' in the EEF file and the motivation letter to the university",
      "Incomplete 'Hukou' translation for kinship proof",
    ],
    scholarships: [
      EIFFEL,
      EMBASSY("China"),
      {
        name: "France Excellence — Chine",
        who: "Chinese students pursuing Master's or PhD in specific fields",
        url: "https://www.chine.campusfrance.org",
      },
    ],
  },
  vietnam: {
    route: "eef",
    classification: "Category A",
    lastVerified: "2024-05-24",
    spaces: "Campus France Vietnam — Hanoi, Ho Chi Minh City, Da Nang",
    calendar:
      "The standard EEF campaign includes an interview. Note that specific francophone programmes like PFIEV and USTH have their own, often earlier, application calendars, so check their specific deadlines.",
    diploma: "Vietnamese bachelor's degree with a translated, notarised transcript.",
    languageNote:
      "Strong francophone network; DELF B2 opens more university places than English-only files.",
    documents:
      "Prepare your degree, transcripts, notarised translations, passport, and a well-structured study project ('projet d'études').",
    funding:
      "Financial proof of €{{visa.proof_of_resources_annual}} annual resources is typically shown through family bank statements and a formal sponsorship letter.",
    visaNote:
      "The VLS-TS application is submitted at the consulate in Hanoi or Ho Chi Minh City after receiving the EEF attestation. Ensure all documents are consistent with your Campus France file.",
    arrival: "Direct flights to CDG from Hanoi and HCMC.",
    mistakes: [
      "Notarised translations older than accepted",
      "Applying only to Paris institutions",
      "Late DELF registration",
    ],
    scholarships: [EIFFEL, EMBASSY("Vietnam"), ERASMUS],
  },
  indonesia: {
    route: "eef",
    classification: "Category A",
    lastVerified: "2024-05-24",
    spaces: "Campus France Indonésie — Jakarta, Bandung, Surabaya, Yogyakarta",
    calendar:
      "The process includes the EEF application and an interview. Scholarship applications, especially for LPDP and embassy awards, have much earlier deadlines than university admissions, so prioritize these.",
    diploma: "S1 degree with transcripts; some schools ask for a credit conversion note.",
    languageNote:
      "English-taught masters are common; DELF A2–B1 helps with daily life and internships.",
    documents:
      "Your file needs your 'Ijazah' (degree) and 'transkrip' (transcripts) with certified translations, your passport, and a strong motivation letter.",
    funding:
      "Proof of €{{visa.proof_of_resources_annual}} annual resources is required. An LPDP award letter is excellent proof, but if it's partial, you must show the remaining balance.",
    visaNote:
      "The VLS-TS application is submitted at the French embassy in Jakarta after completing the EEF step and receiving your attestation.",
    arrival: "Usually via a Gulf or Asian hub to CDG.",
    mistakes: [
      "Award letter arriving after the visa appointment",
      "Untranslated ijazah",
      "Underestimating the winter arrival costs",
    ],
    scholarships: [
      EIFFEL,
      {
        name: "LPDP (Indonesia Endowment Fund)",
        who: "Indonesian nationals admitted to eligible French institutions",
        url: "https://lpdp.kemenkeu.go.id",
      },
      EMBASSY("Indonesia"),
    ],
  },
  brazil: {
    route: "eef",
    classification: "Category A",
    lastVerified: "2024-05-24",
    spaces: "Campus France Brésil — São Paulo, Rio de Janeiro, Brasília, Belo Horizonte, Curitiba",
    calendar:
      "Follow the EEF calendar and individual institution deadlines. Double-degree agreements like BRAFITEC have their own specific calendars set by the partner universities, often requiring earlier applications.",
    diploma:
      "Diploma de graduação with histórico escolar; engineering double degrees (BRAFITEC) are well established.",
    languageNote:
      "DELF B2 is often required for university tracks; grandes écoles accept English-taught masters.",
    documents:
      "Prepare your diploma, 'histórico escolar' (transcripts), Hague apostille on official documents, a sworn translation, and your passport.",
    funding:
      "Financial proof of €{{visa.proof_of_resources_annual}} annual resources can be shown via family bank statements or a formal award letter from CAPES/CNPq.",
    visaNote:
      "The VLS-TS application is submitted at the consulate (São Paulo, Rio, Brasília, Recife) after completing the EEF file and receiving your attestation.",
    arrival: "Direct flights to CDG from São Paulo and Rio.",
    mistakes: [
      "Apostille missing on the diploma",
      "Applying outside BRAFITEC when a partner agreement exists",
      "Late CAF file after arrival",
    ],
    scholarships: [
      EIFFEL,
      {
        name: "BRAFITEC / BRAFAGRI",
        who: "Brazilian engineering and agronomy students at partner universities",
        url: "https://www.campusfrance.org/fr/brafitec",
      },
      EMBASSY("Brazil"),
    ],
  },
  mexico: {
    route: "eef",
    classification: "Category A",
    lastVerified: "2024-05-24",
    spaces: "Campus France Mexique — Mexico City, Guadalajara, Monterrey, Puebla",
    calendar:
      "Follow the main EEF campaign for general applications. Note that specific exchange and double-degree programmes like MEXFITEC often require you to start the process a full year in advance due to their specific timelines.",
    diploma: "Título de licenciatura with certificado de estudios and apostille.",
    languageNote:
      "DELF B2 for university programmes; English-taught masters available in grandes écoles.",
    documents:
      "Your file needs your 'Título' (degree), 'certificado de estudios' (transcripts), Hague apostille, a sworn translation, your passport, and your CURP if requested.",
    funding:
      "Proof of €{{visa.proof_of_resources_annual}} annual resources can be shown via family bank statements or a formal award letter from CONAHCYT.",
    visaNote:
      "The VLS-TS application is submitted at the consulate in Mexico City after completing the EEF step and receiving your attestation.",
    arrival: "Direct flights to CDG from Mexico City and Cancún.",
    mistakes: [
      "Apostille from the wrong authority",
      "Missing sworn (traducteur assermenté) translation",
      "Assuming the exchange route needs no visa",
    ],
    scholarships: [
      EIFFEL,
      {
        name: "MEXFITEC",
        who: "Mexican engineering students at partner universities",
        url: "https://www.campusfrance.org/fr/mexfitec",
      },
      EMBASSY("Mexico"),
    ],
  },
  usa: {
    route: "eef",
    classification: "Category A",
    lastVerified: "2024-05-24",
    spaces: "Campus France USA — Washington D.C. (online processing)",
    calendar:
      "The 'Études en France' (EEF) procedure is mandatory for all students (citizens or residents) applying for a VLS-TS for more than 90 days. For direct applications (outside the EEF portal), you must still complete the 'Pre-consular' EEF procedure after admission. The fee is typically $250.",
    diploma:
      "US Bachelor's degree from a regionally accredited institution. Transcripts must be official. GPA to French grade conversion is performed by the host institution.",
    languageNote:
      "English-taught programs are the most popular; IELTS/TOEFL may be waived for native speakers. For French programs, DELF/TCF B2 is required.",
    documents:
      "Official academic transcripts, copy of valid US passport, and the admission letter from the French institution. No legalization/apostille is generally required for US academic documents.",
    funding:
      "Proof of €{{visa.proof_of_resources_annual}} annual resources. Strong evidence includes FAFSA/Financial Aid award letters, official loan letters (Sallie Mae/private), or parent sponsorship with notarized support letters.",
    visaNote:
      "Schedule your appointment at a VFS Global center after the Campus France USA processing is complete. The 'Campus France payment confirmation' is a required visa document.",
    arrival:
      "Direct flights from multiple hubs to CDG/ORY. Ensure your 'Visale' (housing guarantee) is set up before arrival. US citizens do not need a residence permit (carte de séjour) but must validate the VLS-TS on ANEF.",
    mistakes: [
      "Assuming US citizens are exempt from the Campus France process",
      "Confusing the 90-day visa-free tourist rule with the student visa requirement",
      "Missing the ANEF validation which is mandatory for staying beyond 3 months",
      "Incomplete FAFSA documentation for financial proof",
    ],
    scholarships: [
      EIFFEL,
      {
        name: "Fulbright U.S. Student Program — France",
        who: "US citizens for research or graduate study",
        url: "https://us.fulbrightonline.org",
      },
      {
        name: "Benjamin A. Gilman International Scholarship",
        who: "Pell Grant recipients for study abroad",
        url: "https://www.gilmanscholarship.org",
      },
    ],
  },
  canada: {
    route: "direct",
    classification: "Category D",
    lastVerified: "2024-05-24",
    spaces: "Campus France Canada — Ottawa, Montreal, Toronto, Vancouver (Guidance and Orientation)",
    calendar:
      "Direct application to universities. For Licence 1 in a public university, use the DAP (Demande d'Admission Préalable) procedure via the French Embassy. For Master's, use the 'Mon Master' platform or apply directly to the school.",
    diploma:
      "Bachelor's degree or DEC (Quebec). The France-Quebec agreement provides specific tuition benefits for Quebec residents.",
    languageNote:
      "Francophone students (especially from Quebec) are usually exempt from French tests. English-taught programs require standard IELTS/TOEFL scores.",
    documents:
      "Official transcripts and diplomas. Quebec residents should provide their CAQ if requested for specific joint programs.",
    funding:
      "Proof of €{{visa.proof_of_resources_annual}} annual resources. Provincial student loans (e.g., AFE in Quebec, OSAP in Ontario) are recognized as valid proof.",
    visaNote:
      "Submit the VLS-TS application at a VFS Global center. No mandatory EEF 'Pre-consular' interview is required for Canadian citizens, but check the latest embassy notes.",
    arrival:
      "Direct flights from Montreal, Toronto, and Vancouver to CDG. Open a French bank account early to facilitate tuition payments and CAF.",
    mistakes: [
      "Quebec residents not applying for the 'reduced tuition' status correctly",
      "Missing the DAP deadline for first-year university entry (usually early December)",
      "Late application for the 'Visale' housing guarantee",
    ],
    scholarships: [
      EIFFEL,
      {
        name: "Bourses Frontenac",
        who: "Quebec Master's students for mobility to France",
        url: "https://www.campusfrance.org/en/bourses-frontenac",
      },
      EMBASSY("Canada"),
    ],
  },
  uk: {
    route: "direct",
    classification: "Category C",
    lastVerified: "2024-05-24",
    spaces:
      "No Études en France procedure — apply directly; post-Brexit the UK is a third country.",
    calendar:
      "Follow the institution's deadlines for direct applications. For public universities, the national 'Parcoursup' (for Licence 1, Jan-March) and 'Mon Master' (for M1, Feb-April) platforms are still mandatory.",
    diploma:
      "A-levels for undergraduate entry, UK bachelor's (including 3-year degrees) for master's.",
    languageNote:
      "English-taught masters are plentiful; DELF B2 needed for most public-university tracks.",
    documents:
      "Prepare your transcripts, degree certificate, and passport. Legalisation is generally not required for UK-issued documents.",
    funding:
      "For any stay over 90 days, you must prove you have €{{visa.proof_of_resources_annual}} annual resources. Official letters from UK student finance bodies are accepted as proof.",
    visaNote:
      "A long-stay VLS-TS is required for programmes over 90 days. Short exchanges (under 90 days) may stay visa-free under Schengen rules, but this does not grant student status.",
    arrival: "Eurostar or short flights; register with a French bank and CAF quickly.",
    mistakes: [
      "Assuming pre-Brexit free movement still applies",
      "Travelling on the 90-day rule for a full year",
      "Missing the ANEF validation",
    ],
    scholarships: [
      EIFFEL,
      {
        name: "Entente Cordiale Scholarship",
        who: "UK postgraduate students studying in France",
        url: "https://www.britishcouncil.fr",
      },
      ERASMUS,
    ],
  },
  ireland: {
    route: "eu",
    classification: "Category D",
    lastVerified: "2024-05-24",
    spaces: "EU route — no visa and no Études en France file; apply straight to the institution.",
    calendar:
      "Follow the national 'Parcoursup' (for Licence, Jan-March) and 'Mon Master' (for M1, Feb-April) calendars for public universities, or the individual school's deadlines for private institutions, which can vary widely.",
    diploma:
      "Irish Leaving Certificate for undergraduate entry, Irish honours bachelor's for master's.",
    languageNote:
      "DELF/TCF B2 for public-university programmes; English-taught masters need no French test.",
    documents:
      "Your application requires your Leaving Cert or degree transcripts, an EU passport or national ID card, and your European Health Insurance Card (EHIC).",
    funding:
      "There is no financial proof requirement for entry, but you should still budget for €800–1,200 per month for living costs, depending on the city.",
    visaNote:
      "As an EU national, free movement applies: no visa and no residence permit are required. You only need to register with your university.",
    arrival: "Direct flights Dublin/Cork to Paris, Lyon, Marseille and Nice.",
    mistakes: [
      "Missing the Parcoursup/Mon Master deadline",
      "Assuming EHIC replaces a French social security number for a full year",
      "Skipping the CAF housing-aid application",
    ],
    scholarships: [
      ERASMUS,
      CROUS_GRANT,
      {
        name: "HEA / Irish institution mobility grants",
        who: "Irish students on exchange with a French partner",
        url: "https://erasmus-plus.ec.europa.eu",
      },
    ],
  },
  switzerland: {
    route: "eu",
    classification: "Category D",
    lastVerified: "2024-05-24",
    spaces: "Swiss route — no visa for study; apply directly to the institution.",
    calendar:
      "Use the 'Parcoursup' (Jan-March) or 'Mon Master' (Feb-April) national platforms for public universities, or follow the 'grande école's own admissions calendar, which can be earlier.",
    diploma:
      "Maturité gymnasiale for undergraduate entry, Swiss bachelor's for master's; Bologna credits transfer directly.",
    languageNote: "Francophone applicants are normally exempt from a language test.",
    documents:
      "Prepare your 'Maturité' or bachelor transcripts, Swiss passport/ID, and proof of health insurance (either Swiss LAMal or a European Health Insurance Card - CEAM).",
    funding:
      "No financial proof is needed for entry. Be aware that 'frontalier' (cross-border commuter) students have specific tax and health insurance rules.",
    visaNote:
      "Swiss nationals enjoy free movement within the Schengen area, meaning no visa or residence permit is required for studies in France.",
    arrival: "TGV Lyria and short flights from Geneva, Zurich and Basel.",
    mistakes: [
      "Keeping only LAMal cover without checking French reimbursement",
      "Missing Parcoursup deadlines",
      "Assuming CROUS housing is open without a DSE file",
    ],
    scholarships: [
      ERASMUS,
      {
        name: "Swiss-European Mobility Programme (SEMP)",
        who: "Students at Swiss universities on exchange in France",
        url: "https://www.movetia.ch",
      },
      CROUS_GRANT,
    ],
  },
  germany: {
    route: "eu",
    classification: "Category D",
    lastVerified: "2024-05-24",
    spaces: "EU route — no visa and no EEF file; apply directly or through the national platforms.",
    calendar:
      "Use 'Parcoursup' for Licence 1 (Jan-March) and 'Mon Master' for M1 (Feb-April). Note that integrated Franco-German (UFA/DFH) programmes have much earlier application deadlines, often in the autumn of the previous year.",
    diploma:
      "Abitur for undergraduate entry, German bachelor's for master's; ECTS transfer directly.",
    languageNote: "DELF/TCF B2 for French-taught programmes; AbiBac holders are usually exempt.",
    documents:
      "Your file should include your 'Abitur' or 'Bachelorzeugnis', an EU ID card, your EHIC, and transcripts of records.",
    funding:
      "No financial proof is required for entry. German students can often receive BAföG funding while studying in France.",
    visaNote:
      "As an EU national, free movement applies: no visa or residence permit is required for studies in France.",
    arrival: "ICE/TGV connections to Paris, Strasbourg and Lyon.",
    mistakes: [
      "Missing the UFA double-degree deadline",
      "Not requesting a French social security number for internships",
      "Forgetting CAF housing aid",
    ],
    scholarships: [
      ERASMUS,
      {
        name: "Université franco-allemande (UFA/DFH) mobility grant",
        who: "Students in accredited Franco-German double degrees",
        url: "https://www.dfh-ufa.org",
      },
      CROUS_GRANT,
    ],
  },
  spain: {
    route: "eu",
    classification: "Category D",
    lastVerified: "2024-05-24",
    spaces: "EU route — no visa and no EEF file; direct or platform application.",
    calendar:
      "Use 'Parcoursup' for Licence 1 (Jan-March) and 'Mon Master' for M1 (Feb-April). For Erasmus+ exchanges, the application calendar is set by your home university in Spain, often requiring applications a year in advance.",
    diploma:
      "Título de Bachillerato with EBAU for undergraduate entry, Spanish grado for master's.",
    languageNote: "DELF/TCF B2 for public universities; several grandes écoles teach in English.",
    documents:
      "Prepare your academic transcripts, an EU ID card, your EHIC, and your Erasmus learning agreement if you are on an exchange.",
    funding: "No financial proof is required to enter France.",
    visaNote:
      "As an EU national, free movement applies: no visa or residence permit is required for studies in France.",
    arrival: "Frequent flights and TGV connections from Barcelona and Madrid.",
    mistakes: [
      "Assuming EBAU results arrive before Parcoursup confirmation",
      "Not signing the learning agreement before departure",
      "Skipping the CAF application",
    ],
    scholarships: [
      ERASMUS,
      CROUS_GRANT,
      {
        name: "Becas MEC / regional mobility grants",
        who: "Spanish students studying abroad",
        url: "https://www.becaseducacion.gob.es",
      },
    ],
  },
  italy: {
    route: "eu",
    classification: "Category D",
    lastVerified: "2024-05-24",
    spaces: "EU route — no visa and no EEF file; direct or platform application.",
    calendar:
      "Use 'Parcoursup' for Licence 1 (Jan-March) and 'Mon Master' for M1 (Feb-April). Be aware that specific Franco-Italian double degree programmes (Vinci) have earlier deadlines, often in the autumn of the previous year.",
    diploma: "Diploma di maturità for undergraduate entry, laurea triennale for master's.",
    languageNote: "DELF/TCF B2 for French-taught programmes; ESABAC holders are usually exempt.",
    documents:
      "Your application will need your transcripts, an EU ID card, your EHIC, and the diploma supplement if available.",
    funding: "No financial proof is required to enter France.",
    visaNote:
      "As an EU national, free movement applies: no visa or residence permit is required for studies in France.",
    arrival: "Direct flights and TGV connections from Milan and Turin.",
    mistakes: [
      "Late Parcoursup confirmation",
      "Not converting the laurea grade for the application",
      "Forgetting to open a French bank account for CAF",
    ],
    scholarships: [
      ERASMUS,
      {
        name: "Université franco-italienne (UFI/UIF) Vinci programme",
        who: "Students in Franco-Italian double degrees and co-supervised PhDs",
        url: "https://www.universite-franco-italienne.org",
      },
      CROUS_GRANT,
    ],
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
      classification: "Category D",
      lastVerified: "2024-05-24",
      route,
      spaces: `No Campus France procedure applies to ${name} — apply straight to French institutions.`,
      calendar:
        "For public universities, follow the national calendars: Parcoursup for Licence 1 (January–March) and Mon Master for Master 1 (late February–April). Private schools and 'grandes écoles' have their own rolling deadlines, often from October to May.",
      diploma: `Secondary and higher-education diplomas from ${name} are read against the European framework (ECTS), usually without an equivalence procedure.`,
      languageNote:
        "French-taught programmes normally ask for B2 French (DELF/TCF); English-taught masters accept IELTS/TOEFL or a prior degree in English.",
      documents:
        "Valid national ID or passport, diplomas and transcripts, your European Health Insurance Card (EHIC), and a translation only when explicitly requested by the institution.",
      funding:
        "No financial proof is required for entry. However, you must still budget for living costs (roughly €{{visa.proof_of_resources_monthly}} monthly). You are eligible to apply for CAF housing aid once you have a lease and a French bank account.",
      visaNote:
        "Free movement: no visa, no residence permit, no ANEF validation. Register with your school only.",
      arrival: `Direct travel from ${name} is common. Upon arrival, prioritize opening a French bank account and requesting your Carte Vitale (or registering for French social security) in the first few weeks.`,
      mistakes: [
        "Missing the Parcoursup or Mon Master deadline because no visa pressure forced an early start",
        "Assuming the EHIC is sufficient for a full degree (you must still register for French social security if you work or stay over a year)",
        "Signing a lease without Visale or a guarantor",
        "Underestimating the time needed to get a French bank account and RIB",
      ],
      scholarships: [ERASMUS, CROUS_GRANT, EIFFEL],
    };
  }

  const eef = route === "eef";
  const frenchSpeaking = french
    ? "French is widely used in your country"
    : "French is not an official language in your country";
  return {
    classification: eef ? "Category A" : "Category C",
    lastVerified: "2024-05-24",
    route,
    spaces: eef
      ? `Campus France ${name} — the Études en France (EEF) platform and interview apply to your file.`
      : `${name} is not connected to Études en France: apply directly to institutions, then to the consulate for the visa.`,
    calendar: eef
      ? "Open the EEF file from October; interviews usually run January–May for a September intake."
      : "Apply directly to institutions between October and April, depending on their specific deadlines. Book your visa appointment as soon as you receive your acceptance letter, as slots fill up quickly.",
    diploma: `Secondary-school and university diplomas from ${name} are assessed by the institution; an ENIC-NARIC statement of comparability is often useful.`,
    languageNote:
      frenchSpeaking +
      " — DELF/TCF B2 is typically required for French-taught programmes. For English-taught masters, an IELTS score of 6.5 or TOEFL 90 is usually sufficient.",
    documents: `Passport, diplomas and transcripts with sworn French or English translations, birth certificate, and legalisation or apostille as required for documents issued in ${name}.`,
    funding:
      "Proof of roughly €{{visa.proof_of_resources_annual}} annual resources (€{{visa.proof_of_resources_monthly}} monthly) is required for your visa application. This can be demonstrated through personal or sponsor bank statements (covering the last 3-6 months), an official scholarship letter, or a blocked bank account.",
    visaNote: eef
      ? "VLS-TS étudiant filed after the EEF attestation; validate it on ANEF within 3 months of arrival."
      : "VLS-TS étudiant filed on France-Visas and at the consulate or its outsourcing partner; validate on ANEF within 3 months of arrival.",
    arrival: `Plan your arrival a week before enrolment: accommodation, a French SIM, a bank account and proof of address come first.`,
    mistakes: [
      "Booking a visa appointment before the acceptance or attestation is issued",
      "Inconsistent name spellings across passport, diplomas, and bank documents",
      "Forgetting to validate the VLS-TS on ANEF within 3 months",
      "Underestimating the time needed for document legalisation or apostille",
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
        "For Licence 1 (first undergraduate year) at public universities, apply on Parcoursup (Jan-Mar).",
        "For Master 1 in a public university, apply on Mon Master (Feb-Apr).",
        "For 'Grandes écoles' and private schools, apply directly on the school's own portal, following their specific deadlines.",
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
          title: `EU / EEA / Swiss & ${country.name} application route`,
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
          body:
            p.visaNote +
            " The VLS-TS (long-stay student visa) is required for any stay over 90 days for study purposes.",
          bullets: [
            "Use the France-Visas wizard to generate your exact document list before booking.",
            "Your VLS-TS étudiant must be validated online via the ANEF platform within 3 months of your arrival in France.",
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
          ? "No legalisation or apostille is needed for EU/EEA/Swiss civil-status and academic documents, as they are recognized under EU law."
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
          ? "No specific resource threshold is required for entry as an EU/EEA/Swiss national, but budget realistically for rent, which is typically the largest cost."
          : "The reference figure is about €{{visa.proof_of_resources_monthly}} monthly for the visa file.",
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
        isEu
          ? "Week 2: request your EHIC replacement or register for French social security if staying long-term or working."
          : "Week 2: validate the VLS-TS on ANEF.",
      ],
      links: [P.crous],
    },
    {
      key: "first-30-days",
      title: "First 30 days",
      body: "University enrolment, social security registration, CAF housing aid and student insurance — done in this order, the first month stays manageable.",
      bullets: [
        "Complete administrative enrolment and pay the CVEC before your student card is issued.",
        "Register for social security (assurance maladie) online using your enrolment certificate and birth certificate.",
        "File the CAF housing-aid application in the month you move in — it is not retroactive.",
      ],
      links: [P.crous, P.anef],
    },
    {
      key: "common-mistakes",
      title: "Common mistakes",
      body: `The recurring blockers reported by students from ${country.name}.`,
      bullets: p.mistakes,
      links: [P.campusFrance, P.franceVisas, P.anef], // Add some general links for common mistakes
    },
    {
      key: "official-links",
      title: "Official links",
      body: "Every step above points back to a government or national-platform source. Check the date on each official page before acting on it.",
      bullets: [],
      links: [
        P.campusFrance,
        P.etudesEnFrance,
        P.monMaster,
        P.parcoursup,
        P.franceVisas,
        P.anef,
        P.crous,
      ],
    },
  ];

  return sections;
}
