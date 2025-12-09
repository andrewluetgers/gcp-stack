# CLAUDE.md - AI Assistant Guide

## Project Overview

**WSI Cohort Builder** - A web application for building, managing, and collaborating on whole slide image (WSI) cohorts. Built as a **TanStack Start + GCP monorepo** using pnpm workspaces and Turborepo.

## Quick Commands

```bash
pnpm install          # Install all dependencies
pnpm dev              # Start dev server (usually :3000, checks +1 if in use)
pnpm build            # Build all packages
pnpm typecheck        # Type-check all packages
pnpm format           # Format with Prettier

# Database commands (requires local PostgreSQL via Docker)
pnpm db:generate      # Generate Drizzle migrations
pnpm db:migrate       # Run migrations
pnpm db:push          # Push schema to DB (dev only)
pnpm db:studio        # Open Drizzle Studio

# Local development
docker compose up -d  # Start PostgreSQL
docker compose down   # Stop PostgreSQL
```

> **Important:** Always use `pnpm` instead of npm/npx. For running packages, use `pnpm dlx` instead of `npx`.

## Tech Stack

| Layer | Technology | Notes |
|-------|------------|-------|
| **Framework** | TanStack Start v1.139+ | SSR with Vite 7 (no Vinxi) |
| **Routing** | TanStack Router | File-based routing in `src/routes/` |
| **Data** | TanStack React Query | Client caching + server functions |
| **Database** | Cloud SQL PostgreSQL + Drizzle ORM | Full-stack type safety |
| **Auth** | Custom JWT + bcrypt | (Microsoft Entra ID planned) |
| **UI** | shadcn/ui + Tailwind v4 | OKLCH colors, CSS-first |
| **Build** | Vite 7 + Turborepo | Parallel builds, caching |
| **Deployment** | Google Cloud Run | Containerized via Docker |
| **CI/CD** | Cloud Build + Depot | Triggered by GitHub Actions |
| **Infrastructure** | Terraform | In `infra/` directory |

## Monorepo Structure

```
gcp-stack/
├── apps/
│   └── web/                        # TanStack Start SSR app
│       ├── src/
│       │   ├── routes/             # File-based routes (TanStack Router)
│       │   │   ├── __root.tsx      # Root layout (wraps all routes)
│       │   │   ├── index.tsx       # Home page /
│       │   │   ├── search.tsx      # /search
│       │   │   └── cohorts/
│       │   │       ├── index.tsx   # /cohorts
│       │   │       ├── new.tsx     # /cohorts/new
│       │   │       └── $cohortId.tsx # /cohorts/:id (dynamic)
│       │   ├── hooks/              # Custom React hooks
│       │   │   └── use-theme.tsx   # Theme provider + hook
│       │   ├── components/         # App-specific components (empty)
│       │   ├── lib/
│       │   │   ├── auth.ts         # JWT auth utilities
│       │   │   └── server/         # Server functions
│       │   │       ├── auth.ts     # login/register endpoints
│       │   │       └── cohorts.ts  # CRUD for cohorts
│       │   └── styles/
│       │       └── globals.css     # Imports @repo/ui/globals.css
│       ├── router.tsx              # Router config with QueryClient
│       ├── routeTree.gen.ts        # Auto-generated route tree
│       ├── vite.config.ts          # Vite + TanStack Start plugin
│       ├── Dockerfile              # Production container
│       └── service.yaml            # Cloud Run config
│
├── packages/
│   ├── ui/                         # Shared shadcn/ui components
│   │   └── src/
│   │       ├── components/         # button, card, dropdown-menu, theme-toggle
│   │       ├── lib/utils.ts        # cn() helper
│   │       ├── globals.css         # Tailwind v4 theme + shadcn vars
│   │       └── index.ts            # Barrel export
│   │
│   ├── db/                         # Drizzle schema + client
│   │   └── src/
│   │       ├── schema/             # tenants, users, cohorts, slides, audit-logs
│   │       ├── relations.ts        # Drizzle relations
│   │       ├── types.ts            # Inferred types from schema
│   │       ├── client.ts           # DB connection (Cloud SQL + local)
│   │       └── index.ts            # Re-exports all
│   │
│   └── validators/                 # Shared Zod schemas
│       └── src/
│           ├── cohort.ts           # createCohortSchema, updateCohortSchema
│           ├── slide.ts            # addSlidesToCohortSchema
│           └── user.ts             # updateUserPreferencesSchema
│
├── tooling/
│   └── typescript/                 # Shared TS configs
│       ├── base.json               # Strict settings
│       ├── react.json              # Extends base + JSX
│       └── node.json               # Extends base for Node packages
│
├── infra/                          # Terraform IaC
│   ├── main.tf                     # Root module
│   ├── modules/                    # cloud-run, database, secrets, etc.
│   └── backend.tf                  # GCS backend config
│
├── turbo.json                      # Turborepo pipeline
├── docker-compose.yaml             # Local PostgreSQL
├── cloudbuild.yaml                 # Cloud Build config
└── gcp-stack-prd.md               # Full PRD with code examples
```

## Path Aliases

| Alias | Maps To | Used In |
|-------|---------|---------|
| `~/` | `apps/web/src/` | Web app only |
| `@repo/ui` | `packages/ui/src` | All packages |
| `@repo/ui/*` | `packages/ui/src/*` | Deep imports (e.g., `@repo/ui/components/theme-toggle`) |
| `@repo/db` | `packages/db/src` | All packages |
| `@repo/validators` | `packages/validators/src` | All packages |

