import { createFileRoute } from "@tanstack/react-router";

import { CategoryPage } from "@/components/site/CategoryPage";
import { routeSeo } from "@/lib/seo";

export const Route = createFileRoute("/dossier-facile")({
  head: () => routeSeo("/dossier-facile"),
  component: Page,
});

function Page() {
  return <CategoryPage slug="dossier-facile" />;
}
