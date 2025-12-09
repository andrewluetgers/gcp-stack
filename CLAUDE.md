# CLAUDE.md - Project Guide for Claude Code

## Project Overview

This is a **TanStack Start + Convex monorepo** called `hybrid-search-app`. It uses pnpm workspaces and Turborepo for orchestration.

## Quick Commands

```bash
pnpm install          # Install all dependencies
pnpm dev              # Start all apps (web + convex)
pnpm dev:web          # Start only web app (port 3000)
pnpm dev:convex       # Start only Convex backend
pnpm build            # Build all apps
pnpm typecheck        # Type-check all packages
pnpm lint             # Lint all packages
pnpm format           # Format with Prettier
pnpm convex:deploy    # Deploy Convex to production
```

**Important:** Always use `pnpm` instead of npm/npx. For running packages, use `pnpm dlx` instead of `npx`.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend Framework | TanStack Start (SSR) |
| Routing | TanStack Router (file-based) |
| Data Fetching | TanStack React Query |
| Backend/Database | Convex (real-time) |
| UI Components | shadcn/ui (New York style) |
| Styling | Tailwind CSS v4 |
| Build Tool | Vite + Turborepo |
| Language | TypeScript (strict) |

## Monorepo Structure

```
hybrid-search-app/
├── apps/
│   └── web/                    # TanStack Start SSR app
│       ├── app/
│       │   ├── routes/         # File-based routes
│       │   ├── hooks/          # Custom React hooks
│       │   ├── components/     # App-specific components
│       │   ├── lib/            # App utilities
│       │   └── styles/         # Global CSS
│       └── components.json     # shadcn/ui config
├── packages/
│   └── ui/                     # Shared UI component library
│       └── src/
│           ├── components/     # shadcn/ui components
│           ├── lib/            # Utilities (cn function)
│           └── styles/         # Theme CSS variables
├── convex/                     # Backend functions & schema
├── tooling/
│   └── typescript/             # Shared TS config
├── turbo.json                  # Turborepo config
└── pnpm-workspace.yaml         # Workspace definition
```

## Path Aliases

| Alias | Maps To |
|-------|---------|
| `@/` | `apps/web/app/` |
| `@repo/ui` | `packages/ui` |
| `@repo/ui/components/*` | UI components |
| `@repo/ui/lib/*` | UI utilities |

## Adding shadcn/ui Components

From the `apps/web` directory:

```bash
cd apps/web
pnpm dlx shadcn@latest add <component-name>
```

Components install to `packages/ui/src/components/` and are available via `@repo/ui/components/<name>`.

## File-Based Routing (TanStack Router)

Routes live in `apps/web/app/routes/`:

| File | Route |
|------|-------|
| `__root.tsx` | Root layout (wraps all routes) |
| `index.tsx` | `/` |
| `about.tsx` | `/about` |
| `posts/index.tsx` | `/posts` |
| `posts/$postId.tsx` | `/posts/:postId` (dynamic) |
| `posts_.$postId.tsx` | `/posts/:postId` (pathless layout) |

The route tree auto-generates to `routeTree.gen.ts`.

## Convex Backend

**Schema location:** `convex/schema.ts`
**Functions location:** `convex/*.ts`

### Writing Queries

```typescript
import { query } from "./_generated/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("tableName").collect();
  },
});
```

### Writing Mutations

```typescript
import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const create = mutation({
  args: { text: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db.insert("tableName", { text: args.text });
  },
});
```

### Using in React (with React Query)

```typescript
import { useQuery, useMutation } from "@tanstack/react-query";
import { convexQuery, useConvexMutation } from "@convex-dev/react-query";
import { api } from "../../convex/_generated/api";

// Query
const { data } = useQuery(convexQuery(api.tasks.get, {}));

// Mutation
const mutation = useConvexMutation(api.tasks.add);
mutation.mutate({ text: "New task" });
```

## Component Patterns

### Button Variants

```tsx
import { Button } from "@repo/ui/components/button";

<Button variant="default">Primary</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline">Outline</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="link">Link</Button>
<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
<Button size="icon"><Icon /></Button>
```

### Card Component

```tsx
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@repo/ui/components/card";

<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>Content here</CardContent>
  <CardFooter>Footer actions</CardFooter>
</Card>
```

### Class Merging Utility

```typescript
import { cn } from "@repo/ui/lib/utils";

<div className={cn("base-classes", conditional && "conditional-class", className)} />
```

## Tailwind CSS v4

Theme variables are in `packages/ui/src/styles/globals.css` using OKLCH color space.

**Important:** Tailwind v4 uses `@source` directives for content detection. The app's CSS must tell Tailwind where to scan for classes:

```css
/* apps/web/app/styles/globals.css */
@import "../../../../packages/ui/src/styles/globals.css";

@source "../../../../packages/ui/src/**/*.tsx";
@source "../**/*.tsx";
```

Without `@source` directives, classes from `packages/ui` won't be included in the build.

## Code Style

- **Formatting:** Prettier with Tailwind plugin (auto-sorts classes)
- **Quotes:** Double quotes
- **Semicolons:** Yes
- **Trailing commas:** ES5 style
- **Print width:** 80 characters

## Creating New Routes

1. Create file in `apps/web/app/routes/`
2. Export route config using `createFileRoute`:

```typescript
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/path")({
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Page content</div>;
}
```

## Creating New API Endpoints (Convex)

1. Add to schema if new table needed (`convex/schema.ts`)
2. Create/update function file in `convex/`
3. Functions auto-register via `api` object

## TypeScript Configuration

Base config at `tooling/typescript/base.json`:
- Strict mode enabled
- ESNext modules
- Bundler module resolution
- React JSX transform

## Environment Variables

- Convex URL is in `apps/web/.env.local`
- Access via `import.meta.env.VITE_CONVEX_URL`

## Best Practices

1. **Components:** Build in `packages/ui` for reusability
2. **Routes:** Keep route components thin, extract logic to hooks
3. **Data:** Use React Query patterns with Convex
4. **Styling:** Prefer Tailwind utilities, use `cn()` for conditional classes
5. **Types:** Let Convex generate types, don't duplicate
6. **State:** URL state via router, server state via Query, local state via React
