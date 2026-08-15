import * as React from "react";
import { createAuthEmailHandler } from "@lovable.dev/email-js";
import { createFileRoute } from "@tanstack/react-router";
import { SignupEmail } from "@/lib/email-templates/signup";
import { InviteEmail } from "@/lib/email-templates/invite";
import { MagicLinkEmail } from "@/lib/email-templates/magic-link";
import { RecoveryEmail } from "@/lib/email-templates/recovery";
import { EmailChangeEmail } from "@/lib/email-templates/email-change";
import { ReauthenticationEmail } from "@/lib/email-templates/reauthentication";

// Configuration
const SITE_NAME = "France Student Hub";
const SENDER_DOMAIN = "notify.francestudentguide.com";
const ROOT_DOMAIN = "francestudentguide.com";
const FROM_DOMAIN = "francestudentguide.com";
const SITE_URL = `https://${ROOT_DOMAIN}`;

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
        const handler = createHandler();
        if (!handler) {
          return Response.json({ error: "Lovable API key is not configured" }, { status: 503 });
        }

        return handler(request);
      },
    },
  },
});
