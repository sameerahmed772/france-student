import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  HelpCircle,
  KeyRound,
  Loader2,
  Mail,
  MailQuestion,
  Search,
  ShieldCheck,
  UserPlus,
  XCircle,
} from "lucide-react";

import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { checkAccountStatus, OWNER_EMAIL, type AccountStatus } from "@/lib/account-status.functions";

const DESC =
  "Fix sign-in problems: invalid login errors, accounts that were never created, unverified emails and missing admin access.";

export const Route = createFileRoute("/login-help")({
  head: () => ({
    meta: [
      { title: "Login troubleshooting | France Student Hub" },
      { name: "description", content: DESC },
      { property: "og:title", content: "Login troubleshooting | France Student Hub" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginHelpPage,
});

const CASES = [
  {
    icon: UserPlus,
    title: '"Invalid login credentials" on your first try',
    body:
      "This almost always means the account does not exist yet. Signing in never creates an account. Open the sign-in page, switch to the Create account tab, and register with the same email first.",
  },
  {
    icon: ShieldCheck,
    title: "Email not verified yet",
    body:
      "After you create an account we email a 6-digit verification code. Enter it on the verification screen to activate the account. Until it is verified, sign-in will be refused. You can request a new code from the same screen.",
  },
  {
    icon: KeyRound,
    title: "You forgot or mistyped your password",
    body:
      "Use the \"Forgot password\" link on the sign-in tab. We email a reset link that opens the reset page where you choose a new password. The link works once and expires after about an hour.",
  },
  {
    icon: ShieldCheck,
    title: '"Admins only" when you open /admin',
    body:
      "Your account exists but has no admin role. Admin access is granted automatically only to the owner email registered for this site (yafemedo@gmail.com). Sign out, then sign in with that exact address — aliases and other inboxes will not work.",
  },
  {
    icon: CheckCircle2,
    title: "Signed in but the header still shows Sign in",
    body:
      "Refresh the page once. If it persists, sign out fully and sign back in — a stale browser session can keep an expired token.",
  },
];

const EMAIL_CHECKS = [
  "Check the spam, junk and promotions folders — verification and reset messages come from the default sender, so filters catch them more often than normal mail.",
  "Search your whole mailbox for \u201cverification code\u201d or \u201creset\u201d rather than scrolling the inbox; Gmail and Outlook often file them under a category tab.",
  "Confirm the address you typed has no typo (gmial, .con, a missing dot) — a mistyped address means the email left but went nowhere you can read.",
  "Wait about a minute before requesting another message. Resend buttons are throttled for 60 seconds, and duplicate requests can invalidate the earlier code.",
  "Use only the newest email. Older codes and reset links stop working as soon as a new one is issued; reset links also expire after roughly an hour and work only once.",
  "Open the reset link in the same browser you requested it from; some mail apps preview links in an in-app browser that drops the session.",
  "Check the address is not blocking unknown senders — school and company mailboxes often quarantine automated mail. A personal address usually gets through.",
  "If nothing arrives after two attempts and ten minutes, contact us and we will verify the account manually.",
];


function StatusRow({ ok, label, detail }: { ok: boolean; label: string; detail: string }) {
  return (
    <li className="flex items-start gap-3">
      {ok ? (
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
      ) : (
        <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
      )}
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-sm text-muted-foreground">{detail}</p>
      </div>
    </li>
  );
}

function AccountChecker() {
  const check = useServerFn(checkAccountStatus);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<AccountStatus | null>(null);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      toast.error("Enter a valid email address");
      return;
    }
    setBusy(true);
    try {
      const status = await check({ data: { email: email.trim() } });
      setResult(status);
    } catch {
      toast.error("Could not run the check. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="mt-8 border-border bg-card shadow-card">
      <CardHeader className="flex-row items-start gap-3 space-y-0">
        <Search className="mt-0.5 size-5 text-muted-foreground" />
        <div>
          <CardTitle className="text-base">Check my account status</CardTitle>
          <CardDescription className="mt-1 text-sm">
            Tells you whether the account exists, whether the email is verified and whether it has admin access, plus
            the exact next step.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <form className="flex flex-col gap-2 sm:flex-row" onSubmit={run}>
          <div className="flex-1">
            <Label htmlFor="check-email" className="sr-only">
              Email address
            </Label>
            <Input
              id="check-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={busy}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />} Run check
          </Button>
        </form>

        {result && !result.disclosed ? (
          <div className="rounded-md border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
            For privacy we only report detailed account status for the site owner address. For any other email, follow
            this order: create the account on the sign-in page, enter the verification code we email you, then sign in.
            If sign-in still fails, use &ldquo;Forgot password&rdquo;. Admin access is never granted to addresses other
            than the owner one.
          </div>
        ) : null}

        {result?.disclosed ? (
          <div className="rounded-md border border-border bg-muted/40 p-4">
            <ul className="space-y-3">
              <StatusRow
                ok={result.exists}
                label={result.exists ? "Account exists" : "No account with this email yet"}
                detail={
                  result.exists
                    ? "You can sign in with this address once the steps below are green."
                    : "Signing in will always fail until you register. Open the sign-in page, switch to Create account and register with this exact address."
                }
              />
              <StatusRow
                ok={result.verified}
                label={result.verified ? "Email verified" : "Email not verified yet"}
                detail={
                  result.verified
                    ? "The address is confirmed, so sign-in is allowed."
                    : "Open the verification screen after signing up and enter the 6-digit code we emailed, or request a new code."
                }
              />
              <StatusRow
                ok={result.admin}
                label={result.admin ? "Admin access granted" : "No admin role"}
                detail={
                  result.admin
                    ? "Open the admin dashboard at /admin once signed in."
                    : `Admin is granted automatically to ${OWNER_EMAIL} after the email is verified. Verify the address, then sign out and back in.`
                }
              />
            </ul>
            <p className="mt-4 text-sm font-medium">
              Next step:{" "}
              {!result.exists
                ? "create the account on the sign-in page."
                : !result.verified
                  ? "verify the email with the code we sent."
                  : !result.admin
                    ? "sign out and sign back in to refresh your role."
                    : "you are all set — open the admin dashboard."}
            </p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function EmailPreview() {
  return (
    <Card className="mt-8 border-border bg-card shadow-card">
      <CardHeader className="flex-row items-start gap-3 space-y-0">
        <Mail className="mt-0.5 size-5 text-muted-foreground" />
        <div>
          <CardTitle className="text-base">What the emails look like</CardTitle>
          <CardDescription className="mt-1 text-sm">
            Our messages are currently sent by the default no-reply mail service, so they are plain and unbranded — they
            will not carry the France Student Hub logo. Here is what to look for.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-md border border-border bg-muted/40 p-4 text-sm">
          <p className="font-medium">Search your mailbox for</p>
          <ul className="mt-2 space-y-1 text-muted-foreground">
            <li>
              Sender: an automated <span className="font-mono text-xs">no-reply@</span> address (shown as a mail
              service name, not &ldquo;France Student Hub&rdquo;)
            </li>
            <li>Subject: &ldquo;Confirm your signup&rdquo; or &ldquo;Confirm your email&rdquo;</li>
            <li>Subject: &ldquo;Reset your password&rdquo;</li>
            <li>Body keyword: &ldquo;verification code&rdquo; or &ldquo;Reset password&rdquo;</li>
          </ul>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-md border border-border p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Verification email</p>
            <p className="mt-2 text-sm font-medium">Confirm your signup</p>
            <p className="mt-2 text-sm text-muted-foreground">
              With the default mail sender this email contains only a &ldquo;Confirm your mail&rdquo; link — click it and
              you are signed in. A 6-digit code appears here only once a branded sender domain is connected.
            </p>
            <p className="mt-3 rounded bg-secondary px-3 py-2 text-center text-sm font-medium">
              Confirm your mail &rarr;
            </p>
          </div>
          <div className="rounded-md border border-border p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Password reset email</p>
            <p className="mt-2 text-sm font-medium">Reset your password</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Contains a single &ldquo;Reset password&rdquo; link. Click it — it opens this site&rsquo;s reset page.
              It works once and expires after about an hour.
            </p>
            <p className="mt-3 rounded bg-secondary px-3 py-2 text-center text-sm font-medium">Reset password &rarr;</p>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Illustration only — never share a real code with anyone, and ignore any message asking you to forward one.
        </p>
      </CardContent>
    </Card>
  );
}

function LoginHelpPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <HelpCircle className="size-4" /> Account support
      </div>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Login troubleshooting</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Work through these in order — the first two cover nearly every &ldquo;invalid login&rdquo; report.
      </p>

      <AccountChecker />

      <div className="mt-8 space-y-4">
        {CASES.map((c) => (
          <Card key={c.title} className="border-border bg-card shadow-card">
            <CardHeader className="flex-row items-start gap-3 space-y-0">
              <c.icon className="mt-0.5 size-5 text-muted-foreground" />
              <div>
                <CardTitle className="text-base">{c.title}</CardTitle>
                <CardDescription className="mt-1 text-sm">{c.body}</CardDescription>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card className="mt-8 border-border bg-card shadow-card">
        <CardHeader className="flex-row items-start gap-3 space-y-0">
          <MailQuestion className="mt-0.5 size-5 text-muted-foreground" />
          <div>
            <CardTitle className="text-base">The verification or reset email never arrived</CardTitle>
            <CardDescription className="mt-1 text-sm">
              Work down this list before requesting a third message.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3 text-sm">
            {EMAIL_CHECKS.map((check, i) => (
              <li key={check} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold">
                  {i + 1}
                </span>
                <span className="text-muted-foreground">{check}</span>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <EmailPreview />

      <Card className="mt-8 border-border bg-card shadow-card">
        <CardContent className="space-y-2 pt-6 text-sm">
          <p className="font-medium">Quick links</p>
          <ul className="space-y-1 text-muted-foreground">
            <li>
              <Link to="/auth" className="underline underline-offset-4">
                Create an account or sign in
              </Link>
            </li>
            <li>
              <Link to="/reset-password" className="underline underline-offset-4">
                Set a new password (open from your reset email)
              </Link>
            </li>
            <li>
              <Link to="/admin" className="underline underline-offset-4">
                Admin dashboard
              </Link>
            </li>
            <li>
              <Link to="/contact" className="underline underline-offset-4">
                Still stuck? Contact us
              </Link>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
