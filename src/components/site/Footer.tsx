import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NAV_GROUPS, SITE, TRUSTED_SOURCES } from "@/lib/content";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      toast.error("Enter a valid email address");
      return;
    }
    const { error } = await supabase.from("newsletter_subscribers").insert({
      email: email.trim().toLowerCase().slice(0, 255),
      source: compact ? "footer" : "cta",
    });
    if (error && !error.message.toLowerCase().includes("duplicate")) {
      toast.error(error.message);
      return;
    }
    setSent(true);
  };

  if (sent) {
    return (
      <p className="flex items-center gap-2 rounded-xl border border-success/40 bg-success/10 px-4 py-3 text-sm">
        <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
        Thanks — you're subscribed to the monthly digest.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <Label
        htmlFor={compact ? "newsletter-footer" : "newsletter-cta"}
        className="text-sm font-medium"
      >
        Get the monthly rule-change digest
      </Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={compact ? "newsletter-footer" : "newsletter-cta"}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@university.edu"
          className="flex h-11 w-full rounded-xl border border-input bg-background px-3.5 py-1 text-base text-foreground shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring md:text-sm"
        />
        <Button type="submit" className="bg-brand-gradient text-brand-foreground">
          <Mail className="size-4" aria-hidden="true" />
          Subscribe
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">One email a month. Unsubscribe any time.</p>
    </form>
  );
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-border/70 bg-secondary/40">
      <div
        className="pointer-events-none absolute inset-0 surface-grid opacity-20"
        aria-hidden="true"
      />
      <div className="container-page relative py-16">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_1.85fr]">
          <div className="space-y-5">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-brand-gradient text-sm font-bold text-brand-foreground shadow-card">
                FS
              </span>
              <span className="text-base font-semibold tracking-tight">{SITE.name}</span>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{SITE.tagline}</p>
            <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Designed for trust
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Clear steps, dated guidance, marketplace moderation and admin review for a more
                reliable student experience.
              </p>
            </div>
            <NewsletterForm compact />
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {NAV_GROUPS.map((group) => (
              <nav key={group.label} aria-label={group.label}>
                <h3 className="text-sm font-semibold">{group.label}</h3>
                <ul className="mt-3 space-y-2">
                  {group.items.map((item) => (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className="text-sm text-muted-foreground transition-colors hover:text-brand"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-12 rounded-2xl border border-border bg-card p-5 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Source policy
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            We publish general information, always dated and linked to an official source. We are
            not a government service, a lawyer or an immigration adviser.
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {TRUSTED_SOURCES.map((s) => (
              <li
                key={s}
                className="rounded-full border border-border bg-secondary px-3 py-1 text-xs text-muted-foreground"
              >
                {s}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name}. Independent student information project.
          </p>
          <ul className="flex flex-wrap gap-4">
            <li>
              <Link to="/contact" className="hover:text-foreground">
                Contact & guidance
              </Link>
            </li>
            <li>
              <Link to="/help" className="hover:text-foreground">
                Get help
              </Link>
            </li>
            <li>
              <Link to="/news" className="hover:text-foreground">
                What changed
              </Link>
            </li>
            <li>
              <Link to="/tools" className="hover:text-foreground">
                Tools
              </Link>
            </li>
            <li>
              <Link to="/legal" className="hover:text-foreground">
                Legal & disclaimer
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="hover:text-foreground">
                Privacy (GDPR)
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-foreground">
                Terms & conditions of sale
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
