import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";
import { routeSeo } from "@/lib/seo";

export const Route = createFileRoute("/french-language")({
  head: () => routeSeo("/french-language"),
  component: Page,
});

function Page() {
  return <CategoryPage slug="french-language" />;
}
