import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";
import { routeSeo } from "@/lib/seo";

export const Route = createFileRoute("/jobs")({
  head: () => routeSeo("/jobs"),
  component: Page,
});

function Page() {
  return <CategoryPage slug="jobs" />;
}
