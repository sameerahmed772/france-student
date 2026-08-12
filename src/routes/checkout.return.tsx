import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { CONTACT_EMAIL } from "@/lib/tools-data";

const DESC = "Your France Student Hub guidance order is confirmed. Here's what happens next.";

export const Route = createFileRoute("/checkout/return")({
  validateSearch: (search: Record<string, unknown>): { session_id?: string } => ({
    ...(typeof search["session_id"] === "string" ? { session_id: search["session_id"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Order confirmed | France Student Hub" },
      { name: "description", content: DESC },
      { property: "og:title", content: "Order confirmed | France Student Hub" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CheckoutReturn,
});

function CheckoutReturn() {
  const { session_id: sessionId } = Route.useSearch();
  const { clear } = useCart();

  useEffect(() => {
    if (sessionId) clear();
  }, [sessionId, clear]);

  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      {sessionId ? (
        <>
          <CheckCircle2 className="mx-auto size-10 text-primary" />
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">Payment received</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Thank you. We'll email you within one working day to schedule your session or request your documents. Your
            order reference is <span className="font-mono text-xs">{sessionId.slice(-12)}</span>.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild className="bg-brand-gradient text-brand-foreground">
              <Link to="/account">View my orders</Link>
            </Button>
            <Button asChild variant="outline">
              <a href={`mailto:${CONTACT_EMAIL}`}>Email us</a>
            </Button>
          </div>
        </>
      ) : (
        <>
          <h1 className="text-2xl font-semibold">No order information found</h1>
          <Button asChild className="mt-6" variant="outline">
            <Link to="/contact">Back to guidance</Link>
          </Button>
        </>
      )}
    </div>
  );
}
