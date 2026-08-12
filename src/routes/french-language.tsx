import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";

export const Route = createFileRoute("/french-language")({
  head: () => ({
    meta: [
      { title: "French Language | France Student Hub" },
      { name: "description", content: "DELF, DALF, TCF, free courses and a realistic plan to reach a usable level of French." },
      { property: "og:title", content: "French Language | France Student Hub" },
      { property: "og:description", content: "DELF, DALF, TCF, free courses and a realistic plan to reach a usable level of French." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <CategoryPage slug="french-language" />;
}
