import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TIMELINE_TEMPLATE } from "@/lib/tools-data";
import { COUNTRIES } from "@/lib/content";
import { COUNTRY_PROFILES } from "@/lib/country-guides";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function offsetLabel(startIso: string, code: string) {
  if (!startIso) return code;
  const match = /T-(\d+)/.exec(code);
  const date = new Date(`${startIso}-01T00:00:00Z`);
  if (!match || Number.isNaN(date.getTime())) return code;
  date.setUTCMonth(date.getUTCMonth() - Number(match[1]));
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

export function TimelineTool() {
  const [country, setCountry] = useState("india");
  const [start, setStart] = useState("");

  const route = COUNTRY_PROFILES[country]?.route ?? "eef";
  const steps = (TIMELINE_TEMPLATE as any)[route] || TIMELINE_TEMPLATE.eef;
  const countryName = useMemo(
    () => COUNTRIES.find((c) => c.slug === country)?.name ?? "",
    [country],
  );

  return (
    <div className="space-y-8">
      <Card className="border-border bg-card shadow-card">
        <CardContent className="grid gap-5 pt-6 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="tl-country">Your nationality</Label>
            <Select value={country} onValueChange={setCountry}>
              <SelectTrigger id="tl-country">
                <SelectValue placeholder="Select a country" />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {COUNTRIES.map((c) => (
                  <SelectItem key={c.slug} value={c.slug}>
                    {c.flag} {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="tl-start">Target intake (month)</Label>
            <Input
              id="tl-start"
              type="month"
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">
        {countryName} follows the{" "}
        <strong className="text-foreground">
          {route === "eef"
            ? "Études en France"
            : route === "direct"
              ? "direct application"
              : "EU / EEA / Swiss"}
        </strong>{" "}
        route — {steps.length} milestones
        {start ? " dated from your intake month" : " counted back from your intake"}.
      </p>

      <ol className="relative space-y-4 border-l border-border pl-6">
        {steps.map((s: any) => (
          <li key={s.month + s.title} className="relative">
            <span
              className="absolute -left-[1.9rem] top-4 size-3 rounded-full border-2 border-background bg-brand"
              aria-hidden="true"
            />
            <Card className="border-border bg-card shadow-card">
              <CardContent className="flex flex-col gap-2 pt-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="bg-brand-soft text-brand">
                    {offsetLabel(start, s.month)}
                  </Badge>
                  <Badge variant="outline">{s.track}</Badge>
                </div>
                <h3 className="text-base font-semibold">{s.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{s.detail}</p>
              </CardContent>
            </Card>
          </li>
        ))}
      </ol>
    </div>
  );
}
