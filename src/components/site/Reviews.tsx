import { Star } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { REVIEWS, REVIEW_STATS } from "@/lib/tools-data";
import { cn } from "@/lib/utils";

function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={cn(
            "flex size-6 items-center justify-center rounded-[4px] transition-colors",
            i <= Math.round(value)
              ? "bg-gold-gradient shadow-sm"
              : "bg-muted",
          )}
        >
          <Star
            className={cn(
              "size-3.5",
              i <= Math.round(value) ? "fill-white text-white" : "fill-card text-card",
            )}
            aria-hidden="true"
          />
        </span>
      ))}
    </span>
  );
}

export function ReviewsSummary() {
  return (
    <Card className="rounded-[1.5rem] overflow-hidden border-border/60 bg-card shadow-card">
      {/* Gradient top accent */}
      <div className="h-1 bg-gold-gradient" aria-hidden="true" />
      <CardContent className="grid gap-8 pt-6 md:grid-cols-[auto_1fr] md:items-center">
        <div className="space-y-2">
          <Stars value={REVIEW_STATS.score} />
          <p className="text-3xl font-bold">{REVIEW_STATS.score} / 5</p>
          <p className="text-sm text-muted-foreground">
            Based on {REVIEW_STATS.total.toLocaleString("en-GB")} student reviews
          </p>
          <p className="text-xs text-muted-foreground">
            Trustpilot-style rating from students we helped
          </p>
        </div>
        <ul className="space-y-2">
          {REVIEW_STATS.distribution.map((d) => (
            <li key={d.stars} className="flex items-center gap-3 text-sm">
              <span className="w-14 shrink-0 text-muted-foreground">{d.stars}-star</span>
              <Progress value={d.pct} className="h-2.5" aria-label={`${d.stars} star reviews`} />
              <span className="w-10 shrink-0 text-right font-medium text-muted-foreground">{d.pct}%</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export function ReviewGrid({ limit }: { limit?: number }) {
  const items = limit ? REVIEWS.slice(0, limit) : REVIEWS;
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {items.map((r) => (
        <Card
          key={r.id}
          className="glow-card flex h-full flex-col rounded-[1.5rem] overflow-hidden border-border/60 bg-card shadow-card"
        >
          <CardContent className="flex h-full flex-col gap-3 pt-6">
            <Stars value={r.rating} />
            <h3 className="text-base font-semibold">{r.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">"{r.body}"</p>
            <div className="mt-auto flex items-center gap-3 pt-3 border-t border-border/40">
              <span
                className="flex size-10 items-center justify-center rounded-full bg-brand-soft text-lg"
                aria-hidden="true"
              >
                {r.flag}
              </span>
              <span className="text-sm">
                <span className="block font-medium">{r.name}</span>
                <span className="block text-xs text-muted-foreground">
                  {r.country} · {r.date}
                </span>
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
