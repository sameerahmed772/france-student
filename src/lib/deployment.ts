const DEFAULT_SITE_URL = "https://francestudentguide.com";

export const PUBLIC_SITE_URL = (
  import.meta.env["VITE_SITE_URL"] || process.env["SITE_URL"] || DEFAULT_SITE_URL
).replace(/\/$/, "");

export const PUBLIC_BASE_PATH = normalizeBasePath(import.meta.env.BASE_URL || process.env["BASE_PATH"] || "/");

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
  "/help",
  "/contact",
  "/legal",
  "/privacy",
  "/terms",
] as const;

export function normalizeBasePath(value: string): string {
  const trimmed = value.trim();
  if (!trimmed || trimmed === "/") return "/";
  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeadingSlash.endsWith("/") ? withLeadingSlash : `${withLeadingSlash}/`;
}

export function appPath(path = "/"): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (PUBLIC_BASE_PATH === "/") return normalizedPath;
  return `${PUBLIC_BASE_PATH.replace(/\/$/, "")}${normalizedPath}`;
}

export function absoluteUrl(path = "/"): string {
  return new URL(appPath(path), PUBLIC_SITE_URL).toString();
}

export const githubPagesBootstrapScript = `(function(){try{var params=new URLSearchParams(window.location.search);var target=params.get("__gh");if(!target)return;history.replaceState(null,"",target);}catch(e){}})();`;
