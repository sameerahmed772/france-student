import { useEffect, useMemo, useState } from "react";
import { Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { figureNumber, useSiteFigures } from "@/lib/site-settings";
import { Share2, FileText, Download } from "lucide-react";
import { toast } from "sonner";

const CITY_FACTOR: Record<string, number> = {
  Paris: 1.45,
  Lyon: 1.1,
  Bordeaux: 1.08,
  Toulouse: 1,
  Lille: 0.98,
  Montpellier: 0.98,
  Nantes: 1.02,
  Strasbourg: 0.97,
  Rennes: 0.95,
  Grenoble: 0.95,
  "Smaller city": 0.88,
};

/** Monthly student transport pass by network, outside Île-de-France (Paris uses editable figures). */
const TRANSPORT_BY_CITY: Record<string, { under26: number; over26: number; network: string }> = {
  Paris: { under26: 33, over26: 90, network: "Île-de-France Mobilités (Imagine R / Navigo Mois)" },
  Lyon: { under26: 35, over26: 71, network: "TCL" },
  Bordeaux: { under26: 22, over26: 50, network: "TBM" },
  Toulouse: { under26: 15, over26: 48, network: "Tisséo" },
  Lille: { under26: 32, over26: 60, network: "ilévia" },
  Montpellier: { under26: 0, over26: 0, network: "TAM (free for residents)" },
  Nantes: { under26: 25, over26: 68, network: "TAN" },
  Strasbourg: { under26: 28, over26: 54, network: "CTS" },
  Rennes: { under26: 25, over26: 53, network: "STAR" },
  Grenoble: { under26: 25, over26: 50, network: "M TAG" },
  "Smaller city": { under26: 22, over26: 40, network: "Local network" },
};

const HOUSING_BASE: Record<string, number> = {
  "CROUS room": 300,
  "Shared flat (colocation)": 420,
  Studio: 560,
  "Private residence": 640,
};

const STORAGE_KEY = "fsh.budget.v1";

type State = {
  city: string;
  housing: string;
  lifestyle: number;
  transport: boolean;
  under26: boolean;
  campusMeals: boolean;
  housingAid: boolean;
};

const DEFAULTS: State = {
  city: "Toulouse",
  housing: "Shared flat (colocation)",
  lifestyle: 2,
  transport: true,
  under26: true,
  campusMeals: true,
  housingAid: true,
};

const euro = (n: number) => `€${Math.round(n).toLocaleString("en-GB")}`;

export function BudgetCalculator() {
  const [state, setState] = useState<State>(DEFAULTS);
  const { figures } = useSiteFigures();

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setState({ ...DEFAULTS, ...(JSON.parse(raw) as State) });
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state]);

  const rows = useMemo(() => {
    const factor = CITY_FACTOR[state.city] ?? 1;
    const rent = (HOUSING_BASE[state.housing] ?? 420) * factor;
    const food = (state.campusMeals ? 190 : 260) * (0.9 + factor * 0.12);
    const pass = TRANSPORT_BY_CITY[state.city] ?? {
      under26: 25,
      over26: 45,
      network: "Local network",
    };
    const isIdf = state.city === "Paris";
    const idfUnder26 = figureNumber(figures, "transport.idf_imagine_r_monthly", 33);
    const idfOver26 = figureNumber(figures, "transport.idf_navigo_monthly", 90);
    const transport = state.transport
      ? isIdf
        ? state.under26
          ? idfUnder26
          : idfOver26
        : state.under26
          ? pass.under26
          : pass.over26
      : 0;
    const phoneInternet = 22;
    const insurance = 18;
    const supplies = 30;
    const leisure = ([45, 80, 130, 200][state.lifestyle] ?? 130) * (0.9 + factor * 0.1);
    const aid = state.housingAid ? -Math.min(180, rent * 0.28) : 0;

    return [
      { label: "Rent", value: rent },
      { label: "Food & groceries", value: food },
      { label: `Transport pass (${pass.network})`, value: transport },
      { label: "Phone & internet", value: phoneInternet },
      { label: "Insurance & health top-up", value: insurance },
      { label: "Study supplies", value: supplies },
      { label: "Leisure & personal", value: leisure },
      { label: "Estimated housing aid", value: aid },
    ];
  }, [state, figures]);

  const total = rows.reduce((sum, r) => sum + r.value, 0);

  return (
    <Card className="rounded-[2rem] overflow-hidden border-border bg-card shadow-card animate-enter">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Wallet className="size-5 text-brand" aria-hidden="true" />
          Monthly budget calculator
        </CardTitle>
        <div className="flex items-center gap-2">
          <CardDescription className="flex-1">
            Front-end estimate based on typical student ranges. Indicative only — your real costs will
            vary.
          </CardDescription>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={() => {
                const text = `Student Budget Estimate for ${state.city}: ${euro(total)}/mo (${euro(total * 12)}/yr). Calculated via France Student Hub.`;
                void navigator.clipboard.writeText(text);
                toast.success("Budget summary copied to clipboard");
              }}
              aria-label="Share budget"
            >
              <Share2 className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={() => window.print()}
              aria-label="Download budget"
            >
              <Download className="size-3.5" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="budget-city">City</Label>
            <Select value={state.city} onValueChange={(v) => setState((s) => ({ ...s, city: v }))}>
              <SelectTrigger id="budget-city">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(CITY_FACTOR).map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget-housing">Housing type</Label>
            <Select
              value={state.housing}
              onValueChange={(v) => setState((s) => ({ ...s, housing: v }))}
            >
              <SelectTrigger id="budget-housing">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(HOUSING_BASE).map((h) => (
                  <SelectItem key={h} value={h}>
                    {h}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label htmlFor="budget-lifestyle">
              Lifestyle:{" "}
              {["Very frugal", "Frugal", "Balanced", "Comfortable"][state.lifestyle] ?? "Balanced"}
            </Label>
            <Slider
              id="budget-lifestyle"
              min={0}
              max={3}
              step={1}
              value={[state.lifestyle]}
              onValueChange={([v]) => setState((s) => ({ ...s, lifestyle: v ?? s.lifestyle }))}
              aria-label="Lifestyle level"
            />
          </div>

          <div className="space-y-3 rounded-[1.5rem] border border-border bg-secondary/60 p-4">
            <ToggleRow
              id="budget-transport"
              label="Monthly transport pass"
              checked={state.transport}
              onChange={(v) => setState((s) => ({ ...s, transport: v }))}
            />
            <ToggleRow
              id="budget-under26"
              label="I am under 26 (student/young rate)"
              checked={state.under26}
              onChange={(v) => setState((s) => ({ ...s, under26: v }))}
            />
            <ToggleRow
              id="budget-meals"
              label="Eat regularly at campus restaurants"
              checked={state.campusMeals}
              onChange={(v) => setState((s) => ({ ...s, campusMeals: v }))}
            />
            <ToggleRow
              id="budget-aid"
              label="Include estimated housing aid"
              checked={state.housingAid}
              onChange={(v) => setState((s) => ({ ...s, housingAid: v }))}
            />
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-border bg-panel-gradient p-6">
          <p className="text-sm font-medium text-muted-foreground">Estimated monthly cost</p>
          <p className="mt-1 text-4xl font-semibold tracking-tight">{euro(total)}</p>
          <p className="mt-1 text-sm text-muted-foreground">≈ {euro(total * 12)} per year</p>

          <Separator className="my-5" />

          <ul className="space-y-2.5">
            {rows
              .filter((r) => r.value !== 0)
              .map((r) => (
                <li key={r.label} className="flex items-center justify-between gap-4 text-sm">
                  <span className="text-muted-foreground">{r.label}</span>
                  <span className="font-medium tabular-nums">
                    {r.value < 0 ? `− ${euro(Math.abs(r.value))}` : euro(r.value)}
                  </span>
                </li>
              ))}
          </ul>

          <p className="mt-5 text-xs text-muted-foreground">
            Saved automatically on this device. Housing aid is an illustrative estimate, not an
            entitlement calculation. Transport uses the current student pass for the selected
            network — always confirm on the operator&rsquo;s own site.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function ToggleRow({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <Label htmlFor={id} className="text-sm font-normal">
        {label}
      </Label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
