import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CheckCircle2, Heart, Mail, Sparkles } from "lucide-react";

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
    <form onSubmit={submit} className="space-y-3">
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
          className="flex h-11 w-full rounded-xl border border-border/40 bg-card/30 px-3.5 py-1 text-base text-foreground shadow-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-brand/50 focus:border-brand/40 backdrop-blur-sm transition-all md:text-sm"
        />
        <Button type="submit" className="bg-brand-gradient text-brand-foreground rounded-xl shadow-glow hover:shadow-lg transition-all">
          <Mail className="size-4" aria-hidden="true" />
          Subscribe
        </Button>
      </div>
      <p className="text-xs text-muted-foreground/70">One email a month. Unsubscribe any time.</p>
    </form>
  );
}

export function Footer() {
  return (
    <>
      {/* Wave divider */}
      <div className="relative -mb-px" aria-hidden="true">
        <svg
          viewBox="0 0 1200 48"
          preserveAspectRatio="none"
          className="block h-12 w-full animate-wave"
          style={{ color: "oklch(0.16 0.045 270)" }}
        >
          <path
            d="M0 48V18c150 20 350 32 600 18S1050 4 1200 22v26z"
            fill="currentColor"
            className="dark:fill-[oklch(0.09_0.02_270)]"
          />
        </svg>
      </div>

      <footer className="relative overflow-hidden bg-[oklch(0.16_0.045_270)] dark:bg-[oklch(0.09_0.02_270)] text-[oklch(0.85_0.01_270)]">
        {/* Ambient decorative glows */}
        <div
          className="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full blur-3xl opacity-20 animate-float"
          style={{ background: "oklch(0.50 0.18 275 / 0.3)" }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 bottom-0 size-80 rounded-full blur-3xl opacity-15 animate-float [animation-delay:-4s]"
          style={{ background: "oklch(0.72 0.18 68 / 0.2)" }}
          aria-hidden="true"
        />

        {/* Noise texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")",
            backgroundSize: "200px 200px",
          }}
          aria-hidden="true"
        />

        {/* Grid pattern */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(oklch(0.85 0.01 270 / 0.15) 1px, transparent 1px), linear-gradient(90deg, oklch(0.85 0.01 270 / 0.15) 1px, transparent 1px)",
            backgroundSize: "2rem 2rem",
          }}
          aria-hidden="true"
        />

        <div className="container-page relative py-16">
          <div className="grid gap-12 lg:grid-cols-[1.2fr_1.8fr]">
            {/* Brand column */}
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand-gradient text-sm font-bold text-brand-foreground shadow-glow">
                  FS
                </span>
                <span className="text-lg font-semibold tracking-tight text-white">
                  {SITE.name}
                </span>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-[oklch(0.65_0.01_270)]">
                {SITE.tagline}
              </p>

              {/* Trust card */}
              <div className="rounded-2xl border border-white/8 bg-white/5 p-5 backdrop-blur-sm">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 text-brand" aria-hidden="true" />
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[oklch(0.55_0.01_270)]">
                    Designed for trust
                  </p>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[oklch(0.60_0.01_270)]">
                  Clear steps, dated guidance, marketplace moderation and admin review for a more
                  reliable student experience.
                </p>
              </div>

              {/* Newsletter */}
              <div className="rounded-2xl border border-white/8 bg-white/5 p-5 backdrop-blur-sm">
                <NewsletterForm compact />
              </div>
            </div>

            {/* Navigation columns */}
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {NAV_GROUPS.map((group) => (
                <nav key={group.label} aria-label={group.label}>
                  <h3 className="text-sm font-semibold text-white">{group.label}</h3>
                  <ul className="mt-4 space-y-2.5">
                    {group.items.map((item) => (
                      <li key={item.to}>
                        <Link
                          to={item.to}
                          className="group inline-flex items-center gap-1 text-sm text-[oklch(0.60_0.01_270)] transition-colors hover:text-white"
                        >
                          <span className="link-hover-underline">{item.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
          </div>

          {/* Source policy */}
          <div className="mt-14 rounded-2xl border border-white/8 bg-white/5 p-6 backdrop-blur-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[oklch(0.55_0.01_270)]">
              Source policy
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[oklch(0.60_0.01_270)]">
              We publish general information, always dated and linked to an official source. We are
              not a government service, a lawyer or an immigration adviser.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {TRUSTED_SOURCES.map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-[oklch(0.55_0.01_270)] transition-colors hover:border-white/20 hover:text-[oklch(0.70_0.01_270)]"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-10 flex flex-col gap-4 border-t border-white/8 pt-8 text-xs text-[oklch(0.50_0.01_270)] sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-1.5">
              © {new Date().getFullYear()} {SITE.name}. Made with{" "}
              <Heart className="inline size-3 text-destructive" aria-hidden="true" /> for
              international students.
            </p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {[
                { label: "Contact & guidance", to: "/contact" },
                { label: "Get help", to: "/help" },
                { label: "What changed", to: "/news" },
                { label: "Tools", to: "/tools" },
                { label: "Legal & disclaimer", to: "/legal" },
                { label: "Privacy (GDPR)", to: "/privacy" },
                { label: "Terms", to: "/terms" },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="link-hover-underline transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </footer>
    </>
  );
}
