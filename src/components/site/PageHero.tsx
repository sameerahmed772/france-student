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
          <Link to="/" className="transition-colors hover:text-foreground">
            Home
          </Link>
        </li>
        {items.map((item) => (
          <li key={item.label} className="flex items-center gap-1">
            <ChevronRight className="size-3.5" aria-hidden="true" />
            {item.to ? (
              <Link to={item.to} className="transition-colors hover:text-foreground">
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
    <header className="relative overflow-hidden border-b border-border/50">
      {/* Multi-layer gradient */}
      <div className="absolute inset-0 bg-hero-gradient" aria-hidden="true" />
      <div className="absolute inset-0 bg-mesh-gradient opacity-40" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0 surface-grid opacity-20"
        aria-hidden="true"
      />

      {/* Floating decorative elements */}
      <div
        className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-brand/8 blur-3xl animate-parallax"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-[60%] top-[10%] size-2 rounded-full bg-brand/30 blur-[1px] animate-float"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-[15%] top-[60%] size-1.5 rounded-full bg-warning/30 blur-[1px] animate-float [animation-delay:-3s]"
        aria-hidden="true"
      />

      <div className="container-page relative py-12 md:py-20">
        <div className="flex items-center justify-between gap-4">
          <Breadcrumbs items={crumbs} />
          <span className="hidden items-center gap-1.5 text-xs font-medium text-muted-foreground sm:inline-flex">
            <Sparkles className="size-3.5 text-brand" aria-hidden="true" /> France Student Hub
          </span>
        </div>
        <div className="mt-8 max-w-3xl space-y-5 animate-enter">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="text-balance text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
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
