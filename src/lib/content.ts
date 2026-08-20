/**
 * Central content + data model for France Student Hub.
 *
 * Everything here is typed so a CMS / database can replace the
 * exported constants later without touching UI components.
 */

import { WORLD_COUNTRIES, type WorldCountry, type WorldRoute } from "./world-countries";

export const SITE = {
  name: "France Student Hub",
  tagline: "Clear help for the real steps of studying and living in France.",
  notice:
    "General information, not official guidance. Rules change — always confirm details with the official source before you act.",
} as const;

export type Verification = {
  lastVerified: string;
  sourceLabel: string;
  sourceUrl: string;
};

export type NavLink = { label: string; to: string; description?: string };

export type NavGroup = {
  label: string;
  items: NavLink[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Before you arrive",
    items: [
      {
        label: "Study in France",
        to: "/study-in-france",
        description: "Universities, grandes écoles, applications and tuition",
      },
      {
        label: "Apply to Universities",
        to: "/apply-to-universities",
        description: "Admissions, portals, cities and deadlines",
      },
      {
        label: "Country Guides",
        to: "/country-guides",
        description: "Step-by-step routes from 21 countries",
      },
      {
        label: "Visa & Immigration",
        to: "/visa-immigration",
        description: "Student visa, VLS-TS, ANEF, renewals",
      },
      {
        label: "Scholarships",
        to: "/scholarships",
        description: "Funding, grants and fee waivers",
      },
      {
        label: "DSE & CROUS Aid",
        to: "/dse-crous",
        description: "Student grants, social support and CROUS housing",
      },
    ],
  },
  {
    label: "Settling in",
    items: [
      {
        label: "Housing & Domiciliation",
        to: "/housing",
        description: "CROUS, Visale, DossierFacile, proof of address",
      },
      {
        label: "Find Accommodation",
        to: "/find-accommodation",
        description: "Rental listings with CAF and Visale details",
      },
      {
        label: "Marketplace",
        to: "/marketplace",
        description: "Buy, sell and post housing listings",
      },
      {
        label: "Money & Financial Aid",
        to: "/money",
        description: "Bank account, CAF, budgets, financial proof",
      },
      {
        label: "Arrival Admin",
        to: "/arrival-admin",
        description: "Visale, CAF, Navigo, address changes, renewals",
      },
      {
        label: "Bank Account",
        to: "/bank-account",
        description: "RIB, proof of address, account opening",
      },
      {
        label: "Healthcare & Social Security",
        to: "/healthcare",
        description: "Sécurité sociale, mutuelle, doctors",
      },
      {
        label: "Documents & Administration",
        to: "/documents",
        description: "Attestations, translations, appointments",
      },
    ],
  },
  {
    label: "Student life",
    items: [
      {
        label: "CROUS & Student Life",
        to: "/crous-student-life",
        description: "Restaurants U, campus services, associations",
      },
      {
        label: "Jobs & Apprenticeships",
        to: "/jobs",
        description: "Work hours, contracts, alternance",
      },
      {
        label: "French Language",
        to: "/french-language",
        description: "DELF/DALF, TCF, free courses",
      },
      { label: "City Guides", to: "/city-guides", description: "Costs and campus life by city" },
    ],
  },
  {
    label: "Stay updated & get help",
    items: [
      {
        label: "My Student Command Center",
        to: "/planner",
        description: "Track applications, priorities and your readiness",
      },
      {
        label: "Student News & Updates",
        to: "/news",
        description: "What changed and who it affects",
      },
      { label: "Tools & Calculators", to: "/tools", description: "Budget, checklist, roadmap" },
      {
        label: "I Have a Problem",
        to: "/help",
        description: "Scenario help and service directory",
      },
    ],
  },
];

export const ALL_NAV_LINKS: NavLink[] = NAV_GROUPS.flatMap((g) => g.items);

/* ------------------------------------------------------------------ */
/* Countries                                                           */
/* ------------------------------------------------------------------ */

export type Country = {
  slug: string;
  name: string;
  flag: string;
  region: "Asia" | "Africa" | "Americas" | "Europe" | "Oceania";
  campusFrance: "Études en France procedure" | "Direct application" | "EU / EEA / Swiss — no visa";
  language: "French required for some programmes" | "English-taught options common";
  students: string;
  summary: string;
};

/** Hand-written entries; every other country is generated from WORLD_COUNTRIES below. */
const CURATED_COUNTRIES: Country[] = [
  {
    slug: "bangladesh",
    name: "Bangladesh",
    flag: "🇧🇩",
    region: "Asia",
    campusFrance: "Études en France procedure",
    language: "English-taught options common",
    students: "~1,200 students",
    summary:
      "Études en France file, financial proof and interview at the Campus France space in Dhaka.",
  },
  {
    slug: "india",
    name: "India",
    flag: "🇮🇳",
    region: "Asia",
    campusFrance: "Études en France procedure",
    language: "English-taught options common",
    students: "~10,000 students",
    summary: "Large English-taught pathway, strong engineering and management routes.",
  },
  {
    slug: "nigeria",
    name: "Nigeria",
    flag: "🇳🇬",
    region: "Africa",
    campusFrance: "Études en France procedure",
    language: "English-taught options common",
    students: "~1,500 students",
    summary: "Document legalisation and financial proof are the two most common blockers.",
  },
  {
    slug: "cameroon",
    name: "Cameroon",
    flag: "🇨🇲",
    region: "Africa",
    campusFrance: "Études en France procedure",
    language: "French required for some programmes",
    students: "~7,000 students",
    summary: "Francophone pathway with a competitive Études en France interview stage.",
  },
  {
    slug: "morocco",
    name: "Morocco",
    flag: "🇲🇦",
    region: "Africa",
    campusFrance: "Études en France procedure",
    language: "French required for some programmes",
    students: "~45,000 students",
    summary: "Largest student community in France; strong CPGE and university routes.",
  },
  {
    slug: "algeria",
    name: "Algeria",
    flag: "🇩🇿",
    region: "Africa",
    campusFrance: "Études en France procedure",
    language: "French required for some programmes",
    students: "~30,000 students",
    summary: "Specific consular steps and quotas; plan the calendar very early.",
  },
  {
    slug: "tunisia",
    name: "Tunisia",
    flag: "🇹🇳",
    region: "Africa",
    campusFrance: "Études en France procedure",
    language: "French required for some programmes",
    students: "~13,000 students",
    summary: "Francophone route with well-established Campus France support.",
  },
  {
    slug: "pakistan",
    name: "Pakistan",
    flag: "🇵🇰",
    region: "Asia",
    campusFrance: "Études en France procedure",
    language: "English-taught options common",
    students: "~1,000 students",
    summary: "Focus on academic file consistency and clear funding evidence.",
  },
  {
    slug: "china",
    name: "China",
    flag: "🇨🇳",
    region: "Asia",
    campusFrance: "Études en France procedure",
    language: "English-taught options common",
    students: "~25,000 students",
    summary: "Language certification and academic evaluation are central to the file.",
  },
  {
    slug: "vietnam",
    name: "Vietnam",
    flag: "🇻🇳",
    region: "Asia",
    campusFrance: "Études en France procedure",
    language: "English-taught options common",
    students: "~6,000 students",
    summary: "Established pathway with francophone programmes and engineering schools.",
  },
  {
    slug: "indonesia",
    name: "Indonesia",
    flag: "🇮🇩",
    region: "Asia",
    campusFrance: "Études en France procedure",
    language: "English-taught options common",
    students: "~1,000 students",
    summary: "Growing route, often via scholarships and English-taught masters.",
  },
  {
    slug: "brazil",
    name: "Brazil",
    flag: "🇧🇷",
    region: "Americas",
    campusFrance: "Études en France procedure",
    language: "English-taught options common",
    students: "~5,000 students",
    summary: "Double-degree agreements are common with engineering schools.",
  },
  {
    slug: "mexico",
    name: "Mexico",
    flag: "🇲🇽",
    region: "Americas",
    campusFrance: "Études en France procedure",
    language: "English-taught options common",
    students: "~3,500 students",
    summary: "Exchange and double-degree routes are especially well developed.",
  },
  {
    slug: "usa",
    name: "United States",
    flag: "🇺🇸",
    region: "Americas",
    campusFrance: "Direct application",
    language: "English-taught options common",
    students: "~7,000 students",
    summary: "Direct application to institutions; visa appointment via the consulate.",
  },
  {
    slug: "canada",
    name: "Canada",
    flag: "🇨🇦",
    region: "Americas",
    campusFrance: "Direct application",
    language: "English-taught options common",
    students: "~2,500 students",
    summary: "Simplified route for many applicants; francophone options widely available.",
  },
  {
    slug: "uk",
    name: "United Kingdom",
    flag: "🇬🇧",
    region: "Europe",
    campusFrance: "Direct application",
    language: "English-taught options common",
    students: "~3,000 students",
    summary: "Post-Brexit route requires a long-stay visa for programmes over 90 days.",
  },
  {
    slug: "ireland",
    name: "Ireland",
    flag: "🇮🇪",
    region: "Europe",
    campusFrance: "EU / EEA / Swiss — no visa",
    language: "English-taught options common",
    students: "~1,000 students",
    summary: "Free movement: no visa, no EEF file — apply on Parcoursup, Mon Master or directly.",
  },
  {
    slug: "switzerland",
    name: "Switzerland",
    flag: "🇨🇭",
    region: "Europe",
    campusFrance: "EU / EEA / Swiss — no visa",
    language: "French required for some programmes",
    students: "~4,000 students",
    summary: "Swiss nationals study visa-free; watch health cover and cross-border tax rules.",
  },
  {
    slug: "germany",
    name: "Germany",
    flag: "🇩🇪",
    region: "Europe",
    campusFrance: "EU / EEA / Swiss — no visa",
    language: "French required for some programmes",
    students: "~9,000 students",
    summary: "Strong Franco-German double-degree network via the UFA/DFH.",
  },
  {
    slug: "spain",
    name: "Spain",
    flag: "🇪🇸",
    region: "Europe",
    campusFrance: "EU / EEA / Swiss — no visa",
    language: "French required for some programmes",
    students: "~9,500 students",
    summary: "Largest Erasmus+ flow into France; no visa formalities at all.",
  },
  {
    slug: "italy",
    name: "Italy",
    flag: "🇮🇹",
    region: "Europe",
    campusFrance: "EU / EEA / Swiss — no visa",
    language: "French required for some programmes",
    students: "~14,000 students",
    summary: "Visa-free route with Vinci-funded Franco-Italian double degrees.",
  },
];

/* ------------------------------------------------------------------ */
/* Every country in the world                                          */
/* ------------------------------------------------------------------ */

const ROUTE_LABEL: Record<WorldRoute, Country["campusFrance"]> = {
  eef: "Études en France procedure",
  eu: "EU / EEA / Swiss — no visa",
  direct: "Direct application",
};

const ROUTE_SUMMARY: Record<WorldRoute, (name: string) => string> = {
  eef: (n) =>
    `Applicants from ${n} go through the Études en France platform: online file, Campus France interview, then the long-stay student visa.`,
  eu: (n) =>
    `Nationals of ${n} enjoy free movement — no visa and no Études en France file. Apply directly on Parcoursup, Mon Master or to the school.`,
  direct: (n) =>
    `${n} is outside the Études en France network: apply directly to institutions, then book the long-stay student visa at the consulate.`,
};

