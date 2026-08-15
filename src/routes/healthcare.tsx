import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";
import { routeSeo } from "@/lib/seo";

export const Route = createFileRoute("/healthcare")({
  head: () => routeSeo("/healthcare"),
  component: Page,
});

function Page() {
  return <CategoryPage slug="healthcare" />;
}
