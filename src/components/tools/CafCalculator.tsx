import { useMemo, useState } from "react";
import { Coins, Home, Info } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";

type State = {
  rent: number;
  partner: "single" | "couple" | "family";
  zone: "zone1" | "zone2" | "zone3" | "zone4";
  cafEligible: boolean;
  childCount: number;
  benefitType: "none" | "aide" | "alas" | "apl";
};

const DEFAULTS: State = {
  rent: 520,
  partner: "single",
  zone: "zone1",
  cafEligible: true,
  childCount: 0,
  benefitType: "apl",
};

const ZONE_BASE = { zone1: 245, zone2: 220, zone3: 195, zone4: 175 } as const;
const HOUSEHOLD = { single: 1, couple: 1.18, family: 1.32 } as const;

const euro = (value: number) => `€${Math.round(value).toLocaleString("en-GB")}`;

export function CafCalculator() {
  const [state, setState] = useState<State>(DEFAULTS);

  const result = useMemo(() => {
    const base = ZONE_BASE[state.zone] * HOUSEHOLD[state.partner];
    const rentFactor = Math.min(1, state.rent / 900);
    const childBonus = state.childCount * 42;
    const aid =
      state.cafEligible && state.benefitType !== "none"
        ? Math.max(0, base + childBonus - state.rent * 0.23 * rentFactor)
        : 0;
    return {
      estimated: aid,
      monthlyGap: Math.max(0, state.rent - aid),
      note:
        state.cafEligible && state.benefitType !== "none"
          ? "This is a directional estimate. CAF uses income, household size, lease details and property rules."
          : "CAF housing aid usually requires a lease in France, a French bank account and an eligible residence status.",
    };
  }, [state]);

  return (
    <Card className="border-border bg-card shadow-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Coins className="size-5 text-brand" aria-hidden="true" />
          CAF housing-aid calculator
        </CardTitle>
        <CardDescription>
          Get a rough planning estimate before you sign a lease. This is not the official CAF
          simulator.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-8 lg:grid-cols-[1fr_0.9fr]">
        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="caf-rent">Monthly rent</Label>
            <Input
              id="caf-rent"
              type="number"
              min={0}
              value={state.rent}
              onChange={(e) => setState((s) => ({ ...s, rent: Number(e.target.value || 0) }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="caf-zone">Housing zone</Label>
            <Select
              value={state.zone}
              onValueChange={(v) => setState((s) => ({ ...s, zone: v as State["zone"] }))}
            >
              <SelectTrigger id="caf-zone">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="zone1">Paris / zone 1</SelectItem>
                <SelectItem value="zone2">Large city / zone 2</SelectItem>
                <SelectItem value="zone3">Medium city / zone 3</SelectItem>
                <SelectItem value="zone4">Smaller city / zone 4</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="caf-benefit">Benefit type</Label>
            <Select
              value={state.benefitType}
              onValueChange={(v) =>
                setState((s) => ({ ...s, benefitType: v as State["benefitType"] }))
              }
            >
              <SelectTrigger id="caf-benefit">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="apl">APL</SelectItem>
                <SelectItem value="alas">ALS</SelectItem>
                <SelectItem value="aide">Custom aid</SelectItem>
                <SelectItem value="none">Not sure yet</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="caf-household">Household type</Label>
            <Select
              value={state.partner}
              onValueChange={(v) => setState((s) => ({ ...s, partner: v as State["partner"] }))}
            >
              <SelectTrigger id="caf-household">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="single">Single student</SelectItem>
                <SelectItem value="couple">Couple without children</SelectItem>
                <SelectItem value="family">Family / dependent household</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label>Children: {state.childCount}</Label>
            <Slider
              min={0}
              max={3}
              step={1}
              value={[state.childCount]}
              onValueChange={([value]) =>
                setState((s) => ({ ...s, childCount: value ?? s.childCount }))
              }
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/60 px-4 py-3">
            <div>
              <p className="text-sm font-medium">Eligible for CAF</p>
              <p className="text-xs text-muted-foreground">
                Usually needs a French lease and residency status.
              </p>
            </div>
            <Switch
              checked={state.cafEligible}
              onCheckedChange={(checked) => setState((s) => ({ ...s, cafEligible: checked }))}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-panel-gradient p-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Home className="size-4 text-brand" aria-hidden="true" />
            Housing aid estimate
          </div>
          <p className="mt-2 text-4xl font-semibold tracking-tight">{euro(result.estimated)}</p>
          <p className="mt-1 text-sm text-muted-foreground">Estimated monthly CAF support</p>

          <div className="mt-6 space-y-2 rounded-xl border border-border bg-background/60 p-4">
            <p className="text-sm font-medium">What you may still pay</p>
            <p className="text-2xl font-semibold">{euro(result.monthlyGap)}</p>
          </div>

          <p className="mt-5 flex gap-2 text-xs leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
              {result.note} Check the official simulator before making a financial decision.
            </span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
