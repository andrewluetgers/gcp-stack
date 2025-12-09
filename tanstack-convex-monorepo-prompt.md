# Claude Code Prompt: TanStack Start + Convex + shadcn/ui Turborepo Monorepo

## Project Overview

Create a production-ready Turborepo monorepo with the following stack:

- **Monorepo**: Turborepo with pnpm workspaces
- **Framework**: TanStack Start (latest RC) with TanStack Router and TanStack Query
- **Backend**: Convex (real-time database, no traditional SQL/ORM needed)
- **UI**: shadcn/ui with Tailwind CSS v4
- **React**: React 19 with React Compiler
- **Language**: TypeScript throughout

## Directory Structure

```
project-root/
├── apps/
│   └── web/                          # TanStack Start application
│       ├── app/
│       │   ├── routes/
│       │   │   ├── __root.tsx        # Root layout
│       │   │   ├── index.tsx         # Home page
│       │   │   └── _authenticated/   # Protected routes (optional)
│       │   ├── components/           # App-specific components
│       │   ├── lib/                  # App utilities
│       │   ├── styles/
│       │   │   └── globals.css       # Tailwind imports + CSS variables
│       │   ├── client.tsx            # Client entry
│       │   ├── router.tsx            # Router configuration with Convex
│       │   └── routeTree.gen.ts      # Auto-generated route tree
│       ├── public/
│       ├── components.json           # shadcn config for app
│       ├── package.json
│       ├── tsconfig.json
│       ├── vite.config.ts            # TanStack Start + Vite config
│       └── .env.local                # VITE_CONVEX_URL
│
├── packages/
│   └── ui/                           # Shared UI components
│       ├── src/
│       │   ├── components/           # shadcn components
│       │   │   └── button.tsx
│       │   ├── lib/
│       │   │   └── utils.ts          # cn() utility
│       │   └── styles/
│       │       └── globals.css       # Base Tailwind + theme variables
│       ├── components.json           # shadcn config for ui package
│       ├── package.json
│       └── tsconfig.json
│
├── convex/                           # Convex backend (at root level)
│   ├── _generated/                   # Auto-generated types
│   ├── schema.ts                     # Database schema
│   ├── tasks.ts                      # Example functions
│   └── tsconfig.json
│
├── tooling/
│   └── typescript/
│       └── base.json                 # Shared tsconfig base
│
├── .env.local                        # Root env (CONVEX_DEPLOYMENT)
├── package.json                      # Root package.json with scripts
├── pnpm-workspace.yaml
├── turbo.json
└── README.md
```

## Step-by-Step Implementation

### Step 1: Initialize the Monorepo

Create the root `package.json`:

```json
{
  "name": "tanstack-convex-monorepo",
  "private": true,
  "scripts": {
    "dev": "turbo dev",
    "dev:web": "turbo dev --filter=@repo/web",
    "dev:convex": "convex dev",
    "build": "turbo build",
    "lint": "turbo lint",
    "typecheck": "turbo typecheck",
    "format": "prettier --write \"**/*.{ts,tsx,md,json}\"",
    "convex:deploy": "convex deploy"
  },
  "devDependencies": {
    "convex": "^1.17.0",
    "prettier": "^3.4.0",
    "turbo": "^2.3.0",
    "typescript": "^5.7.0"
  },
  "packageManager": "pnpm@9.14.0",
  "engines": {
    "node": ">=20"
  }
}
```

Create `pnpm-workspace.yaml`:

```yaml
packages:
  - "apps/*"
  - "packages/*"
  - "tooling/*"
```

Create `turbo.json`:

```json
{
  "$schema": "https://turbo.build/schema.json",
  "ui": "tui",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".output/**", "dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {
      "dependsOn": ["^lint"]
    },
    "typecheck": {
      "dependsOn": ["^typecheck"]
    }
  }
}
```

### Step 2: Create the Shared TypeScript Config

Create `tooling/typescript/base.json`:

