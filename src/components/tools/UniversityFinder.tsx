import { useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/site/primitives";
import { UNIVERSITIES, type StudyLevel } from "@/lib/tools-data";

const LEVELS: (StudyLevel | "Any")[] = ["Any", "Licence", "Master", "PhD", "Exchange", "Language"];
const LANGS = ["Any", "French", "English", "French & English"] as const;

export function UniversityFinder() {
  const [q, setQ] = useState("");
  const [city, setCity] = useState("Any");
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("Any");
  const [lang, setLang] = useState<(typeof LANGS)[number]>("Any");

  const cities = useMemo(() => ["Any", ...Array.from(new Set(UNIVERSITIES.map((u) => u.city))).sort()], []);

  const results = useMemo(
    () =>
      UNIVERSITIES.filter(
        (u) =>
          (city === "Any" || u.city === city) &&
          (level === "Any" || u.levels.includes(level as StudyLevel)) &&
          (lang === "Any" || u.language === lang) &&
          (u.name + u.focus).toLowerCase().includes(q.trim().toLowerCase()),
      ),
    [q, city, level, lang],
  );

  return (
    <div className="space-y-8">
      <Card className="border-border bg-card shadow-card">
        <CardContent className="grid gap-5 pt-6 md:grid-cols-4">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="uni-q">Search</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input id="uni-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or field of study" className="pl-10" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="uni-city">City</Label>
            <Select value={city} onValueChange={setCity}>
              <SelectTrigger id="uni-city"><SelectValue /></SelectTrigger>
              <SelectContent>
                {cities.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="uni-level">Level</Label>
            <Select value={level} onValueChange={(v) => setLevel(v as (typeof LEVELS)[number])}>
              <SelectTrigger id="uni-level"><SelectValue /></SelectTrigger>
              <SelectContent>
                {LEVELS.map((l) => (
                  <SelectItem key={l} value={l}>{l}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 md:col-span-1">
            <Label htmlFor="uni-lang">Teaching language</Label>
            <Select value={lang} onValueChange={(v) => setLang(v as (typeof LANGS)[number])}>
              <SelectTrigger id="uni-lang"><SelectValue /></SelectTrigger>
              <SelectContent>
                {LANGS.map((l) => (
                  <SelectItem key={l} value={l}>{l}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {results.length === 0 ? (
        <EmptyState
          title="No institution matches those filters"
          description="Widen the level, language or city filter to see more options."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQ("");
                setCity("Any");
                setLevel("Any");
                setLang("Any");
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
              <Card key={u.id} className="card-hover flex h-full flex-col border-border bg-card shadow-card">
                <CardHeader className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary" className="bg-secondary">{u.city}</Badge>
                    <span className="text-xs text-muted-foreground">{u.type}</span>
                  </div>
                  <CardTitle className="text-base">{u.name}</CardTitle>
                </CardHeader>
                <CardContent className="mt-auto space-y-3">
                  <p className="text-sm leading-relaxed text-muted-foreground">{u.focus}</p>
                  <ul className="space-y-1 text-xs text-muted-foreground">
                    <li>• {u.levels.join(", ")}</li>
                    <li>• Taught in {u.language}</li>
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
