# PRD: WSI Cohort Builder (v2)

## Overview

A web application for building, managing, and collaborating on whole slide image (WSI) cohorts. Users can search WSI metadata via an external vector search service, save search results as cohorts, and collaborate with team members.

## Technical Stack

### Core

| Layer | Technology | Notes |
|-------|------------|-------|
| **Monorepo** | Turborepo + pnpm workspaces | Caching, parallel execution |
| **Framework** | TanStack Start (Vite-native) | `@tanstack/react-start` v1.121+ |
| **Build** | Vite 7 + Nitro | Vite-native, no Vinxi |
| **Database** | Cloud SQL PostgreSQL | Managed, scalable |
| **ORM** | Drizzle ORM | Full-stack type safety |
| **Auth** | Auth.js v5 + Microsoft Entra ID | Azure AD SSO |
| **UI** | shadcn/ui + Tailwind CSS v4 | OKLCH colors, CSS-first config |
| **Runtime** | React 19 + React Compiler | Automatic optimizations |
| **Deployment** | Google Cloud Run | Containerized |
| **Infrastructure** | Terraform (GCS backend) | IaC |
| **CI/CD** | Cloud Build + Depot | Runs within GCP VPC |
| **Triggers** | GitHub Actions + WIF | Triggers Cloud Build, no keys |

### Key Dependencies (Updated)

```
# TanStack (Vite-native - NO VINXI)
@tanstack/react-start        # Full-stack framework (replaces @tanstack/start)
@tanstack/react-router       # Type-safe routing
@tanstack/react-query        # Data fetching + caching
@tanstack/react-form         # Form management

# Styling (Tailwind v4)
tailwindcss                  # v4.x - CSS-first configuration
@tailwindcss/vite            # Vite plugin (NOT postcss for Vite projects)
tw-animate-css               # Replaces tailwindcss-animate

# Database
drizzle-orm + drizzle-kit
@google-cloud/cloud-sql-connector

# Auth
@auth/core
```

---

## Repository Structure (Turborepo Monorepo)

```
wsi-cohort-builder/
├── README.md
├── package.json                    # Root workspace config
├── pnpm-workspace.yaml             # pnpm workspace definition
├── turbo.json                      # Turborepo pipeline config
├── .npmrc
├── .gitignore
│
├── apps/
│   └── web/                        # TanStack Start application
│       ├── package.json
│       ├── vite.config.ts          # Vite + TanStack Start plugin
│       ├── tsconfig.json
│       ├── Dockerfile
│       ├── service.yaml            # Cloud Run config
│       └── src/
│           ├── routes/
│           │   ├── __root.tsx
│           │   ├── index.tsx
│           │   ├── login.tsx
│           │   ├── cohorts/
│           │   │   ├── index.tsx
│           │   │   ├── new.tsx
│           │   │   └── $cohortId/
│           │   │       └── index.tsx
│           │   └── search/
│           │       └── index.tsx
│           ├── components/         # App-specific components
│           │   ├── cohort-table.tsx
│           │   ├── search-filters.tsx
│           │   └── slide-preview.tsx
│           ├── lib/
│           │   ├── server/         # Server functions
│           │   │   ├── cohorts.ts
│           │   │   ├── slides.ts
│           │   │   └── search.ts
│           │   ├── auth.ts
│           │   └── auth-client.ts
│           ├── styles/
│           │   └── globals.css     # Imports @repo/ui styles
│           └── entry-server.tsx
│
├── packages/
│   ├── ui/                         # Shared shadcn/ui components
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── components.json         # shadcn/ui config
│   │   └── src/
│   │       ├── index.ts            # Barrel export
│   │       ├── globals.css         # Tailwind v4 theme + shadcn vars
│   │       ├── lib/
│   │       │   └── utils.ts        # cn() helper
│   │       └── components/
│   │           ├── button.tsx
│   │           ├── card.tsx
│   │           ├── dialog.tsx
│   │           ├── dropdown-menu.tsx
│   │           ├── input.tsx
│   │           ├── label.tsx
│   │           ├── select.tsx
│   │           ├── table.tsx
│   │           ├── toast.tsx       # Using sonner
│   │           └── ... (other shadcn components)
│   │
│   ├── db/                         # Drizzle schema + client
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── drizzle.config.ts
│   │   └── src/
│   │       ├── index.ts            # DB client export
│   │       ├── schema/
│   │       │   ├── index.ts
│   │       │   ├── tenants.ts
│   │       │   ├── users.ts
│   │       │   ├── cohorts.ts
│   │       │   ├── slides.ts
│   │       │   └── audit-logs.ts
│   │       ├── relations.ts
│   │       ├── types.ts            # Inferred types
│   │       └── migrations/
│   │
│   ├── validators/                 # Shared Zod schemas
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts
│   │       ├── cohort.ts
│   │       ├── slide.ts
│   │       └── user.ts
│   │
│   ├── typescript-config/          # Shared tsconfig
│   │   ├── package.json
│   │   ├── base.json
│   │   ├── react.json
│   │   └── node.json
│   │
│   └── eslint-config/              # Shared ESLint config
│       ├── package.json
│       └── index.js
│
├── infra/                          # Terraform (unchanged structure)
│   ├── main.tf
│   ├── variables.tf
│   ├── outputs.tf
│   ├── backend.tf
│   └── modules/
│       ├── project/
│       ├── networking/
│       ├── database/
│       ├── secrets/
│       ├── artifact-registry/
│       └── cloud-run/
│
├── .github/
│   └── workflows/
│       ├── ci.yaml                 # Lint, typecheck, test (all packages)
│       ├── infra-plan.yaml
│       ├── infra-apply.yaml
│       ├── app-deploy.yaml
│       └── db-migrate.yaml
│
└── scripts/
    ├── setup-gcp.sh
    └── local-dev.sh
```

---

## Root Configuration Files

### pnpm-workspace.yaml

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

### turbo.json

