import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Circle,
  ClipboardList,
  FileCheck,
  GraduationCap,
  Home,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RoadmapDialog, loadRoadmap, type RoadmapAnswers } from "@/components/tools/RoadmapDialog";
import { cn } from "@/lib/utils";

type TaskPriority = "Next up" | "Plan soon" | "Later";
type ApplicationStage =
  "Researching" | "Preparing" | "Submitted" | "Offer received" | "Decision made";

type PlannerTask = {
  id: string;
  title: string;
  detail: string;
  priority: TaskPriority;
  done: boolean;
};

type Application = {
  id: string;
  programme: string;
  city: string;
  stage: ApplicationStage;
  deadline: string;
};

type CommandCenterState = {
  tasks: PlannerTask[];
  applications: Application[];
};

const STORAGE_KEY = "fsh.command-center.v1";
const STAGES: ApplicationStage[] = [
  "Researching",
  "Preparing",
  "Submitted",
  "Offer received",
  "Decision made",
];

function isDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function daysUntil(value: string) {
  if (!isDate(value)) return null;
  const today = new Date();
  const due = new Date(`${value}T00:00:00`);
  today.setHours(0, 0, 0, 0);
  return Math.round((due.getTime() - today.getTime()) / 86_400_000);
}

function deadlineLabel(days: number) {
  if (days < 0) return `${Math.abs(days)} days overdue`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days`;
}

function createStarterState(roadmap: RoadmapAnswers | null): CommandCenterState {
  const city = roadmap?.city ? ` in ${roadmap.city}` : "";
  const degree = roadmap?.degree || "your programme";
  const housingReady = roadmap?.accommodation === "Housing confirmed";
  const visaReady = roadmap?.visa === "Visa obtained" || roadmap?.visa === "Already in France";

  return {
    tasks: [
      {
        id: "shortlist",
        title: `Build a focused ${degree} shortlist${city}`,
        detail: "Compare programme fit, teaching language, costs and official application routes.",
        priority: "Next up",
        done: false,
      },
      {
        id: "documents",
        title: "Create your document vault",
        detail:
          "Keep transcripts, translations, identity documents and proof of funds ready to review.",
        priority: "Next up",
        done: false,
      },
      {
        id: "funding",
        title: "Map your funding plan",
        detail:
          "Estimate your budget, scholarships and the evidence you may need before you apply.",
        priority: "Plan soon",
        done: false,
      },
      {
        id: "housing",
        title: housingReady ? "Finish your housing paperwork" : "Start your housing strategy",
        detail: housingReady
          ? "Keep your lease, insurance and inventory documents together."
          : "Explore CROUS, a guarantor route and a safe short-term back-up option.",
        priority: housingReady ? "Plan soon" : "Next up",
        done: housingReady,
      },
      {
        id: "visa",
        title: visaReady ? "Prepare your arrival checklist" : "Understand your visa route",
        detail: visaReady
          ? "Organise your arrival-week tasks and the required post-arrival steps."
          : "Use your country guide and official sources to map the process before booking anything.",
        priority: visaReady ? "Plan soon" : "Next up",
        done: false,
      },
    ],
    applications: [],
  };
}

function loadState(roadmap: RoadmapAnswers | null): CommandCenterState {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return createStarterState(roadmap);
    const parsed = JSON.parse(saved) as CommandCenterState;
    return Array.isArray(parsed.tasks) && Array.isArray(parsed.applications)
      ? parsed
      : createStarterState(roadmap);
  } catch {
    return createStarterState(roadmap);
  }
}

function priorityClass(priority: TaskPriority) {
  if (priority === "Next up") return "border-brand/25 bg-brand-soft text-brand";
  if (priority === "Plan soon") return "border-warning/30 bg-warning/10 text-warning-foreground";
  return "border-border bg-secondary text-muted-foreground";
}

function stageClass(stage: ApplicationStage) {
  if (stage === "Offer received" || stage === "Decision made") return "bg-success/15 text-success";
  if (stage === "Submitted") return "bg-brand-soft text-brand";
  return "bg-secondary text-muted-foreground";
}

export function StudentCommandCenter() {
  const [roadmap, setRoadmap] = useState<RoadmapAnswers | null>(null);
  const [state, setState] = useState<CommandCenterState>(() => createStarterState(null));
  const [hydrated, setHydrated] = useState(false);
  const hasInitialised = useRef(false);

  useEffect(() => {
    const syncRoadmap = () => {
      const nextRoadmap = loadRoadmap();
      setRoadmap(nextRoadmap);
      if (!hasInitialised.current) {
        setState(loadState(nextRoadmap));
        hasInitialised.current = true;
        setHydrated(true);
      }
    };

    syncRoadmap();
    window.addEventListener("fsh:roadmap-updated", syncRoadmap);
    return () => window.removeEventListener("fsh:roadmap-updated", syncRoadmap);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // The dashboard remains usable for the current session if storage is unavailable.
    }
  }, [hydrated, state]);

  const completedTasks = state.tasks.filter((task) => task.done).length;
  const profileSteps = [
    roadmap?.nationality,
    roadmap?.degree,
    roadmap?.city,
    roadmap?.arrival,
  ].filter(Boolean).length;
  const readiness = Math.round(
    ((state.tasks.length ? completedTasks / state.tasks.length : 0) * 72 +
      (profileSteps / 4) * 28) *
      100,
  );
  const activeTasks = state.tasks.filter((task) => !task.done);
  const submittedCount = state.applications.filter(
    (app) => app.stage === "Submitted" || app.stage === "Offer received",
  ).length;

  const attention = useMemo(() => {
    const items: { title: string; detail: string; type: "visa" | "housing" | "profile" }[] = [];
    if (!roadmap?.nationality || !roadmap?.degree) {
      items.push({
        title: "Personalise your plan",
        detail: "Add your route and study level to make the priority queue more relevant.",
        type: "profile",
      });
    }
    if (roadmap?.visa !== "Visa obtained" && roadmap?.visa !== "Already in France") {
      items.push({
        title: "Visa route needs a plan",
        detail: "Map your official country route before you start an application.",
        type: "visa",
      });
    }
    if (roadmap?.accommodation !== "Housing confirmed") {
      items.push({
        title: "Housing is still open",
        detail: "Keep a verified housing strategy and a safe back-up option in your plan.",
        type: "housing",
      });
    }
    return items.slice(0, 3);
  }, [roadmap]);

  function toggleTask(id: string) {
    setState((current) => ({
      ...current,
      tasks: current.tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)),
    }));
  }

  function addApplication() {
    setState((current) => ({
      ...current,
      applications: [
        ...current.applications,
        {
          id: `application-${Date.now()}`,
          programme: "New programme",
          city: roadmap?.city || "Choose a city",
          stage: "Researching",
          deadline: "",
        },
      ],
    }));
  }

  function updateApplication(id: string, patch: Partial<Application>) {
    setState((current) => ({
      ...current,
      applications: current.applications.map((application) =>
        application.id === id ? { ...application, ...patch } : application,
      ),
    }));
  }

  function removeApplication(id: string) {
    setState((current) => ({
      ...current,
      applications: current.applications.filter((application) => application.id !== id),
    }));
  }

  function resetCenter() {
    setState(createStarterState(roadmap));
  }

  const applicationHealth = state.applications.length
    ? Math.round(
        (state.applications.reduce((score, application) => {
          const complete = [
            application.programme !== "New programme" && Boolean(application.programme),
            application.city !== "Choose a city" && Boolean(application.city),
            isDate(application.deadline),
          ].filter(Boolean).length;
          return score + complete / 3;
        }, 0) /
          state.applications.length) *
          100,
      )
    : 0;
  const deadlineRadar = state.applications
    .map((application) => ({ application, days: daysUntil(application.deadline) }))
    .filter((item): item is { application: Application; days: number } => item.days !== null)
    .filter((item) => item.application.stage !== "Decision made")
    .sort((a, b) => a.days - b.days)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[2.5rem] border border-border bg-panel-gradient shadow-card animate-enter">
        <div className="grid gap-8 p-6 md:p-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-center">
          <div>
            <Badge variant="secondary" className="bg-brand-soft text-brand">
              <Sparkles className="size-3.5" aria-hidden="true" /> Live student plan
            </Badge>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
              {roadmap?.nationality
                ? `${roadmap.nationality} → France`
                : "Build a move you can actually manage"}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
              Your command center turns a big, multi-step move into a clear set of next actions.
              Update it as your plans change.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <RoadmapDialog>
                <Button className="bg-brand-gradient text-brand-foreground">
                  <Sparkles className="size-4" aria-hidden="true" />
                  {roadmap ? "Update my route" : "Personalise my route"}
                </Button>
              </RoadmapDialog>
              <Button asChild variant="outline">
                <Link to="/tools" hash="timeline">
                  <CalendarClock className="size-4" aria-hidden="true" /> See timeline
                </Link>
              </Button>
            </div>
          </div>
          <div className="rounded-2xl border border-border/80 bg-card/80 p-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Move readiness</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Based on your profile and the actions you complete.
                </p>
              </div>
              <p className="text-4xl font-semibold text-brand">{readiness}%</p>
            </div>
            <Progress
              value={readiness}
              className="mt-5 h-3"
              aria-label={`Move readiness ${readiness}%`}
            />
            <p className="mt-3 text-xs text-muted-foreground">
              This is a planning signal, not an eligibility or approval decision.
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[
          {
            label: "Action progress",
            value: `${completedTasks}/${state.tasks.length}`,
            detail: "priority actions complete",
            icon: CheckCircle2,
          },
          {
            label: "Applications",
            value: String(state.applications.length),
            detail: submittedCount
              ? `${submittedCount} submitted or offered`
              : "start your shortlist",
            icon: GraduationCap,
          },
          {
            label: "File health",
            value: state.applications.length ? `${applicationHealth}%` : "--",
            detail: state.applications.length
              ? "programme records complete"
              : "add a programme to track it",
            icon: FileCheck,
          },
          {
            label: "Profile signal",
            value: `${profileSteps}/4`,
            detail: "route details added",
            icon: Target,
          },
          {
            label: "Next focus",
            value: activeTasks.length ? activeTasks[0]!.priority : "Clear",
            detail: activeTasks.length ? activeTasks[0]!.title : "you are caught up",
            icon: ClipboardList,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="card-hover border-border bg-card shadow-card">
              <CardContent className="flex items-start gap-3 pt-5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {item.label}
                  </p>
                  <p className="mt-1 truncate text-xl font-semibold">{item.value}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <Card className="rounded-[2rem] border-border bg-card shadow-card overflow-hidden">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle className="text-xl">Priority queue</CardTitle>
              <CardDescription className="mt-1">
                The work that will move your plan forward most.
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={resetCenter}>
              Reset plan
            </Button>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {state.tasks.map((task) => (
                <li
                  key={task.id}
                  className={cn("flex items-start gap-3 rounded-2xl border border-border/40 p-4 transition-all duration-200 hover:bg-secondary/40 hover:border-brand/20", task.done && "opacity-60")}
                >
                  <Checkbox
                    id={`center-${task.id}`}
                    checked={task.done}
                    onCheckedChange={() => toggleTask(task.id)}
                    className="mt-0.5 size-5"
                  />
                  <label htmlFor={`center-${task.id}`} className="min-w-0 flex-1 cursor-pointer">
                    <span
                      className={cn(
                        "block text-sm font-semibold",
                        task.done && "text-muted-foreground line-through",
                      )}
                    >
                      {task.title}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                      {task.detail}
                    </span>
                  </label>
                  <Badge variant="outline" className={cn("shrink-0", priorityClass(task.priority))}>
                    {task.priority}
                  </Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="rounded-[2rem] border-border bg-card shadow-card overflow-hidden">
          <CardHeader>
            <CardTitle className="text-xl">Attention radar</CardTitle>
            <CardDescription>
              Useful areas to organise — not a prediction of any outcome.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {attention.length ? (
              attention.map((item) => {
                const Icon =
                  item.type === "visa" ? FileCheck : item.type === "housing" ? Home : ClipboardList;
                return (
                  <div key={item.title} className="group rounded-2xl border border-border/40 p-4 transition-all hover:bg-warning/5 hover:border-warning/20">
                    <div className="flex gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-warning/10 text-warning-foreground">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-sm font-semibold">{item.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-2xl border border-success/20 bg-success/10 p-5 text-sm text-foreground">
                <CheckCircle2 className="mb-2 size-5 text-success" aria-hidden="true" />
                Your core route details look complete. Keep your priorities and application records
                current.
              </div>
            )}
            <Button asChild variant="outline" className="w-full">
              <Link to="/country-guides">
                Explore my country route <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden border-border bg-card shadow-card">
        <CardHeader className="border-b border-border bg-secondary/35">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <CalendarClock className="size-5" aria-hidden="true" />
            </span>
            <div>
              <CardTitle className="text-xl">Deadline radar</CardTitle>
              <CardDescription className="mt-1">
                Your nearest programme deadlines, ordered by urgency.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-5">
          {deadlineRadar.length ? (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {deadlineRadar.map(({ application, days }) => (
                <article key={application.id} className="rounded-2xl border border-border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant="outline"
                      className={
                        days <= 14
                          ? "border-warning/40 bg-warning/10 text-warning-foreground"
                          : "border-brand/25 bg-brand-soft text-brand"
                      }
                    >
                      {deadlineLabel(days)}
                    </Badge>
                    {days <= 14 ? (
                      <AlertTriangle
                        className="size-4 text-warning-foreground"
                        aria-hidden="true"
                      />
                    ) : null}
                  </div>
                  <h3 className="mt-3 truncate text-sm font-semibold">{application.programme}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {application.city} · {application.deadline}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-5 text-sm text-muted-foreground">
              Add a real deadline to each programme and your most urgent next dates will appear
              here.
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-border bg-card shadow-card">
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
          <div>
            <CardTitle className="text-xl">Application pipeline</CardTitle>
            <CardDescription className="mt-1">
              Keep a lightweight record of every programme you are considering.
            </CardDescription>
          </div>
          <Button onClick={addApplication} variant="outline">
            <Plus className="size-4" aria-hidden="true" /> Add programme
          </Button>
        </CardHeader>
        <CardContent>
          {state.applications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center">
              <Circle className="mx-auto size-8 text-brand" aria-hidden="true" />
              <h3 className="mt-3 font-semibold">Your shortlist starts here</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                Add each programme as you research it, then move it through preparation, submission
                and decision stages.
              </p>
              <Button
                className="mt-5 bg-brand-gradient text-brand-foreground"
                onClick={addApplication}
              >
                <Plus className="size-4" aria-hidden="true" /> Add my first programme
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {state.applications.map((application) => (
                <div key={application.id} className="rounded-2xl border border-border p-4">
                  <div className="flex items-center justify-between gap-3">
                    <Badge variant="secondary" className={stageClass(application.stage)}>
                      {application.stage}
                    </Badge>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeApplication(application.id)}
                      aria-label={`Remove ${application.programme}`}
                    >
                      <Trash2 className="size-4 text-muted-foreground" aria-hidden="true" />
                    </Button>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <label
                        className="text-xs font-medium text-muted-foreground"
                        htmlFor={`programme-${application.id}`}
                      >
                        Programme
                      </label>
                      <Input
                        id={`programme-${application.id}`}
                        value={application.programme}
                        onChange={(event) =>
                          updateApplication(application.id, { programme: event.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-medium text-muted-foreground"
                        htmlFor={`city-${application.id}`}
                      >
                        City
                      </label>
                      <Input
                        id={`city-${application.id}`}
                        value={application.city}
                        onChange={(event) =>
                          updateApplication(application.id, { city: event.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        className="text-xs font-medium text-muted-foreground"
                        htmlFor={`deadline-${application.id}`}
                      >
                        Application deadline
                      </label>
                      <Input
                        id={`deadline-${application.id}`}
                        type="date"
                        value={isDate(application.deadline) ? application.deadline : ""}
                        onChange={(event) =>
                          updateApplication(application.id, { deadline: event.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="mt-3 space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Stage</label>
                    <Select
                      value={application.stage}
                      onValueChange={(stage) =>
                        updateApplication(application.id, { stage: stage as ApplicationStage })
                      }
                    >
                      <SelectTrigger aria-label={`Stage for ${application.programme}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STAGES.map((stage) => (
                          <SelectItem key={stage} value={stage}>
                            {stage}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            title: "Check your documents",
            description: "See the usual file elements and track what you have.",
            href: "/tools#documents",
            icon: FileCheck,
          },
          {
            title: "Model your budget",
            description: "Estimate your monthly plan by city and housing approach.",
            href: "/tools#budget",
            icon: Target,
          },
          {
            title: "Ask the assistant",
            description: "Get grounded answers from the guides already on this site.",
            href: "/help",
            icon: Sparkles,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.title}
              href={item.href}
              className="group rounded-2xl border border-border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift"
            >
              <Icon className="size-5 text-brand" aria-hidden="true" />
              <h3 className="mt-3 font-semibold">{item.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand">
                Open tool{" "}
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
