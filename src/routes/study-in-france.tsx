import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";
import { routeSeo } from "@/lib/seo";

export const Route = createFileRoute("/study-in-france")({
  head: () => routeSeo("/study-in-france"),
  component: Page,
});

function Page() {
  return <CategoryPage slug="study-in-france" />;
}
