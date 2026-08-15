import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Mail, MessageSquare, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHero } from "@/components/site/PageHero";
import { RoomViewingRequest } from "@/components/site/RoomViewingRequest";
import { Section, SectionHeading, SourcePolicyBlock } from "@/components/site/primitives";
import { ReviewGrid, ReviewsSummary } from "@/components/site/Reviews";
import { CONTACT_EMAIL, GUIDANCE_PLANS } from "@/lib/tools-data";
import { SUPPORT_INBOX_READY } from "@/lib/contact";
import { routeSeo } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/contact")({
  head: () => routeSeo("/contact"),
  component: ContactPage,
});

const TOPICS = [
  "Visa & residence permit",
  "Admissions & Campus France",
  "Housing, Visale & rental file",
  "CAF, DSE & CROUS support",
  "Bank account & RIB",
  "Social security, CSS & mutuelle",
  "Navigo & transport",
  "Money & scholarships",
  "Work & jobs",
  "Arrival plan & address change",
  "Something else",
];

function ContactForm() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]!);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const mailto = SUPPORT_INBOX_READY
    ? `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
        `[France Student Hub] ${topic}`,
      )}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`)}`
    : null;

  async function submit() {
    if (name.trim().length < 2) {
      toast.error("Enter your name");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      toast.error("Enter a valid email");
      return;
    }
    if (message.trim().length < 15) {
      toast.error("Please describe your situation (at least 15 characters)");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("contact_requests").insert({
      user_id: user?.id ?? null,
      full_name: name.trim().slice(0, 100),
      email: email.trim().slice(0, 255),
      topic,
      message: message.trim().slice(0, 4000),
    });
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Request received — we'll reply by email.");
    if (mailto) {
      window.location.href = mailto;
    } else {
      toast.info(
        "The support mailbox is still being provisioned, so we kept your request in the site inbox.",
      );
    }
  }

  return (
    <Card className="border-border bg-card shadow-card">
      <CardHeader>
        <CardTitle className="text-lg">Send us a message</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="c-name">Your name</Label>
            <Input
              id="c-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Amina D."
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="c-email">Your email</Label>
            <Input
              id="c-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="c-topic">Topic</Label>
          <Select value={topic} onValueChange={setTopic}>
            <SelectTrigger id="c-topic">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TOPICS.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="c-msg">How can we help?</Label>
          <Textarea
            id="c-msg"
            rows={6}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your situation: nationality, level of study, city, and what you're stuck on."
          />
        </div>
        <Button
          size="lg"
          className="w-full bg-brand-gradient text-brand-foreground"
          onClick={submit}
          disabled={saving}
        >
          <Mail className="size-4" aria-hidden="true" />
          {saving ? "Sending…" : "Send request"}
        </Button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Your request is saved to our inbox and the public support address is{" "}
          <span className="font-medium text-foreground">{CONTACT_EMAIL}</span>.{" "}
          {SUPPORT_INBOX_READY ? (
            <>
              Your email app opens with a copy pre-filled. We usually reply within a few working
              days.
            </>
          ) : (
            <>
              The mailbox is still being set up, so please use the form and we will reply from the
              site inbox meanwhile.
            </>
          )}
        </p>
      </CardContent>
    </Card>
  );
}

function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Contact us & get guidance"
        summary="Every kind of guidance here is free. Ask a question, have your documents checked, or get your full application file reviewed by someone who has been through the French system."
        crumbs={[{ label: "Contact & guidance" }]}
      />

      <Section>
        <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <ContactForm />
          <div className="space-y-5">
            <Card className="border-border bg-panel-gradient shadow-card">
              <CardHeader>
                <CardTitle className="text-lg">Direct email</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <span className="block break-all text-lg font-semibold text-brand">
                  {CONTACT_EMAIL}
                </span>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Prefer to write yourself? If the mailbox is live, email us with your nationality,
                  study level and target city. Otherwise, use the form on this page and we’ll answer
                  from the site inbox.
                </p>
              </CardContent>
            </Card>
            <Card className="border-border bg-card shadow-card">
              <CardHeader>
                <CardTitle className="text-lg">Try the assistant first</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  The Hub assistant (bottom-right of every page) answers instantly from the guides
                  published here. If it can't answer, it hands you over to us by email.
                </p>
                <p className="flex items-center gap-2 text-sm font-medium">
                  <MessageSquare className="size-4 text-brand" aria-hidden="true" />
                  Open the chat bubble to ask a question
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </Section>

      <Section muted id="guidance">
        <SectionHeading
          eyebrow="Free help"
          title="Contact an advisor"
          description="Tell us what you need and an advisor replies by email. Charges may apply for some services."
        />
        <div className="mt-10">
          <RoomViewingRequest />
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {GUIDANCE_PLANS.map((p) => (
            <Card
              key={p.id}
              className={cn(
                "flex h-full flex-col border-border bg-card shadow-card",
                p.featured && "border-brand/40 shadow-lift",
              )}
            >
              <CardHeader className="space-y-3">
                {p.featured ? (
                  <Badge variant="secondary" className="w-fit bg-brand-soft text-brand">
                    <Star className="size-3" aria-hidden="true" />
                    Most chosen
                  </Badge>
                ) : null}
                <CardTitle className="text-lg">{p.name}</CardTitle>
                <p className="text-sm leading-relaxed text-muted-foreground">{p.tagline}</p>
              </CardHeader>
              <CardContent className="mt-auto space-y-4">
                <ul className="space-y-2">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  asChild
                  className={cn(
                    "w-full",
                    p.featured ? "bg-brand-gradient text-brand-foreground" : "",
                  )}
                  variant={p.featured ? "default" : "outline"}
                >
                  <a
                    href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`[France Student Hub] ${p.name}`)}`}
                  >
                    <Mail className="size-4" aria-hidden="true" />
                    {p.cta}
                  </a>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="mt-6 text-xs text-muted-foreground">
          Guidance is informational support, not legal or immigration representation. Official
          procedures are always decided by the French authorities.
        </p>
      </Section>

      <Section id="reviews">
        <SectionHeading
          eyebrow="Reviews"
          title="What students say"
          description="Ratings collected from students we've helped."
        />
        <div className="mt-10 space-y-8">
          <ReviewsSummary />
          <ReviewGrid />
        </div>
      </Section>

      <Section muted>
        <SourcePolicyBlock />
      </Section>
    </>
  );
}
