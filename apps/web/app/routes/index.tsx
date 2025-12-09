import { createFileRoute, Link } from "@tanstack/react-router";
import { VectorSpaceCanvas } from "@/components/vector-space-canvas";

export const Route = createFileRoute("/")({
  component: Home,
});

interface StackItem {
  title: string;
  description: string;
  features: string[];
  logo?: string;
  links?: { label: string; url: string }[];
}

interface StackSection {
  name: string | null;
  logo: string | null;
  description?: string;
  links?: { label: string; url: string }[];
  items: StackItem[];
}

const stackSections: StackSection[] = [
  {
    name: "WorkOS",
    logo: "/logos/workos.svg",
    description: "Enterprise-ready authentication and user management. Trusted by OpenAI, Vercel, Plaid, and thousands of companies selling to enterprises.",
    links: [
      { label: "Website", url: "https://workos.com" },
      { label: "Docs", url: "https://workos.com/docs" },
      { label: "GitHub", url: "https://github.com/workos" },
    ],
    items: [
      {
        title: "Enterprise SSO",
        description:
          "SAML and OIDC single sign-on with Microsoft Entra ID, Google Workspace, Okta, and 50+ more identity providers.",
        features: ["Microsoft Entra ID", "Google Workspace", "Okta", "SAML 2.0", "OIDC"],
        links: [
          { label: "SSO Docs", url: "https://workos.com/docs/sso" },
          { label: "Quick Start", url: "https://workos.com/docs/sso/quick-start" },
        ],
      },
      {
        title: "Directory Sync",
        description:
          "Real-time user and group sync via SCIM. Keep your app in sync with enterprise directories.",
        features: ["SCIM 2.0", "Real-Time Sync", "User Provisioning", "Group Management", "Webhooks"],
        links: [
          { label: "Directory Sync Docs", url: "https://workos.com/docs/directory-sync" },
          { label: "Integration Guide", url: "https://workos.com/docs/directory-sync/quick-start" },
        ],
      },
      {
        title: "Enterprise Ready",
        description:
          "HIPAA compliant and SOC 2 Type II certified with audit logs, admin portal, and fine-grained access control.",
        features: ["HIPAA Compliant", "SOC 2 Type II", "Audit Logs", "Admin Portal", "MFA"],
        links: [
          { label: "Security", url: "https://workos.com/security" },
          { label: "Compliance", url: "https://workos.com/docs/audit-logs" },
        ],
      },
    ],
  },
  {
    name: "Convex",
    logo: "/logos/convex.svg",
    description: "The backend for the frontend. Type-safe, high-velocity application development built by founding engineers from Dropbox.",
    links: [
      { label: "Website", url: "https://convex.dev" },
      { label: "Docs", url: "https://docs.convex.dev" },
      { label: "GitHub", url: "https://github.com/get-convex/convex-backend" },
    ],
    items: [
      {
        title: "Database & Functions",
        description:
          "Document database with queries, mutations, and actions. Full ACID transactions with built-in full-text and vector search.",
        features: ["Document DB", "ACID Transactions", "Full-Text Search", "Vector Search", "Auto Indexing"],
        links: [
          { label: "Database Docs", url: "https://docs.convex.dev/database" },
          { label: "Functions Docs", url: "https://docs.convex.dev/functions" },
        ],
      },
      {
        title: "Real-time & Sync",
        description:
          "Automatic real-time sync with live queries that update instantly. No WebSocket config, no cache invalidation, no stale data.",
        features: ["Live Queries", "Automatic Sync", "Reactive Updates", "Zero Config", "Optimistic Updates"],
        links: [
          { label: "React Guide", url: "https://docs.convex.dev/client/react" },
          { label: "Reactivity Docs", url: "https://docs.convex.dev/realtime" },
        ],
      },
      {
        title: "Enterprise Ready",
        description:
          "Fully open source and self-hostable. HIPAA, GDPR, and SOC 2 Type II compliant with end-to-end TypeScript type safety.",
        features: ["Open Source", "Self-Hostable", "HIPAA & GDPR", "SOC 2 Type II", "Type-Safe E2E"],
        links: [
          { label: "Security", url: "https://www.convex.dev/security" },
          { label: "Self-Hosting", url: "https://docs.convex.dev/self-hosting" },
        ],
      },
    ],
  },
  {
    name: "TanStack",
    logo: "/logos/tanstack.svg",
    description: "The full-stack React application framework. Type-safe routing, data fetching, and server rendering from the creator of React Query.",
    links: [
      { label: "Website", url: "https://tanstack.com" },
      { label: "GitHub", url: "https://github.com/TanStack" },
    ],
    items: [
      {
        title: "Start",
        description:
          "Full-stack React framework with SSR, streaming, and server functions. Deploy anywhere.",
        features: ["Server-Side Rendering", "Server Functions", "Streaming", "Deploy Anywhere"],
        links: [
          { label: "Docs", url: "https://tanstack.com/start/latest" },
          { label: "GitHub", url: "https://github.com/TanStack/router" },
        ],
      },
      {
        title: "Router",
        description:
          "Type-safe routing with first-class search params, nested layouts, and automatic code splitting.",
        features: ["Type-Safe Links", "Search Params", "Nested Routes", "Data Loading"],
        links: [
          { label: "Docs", url: "https://tanstack.com/router/latest" },
          { label: "GitHub", url: "https://github.com/TanStack/router" },
        ],
      },
      {
        title: "Query",
        description:
          "Powerful async state management with automatic caching, background refetching, optimistic updates, and infinite queries.",
        features: ["Automatic Caching", "Background Refetch", "Optimistic Updates", "Infinite Queries"],
        links: [
          { label: "Docs", url: "https://tanstack.com/query/latest" },
          { label: "GitHub", url: "https://github.com/TanStack/query" },
        ],
      },
    ],
  },
  {
    name: null,
    logo: null,
    items: [
      {
        title: "shadcn/ui",
        logo: "/logos/shadcn.svg",
        description:
          "Beautiful, accessible components built on Radix UI primitives. Copy and paste into your project, fully customizable with Tailwind CSS.",
        features: ["Accessible", "Radix Primitives", "Copy & Paste", "Customizable"],
        links: [
          { label: "Components", url: "https://ui.shadcn.com/docs/components" },
          { label: "Themes", url: "https://ui.shadcn.com/themes" },
          { label: "GitHub", url: "https://github.com/shadcn-ui/ui" },
        ],
      },
      {
        title: "Tailwind CSS v4",
        logo: "/logos/tailwind.svg",
        description:
          "Next-generation utility-first CSS with CSS-first configuration, OKLCH colors, container queries, and lightning-fast builds via Oxide engine.",
        features: ["CSS Variables", "OKLCH Colors", "Container Queries", "Oxide Engine"],
        links: [
          { label: "Docs", url: "https://tailwindcss.com/docs" },
          { label: "v4 Blog Post", url: "https://tailwindcss.com/blog/tailwindcss-v4" },
          { label: "GitHub", url: "https://github.com/tailwindlabs/tailwindcss" },
        ],
      },
      {
        title: "Turborepo",
        logo: "/logos/turborepo.svg",
        description:
          "High-performance build system for monorepos. Intelligent caching, parallel execution, and remote caching for blazing fast CI/CD.",
        features: ["Incremental Builds", "Remote Caching", "Parallel Tasks", "Task Pipelines"],
        links: [
          { label: "Docs", url: "https://turbo.build/repo/docs" },
          { label: "Getting Started", url: "https://turbo.build/repo/docs/getting-started" },
          { label: "GitHub", url: "https://github.com/vercel/turborepo" },
        ],
      },
    ],
  },
];

