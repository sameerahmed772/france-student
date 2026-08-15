import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";
import { routeSeo } from "@/lib/seo";

export const Route = createFileRoute("/crous-student-life")({
  head: () => routeSeo("/crous-student-life"),
  component: Page,
});

function Page() {
  return <CategoryPage slug="crous-student-life" />;
}