function fromWorldCountry(c: WorldCountry): Country {
  return {
    slug: c.slug,
    name: c.name,
    flag: c.flag,
    region: c.region,
    campusFrance: ROUTE_LABEL[c.route]!,
    language: c.french ? "French required for some programmes" : "English-taught options common",
    students: c.french ? "Francophone pathway" : "English & French pathways",
    summary: ROUTE_SUMMARY[c.route]!(c.name),
  };
}

const CURATED_SLUGS = new Set(CURATED_COUNTRIES.map((c) => c.slug));

/** Every country in the world, curated entries first, then the rest alphabetically. */
export const COUNTRIES: Country[] = [
  ...CURATED_COUNTRIES,
  ...WORLD_COUNTRIES.filter((c) => !CURATED_SLUGS.has(c.slug))
    .map(fromWorldCountry)
    .sort((a, b) => a.name.localeCompare(b.name)),
];

/** Popular study routes shown on the homepage to keep the landing page scannable. */
export const POPULAR_COUNTRIES: Country[] = COUNTRIES.filter((country) =>
  [
    "morocco",
    "algeria",
    "tunisia",
    "india",
    "china",
    "bangladesh",
    "nigeria",
    "pakistan",
    "vietnam",
    "cameroon",
  ].includes(country.slug),
);

export const COUNTRY_TEMPLATE_SECTIONS = [
  {
    key: "admissions",
    title: "Admissions",

    body: "Start with the right admission lane, then match your previous diploma to the French level expected by the programme. The timeline is usually the first thing that slips, so track deadlines before you write the motivation letter.",
  },
  {
    key: "campus-france",
    title: "Campus France / Études en France",
    body: "Check whether Études en France applies to you, build the online file in the right order, and treat the interview as a consistency check on your story, documents and funding.",
  },
  {
    key: "visa",
    title: "Visa",
    body: "After admission, the visa file becomes a logistics exercise: booking the appointment, preparing the exact document set, and validating the VLS-TS once you land in France.",
  },
  {
    key: "documents",
    title: "Documents",
    body: "Gather diplomas, transcripts, translations and civil-status documents early. If your country needs apostille or legalisation, that step often takes longer than the application itself.",
  },
  {
    key: "financial-proof",
    title: "Financial proof",
    body: "Show one clear source of funds and keep the supporting bank documents recent, readable and traceable. Sponsors, scholarships and loans all work better when the paper trail is clean.",
  },
  {
    key: "arrival",
    title: "Arrival",
    body: "The first week is about moving from airport to accommodation, then getting the basics in place: SIM card, transport card, bank account and proof of address.",
  },
  {
    key: "first-30-days",
    title: "First 30 days",
    body: "Treat the first month as an admin sprint. Enrol at the university, validate the visa, start social security registration and file CAF as soon as you have a lease.",
  },
  {
    key: "common-mistakes",
    title: "Common mistakes",
    body: "Late applications, mismatched names across documents, unverified sponsors and missed validation deadlines are the recurring causes of delays and refusals.",
  },
  {
    key: "official-links",
    title: "Official links",
    body: "Every guide points back to government and institutional sources, so you can double-check the rule before you submit anything.",
  },
] as const;

/* ------------------------------------------------------------------ */
/* Categories / hub pages                                              */
/* ------------------------------------------------------------------ */

export type Topic = {
  title: string;
  description: string;
  badge?: string;
  verification?: Verification;
};

export type CategoryPageData = {
  eyebrow: string;
  title: string;
  summary: string;
  topics: Topic[];
  checklist: string[];
  faqs: { q: string; a: string }[];
};

const v = (
  lastVerified: string,
  sourceLabel: string,
  sourceUrl = "https://www.service-public.fr",
): Verification => ({
  lastVerified,
  sourceLabel,
  sourceUrl,
});