```json
{
  "$schema": "https://turbo.build/schema.json",
  "ui": "tui",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "inputs": ["$TURBO_DEFAULT$", ".env*"],
      "outputs": [".output/**", "dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true,
      "dependsOn": ["^build"]
    },
    "lint": {
      "dependsOn": ["^build"]
    },
    "typecheck": {
      "dependsOn": ["^build"]
    },
    "db:generate": {
      "cache": false
    },
    "db:migrate": {
      "cache": false
    },
    "db:push": {
      "cache": false
    }
  }
}
```

### Root package.json

```json
{
  "name": "wsi-cohort-builder",
  "private": true,
  "scripts": {
    "dev": "turbo dev",
    "build": "turbo build",
    "lint": "turbo lint",
    "typecheck": "turbo typecheck",
    "db:generate": "turbo db:generate --filter=@repo/db",
    "db:migrate": "turbo db:migrate --filter=@repo/db",
    "db:push": "turbo db:push --filter=@repo/db",
    "format": "prettier --write \"**/*.{ts,tsx,md,json}\"",
    "clean": "turbo clean && rm -rf node_modules"
  },
  "devDependencies": {
    "prettier": "^3.3.0",
    "turbo": "^2.3.0"
  },
  "packageManager": "pnpm@9.14.0",
  "engines": {
    "node": ">=20"
  }
}
```

### .npmrc

```
auto-install-peers=true
strict-peer-dependencies=false
```

---

## Apps

### apps/web/package.json

```json
{
  "name": "@repo/web",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite dev --port 3000",
    "build": "vite build",
    "start": "node .output/server/index.mjs",
    "lint": "eslint . --ext .ts,.tsx",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@auth/core": "^0.37.0",
    "@google-cloud/cloud-sql-connector": "^1.4.0",
    "@repo/db": "workspace:*",
    "@repo/ui": "workspace:*",
    "@repo/validators": "workspace:*",
    "@tanstack/react-form": "^0.40.0",
    "@tanstack/react-query": "^5.62.0",
    "@tanstack/react-router": "^1.123.0",
    "@tanstack/react-start": "^1.123.0",
    "lucide-react": "^0.468.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "sonner": "^1.7.0",
    "zod": "^3.24.0"
  },
  "devDependencies": {
    "@repo/eslint-config": "workspace:*",
    "@repo/typescript-config": "workspace:*",
    "@tailwindcss/vite": "^4.0.0",
    "@types/node": "^22.10.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.7.0",
    "vite": "^6.0.0"
  }
}
```

### apps/web/vite.config.ts

```typescript
// apps/web/vite.config.ts
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import tsConfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  server: {
    port: 3000,
  },
  plugins: [
    tsConfigPaths({
      projects: ['./tsconfig.json'],
    }),
    tailwindcss(),
    tanstackStart({
      target: 'node-server',
      // Nitro config for Cloud Run
      server: {
        preset: 'node-server',
      },
    }),
  ],
  // Enable React Compiler
  esbuild: {
    target: 'esnext',
  },
})
```

### apps/web/tsconfig.json

```json
{
  "extends": "@repo/typescript-config/react.json",
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "~/*": ["./src/*"],
      "@repo/ui": ["../../packages/ui/src"],
      "@repo/db": ["../../packages/db/src"],
      "@repo/validators": ["../../packages/validators/src"]
    },
    "types": ["vite/client"]
  },
  "include": ["src/**/*", "vite.config.ts"],
  "exclude": ["node_modules", ".output"]
}
```

### apps/web/src/styles/globals.css

```css
/* apps/web/src/styles/globals.css */

/* Import shared UI package styles (includes Tailwind + shadcn theme) */
@import "@repo/ui/globals.css";

/* App-specific style overrides (if any) */
```

### apps/web/src/routes/__root.tsx

```tsx
// apps/web/src/routes/__root.tsx
import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from '@tanstack/react-router'
import { Toaster } from 'sonner'

import '~/styles/globals.css'

export const Route = createRootRoute({
  component: RootComponent,
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'WSI Cohort Builder' },
    ],
    links: [
      { rel: 'icon', href: '/favicon.ico' },
    ],
  }),
})

function RootComponent() {
  return (
    <html lang="en" className="h-full">
      <head>
        <HeadContent />
      </head>
      <body className="h-full bg-background text-foreground antialiased">
        <Outlet />
        <Toaster richColors position="bottom-right" />
        <Scripts />
      </body>
    </html>
  )
}
```

### apps/web/src/routes/index.tsx

```tsx
// apps/web/src/routes/index.tsx
import { createFileRoute, redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { getSession } from '~/lib/auth'

const checkAuth = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await getSession()
  return { isAuthenticated: !!session?.user }
})

export const Route = createFileRoute('/')({
  beforeLoad: async () => {
    const { isAuthenticated } = await checkAuth()
    if (!isAuthenticated) {
      throw redirect({ to: '/login' })
    }
    throw redirect({ to: '/cohorts' })
  },
})
```

### apps/web/src/routes/cohorts/index.tsx

```tsx
// apps/web/src/routes/cohorts/index.tsx
import { createFileRoute } from '@tanstack/react-router'
import { getCohorts } from '~/lib/server/cohorts'
import { CohortTable } from '~/components/cohort-table'
import { Button } from '@repo/ui'
import { Plus } from 'lucide-react'
import { Link } from '@tanstack/react-router'

export const Route = createFileRoute('/cohorts/')({
  loader: () => getCohorts(),
  component: CohortsPage,
})

function CohortsPage() {
  // Type is automatically inferred as Cohort[] from getCohorts return type
  const cohorts = Route.useLoaderData()

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Cohorts</h1>
        <Button asChild>
          <Link to="/cohorts/new">
            <Plus className="mr-2 h-4 w-4" />
            New Cohort
          </Link>
        </Button>
      </div>
      
      <CohortTable cohorts={cohorts} />
    </div>
  )
}
```

### apps/web/src/lib/server/cohorts.ts

