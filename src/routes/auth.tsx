import { useEffect, useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  Circle,
  KeyRound,
  Loader2,
  LogIn,
  MailCheck,
  ShieldCheck,
  UserPlus,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { absoluteUrl } from "@/lib/deployment";
import { routeSeo } from "@/lib/seo";
import {
  cooldownRemaining,
  lastEmailDelivery,
  logAuthActivity,
  recordEmailSent,
  startCooldown,
  type EmailDelivery,
} from "@/lib/auth-activity";

export const Route = createFileRoute("/auth")({
  head: () => routeSeo("/auth", { noIndex: true }),
  component: AuthPage,
});

const credentials = z.object({
  email: z.string().trim().email({ message: "Enter a valid email address" }).max(255),
  password: z.string().min(8, { message: "Password must be at least 8 characters" }).max(72),
});

const emailOnly = z.string().trim().email({ message: "Enter a valid email address" }).max(255);

function friendlySignInError(message: string) {
  if (/invalid login credentials/i.test(message)) {
    return "No account matches that email and password. If you have never signed up here, create an account first.";
  }
  if (/email not confirmed/i.test(message)) {
    return "This email is not verified yet. Enter the code we sent you, or request a new one from the Create account tab.";
  }
  return message;
}

function relativeTime(ts: number) {
  const seconds = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} min ago`;
  return new Date(ts).toLocaleString();
}

function EmailStatusPanel({
  codeStatus,
  resetStatus,
  codeCooldown,
  resetCooldown,
}: {
  codeStatus: EmailDelivery | null;
  resetStatus: EmailDelivery | null;
  codeCooldown: number;
  resetCooldown: number;
}) {
  if (!codeStatus && !resetStatus) return null;
  const rows = [
    { label: "Verification code", status: codeStatus, cooldown: codeCooldown },
    { label: "Password reset link", status: resetStatus, cooldown: resetCooldown },
  ].filter((r): r is { label: string; status: EmailDelivery; cooldown: number } =>
    Boolean(r.status),
  );

  return (
    <div className="mt-6 rounded-lg border border-border bg-muted/40 p-4">
      <p className="flex items-center gap-2 text-sm font-medium">
        <MailCheck className="size-4" /> Email status for this browser
      </p>
      <ul className="mt-3 space-y-3 text-sm">
        {rows.map((r) => (
          <li key={r.label} className="space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-muted-foreground">
                {r.label} &middot; last sent {relativeTime(r.status.at)}
              </span>
              <span
                className={r.cooldown > 0 ? "text-muted-foreground" : "font-medium text-primary"}
              >
                {r.cooldown > 0 ? `Resend available in ${r.cooldown}s` : "Resend available now"}
              </span>
            </div>
            <p className="flex items-start gap-2 text-xs">
              {r.status.accepted ? (
                <>
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                  <span className="text-muted-foreground">
                    Accepted for delivery by the mail service. Delivery to your inbox can take a
                    minute; check spam if it is missing.
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="mt-0.5 size-3.5 shrink-0 text-destructive" />
                  <span className="text-destructive">
                    Not accepted: {r.status.detail ?? "the mail service refused the request"}
                  </span>
                </>
              )}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted-foreground">
        Have a code already?{" "}
        <Link to="/verify" className="underline underline-offset-4">
          Enter it on the verification page
        </Link>
        . Nothing arriving? See the{" "}
        <Link to="/login-help" className="underline underline-offset-4">
          email troubleshooting checklist
        </Link>
        .
      </p>
    </div>
  );
}

function SignupChecklist({ step }: { step: 1 | 2 | 3 }) {
  const steps = [
    { label: "Verification code sent to your email", done: step >= 1 },
    { label: "Code entered and email verified", done: step >= 2 },
    { label: "Account ready — you can sign in and open /admin", done: step >= 3 },
  ];
  return (
    <ol className="mb-4 space-y-2 rounded-md border border-border p-3">
      {steps.map((s, i) => (
        <li key={s.label} className="flex items-start gap-2 text-sm">
          {s.done ? (
            <CheckCircle2 className="mt-0.5 size-4 text-primary" />
          ) : (
            <Circle className="mt-0.5 size-4 text-muted-foreground" />
          )}
          <span className={s.done ? "font-medium" : "text-muted-foreground"}>
            Step {i + 1}: {s.label}
          </span>
        </li>
      ))}
    </ol>
  );
}

function AuthPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState<"form" | "verify" | "granted" | "reset-sent">("form");
  const [signInHint, setSignInHint] = useState<string | null>(null);
  const [codeCooldown, setCodeCooldown] = useState(0);
  const [resetCooldown, setResetCooldown] = useState(0);
  const [codeStatus, setCodeStatus] = useState<EmailDelivery | null>(null);
  const [resetStatus, setResetStatus] = useState<EmailDelivery | null>(null);

  useEffect(() => {
    const tick = () => {
      const key = email.trim().toLowerCase();
      setCodeCooldown(cooldownRemaining(`code:${key}`));
      setResetCooldown(cooldownRemaining(`reset:${key}`));
      setCodeStatus(lastEmailDelivery("code", key));
      setResetStatus(lastEmailDelivery("reset", key));
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [email]);

  useEffect(() => {
    if (!loading && user && stage === "form") void navigate({ to: "/account" });
  }, [user, loading, navigate, stage]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    const parsed = credentials.safeParse({ email, password });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check your details");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    setBusy(false);
    if (error) {
      const msg = friendlySignInError(error.message);
      setSignInHint(msg);
      toast.error(msg);
      void logAuthActivity("sign_in_failed", email, error.message);
      return;
    }
    setSignInHint(null);
    toast.success("Welcome back");
    void navigate({ to: "/account" });
  }

  async function signUp(e: React.FormEvent) {
    e.preventDefault();
    const parsed = credentials.safeParse({ email, password });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check your details");
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      ...parsed.data,
      options: {
        emailRedirectTo: absoluteUrl("/"),
        data: { full_name: fullName.trim() },
      },
    });
    setBusy(false);
    if (error) {
      toast.error(
        /already registered/i.test(error.message)
          ? "An account already exists for this email — sign in instead, or reset your password."
          : error.message,
      );
      return;
    }
    if (!data.session) {
      startCooldown(`code:${email.trim().toLowerCase()}`);
      recordEmailSent("code", email);
      void logAuthActivity("verification_code_sent", email, "Sent at signup");
      setStage("verify");
      toast.success("We sent a verification code to your email");
      return;
    }
    setStage("granted");
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    const digits = code.replace(/\D/g, "");
    if (digits.length !== 6) {
      toast.error("Enter the 6-digit code from your email");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: digits,
      type: "signup",
    });
    setBusy(false);
    if (error) {
      toast.error(
        /expired|invalid/i.test(error.message)
          ? "That code is invalid or expired — request a new one."
          : error.message,
      );
      return;
    }
    toast.success("Email verified");
    setStage("granted");
  }

  async function resendCode() {
    const parsed = emailOnly.safeParse(email);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Enter a valid email");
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
      toast.error(error.message);
      return;
    }
    startCooldown(key);
    recordEmailSent("code", parsed.data);
    void logAuthActivity("verification_code_sent", parsed.data, "Resent on request");
    toast.success("New code sent");
  }

  async function sendReset() {
    const parsed = emailOnly.safeParse(email);
    if (!parsed.success) {
      toast.error("Enter your email address first, then tap Forgot password");
      return;
    }
    const key = `reset:${parsed.data.toLowerCase()}`;
    const wait = cooldownRemaining(key);
    if (wait > 0) {
      toast.error(`Please wait ${wait}s before requesting another reset link.`);
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
      redirectTo: absoluteUrl("/reset-password"),
    });
    setBusy(false);
    if (error) {
      recordEmailSent("reset", parsed.data, false, error.message);
      toast.error(error.message);
      return;
    }
    startCooldown(key);
    recordEmailSent("reset", parsed.data);
    void logAuthActivity("password_reset_requested", parsed.data);
    setStage("reset-sent");
    toast.success("Password reset email sent");
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Your student account</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Save your roadmap, budget, checklists and guidance requests in one place.
      </p>

      <EmailStatusPanel
        codeStatus={codeStatus}
        resetStatus={resetStatus}
        codeCooldown={codeCooldown}
        resetCooldown={resetCooldown}
      />

      {stage === "reset-sent" ? (
        <Card className="mt-8 border-border bg-card shadow-card">
          <CardHeader>
            <CardTitle className="text-lg">Check your inbox</CardTitle>
            <CardDescription>
              We sent a password reset link to {email}. Open it and you&rsquo;ll land on a page
              where you can choose a new password. The link expires after about an hour.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Button variant="outline" onClick={() => setStage("form")}>
              Back to sign in
            </Button>
            <Button
              variant="ghost"
              onClick={() => void sendReset()}
              disabled={busy || resetCooldown > 0}
            >
              {resetCooldown > 0 ? `Resend in ${resetCooldown}s` : "Resend"}
            </Button>
          </CardContent>
        </Card>
      ) : stage === "verify" ? (
        <Card className="mt-8 border-border bg-card shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MailCheck className="size-5" /> Verify your email
            </CardTitle>
            <CardDescription>
              We emailed {email} a <strong>6-digit verification code</strong>. Enter the newest code
              below to activate your account. The email also includes a confirmation link as a
              fallback.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SignupChecklist step={1} />
            <p className="mb-4 rounded-md bg-muted p-3 text-xs text-muted-foreground">
              For security, use only the newest code. Sending a new code makes any earlier one
              invalid.
            </p>
            <form className="space-y-4" onSubmit={verifyCode}>
              <div className="space-y-2">
                <Label htmlFor="otp">6-digit verification code</Label>
                <Input
                  id="otp"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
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
                Verify and create account
              </Button>
            </form>
            <div className="mt-4 flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void resendCode()}
                disabled={busy || codeCooldown > 0}
              >
                {codeCooldown > 0 ? `New code in ${codeCooldown}s` : "Send a new code"}
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/verify">Open the verification page</Link>
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setStage("form")}>
                Back
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : stage === "granted" ? (
        <Card className="mt-8 border-border bg-card shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <ShieldCheck className="size-5" /> Account ready
            </CardTitle>
            <CardDescription>
              Your account is verified. Admin access is assigned separately by an existing
              administrator when needed.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <SignupChecklist step={3} />
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => void navigate({ to: "/account" })}>
                Go to my account
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="signin" className="mt-8">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signin">Sign in</TabsTrigger>
            <TabsTrigger value="signup">Create account</TabsTrigger>
          </TabsList>

          <TabsContent value="signin">
            <Card className="border-border bg-card shadow-card">
              <CardContent className="pt-6">
                <form className="space-y-4" onSubmit={signIn}>
                  <div className="space-y-2">
                    <Label htmlFor="in-email">Email</Label>
                    <Input
                      id="in-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="in-pass">Password</Label>
                    <Input
                      id="in-pass"
                      type="password"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                  {signInHint ? (
                    <p className="rounded-md bg-muted p-3 text-xs text-muted-foreground">
                      {signInHint}{" "}
                      <Link to="/login-help" className="underline underline-offset-4">
                        Login troubleshooting
                      </Link>
                      .
                    </p>
                  ) : null}
                  <Button
                    type="submit"
                    className="w-full bg-brand-gradient text-brand-foreground"
                    disabled={busy}
                  >
                    {busy ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <LogIn className="size-4" />
                    )}
                    Sign in
                  </Button>
                  <div className="flex items-center justify-between">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => void sendReset()}
                      disabled={busy || resetCooldown > 0}
                    >
                      <KeyRound className="size-4" />{" "}
                      {resetCooldown > 0
                        ? `Forgot password (${resetCooldown}s)`
                        : "Forgot password"}
                    </Button>
                    <Link
                      to="/login-help"
                      className="text-xs text-muted-foreground underline underline-offset-4"
                    >
                      Can&rsquo;t sign in?
                    </Link>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="signup">
            <Card className="border-border bg-card shadow-card">
              <CardContent className="pt-6">
                <form className="space-y-4" onSubmit={signUp}>
                  <div className="space-y-2">
                    <Label htmlFor="up-name">Full name</Label>
                    <Input
                      id="up-name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      maxLength={100}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="up-email">Email</Label>
                    <Input
                      id="up-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="up-pass">Password</Label>
                    <Input
                      id="up-pass"
                      type="password"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">At least 8 characters.</p>
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-brand-gradient text-brand-foreground"
                    disabled={busy}
                  >
                    {busy ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <UserPlus className="size-4" />
                    )}
                    Create account
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      <p className="mt-6 text-xs text-muted-foreground">
        By creating an account you accept that we store the details you submit so we can answer your
        requests. See our{" "}
        <Link to="/legal" className="underline underline-offset-4">
          legal page
        </Link>
        .
      </p>
    </div>
  );
}
