import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";

export const Route = createFileRoute("/money")({
  head: () => ({
    meta: [
      { title: "Money & Financial Aid | France Student Hub" },
      { name: "description", content: "Bank accounts, housing aid, realistic student budgets and financial proof in France." },
      { property: "og:title", content: "Money & Financial Aid | France Student Hub" },
      { property: "og:description", content: "Bank accounts, housing aid, realistic student budgets and financial proof in France." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return <CategoryPage slug="money" />;
}