```typescript
// apps/web/src/lib/server/cohorts.ts
import { createServerFn } from '@tanstack/react-start'
import { eq, desc, and } from 'drizzle-orm'
import { db, cohorts, users, type Cohort, type CohortWithCreator } from '@repo/db'
import { createCohortSchema, updateCohortSchema } from '@repo/validators'
import { getSession } from '~/lib/auth'
import { z } from 'zod'

// GET /api/cohorts - List cohorts for current tenant
export const getCohorts = createServerFn({ method: 'GET' }).handler(
  async (): Promise<CohortWithCreator[]> => {
    const session = await getSession()
    if (!session?.user) {
      throw new Error('Unauthorized')
    }

    const results = await db.query.cohorts.findMany({
      where: eq(cohorts.tenantId, session.user.tenantId),
      orderBy: desc(cohorts.updatedAt),
      with: {
        createdBy: {
          columns: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })

    return results
  }
)

// GET /api/cohorts/:id - Get single cohort
export const getCohort = createServerFn({ method: 'GET' })
  .validator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data }): Promise<CohortWithCreator | null> => {
    const session = await getSession()
    if (!session?.user) {
      throw new Error('Unauthorized')
    }

    const result = await db.query.cohorts.findFirst({
      where: and(
        eq(cohorts.id, data.id),
        eq(cohorts.tenantId, session.user.tenantId)
      ),
      with: {
        createdBy: {
          columns: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        slides: true,
      },
    })

    return result ?? null
  })

// POST /api/cohorts - Create cohort
export const createCohort = createServerFn({ method: 'POST' })
  .validator(createCohortSchema)
  .handler(async ({ data }): Promise<Cohort> => {
    const session = await getSession()
    if (!session?.user) {
      throw new Error('Unauthorized')
    }

    const [result] = await db
      .insert(cohorts)
      .values({
        ...data,
        tenantId: session.user.tenantId,
        createdById: session.user.id,
      })
      .returning()

    return result
  })

// PATCH /api/cohorts/:id - Update cohort
export const updateCohort = createServerFn({ method: 'POST' })
  .validator(updateCohortSchema)
  .handler(async ({ data }): Promise<Cohort> => {
    const session = await getSession()
    if (!session?.user) {
      throw new Error('Unauthorized')
    }

    const { id, ...updates } = data

    const [result] = await db
      .update(cohorts)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(cohorts.id, id),
          eq(cohorts.tenantId, session.user.tenantId)
        )
      )
      .returning()

    if (!result) {
      throw new Error('Cohort not found')
    }

    return result
  })

// DELETE /api/cohorts/:id
export const deleteCohort = createServerFn({ method: 'POST' })
  .validator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data }): Promise<void> => {
    const session = await getSession()
    if (!session?.user) {
      throw new Error('Unauthorized')
    }

    await db
      .delete(cohorts)
      .where(
        and(
          eq(cohorts.id, data.id),
          eq(cohorts.tenantId, session.user.tenantId)
        )
      )
  })
```

---

## Packages

### packages/ui/package.json

```json
{
  "name": "@repo/ui",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "exports": {
    ".": {
      "import": "./src/index.ts",
      "types": "./src/index.ts"
    },
    "./globals.css": "./src/globals.css"
  },
  "scripts": {
    "lint": "eslint . --ext .ts,.tsx",
    "typecheck": "tsc --noEmit",
    "ui:add": "shadcn add"
  },
  "dependencies": {
    "@radix-ui/react-dialog": "^1.1.4",
    "@radix-ui/react-dropdown-menu": "^2.1.4",
    "@radix-ui/react-label": "^2.1.1",
    "@radix-ui/react-select": "^2.1.4",
    "@radix-ui/react-slot": "^1.1.1",
    "@radix-ui/react-toast": "^1.2.4",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "lucide-react": "^0.468.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "sonner": "^1.7.0",
    "tailwind-merge": "^2.6.0"
  },
  "devDependencies": {
    "@repo/eslint-config": "workspace:*",
    "@repo/typescript-config": "workspace:*",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.7.0"
  }
}
```

### packages/ui/components.json

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@repo/ui",
    "utils": "@repo/ui/lib/utils",
    "ui": "@repo/ui/components",
    "lib": "@repo/ui/lib",
    "hooks": "@repo/ui/hooks"
  },
  "iconLibrary": "lucide"
}
```

### packages/ui/src/globals.css (Tailwind v4 + shadcn)

```css
/* packages/ui/src/globals.css */

/* Tailwind v4 - CSS-first configuration */
@import "tailwindcss";

/* Animation library (replaces tailwindcss-animate) */
@import "tw-animate-css";

/* Dark mode variant */
@custom-variant dark (&:is(.dark *));

/* ============================================================================
   THEME TOKENS (shadcn/ui - using OKLCH color space)
   ============================================================================ */

:root {
  /* Base colors */
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);

  /* Card */
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);

  /* Popover */
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.145 0 0);

  /* Primary */
  --primary: oklch(0.205 0 0);
  --primary-foreground: oklch(0.985 0 0);

  /* Secondary */
  --secondary: oklch(0.97 0 0);
  --secondary-foreground: oklch(0.205 0 0);

  /* Muted */
  --muted: oklch(0.97 0 0);
  --muted-foreground: oklch(0.556 0 0);

  /* Accent */
  --accent: oklch(0.97 0 0);
  --accent-foreground: oklch(0.205 0 0);

  /* Destructive */
  --destructive: oklch(0.577 0.245 27.325);
  --destructive-foreground: oklch(0.577 0.245 27.325);

  /* Border, input, ring */
  --border: oklch(0.922 0 0);
  --input: oklch(0.922 0 0);
  --ring: oklch(0.708 0 0);

  /* Charts */
  --chart-1: oklch(0.646 0.222 41.116);
  --chart-2: oklch(0.6 0.118 184.704);
  --chart-3: oklch(0.398 0.07 227.392);
  --chart-4: oklch(0.828 0.189 84.429);
  --chart-5: oklch(0.769 0.188 70.08);

  /* Radius */
  --radius: 0.625rem;

  /* Sidebar */
  --sidebar: oklch(0.985 0 0);
  --sidebar-foreground: oklch(0.145 0 0);
  --sidebar-primary: oklch(0.205 0 0);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.97 0 0);
  --sidebar-accent-foreground: oklch(0.205 0 0);
  --sidebar-border: oklch(0.922 0 0);
  --sidebar-ring: oklch(0.708 0 0);
}