```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "compilerOptions": {
    "strict": true,
    "strictNullChecks": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "moduleResolution": "bundler",
    "module": "ESNext",
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "jsx": "react-jsx",
    "noEmit": true,
    "isolatedModules": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "inlineSources": false,
    "preserveWatchOutput": true
  },
  "exclude": ["node_modules"]
}
```

Create `tooling/typescript/package.json`:

```json
{
  "name": "@repo/typescript-config",
  "version": "0.0.0",
  "private": true
}
```

### Step 3: Create the UI Package

Create `packages/ui/package.json`:

```json
{
  "name": "@repo/ui",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "exports": {
    "./components/*": "./src/components/*.tsx",
    "./lib/*": "./src/lib/*.ts",
    "./styles/*": "./src/styles/*.css"
  },
  "dependencies": {
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.5.5"
  },
  "devDependencies": {
    "@repo/typescript-config": "workspace:*",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.7.0"
  },
  "peerDependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  }
}
```

Create `packages/ui/tsconfig.json`:

```json
{
  "extends": "@repo/typescript-config/base.json",
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
```

Create `packages/ui/components.json` (shadcn config):

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/styles/globals.css",
    "baseColor": "neutral",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "hooks": "@/hooks",
    "lib": "@/lib"
  }
}
```

Create `packages/ui/src/lib/utils.ts`:

```typescript
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

Create `packages/ui/src/styles/globals.css` (Tailwind v4 format):

```css
@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

:root {
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0);
  --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.97 0 0);
  --secondary-foreground: oklch(0.205 0 0);
  --muted: oklch(0.97 0 0);
  --muted-foreground: oklch(0.556 0 0);
  --accent: oklch(0.97 0 0);
  --accent-foreground: oklch(0.205 0 0);
  --destructive: oklch(0.577 0.245 27.325);
  --destructive-foreground: oklch(0.985 0 0);
  --border: oklch(0.922 0 0);
  --input: oklch(0.922 0 0);
  --ring: oklch(0.708 0 0);
  --radius: 0.5rem;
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
  --destructive-foreground: oklch(0.985 0 0);
  --border: oklch(0.269 0 0);
  --input: oklch(0.269 0 0);
  --ring: oklch(0.439 0 0);
}

@theme inline {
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
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

Create `packages/ui/src/components/button.tsx` (example shadcn component):

```tsx
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
```

Add the required dependency for Button:

```bash
# Run in packages/ui
pnpm add @radix-ui/react-slot
```

### Step 4: Create the TanStack Start Web App

Create `apps/web/package.json`:

```json
{
  "name": "@repo/web",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vinxi dev",
    "build": "vinxi build",
    "start": "vinxi start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@convex-dev/react-query": "^0.0.0-alpha.7",
    "@repo/ui": "workspace:*",
    "@tanstack/react-query": "^5.62.0",
    "@tanstack/react-router": "^1.93.0",
    "@tanstack/react-router-with-query": "^1.93.0",
    "@tanstack/react-start": "^1.93.0",
    "convex": "^1.17.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@repo/typescript-config": "workspace:*",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.4",
    "autoprefixer": "^10.4.20",
    "tailwindcss": "^4.0.0",
    "tw-animate-css": "^1.2.0",
    "typescript": "^5.7.0",
    "vite": "^6.0.0",
    "vinxi": "^0.5.0"
  }
}
```

Create `apps/web/tsconfig.json`:

```json
{
  "extends": "@repo/typescript-config/base.json",
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./app/*"],
      "~/*": ["./*"]
    }
  },
  "include": ["app/**/*", "vite.config.ts", "*.d.ts"],
  "exclude": ["node_modules"]
}
```

Create `apps/web/vite.config.ts`:

```typescript
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

export default defineConfig({
  plugins: [
    tanstackStart({
      target: "node",
    }),
    react(),
  ],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./app"),
      "~": resolve(__dirname, "."),
    },
  },
});
```

Create `apps/web/app.config.ts`:

```typescript
import { defineConfig } from "@tanstack/react-start/config";

