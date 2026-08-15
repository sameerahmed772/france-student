import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import {
  RECOVERY_CONTEXT_KEY,
  isValidRecoveryContext,
  type RecoveryContext,
} from "@/lib/auth-safety";

const DESC = "Choose a new password for your France Student Hub account.";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password | France Student Hub" },
      { name: "description", content: DESC },
      { property: "og:title", content: "Set a new password | France Student Hub" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

const schema = z.string().min(8, { message: "Password must be at least 8 characters" }).max(72);

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);

  function rememberRecoveryContext(userId: string) {
    if (typeof window === "undefined") return;
    window.sessionStorage.setItem(
      RECOVERY_CONTEXT_KEY,
      JSON.stringify({ userId, createdAt: Date.now() } satisfies RecoveryContext),
    );
    setReady(true);
  }

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" && session) rememberRecoveryContext(session.user.id);
      if (event === "SIGNED_OUT") setReady(false);
    });
    void supabase.auth.getSession().then(({ data }) => {
      const raw =
        typeof window !== "undefined" ? window.sessionStorage.getItem(RECOVERY_CONTEXT_KEY) : null;
      if (!raw || !data.session) return;
      try {
        const context = JSON.parse(raw) as RecoveryContext;
        setReady(isValidRecoveryContext(context, data.session.user.id));
      } catch {
        setReady(false);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse(password);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check your password");
      return;
    }
    if (password !== confirm) {
      toast.error("Both passwords must match");
      return;
    }
    const { data: sessionData } = await supabase.auth.getSession();
    const rawContext =
      typeof window !== "undefined" ? window.sessionStorage.getItem(RECOVERY_CONTEXT_KEY) : null;
    let hasValidContext = false;
    if (rawContext && sessionData.session) {
      try {
        hasValidContext = isValidRecoveryContext(
          JSON.parse(rawContext) as RecoveryContext,
          sessionData.session.user.id,
        );
      } catch {
        hasValidContext = false;
      }
    }
    if (!ready || !hasValidContext) {
      toast.error("Open this page from a valid password-reset email first.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Password updated — you're signed in");
    void navigate({ to: "/account" });
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Set a new password</h1>
      <Card className="mt-8 border-border bg-card shadow-card">
        <CardHeader>
          <CardTitle className="text-lg">Choose a new password</CardTitle>
          <CardDescription>
            {ready
              ? "Enter a new password of at least 8 characters."
              : "Open this page from the reset link in your email. If you arrived here directly, request a new link from the sign-in page."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={submit}>
            <div className="space-y-2">
              <Label htmlFor="new-pass">New password</Label>
              <Input
                id="new-pass"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-pass">Confirm password</Label>
              <Input
                id="confirm-pass"
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-brand-gradient text-brand-foreground"
              disabled={busy || !ready}
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />}
              Update password
            </Button>
          </form>
          <p className="mt-4 text-xs text-muted-foreground">
            Trouble signing in?{" "}
            <Link to="/login-help" className="underline underline-offset-4">
              Read the login troubleshooting guide
            </Link>
            .
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
