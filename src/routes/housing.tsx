import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";

export const Route = createFileRoute("/housing")({
  head: () => ({
    meta: [
      { title: "Housing & Domiciliation | France Student Hub" },
      { name: "description", content: "CROUS, Visale, DossierFacile, proof of address and domiciliation for international students in France." },
      { property: "og:title", content: "Housing & Domiciliation | France Student Hub" },
      { property: "og:description", content: "CROUS, Visale, DossierFacile, proof of address and domiciliation for international students in France." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <CategoryPage slug="housing" />;
}