export const CATEGORY_PAGES: Record<string, CategoryPageData> = {
  "study-in-france": {
    eyebrow: "Study",
    title: "Study in France",
    summary:
      "Understand the French higher-education system, pick the right kind of institution, and build an application file that holds up.",
    topics: [
      {
        title: "Universities, grandes écoles and BTS",
        description:
          "How public universities, engineering and business schools, IUT and BTS differ in selection, cost and teaching style.",
        badge: "Foundations",
        verification: v(
          "12 May 2024",
          "enseignementsup-recherche.gouv.fr",
          "https://www.enseignementsup-recherche.gouv.fr",
        ),
      },
      {
        title: "Choosing a programme",
        description:
          "Licence, master, doctorate and professional tracks — with the language of instruction clearly checked.",
        badge: "Planning",
      },
      {
        title: "Application calendar",
        description:
          "Typical windows for Études en France, Parcoursup, Mon Master and direct school applications.",
        badge: "Timing",
        verification: v("02 June 2024", "Campus France", "https://www.campusfrance.org"),
      },
      {
        title: "Tuition and registration fees",
        description:
          "Public tuition, differentiated fees, CVEC contribution and what fee exemptions can look like.",
        badge: "Costs",
        verification: v("02 June 2024", "cvec.etudiant.gouv.fr", "https://cvec.etudiant.gouv.fr"),
      },
      {
        title: "Recognition of prior diplomas",
        description:
          "Equivalence, ENIC-NARIC attestations and how schools read international transcripts.",
      },
      {
        title: "Writing a convincing motivation letter",
        description:
          "Structure, tone and the project coherence that admissions committees look for.",
      },
    ],
    checklist: [
      "Shortlist 6–10 programmes with the language of instruction confirmed",
      "Check each deadline and build a personal calendar",
      "Request transcripts and translations early",
      "Prepare a coherent study-project statement",
      "Budget tuition, CVEC and living costs before applying",
    ],
    faqs: [
      {
        q: "Do I need French to study in France?",
        a: "It depends entirely on the programme. Many master's and PhD programmes, especially in business and STEM, are taught fully in English. However, most undergraduate (Licence) programmes are in French and require a B2 or C1 level certificate (like DELF/DALF or TCF). Always check the 'Langue d'enseignement' on the programme page.",
      },
      {
        q: "Is public university cheaper than a private school?",
        a: "Generally, yes. Public university tuition for non-EU students is set by the state (e.g., €2,770/year for Licence, €3,770/year for Master's), while private schools (écoles de commerce, etc.) can range from €10,000 to €25,000+. However, living costs are your biggest expense. You must prove at least €{{visa.proof_of_resources_monthly}} monthly (€{{visa.proof_of_resources_annual}} per year) to obtain a student visa.",
      },
      {
        q: "What is the difference between a university and a 'grande école'?",
        a: "French universities are public institutions offering academic degrees (Licence, Master, Doctorat) to all students with a baccalauréat. 'Grandes écoles' are highly selective public or private institutions, often focused on engineering, business, or public administration. They are typically smaller, more expensive, and have stronger industry ties, often with specific entrance exams and curricula.",
      },
    ],
  },
  "apply-to-universities": {
    eyebrow: "Admissions",
    title: "Apply to Universities in France",
    summary:
      "Shortlist universities, compare school types and follow the right application route before you submit anything.",
    topics: [
      {
        title: "Public universities",
        description:
          "Understand the public university system, admission patterns and how to read programme requirements quickly.",
        badge: "Public",
      },
      {
        title: "Grandes écoles",
        description:
          "Selective engineering, business and policy schools with their own admissions rules and deadlines.",
        badge: "Selective",
      },
      {
        title: "Application portals",
        description:
          "Parcoursup, Mon Master, Études en France and direct institution portals all matter, depending on the route.",
        badge: "Portals",
      },
      {
        title: "Choosing a city",
        description:
          "Compare rent, housing pressure and field strength before you commit to a campus city.",
        badge: "Cities",
      },
      {
        title: "Scholarships and fee waivers",
        description:
          "Look at institutional aid, tuition exemptions and embassy awards before you pick a final programme.",
        badge: "Funding",
      },
      {
        title: "Application checklist",
        description:
          "A practical shortlist-to-submission workflow that keeps the file organised and the deadlines visible.",
      },
    ],
    checklist: [
      "Build a shortlist by level and city",
      "Read each programme page carefully",
      "Check the portal and deadline",
      "Prepare documents and funding proof",
      "Keep copies of every submission",
    ],
    faqs: [
      {
        q: "Should I apply to more than one type of institution?",
        a: "Yes. Mixing public universities, grandes écoles and business schools can give you more options and better scholarship chances.",
      },
      {
        q: "How many programmes should I apply to?",
        a: "A balanced shortlist usually beats a single-application strategy because deadlines and competition vary by school and city.",
      },
      {
        q: "What matters most in the file?",
        a: "Coherence, timing and the match between your previous study path and the programme you are applying to.",
      },
    ],
  },
  scholarships: {
    eyebrow: "Funding",
    title: "Scholarships",
    summary:
      "Explore government, institutional, and regional funding routes, understand realistic application timelines, and learn what selection committees typically expect from a strong application.",
    topics: [
      {
        title: "Government scholarship programmes",
        description:
          "National excellence programmes for international masters and doctoral candidates.",
        badge: "National",
        verification: v("28 April 2024", "Campus France", "https://www.campusfrance.org"),
      },
      {
        title: "Institutional scholarships",
        description:
          "Merit-based grants, diversity scholarships, or tuition fee waivers offered directly by universities and 'grandes écoles'. These are often decided automatically alongside your admission decision, so check the institution's website carefully.",
        badge: "Institution",
      },
      {
        title: "Regional and local aid",
        description:
          "Support programmes from French regions, departments, and cities, which can include grants for mobility, housing, or public transport. Eligibility often depends on your study location and specific criteria.",
        badge: "Local",
      },
      {
        title: "Home-country funding",
        description:
          "Funding provided by your own country's government (e.g., LPDP, CONAHCYT), private foundations, or employer sponsorship. A formal award letter from these sources is excellent proof for your visa file.",
      },
      {
        title: "Fee exemptions",
        description:
          "Mechanisms by which public universities grant partial or full exemption from the higher differentiated tuition fees for non-EU students. This is often based on nationality, academic merit, or specific bilateral agreements.",
        badge: "Fees",
      },
      {
        title: "Application dossier tips",
        description:
          "Guidance on preparing a compelling scholarship application, including securing strong reference letters, providing a clear budget justification, and crafting a project statement that coherently matches your academic record and career goals.",
      },
    ],
    checklist: [
      "List scholarships you are actually eligible for",
      "Note each deadline — many close before admission results",
      "Prepare two strong reference letters",
      "Keep a single master CV and tailor per application",
      "Save proof of every submission",
    ],
    faqs: [
      {
        q: "Can I get a scholarship after arriving in France?",
        a: "It's rare for major scholarships. Most large awards (Eiffel, Embassy scholarships) are decided months before you arrive. However, some institutional aid, hardship funds from CROUS (ASAP), and regional mobility grants can be applied for once you are an enrolled student. Focus on pre-departure funding first.",
      },
      {
        q: "Does a scholarship count as financial proof?",
        a: "Yes, a formal award letter ('attestation de bourse') specifying the amount and duration is excellent financial proof for your visa application. If it covers the full required amount (around €{{visa.proof_of_resources_monthly}} monthly), you may not need additional bank statements. If it's partial, you must show the remaining balance.",
      },
      {
        q: "Can I combine multiple scholarships?",
        a: "It depends on the rules of each scholarship. The Eiffel scholarship, for example, cannot be combined with another French government grant or an Erasmus+ grant. However, you can often combine an institutional scholarship (like a tuition waiver) with a living stipend from another source. Always check the 'règlement' (rules) for each award to ensure compatibility.",
      },
    ],
  },
  "dse-crous": {
    eyebrow: "Student support",
    title: "DSE & CROUS Aid in France",
    summary:
      "Understand the Dossier social étudiant, CROUS grants, student housing and emergency support before you miss an important deadline.",
    topics: [
      {
        title: "What the DSE is",
        description:
          "The Dossier social étudiant is the main application for CROUS grants and residence requests. One file can cover both needs.",
        badge: "Start here",
        verification: v(
          "15 August 2024",
          "messervices.etudiant.gouv.fr",
          "https://www.messervices.etudiant.gouv.fr",
        ),
      },
      {
        title: "CROUS grant criteria",
        description:
          "Learn how household income, distance, family responsibilities and study status can affect a grant assessment.",
        badge: "Eligibility",
        verification: v("15 August 2024", "service-public.fr"),
      },
      {
        title: "Applying for CROUS housing",
        description:
          "Rank residence choices carefully, monitor your notifications and prepare a backup housing route in parallel.",
        badge: "Housing",
      },
      {
        title: "International student documents",
        description:
          "Prepare identity, enrolment, family-income and bank documents, with translations where the service requests them.",
        badge: "Documents",
      },
      {
        title: "Emergency social support",
        description:
          "If your budget has collapsed, contact the CROUS social worker and ask about an emergency or one-off support assessment.",
        badge: "Urgent",
      },
      {
        title: "After submitting the file",
        description:
          "Keep your submission receipt, answer requests for missing documents quickly and check your student-service inbox regularly.",
        badge: "Follow-up",
      },
    ],
    checklist: [
      "Create or check your account on messervices.etudiant.gouv.fr",
      "Submit the DSE as early as the current campaign allows",
      "Rank CROUS residences and keep proof of each choice",
      "Prepare income, identity, enrolment and bank documents",
      "Track requests for missing documents and decisions",
      "Contact the CROUS social service quickly if your situation changes",
    ],
    faqs: [
      {
        q: "Can an international student apply for CROUS support?",
        a: "Some support routes depend on nationality, residence status, family situation and the type of programme. Check the current eligibility rules on the official student-services portal and ask your CROUS for a case-specific answer.",
      },
      {
        q: "Is the DSE only for a CROUS grant?",
        a: "No. The DSE can also be used to request CROUS residence accommodation. Select both options when they are relevant and rank housing choices carefully.",
      },
      {
        q: "What if I miss the main DSE deadline?",
        a: "Submit as soon as the service still accepts applications, contact your CROUS, and use parallel housing and funding options. Late applications may be considered differently and cannot guarantee a residence place.",
      },
      {
        q: "What can I do if I suddenly cannot pay for food or rent?",
        a: "Contact the CROUS social service, your university international office and local student support organisations. Explain the urgency clearly and bring evidence of your resources, costs and change in circumstances.",
      },
    ],
  },
  housing: {
    eyebrow: "Housing",
    title: "Housing & Domiciliation",
    summary:
      "Navigate the French student housing market, from public CROUS residences to private rentals. Understand guarantor requirements, how to establish proof of address, and what to do if you arrive without a fixed address.",
    topics: [
      {
        title: "CROUS student residences",
        description:
          "Application windows, room types, rent ranges and what the allocation process looks like.",
        badge: "Public",
        verification: v(
          "18 May 2024",
          "trouverunlogement.lescrous.fr",
          "https://trouverunlogement.lescrous.fr",
        ),
      },
      {
        title: "Private student residences",
        description:
          "An alternative to CROUS, these offer furnished studios with various services (laundry, internet, gym). Deposits are typically higher, but the application process is often faster and more straightforward for international students.",
        badge: "Private",
      },
      {
        title: "Visale guarantor scheme",
        description:
          "The free state-backed guarantor service that acts as your 'garant' for private rentals. This is the most common and recommended solution for students without a family member or contact in France who can act as a guarantor.",
        badge: "Guarantor",
        verification: v("18 May 2024", "visale.fr", "https://www.visale.fr"),
      },
      {
        title: "DossierFacile",
        description:
          "A free government service that helps you create a standardized, verified, and secure rental application file ('dossier de location'). This digital file is trusted by landlords and helps you stand out.",
        badge: "Rental file",
        verification: v(
          "18 May 2024",
          "dossierfacile.logement.gouv.fr",
          "https://www.dossierfacile.logement.gouv.fr",
        ),
      },
      {
        title: "The rental process step by step",
        description:
          "A detailed walkthrough of the rental journey: from visiting properties and preparing your application file ('dossier') to signing the lease ('bail'), conducting the entry inventory ('état des lieux'), securing home insurance, and paying the security deposit.",
      },
      {
        title: "Avoiding housing scams",
        description:
          "Red flags: payment before visit, no lease, pressure tactics, and off-platform transfers.",
        badge: "Safety",
      },
      {
        title: "Proof of address (justificatif de domicile)",
        description:
          "A critical document for all French administration. Learn which documents (e.g., lease, utility bill, 'attestation d'hébergement') are officially accepted and how to obtain one quickly after arrival.",
      },
      {
        title: "Attestation d'hébergement",
        description:
          "A formal letter from a host confirming they are housing you. Understand when it's used (e.g., for visa validation, bank account) and what documents must accompany it (host's ID and proof of address).",
      },
      {
        title: "Domiciliation, including free options",
        description:
          "How to get an official administrative address from a CCAS (Centre Communal d'Action Sociale) or specific student support associations when you don't have a permanent lease, allowing you to open a bank account and access other rights.",
        badge: "No address?",
      },
    ],
    checklist: [
      "Apply to CROUS as early as the calendar allows",
      "Create a Visale guarantee before visiting flats",
      "Build a complete DossierFacile file",
      "Never pay a deposit before a visit and a signed lease",
      "Take dated photos at the état des lieux",
      "Subscribe to home insurance before moving in",
    ],
    faqs: [
      {
        q: "Can I rent without a French guarantor?",
        a: "Yes. The most common solution is the free Visale.fr scheme. Alternatives include private services like GarantMe, or a 'dépôt de garantie bancaire' where you block several months' rent in a bank account. Some private residences also accept international guarantors if their income is high.",
      },
      {
        q: "What if I arrive without any address?",
        a: "This is a common situation. Book a short-term rental (Airbnb, aparthotel) for 2-4 weeks. For administrative needs (like opening a bank account), get a free 'attestation de domiciliation' from an association like a CCAS or specific student support groups. This gives you an official address while you find a permanent one.",
      },
      {
        q: "What is an 'état des lieux'?",
        a: "It's a mandatory, detailed inspection of the property's condition, conducted with the landlord when you move in ('état des lieux d'entrée') and when you move out ('état des lieux de sortie'). Be extremely thorough and take photos during the entry inspection to avoid unfair deductions from your security deposit later. This document is legally binding.",
      },
    ],
  },
  "arrival-admin": {
    eyebrow: "Arrival",
    title: "Arrival Admin Toolkit",
    summary:
      "The first weeks in France are a stack of accounts, applications and proofs. This guide groups the high-intent tasks people search for most: Visale, CAF, Navigo Solidarité, visa renewal and address changes.",
    topics: [
      {
        title: "Visale guarantor account",
        description:
          "Create your free guarantor file before you contact landlords, then export the certificate for private rentals or residences that accept it.",
        badge: "Housing",
        verification: v("15 August 2024", "visale.fr", "https://www.visale.fr"),
      },
      {
        title: "CAF housing aid",
        description:
          "When and how to apply, what to upload, and why the benefit is usually linked to your lease date rather than your arrival date.",
        badge: "Aid",
        verification: v("15 August 2024", "caf.fr", "https://www.caf.fr"),
      },
      {
        title: "Navigo Solidarité / transport aid",
        description:
          "How discounted transport passes work in Île-de-France and who is usually eligible for solidarity pricing.",
        badge: "Transport",
      },
      {
        title: "Visa renewal",
        description:
          "Residence-permit renewals, VLS-TS validation and when to start the online file to avoid gaps in status.",
        badge: "Immigration",
      },
      {
        title: "Change of address",
        description:
          "Which accounts must be updated after a move, including ANEF, CAF, bank, insurance and university records.",
        badge: "Admin",
      },
      {
        title: "CSS and social cover",
        description:
          "How to understand complementary social coverage and the student routes that may reduce out-of-pocket health costs.",
        badge: "Health",
      },
    ],
    checklist: [
      "Create Visale before signing a lease",
      "Apply for CAF in the month you move in",
      "Check your transport pass eligibility",
      "Validate or renew your visa on time",
      "Update every address-linked account after a move",
    ],
    faqs: [
      {
        q: "When should I apply for Visale?",
        a: "As early as possible, ideally before viewing flats. Landlords often ask for the Visale certificate during the application stage, not after you have signed the lease.",
      },
      {
        q: "Can I apply for CAF before I have a lease?",
        a: "No. CAF usually requires a lease or equivalent proof of accommodation in France. Apply in the same month you move in.",
      },
      {
        q: "What should I update after moving?",
        a: "Start with ANEF, CAF, your bank, phone plan, insurance and your university record. A missed address update can delay letters and renewal reminders.",
      },
    ],
  },
  "visa-renewal": {
    eyebrow: "Immigration",
    title: "Visa Renewal & Residence Updates",
    summary:
      "A practical guide for students renewing a residence permit, extending a stay or updating status after a move. The goal is to avoid late filing, missing documents and gaps in legal stay.",
    topics: [
      {
        title: "When to renew",
        description:
          "Start your file before the card expires. For most students, earlier is safer than waiting for the prefecture reminder.",
        badge: "Timing",
      },
      {
        title: "Online filing on ANEF",
        description:
          "How to prepare scans, follow the upload order and keep proof of submission while the file is reviewed.",
        badge: "Process",
        verification: v(
          "15 August 2024",
          "ANEF",
          "https://administration-etrangers-en-france.interieur.gouv.fr",
        ),
      },
      {
        title: "Change of address",
        description:
          "Move to a new city or apartment? Update your address as soon as possible so letters and renewal notices reach you.",
        badge: "Admin",
      },
      {
        title: "Missing documents",
        description:
          "What to do when a document is missing or rejected, and how to keep the file moving while you correct it.",
        badge: "Risk",
      },
      {
        title: "Work rights while renewing",
        description:
          "How student work, internships and side jobs interact with a pending renewal file.",
      },
      {
        title: "After approval",
        description:
          "What to check once your renewal or validation is approved, including receipts, dates and next steps.",
      },
    ],
    checklist: [
      "Check expiry date 3 months ahead",
      "Gather proof of enrolment and address",
      "Upload clear scans of all pages",
      "Keep the receipt and confirmation emails",
      "Update address anywhere it appears",
    ],
    faqs: [
      {
        q: "What if I renew too late?",
        a: "Late filing can create a difficult period without proof of status. Start early and keep every submission receipt.",
      },
      {
        q: "Do I need to change my address for each renewal?",
        a: "Yes, if you have moved. Address consistency matters across ANEF, CAF, bank records and university files.",
      },
      {
        q: "Can I travel while my renewal is pending?",
        a: "It depends on the status and the documents you hold. Keep the filing receipt and any temporary authorisations with you, and confirm the rule for your case before travelling.",
      },
    ],
  },
  "transport-aid": {
    eyebrow: "Transport",
    title: "Navigo, Discounts and Student Transport Help",
    summary:
      "A transport-focused guide for students in Paris and beyond. Learn how student passes work, what to do in Île-de-France, and how to connect transport choices to your housing and budget plan.",
    topics: [
      {
        title: "Navigo student options",
        description:
          "What the student and solidarity pricing options are, and how to check the right pass for your age and zone.",
        badge: "Paris region",
        verification: v(
          "15 August 2024",
          "iledefrance-mobilites.fr",
          "https://www.iledefrance-mobilites.fr",
        ),
      },
      {
        title: "Local transport passes",
        description:
          "City transport networks outside Paris often have cheaper young-adult rates. Check the operator before you buy a monthly pass.",
        badge: "City",
      },
      {
        title: "Transport budgeting",
        description:
          "How to include metro, bus or tram passes in a realistic student budget, especially during the first semester.",
        badge: "Budget",
      },
      {
        title: "Work and internships",
        description:
          "How commuting costs interact with part-time work, internships and late classes.",
      },
      {
        title: "Renewing your pass",
        description:
          "Avoiding gaps between student pricing, automatic renewals and document expiry.",
      },
      {
        title: "When a bike makes sense",
        description:
          "A simple comparison between public transport, bike-sharing and walking for smaller cities.",
      },
    ],
    checklist: [
      "Check the student fare rules for your city",
      "Save proof of enrolment if the pass needs it",
      "Compare annual vs monthly options",
      "Track transport in your monthly budget",
    ],
    faqs: [
      {
        q: "Is Navigo only for students in Paris?",
        a: "The Navigo system is specific to the Île-de-France region, but many other cities have their own student fares and solidarity discounts.",
      },
      {
        q: "Can I get cheaper transport as a student?",
        a: "Often yes, but the rule depends on age, residence and the local transport operator. Always verify the current eligibility page.",
      },
      {
        q: "Should I buy transport before arrival?",
        a: "Usually not. It is better to confirm your neighbourhood, enrolment timing and the local pass rules first.",
      },
    ],
  },
  "social-security": {
    eyebrow: "Health",
    title: "Social Security, CSS and Student Health Cover",
    summary:
      "This page explains French student health cover, complementary protection, and the practical steps to avoid gaps when you register, renew or change address.",
    topics: [
      {
        title: "Student social security",
        description:
          "The first registration, your temporary number and what proof you need to keep while waiting for the final card.",
        badge: "Registration",
        verification: v("15 August 2024", "ameli.fr", "https://www.ameli.fr"),
      },
      {
        title: "CSS and top-up coverage",
        description:
          "How complementary protection can reduce out-of-pocket medical costs and how to check whether you qualify.",
        badge: "Coverage",
      },
      {
        title: "Mutuelle options",
        description:
          "Why some students keep a low-cost mutuelle in addition to public health cover.",
        badge: "Extra",
      },
      {
        title: "Doctor declaration",
        description: "Why declaring a primary doctor matters for reimbursements and everyday care.",
      },
      {
        title: "Address and account changes",
        description: "How to keep your health and welfare accounts aligned after a move.",
      },
      {
        title: "Renewals and deadlines",
        description:
          "What to watch if your stay, student status or local support eligibility changes.",
      },
    ],
    checklist: [
      "Register as soon as you are eligible",
      "Keep your attestation and number safe",
      "Check CSS or mutuelle eligibility",
      "Declare a doctor if needed",
      "Update your address if you move",
    ],
    faqs: [
      {
        q: "Is CSS the same as student social security?",
        a: "No. CSS is a complementary health protection scheme, while student social security is the base public health cover. They solve different parts of the cost picture.",
      },
      {
        q: "Do I need a mutuelle?",
        a: "Often it is useful, especially if you want broader dental, vision or specialist coverage, but the right choice depends on your situation and budget.",
      },
      {
        q: "Can I change my address after I register?",
        a: "Yes, and you should. Update it whenever you move so benefit letters and health messages reach you.",
      },
    ],
  },
  "bank-account": {
    eyebrow: "Money",
    title: "Opening a French Bank Account",
    summary:
      "A practical page for students who need a French bank account, RIB and the documents that banks usually ask for after arrival.",
    topics: [
      {
        title: "Why you need a bank account",
        description:
          "A French account helps with rent, phone contracts, salary payments, CAF and everyday admin.",
        badge: "Basics",
      },
      {
        title: "Documents banks usually ask for",
        description:
          "Passport, proof of address, enrolment letter and sometimes visa or residence proof.",
        badge: "Documents",
        verification: v("15 August 2024", "service-public.fr", "https://www.service-public.fr"),
      },
      {
        title: "RIB and IBAN",
        description:
          "How to get your bank details quickly and where they get used across French administration.",
        badge: "Banking",
      },
      {
        title: "Online vs branch banks",
        description:
          "What to expect from digital banks, neo-banks and traditional branch banks for students.",
      },
      {
        title: "Blocking fees and first deposits",
        description:
          "Watch for account-opening conditions, card fees and the minimum balance some banks require.",
      },
      {
        title: "Common blockers",
        description:
          "Missing address proof, incomplete visa file or inconsistent name details are common issues.",
      },
    ],
    checklist: [
      "Bring passport and enrolment proof",
      "Prepare an address document or domiciliation",
      "Ask how to get the RIB immediately",
      "Keep your bank details for CAF and rent",
    ],
    faqs: [
      {
        q: "Can I open a bank account before I arrive?",
        a: "Sometimes you can start an online application, but many banks will still ask for a French address or proof of arrival before activation.",
      },
      {
        q: "Why do I need a RIB?",
        a: "A RIB is your bank identity in France. It is used for CAF, rent, salary payments and many subscriptions.",
      },
      {
        q: "What if the bank rejects me?",
        a: "You can ask for a formal refusal letter and then use the Banque de France's right-to-account process if needed.",
      },
    ],
  },
  "dossier-facile": {
    eyebrow: "Housing",
    title: "DossierFacile for Student Renters",
    summary:
      "How to build a verified rental file that landlords can trust. This guide is designed for students applying to private flats and residences in France.",
    topics: [
      {
        title: "What DossierFacile does",
        description:
          "It packages your documents into a clean, secure rental file and can verify that the file looks complete.",
        badge: "Overview",
        verification: v(
          "15 August 2024",
          "dossierfacile.logement.gouv.fr",
          "https://www.dossierfacile.logement.gouv.fr",
        ),
      },
      {
        title: "Required documents",
        description:
          "Identity documents, student proof, income or sponsor proof and address information are often needed.",
        badge: "Documents",
      },
      {
        title: "What landlords expect",
        description:
          "A simple, readable file with no missing pages and no contradictory information.",
        badge: "Landlords",
      },
      {
        title: "How to avoid scams",
        description:
          "Never pay before a visit, and be careful with landlords who refuse to show a lease or identification.",
      },
      {
        title: "Visale pairing",
        description:
          "For many students, DossierFacile and Visale work best together in the same application package.",
      },
      {
        title: "After you submit",
        description:
          "Use the same file for multiple landlords, but keep your personal data private and updated.",
      },
    ],
    checklist: [
      "Gather documents before you start searching",
      "Scan pages clearly and keep file names simple",
      "Add a sponsor or income proof if needed",
      "Pair the file with your Visale certificate",
    ],
    faqs: [
      {
        q: "Is DossierFacile mandatory?",
        a: "Not always, but it is a strong and free tool that helps you present a clearer rental file.",
      },
      {
        q: "Can international students use it?",
        a: "Yes. It is especially useful for students who need to show sponsor documents or a clear housing file from abroad.",
      },
      {
        q: "Should I send every document at once?",
        a: "Only send what is requested. A clean, complete file is better than a large one with irrelevant pages.",
      },
    ],
  },
  anef: {
    eyebrow: "Immigration",
    title: "ANEF, VLS-TS Validation and Online Renewals",
    summary:
      "The ANEF portal is where many students validate their visa or manage residence-permit renewals. This page explains the parts that cause the most stress.",
    topics: [
      {
        title: "Validating your VLS-TS",
        description:
          "Students with a long-stay visa usually need to validate it online soon after arrival.",
        badge: "Validation",
        verification: v(
          "15 August 2024",
          "administration-etrangers-en-france.interieur.gouv.fr",
          "https://administration-etrangers-en-france.interieur.gouv.fr",
        ),
      },
      {
        title: "Renewal timing",
        description: "Start early so you are not caught by slow appointment or upload queues.",
        badge: "Timing",
      },
      {
        title: "Address and status updates",
        description:
          "Move cities or change status? Keep the file aligned with your current details.",
        badge: "Admin",
      },
      {
        title: "Proof to save",
        description: "Store receipts, confirmation emails and screenshots from each filing step.",
      },
      {
        title: "When something is missing",
        description:
          "If the portal rejects a file, fix the issue fast and keep your evidence of filing.",
      },
      {
        title: "Follow-up after submission",
        description: "You may still need to monitor messages or book a later step in the process.",
      },
    ],
    checklist: [
      "Validate the visa soon after arrival",
      "Start renewal well before expiry",
      "Save every receipt and confirmation",
      "Update your address if you move",
    ],
    faqs: [
      {
        q: "What is ANEF used for?",
        a: "It is the main online portal for several residence and validation procedures in France.",
      },
      {
        q: "Do I need ANEF if I am renewing?",
        a: "Usually yes, because many student renewals are handled online through the portal.",
      },
      {
        q: "Should I keep screenshots?",
        a: "Yes. If a file is delayed, your proof of submission can save time later.",
      },
    ],
  },
  money: {
    eyebrow: "Money",
    title: "Money & Financial Aid",
    summary:
      "Understand how to open a French bank account, apply for housing aid (CAF), create a realistic student budget, and prepare the financial evidence required for visa and administrative procedures.",
    topics: [
      {
        title: "Opening a French bank account",
        description:
          "Documents usually requested, online vs branch banks, and the RIB you will need everywhere.",
        badge: "Banking",
      },
      {
        title: "CAF housing aid (APL/ALS)",
        description:
          "Who can claim, what the file contains and why the first payment usually takes time.",
        badge: "Aid",
        verification: v("20 May 2024", "caf.fr", "https://www.caf.fr"),
      },
      {
        title: "Monthly budget benchmarks",
        description:
          "Realistic monthly budget estimates covering rent, food, transport, phone, insurance, and leisure, with variations based on city size (e.g., Paris vs. smaller towns).",
        badge: "Budget",
      },
      {
        title: "Financial proof for your file",
        description:
          "Detailed guidance on how financial evidence (e.g., sponsor letters, bank statements, scholarship attestations) should be presented and documented for visa applications and other administrative needs.",
      },
      {
        title: "Student discounts",
        description:
          "Information on various student discounts available for public transport, cultural activities, software, and campus catering, which can significantly reduce your monthly expenses.",
      },
      {
        title: "Sending and receiving money",
        description:
          "Comparing international money transfer services, understanding potential currency exchange risks, and advice on avoiding informal or unregulated transfer schemes.",
      },
    ],
    checklist: [
      "Bring initial funds accessible from day one",
      "Open a bank account in your first weeks",
      "Apply for housing aid once you have a lease",
      "Track spending for the first two months",
      "Keep digital copies of every financial document",
    ],
    faqs: [
      {
        q: "How much money do I need per month?",
        a: "It varies widely. In Paris, budget €1,300–€1,700/month. In other major cities (Lyon, Toulouse), €950–€1,250 is more realistic. In smaller cities, you might manage on €800–€1,000. Rent is the biggest factor. Use our budget calculator for a detailed estimate.",
      },
      {
        q: "When does housing aid start?",
        a: "CAF aid is not retroactive to your lease start date. It typically starts the month after your application is processed, and the first payment can take 2-4 months to arrive (though it will be back-paid from the start month). File your application in the same month you move in to maximise your entitlement.",
      },
      {
        q: "What is a 'RIB' and why do I need it?",
        a: "The 'Relevé d'Identité Bancaire' (RIB) is a document with your French bank account details (IBAN, BIC). It is not a bank card. You will need a PDF or printout of your RIB for almost everything: setting up your phone plan, electricity, CAF aid, social security reimbursements, and getting paid for a job. It's your bank identity.",
      },
    ],
  },
  "crous-student-life": {
    eyebrow: "Campus",
    title: "CROUS & Student Life",
    summary:
      "Discover the comprehensive services offered by CROUS (Centre Régional des Œuvres Universitaires et Scolaires) and explore other essential aspects of student life that facilitate settling into France.",
    topics: [
      {
        title: "What CROUS does",
        description: "Housing, catering, social support and cultural activities for students.",
        badge: "Overview",
        verification: v("18 May 2024", "etudiant.gouv.fr", "https://www.etudiant.gouv.fr"),
      },
      {
        title: "Restaurants and cafétérias U",
        description:
          "Access to low-cost campus meals ('Restos U') at €1 or €3.30, and how to pay using your student card or the Izly app. These are a key part of student budgeting.",
        badge: "Food",
      },
      {
        title: "Social support and emergency aid",
        description:
          "How to book an appointment with a CROUS social worker ('assistante sociale') and apply for one-time emergency financial aid ('aide ponctuelle') if you face unforeseen difficulties.",
        badge: "Support",
      },
      {
        title: "Student associations",
        description:
          "Guidance on finding and joining student clubs, 'buddy' programmes for international students, and professional networks related to your field of study.",
      },
      {
        title: "Sport and culture",
        description:
          "Information on campus sports facilities, discounted access to cinemas, theatres, and museums, and cultural events organized specifically for students.",
      },
      {
        title: "Mental health and wellbeing",
        description: "Campus psychological support and national student helplines.",
        badge: "Wellbeing",
      },
    ],
    checklist: [
      "Get your student card and campus account activated",
      "Locate the nearest restaurant U",
      "Join at least one association in your first month",
      "Save the campus health service contact",
    ],
    faqs: [
      {
        q: "Is CROUS only about housing?",
        a: "No, CROUS is a comprehensive student-life service. Its key missions include housing ('logement'), low-cost catering ('restauration' via Restos'U), scholarships ('bourses'), social support (meeting a 'assistante sociale'), and cultural activities ('culture').",
      },
      {
        q: "Can international students use CROUS services?",
        a: "Yes. All enrolled students, regardless of nationality, can eat at CROUS restaurants and access social and cultural services. For housing and needs-based scholarships ('bourse sur critères sociaux'), specific eligibility conditions apply, often linked to residency status or being an EU national.",
      },
      {
        q: "What is the CVEC and what does it pay for?",
        a: "The 'Contribution de Vie Étudiante et de Campus' (CVEC), costing €{{visa.cvec_eur}}/year, is a mandatory contribution that funds CROUS social, health, cultural, and sports services for students. You must pay it online before you can complete your university enrolment each year. Scholarship students are exempt but must still get an exemption certificate online.",
      },
    ],
  },
  healthcare: {
    eyebrow: "Health",
    title: "Healthcare & Social Security",
    summary:
      "A comprehensive guide to navigating the French healthcare system: registering for social security, understanding medical reimbursements, choosing a doctor, and knowing where to go for urgent care.",
    topics: [
      {
        title: "Student social security registration",
        description:
          "The online registration route for international students and the documents usually needed.",
        badge: "Registration",
        verification: v(
          "22 May 2024",
          "etudiant-etranger.ameli.fr",
          "https://etudiant-etranger.ameli.fr",
        ),
      },
      {
        title: "Carte Vitale",
        description:
          "What the 'Carte Vitale' (French health insurance card) is, how to apply for it, when it typically arrives, and what documents to use (e.g., 'attestation de droits', 'feuille de soins') while you wait for the physical card.",
        badge: "Card",
      },
      {
        title: "Choosing a médecin traitant",
        description:
          "Understanding the importance of declaring a primary referring doctor ('médecin traitant') to ensure you receive the maximum reimbursement rate from social security for your medical consultations.",
      },
      {
        title: "Mutuelle (top-up insurance)",
        description:
          "An explanation of what a 'mutuelle' (complementary or top-up insurance) is, what it covers (the remaining portion of medical costs not covered by social security), how much it costs, and whether it's essential for students.",
      },
      {
        title: "Emergencies and out-of-hours care",
        description:
          "Knowing which emergency numbers to call (15 for medical emergencies, 112 for general emergencies) and when it's appropriate to use hospital emergency services ('urgences') versus an on-duty pharmacy ('pharmacie de garde').",
        badge: "Urgent",
      },
      {
        title: "Mental health support",
        description:
          "Information on accessing free psychological support through university health services and national schemes like 'Santé Psy Étudiant', as well as other mental health resources available to students.",
      },
    ],
    checklist: [
      "Register for social security soon after arrival",
      "Keep your temporary social security number safe",
      "Declare a referring doctor",
      "Compare one or two mutuelle offers",
      "Save emergency numbers in your phone",
    ],
    faqs: [
      {
        q: "Is healthcare free for students?",
        a: "It's not entirely free, but the cost is low. Registration with social security is free for students. It then reimburses about 70% of most standard medical costs (like a doctor's visit). A 'mutuelle' (top-up insurance) covers most of the remaining 30%.",
      },
      {
        q: "What if my Carte Vitale is delayed?",
        a: "This is very common. While you wait for the physical card, you are still covered. You must pay the doctor upfront and get a 'feuille de soins' (a brown paper form). You fill it out, attach it to your 'attestation de droits' (downloadable from your Ameli account), and mail it to your local CPAM office to be reimbursed.",
      },
      {
        q: "What is the difference between social security and a 'mutuelle'?",
        a: "Social security ('sécurité sociale' or 'l'assurance maladie') is the mandatory public health insurance system. It's free for students and reimburses approximately 70% of most medical costs. A 'mutuelle' is optional, private top-up insurance that you pay for, which covers most of the remaining 30%. Most students choose to take out a mutuelle for better coverage.",
      },
    ],
  },
  documents: {
    eyebrow: "Admin",
    title: "Documents & Administration",
    summary:
      "Master the logic of French paperwork: understand which document proves what, how to request official papers, and best practices for organizing your administrative file to avoid delays and rejections.",
    topics: [
      {
        title: "Your core document folder",
        description:
          "Passport, visa, birth certificate, diplomas, attestations, lease and insurance — organised once, used constantly.",
        badge: "Essentials",
      },
      {
        title: "Certified translations",
        description:
          "Guidance on when a 'traduction assermentée' (sworn translation) is required for official documents and how to find a court-certified translator ('traducteur assermenté') in France or your home country.",
      },
      {
        title: "Apostille and legalisation",
        description:
          "Understanding the process of authenticating official documents from your home country (via apostille or consular legalisation) to ensure they are recognized by French authorities before you travel.",
      },
      {
        title: "Booking administrative appointments",
        description:
          "Strategies for successfully securing online appointment slots at prefectures and other administrative offices, managing long waiting times, and keeping proof of every attempt to book.",
        badge: "Appointments",
      },
      {
        title: "Digital identity accounts",
        description:
          "An overview of the key online public service accounts you will need to create (e.g., Ameli, CAF, ANEF, FranceConnect) and essential tips for securing them and managing your digital identity.",
        verification: v("15 May 2024", "service-public.fr", "https://www.service-public.fr"),
      },
      {
        title: "Keeping proof of everything",
        description:
          "Confirmation emails, receipts and screenshots — the habit that resolves most disputes.",
        badge: "Habit",
      },
    ],
    checklist: [
      "Create a cloud folder with scans of every document",
      "Keep names spelled identically across documents",
      "Carry originals to appointments plus one photocopy",
      "Note every reference number in one place",
    ],
    faqs: [
      {
        q: "Do I need to translate every document?",
        a: "No. Only translate what is explicitly requested. This is usually for official civil status documents (birth certificate) and academic records (diplomas, transcripts) if they are not in French. The translation must be done by a 'traducteur assermenté' (sworn translator) certified by a French court.",
      },
      {
        q: "How long should I keep old documents?",
        a: "A good rule is to keep everything for the duration of your studies plus five years. Keep residence permits, OFII/ANEF attestations, and tax records indefinitely. Keep rental agreements and proof of payment for 3 years after you leave. Keep payslips forever, as they contribute to your pension rights.",
      },
      {
        q: "What is an 'attestation'?",
        a: "An 'attestation' is a formal certificate or sworn statement confirming a fact. You will encounter them constantly in French administration (e.g., 'attestation de réussite' for passing an exam, 'attestation d'hébergement' for housing, 'attestation de droits' for health cover). Always download and save the PDF version of any attestation you receive.",
      },
    ],
  },
  jobs: {
    eyebrow: "Work",
    title: "Jobs & Apprenticeships",
    summary:
      "A comprehensive guide to working as an international student in France, covering legal work limits, common contract types, internships ('stages'), and the specific requirements for work-study programmes ('alternance').",
    topics: [
      {
        title: "Work rights for student residence permits",
        description: "The annual working-time framework attached to student status.",
        badge: "Rules",
        verification: v("25 May 2024", "service-public.fr"),
      },
      {
        title: "Student jobs on and off campus",
        description:
          "Finding part-time work opportunities in tutoring, campus services, retail, or hospitality. Includes tips on how to apply effectively with a French-style CV and cover letter.",
      },
      {
        title: "Internships (stage) and conventions",
        description:
          "An explanation of the rules for internships ('stages'), the critical role of the 'convention de stage' (internship agreement), and the minimum mandatory pay ('gratification') for internships longer than two months.",
        badge: "Stage",
      },
      {
        title: "Apprenticeship / alternance",
        description:
          "Detailed information on how work-study contracts ('contrat d'apprentissage' or 'contrat de professionnalisation') function in France and the specific work authorization requirements for non-EU students.",
        badge: "Alternance",
      },
      {
        title: "CV and cover letter in French",
        description:
          "Guidance on adapting your CV and cover letter to French format expectations, understanding the appropriate tone, and highlighting the details that French recruiters typically look for.",
      },
      {
        title: "After graduation",
        description:
          "Job-search and professional routes typically available after a French diploma.",
        badge: "Post-study",
      },
    ],
    checklist: [
      "Check the work conditions attached to your permit",
      "Prepare a one-page French CV",
      "Set up a French phone number and professional email",
      "Never work without a written contract",
      "Keep every payslip",
    ],
    faqs: [
      {
        q: "Can I work full time as a student?",
        a: "No. A standard student residence permit allows you to work a maximum of 964 hours per year (or 60% of a full-time job). This is a strict limit. Your studies must remain your primary activity. The only exception is for students in an 'alternance' contract, which is a specific work-study programme.",
      },
      {
        q: "Is alternance open to international students?",
        a: "Yes, but it's complex. If you have been in France for one year, you can apply for an 'autorisation provisoire de travail' (APT) to do an 'alternance'. For first-year arrivals, the employer must go through a more complex work authorization process. It is much easier for students already in their second year of studies in France.",
      },
      {
        q: "What is a 'convention de stage'?",
        a: "It is a mandatory tripartite agreement between you, your university, and the company for any internship. You cannot legally start an internship without a signed 'convention'. Your university provides the template. It defines your missions, hours, and pay. It is also what provides your insurance coverage at work, and it's essential for visa renewals.",
      },
    ],
  },
  "french-language": {
    eyebrow: "Language",
    title: "French Language",
    summary:
      "Explore official French language certifications (DELF, DALF, TCF), discover free and low-cost courses, and develop a realistic plan to achieve a usable French level for your studies and daily life.",
    topics: [
      {
        title: "DELF and DALF",
        description: "The official diplomas, levels and what each is typically used for.",
        badge: "Diploma",
        verification: v(
          "10 May 2024",
          "France Éducation international",
          "https://www.france-education-international.fr",
        ),
      },
      {
        title: "TCF and TEF",
        description:
          "Level-assessment tests often requested for admissions or administrative procedures.",
        badge: "Test",
      },
      {
        title: "University language centres",
        description: "FLE courses for enrolled students, often at reduced cost.",
      },
      {
        title: "Free and association courses",
        description: "Municipal and association classes, conversation groups and language cafés.",
        badge: "Free",
      },
      {
        title: "Administrative French",
        description: "The vocabulary that appears in letters, forms and appointments.",
        badge: "Practical",
      },
      {
        title: "A 6-month study plan",
        description: "A realistic weekly rhythm combining class, listening, speaking and writing.",
      },
    ],
    checklist: [
      "Test your current level honestly",
      "Choose one certification target and date",
      "Book a weekly conversation slot",
      "Learn 30 administrative terms before your first appointment",
    ],
    faqs: [
      {
        q: "Which certificate should I take?",
        a: "Check the institution's exact requirement. For university admission, DELF B2 or DALF C1 are diplomas valid for life. The TCF is a test valid for two years, often used for specific procedures like DAP or nationality applications. If you just want to prove your level, TCF is faster; for a long-term qualification, DELF/DALF is better.",
      },
      {
        q: "Can I improve while studying in English?",
        a: "Absolutely, and you should. While your classes may be in English, all administration (CAF, prefecture, banks) and most part-time jobs will require French. Enrol in your university's FLE (Français Langue Étrangère) courses, use language exchange apps, and practice in shops and cafés. Your quality of life will improve dramatically.",
      },
      {
        q: "What level of French do I need for a part-time job?",
        a: "For customer-facing roles (e.g., retail, restaurants), a solid conversational level (B1-B2) is usually necessary. For back-office or manual jobs (e.g., kitchen staff, delivery), a basic functional level (A2) might be sufficient. Your ability to understand instructions and basic workplace safety is key, and it's always best to have at least an A2 level for daily interactions.",
      },
    ],
  },
  "city-guides": {
    eyebrow: "Cities",
    title: "City Guides",
    summary:
      "Compare the cost of living, housing pressure, public transport options, and overall student atmosphere across major French student cities to help you choose the best location for your studies.",
    topics: [
      {
        title: "Cost of Living Comparison",
        description:
          "Detailed breakdown of average monthly expenses including rent, food, transport, and leisure activities across different French cities.",
      },
      {
        title: "Housing Market Overview",
        description:
          "Analysis of housing availability and pressure in various student cities, including tips for finding accommodation in competitive markets.",
      },
      {
        title: "Public Transport & Mobility",
        description:
          "Information on public transport networks, student passes, and accessibility within and between French cities.",
      },
      {
        title: "Student Life & Culture",
        description:
          "Insights into the student community, cultural activities, nightlife, and social opportunities available in each city.",
      },
      {
        title: "Job Market for Students",
        description:
          "Overview of part-time job opportunities and internship prospects for students in different urban areas.",
      },
    ],
    checklist: [
      "Compare rent and transport, not rent alone",
      "Check housing pressure before choosing a city",
      "Look at part-time job availability",
      "Visit or virtually tour neighbourhoods before signing",
    ],
    faqs: [
      {
        q: "Is Paris always more expensive?",
        a: "For rent, yes, significantly. A small studio in Paris can cost €800-€1100, compared to €450-€650 in Lyon or Toulouse. However, other costs can be similar. A CROUS meal is €1 or €3.30 everywhere, and an unlimited monthly transport pass in Paris ('Navigo') is cheaper than in many other large cities. The main budget difference is accommodation.",
      },
      {
        q: "Are smaller cities harder for jobs?",
        a: "Not necessarily. While Paris has the largest job market, it also has the most competition. A smaller city with a strong local industry (e.g., aerospace in Toulouse, micro-electronics in Grenoble, wine in Bordeaux) can offer excellent opportunities, especially for internships and post-study jobs in your specific field. Service jobs are generally available everywhere, though perhaps with less variety than in Paris.",
      },
    ],
  },
};

