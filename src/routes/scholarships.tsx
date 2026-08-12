import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";

export const Route = createFileRoute("/scholarships")({
  head: () => ({
    meta: [
      { title: "Scholarships | France Student Hub" },
      { name: "description", content: "Government, institutional and regional funding routes for international students in France." },
      { property: "og:title", content: "Scholarships | France Student Hub" },
      { property: "og:description", content: "Government, institutional and regional funding routes for international students in France." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <CategoryPage slug="scholarships" />;
}
