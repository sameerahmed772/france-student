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
  "/visa-immigration",
  "/housing",
  "/money",
  "/scholarships",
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

export function absoluteUrl(path = "/"): string {
  return new URL(path.startsWith("/") ? path : `/${path}`, PUBLIC_SITE_URL).toString();
}
