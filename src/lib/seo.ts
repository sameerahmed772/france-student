/**
 * Central SEO metadata for every route.
 * Titles stay under ~60 characters, descriptions under ~160.
 */

export type PageSeo = { title: string; description: string };

export const SITE_NAME = "France Student Hub";

export const PAGE_SEO = {
  "/": {
    title: "France for International Students | Study & Live Guide",
    description:
      "Guides, tools and checklists for international students in France: visas, housing, budgets, scholarships, jobs and residence permits, country by country.",
  },
  "/study-in-france": {
    title: "Study in France: Universities, Tuition & Applications",
    description:
      "Choose the right French university or grande école, understand tuition fees, and build an application file that holds up on Campus France, Mon Master and Parcoursup.",
  },
  "/country-guides": {
    title: "Country Guides: Apply to France From Your Country",
    description:
      "Personalised study-in-France guides for 21 nationalities: Campus France or Études en France status, documents, financial proof, scholarships and the EU free-movement route.",
  },
  "/visa-immigration": {
    title: "France Student Visa & Residence Permit Guide",
    description:
      "VLS-TS long-stay student visa, validation, ANEF renewal, change of status and APS explained step by step, with official France-Visas and ANEF links.",
  },
  "/housing": {
    title: "Student Housing in France: CROUS, Rent & Guarantors",
    description:
      "Find student accommodation in France: CROUS residences, private rentals, Visale guarantor, deposits, CAF housing aid and how to avoid rental scams.",
  },
  "/money": {
    title: "Student Money in France: Budgets, Banks & CAF Aid",
    description:
      "Open a French bank account, plan a realistic monthly budget, claim CAF housing aid and prepare the financial proof required for your student visa.",
  },
  "/scholarships": {
    title: "Scholarships in France for International Students",
    description:
      "Eiffel, Charpak, Erasmus+, regional and institutional funding for international students in France — who is eligible, amounts and when to apply.",
  },
  "/jobs": {
    title: "Working in France as a Student: Jobs & Alternance",
    description:
      "Student work hours, internships, alternance contracts, contract types and post-graduation options such as the APS residence permit in France.",
  },
  "/healthcare": {
    title: "Healthcare in France for Students: Sécu & Mutuelle",
    description:
      "Register with French social security, choose a médecin traitant, understand reimbursements, mutuelle top-up cover and campus health services.",
  },
  "/documents": {
    title: "French Paperwork: Translations, Apostille & Attestations",
    description:
      "How French administration handles documents: sworn translations, apostille, attestations, appointments and how to keep a file that never gets rejected.",
  },
  "/french-language": {
    title: "Learning French: DELF, DALF, TCF & Free Courses",
    description:
      "Language requirements for French universities, DELF, DALF and TCF exams, free and low-cost courses, and a realistic plan to reach a usable level.",
  },
  "/crous-student-life": {
    title: "CROUS & Student Life in France: Campus Essentials",
    description:
      "CROUS restaurants, social support, student associations, transport discounts and everyday campus life for international students in France.",
  },
  "/city-guides": {
    title: "Best Student Cities in France: Rent & Cost Compared",
    description:
      "Compare Paris, Lyon, Toulouse, Lille and more on rent, monthly budget, transport and student life to pick the right French city for your studies.",
  },
  "/news": {
    title: "France Student News: Visa, CROUS & Fee Updates",
    description:
      "Tracked updates that affect international students in France — visa procedures, housing, fees and deadlines — each with impact level and official source.",
  },
  "/tools": {
    title: "Free Tools for Students in France: Budget & Roadmap",
    description:
      "Budget calculator, personalised roadmap builder, application checklist, timeline, document checker, university finder and scholarship matcher — all free.",
  },
  "/help": {
    title: "I Have a Problem: Student Support in France",
    description:
      "Stuck with a refused visa, no housing, blocked bank account or missing documents? Find the right support service in France and what to do next.",
  },
  "/contact": {
    title: "Contact & Get Guidance | France Student Hub",
    description:
      "Ask a free question, book a 1:1 call or have your full French application file reviewed. Personal guidance for international students moving to France.",
  },
  "/legal": {
    title: "Legal Notice & Disclaimer | France Student Hub",
    description:
      "How France Student Hub sources and dates its information, what it is not (legal or immigration advice), external links and how to request a correction.",
  },
  "/auth": {
    title: "Sign In or Create Your Account | France Student Hub",
    description:
      "Create a free France Student Hub account to save your roadmap, checklist and budget, and to follow your guidance requests in one place.",
  },
} as const satisfies Record<string, PageSeo>;

export type SeoPath = keyof typeof PAGE_SEO;

/** Build the meta array for a route's head(). */
export function pageMeta(path: SeoPath) {
  const { title, description } = PAGE_SEO[path];
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}
