import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Info,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { NewsItem, Verification } from "@/lib/content";

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-soft/50 backdrop-blur-sm px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-brand shadow-sm">
      <Sparkles className="size-3" aria-hidden="true" />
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
        <h2 className="text-balance text-3xl font-bold leading-tight md:text-4xl">{title}</h2>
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
    <section
      id={id}
      className={cn(
        "relative py-16 md:py-24",
        muted && "bg-section-gradient",
        className,
      )}
    >
      {/* Subtle section divider for muted sections */}
      {muted && (
        <div
          className="absolute inset-x-0 top-0 h-px"
          style={{
            background:
              "linear-gradient(90deg, transparent 10%, color-mix(in oklab, var(--brand) 15%, var(--border)) 50%, transparent 90%)",
          }}
          aria-hidden="true"
        />
      )}
      <div className="container-page relative">{children}</div>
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
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border border-border/60 bg-accent/30 backdrop-blur-sm px-4 py-3.5 text-sm text-accent-foreground shadow-sm",
        className,
      )}
    >
      <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent/50 mt-0.5">
        <Info className="size-3.5" aria-hidden="true" />
      </div>
      <span className="leading-relaxed">
        {children ??
          "General information only — not official guidance. Rules change, so confirm with the official source before you act."}
      </span>
    </div>
  );
}

export function WarningCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-warning/30 bg-warning/8 p-5">
      {/* Amber glow on left border */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 bg-warning rounded-l-2xl"
        aria-hidden="true"
      />
      <div
        className="absolute left-0 top-[20%] bottom-[20%] w-4 blur-xl bg-warning/25"
        aria-hidden="true"
      />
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
    <Card className="glow-card overflow-hidden rounded-[1.5rem] border-border/60 bg-card shadow-card">
      {/* Gradient top accent */}
      <div className="h-1 bg-brand-gradient" aria-hidden="true" />
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item} className="flex items-start gap-3 text-sm leading-relaxed">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success/15">
                <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />
              </span>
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
    <Card className="glow-card h-full overflow-hidden rounded-[1.5rem] border-border/60 bg-card shadow-card">
      {/* Gradient top accent */}
      <div className="h-0.5 bg-brand-gradient" aria-hidden="true" />
      <CardHeader className="space-y-2">
        {badge ? (
          <Badge variant="secondary" className="w-fit bg-brand-soft text-brand border-brand/15">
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
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border/60 bg-card/50 backdrop-blur-sm px-6 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand shadow-sm">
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
          className="group flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-card px-4 py-3 text-sm font-medium shadow-card transition-all duration-200 hover:shadow-lift hover:border-brand/30 hover:-translate-y-0.5"
        >
          {l.title}
          <ArrowRight className="size-4 shrink-0 text-brand transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}

export function LatestUpdates({ items }: { items: NewsItem[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <Card key={item.id} className="glow-card h-full rounded-[1.5rem] border-border/60 bg-card shadow-card overflow-hidden">
          {/* Gradient top accent */}
          <div className="h-0.5 bg-brand-gradient" aria-hidden="true" />
          <CardHeader className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <time dateTime={item.isoDate} className="font-medium text-foreground">
                {item.date}
              </time>
              <Badge variant="secondary" className="bg-brand-soft text-brand border-brand/15">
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
    <div className="rounded-[1.5rem] border border-border/60 bg-secondary/50 backdrop-blur-sm p-6 text-sm leading-relaxed text-muted-foreground">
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
