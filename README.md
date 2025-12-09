# WSI Cohort Builder

A web application for building, managing, and collaborating on whole slide image (WSI) cohorts. Search WSI metadata via vector search, save results as cohorts, and collaborate with team members.

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Monorepo** | Turborepo + pnpm workspaces |
| **Framework** | TanStack Start (SSR) |
| **Routing** | TanStack Router (file-based) |
| **Database** | PostgreSQL + Drizzle ORM |
| **UI** | shadcn/ui + Tailwind CSS v4 |
| **Runtime** | React 19 |
| **Deployment** | Google Cloud Run |
| **Infrastructure** | Terraform |

## Prerequisites

- **Node.js** 20+
- **pnpm** 9+
- **Docker** (for local PostgreSQL)

## Getting Started

### Quick Setup (One Command)

```bash
pnpm setup
```

This runs: `install` → `docker:up` → `db:push` → `db:seed:dev`

### Manual Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Start local database
pnpm docker:up

# 3. Push schema and seed dev data
pnpm db:push
pnpm db:seed

# 4. Start dev server
pnpm dev
```

The app will be available at **http://localhost:3000** (or the next available port).

### 5. Explore the App

| Route | Description |
|-------|-------------|
| `/` | Home page with overview |
| `/cohorts` | List of cohorts |
| `/cohorts/new` | Create a new cohort |
| `/cohorts/:id` | View cohort details |
| `/search` | Search slides |

> **Note:** In development mode, authentication is bypassed with a mock user session.

## Project Structure

```
├── apps/
│   └── web/                    # TanStack Start application
│       ├── src/
│       │   ├── routes/         # File-based routing
│       │   ├── hooks/          # React hooks
│       │   ├── components/     # App-specific components
│       │   ├── lib/            # Utilities + server functions
│       │   └── styles/         # Global CSS
│       ├── Dockerfile          # Production container
│       └── vite.config.ts      # Vite configuration
│
├── packages/
│   ├── ui/                     # Shared shadcn/ui components
│   ├── db/                     # Drizzle schema + database client
│   └── validators/             # Shared Zod validation schemas
│
├── tooling/
│   └── typescript/             # Shared TypeScript configs
│
├── infra/                      # Terraform infrastructure
│
├── docker-compose.yaml         # Local PostgreSQL
├── turbo.json                  # Turborepo configuration
└── cloudbuild.yaml             # GCP Cloud Build config
```

## Available Scripts

### Development

```bash
pnpm dev              # Start all apps in development mode
pnpm web:dev          # Start only the web app
pnpm typecheck        # Type-check all packages
pnpm format           # Format code with Prettier
pnpm format:check     # Check formatting without writing
pnpm check            # Run typecheck + format:check
pnpm clean            # Clean all build artifacts
```

### Database (Drizzle)

```bash
pnpm db:push          # Push schema to database (dev only, no migration files)
pnpm db:generate      # Generate migration files from schema changes
pnpm db:migrate       # Run pending migrations
pnpm db:studio        # Open Drizzle Studio GUI (visual DB browser)
pnpm db:seed          # Seed development data (dev tenant + user)
pnpm db:reset         # Drop DB, recreate, push schema, and seed
```

### Docker (Local Database)

```bash
pnpm docker:up        # Start PostgreSQL container
pnpm docker:down      # Stop PostgreSQL container
pnpm docker:logs      # Tail container logs
pnpm docker:reset     # Destroy and recreate container (loses data)
```

### UI Components (shadcn/ui)

```bash
pnpm ui:add <name>    # Add a shadcn/ui component to packages/ui
```

Example:
```bash
pnpm ui:add button
pnpm ui:add card
pnpm ui:add dialog
```

Components install to `packages/ui/src/components/` and are available via `@repo/ui`:

```tsx
import { Button, Card } from "@repo/ui";
```

### Build & Production

```bash
pnpm build            # Build all packages for production
pnpm start            # Start production server (after build)
pnpm web:build        # Build only the web app
pnpm web:start        # Start only the web app in production
```

### Setup & CI

```bash
pnpm setup            # Full setup: install, docker, db:push, db:seed
pnpm check            # CI checks: typecheck + format:check
```

## Environment Variables

Copy `apps/web/.env.example` to `apps/web/.env.local`:

```bash
cp apps/web/.env.example apps/web/.env.local
```

| Variable | Description | Default (Dev) |
|----------|-------------|---------------|
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `5432` |
| `DB_USER` | Database user | `postgres` |
| `DB_PASSWORD` | Database password | `postgres` |
| `DB_NAME` | Database name | `wsi_cohort_builder` |
| `AUTH_SECRET` | JWT signing secret | (mock auth if unset) |

## Deployment

The application is deployed to **Google Cloud Run** via Cloud Build:

1. Push to `main` branch triggers GitHub Actions
2. GitHub Actions triggers Cloud Build via Workload Identity Federation
3. Cloud Build builds Docker image and deploys to Cloud Run

See `infra/` for Terraform configuration and `cloudbuild.yaml` for build steps.

## Documentation

- **[CLAUDE.md](./CLAUDE.md)** - AI assistant guide with detailed patterns
- **[gcp-stack-prd.md](./gcp-stack-prd.md)** - Full PRD with code examples

## License

Private - All rights reserved.
