import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SlidersHorizontal, X, Save, RotateCcw } from "lucide-react";

type MarketplaceLanguage = "en" | "fr";

const FRENCH_REGIONS = [
  "Auvergne-Rhône-Alpes", "Bourgogne-Franche-Comté", "Bretagne",
  "Centre-Val de Loire", "Corse", "Grand Est", "Hauts-de-France",
  "Île-de-France", "Normandie", "Nouvelle-Aquitaine", "Occitanie",
  "Pays de la Loire", "Provence-Alpes-Côte d'Azur",
  "Guadeloupe", "Guyane", "Martinique", "Mayotte", "La Réunion",
] as const;

export type FilterState = {
  regionFilter: string;
  cityFilter: string;
  conditionFilter: string;
  minPrice: string;
  maxPrice: string;
  availability: "all" | "available" | "sold" | "rented";
  sortBy: "recent" | "price_asc" | "price_desc" | "relevant" | "trending";
  cafOnly: boolean;
  visaleOnly: boolean;
  domicileOnly: boolean;
};

const DEFAULT_FILTERS: FilterState = {
  regionFilter: "all",
  cityFilter: "",
  conditionFilter: "all",
  minPrice: "",
  maxPrice: "",
  availability: "available",
  sortBy: "recent",
  cafOnly: false,
  visaleOnly: false,
  domicileOnly: false,
};

const MAX_PRICE = 5000;

