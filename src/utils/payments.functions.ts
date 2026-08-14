import { createServerFn } from "@tanstack/react-start";

import { type StripeEnv, createStripeClient, getStripeErrorMessage } from "@/lib/stripe.server";
import { getVerifiedUserId } from "@/lib/session.server";

type CheckoutSessionResult = { clientSecret: string } | { error: string };

type CheckoutInput = {
  items: { priceId: string; quantity: number }[];
  customerEmail?: string;
  /** Ignored on the server: the user id is derived from the verified session. */
  userId?: string;
  returnUrl: string;
  environment: StripeEnv;
};


async function resolveOrCreateCustomer(
  stripe: ReturnType<typeof createStripeClient>,
  options: { email?: string; userId?: string },
): Promise<string> {
  if (options.userId && !/^[a-zA-Z0-9_-]+$/.test(options.userId)) {
    throw new Error("Invalid userId");
  }
  if (options.userId) {
    const found = await stripe.customers.search({
      query: `metadata['userId']:'${options.userId}'`,
      limit: 1,
    });
    if (found.data.length && found.data[0]) return found.data[0].id;
  }
  if (options.email) {
    const existing = await stripe.customers.list({ email: options.email, limit: 1 });
    const customer = existing.data[0];
    if (customer) {
      if (options.userId && customer.metadata?.["userId"] !== options.userId) {
        await stripe.customers.update(customer.id, {
          metadata: { ...customer.metadata, userId: options.userId },
        });
      }
      return customer.id;
    }
  }
  const created = await stripe.customers.create({
    ...(options.email && { email: options.email }),
    ...(options.userId && { metadata: { userId: options.userId } }),
  });
  return created.id;
}

export const createCheckoutSession = createServerFn({ method: "POST" })
  .inputValidator((data: CheckoutInput) => {
    if (!Array.isArray(data.items) || data.items.length === 0) throw new Error("Your cart is empty");
    for (const item of data.items) {
      if (!/^[a-zA-Z0-9_-]+$/.test(item.priceId)) throw new Error("Invalid priceId");
      if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10) {
        throw new Error("Invalid quantity");
      }
    }
    return data;
  })
  .handler(async ({ data }): Promise<CheckoutSessionResult> => {
    try {
      // Never trust a client-supplied user id: derive it from the verified session.
      const userId = await getVerifiedUserId();
      const stripe = createStripeClient(data.environment);

      const lineItems: { price: string; quantity: number }[] = [];
      const names: string[] = [];

      for (const item of data.items) {
        const prices = await stripe.prices.list({ lookup_keys: [item.priceId] });
        const stripePrice = prices.data[0];
        if (!stripePrice) throw new Error(`Price not found: ${item.priceId}`);
        lineItems.push({ price: stripePrice.id, quantity: item.quantity });
        const productId = typeof stripePrice.product === "string" ? stripePrice.product : stripePrice.product.id;
        const product = await stripe.products.retrieve(productId);
        names.push(product.name);
      }

      const customerId =
        data.customerEmail || userId
          ? await resolveOrCreateCustomer(stripe, {
              ...(data.customerEmail ? { email: data.customerEmail } : {}),
              ...(userId ? { userId } : {}),
            })
          : undefined;

      const session = await stripe.checkout.sessions.create({
        line_items: lineItems,
        mode: "payment",
        ui_mode: "embedded_page",
        return_url: data.returnUrl,
        ...(customerId && { customer: customerId }),
        payment_intent_data: { description: names.join(" + ") },
        managed_payments: { enabled: true },
        metadata: {
          ...(userId ? { userId } : {}),

          managed_payments: "true",
          items: data.items.map((i) => `${i.priceId}x${i.quantity}`).join(","),
        },
      } as any);

      return { clientSecret: session.client_secret ?? "" };
    } catch (error) {
      return { error: getStripeErrorMessage(error) };
    }
  });
