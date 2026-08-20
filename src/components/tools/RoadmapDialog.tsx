import { useEffect, useMemo, useState, type ReactNode } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, RotateCcw, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { COUNTRIES, CITIES } from "@/lib/content";
import { cn } from "@/lib/utils";

export type RoadmapAnswers = {
  nationality: string;
  degree: string;
  city: string;
  arrival: string;
  accommodation: string;
  visa: string;
};

const STORAGE_KEY = "fsh.roadmap.v1";

const EMPTY: RoadmapAnswers = {
  nationality: "",
  degree: "",
  city: "",
  arrival: "",
  accommodation: "",
  visa: "",
};

const DEGREES = [
  "Licence (Bachelor)",
  "Master",
  "PhD / Doctorate",
  "Exchange semester",
  "Language year",
];
const ACCOMMODATION = [
  "Not started",
  "Applied to CROUS",
  "Searching privately",
  "Housing confirmed",
];
const VISA_STATUS = [
  "Not applied yet",
  "Application in progress",
  "Visa obtained",
  "Already in France",
];

export function loadRoadmap(): RoadmapAnswers | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as RoadmapAnswers) : null;
  } catch {
    return null;
  }
}

export function buildPlan(a: RoadmapAnswers) {
  const beforeArrival = a.visa !== "Already in France";
  const plan: { phase: string; when: string; tasks: string[] }[] = [];

  if (beforeArrival) {
    plan.push({
      phase: "Admission & application file",
      when: "Now",
      tasks: [
        `Confirm the application route for applicants from ${a.nationality || "your country"}`,
        `Shortlist ${a.degree || "your"} programmes in ${a.city || "your target city"}`,
        "Collect transcripts, diplomas and translations",
        "Prepare a clear study-project statement",
      ],
    });
    plan.push({
      phase: "Visa preparation",
      when:
        a.visa === "Not applied yet"
          ? "Start immediately"
          : a.visa === "Application in progress"
            ? "In progress — track deadlines"
            : "Completed",
      tasks:
        a.visa === "Visa obtained"
          ? [
              "Save a digital copy of your visa",
              "Plan validation within the required period after arrival",
            ]
          : [
              "Complete the pre-consular procedure",
              "Prepare financial proof and accommodation evidence",
              "Book the consular appointment as early as possible",
            ],
    });
  }

  plan.push({
    phase: "Housing",
    when:
      a.accommodation === "Housing confirmed" ? "Confirmed — finalise paperwork" : "High priority",
    tasks:
      a.accommodation === "Housing confirmed"
        ? [
            "Sign the lease and keep a copy",
            "Take home insurance before moving in",
            "Prepare the état des lieux checklist",
          ]
        : [
            "Apply to CROUS if the window is open",
            "Create a free guarantor file (Visale) and a DossierFacile dossier",
            "Book short-term accommodation as a safety net",
            "Never pay before a visit and a signed lease",
          ],
  });

  plan.push({
    phase: "Arrival week",
    when: a.arrival ? `Around ${a.arrival}` : "Arrival",
    tasks: [
      "Get a French SIM card and transport pass",
      "Complete university enrolment and get your student card",
      "Locate the nearest CROUS restaurant and campus services",
    ],
  });

  plan.push({
    phase: "First 30 days",
    when: "First month",
    tasks: [
      "Validate your long-stay visa online if applicable",
      "Open a French bank account",
      "Register for student social security",
      "Apply for housing aid once you have a lease",
    ],
  });

  plan.push({
    phase: "Settled & renewal",
    when: "Months 2–12",
    tasks: [
      "Track your budget monthly",
      "Check the working-time rules before taking a job",
      "Note your permit expiry date and the renewal window",
    ],
  });

  return plan;
}

