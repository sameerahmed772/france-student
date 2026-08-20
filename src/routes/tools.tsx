import { createFileRoute } from "@tanstack/react-router";
import {
  Award,
  CalendarClock,
  Calculator,
  FileCheck,
  GraduationCap,
  ListChecks,
  Route as RouteIcon,
  Sparkles,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHero } from "@/components/site/PageHero";
import {
  VerifyNotice,
  Section,
  SectionHeading,
  SourcePolicyBlock,
} from "@/components/site/primitives";
import { BudgetCalculator } from "@/components/tools/BudgetCalculator";
import { RoadmapDialog } from "@/components/tools/RoadmapDialog";
import { ChecklistTool } from "@/components/tools/ChecklistTool";
import { TimelineTool } from "@/components/tools/TimelineTool";
import { DocumentChecker } from "@/components/tools/DocumentChecker";
import { UniversityFinder } from "@/components/tools/UniversityFinder";
import { ScholarshipFinder } from "@/components/tools/ScholarshipFinder";
import { CafCalculator } from "@/components/tools/CafCalculator";
import { ProofOfResourcesCalculator } from "@/components/tools/ProofOfResourcesCalculator";
import { TOOLS } from "@/lib/content";
import { routeSeo } from "@/lib/seo";

export const Route = createFileRoute("/tools")({
  head: () => routeSeo("/tools"),
  component: ToolsPage,
});

const ICONS: Record<string, LucideIcon> = {
  calculator: Calculator,
  route: RouteIcon,
  "list-checks": ListChecks,
  "calendar-clock": CalendarClock,
  "file-check": FileCheck,
  "graduation-cap": GraduationCap,
  award: Award,
};

function ToolsPage() {
  return (
    <>
      <PageHero
        eyebrow="Tools"
        title="Tools & Calculators"
        summary="Practical tools that turn guidance into decisions. Everything runs in your browser and saves locally — no account needed."
        crumbs={[{ label: "Tools & Calculators" }]}
      >
        <VerifyNotice />
      </PageHero>

      <Section>
        <SectionHeading eyebrow="Toolbox" title="All tools" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((t) => {
            const Icon = ICONS[t.icon] ?? Calculator;
            return (
              <Card
                key={t.slug}
                className="card-hover flex h-full flex-col overflow-hidden border-border bg-panel-gradient shadow-card"
              >
                <CardHeader className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <Badge
                      variant="secondary"
                      className={
                        t.status === "Available" ? "bg-success/15 text-success" : "bg-secondary"
                      }
                    >
                      {t.status}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{t.title}</CardTitle>
                </CardHeader>
                <CardContent className="mt-auto space-y-4">
                  <p className="text-sm leading-relaxed text-muted-foreground">{t.description}</p>
                  {t.slug === "roadmap" ? (
                    <RoadmapDialog>
                      <Button className="w-full bg-brand-gradient text-brand-foreground">
                        <Sparkles className="size-4" aria-hidden="true" />
                        Build my roadmap
                      </Button>
                    </RoadmapDialog>
                  ) : (
                    <Button asChild variant="outline" className="w-full">
                      <a href={`#${t.slug}`}>Open tool</a>
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </Section>

      <Section muted id="budget">
        <SectionHeading
          eyebrow="Live tool"
          title="Budget calculator"
          description="Adjust city, housing and lifestyle to see an indicative monthly and annual cost. Saved automatically on this device."
        />
        <div className="mt-10">
          <BudgetCalculator />
        </div>
      </Section>

      <Section id="resources">
        <SectionHeading
          eyebrow="Live tool"
          title="Visa financial proof calculator"
          description="Convert monthly requirements into totals based on your visa duration and type."
        />
        <div className="mt-10">
          <ProofOfResourcesCalculator />
        </div>
      </Section>

      <Section id="caf">
        <SectionHeading
          eyebrow="Live tool"
          title="CAF housing-aid estimator"
          description="A quick estimate of what CAF housing support could look like after you arrive in France."
        />
        <div className="mt-10">
          <CafCalculator />
        </div>
      </Section>

      <Section id="checklist">
        <SectionHeading
          eyebrow="Live tool"
          title="Personalised checklist"
          description="Every task from application to your first month in France, grouped by phase and saved on this device."
        />
        <div className="mt-10">
          <ChecklistTool />
        </div>
      </Section>

      <Section muted id="timeline">
        <SectionHeading
          eyebrow="Live tool"
          title="Application timeline"
          description="Pick your nationality and intake month to see dated milestones for your application route."
        />
        <div className="mt-10">
          <TimelineTool />
        </div>
      </Section>

      <Section id="documents">
        <SectionHeading
          eyebrow="Live tool"
          title="Document checker"
          description="Tick what you already have and see which required documents are still missing from your file."
        />
        <div className="mt-10">
          <DocumentChecker />
        </div>
      </Section>

      <Section muted id="universities">
        <SectionHeading
          eyebrow="Live tool"
          title="University finder"
          description="Filter French institutions by city, level and teaching language, with links to official websites."
        />
        <div className="mt-10">
          <UniversityFinder />
        </div>
      </Section>

      <Section id="scholarships">
        <SectionHeading
          eyebrow="Live tool"
          title="Scholarship finder"
          description="Match funding options to your study level and region of origin."
        />
        <div className="mt-10">
          <ScholarshipFinder />
        </div>
      </Section>

      <Section muted>
        <div className="rounded-3xl border border-border bg-panel-gradient p-8 shadow-card md:p-12">
          <div className="max-w-2xl space-y-4">
            <h2 className="text-3xl font-semibold">Turn everything into one plan</h2>
            <p className="text-base leading-relaxed text-muted-foreground">
              The roadmap builder asks six questions — nationality, degree, city, arrival date,
              accommodation and visa status — then generates a phased action plan you can come back
              to.
            </p>
            <RoadmapDialog>
              <Button size="lg" className="bg-brand-gradient text-brand-foreground">
                <Sparkles className="size-4" aria-hidden="true" />
                Build my roadmap
              </Button>
            </RoadmapDialog>
          </div>
        </div>
        <div className="mt-10">
          <SourcePolicyBlock />
        </div>
      </Section>
    </>
  );
}
