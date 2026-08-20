import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Sparkles } from "lucide-react";

import { Eyebrow } from "./primitives";

export type Crumb = { label: string; to?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
        <li>
          <Link to="/" className="hover:text-foreground">
            Home
          </Link>
        </li>
        {items.map((item) => (
          <li key={item.label} className="flex items-center gap-1">
            <ChevronRight className="size-3.5" aria-hidden="true" />
            {item.to ? (
              <Link to={item.to} className="hover:text-foreground">
                {item.label}
              </Link>
            ) : (
              <span className="font-medium text-foreground">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHero({
  eyebrow,
  title,
  summary,
  crumbs,
  children,
}: {
  eyebrow: string;
  title: string;
  summary: string;
  crumbs: Crumb[];
  children?: ReactNode;
}) {
  return (
    <header className="relative overflow-hidden border-b border-border bg-hero-gradient">
      <div
        className="pointer-events-none absolute inset-0 surface-grid opacity-30"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 -top-28 size-80 rounded-full bg-brand/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="container-page relative py-12 md:py-20">
        <div className="flex items-center justify-between gap-4">
          <Breadcrumbs items={crumbs} />
          <span className="hidden items-center gap-1.5 text-xs font-medium text-muted-foreground sm:inline-flex">
            <Sparkles className="size-3.5 text-brand" /> France Student Hub
          </span>
        </div>
        <div className="mt-8 max-w-3xl space-y-5 animate-enter">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
            {title}
          </h1>
          <p className="max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground md:text-xl">
            {summary}
          </p>
        </div>
        {children ? <div className="mt-8 max-w-4xl">{children}</div> : null}
      </div>
    </header>
  );
}
