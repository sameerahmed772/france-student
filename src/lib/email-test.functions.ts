import * as React from "react";
import { sendLovableEmail } from "@lovable.dev/email-js";
import { render } from "@react-email/render";
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";

import { RecoveryEmail } from "@/lib/email-templates/recovery";
import { SignupEmail } from "@/lib/email-templates/signup";
import { OWNER_EMAIL } from "@/lib/auth-safety";

const SITE_NAME = "France Student Hub";
const SITE_URL = "https://francestudentguide.com";
const FROM = `${SITE_NAME} <noreply@francestudentguide.com>`;
const SENDER_DOMAIN = "notify.francestudentguide.com";
const schema = z.object({ kind: z.enum(["verification", "recovery"]) });
const lastSentAt = new Map<string, number>();
const TEST_COOLDOWN_MS = 60_000;

async function requireOwner() {
  const authorization = getRequest()?.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) throw new Error("Unauthorized");

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.auth.getUser(authorization.slice(7));
  if (error || data.user?.email?.trim().toLowerCase() !== OWNER_EMAIL) {
    throw new Error("Forbidden");
  }
}

export const sendEmailTest = createServerFn({ method: "POST" })
  .validator((input: unknown) => schema.parse(input))
  .handler(async ({ data }) => {
    await requireOwner();
    const cooldownKey = `${OWNER_EMAIL}:${data.kind}`;
    const previous = lastSentAt.get(cooldownKey) ?? 0;
    if (Date.now() - previous < TEST_COOLDOWN_MS) {
      throw new Error("Please wait before sending another email test");
    }
    const apiKey = process.env["LOVABLE_API_KEY"];
    const sendUrl = process.env["LOVABLE_SEND_URL"];
    if (!apiKey || !sendUrl) throw new Error("Email provider unavailable");

    const verification = data.kind === "verification";
    const confirmationUrl = `${SITE_URL}/login-help?test=${verification ? "verification" : "recovery"}`;
    const subject = verification
      ? "[Test] Your France Student Hub verification email"
      : "[Test] Reset your France Student Hub password";
    const element = verification
      ? React.createElement(SignupEmail, {
          siteName: SITE_NAME,
          siteUrl: SITE_URL,
          recipient: OWNER_EMAIL,
          confirmationUrl,
        })
      : React.createElement(RecoveryEmail, { siteName: SITE_NAME, confirmationUrl });

    await sendLovableEmail(
      {
        to: OWNER_EMAIL,
        from: FROM,
        sender_domain: SENDER_DOMAIN,
        subject,
        html: await render(element),
        text: `${subject}. This is a delivery test; the link in this message is non-functional.`,
        purpose: "transactional",
        idempotency_key: `login-help-test-${data.kind}-${Date.now()}`,
      },
      { apiKey, sendUrl },
    );
    lastSentAt.set(cooldownKey, Date.now());
    return { ok: true };
  });