export type City = {
  name: string;
  region: string;
  rent: string;
  monthlyBudget: string;
  students: string;
  housingPressure: "High" | "Very high" | "Moderate";
  note: string;
};

export const CITIES: City[] = [
  {
    name: "Paris",
    region: "Île-de-France",
    rent: "€750–1,100",
    monthlyBudget: "€1,300–1,700",
    students: "~700,000",
    housingPressure: "Very high",
    note: "Unmatched opportunities, hardest housing market.",
  },
  {
    name: "Lyon",
    region: "Auvergne-Rhône-Alpes",
    rent: "€500–700",
    monthlyBudget: "€950–1,250",
    students: "~170,000",
    housingPressure: "High",
    note: "Big student city with strong industry links.",
  },
  {
    name: "Toulouse",
    region: "Occitanie",
    rent: "€420–620",
    monthlyBudget: "€850–1,150",
    students: "~130,000",
    housingPressure: "High",
    note: "Aerospace hub with a young, lively campus culture.",
  },
  {
    name: "Lille",
    region: "Hauts-de-France",
    rent: "€420–600",
    monthlyBudget: "€850–1,100",
    students: "~120,000",
    housingPressure: "High",
    note: "Dense student life and quick links to Belgium.",
  },
  {
    name: "Bordeaux",
    region: "Nouvelle-Aquitaine",
    rent: "€480–680",
    monthlyBudget: "€900–1,200",
    students: "~100,000",
    housingPressure: "High",
    note: "Attractive quality of life, tight rental market.",
  },
  {
    name: "Montpellier",
    region: "Occitanie",
    rent: "€430–620",
    monthlyBudget: "€850–1,120",
    students: "~90,000",
    housingPressure: "High",
    note: "Sunny, very student-heavy, strong health sciences.",
  },
  {
    name: "Strasbourg",
    region: "Grand Est",
    rent: "€430–600",
    monthlyBudget: "€850–1,100",
    students: "~65,000",
    housingPressure: "Moderate",
    note: "European institutions and international programmes.",
  },
  {
    name: "Nantes",
    region: "Pays de la Loire",
    rent: "€450–620",
    monthlyBudget: "€880–1,150",
    students: "~65,000",
    housingPressure: "High",
    note: "Creative, coastal-adjacent and fast growing.",
  },
  {
    name: "Rennes",
    region: "Bretagne",
    rent: "€400–560",
    monthlyBudget: "€820–1,050",
    students: "~70,000",
    housingPressure: "Moderate",
    note: "Compact campus city with good digital sector.",
  },
  {
    name: "Grenoble",
    region: "Auvergne-Rhône-Alpes",
    rent: "€400–560",
    monthlyBudget: "€820–1,050",
    students: "~60,000",
    housingPressure: "Moderate",
    note: "Research and engineering, mountains at the door.",
  },
];

