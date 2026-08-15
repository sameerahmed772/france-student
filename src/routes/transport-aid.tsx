import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";
import { routeSeo } from "@/lib/seo";

export const Route = createFileRoute("/transport-aid")({
  head: () => routeSeo("/transport-aid"),
  component: Page,
});

function Page() {
  return <CategoryPage slug="transport-aid" />;
}
