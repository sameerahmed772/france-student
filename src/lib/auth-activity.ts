import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { supabaseAdmin } from "@/integrations/supabase/client.server";

export type AuthEvent =
  | "verification_code_sent"
  | "password_reset_requested"
  | "password_reset_completed"
  | "sign_in_failed";

const authActivitySchema = z.object({
  event: z.enum([
    "verification_code_sent",
    "password_reset_requested",
    "password_reset_completed",
    "sign_in_failed",
  ]),
  email: z.string().trim().email().max(255),
  detail: z.string().trim().max(500).optional(),
});

const logAuthActivityServer = createServerFn({ method: "POST" })
  .validator((data: unknown) => authActivitySchema.parse(data))
  .handler(async ({ data }) => {
    try {
      await supabaseAdmin.from("auth_activity").insert({
        user_id: null,
        email: data.email.trim().toLowerCase(),
        event: data.event,
        detail: data.detail ?? null,
      });
    } catch {
      /* logging must never break sign-in */
    }
  });

/** Best-effort audit trail entry — never blocks or fails an auth flow. */
export async function logAuthActivity(event: AuthEvent, email: string, detail?: string) {
  return logAuthActivityServer({ data: { event, email, ...(detail ? { detail } : {}) } });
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

export type EmailKind = "code" | "reset";

export type EmailDelivery = {
  /** Timestamp of the send attempt. */
  at: number;
  /** True when the mail service accepted the message for delivery. */
  accepted: boolean;
  /** Failure reason when the service refused the send. */
  detail?: string;
};

function deliveryKey(kind: EmailKind, email: string) {
  return `fsh-last-email:${kind}:${email.trim().toLowerCase()}`;
}

export function recordEmailSent(kind: EmailKind, email: string, accepted = true, detail?: string) {
  if (typeof window === "undefined") return;
  const record: EmailDelivery = { at: Date.now(), accepted, ...(detail ? { detail } : {}) };
  window.localStorage.setItem(deliveryKey(kind, email), JSON.stringify(record));
}

export function lastEmailDelivery(kind: EmailKind, email: string): EmailDelivery | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(deliveryKey(kind, email));
  if (!raw) return null;
  // Older entries stored a bare timestamp string.
  if (/^\d+$/.test(raw)) return { at: Number(raw), accepted: true };
  try {
    const parsed = JSON.parse(raw) as EmailDelivery;
    return typeof parsed?.at === "number" ? parsed : null;
  } catch {
    return null;
  }
}

export function lastEmailSent(kind: EmailKind, email: string): number | null {
  return lastEmailDelivery(kind, email)?.at ?? null;
}

export function startCooldown(key: string, seconds = COOLDOWN_SECONDS) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(`fsh-cooldown:${key}`, String(Date.now() + seconds * 1000));
}
