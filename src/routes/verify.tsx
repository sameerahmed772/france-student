import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Clock, Loader2, MailCheck, RefreshCw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { EmailPreviewPanel } from "@/components/site/EmailPreviewPanel";
import {
  cooldownRemaining,
  lastEmailDelivery,
  logAuthActivity,
  recordEmailSent,
  startCooldown,
  type EmailDelivery,
} from "@/lib/auth-activity";

const DESC =
  "Enter the 6-digit verification code we emailed you to activate your France Student Hub account, or request a new code when it expires.";

export const Route = createFileRoute("/verify")({
  head: () => ({
    meta: [
      { title: "Verify your email | France Student Hub" },
      { name: "description", content: DESC },
      { property: "og:title", content: "Verify your email | France Student Hub" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VerifyPage,
});

const emailSchema = z.string().trim().email({ message: "Enter a valid email address" }).max(255);

function relativeTime(ts: number) {
  const seconds = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} min ago`;
  return new Date(ts).toLocaleString();
}

function VerifyPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [delivery, setDelivery] = useState<EmailDelivery | null>(null);

  useEffect(() => {
    const tick = () => {
      const key = email.trim().toLowerCase();
      setCooldown(cooldownRemaining(`code:${key}`));
      setDelivery(lastEmailDelivery("code", key));
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [email]);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    const parsedEmail = emailSchema.safeParse(email);
    if (!parsedEmail.success) {
      toast.error(parsedEmail.error.issues[0]?.message ?? "Enter a valid email address");
      return;
    }
    const digits = code.replace(/\D/g, "");
    if (digits.length !== 6) {
      toast.error("The code is exactly 6 digits — check the email again.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.verifyOtp({
      email: parsedEmail.data,
      token: digits,
      type: "signup",
    });
    setBusy(false);
    if (error) {
      toast.error(
        /expired|invalid/i.test(error.message)
          ? "That code is expired or does not match. Request a new one below — the older code stops working immediately."
          : error.message,
      );
      return;
    }
    toast.success("Email verified — your account is active");
    void navigate({ to: "/account" });
  }

  async function resend() {
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      toast.error("Enter your email address first, then request a new code.");
      return;
    }
    const key = `code:${parsed.data.toLowerCase()}`;
    const wait = cooldownRemaining(key);
    if (wait > 0) {
      toast.error(`Please wait ${wait}s before requesting another code.`);
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.resend({ type: "signup", email: parsed.data });
    setBusy(false);
    if (error) {
      recordEmailSent("code", parsed.data, false, error.message);
      toast.error(
        /already confirmed/i.test(error.message)
          ? "This email is already verified — you can sign in directly."
          : error.message,
      );
      return;
    }
    startCooldown(key);
    recordEmailSent("code", parsed.data, true);
    void logAuthActivity("verification_code_sent", parsed.data, "Resent from /verify");
    setCode("");
    toast.success("A new code is on its way");
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-16">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <MailCheck className="size-4" /> Email verification
      </div>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Enter your verification code</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        We email a 6-digit code when you create an account. Type it below to activate the account
        and sign in.
      </p>

      <Card className="mt-8 border-border bg-card shadow-card">
        <CardHeader>
          <CardTitle className="text-lg">Verify your email</CardTitle>
          <CardDescription>
            Use the newest email you received — older codes stop working as soon as a new one is
            issued.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={verify}>
            <div className="space-y-2">
              <Label htmlFor="verify-email">Email address</Label>
              <Input
                id="verify-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="verify-code">6-digit code</Label>
              <Input
                id="verify-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={7}
                placeholder="123456"
                className="text-center font-mono text-2xl tracking-[0.4em]"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/[^\d]/g, "").slice(0, 6))}
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-brand-gradient text-brand-foreground"
              disabled={busy}
            >
              {busy ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <ShieldCheck className="size-4" />
              )}
              Verify my email
            </Button>
          </form>

          {delivery ? (
            <p className="mt-4 text-xs text-muted-foreground">
              Last code request for this address: {relativeTime(delivery.at)} &middot;{" "}
              {delivery.accepted
                ? "accepted for delivery by the mail service"
                : `not accepted (${delivery.detail ?? "unknown error"})`}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card className="mt-8 border-border bg-card shadow-card">
        <CardHeader className="flex-row items-start gap-3 space-y-0">
          <Clock className="mt-0.5 size-5 text-muted-foreground" />
          <div>
            <CardTitle className="text-base">When your code expires</CardTitle>
            <CardDescription className="mt-1 text-sm">
              A verification code stays valid for about an hour. After that it is refused, and it is
              also refused if a newer code has since been sent.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <ol className="space-y-2">
            <li>1. Type the email address you signed up with in the field above.</li>
            <li>
              2. Press <strong>Send a new code</strong>. Requests are throttled to one per minute
              per address, so the button waits out the countdown before it unlocks.
            </li>
            <li>
              3. Open the newest email only, and enter that code. Every earlier code is dead at this
              point.
            </li>
            <li>
              4. If nothing arrives within a few minutes, work through the{" "}
              <Link to="/login-help" className="underline underline-offset-4">
                email troubleshooting checklist
              </Link>{" "}
              and use the test-email button there.
            </li>
          </ol>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => void resend()} disabled={busy || cooldown > 0}>
              <RefreshCw className="size-4" />
              {cooldown > 0 ? `Send a new code in ${cooldown}s` : "Send a new code"}
            </Button>
            <Button variant="ghost" asChild>
              <Link to="/auth">Back to sign in</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <EmailPreviewPanel className="mt-8" />
    </div>
  );
}
