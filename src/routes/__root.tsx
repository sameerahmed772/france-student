import type { ErrorComponentProps } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { absoluteUrl } from "../lib/deployment";
import { SUPPORT_EMAIL } from "../lib/contact";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { AIChat } from "@/components/site/AIChat";
import { AmbientExperience } from "@/components/site/AmbientExperience";
import { Toaster } from "@/components/ui/sonner";
import { themeInitScript } from "@/components/site/ThemeToggle";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-3xl bg-brand-soft animate-morph">
          <span className="text-4xl font-bold text-gradient-brand">404</span>
        </div>
        <h1 className="text-3xl font-bold text-foreground">Page not found</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-brand-foreground shadow-glow transition-all hover:shadow-lg hover:scale-[1.02]"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-destructive/10 animate-pulse-glow">
          <span className="text-2xl">⚠️</span>
        </div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-brand-foreground shadow-glow transition-all hover:shadow-lg hover:scale-[1.02]"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    head: () => ({
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title: "France Student Hub" },
        {
          name: "description",
          content:
            "Planning to study in France? Find clear help with visas, housing, budgets, paperwork and the next steps after you arrive.",
        },
        { property: "og:site_name", content: "France Student Hub" },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossOrigin: "anonymous",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,700&family=Public+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap",
        },
        { rel: "icon", type: "image/png", href: "/favicon.png" },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": absoluteUrl("/#organization"),
                name: "France Student Hub",
                url: absoluteUrl("/"),
                logo: absoluteUrl("/favicon.png"),
                email: SUPPORT_EMAIL,
              },
              {
                "@type": "WebSite",
                "@id": absoluteUrl("/#website"),
                name: "France Student Hub",
                url: absoluteUrl("/"),
                publisher: { "@id": absoluteUrl("/#organization") },
                inLanguage: "en",
              },
            ],
          }),
        },
      ],
    }),

    shellComponent: RootShell,
    component: RootComponent,
    notFoundComponent: NotFoundComponent,
    errorComponent: ErrorComponent,
  },
);

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <div className="relative flex min-h-screen flex-col overflow-hidden">
        {/* Scroll progress indicator */}
        <div className="scroll-progress-bar" aria-hidden="true" />

        <AmbientExperience />

        {/* Hero gradient overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem] bg-hero-gradient"
        />

        {/* Mesh gradient layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem] bg-mesh-gradient opacity-60"
        />

        {/* Floating ambient orbs — staggered */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[6%] top-20 -z-10 size-[30rem] rounded-full bg-brand/8 blur-3xl animate-float"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[-6rem] top-36 -z-10 size-[26rem] rounded-full bg-warning/8 blur-3xl animate-float [animation-delay:-3s]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[40%] top-48 -z-10 size-[22rem] rounded-full bg-info/6 blur-3xl animate-float [animation-delay:-5.5s]"
        />

        <Header />
        <main id="main" className="relative z-10 flex-1 animate-enter">
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />
        </main>
        <Footer />
      </div>
      <AIChat />
      <Toaster />
    </QueryClientProvider>
  );
}
