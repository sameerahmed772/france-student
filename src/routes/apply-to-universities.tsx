import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";
import { routeSeo } from "@/lib/seo";

export const Route = createFileRoute("/apply-to-universities")({
  head: () => routeSeo("/apply-to-universities"),
  component: Page,
});

function Page() {
  return <CategoryPage slug="apply-to-universities" />;
}
