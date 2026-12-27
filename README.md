# NOVAPREP

**Prepare. Practise. Perform.**

NOVAPREP is a modern CBT and examination preparation platform for university students. This repository currently contains **Phase 4: course management and a Supabase-backed CBT examination flow**.

## Current phase

- Vite + React application foundation
- Tailwind CSS design tokens and responsive layout primitives
- Public landing page with mobile navigation
- Route shells for login, registration, student workspace and administration
- Supabase client scaffold using Vite environment variables
- Supabase Auth provider with session persistence and protected student routes
- Supabase-backed course catalogue and admin course CRUD with demo fallback
- CBT examination flow with persisted drafts, timed attempts and server-side scoring via Supabase RPC
- Initial PostgreSQL migration with normalized entities, RLS policies and server-side submission scoring
- Deployment configuration for Vercel and project validation tooling
- Dependency-free core tests for scoring, timer formatting and CSV validation
- GitHub Actions quality workflow for validation, testing, linting and builds
- GitHub repository connected to Vercel for automatic production deployments
- Username-only login and registration with Supabase Auth
- Responsive student dashboard with course progress, stats and recent results
- Accessible buttons, logo, section headings, header and footer components
- No backend credentials or fabricated database connections are included

## Getting started

```bash
npm install
copy .env.example .env.local
npm run dev
```

Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env.local` to enable real authentication. Apply the migration in [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql) before connecting real data. Never place a service-role key in frontend environment variables. Dashboard metrics are clearly marked demo data until the database layer is connected.

## Useful commands

```bash
npm run dev       # Start local development
npm run build     # Create a production build
npm run preview   # Preview the production build
npm run lint      # Run ESLint
npm run validate  # Check required project files and scripts
npm test          # Run dependency-free core tests
```

## Roadmap

1. Foundation and public experience
2. Authentication and student dashboard
3. Course library and course management
4. CBT examination engine (current)
5. Results, history and analytics
6. Administrator dashboard and question management
7. Supabase schema, RLS and secure server-side workflows
8. Leaderboard, CSV imports and advanced functionality
9. Testing, optimisation and deployment preparation (current)

See [`docs/SECURITY.md`](./docs/SECURITY.md) and [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) before connecting a production Supabase project.

Demo copy and metrics in the landing page are illustrative and are not official examination material.