/* ------------------------------------------------------------------ */
/* Visa scenarios                                                      */
/* ------------------------------------------------------------------ */

export type VisaCard = {
  slug: string;
  title: string;
  kind: "Procedure" | "Renewal" | "Problem" | "After studies";
  summary: string;
  steps: string[];
  verification: Verification;
};

export const VISA_CARDS: VisaCard[] = [
  {
    slug: "student-visa",
    title: "Long-stay student visa",
    kind: "Procedure",
    summary:
      "The standard route for international students pursuing programmes longer than 90 days. This process typically begins after you have secured an admission decision from a French educational institution.",
    steps: [
      "Secure admission",
      "Complete the pre-consular procedure",
      "Book the consular appointment",
      "Submit biometrics and file",
      "Collect the visa and plan arrival",
    ],
    verification: v("15 July 2024", "france-visas.gouv.fr", "https://france-visas.gouv.fr"),
  },
  {
    slug: "vls-ts-validation",
    title: "VLS-TS validation after arrival",
    kind: "Procedure",
    summary:
      "A long-stay visa (VLS-TS) acts as a residence permit and *must* be validated online through the ANEF platform within three months of your arrival in France to remain legal.",
    steps: [
      "Create your account online",
      "Enter visa details",
      "Declare your arrival date and address",
      "Pay the applicable tax",
      "Save the confirmation",
    ],
    verification: v(
      "15 July 2024",
      "administration-etrangers-en-france.interieur.gouv.fr",
      "https://administration-etrangers-en-france.interieur.gouv.fr",
    ),
  },
  {
    slug: "anef",
    title: "Using the ANEF platform",
    kind: "Procedure",
    summary:
      "The 'Administration Numérique des Étrangers en France' (ANEF) is the mandatory online portal used for most residence permit procedures, including initial VLS-TS validation, renewals, and updating personal information.",
    steps: [
      "Create or recover your account",
      "Choose the correct procedure",
      "Upload readable PDFs",
      "Track the status",
      "Download the receipt (attestation)",
    ],
    verification: v(
      "15 July 2024",
      "administration-etrangers-en-france.interieur.gouv.fr",
      "https://administration-etrangers-en-france.interieur.gouv.fr",
    ),
  },
  {
    slug: "renewal",
    title: "Residence permit renewal",
    kind: "Renewal",
    summary:
      "Residence permit renewal applications typically open a defined period (usually 2-4 months) before your current permit expires. Starting late is the most common reason for complications and delays.",
    steps: [
      "Check your expiry date now",
      "Gather proof of enrolment, resources and address",
      "Submit within the renewal window",
      "Keep the receipt",
      "Respond quickly to any request for documents",
    ],
    verification: v("28 May 2024", "service-public.fr"),
  },
  {
    slug: "change-of-address",
    title: "Change of address",
    kind: "Procedure",
    summary: "Moving affects your residence file, housing aid, social security and bank records.",
    steps: [
      "Update your residence-permit file",
      "Update social security",
      "Update CAF",
      "Update your bank and school",
      "Set up mail forwarding",
    ],
    verification: v("15 July 2024", "service-public.fr", "https://www.service-public.fr"),
  },
  {
    slug: "lost-permit",
    title: "Lost or stolen residence permit",
    kind: "Problem",
    summary:
      "If your residence permit is lost or stolen, you will typically need to file a declaration of loss/theft and then submit a replacement request, with a temporary receipt covering your legal stay in the interim.",
    steps: [
      "Declare the loss or theft",
      "Prepare identity and photo documents",
      "File the replacement request",
      "Keep the receipt with you",
      "Inform your institution",
    ],
    verification: v("20 May 2024", "service-public.fr"),
  },
  {
    slug: "refusal",
    title: "Refusal or blocked file",
    kind: "Problem",
    summary:
      "Refusals usually come with a stated reason and a deadline. Deadlines are short — act immediately.",
    steps: [
      "Read the decision and note every date",
      "Identify the exact stated reason",
      "Collect corrective evidence",
      "Seek qualified legal support",
      "Respect all deadlines",
    ],
    verification: v("20 May 2024", "service-public.fr"),
  },
  {
    slug: "post-study",
    title: "Staying after graduation",
    kind: "After studies",
    summary:
      "Several routes exist for job search, employment or entrepreneurship after a French diploma.",
    steps: [
      "Check eligibility linked to your diploma",
      "Prepare before your current permit expires",
      "Document your project or job offer",
      "File within the correct window",
    ],
    verification: v("15 July 2024", "service-public.fr", "https://www.service-public.fr"),
  },
];

