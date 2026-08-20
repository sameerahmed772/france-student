import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, LayoutDashboard, Menu, Search } from "lucide-react";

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
    <Link to="/" className="flex items-center gap-2.5" aria-label={`${SITE.name} home`}>
      <img
        src={logoMark}
        alt=""
        width={36}
        height={36}
        className="size-9 shrink-0 object-contain"
        aria-hidden="true"
      />
      <span className="leading-tight">
        <span className="block text-sm font-semibold tracking-tight">France Student</span>
        <span className="block text-sm font-semibold tracking-tight text-brand">Hub</span>
      </span>
    </Link>
  );
}

export function Header() {
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    setOpenGroup(null);
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-border/40 bg-background/60 shadow-[0_1px_0_color-mix(in_oklab,var(--brand)_10%,transparent),0_12px_32px_-24px_color-mix(in_oklab,var(--primary)_65%,transparent)] backdrop-blur-xl transition-all duration-300">
        <div className="container-page flex h-[4.5rem] items-center justify-between gap-4">
          <Logo />

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="relative group/nav">
                <button
                  type="button"
                  aria-expanded={openGroup === group.label}
                  onClick={() => setOpenGroup((g) => (g === group.label ? null : group.label))}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium text-foreground/75 transition-colors hover:bg-secondary hover:text-foreground",
                    openGroup === group.label && "bg-secondary text-foreground",
                  )}
                >
                  {group.label}
                  <ChevronDown
                    className={cn(
                      "size-3.5 transition-transform",
                      openGroup === group.label && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>
                {openGroup === group.label ? (
                  <div className="absolute left-0 top-full z-50 mt-2 w-[26rem] animate-scale-in rounded-[1.5rem] border border-border bg-popover/90 p-2 shadow-lift backdrop-blur-xl">
                    {group.items.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="block rounded-xl px-3 py-2.5 transition-colors hover:bg-secondary"
                      >
                        <span className="block text-sm font-semibold">{item.label}</span>
                        <span className="block text-xs text-muted-foreground">
                          {item.description}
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

            <Button asChild variant="outline" className="hidden xl:inline-flex">
              <Link to="/marketplace">Marketplace</Link>
            </Button>

            <Button asChild variant="outline" className="hidden xl:inline-flex">
              <Link to="/planner">
                <LayoutDashboard className="size-4" aria-hidden="true" />
                My plan
              </Link>
            </Button>

            <Button asChild variant="outline" className="hidden md:inline-flex">
              <Link to="/contact">Get guidance</Link>
            </Button>

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Open menu"
                  className="min-h-11 min-w-11 lg:hidden"
                >
                  <Menu className="size-5" aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[min(22rem,90vw)] overflow-y-auto border-l-0 glass-strong">
                <SheetHeader>
                  <SheetTitle>Browse</SheetTitle>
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
                                  className="block rounded-lg px-3 py-2.5 text-sm hover:bg-secondary"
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
                  <Button asChild variant="outline" className="mt-3 w-full">
                    <Link to="/marketplace">Marketplace</Link>
                  </Button>
                  <Button asChild variant="outline" className="mt-3 w-full">
                    <Link to="/planner">
                      <LayoutDashboard className="size-4" aria-hidden="true" />
                      My student command center
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="mt-3 w-full">
                    <Link to="/contact">Contact & get guidance</Link>
                  </Button>
                  <Button asChild variant="outline" className="mt-3 w-full">
                    <Link to="/account">My account</Link>
                  </Button>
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
