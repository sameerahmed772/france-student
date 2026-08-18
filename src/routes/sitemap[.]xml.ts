import { createFileRoute } from "@tanstack/react-router";
import { SITEMAP_PATHS, absoluteUrl } from "@/lib/deployment";

interface SitemapEntry {
  path: string;
  priority?: string;
  lastmod: string;
}

const entries: SitemapEntry[] = SITEMAP_PATHS.map((path) => ({
  path,
  lastmod: new Date().toISOString().slice(0, 10),
  priority:
    path === "/"
      ? "1.0"
      : path === "/study-in-france" || path === "/country-guides" || path === "/visa-immigration"
        ? "0.9"
        : path === "/help"
          ? "0.6"
          : path === "/legal" || path === "/privacy" || path === "/terms"
            ? "0.3"
            : path === "/news"
              ? "0.7"
              : path === "/contact"
                ? "0.5"
                : path === "/crous-student-life"
                  ? "0.7"
                  : "0.8",
}));

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const urls = entries
          .map(
            ({ path, priority, lastmod }) => `  <url>
    <loc>${absoluteUrl(path)}</loc>
    <lastmod>${lastmod}</lastmod>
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
            "X-Robots-Tag": "noindex",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
