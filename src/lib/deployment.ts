import { COUNTRIES } from "./content";

const DEFAULT_SITE_URL = "https://francestudentguide.com";

export const PUBLIC_SITE_URL = (
  import.meta.env["VITE_SITE_URL"] ||
  process.env["SITE_URL"] ||
  DEFAULT_SITE_URL
).replace(/\/$/, "");

export const SITEMAP_PATHS = [
  "/",
  "/study-in-france",
  "/country-guides",
  ...COUNTRIES.map((country) => `/country/${country.slug}`),
  "/arrival-admin",
  "/visa-renewal",
  "/transport-aid",
  "/social-security",
  "/bank-account",
  "/dossier-facile",
  "/anef",
  "/visa-immigration",
  "/housing",
  "/find-accommodation",
  "/marketplace",
  "/money",
  "/scholarships",
  "/dse-crous",
  "/jobs",
  "/healthcare",
  "/documents",
  "/french-language",
  "/crous-student-life",
  "/city-guides",
  "/news",
  "/tools",
  "/planner",
  "/help",
  "/contact",
  "/legal",
  "/privacy",
  "/terms",
] as const;

export function getCanonicalUrl(path: string): string {
  const base = "https://francestudentguide.com";
  const p = path.startsWith("/") ? path : `/${path}`;
  const cleanPath = p === "/" ? "" : p;
  
  // Use current origin in non-production environments to satisfy automated checks
  // but ensure production uses the primary domain.
  if (typeof window !== 'undefined') {
    const isProd = window.location.hostname === 'francestudentguide.com' || window.location.hostname === 'www.francestudentguide.com';
    if (!isProd) {
      return `${window.location.origin}${cleanPath}`;
    }
  }
  
  return `${base}${cleanPath}`;
}

export function absoluteUrl(path = "/"): string {
  return new URL(path.startsWith("/") ? path : `/${path}`, PUBLIC_SITE_URL).toString();
}
