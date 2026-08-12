import { Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { formatEuro, useCart } from "@/lib/cart";

export function CartSheet() {
  const { items, count, totalCents, setQuantity, remove } = useCart();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative min-h-11 min-w-11" aria-label={`Cart (${count} items)`}>
          <ShoppingCart className="size-5" aria-hidden="true" />
          {count > 0 ? (
            <Badge className="absolute -right-0.5 -top-0.5 size-5 justify-center rounded-full p-0 text-[10px]">
              {count}
            </Badge>
          ) : null}
        </Button>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Your cart</SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <p className="mt-6 text-sm text-muted-foreground">
            Your cart is empty. Add a guidance service from the{" "}
            <Link to="/contact" className="underline underline-offset-4">
              guidance page
            </Link>
            .
          </p>
        ) : (
          <>
            <ul className="mt-6 flex-1 space-y-4 overflow-y-auto">
              {items.map((item) => (
                <li key={item.priceId} className="rounded-xl border border-border p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">{formatEuro(item.priceCents)} each</p>
                    </div>
                    <Button variant="ghost" size="icon" aria-label="Remove" onClick={() => remove(item.priceId)}>
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Decrease quantity"
                      onClick={() => setQuantity(item.priceId, item.quantity - 1)}
                    >
                      <Minus className="size-4" />
                    </Button>
                    <span className="w-8 text-center text-sm">{item.quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Increase quantity"
                      onClick={() => setQuantity(item.priceId, item.quantity + 1)}
                    >
                      <Plus className="size-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-border pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total</span>
                <span className="text-lg font-semibold">{formatEuro(totalCents)}</span>
              </div>
              <Button asChild className="mt-4 w-full bg-brand-gradient text-brand-foreground">
                <Link to="/checkout">Checkout</Link>
              </Button>
              <p className="mt-2 text-center text-xs text-muted-foreground">
                Visa, Mastercard, Amex, Apple Pay, Google Pay, Link — or pay by bank transfer.
              </p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
