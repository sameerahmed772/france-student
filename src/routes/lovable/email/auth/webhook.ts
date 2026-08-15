import * as React from "react";
import { createAuthEmailHandler, sendLovableEmail } from "@lovable.dev/email-js";
import { render } from "@react-email/render";
import { createFileRoute } from "@tanstack/react-router";
import { SignupEmail } from "@/lib/email-templates/signup";
import { InviteEmail } from "@/lib/email-templates/invite";
import { MagicLinkEmail } from "@/lib/email-templates/magic-link";
import { RecoveryEmail } from "@/lib/email-templates/recovery";
import { EmailChangeEmail } from "@/lib/email-templates/email-change";
import { ReauthenticationEmail } from "@/lib/email-templates/reauthentication";
import { selectSupabaseTokenHash } from "@/lib/supabase-email-hook";

// Configuration
const SITE_NAME = "France Student Hub";
const SENDER_DOMAIN = "notify.francestudentguide.com";
const ROOT_DOMAIN = "francestudentguide.com";
const FROM_DOMAIN = "francestudentguide.com";
const SITE_URL = `https://${ROOT_DOMAIN}`;

type SupabaseEmailAction =
  "signup" | "recovery" | "invite" | "magic_link" | "email_change" | "reauthentication";

type SupabaseEmailHookPayload = {
  user?: { email?: string };
  email_data?: {
    email_action_type?: SupabaseEmailAction;
    token?: string;
    token_hash?: string;
    token_new?: string;
    token_hash_new?: string;
    redirect_to?: string;
    site_url?: string;
    old_email?: string;
    new_email?: string;
  };
};

const ACTION_TYPES: Record<
  SupabaseEmailAction,
  "signup" | "recovery" | "invite" | "magiclink" | "email_change" | "reauthentication"
> = {
  signup: "signup",
  recovery: "recovery",
  invite: "invite",
  magic_link: "magiclink",
  email_change: "email_change",
  reauthentication: "reauthentication",
};

const SUBJECTS = {
  signup: "Your France Student Hub verification code",
  recovery: "Reset your France Student Hub password",
  invite: "You've been invited to France Student Hub",
  magiclink: "Your France Student Hub sign-in link",
  email_change: "Confirm your new email",
  reauthentication: "Your verification code",
} as const;

function decodeBase64(value: string): ArrayBuffer {
  const binary = atob(value);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return buffer;
}

async function verifySupabaseWebhook(request: Request, body: string): Promise<boolean> {
  const secret = process.env["SEND_EMAIL_HOOK_SECRET"];
  const webhookId = request.headers.get("webhook-id");
  const timestamp = request.headers.get("webhook-timestamp");
  const signatures = request.headers.get("webhook-signature");
  if (!secret || !webhookId || !timestamp || !signatures) return false;

  const timestampSeconds = Number(timestamp);
  if (!Number.isSafeInteger(timestampSeconds)) return false;
  if (Math.abs(Date.now() / 1000 - timestampSeconds) > 300) return false;

  const [, encodedSecret] = secret.split(",", 2);
  if (!encodedSecret?.startsWith("whsec_")) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    decodeBase64(encodedSecret.slice("whsec_".length)),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const digest = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`${webhookId}.${timestamp}.${body}`),
  );
  const expected = `v1,${btoa(String.fromCharCode(...new Uint8Array(digest)))}`;
  return signatures.split(" ").some((signature) => signature === expected);
}

function supabaseConfirmationUrl(
  action: SupabaseEmailAction,
  tokenHash: string,
  redirectTo?: string,
) {
  const url = new URL("/auth/v1/verify", process.env["SUPABASE_URL"] ?? "https://invalid.local");
  url.searchParams.set("token", tokenHash);
  url.searchParams.set("type", action === "magic_link" ? "magiclink" : action);
  if (redirectTo) url.searchParams.set("redirect_to", redirectTo);
  return url.toString();
}

