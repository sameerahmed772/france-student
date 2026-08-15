/**
 * Central content + data model for France Student Hub.
 *
 * Everything here is typed so a CMS / database can replace the
 * exported constants later without touching UI components.
 */

import { WORLD_COUNTRIES, type WorldCountry, type WorldRoute } from "./world-countries";

export const SITE = {
  name: "France Student Hub",
  tagline: "Everything you need to study, live, work and stay in France.",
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
        label: "Money & Financial Aid",
        to: "/money",
        description: "Bank account, CAF, budgets, financial proof",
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
          "12 May 2026",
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
        verification: v("2 June 2026", "Campus France", "https://www.campusfrance.org"),
      },
      {
        title: "Tuition and registration fees",
        description:
          "Public tuition, differentiated fees, CVEC contribution and what fee exemptions can look like.",
        badge: "Costs",
        verification: v("2 June 2026", "cvec.etudiant.gouv.fr", "https://cvec.etudiant.gouv.fr"),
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
        a: "It depends on the programme. Many masters are taught in English, while most licence programmes are taught in French and ask for a language certificate.",
      },
      {
        q: "Is public university cheaper than a private school?",
        a: "Generally yes for tuition, but living costs are the largest part of most student budgets. Compare the full annual cost, not only tuition.",
      },
    ],
  },
  scholarships: {
    eyebrow: "Funding",
    title: "Scholarships",
    summary:
      "Government, institutional and regional funding routes, with realistic timelines and what selection committees usually expect.",
    topics: [
      {
        title: "Government scholarship programmes",
        description:
          "National excellence programmes for international masters and doctoral candidates.",
        badge: "National",
        verification: v("28 April 2026", "Campus France", "https://www.campusfrance.org"),
      },
      {
        title: "Institutional scholarships",
        description: "University and grande école merit grants, often decided alongside admission.",
        badge: "Institution",
      },
      {
        title: "Regional and local aid",
        description: "Region, département and city support for mobility, housing or transport.",
        badge: "Local",
      },
      {
        title: "Home-country funding",
        description:
          "Ministry, foundation and employer sponsorship — and how to document it for your visa file.",
      },
      {
        title: "Fee exemptions",
        description:
          "How partial or full exemption from differentiated fees is typically handled by institutions.",
        badge: "Fees",
      },
      {
        title: "Application dossier tips",
        description:
          "Reference letters, budget justification and a project statement that matches your academic record.",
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
        a: "Some institutional and regional aid is open to enrolled students, but most major programmes are decided before arrival.",
      },
      {
        q: "Does a scholarship count as financial proof?",
        a: "A formal award letter is often accepted as part of a funding file. Check the requirement in your specific procedure.",
      },
    ],
  },
  housing: {
    eyebrow: "Housing",
    title: "Housing & Domiciliation",
    summary:
      "From CROUS residences to private rentals, guarantors, proof of address and what to do when you have no address at all.",
    topics: [
      {
        title: "CROUS student residences",
        description:
          "Application windows, room types, rent ranges and what the allocation process looks like.",
        badge: "Public",
        verification: v(
          "18 May 2026",
          "trouverunlogement.lescrous.fr",
          "https://trouverunlogement.lescrous.fr",
        ),
      },
      {
        title: "Private student residences",
        description: "Furnished studios with services, typical deposits and contract lengths.",
        badge: "Private",
      },
      {
        title: "Visale guarantor scheme",
        description:
          "The free guarantor solution many students use when they have no guarantor in France.",
        badge: "Guarantor",
        verification: v("18 May 2026", "visale.fr", "https://www.visale.fr"),
      },
      {
        title: "DossierFacile",
        description: "Building a verified, well-presented rental file that landlords trust.",
        badge: "Rental file",
        verification: v(
          "18 May 2026",
          "dossierfacile.logement.gouv.fr",
          "https://www.dossierfacile.logement.gouv.fr",
        ),
      },
      {
        title: "The rental process step by step",
        description: "Visit, dossier, lease signature, état des lieux, insurance and deposit.",
      },
      {
        title: "Avoiding housing scams",
        description:
          "Red flags: payment before visit, no lease, pressure tactics, and off-platform transfers.",
        badge: "Safety",
      },
      {
        title: "Proof of address (justificatif de domicile)",
        description: "Which documents are usually accepted and how to obtain one quickly.",
      },
      {
        title: "Attestation d'hébergement",
        description: "When a host declaration is used, and what usually accompanies it.",
      },
      {
        title: "Domiciliation, including free options",
        description:
          "Associations and public bodies can provide an administrative address so you can access rights without a lease.",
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
        a: "Many students use the Visale scheme or a private guarantor service. Some residences accept a deposit-based alternative.",
      },
      {
        q: "What if I arrive without any address?",
        a: "Short-term accommodation plus an administrative domiciliation through an association is a common bridge while you search.",
      },
    ],
  },
  money: {
    eyebrow: "Money",
    title: "Money & Financial Aid",
    summary:
      "Bank accounts, housing aid, realistic budgets and the financial evidence expected in student procedures.",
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
        verification: v("20 May 2026", "caf.fr", "https://www.caf.fr"),
      },
      {
        title: "Monthly budget benchmarks",
        description: "Rent, food, transport, phone, insurance and leisure ranges by city size.",
        badge: "Budget",
      },
      {
        title: "Financial proof for your file",
        description: "How resource evidence is generally presented and documented.",
      },
      {
        title: "Student discounts",
        description: "Transport, culture, software and campus catering savings that add up.",
      },
      {
        title: "Sending and receiving money",
        description: "Transfer costs, currency risk and avoiding informal transfer schemes.",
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
        a: "It varies widely by city. Use the budget calculator in Tools for a personalised estimate based on your situation.",
      },
      {
        q: "When does housing aid start?",
        a: "Aid is generally not retroactive and processing takes time, so filing early after signing a lease matters.",
      },
    ],
  },
  "crous-student-life": {
    eyebrow: "Campus",
    title: "CROUS & Student Life",
    summary:
      "What CROUS actually covers, plus the everyday parts of student life that make settling in easier.",
    topics: [
      {
        title: "What CROUS does",
        description: "Housing, catering, social support and cultural activities for students.",
        badge: "Overview",
        verification: v("18 May 2026", "etudiant.gouv.fr", "https://www.etudiant.gouv.fr"),
      },
      {
        title: "Restaurants and cafétérias U",
        description: "Low-cost campus meals and how payment usually works.",
        badge: "Food",
      },
      {
        title: "Social support and emergency aid",
        description:
          "Meeting a social worker and the specific-aid route for students in difficulty.",
        badge: "Support",
      },
      {
        title: "Student associations",
        description: "Finding communities, buddy programmes and international student networks.",
      },
      {
        title: "Sport and culture",
        description: "Campus sport, discounted cinema and museum access for students.",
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
        a: "No — catering, social aid, culture and student support are also part of its role.",
      },
      {
        q: "Can international students use CROUS services?",
        a: "Enrolled students generally have access to campus services.",
      },
    ],
  },
  healthcare: {
    eyebrow: "Health",
    title: "Healthcare & Social Security",
    summary:
      "Registering for social security, understanding reimbursements, and knowing where to go when you are ill.",
    topics: [
      {
        title: "Student social security registration",
        description:
          "The online registration route for international students and the documents usually needed.",
        badge: "Registration",
        verification: v(
          "22 May 2026",
          "etudiant-etranger.ameli.fr",
          "https://etudiant-etranger.ameli.fr",
        ),
      },
      {
        title: "Carte Vitale",
        description: "What it is, when it arrives and what to use while you wait.",
        badge: "Card",
      },
      {
        title: "Choosing a médecin traitant",
        description: "Why declaring a referring doctor affects your reimbursement level.",
      },
      {
        title: "Mutuelle (top-up insurance)",
        description: "What complementary insurance covers and whether you need it.",
      },
      {
        title: "Emergencies and out-of-hours care",
        description: "Which number to call, and when to use emergency services versus a pharmacy.",
        badge: "Urgent",
      },
      {
        title: "Mental health support",
        description: "Campus services and subsidised consultation schemes for students.",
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
        a: "Public health insurance reimburses a large share of standard care, but not everything. A top-up insurance covers part of the rest.",
      },
      {
        q: "What if my Carte Vitale is delayed?",
        a: "You can generally still be reimbursed using your account and a care sheet while the card is produced.",
      },
    ],
  },
  documents: {
    eyebrow: "Admin",
    title: "Documents & Administration",
    summary:
      "The French paperwork logic: which document proves what, how to request it, and how to keep your file clean.",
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
          "When a sworn translation is requested and how to find a certified translator.",
      },
      {
        title: "Apostille and legalisation",
        description: "Authenticating home-country documents before you travel.",
      },
      {
        title: "Booking administrative appointments",
        description: "Online slots, waiting times and how to keep proof of every attempt.",
        badge: "Appointments",
      },
      {
        title: "Digital identity accounts",
        description: "The public service accounts you will create and how to secure them.",
        verification: v("15 May 2026", "service-public.fr"),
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
        a: "Not always. Translation is usually requested for civil-status and academic documents not issued in French.",
      },
      {
        q: "How long should I keep old documents?",
        a: "Keep all residence, housing and tax documents for the full length of your stay.",
      },
    ],
  },
  jobs: {
    eyebrow: "Work",
    title: "Jobs & Apprenticeships",
    summary:
      "Working alongside your studies, the contract types you will meet, and the apprenticeship route.",
    topics: [
      {
        title: "Work rights for student residence permits",
        description: "The annual working-time framework attached to student status.",
        badge: "Rules",
        verification: v("25 May 2026", "service-public.fr"),
      },
      {
        title: "Student jobs on and off campus",
        description: "Tutoring, campus jobs, retail, hospitality and how to apply in French.",
      },
      {
        title: "Internships (stage) and conventions",
        description: "Why the internship agreement matters and how gratification usually works.",
        badge: "Stage",
      },
      {
        title: "Apprenticeship / alternance",
        description:
          "How work-study contracts function and what they require from an international student.",
        badge: "Alternance",
      },
      {
        title: "CV and cover letter in French",
        description: "Format expectations, tone and the details recruiters look for.",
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
        a: "Student status includes a limited annual working-time allowance. Studies must remain your main activity.",
      },
      {
        q: "Is alternance open to international students?",
        a: "It can be, but conditions apply and employers must be ready for the process.",
      },
    ],
  },
  "french-language": {
    eyebrow: "Language",
    title: "French Language",
    summary:
      "Certifications, free and low-cost courses, and a realistic plan to reach a usable level.",
    topics: [
      {
        title: "DELF and DALF",
        description: "The official diplomas, levels and what each is typically used for.",
        badge: "Diploma",
        verification: v(
          "10 May 2026",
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
        a: "It depends on what your institution or procedure accepts — check before booking.",
      },
      {
        q: "Can I improve while studying in English?",
        a: "Yes, and it strongly improves housing, jobs and daily administration.",
      },
    ],
  },
  "city-guides": {
    eyebrow: "Cities",
    title: "City Guides",
    summary:
      "Cost of living, housing pressure, transport and student atmosphere across major French student cities.",
    topics: [],
    checklist: [
      "Compare rent and transport, not rent alone",
      "Check housing pressure before choosing a city",
      "Look at part-time job availability",
      "Visit or virtually tour neighbourhoods before signing",
    ],
    faqs: [
      {
        q: "Is Paris always more expensive?",
        a: "Rent generally is, but transport and campus catering can offset part of the gap.",
      },
      {
        q: "Are smaller cities harder for jobs?",
        a: "The market is smaller but competition is often lower. It depends on your field.",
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
      "The standard route for programmes longer than 90 days, usually following an admission decision.",
    steps: [
      "Secure admission",
      "Complete the pre-consular procedure",
      "Book the consular appointment",
      "Submit biometrics and file",
      "Collect the visa and plan arrival",
    ],
    verification: v("2 June 2026", "france-visas.gouv.fr", "https://france-visas.gouv.fr"),
  },
  {
    slug: "vls-ts-validation",
    title: "VLS-TS validation after arrival",
    kind: "Procedure",
    summary:
      "A long-stay visa acting as a residence permit generally has to be validated online shortly after arrival.",
    steps: [
      "Create your account online",
      "Enter visa details",
      "Declare your arrival date and address",
      "Pay the applicable tax",
      "Save the confirmation",
    ],
    verification: v(
      "2 June 2026",
      "administration-etrangers-en-france.interieur.gouv.fr",
      "https://administration-etrangers-en-france.interieur.gouv.fr",
    ),
  },
  {
    slug: "anef",
    title: "Using the ANEF platform",
    kind: "Procedure",
    summary:
      "The online portal used for many residence-permit procedures, including renewals and document updates.",
    steps: [
      "Create or recover your account",
      "Choose the correct procedure",
      "Upload readable PDFs",
      "Track the status",
      "Download the receipt (attestation)",
    ],
    verification: v(
      "28 May 2026",
      "administration-etrangers-en-france.interieur.gouv.fr",
      "https://administration-etrangers-en-france.interieur.gouv.fr",
    ),
  },
  {
    slug: "renewal",
    title: "Residence permit renewal",
    kind: "Renewal",
    summary:
      "Renewal files typically open a defined period before expiry — starting late is the most common problem.",
    steps: [
      "Check your expiry date now",
      "Gather proof of enrolment, resources and address",
      "Submit within the renewal window",
      "Keep the receipt",
      "Respond quickly to any request for documents",
    ],
    verification: v("28 May 2026", "service-public.fr"),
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
    verification: v("20 May 2026", "service-public.fr"),
  },
  {
    slug: "lost-permit",
    title: "Lost or stolen residence permit",
    kind: "Problem",
    summary:
      "A loss declaration and a replacement request are normally required, with a receipt covering the interim.",
    steps: [
      "Declare the loss or theft",
      "Prepare identity and photo documents",
      "File the replacement request",
      "Keep the receipt with you",
      "Inform your institution",
    ],
    verification: v("20 May 2026", "service-public.fr"),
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
    verification: v("20 May 2026", "service-public.fr"),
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
    verification: v("28 May 2026", "service-public.fr"),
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
    id: "n1",
    date: "4 August 2026",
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
    date: "21 July 2026",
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
    date: "9 July 2026",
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
    date: "27 June 2026",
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
    date: "14 June 2026",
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
    date: "2 June 2026",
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
    date: "19 May 2026",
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
    date: "6 May 2026",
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
    date: "29 April 2026",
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
    date: "18 April 2026",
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
    date: "7 April 2026",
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
    date: "21 March 2026",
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

const PAGE_RELATED_GUIDES: Record<string, NavLink[]> = {
  "study-in-france": [
    { title: "Country guides", to: "/country-guides" },
    { title: "Scholarships", to: "/scholarships" },
    { title: "Visa & immigration", to: "/visa-immigration" },
    { title: "Documents & administration", to: "/documents" },
  ],
  scholarships: [
    { title: "Study in France", to: "/study-in-france" },
    { title: "Money & financial aid", to: "/money" },
    { title: "Visa & immigration", to: "/visa-immigration" },
    { title: "Country guides", to: "/country-guides" },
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
  ],
};

const PAGE_LATEST_UPDATES: Record<string, NewsItem[]> = {
  "study-in-france": [news("n8")!, news("n11")!, news("n10")!],
  scholarships: [news("n8")!, news("n4")!, news("n11")!],
  housing: [news("n3")!, news("n6")!, news("n11")!],
  money: [news("n2")!, news("n4")!, news("n6")!],
  "crous-student-life": [news("n3")!, news("n11")!, news("n2")!],
  healthcare: [news("n9")!, news("n1")!, news("n7")!],
  documents: [news("n1")!, news("n12")!, news("n8")!],
  jobs: [news("n12")!, news("n7")!, news("n8")!],
  "french-language": [news("n10")!, news("n8")!, news("n9")!],
  "city-guides": [news("n3")!, news("n2")!, news("n8")!],
  "visa-immigration": [news("n5")!, news("n1")!, news("n12")!],
  help: [news("n1")!, news("n3")!, news("n6")!],
  "country-guides": [news("n5")!, news("n8")!, news("n11")!],
};

export function getRelatedGuides(page: string): NavLink[] {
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
