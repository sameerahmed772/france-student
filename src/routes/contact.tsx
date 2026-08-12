import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Mail, MessageSquare, ShoppingCart, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHero } from "@/components/site/PageHero";
import { Section, SectionHeading, SourcePolicyBlock } from "@/components/site/primitives";
import { ReviewGrid, ReviewsSummary } from "@/components/site/Reviews";
import { CONTACT_EMAIL, GUIDANCE_PLANS } from "@/lib/tools-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/lib/cart";

const DESC =
  "Contact France Student Hub for free guidance, a 1:1 call or a full file review. Email us and get practical help with your French studies.";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact & Get Guidance | France Student Hub" },
      { name: "description", content: DESC },
      { property: "og:title", content: "Contact & Get Guidance | France Student Hub" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

const TOPICS = ["Visa & residence permit", "Housing", "Admissions & Campus France", "Money & scholarships", "Work & jobs", "Something else"];

function ContactForm() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]!);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    `[France Student Hub] ${topic}`,
  )}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`)}`;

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
    window.location.href = mailto;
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
            <Input id="c-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Amina D." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="c-email">Your email</Label>
            <Input id="c-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="c-topic">Topic</Label>
          <Select value={topic} onValueChange={setTopic}>
            <SelectTrigger id="c-topic"><SelectValue /></SelectTrigger>
            <SelectContent>
              {TOPICS.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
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
        <Button size="lg" className="w-full bg-brand-gradient text-brand-foreground" onClick={submit} disabled={saving}>
          <Mail className="size-4" aria-hidden="true" />
          {saving ? "Sending…" : "Send request"}
        </Button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Your request is saved to our inbox and your email app opens with a copy pre-filled for{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="underline">
            {CONTACT_EMAIL}
          </a>
          . We usually reply within a few working days.
        </p>
      </CardContent>
    </Card>
  );
}

function ContactPage() {
  const { add } = useCart();
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Contact us & get guidance"
        summary="Ask a free question, book a 1:1 call, or have your full application file reviewed by someone who has been through the French system."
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
                <a href={`mailto:${CONTACT_EMAIL}`} className="block break-all text-lg font-semibold text-brand underline">
                  {CONTACT_EMAIL}
                </a>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Prefer to write yourself? Email us directly with your nationality, study level and target city — that's
                  enough for us to point you to the right procedure.
                </p>
              </CardContent>
            </Card>
            <Card className="border-border bg-card shadow-card">
              <CardHeader>
                <CardTitle className="text-lg">Try the assistant first</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  The Hub assistant (bottom-right of every page) answers instantly from the guides published here. If it
                  can't answer, it hands you over to us by email.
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
          eyebrow="Paid help"
          title="Get guidance"
          description="Free answers stay free. When you need someone to look at your actual file, these are the options."
        />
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
                <p className="text-3xl font-semibold">{p.price}</p>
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
                {p.priceId && p.priceCents ? (
                  <Button
                    className={cn("w-full", p.featured ? "bg-brand-gradient text-brand-foreground" : "")}
                    variant={p.featured ? "default" : "outline"}
                    onClick={() => {
                      add({ priceId: p.priceId!, name: p.name, priceCents: p.priceCents! });
                      toast.success(`${p.name} added to your cart`);
                    }}
                  >
                    <ShoppingCart className="size-4" aria-hidden="true" />
                    {p.cta}
                  </Button>
                ) : (
                  <Button asChild className="w-full" variant="outline">
                    <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`[France Student Hub] ${p.name}`)}`}>
                      {p.cta}
                    </a>
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="mt-6 text-xs text-muted-foreground">
          Guidance is informational support, not legal or immigration representation. Official procedures are always
          decided by the French authorities.
        </p>
      </Section>

      <Section id="reviews">
        <SectionHeading eyebrow="Reviews" title="What students say" description="Ratings collected from students we've helped." />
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
