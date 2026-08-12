import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { Banknote, CreditCard, Landmark, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { supabase } from "@/integrations/supabase/client";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import { formatEuro, useCart } from "@/lib/cart";
import { useAuth } from "@/hooks/useAuth";
import { createCheckoutSession } from "@/utils/payments.functions";
import { CONTACT_EMAIL } from "@/lib/tools-data";

const DESC = "Securely pay for France Student Hub guidance services by card, wallet or bank transfer.";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout | France Student Hub" },
      { name: "description", content: DESC },
      { property: "og:title", content: "Checkout | France Student Hub" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { items, totalCents, clear } = useCart();
  const { user } = useAuth();
  const [payOpen, setPayOpen] = useState(false);
  const [transferName, setTransferName] = useState("");
  const [transferEmail, setTransferEmail] = useState(user?.email ?? "");
  const [sending, setSending] = useState(false);

  const fetchClientSecret = async (): Promise<string> => {
    const result = await createCheckoutSession({
      data: {
        items: items.map((i) => ({ priceId: i.priceId, quantity: i.quantity })),
        ...(user?.email ? { customerEmail: user.email } : {}),
        ...(user?.id ? { userId: user.id } : {}),
        returnUrl: `${window.location.origin}/checkout/return?session_id={CHECKOUT_SESSION_ID}`,
        environment: getStripeEnvironment(),
      },
    });
    if ("error" in result) throw new Error(result.error);
    if (!result.clientSecret) throw new Error("Payment provider did not return a session");
    return result.clientSecret;
  };

  async function requestBankTransfer() {
    if (!transferName.trim() || !/^\S+@\S+\.\S+$/.test(transferEmail.trim())) {
      toast.error("Enter your name and a valid email");
      return;
    }
    setSending(true);
    const { error } = await supabase.from("contact_requests").insert({
      user_id: user?.id ?? null,
      full_name: transferName.trim().slice(0, 100),
      email: transferEmail.trim().slice(0, 255),
      topic: "Bank transfer payment",
      plan: items.map((i) => `${i.name} ×${i.quantity}`).join(", "),
      message: `Bank transfer requested for ${formatEuro(totalCents)}: ${items
        .map((i) => `${i.name} ×${i.quantity}`)
        .join(", ")}`,
    });
    setSending(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    clear();
    toast.success("Request sent — we'll email you the transfer details within one working day.");
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold">Your cart is empty</h1>
        <p className="mt-2 text-sm text-muted-foreground">Add a guidance service to continue.</p>
        <Button asChild className="mt-6 bg-brand-gradient text-brand-foreground">
          <Link to="/contact">See guidance services</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <PaymentTestModeBanner />
      <div className="mx-auto w-full max-w-5xl px-4 py-14">
        <h1 className="text-3xl font-semibold tracking-tight">Checkout</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Payments are processed securely. We never see or store your card details.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-6">
            <Card className="border-border bg-card shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <CreditCard className="size-4" /> Card, wallet or Link
                </CardTitle>
                <CardDescription>Visa, Mastercard, American Express, Apple Pay, Google Pay and Link.</CardDescription>
              </CardHeader>
              <CardContent>
                {payOpen ? (
                  <EmbeddedCheckoutProvider stripe={getStripe()} options={{ fetchClientSecret }}>
                    <EmbeddedCheckout />
                  </EmbeddedCheckoutProvider>
                ) : (
                  <Button className="w-full bg-brand-gradient text-brand-foreground" onClick={() => setPayOpen(true)}>
                    Pay {formatEuro(totalCents)} now
                  </Button>
                )}
              </CardContent>
            </Card>

            <Card className="border-border bg-card shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Landmark className="size-4" /> Bank transfer (SEPA)
                </CardTitle>
                <CardDescription>
                  Prefer a transfer? Send your details and we'll email you an invoice with our IBAN.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="bt-name">Full name</Label>
                    <Input id="bt-name" value={transferName} onChange={(e) => setTransferName(e.target.value)} maxLength={100} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bt-email">Email</Label>
                    <Input id="bt-email" type="email" value={transferEmail} onChange={(e) => setTransferEmail(e.target.value)} maxLength={255} />
                  </div>
                </div>
                <Button variant="outline" onClick={requestBankTransfer} disabled={sending}>
                  {sending ? <Loader2 className="size-4 animate-spin" /> : <Banknote className="size-4" />} Request bank
                  transfer details
                </Button>
                <p className="text-xs text-muted-foreground">
                  Or email us directly at{" "}
                  <a className="underline underline-offset-4" href={`mailto:${CONTACT_EMAIL}`}>
                    {CONTACT_EMAIL}
                  </a>
                  .
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="h-fit border-border bg-card shadow-card">
            <CardHeader>
              <CardTitle className="text-lg">Order summary</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm">
                {items.map((i) => (
                  <li key={i.priceId} className="flex justify-between gap-4">
                    <span>
                      {i.name} <span className="text-muted-foreground">×{i.quantity}</span>
                    </span>
                    <span>{formatEuro(i.priceCents * i.quantity)}</span>
                  </li>
                ))}
              </ul>
              <Separator className="my-4" />
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>{formatEuro(totalCents)}</span>
              </div>
              <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="mt-0.5 size-4 shrink-0" />
                Guidance is general information and preparation help, not legal or immigration representation.
              </p>
              {!user ? (
                <p className="mt-3 text-xs text-muted-foreground">
                  <Link to="/auth" className="underline underline-offset-4">
                    Create an account
                  </Link>{" "}
                  to track this order in your dashboard.
                </p>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