async function handleSupabaseEmailHook(request: Request): Promise<Response> {
  const body = await request.text();
  if (!(await verifySupabaseWebhook(request, body))) {
    return Response.json({ error: "Invalid Standard Webhooks signature" }, { status: 401 });
  }

  let payload: SupabaseEmailHookPayload;
  try {
    payload = JSON.parse(body) as SupabaseEmailHookPayload;
  } catch {
    return Response.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const email = payload.user?.email?.trim().toLowerCase();
  const data = payload.email_data;
  const action = data?.email_action_type;
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!email || !action || !data) {
    return Response.json({ error: "Invalid email hook payload" }, { status: 400 });
  }
  if (!apiKey) {
    return Response.json({ error: "Email provider unavailable" }, { status: 503 });
  }

  const authAction = ACTION_TYPES[action];
  const tokenHash = selectSupabaseTokenHash(data.token_hash_new, data.token_hash);
  if (!authAction || !tokenHash) {
    return Response.json({ error: "Unsupported email action" }, { status: 400 });
  }

  const confirmationUrl = supabaseConfirmationUrl(action, tokenHash, data.redirect_to);
  const token = data.token_new ?? data.token ?? "";
  const element = (() => {
    switch (authAction) {
      case "signup":
        return React.createElement(SignupEmail, {
          siteName: SITE_NAME,
          siteUrl: SITE_URL,
          recipient: email,
          confirmationUrl,
          token,
        });
      case "recovery":
        return React.createElement(RecoveryEmail, { siteName: SITE_NAME, confirmationUrl, token });
      case "invite":
        return React.createElement(InviteEmail, {
          siteName: SITE_NAME,
          siteUrl: SITE_URL,
          confirmationUrl,
        });
      case "magiclink":
        return React.createElement(MagicLinkEmail, { siteName: SITE_NAME, confirmationUrl, token });
      case "email_change":
        return React.createElement(EmailChangeEmail, {
          siteName: SITE_NAME,
          oldEmail: data.old_email ?? email,
          email,
          newEmail: data.new_email ?? email,
          confirmationUrl,
          token,
        });
      case "reauthentication":
        return React.createElement(ReauthenticationEmail, { siteName: SITE_NAME, token });
    }
  })();
  const html = await render(element);
  await sendLovableEmail(
    {
      to: email,
      from: `${SITE_NAME} <noreply@${FROM_DOMAIN}>`,
      sender_domain: SENDER_DOMAIN,
      subject: SUBJECTS[authAction],
      html,
      text: `${SUBJECTS[authAction]}. Open the email in an HTML-capable mail client to continue.`,
      purpose: "transactional",
      idempotency_key: `supabase-auth-${request.headers.get("webhook-id") ?? tokenHash}`,
    },
    { apiKey, sendUrl: process.env["LOVABLE_SEND_URL"] },
  );
  // Supabase Auth expects a successful 200 response from Send Email Hooks.
  return Response.json({}, { status: 200 });
}

// The SDK handler owns verification, dispatch, and retry semantics; this file
// owns only the email decisions: subjects, templates, and per-type props.
function createHandler() {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) {
    return null;
  }

  return createAuthEmailHandler({
    apiKey,
    from: `${SITE_NAME} <noreply@${FROM_DOMAIN}>`,
    senderDomain: SENDER_DOMAIN,
    sendUrl: process.env["LOVABLE_SEND_URL"],
    emails: {
      signup: {
        subject: "Your France Student Hub verification code",
        render: (data) =>
          React.createElement(SignupEmail, {
            siteName: SITE_NAME,
            siteUrl: SITE_URL,
            recipient: data.email,
            confirmationUrl: data.url,
            token: data.token ?? "",
          }),
      },
      invite: {
        subject: "You've been invited to France Student Hub",
        render: (data) =>
          React.createElement(InviteEmail, {
            siteName: SITE_NAME,
            siteUrl: SITE_URL,
            confirmationUrl: data.url,
          }),
      },
      magiclink: {
        subject: "Your France Student Hub sign-in link",
        render: (data) =>
          React.createElement(MagicLinkEmail, {
            siteName: SITE_NAME,
            confirmationUrl: data.url,
            token: data.token ?? "",
          }),
      },
      recovery: {
        subject: "Reset your France Student Hub password",
        render: (data) =>
          React.createElement(RecoveryEmail, {
            siteName: SITE_NAME,
            confirmationUrl: data.url,
            token: data.token ?? "",
          }),
      },
      email_change: {
        subject: "Confirm your new email",
        render: (data) =>
          React.createElement(EmailChangeEmail, {
            siteName: SITE_NAME,
            oldEmail: data.old_email ?? "",
            email: data.email,
            newEmail: data.new_email ?? "",
            confirmationUrl: data.url,
            token: data.token ?? "",
          }),
      },
      reauthentication: {
        subject: "Your verification code",
        render: (data) =>
          React.createElement(ReauthenticationEmail, {
            token: data.token ?? "",
            siteName: SITE_NAME,
          }),
      },
    },
  });
}

export const Route = createFileRoute("/lovable/email/auth/webhook")({
  server: {
    handlers: {
      POST: ({ request }) => {
        if (request.headers.has("webhook-id")) {
          return handleSupabaseEmailHook(request);
        }
        const handler = createHandler();
        if (!handler) {
          return Response.json({ error: "Lovable API key is not configured" }, { status: 503 });
        }

        return handler(request);
      },
    },
  },
});
