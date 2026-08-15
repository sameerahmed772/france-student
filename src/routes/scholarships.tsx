import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";
import { routeSeo } from "@/lib/seo";

export const Route = createFileRoute("/scholarships")({
  head: () => routeSeo("/scholarships"),
  component: Page,
});

function Page() {
  return <CategoryPage slug="scholarships" />;
}