.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);

  --card: oklch(0.145 0 0);
  --card-foreground: oklch(0.985 0 0);

  --popover: oklch(0.145 0 0);
  --popover-foreground: oklch(0.985 0 0);

  --primary: oklch(0.985 0 0);
  --primary-foreground: oklch(0.205 0 0);

  --secondary: oklch(0.269 0 0);
  --secondary-foreground: oklch(0.985 0 0);

  --muted: oklch(0.269 0 0);
  --muted-foreground: oklch(0.708 0 0);

  --accent: oklch(0.269 0 0);
  --accent-foreground: oklch(0.985 0 0);

  --destructive: oklch(0.396 0.141 25.723);
  --destructive-foreground: oklch(0.637 0.237 25.331);

  --border: oklch(0.269 0 0);
  --input: oklch(0.269 0 0);
  --ring: oklch(0.439 0 0);

  --chart-1: oklch(0.488 0.243 264.376);
  --chart-2: oklch(0.696 0.17 162.48);
  --chart-3: oklch(0.769 0.188 70.08);
  --chart-4: oklch(0.627 0.265 303.9);
  --chart-5: oklch(0.645 0.246 16.439);

  --sidebar: oklch(0.205 0 0);
  --sidebar-foreground: oklch(0.985 0 0);
  --sidebar-primary: oklch(0.488 0.243 264.376);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.269 0 0);
  --sidebar-accent-foreground: oklch(0.985 0 0);
  --sidebar-border: oklch(0.269 0 0);
  --sidebar-ring: oklch(0.439 0 0);
}

/* ============================================================================
   TAILWIND v4 THEME CONFIGURATION
   Map CSS variables to Tailwind utilities via @theme
   ============================================================================ */

@theme {
  /* Colors - mapped from CSS variables */
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-ring: var(--sidebar-ring);

  /* Border radius */
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
}

/* ============================================================================
   BASE STYLES
   ============================================================================ */

@layer base {
  * {
    @apply border-border;
  }

  body {
    @apply bg-background text-foreground;
  }
}
```

### packages/ui/src/lib/utils.ts

```typescript
// packages/ui/src/lib/utils.ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

### packages/ui/src/components/button.tsx

```tsx
// packages/ui/src/components/button.tsx
import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../lib/utils'

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground shadow hover:bg-primary/90',
        destructive:
          'bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90',
        outline:
          'border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground',
        secondary:
          'bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-md px-8',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
```

### packages/ui/src/index.ts

```typescript
// packages/ui/src/index.ts

// Utilities
export { cn } from './lib/utils'

// Components
export { Button, buttonVariants, type ButtonProps } from './components/button'
export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent } from './components/card'
export { Dialog, DialogPortal, DialogOverlay, DialogTrigger, DialogClose, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from './components/dialog'
export { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuGroup, DropdownMenuPortal, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuRadioGroup } from './components/dropdown-menu'
export { Input } from './components/input'
export { Label } from './components/label'
export { Select, SelectGroup, SelectValue, SelectTrigger, SelectContent, SelectLabel, SelectItem, SelectSeparator, SelectScrollUpButton, SelectScrollDownButton } from './components/select'
export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption } from './components/table'

// Add more component exports as you add them with `pnpm ui:add`
```

### packages/db/package.json

```json
{
  "name": "@repo/db",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "exports": {
    ".": {
      "import": "./src/index.ts",
      "types": "./src/index.ts"
    }
  },
  "scripts": {
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:push": "drizzle-kit push",
    "db:studio": "drizzle-kit studio",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@google-cloud/cloud-sql-connector": "^1.4.0",
    "drizzle-orm": "^0.38.0",
    "pg": "^8.13.0"
  },
  "devDependencies": {
    "@repo/typescript-config": "workspace:*",
    "@types/pg": "^8.11.0",
    "drizzle-kit": "^0.30.0",
    "typescript": "^5.7.0"
  }
}
```

### packages/db/src/index.ts

```typescript
// packages/db/src/index.ts

// Re-export everything from schema
export * from './schema'

// Re-export relations
export * from './relations'

// Re-export types
export * from './types'

// Export db client
export { db, getDb } from './client'
```

### packages/db/src/schema/index.ts

```typescript
// packages/db/src/schema/index.ts
export * from './tenants'
export * from './users'
export * from './cohorts'
export * from './slides'
export * from './audit-logs'
```

### packages/db/src/schema/tenants.ts

```typescript
// packages/db/src/schema/tenants.ts
import { pgTable, uuid, text, timestamp, jsonb, uniqueIndex } from 'drizzle-orm/pg-core'

export type TenantSettings = {
  allowedDomains?: string[]
  features?: {
    exports?: boolean
    collaboration?: boolean
  }
}

export const tenants = pgTable('tenants', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  domain: text('domain'),
  settings: jsonb('settings').$type<TenantSettings>().default({}),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  domainIdx: uniqueIndex('tenants_domain_idx').on(table.domain),
}))
```

### packages/db/src/schema/users.ts

```typescript
// packages/db/src/schema/users.ts
import { pgTable, uuid, text, timestamp, jsonb, index, uniqueIndex } from 'drizzle-orm/pg-core'
import { tenants } from './tenants'

export type UserPreferences = {
  theme?: 'light' | 'dark' | 'system'
  defaultCohortView?: 'grid' | 'table'
  emailNotifications?: boolean
}

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').references(() => tenants.id).notNull(),
  email: text('email').notNull(),
  name: text('name'),
  image: text('image'),
  microsoftId: text('microsoft_id').unique(),
  role: text('role', { enum: ['admin', 'member', 'viewer'] }).notNull().default('member'),
  preferences: jsonb('preferences').$type<UserPreferences>().default({}),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  tenantIdx: index('users_tenant_idx').on(table.tenantId),
  emailIdx: index('users_email_idx').on(table.email),
  microsoftIdx: uniqueIndex('users_microsoft_idx').on(table.microsoftId),
}))
```

