import { supabase } from "@/integrations/supabase/client";

export type AuthEvent =
  | "verification_code_sent"
  | "password_reset_requested"
  | "password_reset_completed"
  | "sign_in_failed";

/** Best-effort audit trail entry — never blocks or fails an auth flow. */
export async function logAuthActivity(event: AuthEvent, email: string, detail?: string) {
  try {
    const { data } = await supabase.auth.getSession();
    await supabase.from("auth_activity").insert({
      user_id: data.session?.user.id ?? null,
      email: email.trim().toLowerCase() || null,
      event,
      detail: detail ?? null,
    });
  } catch {
    /* logging must never break sign-in */
  }
}

const COOLDOWN_SECONDS = 60;

/** Per-email throttle stored locally so users can't loop resend requests. */
export function cooldownRemaining(key: string) {
  if (typeof window === "undefined") return 0;
  const raw = window.localStorage.getItem(`fsh-cooldown:${key}`);
  if (!raw) return 0;
  const remaining = Math.ceil((Number(raw) - Date.now()) / 1000);
  return remaining > 0 ? remaining : 0;
}

export function recordEmailSent(kind: "code" | "reset", email: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    `fsh-last-email:${kind}:${email.trim().toLowerCase()}`,
    String(Date.now()),
  );
}

export function lastEmailSent(kind: "code" | "reset", email: string): number | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(`fsh-last-email:${kind}:${email.trim().toLowerCase()}`);
  return raw ? Number(raw) : null;
}

export function startCooldown(key: string, seconds = COOLDOWN_SECONDS) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(`fsh-cooldown:${key}`, String(Date.now() + seconds * 1000));
}
