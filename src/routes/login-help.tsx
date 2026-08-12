import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, HelpCircle, KeyRound, MailQuestion, ShieldCheck, UserPlus } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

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