export default defineConfig({});
```

Create `apps/web/components.json`:

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "app/styles/globals.css",
    "baseColor": "neutral",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "utils": "@repo/ui/lib/utils",
    "hooks": "@/hooks",
    "lib": "@/lib",
    "ui": "@repo/ui/components"
  }
}
```

Create `apps/web/app/styles/globals.css`:

```css
@import "@repo/ui/styles/globals.css";
```

Create `apps/web/app/router.tsx`:

```tsx
import { QueryClient } from "@tanstack/react-query";
import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { routerWithQueryClient } from "@tanstack/react-router-with-query";
import { ConvexQueryClient } from "@convex-dev/react-query";
import { ConvexProvider } from "convex/react";
import { routeTree } from "./routeTree.gen";

export function createRouter() {
  const CONVEX_URL = import.meta.env.VITE_CONVEX_URL;

  if (!CONVEX_URL) {
    throw new Error("VITE_CONVEX_URL is not set");
  }

  const convexQueryClient = new ConvexQueryClient(CONVEX_URL);
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        queryKeyHashFn: convexQueryClient.hashFn(),
        queryFn: convexQueryClient.queryFn(),
      },
    },
  });
  convexQueryClient.connect(queryClient);

  const router = routerWithQueryClient(
    createTanStackRouter({
      routeTree,
      context: { queryClient },
      scrollRestoration: true,
      Wrap: ({ children }) => (
        <ConvexProvider client={convexQueryClient.convexClient}>
          {children}
        </ConvexProvider>
      ),
    }),
    queryClient
  );

  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createRouter>;
  }
}
```

Create `apps/web/app/client.tsx`:

```tsx
import { hydrateRoot } from "react-dom/client";
import { StartClient } from "@tanstack/react-start/client";
import { createRouter } from "./router";

const router = createRouter();

hydrateRoot(document, <StartClient router={router} />);
```

Create `apps/web/app/ssr.tsx`:

```tsx
import { createStartHandler, defaultStreamHandler } from "@tanstack/react-start/server";
import { getRouterManifest } from "@tanstack/react-start/router-manifest";
import { createRouter } from "./router";

export default createStartHandler({
  createRouter,
  getRouterManifest,
})(defaultStreamHandler);
```

Create `apps/web/app/routes/__root.tsx`:

```tsx
import type { ReactNode } from "react";
import {
  Outlet,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";
import "../styles/globals.css";

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "TanStack + Convex App" },
    ],
    links: [
      { rel: "icon", href: "/favicon.ico" },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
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
```

Create `apps/web/app/routes/index.tsx`:

```tsx
import { createFileRoute } from "@tanstack/react-router";
import { convexQuery } from "@convex-dev/react-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { api } from "../../convex/_generated/api";
import { Button } from "@repo/ui/components/button";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const { data: tasks } = useSuspenseQuery(convexQuery(api.tasks.get, {}));

  return (
    <main className="container mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8">TanStack + Convex</h1>
      
      <div className="space-y-4">
        <Button>Click me</Button>
        
        <div className="mt-8">
          <h2 className="text-2xl font-semibold mb-4">Tasks</h2>
          <ul className="space-y-2">
            {tasks?.map((task) => (
              <li key={task._id} className="p-4 border rounded-lg">
                {task.text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
```

Create `apps/web/.env.local`:

```
VITE_CONVEX_URL=https://your-deployment.convex.cloud
```

### Step 5: Set Up Convex

Create `convex/schema.ts`:

```typescript
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  tasks: defineTable({
    text: v.string(),
    isCompleted: v.boolean(),
  }),
});
```

Create `convex/tasks.ts`:

```typescript
import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const get = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("tasks").collect();
  },
});

export const add = mutation({
  args: { text: v.string() },
  handler: async (ctx, args) => {
    await ctx.db.insert("tasks", {
      text: args.text,
      isCompleted: false,
    });
  },
});

export const toggle = mutation({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    const task = await ctx.db.get(args.id);
    if (task) {
      await ctx.db.patch(args.id, { isCompleted: !task.isCompleted });
    }
  },
});
```

