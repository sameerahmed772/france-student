import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";

export const Route = createFileRoute("/jobs")({
  head: () => ({
    meta: [
      { title: "Jobs & Apprenticeships | France Student Hub" },
      { name: "description", content: "Working while studying in France, internships, alternance and post-graduation routes." },
      { property: "og:title", content: "Jobs & Apprenticeships | France Student Hub" },
      { property: "og:description", content: "Working while studying in France, internships, alternance and post-graduation routes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <CategoryPage slug="jobs" />;
}
