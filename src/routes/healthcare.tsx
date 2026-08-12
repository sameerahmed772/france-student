import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";

export const Route = createFileRoute("/healthcare")({
  head: () => ({
    meta: [
      { title: "Healthcare & Social Security | France Student Hub" },
      { name: "description", content: "Register for French social security, get a Carte Vitale and understand reimbursements." },
      { property: "og:title", content: "Healthcare & Social Security | France Student Hub" },
      { property: "og:description", content: "Register for French social security, get a Carte Vitale and understand reimbursements." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <CategoryPage slug="healthcare" />;
}
