import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";

export const Route = createFileRoute("/crous-student-life")({
  head: () => ({
    meta: [
      { title: "CROUS & Student Life | France Student Hub" },
      { name: "description", content: "Campus catering, social support, associations and everyday student life in France." },
      { property: "og:title", content: "CROUS & Student Life | France Student Hub" },
      { property: "og:description", content: "Campus catering, social support, associations and everyday student life in France." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <CategoryPage slug="crous-student-life" />;
}
