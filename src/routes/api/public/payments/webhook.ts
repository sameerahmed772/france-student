import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";

import { type StripeEnv, verifyWebhook } from "@/lib/stripe.server";

let _supabase: ReturnType<typeof createClient> | null = null;
function getSupabase() {
  if (!_supabase) {
    _supabase = createClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_SERVICE_ROLE_KEY"]!);
  }
  return _supabase;
}

async function recordOrder(session: any, status: string, env: StripeEnv) {
  const items: string = session.metadata?.items ?? "";
  const planSlug = items.split(",")[0]?.split("x")[0] ?? "guidance";
  await getSupabase()
    .from("orders")
    .insert({
      user_id: session.metadata?.userId ?? null,
      email: session.customer_details?.email ?? session.customer_email ?? null,
      plan_slug: planSlug,
      plan_name: items || "Guidance purchase",
      amount_cents: session.amount_total ?? 0,
      currency: (session.currency ?? "eur").toUpperCase(),
      status,
      provider: "stripe",
      provider_reference: session.id,
      metadata: { environment: env, payment_status: session.payment_status ?? null },
    });
}

async function handleWebhook(req: Request, env: StripeEnv) {
  const event = await verifyWebhook(req, env);

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      await recordOrder(session, session.payment_status === "unpaid" ? "pending" : "paid", env);
      break;
    }
    case "checkout.session.async_payment_succeeded":
      await getSupabase()
        .from("orders")
        .update({ status: "paid" })
        .eq("provider_reference", event.data.object.id);
      break;
    case "checkout.session.async_payment_failed":
      await getSupabase()
        .from("orders")
        .update({ status: "failed" })
        .eq("provider_reference", event.data.object.id);
      break;
    default:
      console.log("Unhandled event:", event.type);
  }
}

export const Route = createFileRoute("/api/public/payments/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawEnv = new URL(request.url).searchParams.get("env");
        if (rawEnv !== "sandbox" && rawEnv !== "live") {
          console.error("Webhook received with invalid env:", rawEnv);
          return Response.json({ received: true, ignored: "invalid env" });
        }
        try {
          await handleWebhook(request, rawEnv);
          return Response.json({ received: true });
        } catch (e) {
          console.error("Webhook error:", e);
          return new Response("Webhook error", { status: 400 });
        }
      },
    },
  },
});
