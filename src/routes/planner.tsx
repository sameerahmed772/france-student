import { createFileRoute } from "@tanstack/react-router";

import { StudentCommandCenter } from "@/components/tools/StudentCommandCenter";
import { PageHero } from "@/components/site/PageHero";
import { Section, SourcePolicyBlock } from "@/components/site/primitives";
import { routeSeo } from "@/lib/seo";

export const Route = createFileRoute("/planner")({
  head: () => routeSeo("/planner"),
  component: PlannerPage,
});

function PlannerPage() {
  return (
    <>
      <PageHero
        eyebrow="Your plan, in one place"
        title="Student Command Center"
        summary="Turn a long move into a clear next step. Track your applications, preparation progress and high-priority tasks without losing the bigger picture."
        crumbs={[{ label: "Student Command Center" }]}
      />
      <Section>
        <StudentCommandCenter />
      </Section>
      <Section muted>
        <SourcePolicyBlock />
      </Section>
    </>
  );
}