### packages/db/src/schema/cohorts.ts

```typescript
// packages/db/src/schema/cohorts.ts
import { pgTable, uuid, text, timestamp, jsonb, boolean, integer, index } from 'drizzle-orm/pg-core'
import { tenants } from './tenants'
import { users } from './users'

export type CohortSearchQuery = {
  query?: string
  filters?: Record<string, unknown>
  savedAt?: string
}

export const cohorts = pgTable('cohorts', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').references(() => tenants.id).notNull(),
  createdById: uuid('created_by_id').references(() => users.id).notNull(),
  name: text('name').notNull(),
  description: text('description'),
  searchQuery: jsonb('search_query').$type<CohortSearchQuery>(),
  isPublic: boolean('is_public').default(false),
  isArchived: boolean('is_archived').default(false),
  slideCount: integer('slide_count').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  tenantIdx: index('cohorts_tenant_idx').on(table.tenantId),
  createdByIdx: index('cohorts_created_by_idx').on(table.createdById),
  tenantPublicIdx: index('cohorts_tenant_public_idx').on(table.tenantId, table.isPublic),
}))
```

### packages/db/src/schema/slides.ts

```typescript
// packages/db/src/schema/slides.ts
import { pgTable, uuid, text, timestamp, jsonb, index, uniqueIndex } from 'drizzle-orm/pg-core'
import { cohorts } from './cohorts'
import { users } from './users'

export type SlideMetadata = {
  dimensions?: { width: number; height: number }
  magnification?: number
  stain?: string
  tissue?: string
  diagnosis?: string
  [key: string]: unknown
}

export const cohortSlides = pgTable('cohort_slides', {
  id: uuid('id').primaryKey().defaultRandom(),
  cohortId: uuid('cohort_id').references(() => cohorts.id, { onDelete: 'cascade' }).notNull(),
  externalSlideId: text('external_slide_id').notNull(),
  addedById: uuid('added_by_id').references(() => users.id).notNull(),
  thumbnailUrl: text('thumbnail_url'),
  metadata: jsonb('metadata').$type<SlideMetadata>().default({}),
  notes: text('notes'),
  position: integer('position').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  cohortIdx: index('cohort_slides_cohort_idx').on(table.cohortId),
  externalIdx: index('cohort_slides_external_idx').on(table.externalSlideId),
  cohortExternalUnique: uniqueIndex('cohort_slides_cohort_external_unique').on(table.cohortId, table.externalSlideId),
}))
```

### packages/db/src/schema/audit-logs.ts

```typescript
// packages/db/src/schema/audit-logs.ts
import { pgTable, uuid, text, timestamp, jsonb, index } from 'drizzle-orm/pg-core'
import { tenants } from './tenants'
import { users } from './users'

export type AuditLogDetails = Record<string, unknown>

export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').references(() => tenants.id).notNull(),
  userId: uuid('user_id').references(() => users.id),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: uuid('entity_id'),
  details: jsonb('details').$type<AuditLogDetails>(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  tenantIdx: index('audit_logs_tenant_idx').on(table.tenantId),
  userIdx: index('audit_logs_user_idx').on(table.userId),
  entityIdx: index('audit_logs_entity_idx').on(table.entityType, table.entityId),
  createdAtIdx: index('audit_logs_created_at_idx').on(table.createdAt),
}))
```

### packages/db/src/relations.ts

```typescript
// packages/db/src/relations.ts
import { relations } from 'drizzle-orm'
import { tenants } from './schema/tenants'
import { users } from './schema/users'
import { cohorts } from './schema/cohorts'
import { cohortSlides } from './schema/slides'
import { auditLogs } from './schema/audit-logs'

export const tenantsRelations = relations(tenants, ({ many }) => ({
  users: many(users),
  cohorts: many(cohorts),
  auditLogs: many(auditLogs),
}))

export const usersRelations = relations(users, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [users.tenantId],
    references: [tenants.id],
  }),
  createdCohorts: many(cohorts),
  addedSlides: many(cohortSlides),
  auditLogs: many(auditLogs),
}))

export const cohortsRelations = relations(cohorts, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [cohorts.tenantId],
    references: [tenants.id],
  }),
  createdBy: one(users, {
    fields: [cohorts.createdById],
    references: [users.id],
  }),
  slides: many(cohortSlides),
}))

export const cohortSlidesRelations = relations(cohortSlides, ({ one }) => ({
  cohort: one(cohorts, {
    fields: [cohortSlides.cohortId],
    references: [cohorts.id],
  }),
  addedBy: one(users, {
    fields: [cohortSlides.addedById],
    references: [users.id],
  }),
}))

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  tenant: one(tenants, {
    fields: [auditLogs.tenantId],
    references: [tenants.id],
  }),
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}))
```

### packages/db/src/types.ts

```typescript
// packages/db/src/types.ts
import type { InferSelectModel, InferInsertModel } from 'drizzle-orm'
import { tenants } from './schema/tenants'
import { users } from './schema/users'
import { cohorts } from './schema/cohorts'
import { cohortSlides } from './schema/slides'
import { auditLogs } from './schema/audit-logs'

// Tenant types
export type Tenant = InferSelectModel<typeof tenants>
export type NewTenant = InferInsertModel<typeof tenants>

// User types
export type User = InferSelectModel<typeof users>
export type NewUser = InferInsertModel<typeof users>

// Cohort types
export type Cohort = InferSelectModel<typeof cohorts>
export type NewCohort = InferInsertModel<typeof cohorts>

// Extended types with relations
export type CohortWithCreator = Cohort & {
  createdBy: Pick<User, 'id' | 'name' | 'email' | 'image'>
}

export type CohortWithSlides = CohortWithCreator & {
  slides: CohortSlide[]
}

// Slide types
export type CohortSlide = InferSelectModel<typeof cohortSlides>
export type NewCohortSlide = InferInsertModel<typeof cohortSlides>

// Audit log types
export type AuditLog = InferSelectModel<typeof auditLogs>
export type NewAuditLog = InferInsertModel<typeof auditLogs>
```