Create `convex/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ESNext",
    "lib": ["ES2021", "DOM"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "allowSyntheticDefaultImports": true
  },
  "include": ["./**/*"],
  "exclude": ["./node_modules", "./_generated"]
}
```

### Step 6: Create Root Configuration Files

Create `.env.local` at root:

```
# Convex deployment URL (same as in apps/web/.env.local)
CONVEX_DEPLOYMENT=your-deployment-name
```

Create `.gitignore`:

```
# Dependencies
node_modules
.pnpm-store

# Build outputs
dist
.output
.vinxi
.nitro
.vercel

# Environment
.env
.env.local
.env*.local

# Convex
convex/_generated

# IDE
.idea
.vscode/*
!.vscode/extensions.json
!.vscode/settings.json

# OS
.DS_Store
Thumbs.db

# Turbo
.turbo

# Misc
*.log
*.tsbuildinfo
```

Create `.prettierrc`:

```json
{
  "semi": true,
  "singleQuote": false,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 80,
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

Create `README.md`:

```markdown
# TanStack + Convex Monorepo

A modern full-stack monorepo with TanStack Start, Convex, and shadcn/ui.

## Tech Stack

- **Monorepo**: Turborepo + pnpm
- **Framework**: TanStack Start (SSR, routing, data fetching)
- **Backend**: Convex (real-time database)
- **UI**: shadcn/ui + Tailwind CSS v4
- **React**: React 19

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 9+

### Installation

```bash
# Install dependencies
pnpm install

# Set up Convex (follow prompts to create a new project)
pnpm convex dev

# In another terminal, start the dev server
pnpm dev
```

### Environment Variables

Copy `.env.local.example` to `.env.local` and fill in:

- `VITE_CONVEX_URL` - Your Convex deployment URL

## Project Structure

- `apps/web` - TanStack Start application
- `packages/ui` - Shared UI components (shadcn/ui)
- `convex/` - Convex backend functions and schema
- `tooling/` - Shared configs

## Adding shadcn Components

```bash
# Add to shared ui package
cd packages/ui
pnpm dlx shadcn@canary add button

# Or add app-specific components
cd apps/web
pnpm dlx shadcn@canary add card
```

## Scripts

- `pnpm dev` - Start all apps in development
- `pnpm build` - Build all apps
- `pnpm dev:convex` - Start Convex dev server
- `pnpm convex:deploy` - Deploy Convex to production
```

## Post-Setup Commands

After creating all files, run these commands:

```bash
# 1. Install dependencies
pnpm install

# 2. Initialize Convex (creates _generated folder)
pnpm convex dev
# This will prompt you to log in and create a new project
# Copy the CONVEX_URL to apps/web/.env.local

# 3. Add sample data (optional)
# In the Convex dashboard, add some tasks to test

# 4. Start development
pnpm dev
```

## Adding More shadcn Components

To add components to the shared UI package:

```bash
cd packages/ui
pnpm dlx shadcn@canary add card input label
```

To add app-specific components (like forms):

```bash
cd apps/web
pnpm dlx shadcn@canary add form
```

## Key Configuration Notes

1. **Tailwind v4**: Uses the new CSS-first configuration with `@theme inline` directive
2. **shadcn**: Using `new-york` style with OKLCH colors (latest)
3. **Convex + TanStack Query**: Uses `@convex-dev/react-query` for seamless integration
4. **React 19**: Full support with the new compiler
5. **TypeScript**: Strict mode throughout with shared base config

## Optional Enhancements

Consider adding:
- `@tanstack/react-query-devtools` for debugging
- `better-auth` or `clerk` for authentication
- `sonner` for toast notifications (shadcn default)
- `vaul` for drawer components
- ESLint with the TanStack ESLint plugin
