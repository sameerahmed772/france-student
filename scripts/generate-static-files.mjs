import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const DEFAULT_SITE_URL = "https://francestudentguide.com";
const siteUrl = (process.env.VITE_SITE_URL || process.env.SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, "");
const basePath = normalizeBasePath(process.env.VITE_BASE_PATH || process.env.BASE_PATH || "/");

const sitemapPaths = [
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
];

const publicDir = resolve("public");
mkdirSync(publicDir, { recursive: true });

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapPaths
  .map((path) => `  <url><loc>${new URL(appPath(path), siteUrl).toString()}</loc></url>`)
  .join("\n")}
</urlset>
`;

const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${new URL(appPath("/sitemap.xml"), siteUrl).toString()}
`;

writeFileSync(resolve(publicDir, "sitemap.xml"), sitemapXml);
writeFileSync(resolve(publicDir, "robots.txt"), robotsTxt);

function normalizeBasePath(value) {
  const trimmed = String(value).trim();
  if (!trimmed || trimmed === "/") return "/";
  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeadingSlash.endsWith("/") ? withLeadingSlash : `${withLeadingSlash}/`;
}

function appPath(path = "/") {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (basePath === "/") return normalizedPath;
  return `${basePath.replace(/\/$/, "")}${normalizedPath}`;
}