### packages/db/src/client.ts

```typescript
// packages/db/src/client.ts
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { Connector, IpAddressTypes } from '@google-cloud/cloud-sql-connector'
import * as schema from './schema'
import * as relations from './relations'

let db: ReturnType<typeof drizzle<typeof schema & typeof relations>>

export async function getDb() {
  if (db) return db

  const isProduction = process.env.NODE_ENV === 'production'
  
  let pool: Pool

  if (isProduction && process.env.DB_INSTANCE_CONNECTION_NAME) {
    // Cloud Run with Cloud SQL connector (IAM auth)
    const connector = new Connector()
    const clientOpts = await connector.getOptions({
      instanceConnectionName: process.env.DB_INSTANCE_CONNECTION_NAME!,
      ipType: IpAddressTypes.PRIVATE,
      authType: 'IAM',
    })

    pool = new Pool({
      ...clientOpts,
      user: process.env.DB_USER,
      database: process.env.DB_NAME,
    })
  } else {
    // Local development
    pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'wsi_cohort_builder',
    })
  }

  db = drizzle(pool, { 
    schema: { ...schema, ...relations },
  })

  return db
}

export { db }
```

### packages/db/drizzle.config.ts

```typescript
// packages/db/drizzle.config.ts
import type { Config } from 'drizzle-kit'

export default {
  schema: './src/schema/index.ts',
  out: './src/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USER!,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME!,
  },
} satisfies Config
```

### packages/validators/package.json

```json
{
  "name": "@repo/validators",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "exports": {
    ".": {
      "import": "./src/index.ts",
      "types": "./src/index.ts"
    }
  },
  "scripts": {
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "zod": "^3.24.0"
  },
  "devDependencies": {
    "@repo/typescript-config": "workspace:*",
    "typescript": "^5.7.0"
  }
}
```

### packages/validators/src/index.ts

```typescript
// packages/validators/src/index.ts
export * from './cohort'
export * from './slide'
export * from './user'
```

### packages/validators/src/cohort.ts

```typescript
// packages/validators/src/cohort.ts
import { z } from 'zod'

export const createCohortSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  description: z.string().max(2000).optional(),
  isPublic: z.boolean().default(false),
  searchQuery: z.object({
    query: z.string().optional(),
    filters: z.record(z.unknown()).optional(),
    savedAt: z.string().optional(),
  }).optional(),
})

export const updateCohortSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(255).optional(),
  description: z.string().max(2000).optional().nullable(),
  isPublic: z.boolean().optional(),
  isArchived: z.boolean().optional(),
  searchQuery: z.object({
    query: z.string().optional(),
    filters: z.record(z.unknown()).optional(),
    savedAt: z.string().optional(),
  }).optional().nullable(),
})

export const cohortListParamsSchema = z.object({
  search: z.string().optional(),
  isArchived: z.boolean().optional(),
  limit: z.number().min(1).max(100).default(50),
  offset: z.number().min(0).default(0),
})

export type CreateCohortInput = z.infer<typeof createCohortSchema>
export type UpdateCohortInput = z.infer<typeof updateCohortSchema>
export type CohortListParams = z.infer<typeof cohortListParamsSchema>
```

### packages/validators/src/slide.ts

```typescript
// packages/validators/src/slide.ts
import { z } from 'zod'

export const addSlidesToCohortSchema = z.object({
  cohortId: z.string().uuid(),
  slides: z.array(z.object({
    externalSlideId: z.string().min(1),
    thumbnailUrl: z.string().url().optional(),
    metadata: z.record(z.unknown()).optional(),
    notes: z.string().max(2000).optional(),
  })).min(1).max(100),
})

export const updateSlideSchema = z.object({
  id: z.string().uuid(),
  notes: z.string().max(2000).optional().nullable(),
  position: z.number().int().min(0).optional(),
})

export const removeSlideSchema = z.object({
  id: z.string().uuid(),
  cohortId: z.string().uuid(),
})

export type AddSlidesToCohortInput = z.infer<typeof addSlidesToCohortSchema>
export type UpdateSlideInput = z.infer<typeof updateSlideSchema>
export type RemoveSlideInput = z.infer<typeof removeSlideSchema>
```

### packages/validators/src/user.ts

```typescript
// packages/validators/src/user.ts
import { z } from 'zod'

export const updateUserPreferencesSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).optional(),
  defaultCohortView: z.enum(['grid', 'table']).optional(),
  emailNotifications: z.boolean().optional(),
})

export type UpdateUserPreferencesInput = z.infer<typeof updateUserPreferencesSchema>
```

### packages/typescript-config/package.json

```json
{
  "name": "@repo/typescript-config",
  "version": "0.1.0",
  "private": true,
  "files": ["*.json"]
}
```

### packages/typescript-config/base.json

```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "compilerOptions": {
    "strict": true,
    "strictNullChecks": true,
    "noUncheckedIndexedAccess": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "moduleResolution": "bundler",
    "module": "ESNext",
    "target": "ES2022",
    "lib": ["ES2022"],
    "declaration": true,
    "declarationMap": true,
    "isolatedModules": true,
    "verbatimModuleSyntax": true,
    "resolveJsonModule": true
  },
  "exclude": ["node_modules"]
}
```

### packages/typescript-config/react.json

```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "extends": "./base.json",
  "compilerOptions": {
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "jsx": "react-jsx",
    "noEmit": true
  }
}
```

### packages/typescript-config/node.json

```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "extends": "./base.json",
  "compilerOptions": {
    "lib": ["ES2022"],
    "module": "NodeNext",
    "moduleResolution": "NodeNext"
  }
}
```

---

## CI/CD Architecture

The CI/CD pipeline is designed for enterprise security - all builds and deployments run within GCP, not on GitHub runners:

1. **GitHub Actions** - Triggers only, runs type checking locally
2. **Cloud Build** - Builds Docker images and deploys within GCP VPC
3. **Depot** (optional) - Fast Docker builds on dedicated infrastructure

