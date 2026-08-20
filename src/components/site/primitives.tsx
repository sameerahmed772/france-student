import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Info,
  ShieldCheck,
} from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { NewsItem, Verification } from "@/lib/content";

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/50 backdrop-blur-sm px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-brand shadow-card">
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  align?: "left" | "center";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 md:flex-row md:items-end md:justify-between",
        align === "center" && "md:flex-col md:items-center md:text-center",
      )}
    >
      <div className={cn("max-w-2xl space-y-3", align === "center" && "mx-auto text-center")}>
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h2 className="text-balance text-3xl font-semibold leading-tight md:text-4xl">{title}</h2>
        {description ? (
          <p className="text-pretty text-base leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function Section({
  children,
  className,
  id,
  muted,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  muted?: boolean;
}) {
  return (
    <section id={id} className={cn("py-16 md:py-24", muted && "bg-secondary/45", className)}>
      <div className="container-page">{children}</div>
    </section>
  );
}

export function VerifiedMeta({
  verification,
  className,
}: {
  verification: Verification;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground",
        className,
      )}
    >
      <span className="inline-flex items-center gap-1.5">
        <ShieldCheck className="size-3.5 text-success" aria-hidden="true" />
        Last verified {verification.lastVerified}
      </span>
      <a
        href={verification.sourceUrl}
        target="_blank"
        rel="noreferrer noopener"
        className="inline-flex items-center gap-1.5 font-medium text-brand underline-offset-4 hover:underline"
      >
        Official source: {verification.sourceLabel}
        <ExternalLink className="size-3" aria-hidden="true" />
      </a>
    </div>
  );
}

export function VerifyNotice({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <p
      className={cn(
        "flex items-start gap-2 rounded-xl border border-border bg-accent/40 px-4 py-3 text-sm text-accent-foreground",
        className,
      )}
    >
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>
        {children ??
          "General information only — not official guidance. Rules change, so confirm with the official source before you act."}
      </span>
    </p>
  );
}

export function WarningCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-warning/40 bg-warning/10 p-5">
      <p className="flex items-center gap-2 font-semibold text-warning-foreground">
        <AlertTriangle className="size-4" aria-hidden="true" />
        {title}
      </p>
      <div className="mt-2 text-sm leading-relaxed text-foreground/80">{children}</div>
    </div>
  );
}

export function ChecklistCard({ title, items }: { title: string; items: string[] }) {
  return (
    <Card className="overflow-hidden rounded-[1.5rem] border-border bg-panel-gradient shadow-card">
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item} className="flex items-start gap-3 text-sm leading-relaxed">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export function TopicCard({
  title,
  description,
  badge,
  verification,
}: {
  title: string;
  description: string;
  badge?: string;
  verification?: Verification;
}) {
  return (
    <Card className="card-hover h-full overflow-hidden rounded-[1.5rem] border-border bg-card shadow-card">
      <CardHeader className="space-y-2">
        {badge ? (
          <Badge variant="secondary" className="w-fit bg-brand-soft text-brand">
            {badge}
          </Badge>
        ) : null}
        <CardTitle className="text-lg leading-snug">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
        {verification ? <VerifiedMeta verification={verification} /> : null}
      </CardContent>
    </Card>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card/60 px-6 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand">
        <Info className="size-5" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="max-w-md text-sm text-muted-foreground">{description}</p>
      {action}
    </div>
  );
}

export function RelatedGuides({ links }: { links: { title: string; to: string }[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {links.map((l) => (
        <Link
          key={l.to + l.title}
          to={l.to}
          className="card-hover flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium shadow-card"
        >
          {l.title}
          <ArrowRight className="size-4 shrink-0 text-brand" aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}

export function LatestUpdates({ items }: { items: NewsItem[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <Card key={item.id} className="card-hover h-full rounded-[1.5rem] border-border bg-card shadow-card overflow-hidden">
          <CardHeader className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <time dateTime={item.isoDate} className="font-medium text-foreground">
                {item.date}
              </time>
              <Badge variant="secondary" className="bg-brand-soft text-brand">
                {item.category}
              </Badge>
              <Badge
                variant="outline"
                className={
                  item.impact === "High"
                    ? "border-destructive/40 text-destructive"
                    : item.impact === "Medium"
                      ? "border-warning/50 text-warning-foreground"
                      : "border-border"
                }
              >
                {item.impact} impact
              </Badge>
            </div>
            <CardTitle className="text-base leading-snug">{item.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>{item.summary}</p>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Affects: {item.affected}
            </p>
            <a
              href={item.sourceUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 font-medium text-brand underline-offset-4 hover:underline"
            >
              Official source: {item.sourceLabel}
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function SourcePolicyBlock() {
  return (
    <div className="rounded-[1.5rem] border border-border bg-secondary/70 p-6 text-sm leading-relaxed text-muted-foreground">
      <h3 className="text-base font-semibold text-foreground">Sources & disclaimer</h3>
      <p className="mt-2">
        France Student Hub publishes general information only. It is not legal advice and does not
        replace an official decision from an administration, consulate or institution. Every page
        shows when it was last checked and links to the official source so you can verify before you
        act.
      </p>
      <p className="mt-2">
        If a rule affects your status, confirm it with the relevant official body or a qualified
        professional before you act on it.
      </p>
    </div>
  );
}
