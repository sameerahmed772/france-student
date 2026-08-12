import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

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
    <header className="border-b border-border bg-hero-gradient">
      <div className="container-page py-10 md:py-16">
        <Breadcrumbs items={crumbs} />
        <div className="mt-6 max-w-3xl space-y-4">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="text-balance text-4xl font-semibold leading-[1.08] md:text-5xl">{title}</h1>
          <p className="text-pretty text-lg leading-relaxed text-muted-foreground">{summary}</p>
        </div>
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </header>
  );
}