/* ------------------------------------------------------------------ */
/* News                                                                */
/* ------------------------------------------------------------------ */

export type NewsCategory =
  | "Immigration"
  | "Visa"
  | "CAF"
  | "CROUS"
  | "Universities"
  | "Tuition"
  | "Housing"
  | "Jobs"
  | "Health"
  | "Language";

export type NewsItem = {
  id: string;
  date: string;
  isoDate: string;
  title: string;
  category: NewsCategory;
  impact: "High" | "Medium" | "Low";
  affected: string;
  summary: string;
  sourceLabel: string;
  sourceUrl: string;
};

export const NEWS: NewsItem[] = [
  {
    id: "n13",
    date: "15 August 2024",
    isoDate: "2026-08-15",
    title: "Guide added for Visale, CAF and address-change tasks after arrival",
    category: "Housing",
    impact: "High",
    affected: "New arrivals and students changing accommodation",
    summary:
      "A new arrival-admin guide groups Visale, CAF, transport passes and address updates in one place.",
    sourceLabel: "France Student Hub",
    sourceUrl: "https://francestudentguide.com",
  },
  {
    id: "n14",
    date: "15 August 2024",
    isoDate: "2026-08-15",
    title: "Visa renewal and residence-update guidance expanded",
    category: "Immigration",
    impact: "High",
    affected: "Students renewing permits or moving cities",
    summary:
      "Added practical steps for renewal timing, address changes and keeping status documents aligned.",
    sourceLabel: "France Student Hub",
    sourceUrl: "https://francestudentguide.com",
  },
  {
    id: "n1",
    date: "04 August 2024", // Keep 2026 as per user request for 2026-27
    isoDate: "2026-08-04",
    title: "Sample: online renewal portal adds a document pre-check step",
    category: "Immigration",
    impact: "High",
    affected: "Students renewing a residence permit",
    summary: "An added automated check on uploaded documents before submission.",
    sourceLabel: "Official portal",
    sourceUrl: "https://administration-etrangers-en-france.interieur.gouv.fr",
  },
  {
    id: "n2",
    date: "21 July 2024", // Keep 2026
    isoDate: "2026-07-21",
    title: "Sample: housing aid simulation tool updated for the new academic year",
    category: "CAF",
    impact: "Medium",
    affected: "Students claiming housing aid",
    summary: "A refreshed simulator and updated declaration flow.",
    sourceLabel: "caf.fr",
    sourceUrl: "https://www.caf.fr",
  },
  {
    id: "n3",
    date: "09 July 2024", // Keep 2026
    isoDate: "2026-07-09",
    title: "Sample: CROUS housing application window extended in some regions",
    category: "CROUS",
    impact: "Medium",
    affected: "Applicants for student residences",
    summary: "Extra time to complete an accommodation request in selected académies.",
    sourceLabel: "etudiant.gouv.fr",
    sourceUrl: "https://www.etudiant.gouv.fr",
  },
  {
    id: "n4",
    date: "27 June 2024", // Keep 2026
    isoDate: "2026-06-27",
    title: "Sample: student contribution amount confirmed for the coming year",
    category: "Tuition",
    impact: "Low",
    affected: "All enrolling students",
    summary: "The annual campus-life contribution and its exemption categories.",
    sourceLabel: "cvec.etudiant.gouv.fr",
    sourceUrl: "https://cvec.etudiant.gouv.fr",
  },
  {
    id: "n5",
    date: "14 June 2024", // Keep 2026
    isoDate: "2026-06-14",
    title: "Sample: consular appointment slots increased in several countries",
    category: "Visa",
    impact: "High",
    affected: "First-time student visa applicants",
    summary: "Additional appointment capacity ahead of the September intake.",
    sourceLabel: "france-visas.gouv.fr",
    sourceUrl: "https://france-visas.gouv.fr",
  },
  {
    id: "n6",
    date: "02 June 2024", // Keep 2026
    isoDate: "2026-06-02",
    title: "Sample: guarantor scheme eligibility clarified for international students",
    category: "Housing",
    impact: "Medium",
    affected: "Students renting privately",
    summary: "Clarified conditions for obtaining a free rental guarantee.",
    sourceLabel: "visale.fr",
    sourceUrl: "https://www.visale.fr",
  },
  {
    id: "n7",
    date: "19 May 2024", // Keep 2026
    isoDate: "2026-05-19",
    title: "Sample: reminder on annual working-time rules for student permits",
    category: "Jobs",
    impact: "Medium",
    affected: "Students working alongside studies",
    summary: "How working time is counted across the year.",
    sourceLabel: "service-public.fr",
    sourceUrl: "https://www.service-public.fr",
  },
  {
    id: "n8",
    date: "06 May 2024", // Keep 2026
    isoDate: "2026-05-06",
    title: "Sample: several universities publish earlier master application deadlines",
    category: "Universities",
    impact: "Medium",
    affected: "Master applicants",
    summary: "Earlier closing dates for selected programmes.",
    sourceLabel: "Institution websites",
    sourceUrl: "https://www.enseignementsup-recherche.gouv.fr",
  },
  {
    id: "n9",
    date: "29 April 2024", // Keep 2026
    isoDate: "2026-04-29",
    title: "Sample: social-security account recovery flow simplified for students",
    category: "Health",
    impact: "Medium",
    affected: "Students registering for French healthcare",
    summary: "Updated steps for recovering access and finishing a delayed registration.",
    sourceLabel: "etudiant-etranger.ameli.fr",
    sourceUrl: "https://etudiant-etranger.ameli.fr",
  },
  {
    id: "n10",
    date: "18 April 2024", // Keep 2026
    isoDate: "2026-04-18",
    title: "Sample: language test guidance updated for several French-taught programmes",
    category: "Language",
    impact: "Low",
    affected: "Applicants to French-language degree programmes",
    summary: "Clarified which DELF, DALF, TCF or TEF results are usually accepted.",
    sourceLabel: "France Éducation international",
    sourceUrl: "https://www.france-education-international.fr",
  },
  {
    id: "n11",
    date: "07 April 2024", // Keep 2026
    isoDate: "2026-04-07",
    title: "Sample: returning students get a clearer CROUS file renewal reminder",
    category: "CROUS",
    impact: "Medium",
    affected: "Students applying for campus housing again",
    summary: "A reminder to update the student social file before the new cycle opens.",
    sourceLabel: "etudiant.gouv.fr",
    sourceUrl: "https://www.etudiant.gouv.fr",
  },
  {
    id: "n12",
    date: "21 March 2024", // Keep 2026
    isoDate: "2026-03-21",
    title: "Sample: student work-hour reminder clarified for employer declarations",
    category: "Jobs",
    impact: "Low",
    affected: "Students working part-time during term time",
    summary: "Clarified how to keep copies of contracts and payslips for later checks.",
    sourceLabel: "service-public.fr",
    sourceUrl: "https://www.service-public.fr",
  },
];

