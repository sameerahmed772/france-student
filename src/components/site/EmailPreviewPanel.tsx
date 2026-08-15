import { useState } from "react";
import { CheckCircle2, Loader2, Mail, Send, XCircle } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { OWNER_EMAIL } from "@/lib/account-status.functions";
import { canUseEmailTest } from "@/lib/auth-safety";
import { sendEmailTest } from "@/lib/email-test.functions";
import {
  cooldownRemaining,
  logAuthActivity,
  recordEmailSent,
  startCooldown,
} from "@/lib/auth-activity";

/** Sender + subject reference: what the mailbox shows today vs. once a domain is connected. */
const SENDERS = {
  now: {
    label: "Today (default sender)",
    from: "no-reply@ automated mail service",
    name: "Shown as the mail service name, not France Student Hub",
  },
  branded: {
    label: "After your sender domain is connected",
    from: "no-reply@your-domain.com",
    name: "France Student Hub",
  },
} as const;

type TestKind = "code" | "reset";

function TestResult({ result }: { result: { ok: boolean; message: string } }) {
  return (
    <p
      className={`mt-3 flex items-start gap-2 rounded-md p-3 text-sm ${
        result.ok ? "bg-secondary" : "bg-destructive/10 text-destructive"
      }`}
    >
      {result.ok ? (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
      ) : (
        <XCircle className="mt-0.5 size-4 shrink-0" />
      )}
      <span>{result.message}</span>
    </p>
  );
}

function SendTestEmail() {
  const { user } = useAuth();
  const [busy, setBusy] = useState<TestKind | null>(null);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const isOwner = canUseEmailTest(user?.email);

  async function sendTest(kind: TestKind) {
    if (!isOwner) {
      toast.error("Only the verified site owner can send email tests.");
      return;
    }
    const address = OWNER_EMAIL;
    const key = `${kind}:${address}`;
    const wait = cooldownRemaining(key);
    if (wait > 0) {
      toast.error(`Please wait ${wait}s before sending another test to this address.`);
      return;
    }

    setBusy(kind);
    const { error } = await sendEmailTest({
      data: { kind: kind === "code" ? "verification" : "recovery" },
    })
      .then(() => ({ error: null as { message: string } | null }))
      .catch((caught: unknown) => ({
        error: caught instanceof Error ? caught : new Error("Email test failed"),
      }));
    setBusy(null);

    const label = kind === "code" ? "verification" : "password reset";
    if (error) {
      recordEmailSent(kind, address, false, error.message);
      setResult({
        ok: false,
        message: /already confirmed|not found/i.test(error.message)
          ? `The mail service refused the ${label} test: ${error.message}. A verification test only works for an account that exists and is still unverified; a reset test only works for an account that exists.`
          : `The ${label} test was not accepted: ${error.message}`,
      });
      return;
    }

    startCooldown(key);
    recordEmailSent(kind, address, true);
    void logAuthActivity(
      kind === "code" ? "verification_code_sent" : "password_reset_requested",
      address,
      "Test email sent from login help",
    );
    setResult({
      ok: true,
      message: `The ${label} email was accepted for delivery to ${address}. It normally lands within a minute — check spam and promotions if it does not.`,
    });
  }

  return (
    <div className="rounded-md border border-border p-4">
      <p className="text-sm font-medium">Send a test email to your own inbox</p>
      <p className="mt-1 text-sm text-muted-foreground">
        This diagnostic is restricted to the verified site owner. It cannot be used to create an
        account or send test messages to another person.
      </p>
      {isOwner ? (
        <>
          <p className="mt-3 rounded-md bg-secondary px-3 py-2 text-sm">
            Test recipient: <span className="font-medium">verified owner account</span>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={busy !== null}
              onClick={() => void sendTest("code")}
            >
              {busy === "code" ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
              Test verification email
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={busy !== null}
              onClick={() => void sendTest("reset")}
            >
              {busy === "reset" ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
              Test password reset email
            </Button>
          </div>
        </>
      ) : (
        <p className="mt-3 rounded-md bg-secondary px-3 py-2 text-sm text-muted-foreground">
          Sign in with the verified site-owner account to access email diagnostics.
        </p>
      )}
      {result ? <TestResult result={result} /> : null}
    </div>
  );
}

/** Shows sender, subject lines and where the 6-digit code sits, before and after domain connection. */
export function EmailPreviewPanel({ className }: { className?: string }) {
  return (
    <Card className={`border-border bg-card shadow-card ${className ?? ""}`}>
      <CardHeader className="flex-row items-start gap-3 space-y-0">
        <Mail className="mt-0.5 size-5 text-muted-foreground" />
        <div>
          <CardTitle className="text-base">What our emails look like</CardTitle>
          <CardDescription className="mt-1 text-sm">
            Messages are sent today by the default no-reply mail service, so they are plain and
            carry no France Student Hub branding. Once a sender domain is connected, the same two
            emails arrive branded with a 6-digit code.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {(["now", "branded"] as const).map((phase) => {
            const sender = SENDERS[phase];
            const branded = phase === "branded";
            return (
              <div
                key={phase}
                className={`rounded-md border p-4 text-sm ${
                  branded ? "border-primary/40 bg-secondary/40" : "border-border bg-muted/40"
                }`}
              >
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  {sender.label}
                </p>
                <dl className="mt-3 space-y-2 text-muted-foreground">
                  <div>
                    <dt className="text-foreground">Sender name</dt>
                    <dd>{sender.name}</dd>
                  </div>
                  <div>
                    <dt className="text-foreground">From address</dt>
                    <dd className="font-mono text-xs">{sender.from}</dd>
                  </div>
                  <div>
                    <dt className="text-foreground">Subject lines</dt>
                    <dd>
                      &ldquo;
                      {branded
                        ? "Your France Student Hub verification code"
                        : "Confirm your signup"}
                      &rdquo; and &ldquo;
                      {branded ? "Reset your France Student Hub password" : "Reset your password"}
                      &rdquo;
                    </dd>
                  </div>
                  <div>
                    <dt className="text-foreground">Code placement</dt>
                    <dd>
                      {branded
                        ? "A large 6-digit code sits directly under the heading, with the confirmation link kept below it as a fallback."
                        : "No numeric code — the default template only carries a confirmation link."}
                    </dd>
                  </div>
                </dl>
              </div>
            );
          })}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-md border border-border p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Verification email (today)
            </p>
            <p className="mt-2 text-sm font-medium">Confirm your signup</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Click the confirmation link and you are signed in automatically.
            </p>
            <p className="mt-3 rounded bg-secondary px-3 py-2 text-center text-sm font-medium">
              Confirm your mail &rarr;
            </p>
          </div>
          <div className="rounded-md border border-primary/40 p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Verification email (branded)
            </p>
            <p className="mt-2 text-sm font-medium">Your France Student Hub verification code</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Type the code on the verification page. It expires after about an hour.
            </p>
            <p className="mt-3 rounded bg-secondary px-3 py-3 text-center font-mono text-2xl font-semibold tracking-[0.3em]">
              128 493
            </p>
          </div>
        </div>

        <SendTestEmail />

        <p className="text-xs text-muted-foreground">
          Illustration only &mdash; the code shown is not a real code. Never share a verification
          code with anyone, and ignore any message asking you to forward one.
        </p>
      </CardContent>
    </Card>
  );
}
