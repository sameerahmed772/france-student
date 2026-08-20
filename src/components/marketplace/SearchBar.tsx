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
    <div className="relative group w-full">
      <div className="relative flex items-center">
        <div className="absolute left-4 text-muted-foreground transition-colors group-focus-within:text-brand">
          <Search className="size-5" />
        </div>
        <Input
          ref={inputRef}
          type="text"
          value={local}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={
            language === "fr"
              ? "Rechercher par titre, ville, catégorie…"
              : "Search by title, city, category…"
          }
          className="h-14 w-full rounded-2xl border-border/50 bg-card/50 pl-12 pr-32 text-base backdrop-blur-xl transition-all focus:border-brand/50 focus:ring-brand/20 shadow-lift group-hover:bg-card/80"
        />
        <div className="absolute right-4 flex items-center gap-2">
          {local && (
            <button
              onClick={() => handleChange("")}
              className="rounded-full p-1 text-muted-foreground hover:bg-secondary transition-colors"
            >
              <X className="size-4" />
            </button>
          )}
          <div className="hidden sm:flex items-center gap-1 rounded-md border border-border/50 bg-secondary/50 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground select-none pointer-events-none">
            <Command className="size-3" />
            <span>K</span>
          </div>
          {resultCount !== undefined && (
            <div className="rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-bold text-brand tabular-nums">
              {resultCount}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
