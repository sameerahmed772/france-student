import { createFileRoute } from "@tanstack/react-router";

import { StudentCommandCenter } from "@/components/tools/StudentCommandCenter";
import { PageHero } from "@/components/site/PageHero";
import { Section, SourcePolicyBlock } from "@/components/site/primitives";

const DESC =
  "Your interactive France study command center: organise applications, next actions, readiness and arrival priorities in one place.";

export const Route = createFileRoute("/planner")({
  head: () => ({
    meta: [
      { title: "Student Command Center | France Student Hub" },
      { name: "description", content: DESC },
      { property: "og:title", content: "Student Command Center | France Student Hub" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
    ],
  }),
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
