import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";

export const Route = createFileRoute("/documents")({
  head: () => ({
    meta: [
      { title: "Documents & Administration | France Student Hub" },
      { name: "description", content: "Translations, apostille, attestations and appointments: the French paperwork logic explained." },
      { property: "og:title", content: "Documents & Administration | France Student Hub" },
      { property: "og:description", content: "Translations, apostille, attestations and appointments: the French paperwork logic explained." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <CategoryPage slug="documents" />;
}