export function RoadmapDialog({
  children,
  open: controlledOpen,
  onOpenChange,
}: {
  children?: ReactNode;
  open?: boolean;
  onOpenChange?: (v: boolean) => void;
}) {
  const [uncontrolled, setUncontrolled] = useState(false);
  const open = controlledOpen ?? uncontrolled;
  const setOpen = onOpenChange ?? setUncontrolled;

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<RoadmapAnswers>(EMPTY);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const saved = loadRoadmap();
    if (saved) {
      setAnswers(saved);
      setDone(true);
    }
  }, []);

  const steps = useMemo(
    () => [
      { key: "nationality", label: "What is your nationality?" },
      { key: "degree", label: "What will you study?" },
      { key: "city", label: "Which city are you targeting?" },
      { key: "arrival", label: "When do you plan to arrive?" },
      { key: "accommodation", label: "Where are you with accommodation?" },
      { key: "visa", label: "Where are you with your visa?" },
    ],
    [],
  );

  const set = (key: keyof RoadmapAnswers, value: string) =>
    setAnswers((p) => ({ ...p, [key]: value }));
  const current = steps[step] ?? steps[0]!;
  const currentValue = answers[current.key as keyof RoadmapAnswers];

  const finish = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
      window.dispatchEvent(new Event("fsh:roadmap-updated"));
    } catch {
      /* storage unavailable */
    }
    setDone(true);
  };

  const restart = () => {
    setAnswers(EMPTY);
    setDone(false);
    setStep(0);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(new Event("fsh:roadmap-updated"));
    } catch {
      /* storage unavailable */
    }
  };

  const plan = buildPlan(answers);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {children ? <DialogTrigger asChild>{children}</DialogTrigger> : null}
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Sparkles className="size-5 text-brand" aria-hidden="true" />
            {done ? "Your France student roadmap" : "Build my roadmap"}
          </DialogTitle>
          <DialogDescription>
            {done
              ? "A personalised sample action plan based on your answers. Saved on this device."
              : "Six quick questions. Your answers stay on this device."}
          </DialogDescription>
        </DialogHeader>

        {!done ? (
          <div className="space-y-6">
            <div className="space-y-2">
              <Progress value={((step + 1) / steps.length) * 100} className="h-2" />
              <p className="text-xs text-muted-foreground">
                Step {step + 1} of {steps.length}
              </p>
            </div>

            <fieldset className="space-y-4" aria-labelledby="roadmap-step-label">
              <legend id="roadmap-step-label" className="text-lg font-semibold">{current.label}</legend>

              {current.key === "nationality" ? (
                <div className="space-y-2">
                  <Label htmlFor="roadmap-nationality">Select your country</Label>
                  <Select value={answers.nationality} onValueChange={(v) => set("nationality", v)}>
                    <SelectTrigger id="roadmap-nationality" aria-label="Nationality">
                      <SelectValue placeholder="Select your country" />
                    </SelectTrigger>
                    <SelectContent>
                      {COUNTRIES.map((c) => (
                        <SelectItem key={c.slug} value={c.name}>
                          {c.flag} {c.name}
                        </SelectItem>
                      ))}
                      <SelectItem value="Other">Other country</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              ) : null}

              {current.key === "degree" ? (
                <RadioGroup
                  value={answers.degree}
                  onValueChange={(v) => set("degree", v)}
                  className="gap-2"
                  aria-label="Academic degree"
                >
                  {DEGREES.map((d, i) => (
                    <div key={d} className="flex items-center">
                      <RadioGroupItem value={d} id={`degree-${i}`} className="peer sr-only" />
                      <Label
                        htmlFor={`degree-${i}`}
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-3 rounded-xl border border-border p-3 text-sm transition-all hover:bg-secondary peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-data-[state=checked]:border-brand peer-data-[state=checked]:bg-brand-soft",
                          answers.degree === d && "border-brand bg-brand-soft",
                        )}
                      >
                        <div className="flex size-4 items-center justify-center rounded-full border border-primary peer-data-[state=checked]:border-brand peer-data-[state=checked]:bg-brand">
                          {answers.degree === d && <div className="size-2 rounded-full bg-white" />}
                        </div>
                        {d}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              ) : null}

              {current.key === "city" ? (
                <div className="space-y-2">
                  <Label htmlFor="roadmap-city">Select a city</Label>
                  <Select value={answers.city} onValueChange={(v) => set("city", v)}>
                    <SelectTrigger id="roadmap-city" aria-label="City">
                      <SelectValue placeholder="Select a city" />
                    </SelectTrigger>
                    <SelectContent>
                      {CITIES.map((c) => (
                        <SelectItem key={c.name} value={c.name}>
                          {c.name}
                        </SelectItem>
                      ))}
                      <SelectItem value="Not decided yet">Not decided yet</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              ) : null}

              {current.key === "arrival" ? (
                <div className="space-y-2">
                  <Label htmlFor="roadmap-arrival">Planned arrival date</Label>
                  <Input
                    id="roadmap-arrival"
                    type="date"
                    value={answers.arrival}
                    onChange={(e) => set("arrival", e.target.value)}
                    required
                  />
                </div>
              ) : null}

              {current.key === "accommodation" ? (
                <RadioGroup
                  value={answers.accommodation}
                  onValueChange={(v) => set("accommodation", v)}
                  className="gap-2"
                  aria-label="Accommodation status"
                >
                  {ACCOMMODATION.map((d, i) => (
                    <div key={d} className="flex items-center">
                      <RadioGroupItem value={d} id={`housing-${i}`} className="peer sr-only" />
                      <Label
                        htmlFor={`housing-${i}`}
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-3 rounded-xl border border-border p-3 text-sm transition-all hover:bg-secondary peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-data-[state=checked]:border-brand peer-data-[state=checked]:bg-brand-soft",
                          answers.accommodation === d && "border-brand bg-brand-soft",
                        )}
                      >
                        <div className="flex size-4 items-center justify-center rounded-full border border-primary peer-data-[state=checked]:border-brand peer-data-[state=checked]:bg-brand">
                          {answers.accommodation === d && <div className="size-2 rounded-full bg-white" />}
                        </div>
                        {d}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              ) : null}

              {current.key === "visa" ? (
                <RadioGroup
                  value={answers.visa}
                  onValueChange={(v) => set("visa", v)}
                  className="gap-2"
                  aria-label="Visa status"
                >
                  {VISA_STATUS.map((d, i) => (
                    <div key={d} className="flex items-center">
                      <RadioGroupItem value={d} id={`visa-${i}`} className="peer sr-only" />
                      <Label
                        htmlFor={`visa-${i}`}
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-3 rounded-xl border border-border p-3 text-sm transition-all hover:bg-secondary peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-data-[state=checked]:border-brand peer-data-[state=checked]:bg-brand-soft",
                          answers.visa === d && "border-brand bg-brand-soft",
                        )}
                      >
                        <div className="flex size-4 items-center justify-center rounded-full border border-primary peer-data-[state=checked]:border-brand peer-data-[state=checked]:bg-brand">
                          {answers.visa === d && <div className="size-2 rounded-full bg-white" />}
                        </div>
                        {d}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              ) : null}
            </fieldset>

            <div className="flex items-center justify-between gap-3">
              <Button
                variant="ghost"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0}
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                Back
              </Button>
              {step < steps.length - 1 ? (
                <Button onClick={() => setStep((s) => s + 1)} disabled={!currentValue}>
                  Continue
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Button>
              ) : (
                <Button onClick={finish} disabled={!currentValue}>
                  Show my plan
                  <Sparkles className="size-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {Object.entries(answers)
                .filter(([, val]) => val)
                .map(([key, val]) => (
                  <Badge key={key} variant="secondary" className="bg-brand-soft text-brand">
                    {val}
                  </Badge>
                ))}
            </div>

            <ol className="space-y-4">
              {plan.map((block, i) => (
                <li
                  key={block.phase}
                  className="rounded-2xl border border-border bg-card p-5 shadow-card"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="flex items-center gap-3 text-base font-semibold">
                      <span className="flex size-7 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-brand-foreground">
                        {i + 1}
                      </span>
                      {block.phase}
                    </h3>
                    <span className="text-xs font-medium text-muted-foreground">{block.when}</span>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {block.tasks.map((t) => (
                      <li key={t} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <CheckCircle2
                          className="mt-0.5 size-4 shrink-0 text-success"
                          aria-hidden="true"
                        />
                        {t}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>

            <p className="text-xs text-muted-foreground">
              Sample plan generated from your answers for design purposes. Confirm every step with
              the official source.
            </p>

            <Button variant="outline" onClick={restart} className="w-full">
              <RotateCcw className="size-4" aria-hidden="true" />
              Start again
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
