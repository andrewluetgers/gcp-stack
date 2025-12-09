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
