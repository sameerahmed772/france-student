import { useCallback, useEffect, useRef, useState } from "react";
import { Search, X, Command } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useListingShortcuts } from "@/hooks/useListingShortcuts";

type MarketplaceLanguage = "en" | "fr";

export function SearchBar({
  value,
  onChange,
  language,
  resultCount,
}: {
  value: string;
  onChange: (value: string) => void;
  language: MarketplaceLanguage;
  resultCount?: number;
}) {
  const [local, setLocal] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null as any);

  useListingShortcuts(() => inputRef.current?.focus());

  useEffect(() => {
    setLocal(value);
  }, [value]);

  const debouncedOnChange = useCallback(
    (next: string) => {
      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => onChange(next), 250);
    },
    [onChange],
  );

  useEffect(() => () => clearTimeout(debounceRef.current), []);

  function handleChange(next: string) {
    setLocal(next);
    debouncedOnChange(next);
  }

  return (
    <div className="relative">
      <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={local}
        onChange={(e) => handleChange(e.target.value)}
        placeholder={
          language === "fr"
            ? "Rechercher par titre, ville, catégorie…"
            : "Search by title, city, category…"
        }
        className="h-12 rounded-xl border-border bg-card pl-10 pr-20 text-sm shadow-card transition-shadow focus:shadow-lift"
      />
      {local ? (
        <button
          type="button"
          onClick={() => handleChange("")}
          className="absolute right-14 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          aria-label="Clear search"
        >
          <X className="size-3.5" />
        </button>
      ) : null}
      {resultCount !== undefined ? (
        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
          {resultCount}
        </span>
      ) : null}
    </div>
  );
}
