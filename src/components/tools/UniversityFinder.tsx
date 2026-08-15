import { useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/site/primitives";
import { UNIVERSITIES, type StudyLevel } from "@/lib/tools-data";

const LEVELS: (StudyLevel | "Any")[] = ["Any", "Licence", "Master", "PhD", "Exchange", "Language"];
const REGIONS = [
  "Any",
  "Île-de-France",
  "Auvergne-Rhône-Alpes",
  "Occitanie",
  "Hauts-de-France",
  "Nouvelle-Aquitaine",
  "Grand Est",
  "Pays de la Loire",
  "Bretagne",
  "Provence-Alpes-Côte d'Azur",
  "Normandie",
  "Centre-Val de Loire",
  "Bourgogne-Franche-Comté",
  "Corse",
  "Overseas",
] as const;
const TYPES = [
  "Any",
  "Public university",
  "Grande école",
  "Business school",
  "Art & design school",
] as const;

export function UniversityFinder() {
  const [q, setQ] = useState("");
  const [city, setCity] = useState("Any");
  const [region, setRegion] = useState<(typeof REGIONS)[number]>("Any");
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("Any");
  const [type, setType] = useState<(typeof TYPES)[number]>("Any");

  const cities = useMemo(
    () => ["Any", ...Array.from(new Set(UNIVERSITIES.map((u) => u.city))).sort()],
    [],
  );
  const cityRegion: Record<string, (typeof REGIONS)[number]> = {
    Paris: "Île-de-France",
    Lyon: "Auvergne-Rhône-Alpes",
    Toulouse: "Occitanie",
    Lille: "Hauts-de-France",
    Bordeaux: "Nouvelle-Aquitaine",
    Montpellier: "Occitanie",
    Strasbourg: "Grand Est",
    Nantes: "Pays de la Loire",
    Rennes: "Bretagne",
    Grenoble: "Auvergne-Rhône-Alpes",
    Nice: "Provence-Alpes-Côte d'Azur",
    Marseille: "Provence-Alpes-Côte d'Azur",
    Nancy: "Grand Est",
    Évry: "Île-de-France",
    Caen: "Normandie",
    Tours: "Centre-Val de Loire",
    Poitiers: "Nouvelle-Aquitaine",
    Chambéry: "Auvergne-Rhône-Alpes",
    "Clermont-Ferrand": "Auvergne-Rhône-Alpes",
    Reims: "Grand Est",
    Besançon: "Bourgogne-Franche-Comté",
    Brest: "Bretagne",
    Pau: "Nouvelle-Aquitaine",
    Dunkerque: "Hauts-de-France",
    "Saint-Denis": "Overseas",
    "Fort-de-France": "Overseas",
    Cayenne: "Overseas",
    Corte: "Corse",
  };

  const results = useMemo(
    () =>
      UNIVERSITIES.filter(
        (u) =>
          (city === "Any" || u.city === city) &&
          (region === "Any" || cityRegion[u.city] === region) &&
          (level === "Any" || u.levels.includes(level as StudyLevel)) &&
          (type === "Any" || u.type === type) &&
          (u.name + u.focus).toLowerCase().includes(q.trim().toLowerCase()),
      ),
    [q, city, region, level, type],
  );

  return (
    <div className="space-y-8">
      <Card className="border-border bg-card shadow-card">
        <CardContent className="grid gap-5 pt-6 md:grid-cols-5">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="uni-q">Search</Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="uni-q"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Name or field of study"
                className="pl-10"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="uni-region">Region</Label>
            <Select value={region} onValueChange={(v) => setRegion(v as (typeof REGIONS)[number])}>
              <SelectTrigger id="uni-region">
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
          <div className="space-y-2">
            <Label htmlFor="uni-city">City</Label>
            <Select value={city} onValueChange={setCity}>
              <SelectTrigger id="uni-city">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {cities.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="uni-level">Level</Label>
            <Select value={level} onValueChange={(v) => setLevel(v as (typeof LEVELS)[number])}>
              <SelectTrigger id="uni-level">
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
          <div className="space-y-2 md:col-span-1">
            <Label htmlFor="uni-type">Type</Label>
            <Select value={type} onValueChange={(v) => setType(v as (typeof TYPES)[number])}>
              <SelectTrigger id="uni-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {results.length === 0 ? (
        <EmptyState
          title="No institution matches those filters"
          description="Widen the level, type or city filter to see more options."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQ("");
                setCity("Any");
                setRegion("Any");
                setLevel("Any");
                setType("Any");
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">{results.length} institutions</p>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {results.map((u) => (
              <Card
                key={u.id}
                className="card-hover flex h-full flex-col border-border bg-card shadow-card"
              >
                <CardHeader className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary" className="bg-secondary">
                      {u.city}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{u.type}</span>
                  </div>
                  <CardTitle className="text-base">{u.name}</CardTitle>
                </CardHeader>
                <CardContent className="mt-auto space-y-3">
                  <p className="text-sm leading-relaxed text-muted-foreground">{u.focus}</p>
                  <ul className="space-y-1 text-xs text-muted-foreground">
                    <li>• {u.levels.join(", ")}</li>
                    <li>• {cityRegion[u.city] ?? "Other region"}</li>
                    <li>• {u.tuition}</li>
                  </ul>
                  <Button asChild variant="outline" className="w-full">
                    <a href={u.site} target="_blank" rel="noopener noreferrer">
                      Official website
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
