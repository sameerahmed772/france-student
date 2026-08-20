/**
 * Central SEO metadata for every route.
 * Titles stay under ~60 characters, descriptions under ~160.
 */

import { absoluteUrl, getCanonicalUrl } from "./deployment";

export type PageSeo = { title: string; description: string };

export const SITE_NAME = "France Student Hub";

export const PAGE_SEO = {
  "/planner": {
    title: "Student Planner | France Student Hub",
    description: "Organise your France study plans, applications and preparation tasks.",
  },
  "/privacy": {
    title: "Privacy Policy | France Student Hub",
    description: "How France Student Hub handles personal data and privacy requests.",
  },
  "/terms": {
    title: "Terms of Use | France Student Hub",
    description: "Terms governing access to France Student Hub and its guidance content.",
  },
  "/": {
    title: "Study in France: Visa, Housing & Tools | France Student Hub",
    description:
      "Planning to study in France? Find clear help with visas, CROUS housing, tuition, budgets and the steps that come after arrival.",
  },
  "/study-in-france": {
    title: "How to Study in France: Universities, Fees & Applications",
    description:
      "Make sense of French universities, grandes écoles, applications, tuition and the main platforms, including Parcoursup, Mon Master and Campus France.",
  },
  "/apply-to-universities": {
    title: "Apply to Universities in France",
    description:
      "Shortlist French universities, compare school types and work out which application portal and deadline applies to you.",
  },
  "/country-guides": {
    title: "Country-Specific Guides to Study in France | 2026",
    description:
      "Start with your home country. Find your likely application route, visa paperwork and financial-proof basics for studying in France.",
  },
  "/visa-immigration": {
    title: "France Student Visa & Residence Permit Guide",
    description:
      "A plain-English starting point for the French student visa, VLS-TS validation, ANEF and residence-permit renewal steps.",
  },
  "/arrival-admin": {
    title: "Visale, CAF, Navigo & Arrival Admin Guide",
    description:
      "Just arrived in France? Work through Visale, CAF, Navigo, address changes and the admin tasks students often miss.",
  },
  "/visa-renewal": {
    title: "Visa Renewal & Address Change Guide for Students",
    description:
      "Know when to start a renewal, how ANEF fits in, and which services to update when you move or your situation changes.",
  },
  "/transport-aid": {
    title: "Navigo, Student Transport Passes & Discounts",
    description:
      "Compare student transport options in Paris and other French cities, including Navigo and local discount schemes.",
  },
  "/social-security": {
    title: "Student Social Security, CSS & Health Cover",
    description:
      "Get oriented on French student health cover, social security registration, CSS, mutuelle choices and keeping your details up to date.",
  },
  "/bank-account": {
    title: "Opening a French Bank Account",
    description:
      "What students usually need to open a French bank account, receive a RIB and deal with common proof-of-address issues.",
  },
  "/dossier-facile": {
    title: "DossierFacile Guide for Student Renters",
    description:
      "Put together a safer, more organised private-rental file with DossierFacile, Visale and the documents landlords commonly request.",
  },
  "/anef": {
    title: "ANEF, VLS-TS Validation & Online Renewals",
    description:
      "Understand the ANEF steps for validating a VLS-TS, filing a renewal, changing an address and keeping proof of submission.",
  },
  "/housing": {
    title: "Student Housing in France: CROUS, Rent & Guarantors",
    description:
      "Looking for a place to live in France? Compare CROUS, private rentals, Visale and CAF housing aid without losing track of the paperwork.",
  },
  "/find-accommodation": {
    title: "Find Accommodation in France",
    description:
      "Browse student-friendly rentals in France with rent, seller-paid middleman service fees, CAF eligibility and Visale support.",
  },
  "/marketplace": {
    title: "Student Marketplace in France",
    description:
      "Buy and sell student items or post housing listings with admin verification, messaging and reporting built in.",
  },
  "/money": {
    title: "Student Money in France: Budgets, Banks & CAF Aid",
    description:
      "Plan your student budget, banking, CAF housing aid and visa financial proof with realistic next steps for life in France.",
  },
  "/scholarships": {
    title: "Scholarships in France for International Students",
    description:
      "Search for funding routes to study in France, from Eiffel and Erasmus+ to embassy awards, fee waivers and university support.",
  },
  "/dse-crous": {
    title: "DSE & CROUS Grants and Housing Guide",
    description:
      "Understand DSE, CROUS grants and student housing, prepare your documents and find the right place to ask for urgent support.",
  },
  "/jobs": {
    title: "Working in France as a Student: Jobs & Alternance",
    description:
      "Get your bearings on student jobs, internships, alternance, work-hour limits and the questions to check before accepting an offer.",
  },
  "/healthcare": {
    title: "Healthcare in France for Students: Sécu & Mutuelle",
    description:
      "A practical introduction to French student healthcare: social security registration, the Carte Vitale and choosing complementary cover.",
  },
  "/documents": {
    title: "French Paperwork: Translations, Apostille & Attestations",
    description:
      "Make French paperwork less overwhelming: certified translations, apostilles, attestations and keeping documents ready for your next procedure.",
  },
  "/french-language": {
    title: "Learning French: DELF, DALF, TCF & Free Courses",
    description:
      "Find your way around DELF, DALF and TCF, then build a realistic French-learning plan for study and everyday life.",
  },
  "/crous-student-life": {
    title: "CROUS & Student Life in France: Campus Essentials",
    description:
      "See what CROUS can help with, from Resto'U meals and social support to practical ways to settle into campus life.",
  },
  "/city-guides": {
    title: "Best Student Cities in France: Rent & Cost Compared",
    description:
      "Compare French student cities by rent, living costs, housing pressure and campus feel before choosing where to apply.",
  },
  "/news": {
    title: "France Student Updates: Visa, CROUS & Fee Notes",
    description:
      "Read editorial notes about visa, housing, fees and deadlines, with context and official sources to verify before acting.",
  },
  "/tools": {
    title: "Free Tools for Students in France: Budget & Roadmap",
    description:
      "Use practical planning tools for France: budget and CAF estimates, checklists, timelines, a university finder and a personal roadmap.",
  },
  "/help": {
    title: "I Have a Problem: Student Support in France",
    description:
      "Stuck with housing, CAF, a visa question or another student problem? Start with clear options and trusted support routes.",
  },
  "/contact": {
    title: "Contact & Get Guidance | France Student Hub",
    description:
      "Tell us where you are stuck with your France plans. Ask a question or choose the guidance support that fits your next step.",
  },
  "/legal": {
    title: "Legal Notice & Disclaimer | France Student Hub",
    description:
      "How France Student Hub checks and dates information, uses external links and handles corrections. This site does not provide legal or immigration advice.",
  },
  "/auth": {
    title: "Sign In or Create Your Account | France Student Hub",
    description:
      "Create an account to keep your roadmap, checklist, budget and student-planning progress in one place.",
  },
  "/account": {
    title: "My Account | France Student Hub",
    description: "Manage your profile, preferences and student-planning data.",
  },
  "/admin": {
    title: "Admin Dashboard | France Student Hub",
    description: "Internal management tools for authorized operators.",
  },
} as const satisfies Record<string, PageSeo>;

export type SeoPath = keyof typeof PAGE_SEO;

/** Build the meta array for a route's head(). */
export function pageMeta(path: SeoPath) {
  const { title, description } = PAGE_SEO[path];
  const url = absoluteUrl(path);

  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}

export function routeSeo(path: SeoPath, opts?: { noIndex?: boolean }) {
  const meta = pageMeta(path);
  const links = [{ rel: "canonical", href: getCanonicalUrl(path) }];
  if (!opts?.noIndex) return { meta, links };
  return {
    meta: [...meta, { name: "robots", content: "noindex,follow" }],
    links,
  };
}

export function countrySeo(country: {
  name: string;
  slug: string;
  region: string;
  campusFrance: string;
  language: string;
}) {
  const title = `France student guide for ${country.name} | France Student Hub`;
  const description = `Thinking about studying in France from ${country.name}? Start with the application route, visa paperwork, funding proof and documents that are likely to matter.`;
  const url = absoluteUrl(`/country/${country.slug}`);
  const canonical = getCanonicalUrl(`/country/${country.slug}`);

  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "index,follow" },
      { name: "language", content: "en" },
    ],
    links: [{ rel: "canonical", href: canonical }],
  };
}
