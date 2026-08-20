import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import Stripe from "stripe";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const BOOST_PACKAGES = {
  standard: { label: "Standard boost", price_cents: 1500, days: 3 },
  featured: { label: "Featured boost", price_cents: 3000, days: 7 },
  premium: { label: "Premium boost", price_cents: 6000, days: 14 },
} as const;

type BoostPackageKey = keyof typeof BOOST_PACKAGES;

const createBoostCheckoutSchema = z.object({
  listingId: z.string().uuid(),
  packageKey: z.enum(["standard", "featured", "premium"]),
});

/**
 * Secure Stripe Checkout for boost payments.
 * - User identity is resolved from the JWT (auth.uid() via middleware), never from client input.
 * - Listing ownership is verified server-side before creating the session.
 * - Stripe Customer ID is linked to the verified user account.
 */
export const createBoostCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => createBoostCheckoutSchema.parse(data))
  .handler(async ({ data, context }) => {
    const stripeSecretKey = process.env["STRIPE_SECRET_KEY"];
    const siteUrl = process.env["SITE_URL"] || "https://francestudentguide.com";

    if (!stripeSecretKey) {
      return { ok: false as const, error: "Stripe is not configured" };
    }

    const userId = context.userId;
    const { listingId, packageKey } = data;
    const pkg = BOOST_PACKAGES[packageKey as BoostPackageKey];

    if (!pkg) {
      return { ok: false as const, error: "Invalid boost package" };
    }

    // Verify listing ownership via the authenticated user's Supabase client (RLS-filtered)
    const { data: listing, error: listingError } = await context.supabase
      .from("marketplace_listings")
      .select("id, seller_id, title, approved, is_active, availability_status")
      .eq("id", listingId)
      .maybeSingle();

    if (listingError || !listing) {
      return { ok: false as const, error: "Listing not found" };
    }

    if (listing.seller_id !== userId) {
      return { ok: false as const, error: "Only the listing owner can purchase a boost" };
    }

    if (!listing.approved || !listing.is_active || listing.availability_status !== "available") {
      return { ok: false as const, error: "Boosts are only available on active, approved listings" };
    }

    // Initialize Stripe
    const stripe = new Stripe(stripeSecretKey, { apiVersion: "2026-03-25.dahlia" as any });

    // Look up or create Stripe Customer linked to the verified user
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("email, full_name")
      .eq("id", userId)
      .maybeSingle();

    let stripeCustomerId: string | undefined;

    // Check for existing Stripe customer via metadata
    const { data: existingOrder } = await supabaseAdmin
      .from("orders")
      .select("metadata")
      .eq("user_id", userId)
      .not("metadata->stripe_customer_id", "is", null)
      .limit(1)
      .maybeSingle();

    const existingCustomerId = (
      existingOrder?.metadata as { stripe_customer_id?: string } | null
    )?.stripe_customer_id;

    if (existingCustomerId) {
      stripeCustomerId = existingCustomerId;
    } else {
      // Create new Stripe customer linked to the verified session user
      const customer = await stripe.customers.create({
        email: profile?.email || "",
        name: profile?.full_name || "",
        metadata: { supabase_user_id: userId },
      } as Stripe.CustomerCreateParams);
      stripeCustomerId = customer.id;
    }

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: pkg.label,
              description: `${pkg.days}-day boost for "${listing.title}"`,
              metadata: {
                listing_id: listingId,
                package_key: packageKey,
                user_id: userId,
              },
            },
            unit_amount: pkg.price_cents,
          },
          quantity: 1,
        },
      ],
      metadata: {
        listing_id: listingId,
        package_key: packageKey,
        user_id: userId,
        boost_days: String(pkg.days),
      },
      success_url: `${siteUrl}/marketplace?boost=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/marketplace?boost=cancelled`,
    });

    // Record the order server-side with the verified user identity
    await supabaseAdmin.from("orders").insert({
      user_id: userId,
      email: profile?.email ?? null,
      plan_slug: `boost-${packageKey}`,
      plan_name: pkg.label,
      amount_cents: pkg.price_cents,
      currency: "EUR",
      status: "pending",
      provider: "stripe",
      provider_reference: session.id,
      metadata: {
        stripe_customer_id: stripeCustomerId,
        listing_id: listingId,
        package_key: packageKey,
        boost_days: pkg.days,
      },
    });

    return { ok: true as const, url: session.url };
  });

/**
 * Stripe webhook handler for boost payment completion.
 * Called by Stripe, NOT by client code. Uses service role to apply the boost.
 */
export const handleBoostWebhook = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const parsed = data as { payload: string; signature: string };
    if (!parsed.payload || !parsed.signature) {
      throw new Error("Missing webhook payload or signature");
    }
    return parsed;
  })
  .handler(async ({ data }) => {
    const stripeSecretKey = process.env["STRIPE_SECRET_KEY"];
    const webhookSecret = process.env["STRIPE_WEBHOOK_SECRET"];

    if (!stripeSecretKey || !webhookSecret) {
      return { ok: false as const, error: "Stripe webhook not configured" };
    }

    const stripe = new Stripe(stripeSecretKey, { apiVersion: "2026-03-25.dahlia" as any });
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(data.payload, data.signature, webhookSecret);
    } catch {
      return { ok: false as const, error: "Invalid webhook signature" };
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const metadata = session.metadata ?? {};
      const listingId = metadata['listing_id'];
      const packageKey = metadata['package_key'] as BoostPackageKey;
      const boostDays = Number(metadata['boost_days'] || 0);

      if (!listingId || !packageKey || !boostDays) {
        return { ok: false as const, error: "Missing boost metadata" };
      }

      const boostLevel = packageKey; // standard, featured, premium
      const now = new Date();
      const expiresAt = new Date(now.getTime() + boostDays * 24 * 60 * 60 * 1000);

      // Apply the boost via service role (bypasses RLS and trigger protection)
      await supabaseAdmin
        .from("marketplace_listings")
        .update({
          boost_level: boostLevel,
          boost_expires_at: expiresAt.toISOString(),
          boost_requested_at: now.toISOString(),
          boost_note: `Paid boost: ${packageKey} (${boostDays}d)`,
        })
        .eq("id", listingId);

      // Update the order status
      await supabaseAdmin
        .from("orders")
        .update({ status: "completed" })
        .eq("provider_reference", session.id);
    }

    return { ok: true as const };
  });