const NEWS_BY_ID = Object.fromEntries(NEWS.map((item) => [item.id, item]));

function news(id: keyof typeof NEWS_BY_ID) {
  return NEWS_BY_ID[id];
}

const PAGE_RELATED_GUIDES: Record<string, { title: string; to: string }[]> = {
  "study-in-france": [
    { title: "Country guides", to: "/country-guides" },
    { title: "Scholarships", to: "/scholarships" },
    { title: "Visa & immigration", to: "/visa-immigration" },
    { title: "Documents & administration", to: "/documents" },
  ],
  "apply-to-universities": [
    { title: "Study in France", to: "/study-in-france" },
    { title: "Country guides", to: "/country-guides" },
    { title: "Scholarships", to: "/scholarships" },
    { title: "City guides", to: "/city-guides" },
  ],
  scholarships: [
    { title: "Study in France", to: "/study-in-france" },
    { title: "Money & financial aid", to: "/money" },
    { title: "Visa & immigration", to: "/visa-immigration" },
    { title: "Country guides", to: "/country-guides" },
  ],
  "dse-crous": [
    { title: "Scholarships", to: "/scholarships" },
    { title: "CROUS & student life", to: "/crous-student-life" },
    { title: "Housing & domiciliation", to: "/housing" },
    { title: "Money & financial aid", to: "/money" },
  ],
  housing: [
    { title: "Money & financial aid", to: "/money" },
    { title: "Visa & immigration", to: "/visa-immigration" },
    { title: "Documents & administration", to: "/documents" },
    { title: "I have a problem", to: "/help" },
  ],
  money: [
    { title: "Housing & domiciliation", to: "/housing" },
    { title: "Healthcare & social security", to: "/healthcare" },
    { title: "Scholarships", to: "/scholarships" },
    { title: "Tools & calculators", to: "/tools" },
  ],
  "crous-student-life": [
    { title: "Housing & domiciliation", to: "/housing" },
    { title: "Money & financial aid", to: "/money" },
    { title: "Healthcare & social security", to: "/healthcare" },
    { title: "Jobs & apprenticeships", to: "/jobs" },
  ],
  healthcare: [
    { title: "Money & financial aid", to: "/money" },
    { title: "Housing & domiciliation", to: "/housing" },
    { title: "Jobs & apprenticeships", to: "/jobs" },
    { title: "Documents & administration", to: "/documents" },
  ],
  documents: [
    { title: "Visa & immigration", to: "/visa-immigration" },
    { title: "Housing & domiciliation", to: "/housing" },
    { title: "Country guides", to: "/country-guides" },
    { title: "I have a problem", to: "/help" },
  ],
  jobs: [
    { title: "Money & financial aid", to: "/money" },
    { title: "Healthcare & social security", to: "/healthcare" },
    { title: "French language", to: "/french-language" },
    { title: "Visa & immigration", to: "/visa-immigration" },
  ],
  "french-language": [
    { title: "Study in France", to: "/study-in-france" },
    { title: "Jobs & apprenticeships", to: "/jobs" },
    { title: "Country guides", to: "/country-guides" },
    { title: "Scholarships", to: "/scholarships" },
  ],
  "city-guides": [
    { title: "Housing & domiciliation", to: "/housing" },
    { title: "Money & financial aid", to: "/money" },
    { title: "Country guides", to: "/country-guides" },
    { title: "Study in France", to: "/study-in-france" },
  ],
  "visa-immigration": [
    { title: "Housing & domiciliation", to: "/housing" },
    { title: "Documents & administration", to: "/documents" },
    { title: "Jobs & apprenticeships", to: "/jobs" },
    { title: "I have a problem", to: "/help" },
    { title: "Visa renewal", to: "/visa-renewal" },
  ],
  "arrival-admin": [
    { title: "Housing & domiciliation", to: "/housing" },
    { title: "Money & financial aid", to: "/money" },
    { title: "Visa renewal", to: "/visa-renewal" },
    { title: "Healthcare & social security", to: "/healthcare" },
  ],
  "visa-renewal": [
    { title: "Documents & administration", to: "/documents" },
    { title: "Housing & domiciliation", to: "/housing" },
    { title: "Arrival admin", to: "/arrival-admin" },
    { title: "I have a problem", to: "/help" },
  ],
  "transport-aid": [
    { title: "Money & financial aid", to: "/money" },
    { title: "Housing & domiciliation", to: "/housing" },
    { title: "City guides", to: "/city-guides" },
    { title: "Arrival admin", to: "/arrival-admin" },
  ],
  "social-security": [
    { title: "Healthcare & social security", to: "/healthcare" },
    { title: "Money & financial aid", to: "/money" },
    { title: "Documents & administration", to: "/documents" },
    { title: "Arrival admin", to: "/arrival-admin" },
  ],
};

