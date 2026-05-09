import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet, Link, createRootRouteWithContext, useRouter, useRouterState, HeadContent, Scripts,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { NavBar, MobileTabBar } from "@/components/site/NavBar";
import { Footer } from "@/components/site/Footer";
import { AuthHydrator, AuthLoadingGate } from "@/components/auth/AuthHydrator";
import { ToastContainer } from "@/lib/toast";

declare global {
  interface Window {
    google: any;
  }
}

function NotFoundComponent() {
  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 overflow-hidden">
      <div className="absolute inset-0 bg-aurora opacity-40" />
      <div className="relative max-w-md text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Error 404</p>
        <h1 className="mt-2 font-display text-5xl md:text-6xl font-semibold tracking-tight">Lost the plot.</h1>
        <p className="mt-3 text-sm text-muted-foreground">The page you're looking for doesn't exist — or maybe it was an invite-only event.</p>
        <div className="mt-7 flex justify-center gap-2">
          <Link to="/" className="inline-flex items-center justify-center rounded-full bg-gradient-primary text-primary-foreground px-5 py-2.5 text-sm font-medium shadow-glow">Go home</Link>
          <Link to="/discover" className="inline-flex items-center justify-center rounded-full glass px-5 py-2.5 text-sm font-medium">Browse events</Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-2xl font-semibold">Something went sideways</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <div className="mt-6 flex justify-center gap-2">
          <button onClick={() => { router.invalidate(); reset(); }} className="rounded-full bg-gradient-primary text-primary-foreground px-4 py-2 text-sm font-medium">Try again</button>
          <a href="/" className="rounded-full glass px-4 py-2 text-sm font-medium">Go home</a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Passport — Premium event ticketing for India" },
      { name: "description", content: "Discover, book, and host the most cinematic college fests, concerts, hackathons, and invite-only nights across India." },
      { name: "theme-color", content: "#1a0f24" },
      { property: "og:title", content: "Passport — Premium event ticketing" },
      { property: "og:description", content: "The cleanest way to discover and book India's best events." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" },
    ],
    scripts: [
      { src: "https://accounts.google.com/gsi/client", async: true, defer: true },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const path = useRouterState({ select: s => s.location.pathname });
  const isAuth = path.startsWith("/login") || path.startsWith("/signup") || path.startsWith("/onboarding") || path.startsWith("/verify");
  const isWorkspace = path.startsWith("/workspace") || path.startsWith("/admin");
  const showShell = !isAuth && !isWorkspace;

  return (
    <QueryClientProvider client={queryClient}>
      <AuthHydrator>
        <AuthLoadingGate>
          <div className="min-h-screen flex flex-col">
            {showShell && <NavBar />}
            <main className={`flex-1 ${showShell ? "pb-20 md:pb-0" : ""}`}>
              <Outlet />
            </main>
            {showShell && <Footer />}
            {showShell && <MobileTabBar />}
          </div>
          <ToastContainer />
        </AuthLoadingGate>
      </AuthHydrator>
    </QueryClientProvider>
  );
}
