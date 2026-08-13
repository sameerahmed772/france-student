import { createFileRoute } from "@tanstack/react-router";

// Public canonical domain — matches the published deployment URL.
// Update if a custom domain is connected.
const BASE_URL = "https://france-student.lovable.app";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

// Public, indexable content routes only. Auth flows (/auth, /reset-password,
// /verify), transactional pages (/checkout, /checkout/return), authenticated
// areas (/account, /admin) and API endpoints are intentionally omitted.
const entries: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/study-in-france", changefreq: "monthly", priority: "0.9" },
  { path: "/country-guides", changefreq: "monthly", priority: "0.9" },
  { path: "/visa-immigration", changefreq: "monthly", priority: "0.9" },
  { path: "/housing", changefreq: "monthly", priority: "0.8" },
  { path: "/money", changefreq: "monthly", priority: "0.8" },
  { path: "/scholarships", changefreq: "monthly", priority: "0.8" },
  { path: "/jobs", changefreq: "monthly", priority: "0.8" },
  { path: "/healthcare", changefreq: "monthly", priority: "0.8" },
  { path: "/documents", changefreq: "monthly", priority: "0.8" },
  { path: "/french-language", changefreq: "monthly", priority: "0.8" },
  { path: "/crous-student-life", changefreq: "monthly", priority: "0.7" },
  { path: "/city-guides", changefreq: "monthly", priority: "0.8" },
  { path: "/news", changefreq: "weekly", priority: "0.7" },
  { path: "/tools", changefreq: "monthly", priority: "0.8" },
  { path: "/help", changefreq: "monthly", priority: "0.6" },
  { path: "/contact", changefreq: "yearly", priority: "0.6" },
  { path: "/login-help", changefreq: "yearly", priority: "0.3" },
  { path: "/legal", changefreq: "yearly", priority: "0.3" },
  { path: "/privacy", changefreq: "yearly", priority: "0.3" },
  { path: "/terms", changefreq: "yearly", priority: "0.3" },
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const urls = entries.map((e) =>
          [
            "  <url>",
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            "  </url>",
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...urls,
          "</urlset>",
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