### .github/workflows/ci.yaml

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  # Local checks that don't need GCP access
  lint-and-typecheck:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup pnpm
        uses: pnpm/action-setup@v4
        with:
          version: 9

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: "pnpm"

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Type check
        run: pnpm typecheck

  # Trigger Cloud Build for builds and deployment
  trigger-cloud-build:
    runs-on: ubuntu-latest
    needs: lint-and-typecheck
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'

    permissions:
      contents: read
      id-token: write

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Authenticate to Google Cloud
        uses: google-github-actions/auth@v2
        with:
          workload_identity_provider: projects/${{ vars.PROJECT_NUMBER }}/locations/global/workloadIdentityPools/github-pool/providers/github-provider
          service_account: github-deployer@${{ vars.PROJECT_ID }}.iam.gserviceaccount.com

      - name: Trigger Cloud Build
        run: |
          gcloud builds submit \
            --config=cloudbuild.yaml \
            --substitutions=COMMIT_SHA=${{ github.sha }},BRANCH_NAME=${{ github.ref_name }}
```

### cloudbuild.yaml (runs in GCP)

```yaml
# Cloud Build configuration - runs entirely within GCP VPC
substitutions:
  _REGION: us-central1
  _REPOSITORY: wsi-cohort-builder
  _SERVICE_NAME: wsi-cohort-builder

options:
  logging: CLOUD_LOGGING_ONLY
  # For private pool VPC access:
  # pool:
  #   name: 'projects/$PROJECT_ID/locations/$_REGION/workerPools/private-pool'

steps:
  # Install and type check
  - name: "node:20-alpine"
    id: install
    entrypoint: sh
    args:
      - -c
      - |
        corepack enable
        corepack prepare pnpm@9.14.0 --activate
        pnpm install --frozen-lockfile
        pnpm typecheck

  # Build Docker image (or use Depot for faster builds)
  - name: "gcr.io/cloud-builders/docker"
    id: docker-build
    args:
      - build
      - -t
      - ${_REGION}-docker.pkg.dev/$PROJECT_ID/${_REPOSITORY}/${_SERVICE_NAME}:${COMMIT_SHA}
      - -t
      - ${_REGION}-docker.pkg.dev/$PROJECT_ID/${_REPOSITORY}/${_SERVICE_NAME}:latest
      - -f
      - apps/web/Dockerfile
      - .
    waitFor: ["install"]

  # Push to Artifact Registry
  - name: "gcr.io/cloud-builders/docker"
    id: docker-push
    args: ["push", "--all-tags", "${_REGION}-docker.pkg.dev/$PROJECT_ID/${_REPOSITORY}/${_SERVICE_NAME}"]
    waitFor: ["docker-build"]

  # Deploy to Cloud Run
  - name: "gcr.io/google.com/cloudsdktool/cloud-sdk"
    id: deploy
    entrypoint: gcloud
    args:
      - run
      - deploy
      - ${_SERVICE_NAME}
      - --image=${_REGION}-docker.pkg.dev/$PROJECT_ID/${_REPOSITORY}/${_SERVICE_NAME}:${COMMIT_SHA}
      - --region=${_REGION}
      - --platform=managed
    waitFor: ["docker-push"]

images:
  - "${_REGION}-docker.pkg.dev/$PROJECT_ID/${_REPOSITORY}/${_SERVICE_NAME}"

timeout: "1200s"
```

### Using Depot for Faster Builds

For faster Docker builds, use Depot with Cloud Build:

```yaml
# cloudbuild-depot.yaml
steps:
  - name: "ghcr.io/depot/cli:latest"
    id: depot-build
    args:
      - build
      - --project=${_DEPOT_PROJECT_ID}
      - --push
      - -t
      - ${_REGION}-docker.pkg.dev/$PROJECT_ID/${_REPOSITORY}/${_SERVICE_NAME}:${COMMIT_SHA}
      - -f
      - apps/web/Dockerfile
      - .
    env:
      - "DEPOT_TOKEN=${_DEPOT_TOKEN}"
```

---

## Docker Configuration

### apps/web/Dockerfile

```dockerfile
# Build stage - uses full monorepo
FROM node:20-alpine AS builder

RUN corepack enable && corepack prepare pnpm@9.14.0 --activate

WORKDIR /app

# Copy workspace files
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY apps/web/package.json ./apps/web/
COPY packages/ui/package.json ./packages/ui/
COPY packages/db/package.json ./packages/db/
COPY packages/validators/package.json ./packages/validators/
COPY packages/typescript-config/package.json ./packages/typescript-config/

# Install all dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build all packages (db, validators, ui) then web app
ENV NODE_ENV=production
RUN pnpm build --filter=@repo/web

# Runner stage - minimal runtime
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 app

# Copy built application from apps/web
COPY --from=builder /app/apps/web/.output ./.output
COPY --from=builder /app/apps/web/package.json ./

USER app

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", ".output/server/index.mjs"]
```

### apps/web/service.yaml

```yaml
# apps/web/service.yaml
apiVersion: serving.knative.dev/v1
kind: Service
metadata:
  name: wsi-cohort-builder
  labels:
    cloud.googleapis.com/location: us-central1