const PAGE_LATEST_UPDATES: Record<string, NewsItem[]> = {
  "study-in-france": [news("n8")!, news("n11")!, news("n10")!],
  "apply-to-universities": [news("n8")!, news("n11")!, news("n10")!],
  scholarships: [news("n8")!, news("n4")!, news("n11")!],
  "dse-crous": [news("n11")!, news("n3")!, news("n2")!],
  housing: [news("n3")!, news("n6")!, news("n11")!],
  money: [news("n2")!, news("n4")!, news("n6")!],
  "crous-student-life": [news("n3")!, news("n11")!, news("n2")!],
  healthcare: [news("n9")!, news("n1")!, news("n7")!],
  documents: [news("n1")!, news("n12")!, news("n8")!],
  jobs: [news("n12")!, news("n7")!, news("n8")!],
  "french-language": [news("n10")!, news("n8")!, news("n9")!],
  "city-guides": [news("n3")!, news("n2")!, news("n8")!],
  "visa-immigration": [news("n5")!, news("n1")!, news("n12")!],
  "arrival-admin": [news("n1")!, news("n6")!, news("n2")!],
  "visa-renewal": [news("n1")!, news("n12")!, news("n5")!],
  "transport-aid": [news("n2")!, news("n4")!, news("n3")!],
  "social-security": [news("n9")!, news("n1")!, news("n2")!],
  help: [news("n1")!, news("n3")!, news("n6")!],
  "country-guides": [news("n5")!, news("n8")!, news("n11")!],
};

export function getRelatedGuides(page: string): { title: string; to: string }[] {
  return (
    PAGE_RELATED_GUIDES[page] ?? [
      { title: "Study in France", to: "/study-in-france" },
      { title: "Country guides", to: "/country-guides" },
      { title: "Visa & immigration", to: "/visa-immigration" },
      { title: "Housing & domiciliation", to: "/housing" },
    ]
  );
}

export function getLatestUpdates(page: string): NewsItem[] {
  return PAGE_LATEST_UPDATES[page] ?? [news("n1")!, news("n2")!, news("n3")!];
}

/* ------------------------------------------------------------------ */
/* Tools                                                               */
/* ------------------------------------------------------------------ */

export type ToolCard = {
  slug: string;
  title: string;
  description: string;
  status: "Available" | "Preview";
  icon: string;
};

export const TOOLS: ToolCard[] = [
  {
    slug: "budget",
    title: "Budget calculator",
    description: "Estimate your monthly cost of living by city, housing type and lifestyle.",
    status: "Available",
    icon: "calculator",
  },
  {
    slug: "resources",
    title: "Visa financial proof",
    description: "Convert monthly requirements into totals based on your visa duration and type.",
    status: "Available",
    icon: "calculator",
  },
  {
    slug: "roadmap",
    title: "Student roadmap builder",
    description: "Answer six questions and get a personalised, saved action plan.",
    status: "Available",
    icon: "route",
  },
  {
    slug: "checklist",
    title: "Personalised checklist",
    description: "A living checklist of arrival and administrative tasks.",
    status: "Available",
    icon: "list-checks",
  },
  {
    slug: "timeline",
    title: "Application timeline",
    description: "Map your deadlines from application to arrival.",
    status: "Available",
    icon: "calendar-clock",
  },
  {
    slug: "documents",
    title: "Document checker",
    description: "Check your file against the documents usually requested.",
    status: "Available",
    icon: "file-check",
  },
  {
    slug: "universities",
    title: "University finder",
    description: "Filter institutions by level, language and city.",
    status: "Available",
    icon: "graduation-cap",
  },
  {
    slug: "scholarships",
    title: "Scholarship finder",
    description: "Match funding options to your profile and level.",
    status: "Available",
    icon: "award",
  },
];

/* ------------------------------------------------------------------ */
/* Help / directory                                                    */
/* ------------------------------------------------------------------ */

export type Problem = {
  slug: string;
  title: string;
  description: string;
  urgency: "Urgent" | "Important" | "Plan ahead";
};

export const PROBLEMS: Problem[] = [
  {
    slug: "visa-refused",
    title: "My visa was refused",
    description:
      "Understand the stated reason, the deadlines involved and where to get qualified help.",
    urgency: "Urgent",
  },
  {
    slug: "no-housing",
    title: "I have no housing",
    description:
      "Emergency and short-term options, plus how to keep a valid administrative address.",
    urgency: "Urgent",
  },
  {
    slug: "no-guarantor",
    title: "I have no guarantor",
    description: "Guarantee schemes and alternatives accepted by many landlords.",
    urgency: "Important",
  },
  {
    slug: "caf-issue",
    title: "My CAF file is blocked",
    description: "Missing documents, mismatched details and how to follow up effectively.",
    urgency: "Important",
  },
  {
    slug: "social-security",
    title: "Social security problem",
    description: "Registration stuck, no number yet, or reimbursements not arriving.",
    urgency: "Important",
  },
  {
    slug: "lost-permit",
    title: "I lost my residence permit",
    description: "Declaration, replacement request and staying covered in the meantime.",
    urgency: "Urgent",
  },
  {
    slug: "no-money",
    title: "I ran out of money",
    description: "Emergency student aid, food assistance and social-worker appointments.",
    urgency: "Urgent",
  },
  {
    slug: "scam",
    title: "I think I was scammed",
    description: "Stop payments, gather evidence and report through the right channel.",
    urgency: "Urgent",
  },
];

export type Service = {
  id: string;
  name: string;
  type:
    | "Association"
    | "Food assistance"
    | "Domiciliation"
    | "Legal help"
    | "Healthcare"
    | "Student support";
  city: string;
  description: string;
  cost: "Free" | "Free / low cost";
};

export const SERVICES: Service[] = [
  {
    id: "s1",
    name: "Campus Welcome Desk",
    type: "Student support",
    city: "Paris",
    description: "Multilingual help with enrolment, housing files and administrative appointments.",
    cost: "Free",
  },
  {
    id: "s2",
    name: "Solidarité Étudiante",
    type: "Food assistance",
    city: "Lyon",
    description: "Weekly food distribution and low-cost grocery baskets for students.",
    cost: "Free",
  },
  {
    id: "s3",
    name: "Adresse Solidaire",
    type: "Domiciliation",
    city: "Marseille",
    description: "Administrative address for students without a stable housing situation.",
    cost: "Free",
  },
  {
    id: "s4",
    name: "Droit & Étudiants",
    type: "Legal help",
    city: "Paris",
    description: "Free legal information sessions on residence and housing questions.",
    cost: "Free",
  },
  {
    id: "s5",
    name: "Santé Campus",
    type: "Healthcare",
    city: "Toulouse",
    description: "Consultations, vaccination and psychological support for enrolled students.",
    cost: "Free / low cost",
  },
  {
    id: "s6",
    name: "Accueil International",
    type: "Association",
    city: "Lille",
    description: "Buddy programme, French conversation and arrival support.",
    cost: "Free",
  },
  {
    id: "s7",
    name: "Épicerie Solidaire Campus",
    type: "Food assistance",
    city: "Bordeaux",
    description: "Solidarity grocery with heavily reduced prices for students.",
    cost: "Free / low cost",
  },
  {
    id: "s8",
    name: "Point Info Logement",
    type: "Student support",
    city: "Montpellier",
    description: "Housing file review, guarantor guidance and scam prevention advice.",
    cost: "Free",
  },
  {
    id: "s9",
    name: "Permanence Juridique Campus",
    type: "Legal help",
    city: "Strasbourg",
    description: "Appointment-based legal guidance for administrative procedures.",
    cost: "Free",
  },
  {
    id: "s10",
    name: "Réseau Étudiants du Monde",
    type: "Association",
    city: "Nantes",
    description: "Community events, mentoring and integration workshops.",
    cost: "Free",
  },
  {
    id: "s11",
    name: "Domicilia Campus",
    type: "Domiciliation",
    city: "Lyon",
    description: "Mail reception and administrative domiciliation for students in transition.",
    cost: "Free",
  },
  {
    id: "s12",
    name: "Écoute Étudiante",
    type: "Healthcare",
    city: "Rennes",
    description: "Confidential listening line and short-term counselling.",
    cost: "Free",
  },
];

/* ------------------------------------------------------------------ */
/* Homepage support data                                               */
/* ------------------------------------------------------------------ */

export const JOURNEYS = [
  {
    title: "I want to study in France",
    description:
      "Choose a programme, understand the system and build an application file that works.",
    to: "/study-in-france",
    icon: "graduation-cap",
  },
  {
    title: "I have a visa question",
    description: "Student visa, VLS-TS validation, ANEF, renewals and blocked files.",
    to: "/visa-immigration",
    icon: "stamp",
  },
  {
    title: "I need housing & admin help",
    description: "CROUS, guarantors, rental files, proof of address and domiciliation.",
    to: "/housing",
    icon: "home",
  },
  {
    title: "I already study in France",
    description: "Health, money, jobs, renewals and everyday student life.",
    to: "/crous-student-life",
    icon: "compass",
  },
] as const;

export const POPULAR_GUIDES = [
  {
    title: "Validating your VLS-TS after arrival",
    to: "/visa-immigration",
    category: "Visa",
    read: "6 min",
  },
  {
    title: "Getting a guarantor with no family in France",
    to: "/housing",
    category: "Housing",
    read: "8 min",
  },
  {
    title: "Registering for social security as a student",
    to: "/healthcare",
    category: "Health",
    read: "7 min",
  },
  {
    title: "Your first 30 days in France",
    to: "/country-guides",
    category: "Arrival",
    read: "10 min",
  },
  {
    title: "Opening a bank account and applying for CAF",
    to: "/money",
    category: "Money",
    read: "6 min",
  },
  { title: "Working legally while studying", to: "/jobs", category: "Jobs", read: "5 min" },
];

export const ROADMAP_PHASES = [
  {
    phase: "1",
    title: "Choose & apply",
    description: "Programme shortlist, language proof, application file and deadlines.",
    months: "12–8 months before",
  },
  {
    phase: "2",
    title: "Visa & funding",
    description: "Admission, financial proof, consular appointment and travel planning.",
    months: "7–3 months before",
  },
  {
    phase: "3",
    title: "Arrival & first week",
    description: "Accommodation, SIM, transport, enrolment and initial paperwork.",
    months: "Arrival week",
  },
  {
    phase: "4",
    title: "First 30 days",
    description: "Visa validation, bank account, social security, CAF and insurance.",
    months: "First month",
  },
  {
    phase: "5",
    title: "Settled student life",
    description: "Work, budget, health, associations and academic rhythm.",
    months: "Months 2–9",
  },
  {
    phase: "6",
    title: "Renew or move on",
    description: "Permit renewal, internships, graduation and post-study routes.",
    months: "Year end",
  },
];

export const TRUSTED_SOURCES = [
  "service-public.fr",
  "france-visas.gouv.fr",
  "campusfrance.org",
  "etudiant.gouv.fr",
  "caf.fr",
  "ameli.fr",
  "visale.fr",
  "interieur.gouv.fr",
];
