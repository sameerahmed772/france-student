import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";
import { routeSeo } from "@/lib/seo";

export const Route = createFileRoute("/arrival-admin")({
  head: () => routeSeo("/arrival-admin"),
  component: Page,
});

function Page() {
  return <CategoryPage slug="arrival-admin" />;
}
