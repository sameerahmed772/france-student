import { createFileRoute } from "@tanstack/react-router";

const BASE_URL = "https://francestudentguide.com";

interface SitemapEntry {
  path: string;
  priority?: string;
}

const entries: SitemapEntry[] = [
  { path: "/", priority: "1.0" },
  { path: "/study-in-france", priority: "0.9" },
  { path: "/country-guides", priority: "0.9" },
  { path: "/visa-immigration", priority: "0.9" },
  { path: "/housing", priority: "0.8" },
  { path: "/money", priority: "0.8" },
  { path: "/scholarships", priority: "0.8" },
  { path: "/jobs", priority: "0.8" },
  { path: "/healthcare", priority: "0.8" },
  { path: "/documents", priority: "0.8" },
  { path: "/french-language", priority: "0.8" },
  { path: "/crous-student-life", priority: "0.7" },
  { path: "/city-guides", priority: "0.8" },
  { path: "/news", priority: "0.7" },
  { path: "/tools", priority: "0.8" },
  { path: "/help", priority: "0.6" },
  { path: "/contact", priority: "0.5" },
  { path: "/legal", priority: "0.3" },
  { path: "/privacy", priority: "0.3" },
  { path: "/terms", priority: "0.3" },
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const urls = entries
          .map(
            ({ path, priority }) => `  <url>
    <loc>${BASE_URL}${path}</loc>
    <priority>${priority}</priority>
  </url>`,
          )
          .join("\n");

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

        return new Response(xml, {
          status: 200,
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
