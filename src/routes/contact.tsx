import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Mail, MessageSquare, Star, ShieldCheck, AlertCircle, Paperclip, X, FileIcon, Loader2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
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
import { CONTACT_TEMPLATES, getMailtoLink } from "@/lib/email-templates";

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
  const [consentPrivacy, setConsentPrivacy] = useState(false);
  const [consentMarketing, setConsentMarketing] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [attachments, setAttachments] = useState<{ name: string; url: string; size: number; type: string }[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const mailto = SUPPORT_INBOX_READY
    ? getMailtoLink(CONTACT_EMAIL, CONTACT_TEMPLATES.GENERAL_GUIDANCE, {
        topic,
        name,
        email,
        message,
        nationality: "Not specified",
        level: "Not specified",
        city: "Not specified",
      })
    : null;

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const newAttachments = [...attachments];
      for (const file of Array.from(files)) {
        if (file.size > 10 * 1024 * 1024) {
          toast.error(`${file.name} is too large (max 10MB)`);
          continue;
        }

        const fileExt = file.name.split(".").pop();
        const fileName = `${Math.random().toString(36).slice(2)}_${Date.now()}.${fileExt}`;
        const filePath = `support/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("support-attachments")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from("support-attachments")
          .getPublicUrl(filePath);

        newAttachments.push({
          name: file.name,
          url: filePath, // Storing internal path for security, publicUrl for display if needed
          size: file.size,
          type: file.type,
        });
      }
      setAttachments(newAttachments);
      toast.success("Files uploaded successfully");
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload files");
    } finally {
      setUploading(false);
    }
  }

  function removeAttachment(index: number) {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  }

  async function submit() {
    const newErrors: Record<string, string> = {};
    
    if (honeypot) return; // Silent discard for bots

    if (name.trim().length < 2) {
      newErrors["name"] = "Please enter your full name (min. 2 characters)";
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      newErrors["email"] = "Please enter a valid email address";
    }
    if (message.trim().length < 15) {
      newErrors["message"] = "Please provide more details (at least 15 characters)";
    }
    if (!consentPrivacy) {
      newErrors["consent"] = "You must accept the privacy policy to continue";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      toast.error("Please correct the errors in the form");
      return;
    }

    setSaving(true);
    const { error } = await (supabase.from("contact_requests") as any).insert({
      user_id: user?.id ?? null,
      full_name: name.trim().slice(0, 100),
      email: email.trim().slice(0, 255),
      topic,
      message: message.trim().slice(0, 4000),
      consent_privacy: consentPrivacy,
      consent_marketing: consentMarketing,
      bot_score: 1.0, // Frontend validation passed
      attachments: attachments,
    });
    
    setSaving(false);
    if (error) {
      toast.error("We couldn't send your message. Please try again later.");
      console.error("Submission error:", error);
      return;
    }

    toast.success("Request received — we'll reply by email.");
    setName("");
    setEmail("");
    setMessage("");
    setConsentPrivacy(false);
    setAttachments([]);
    setErrors({});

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
        <div className="hidden" aria-hidden="true">
          <Input 
            value={honeypot} 
            onChange={(e) => setHoneypot(e.target.value)} 
            tabIndex={-1} 
            autoComplete="off"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="c-name" className={cn(errors["name"] && "text-destructive")}>
              Your name
            </Label>
            <Input
              id="c-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Amina D."
              className={cn(errors["name"] && "border-destructive focus-visible:ring-destructive")}
            />
            {errors["name"] && (
              <p className="flex items-center gap-1 text-[11px] font-medium text-destructive">
                <AlertCircle className="size-3" /> {errors["name"]}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="c-email" className={cn(errors["email"] && "text-destructive")}>
              Your email
            </Label>
            <Input
              id="c-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={cn(errors["email"] && "border-destructive focus-visible:ring-destructive")}
            />
            {errors["email"] && (
              <p className="flex items-center gap-1 text-[11px] font-medium text-destructive">
                <AlertCircle className="size-3" /> {errors["email"]}
              </p>
            )}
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
          <Label htmlFor="c-msg" className={cn(errors["message"] && "text-destructive")}>
            How can we help?
          </Label>
          <Textarea
            id="c-msg"
            rows={6}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your situation: nationality, level of study, city, and what you're stuck on."
            className={cn(errors["message"] && "border-destructive focus-visible:ring-destructive")}
          />
          {errors["message"] && (
            <p className="flex items-center gap-1 text-[11px] font-medium text-destructive">
              <AlertCircle className="size-3" /> {errors["message"]}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label>Attachments (Max 10MB each)</Label>
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              {attachments.map((file, i) => (
                <div key={i} className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-1.5 text-xs">
                  <FileIcon className="size-3 text-muted-foreground" />
                  <span className="max-w-[150px] truncate">{file.name}</span>
                  <button
                    type="button"
                    onClick={() => removeAttachment(i)}
                    className="ml-1 text-muted-foreground hover:text-destructive"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              ))}
            </div>
            
            <div className="relative">
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                disabled={uploading}
                className="absolute inset-0 z-10 cursor-pointer opacity-0"
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              />
              <Button
                type="button"
                variant="outline"
                className="w-full border-dashed"
                disabled={uploading}
              >
                {uploading ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <Paperclip className="mr-2 size-4" />
                )}
                Attach documents (PDF, JPG, DOC)
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex items-start gap-3">
            <Checkbox 
              id="c-privacy" 
              checked={consentPrivacy} 
              onCheckedChange={(checked) => setConsentPrivacy(!!checked)}
              className={cn(errors["consent"] && "border-destructive")}
            />
            <div className="grid gap-1.5 leading-none">
              <Label 
                htmlFor="c-privacy" 
                className={cn("text-sm font-normal text-muted-foreground", errors["consent"] && "text-destructive")}
              >
                I agree to the processing of my data to receive a response to my request.
              </Label>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Checkbox 
              id="c-marketing" 
              checked={consentMarketing} 
              onCheckedChange={(checked) => setConsentMarketing(!!checked)}
            />
            <div className="grid gap-1.5 leading-none">
              <Label htmlFor="c-marketing" className="text-sm font-normal text-muted-foreground">
                (Optional) I would like to receive updates and student tips from France Student Hub.
              </Label>
            </div>
          </div>
        </div>

        <Button
          size="lg"
          className="w-full bg-brand-gradient text-brand-foreground"
          onClick={submit}
          disabled={saving}
        >
          {saving ? (
            "Sending…"
          ) : (
            <>
              <Mail className="size-4" aria-hidden="true" />
              Send request
            </>
          )}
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