spec:
  template:
    metadata:
      annotations:
        autoscaling.knative.dev/minScale: "0"
        autoscaling.knative.dev/maxScale: "10"
        run.googleapis.com/cpu-throttling: "false"
        run.googleapis.com/vpc-access-connector: projects/PROJECT_ID/locations/us-central1/connectors/cloudrun-connector
        run.googleapis.com/vpc-access-egress: private-ranges-only
    spec:
      serviceAccountName: wsi-cohort-builder-app@PROJECT_ID.iam.gserviceaccount.com
      containerConcurrency: 80
      timeoutSeconds: 300
      containers:
        - image: us-central1-docker.pkg.dev/PROJECT_ID/wsi-cohort-builder/wsi-cohort-builder:latest
          ports:
            - containerPort: 3000
          resources:
            limits:
              cpu: "2"
              memory: 2Gi
          env:
            - name: NODE_ENV
              value: production
            - name: DB_INSTANCE_CONNECTION_NAME
              value: PROJECT_ID:us-central1:wsi-cohort-builder
            - name: DB_NAME
              value: wsi_cohort_builder
            - name: DB_USER
              value: wsi-cohort-builder-app@PROJECT_ID.iam
            - name: AUTH_URL
              value: https://YOUR_CLOUD_RUN_URL
            - name: AUTH_SECRET
              valueFrom:
                secretKeyRef:
                  name: auth-secret
                  key: latest
            - name: MICROSOFT_CLIENT_ID
              valueFrom:
                secretKeyRef:
                  name: microsoft-client-id
                  key: latest
            - name: MICROSOFT_CLIENT_SECRET
              valueFrom:
                secretKeyRef:
                  name: microsoft-client-secret
                  key: latest
            - name: MICROSOFT_TENANT_ID
              value: common
```

---

## Full-Stack Type Safety Flow

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                          SINGLE SOURCE OF TRUTH                               │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                               │
│  packages/db/src/schema/cohorts.ts                                           │
│  ┌─────────────────────────────────────────────────────────────────────────┐ │
│  │ export const cohorts = pgTable('cohorts', {                             │ │
│  │   id: uuid('id').primaryKey(),                                          │ │
│  │   name: text('name').notNull(),                                         │ │
│  │   ...                                                                    │ │
│  │ })                                                                       │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
│                                    │                                          │
│                                    ▼                                          │
│  packages/db/src/types.ts                                                    │
│  ┌─────────────────────────────────────────────────────────────────────────┐ │
│  │ export type Cohort = InferSelectModel<typeof cohorts>                   │ │
│  │ export type NewCohort = InferInsertModel<typeof cohorts>                │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
│                                    │                                          │
│                                    ▼                                          │
│  packages/validators/src/cohort.ts                                           │
│  ┌─────────────────────────────────────────────────────────────────────────┐ │
│  │ export const createCohortSchema = z.object({                            │ │
│  │   name: z.string().min(1).max(255),                                     │ │
│  │   ...                                                                    │ │
│  │ })                                                                       │ │
│  │ export type CreateCohortInput = z.infer<typeof createCohortSchema>      │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
│                                    │                                          │
│                                    ▼                                          │
│  apps/web/src/lib/server/cohorts.ts                                          │
│  ┌─────────────────────────────────────────────────────────────────────────┐ │
│  │ export const getCohorts = createServerFn({ method: 'GET' })             │ │
│  │   .handler(async (): Promise<CohortWithCreator[]> => { ... })           │ │
│  │                                                                          │ │
│  │ export const createCohort = createServerFn({ method: 'POST' })          │ │
│  │   .validator(createCohortSchema)                                        │ │
│  │   .handler(async ({ data }): Promise<Cohort> => { ... })                │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
│                                    │                                          │
│                                    ▼                                          │
│  apps/web/src/routes/cohorts/index.tsx                                       │
│  ┌─────────────────────────────────────────────────────────────────────────┐ │
│  │ export const Route = createFileRoute('/cohorts/')({                     │ │
│  │   loader: () => getCohorts(),  // Return type inferred                  │ │
│  │   component: CohortsPage,                                               │ │
│  │ })                                                                       │ │
│  │                                                                          │ │
│  │ function CohortsPage() {                                                │ │
│  │   const cohorts = Route.useLoaderData()                                 │ │
│  │   // ✓ cohorts is typed as CohortWithCreator[]                         │ │
│  │   // ✓ Full autocomplete: cohorts[0].name, cohorts[0].createdBy.email  │ │
│  │   // ✓ Compile-time error if you access cohorts[0].nonExistent         │ │
│  │ }                                                                        │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                               │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## Local Development Setup

### Prerequisites

```bash
# Required tools
node >= 20
pnpm >= 9
docker (for local PostgreSQL)
gcloud CLI (for production deployment)
terraform >= 1.5
```

### Quick Start

```bash
# 1. Clone and install
git clone https://github.com/your-org/wsi-cohort-builder.git
cd wsi-cohort-builder
pnpm install

# 2. Start local database
docker compose up -d

# 3. Set up environment variables
cp apps/web/.env.example apps/web/.env.local
# Edit .env.local with your values

# 4. Generate and run migrations
pnpm db:generate
pnpm db:push

# 5. Start development
pnpm dev
```

### docker-compose.yaml (root)

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    ports:
      - '5432:5432'
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: wsi_cohort_builder
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

---

## Success Criteria

- [ ] Turborepo builds all packages in correct dependency order
- [ ] pnpm workspace dependencies resolve correctly
- [ ] Tailwind v4 theme variables work in both light/dark modes
- [ ] shadcn/ui components render correctly from shared package
- [ ] Types flow from DB schema → validators → server functions → UI
- [ ] Hot reload works across package boundaries in dev mode
- [ ] Production Docker build completes successfully
- [ ] GitHub Actions CI passes all checks
- [ ] Cloud Run deployment works with Workload Identity Federation
- [ ] Auth.js + Microsoft Entra ID SSO functions correctly
- [ ] Database migrations run successfully in production

---

## Migration Notes from v1 PRD

### Breaking Changes

1. **Package rename**: `@tanstack/start` → `@tanstack/react-start`
2. **Build system**: `vinxi dev/build` → `vite dev/build`
3. **Config file**: `app.config.ts` → `vite.config.ts` with `tanstackStart()` plugin
4. **Directory**: `./app` → `./src` (Vite-native convention)
5. **Output**: `node .output/server/index.mjs` for production start
6. **Tailwind**: Config file → CSS-first `@theme` directive
7. **Colors**: HSL → OKLCH color space
8. **Animations**: `tailwindcss-animate` → `tw-animate-css`

### Preserved Patterns

- Drizzle ORM schema definitions (unchanged)
- Server functions pattern (`createServerFn`)
- Auth.js configuration
- Terraform infrastructure
- GitHub Actions with WIF
- Cloud Run deployment model
