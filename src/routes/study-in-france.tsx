import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";

export const Route = createFileRoute("/study-in-france")({
  head: () => ({
    meta: [
      { title: "Study in France | France Student Hub" },
      { name: "description", content: "Choose the right French institution and programme, understand tuition and build an application file that holds up." },
      { property: "og:title", content: "Study in France | France Student Hub" },
      { property: "og:description", content: "Choose the right French institution and programme, understand tuition and build an application file that holds up." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <CategoryPage slug="study-in-france" />;
}