function Home() {
  return (
    <main className="container mx-auto px-4 py-12">
      <section className="text-center mb-16">
        <h1 className="text-5xl font-bold tracking-tight sm:text-6xl md:text-7xl mb-4">
          Hybrid Search App
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          A modern full-stack monorepo built with the best tools
          for building real-time, type-safe web applications.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            to="/search"
            className="px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
          >
            Try Search
          </Link>
          <Link
            to="/wsi-data"
            className="px-6 py-3 rounded-lg border border-zinc-200 dark:border-zinc-700 font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            Learn About WSI Data
          </Link>
        </div>
      </section>

      <section className="mb-24">
        <h2 className="text-4xl font-bold text-center mb-16">
          The Stack
        </h2>
        <div className="space-y-20">
          {stackSections.map((section, idx) => (
            <div key={section.name ?? idx}>
              {section.name && (
                <div className="flex items-end gap-4 mb-8">
                  {section.logo && (
                    <img
                      src={section.logo}
                      alt={`${section.name} logo`}
                      className="h-12 w-12 object-contain mb-1"
                    />
                  )}
                  <h3 className="text-5xl font-bold tracking-tight leading-none">{section.name}</h3>
                  {section.links && (
                    <div className="flex items-baseline gap-3 ml-4 mb-1">
                      {section.links.map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-muted-foreground hover:text-primary transition-colors"
                        >
                          {link.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {section.description && (
                <p className="text-lg text-muted-foreground mb-8 max-w-3xl">
                  {section.description}
                </p>
              )}
              <div className={`grid gap-8 ${section.items.length > 1 ? "md:grid-cols-3" : ""}`}>
                {section.items.map((item) => (
                  <div key={item.title}>
                    {"logo" in item && item.logo ? (
                      <div className="flex items-center gap-3 mb-3">
                        <img
                          src={item.logo}
                          alt={`${item.title} logo`}
                          className="h-8 w-8 object-contain"
                        />
                        <h4 className="text-2xl font-semibold">{item.title}</h4>
                      </div>
                    ) : (
                      <h4 className="text-2xl font-semibold mb-2">{item.title}</h4>
                    )}
                    <p className="text-muted-foreground mb-4 leading-relaxed">
                      {item.description}
                    </p>
                    <ul className="space-y-1.5 mb-4">
                      {item.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-center gap-2 text-muted-foreground"
                        >
                          <span className="h-1 w-1 rounded-full bg-primary" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    {item.links && (
                      <div className="flex flex-wrap gap-3">
                        {item.links.map((link) => (
                          <a
                            key={link.url}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary hover:underline"
                          >
                            {link.label} →
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
