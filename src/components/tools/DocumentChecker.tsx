import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { applyFigures, useSiteFigures } from "@/lib/site-settings";
import { DOCUMENT_RULES } from "@/lib/tools-data";

export function DocumentChecker() {
  const [profile, setProfile] = useState<"non-eu" | "eu">("non-eu");
  const [have, setHave] = useState<string[]>([]);
  const { figures } = useSiteFigures();

  const rules = useMemo(
    () => DOCUMENT_RULES.filter((r) => r.appliesTo.includes(profile)),
    [profile],
  );
  const missing = rules.filter((r) => !have.includes(r.id));
  const blocking = missing.filter((r) => r.critical);

  function toggle(id: string) {
    setHave((h) => (h.includes(id) ? h.filter((x) => x !== id) : [...h, id]));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <Card className="border-border bg-card shadow-card">
        <CardHeader className="gap-4">
          <CardTitle className="text-lg">Tick what you already have</CardTitle>
          <RadioGroup
            value={profile}
            onValueChange={(v) => setProfile(v as "non-eu" | "eu")}
            className="flex flex-wrap gap-4"
          >
            <div className="flex items-center gap-2">
              <RadioGroupItem value="non-eu" id="p-noneu" />
              <Label htmlFor="p-noneu">Non-EU student (visa required)</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="eu" id="p-eu" />
              <Label htmlFor="p-eu">EU / EEA / Swiss student</Label>
            </div>
          </RadioGroup>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2.5">
            {rules.map((r) => (
              <li
                key={r.id}
                className="flex items-start gap-3 rounded-xl border border-border/70 p-3"
              >
                <Checkbox
                  id={`doc-${r.id}`}
                  checked={have.includes(r.id)}
                  onCheckedChange={() => toggle(r.id)}
                  className="mt-0.5"
                />
                <div className="space-y-1">
                  <Label htmlFor={`doc-${r.id}`} className="cursor-pointer text-sm font-medium">
                    {applyFigures(r.label, figures)}
                    {r.critical ? (
                      <Badge
                        variant="secondary"
                        className="ml-2 bg-warning/15 text-warning-foreground"
                      >
                        Required
                      </Badge>
                    ) : null}
                  </Label>
                  <p className="text-xs leading-relaxed text-muted-foreground">{r.hint}</p>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card className="h-fit border-border bg-panel-gradient shadow-card lg:sticky lg:top-24">
        <CardHeader>
          <CardTitle className="text-lg">Your file status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-3xl font-semibold">
            {have.length}/{rules.length}
          </p>
          {missing.length === 0 ? (
            <p className="flex items-start gap-2 text-sm text-success">
              <CheckCircle2 className="mt-0.5 size-4" aria-hidden="true" />
              Everything on this list is ticked. Re-check each document's validity date before
              submitting.
            </p>
          ) : (
            <>
              {blocking.length > 0 ? (
                <div className="rounded-xl border border-warning/40 bg-warning/10 p-3">
                  <p className="flex items-start gap-2 text-sm font-medium">
                    <AlertTriangle className="mt-0.5 size-4 text-warning" aria-hidden="true" />
                    {blocking.length} required document{blocking.length > 1 ? "s" : ""} still
                    missing
                  </p>
                </div>
              ) : null}
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                {missing.map((m) => (
                  <li key={m.id}>• {applyFigures(m.label, figures)}</li>
                ))}
              </ul>
            </>
          )}
          <p className="text-xs text-muted-foreground">
            Indicative list for planning. Always confirm the exact requirements with your consulate
            and institution.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