## Key Patterns

### Server Functions (TanStack Start)

```typescript
// apps/web/src/lib/server/cohorts.ts
import { createServerFn } from "@tanstack/react-start";
import { requireAuth } from "../auth";
import type { Cohort } from "@repo/db";

export const getCohorts = createServerFn({ method: "GET" })
  .handler(async (): Promise<Cohort[]> => {
    await requireAuth();
    // DB operations here
    return [];
  });

// With validation
export const createCohort = createServerFn({ method: "POST" })
  .inputValidator((d: CreateCohortInput) => d)
  .handler(async ({ data }): Promise<Cohort> => {
    await requireAuth();
    // Use data from validated input
  });
```

### Route Loaders

```typescript
// apps/web/src/routes/cohorts/index.tsx
import { createFileRoute } from "@tanstack/react-router";
import { getCohorts } from "~/lib/server/cohorts";

export const Route = createFileRoute("/cohorts/")({
  loader: () => getCohorts(),
  component: CohortsPage,
});

function CohortsPage() {
  const cohorts = Route.useLoaderData(); // Typed automatically
  // ...
}
```

### Root Route Context (QueryClient)

```typescript
// apps/web/src/routes/__root.tsx
import { createRootRouteWithContext } from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  component: RootComponent,
  head: () => ({ /* meta, links */ }),
});
```

### Adding shadcn/ui Components

```bash
cd packages/ui
pnpm ui:add <component-name>
# Then export from packages/ui/src/index.ts
```

### Theme System

- **Provider:** `apps/web/src/hooks/use-theme.tsx` - ThemeProvider wraps app in `router.tsx`
- **Toggle:** `packages/ui/src/components/theme-toggle.tsx` - Dropdown with light/dark/system
- **CSS Variables:** `packages/ui/src/globals.css` - OKLCH colors for light/dark

## Authentication

Current implementation uses **JWT tokens** with bcrypt password hashing:

```typescript
// Get session in server functions
import { requireAuth, getSession } from "~/lib/auth";

// requireAuth() throws if not authenticated
const session = await requireAuth();

// getSession() returns null if not authenticated
const session = await getSession();

// In development without AUTH_SECRET, returns mock session:
// { user: { id: "dev-user-id", email: "dev@example.com", ... } }
```

Session type:
```typescript
interface Session {
  user: {
    id: string;
    tenantId: string;
    email: string;
    name?: string | null;
    role: "admin" | "member" | "viewer";
  };
}
```

## Database Schema

Key tables in `packages/db/src/schema/`:

- **tenants** - Multi-tenant support (id, name, slug, domain)
- **users** - Users with passwordHash, tenantId, role
- **cohorts** - Slide collections (tenantId, createdById, searchQuery)
- **cohortSlides** - Many-to-many: cohorts ↔ external slides
- **auditLogs** - Activity tracking

Types are inferred via Drizzle:
```typescript
import type { Cohort, CohortWithCreator, User } from "@repo/db";
```

## Tailwind v4 (CSS-First)

- **Config:** Via `@theme inline` block in `packages/ui/src/globals.css`
- **Colors:** OKLCH color space for perceptual uniformity
- **Dark mode:** `@custom-variant dark (&:is(.dark *));`
- **Animations:** `tw-animate-css` (replaces `tailwindcss-animate`)

The web app imports UI styles:
```css
/* apps/web/src/styles/globals.css */
@import "@repo/ui/globals.css";
@source "../../../../packages/ui/src/**/*.tsx";
@source "../**/*.tsx";
```

## Common Issues & Solutions

### Port Already in Use
Vite auto-increments port if 3000 is busy. Check terminal output for actual port.

### Types Not Resolving
Run `pnpm typecheck` to verify. Turborepo caches results - use `pnpm clean` if stale.

### Route Tree Out of Sync
The `routeTree.gen.ts` is auto-generated by TanStack Router. If routes seem wrong, restart dev server.

### Database Connection
Ensure Docker is running: `docker compose up -d`
Check env vars match docker-compose.yaml defaults.

## GCP Infrastructure Status

Terraform modules are set up in `infra/` for:
- Cloud Run service
- Cloud SQL PostgreSQL
- Artifact Registry
- Secrets Manager
- VPC networking
- GitHub Workload Identity Federation

See `gcp-stack-prd.md` for full deployment details.

## Code Style

- **Formatting:** Prettier with Tailwind plugin
- **Quotes:** Double quotes
- **Semicolons:** Yes
- **Imports:** Use path aliases (`~/`, `@repo/*`)
- **Types:** Prefer Drizzle-inferred types, Zod for runtime validation

## Best Practices

1. **Components** - Build reusable ones in `packages/ui`, app-specific in `apps/web/src/components`
2. **Data fetching** - Use server functions + route loaders, not useEffect
3. **Forms** - TanStack Form with Zod validators from `@repo/validators`
4. **Styling** - Tailwind utilities first, extract to components if repeated
5. **Types** - Let Drizzle infer from schema, don't manually duplicate

## Reference

- **Full PRD:** `gcp-stack-prd.md` - Detailed code examples for all patterns
- **TanStack Start:** https://tanstack.com/start
- **TanStack Router:** https://tanstack.com/router
- **Drizzle ORM:** https://orm.drizzle.team
- **shadcn/ui:** https://ui.shadcn.com
- **Tailwind v4:** https://tailwindcss.com
