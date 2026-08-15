import { useEffect, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { CHECKLIST_ITEMS } from "@/lib/tools-data";

const STORAGE_KEY = "fsh.checklist.v1";
const PHASES = ["Before you apply", "Before departure", "First week", "First month"] as const;

export function ChecklistTool() {
  const [done, setDone] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setDone(JSON.parse(raw) as string[]);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(done));
    } catch {
      /* ignore */
    }
  }, [done]);

  const pct = useMemo(() => Math.round((done.length / CHECKLIST_ITEMS.length) * 100), [done]);

  function toggle(id: string) {
    setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));
  }

  return (
    <Card className="border-border bg-card shadow-card">
      <CardHeader className="gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-lg">Your personalised checklist</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDone([])}
            disabled={done.length === 0}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Reset
          </Button>
        </div>
        <div className="space-y-2">
          <Progress value={pct} aria-label="Checklist progress" />
          <p className="text-sm text-muted-foreground">
            {done.length} of {CHECKLIST_ITEMS.length} done · {pct}% complete · saved on this device
          </p>
        </div>
      </CardHeader>
      <CardContent className="grid gap-8 md:grid-cols-2">
        {PHASES.map((phase) => (
          <section key={phase} aria-label={phase} className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-brand">{phase}</h3>
            <ul className="space-y-2.5">
              {CHECKLIST_ITEMS.filter((i) => i.phase === phase).map((item) => {
                const checked = done.includes(item.id);
                return (
                  <li
                    key={item.id}
                    className="flex items-start gap-3 rounded-xl border border-border/70 p-3"
                  >
                    <Checkbox
                      id={item.id}
                      checked={checked}
                      onCheckedChange={() => toggle(item.id)}
                      className="mt-0.5"
                    />
                    <label
                      htmlFor={item.id}
                      className={
                        checked
                          ? "cursor-pointer text-sm leading-relaxed text-muted-foreground line-through"
                          : "cursor-pointer text-sm leading-relaxed"
                      }
                    >
                      {item.label}
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </CardContent>
    </Card>
  );
}
