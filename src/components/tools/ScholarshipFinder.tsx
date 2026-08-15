import { useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/site/primitives";
import { SCHOLARSHIP_DB, type StudyLevel } from "@/lib/tools-data";

const LEVELS: (StudyLevel | "Any")[] = ["Any", "Licence", "Master", "PhD", "Exchange", "Language"];
const REGIONS = ["Any", "Africa", "Asia", "Americas", "Europe"] as const;

export function ScholarshipFinder() {
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("Master");
  const [region, setRegion] = useState<(typeof REGIONS)[number]>("Any");

  const results = useMemo(
    () =>
      SCHOLARSHIP_DB.filter(
        (s) =>
          (level === "Any" || s.levels.includes(level as StudyLevel)) &&
          (region === "Any" || s.regions.includes(region) || s.regions.includes("All regions")),
      ),
    [level, region],
  );

  return (
    <div className="space-y-8">
      <Card className="border-border bg-card shadow-card">
        <CardContent className="grid gap-5 pt-6 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="sch-level">Study level</Label>
            <Select value={level} onValueChange={(v) => setLevel(v as (typeof LEVELS)[number])}>
              <SelectTrigger id="sch-level">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LEVELS.map((l) => (
                  <SelectItem key={l} value={l}>
                    {l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sch-region">Your region</Label>
            <Select value={region} onValueChange={(v) => setRegion(v as (typeof REGIONS)[number])}>
              <SelectTrigger id="sch-region">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REGIONS.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {results.length === 0 ? (
        <EmptyState
          title="No funding matches that profile"
          description="Try 'Any' region — several French government awards are open worldwide."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setLevel("Any");
                setRegion("Any");
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">{results.length} funding options</p>
          <div className="grid gap-5 md:grid-cols-2">
            {results.map((s) => (
              <Card
                key={s.id}
                className="card-hover flex h-full flex-col border-border bg-card shadow-card"
              >
                <CardHeader className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="bg-brand-soft text-brand">
                      {s.amount}
                    </Badge>
                    <Badge variant="outline">{s.levels.join(" · ")}</Badge>
                  </div>
                  <CardTitle className="text-base">{s.name}</CardTitle>
                </CardHeader>
                <CardContent className="mt-auto space-y-3">
                  <p className="text-sm leading-relaxed text-muted-foreground">{s.description}</p>
                  <ul className="space-y-1 text-xs text-muted-foreground">
                    <li>• Provider: {s.provider}</li>
                    <li>• Deadline: {s.deadline}</li>
                  </ul>
                  <Button asChild variant="outline" className="w-full">
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      Official page
                      <ExternalLink className="size-4" aria-hidden="true" />
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
