import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { ALL_NAV_LINKS, COUNTRIES, POPULAR_GUIDES, PROBLEMS, TOOLS } from "@/lib/content";

export function SearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const go = (to: string) => {
    onOpenChange(false);
    void navigate({ to });
  };

  const countryItems = useMemo(() => COUNTRIES.slice(0, 16), []);

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Search guides, visas, housing, cities…" />
      <CommandList>
        <CommandEmpty>
          No results. Try “visa”, “CROUS”, “guarantor”, “social security” or a country name.
        </CommandEmpty>
        <CommandGroup heading="Sections">
          {ALL_NAV_LINKS.map((l) => (
            <CommandItem
              key={l.to}
              value={`${l.label} ${l.description ?? ""}`}
              onSelect={() => go(l.to)}
            >
              {l.label}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Popular guides">
          {POPULAR_GUIDES.map((g) => (
            <CommandItem key={g.title} value={g.title} onSelect={() => go(g.to)}>
              {g.title}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Country guides">
          {countryItems.map((c) => (
            <CommandItem
              key={c.slug}
              value={`${c.name} country guide`}
              onSelect={() => go("/country-guides")}
            >
              {c.flag} {c.name}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Tools">
          {TOOLS.map((t) => (
            <CommandItem key={t.slug} value={t.title} onSelect={() => go("/tools")}>
              {t.title}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="I have a problem">
          {PROBLEMS.map((p) => (
            <CommandItem key={p.slug} value={p.title} onSelect={() => go("/help")}>
              {p.title}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

export function SearchTriggerButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex w-full max-w-xs items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-muted-foreground shadow-card transition-colors hover:border-brand/40 hover:text-foreground"
    >
      <Search className="size-4" aria-hidden="true" />
      <span className="flex-1 text-left">Search the hub</span>
      <kbd className="hidden rounded border border-border px-1.5 py-0.5 text-[10px] font-medium lg:inline">
        ⌘K
      </kbd>
    </button>
  );
}
