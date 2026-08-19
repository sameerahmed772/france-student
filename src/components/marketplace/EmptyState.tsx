import { Search } from "lucide-react";

type MarketplaceLanguage = "en" | "fr";

export function EmptyState({
  language,
  query,
}: {
  language: MarketplaceLanguage;
  query?: string;
}) {
  return (
    <div className="animate-scale-in col-span-full flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-secondary/20 px-6 py-16 text-center">
      <div className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-brand/10">
        <Search className="size-7 text-brand" strokeWidth={1.5} />
      </div>
      <h3 className="text-lg font-semibold text-foreground">
        {language === "fr" ? "Aucune annonce trouvée" : "No listings found"}
      </h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        {query ? (
          language === "fr"
            ? `Aucun résultat pour « ${query} ». Essayez d'autres termes ou filtres.`
            : `No results for "${query}". Try different keywords or filters.`
        ) : (
          language === "fr"
            ? "Essayez une autre catégorie, région ou supprimez certains filtres."
            : "Try a different category, region, or remove some filters."
        )}
      </p>
    </div>
  );
}
