/// <reference types="vite/client" />
import type { ReactNode } from "react";
import {
  Outlet,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
  Link,
} from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";
import { ThemeToggle } from "@repo/ui/components/theme-toggle";
import { Toaster } from "sonner";
import { useTheme } from "~/hooks/use-theme";
import appCss from "~/styles/globals.css?url";

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "WSI Cohort Builder" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico" },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <Header />
      <Outlet />
      <Toaster richColors position="bottom-right" />
    </RootDocument>
  );
}

function Header() {
  const { theme, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="font-semibold hover:text-primary transition-colors"
          >
            WSI Cohort Builder
          </Link>
          <nav className="flex items-center gap-4">
            <Link
              to="/cohorts"
              className="text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              Cohorts
            </Link>
            <Link
              to="/search"
              className="text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              Search
            </Link>
            <Link
              to="/settings/team"
              className="text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              Team
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle theme={theme} setTheme={setTheme} />
          <Link
            to="/logout"
            className="text-sm text-muted-foreground hover:text-primary transition-colors px-3 py-1"
          >
            Logout
          </Link>
        </div>
      </div>
    </header>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-background font-sans antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function NotFoundComponent() {
  return (
    <RootDocument>
      <Header />
      <main className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-6xl font-bold text-muted-foreground mb-4">404</h1>
        <h2 className="text-2xl font-semibold mb-4">Page Not Found</h2>
        <p className="text-muted-foreground mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 transition-colors"
        >
          Go Home
        </Link>
      </main>
      <Toaster richColors position="bottom-right" />
    </RootDocument>
  );
}