export function FilterPanel({
  filters,
  onChange,
  language,
  listingType,
  onSaveSearch,
}: {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  language: MarketplaceLanguage;
  listingType: "all" | "sell" | "housing";
  onSaveSearch?: () => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);

  const activeFilterCount = [
    filters.regionFilter !== "all",
    filters.cityFilter.trim() !== "",
    filters.conditionFilter !== "all",
    filters.minPrice !== "",
    filters.maxPrice !== "",
    filters.availability !== "available",
    filters.cafOnly,
    filters.visaleOnly,
    filters.domicileOnly,
  ].filter(Boolean).length;

  function update(patch: Partial<FilterState>) {
    onChange({ ...filters, ...patch });
  }

  function reset() {
    onChange(DEFAULT_FILTERS);
  }

  const priceValue = [
    filters.minPrice ? Number(filters.minPrice) : 0,
    filters.maxPrice ? Number(filters.maxPrice) : MAX_PRICE,
  ];

  const content = (
    <div className="space-y-5">
      {/* Sort */}
      <div className="space-y-2">
        <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          {language === "fr" ? "Trier par" : "Sort by"}
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {([
            { value: "recent", en: "Newest", fr: "Récent" },
            { value: "trending", en: "Trending", fr: "Tendance" },
            { value: "price_asc", en: "Price ↑", fr: "Prix ↑" },
            { value: "price_desc", en: "Price ↓", fr: "Prix ↓" },
            { value: "relevant", en: "Relevant", fr: "Pertinent" },
          ] as const).map((opt) => (
            <button
              key={opt.value}
              type="button"
              data-active={filters.sortBy === opt.value}
              onClick={() => update({ sortBy: opt.value })}
              className="filter-chip rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs font-medium"
            >
              {opt[language]}
            </button>
          ))}
        </div>
      </div>

      {/* Region */}
      <div className="space-y-2">
        <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          {language === "fr" ? "Région" : "Region"}
        </label>
        <select
          value={filters.regionFilter}
          onChange={(e) => update({ regionFilter: e.target.value })}
          className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
        >
          <option value="all">{language === "fr" ? "Toutes les régions" : "All regions"}</option>
          {FRENCH_REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      {/* City */}
      <div className="space-y-2">
        <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          {language === "fr" ? "Ville" : "City"}
        </label>
        <Input
          value={filters.cityFilter}
          onChange={(e) => update({ cityFilter: e.target.value })}
          placeholder={language === "fr" ? "Filtrer par ville" : "Filter by city"}
          className="h-10 rounded-lg"
        />
      </div>

      {/* Price Range */}
      <div className="space-y-3">
        <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          {language === "fr" ? "Fourchette de prix" : "Price range"}
        </label>
        <Slider
          min={0}
          max={MAX_PRICE}
          step={25}
          value={priceValue}
          onValueChange={(values) => {
            const min = values[0];
            const max = values[1];
            update({
              minPrice: min !== undefined && min > 0 ? String(min) : "",
              maxPrice: max !== undefined && max < MAX_PRICE ? String(max) : "",
            });
          }}
          className="py-2"
        />
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{priceValue[0]} €</span>
          <span className="flex-1 border-t border-dashed border-border" />
          <span>{(priceValue[1] ?? 0) >= MAX_PRICE ? `${MAX_PRICE}+ €` : `${priceValue[1]} €`}</span>
        </div>
      </div>

      {/* Availability */}
      <div className="space-y-2">
        <label className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          {language === "fr" ? "Disponibilité" : "Availability"}
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {([
            { value: "available", en: "Available", fr: "Disponible" },
            { value: "all", en: "Any", fr: "Tout" },
            { value: "sold", en: "Sold", fr: "Vendu" },
            { value: "rented", en: "Rented", fr: "Loué" },
          ] as const).map((opt) => (
            <button
              key={opt.value}
              type="button"
              data-active={filters.availability === opt.value}
              onClick={() => update({ availability: opt.value })}
              className="filter-chip rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs font-medium"
            >
              {opt[language]}
            </button>
          ))}
        </div>
      </div>

      {/* Housing-specific filters */}
      {listingType === "housing" || listingType === "all" ? (
        <div className="space-y-3 rounded-xl border border-border bg-secondary/20 p-3">
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            {language === "fr" ? "Filtres logement" : "Housing filters"}
          </p>
          {([
            { key: "cafOnly" as const, en: "CAF eligible", fr: "CAF éligible" },
            { key: "visaleOnly" as const, en: "Visale accepted", fr: "Visale accepté" },
            { key: "domicileOnly" as const, en: "Domicile provided", fr: "Domiciliation" },
          ]).map((opt) => (
            <label key={opt.key} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <Checkbox
                checked={filters[opt.key]}
                onCheckedChange={(checked) => update({ [opt.key]: checked === true })}
              />
              {opt[language]}
            </label>
          ))}
        </div>
      ) : null}

      {/* Action buttons */}
      <div className="flex gap-2 pt-2">
        <Button variant="outline" size="sm" className="flex-1 gap-1.5" onClick={reset}>
          <RotateCcw className="size-3.5" />
          {language === "fr" ? "Réinitialiser" : "Reset"}
        </Button>
        {onSaveSearch ? (
          <Button variant="outline" size="sm" className="flex-1 gap-1.5" onClick={onSaveSearch}>
            <Save className="size-3.5" />
            {language === "fr" ? "Sauvegarder" : "Save"}
          </Button>
        ) : null}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop: inline panel */}
      <div className="hidden lg:block">
        <div className="sticky top-24 space-y-4 rounded-[1.5rem] border border-border bg-card p-5 shadow-card overflow-hidden">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">
              {language === "fr" ? "Filtres" : "Filters"}
            </h3>
            {activeFilterCount > 0 ? (
              <button
                type="button"
                onClick={reset}
                className="text-xs text-muted-foreground hover:text-destructive"
              >
                <X className="inline-block size-3" /> {language === "fr" ? "Tout effacer" : "Clear all"}
              </button>
            ) : null}
          </div>
          {content}
        </div>
      </div>

      {/* Mobile: sheet drawer */}
      <div className="lg:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <SlidersHorizontal className="size-4" />
              {language === "fr" ? "Filtres" : "Filters"}
              {activeFilterCount > 0 ? (
                <span className="flex size-5 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-brand-foreground">
                  {activeFilterCount}
                </span>
              ) : null}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto rounded-t-[2rem] border-t-0 glass-strong">
            <SheetHeader>
              <SheetTitle>{language === "fr" ? "Filtres" : "Filters"}</SheetTitle>
            </SheetHeader>
            <div className="mt-4 pb-8">{content}</div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
