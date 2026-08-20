import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, LayoutDashboard, Menu, Search, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { NAV_GROUPS, SITE } from "@/lib/content";
import { cn } from "@/lib/utils";
import logoMark from "@/assets/logo-mark.png";
import { SearchDialog } from "./SearchDialog";
import { GlobalSearchTrigger } from "./GlobalSearchTrigger";
import { ThemeToggle } from "./ThemeToggle";
import { useAuth, useIsAdmin } from "@/hooks/useAuth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { LogOut, ShieldCheck, User as UserIcon } from "lucide-react";

function AccountMenu() {
  const { user, loading } = useAuth();
  const { isAdmin } = useIsAdmin();

  if (loading) return null;
  if (!user) {
    return (
      <Button asChild variant="ghost" className="hidden min-h-11 sm:inline-flex">
        <Link to="/auth">Sign in</Link>
      </Button>
    );
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Account menu" className="min-h-11 min-w-11">
          <UserIcon className="size-5" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem asChild>
          <Link to="/account">My account</Link>
        </DropdownMenuItem>
        {isAdmin ? (
          <DropdownMenuItem asChild>
            <Link to="/admin">
              <ShieldCheck className="size-4" aria-hidden="true" /> Admin panel
            </Link>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => void supabase.auth.signOut()}>
          <LogOut className="size-4" aria-hidden="true" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label={`${SITE.name} home`}>
      <div className="relative">
        <img
          src={logoMark}
          alt=""
          width={36}
          height={36}
          className="size-9 shrink-0 object-contain transition-transform duration-300 group-hover:scale-110"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 rounded-full bg-brand/20 blur-md opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          aria-hidden="true"
        />
      </div>
      <span className="leading-tight">
        <span className="block text-sm font-semibold tracking-tight">France Student</span>
        <span className="block text-sm font-semibold tracking-tight text-gradient-brand">Hub</span>
      </span>
    </Link>
  );
}

export function Header() {
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    setOpenGroup(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!openGroup) return;
    const close = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("[data-nav-group]")) setOpenGroup(null);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [openGroup]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-all duration-500",
          scrolled
            ? "border-border/50 bg-background/70 shadow-[0_1px_0_color-mix(in_oklab,var(--brand)_8%,transparent),0_8px_32px_-16px_color-mix(in_oklab,var(--primary)_40%,transparent)] backdrop-blur-2xl"
            : "border-transparent bg-background/40 backdrop-blur-lg",
        )}
      >
        {/* Top accent glow line */}
        <div
          className={cn(
            "absolute inset-x-0 top-0 h-px transition-opacity duration-500",
            scrolled ? "opacity-100" : "opacity-0",
          )}
          style={{
            background:
              "linear-gradient(90deg, transparent, oklch(0.50 0.18 275 / 0.4), oklch(0.72 0.18 68 / 0.3), transparent)",
          }}
          aria-hidden="true"
        />

        <div className="container-page flex h-[4.5rem] items-center justify-between gap-4">
          <Logo />

          <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="relative" data-nav-group>
                <button
                  type="button"
                  aria-expanded={openGroup === group.label}
                  onClick={() => setOpenGroup((g) => (g === group.label ? null : group.label))}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium text-foreground/70 transition-all duration-200 hover:bg-secondary/80 hover:text-foreground",
                    openGroup === group.label && "bg-secondary text-foreground shadow-sm",
                  )}
                >
                  {group.label}
                  <ChevronDown
                    className={cn(
                      "size-3.5 transition-transform duration-200",
                      openGroup === group.label && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>
                {openGroup === group.label ? (
                  <div className="absolute left-0 top-full z-50 mt-2 w-[28rem] animate-scale-in rounded-[1.5rem] border border-border/60 bg-popover/95 p-2 shadow-deep backdrop-blur-2xl">
                    {/* Decorative top accent */}
                    <div
                      className="absolute inset-x-4 top-0 h-px"
                      style={{
                        background:
                          "linear-gradient(90deg, transparent, oklch(0.50 0.18 275 / 0.3), transparent)",
                      }}
                      aria-hidden="true"
                    />
                    {group.items.map((item, idx) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className={cn(
                          "group/item flex items-start gap-3 rounded-xl px-3.5 py-3 transition-all duration-200 hover:bg-secondary/80",
                          pathname === item.to && "bg-brand-soft/50",
                        )}
                        style={{ animationDelay: `${idx * 30}ms` }}
                      >
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft/60 text-brand transition-colors group-hover/item:bg-brand group-hover/item:text-brand-foreground">
                          <Sparkles className="size-3.5" aria-hidden="true" />
                        </span>
                        <span>
                          <span className="block text-sm font-semibold">{item.label}</span>
                          <span className="block text-xs leading-relaxed text-muted-foreground">
                            {item.description}
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <GlobalSearchTrigger />
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Search the hub"
              onClick={() => setSearchOpen(true)}
              className="sm:hidden min-h-11 min-w-11"
            >
              <Search className="size-5" aria-hidden="true" />
            </Button>

            <ThemeToggle />
            <AccountMenu />

            <Button asChild variant="outline" className="hidden xl:inline-flex rounded-full">
              <Link to="/marketplace">Marketplace</Link>
            </Button>

            <Button asChild variant="outline" className="hidden xl:inline-flex rounded-full">
              <Link to="/planner">
                <LayoutDashboard className="size-4" aria-hidden="true" />
                My plan
              </Link>
            </Button>

            <Button
              asChild
              className="hidden md:inline-flex rounded-full bg-brand-gradient text-brand-foreground shadow-glow hover:shadow-lg hover:scale-[1.02] transition-all duration-200"
            >
              <Link to="/contact">Get guidance</Link>
            </Button>

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Open menu"
                  className="min-h-11 min-w-11 rounded-xl lg:hidden"
                >
                  <Menu className="size-5" aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-[min(22rem,90vw)] overflow-y-auto border-l-0 bg-background/95 backdrop-blur-2xl"
              >
                {/* Decorative accent line */}
                <div
                  className="absolute left-0 top-0 bottom-0 w-px"
                  style={{
                    background:
                      "linear-gradient(180deg, oklch(0.50 0.18 275 / 0.3), transparent 50%, oklch(0.72 0.18 68 / 0.2))",
                  }}
                  aria-hidden="true"
                />
                <SheetHeader>
                  <SheetTitle className="text-gradient-brand">Browse</SheetTitle>
                </SheetHeader>
                <div className="px-4 pb-8">
                  <Accordion type="multiple" className="w-full">
                    {NAV_GROUPS.map((group) => (
                      <AccordionItem key={group.label} value={group.label}>
                        <AccordionTrigger className="text-sm font-semibold">
                          {group.label}
                        </AccordionTrigger>
                        <AccordionContent>
                          <ul className="space-y-1">
                            {group.items.map((item) => (
                              <li key={item.to}>
                                <Link
                                  to={item.to}
                                  className={cn(
                                    "block rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-secondary",
                                    pathname === item.to &&
                                      "bg-brand-soft/50 font-medium text-brand",
                                  )}
                                >
                                  {item.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                  <div className="mt-4 space-y-2.5">
                    <Button asChild variant="outline" className="w-full rounded-xl">
                      <Link to="/marketplace">Marketplace</Link>
                    </Button>
                    <Button asChild variant="outline" className="w-full rounded-xl">
                      <Link to="/planner">
                        <LayoutDashboard className="size-4" aria-hidden="true" />
                        My student command center
                      </Link>
                    </Button>
                    <Button
                      asChild
                      className="w-full rounded-xl bg-brand-gradient text-brand-foreground"
                    >
                      <Link to="/contact">Contact & get guidance</Link>
                    </Button>
                    <Button asChild variant="outline" className="w-full rounded-xl">
                      <Link to="/account">My account</Link>
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
