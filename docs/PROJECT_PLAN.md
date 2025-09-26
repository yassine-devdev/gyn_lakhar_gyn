# Project Plan — GROW YouR NEED

This file defines the project roadmap, required dependencies, directory layout, environment variables, and tasks grouped into phases (Phase 1..3). Use this as the canonical plan for implementation and onboarding.

## Goals
- Establish a reliable full-stack foundation (Next.js + Nhost + Postgres + Hasura/GraphQL).
- Provide a secure, testable developer workflow (envs, local db, CI, testing).
- Implement role-based auth and core data models (users, tenants/schools, roles).
- Build core UI components and pages described in `docs/` (landing pages, dashboards, overlays).

---

## Phase 1 — Foundation (Core infra, auth, DB, and dev DX)

Objectives
- Wire Nhost auth and GraphQL SDKs; expose a typed client for server and client code.
- Connect Prisma to Postgres (optional if using Hasura migrations); create initial schema (users, tenants, roles).
- Implement session handling and server-side client helper.
- Stabilize linting, typechecking, and tests.

Tasks
- Create `src/lib/nhost.ts` (client initializer using `@nhost/nhost-js`).
- Create `src/lib/server.ts` (server-side helper using `@nhost/nextjs`).
- Add `.env.example` (done) and docs/ENV_SETUP.md (done).
- Choose DB strategy:
  - Use Nhost-managed Postgres + Hasura for GraphQL (recommended), or
  - Use local Postgres + Prisma for schema migrations and ORM.
- Add Prisma with initial schema (if using Prisma):
  - `npx prisma init`
  - define models: User, Role, School (Tenant), Session
  - `npx prisma migrate dev --name init`
- Add basic auth-protected API route (e.g., `/api/nhost-check` already exists).
- Add unit tests for `createNhostClient` and session behavior (tests/server.test.ts updated).
- Run typecheck, lint, and tests in CI.

Deliverables
- `src/lib/nhost.ts`, `src/lib/server.ts` with typed exports.
- Prisma schema and migration (optional depending on chosen path).
- CI workflow with `pnpm install`, `pnpm typecheck`, `pnpm test`.

---

## Phase 2 — Core Product (Role-based features, UI, APIs)

Objectives
- Implement role-based dashboards and pages for Provider, Admin, Teacher, Student, Parent, Individual.
- Implement key components: StatCard, SplitText (already present), overlays, and AppLauncher.
- Implement GraphQL queries/mutations and server-side resolvers where needed.

Tasks
- Build core pages per `docs/` (Landing pages, Dashboards, Admissions, etc.).
- Design and implement RBAC (roles & permissions) via Hasura or middleware.
- Implement key overlay apps (Studio, Marketplace) as separate modules.
- Implement webhooks and server functions via Nhost Functions for complex server jobs.
- Add E2E tests for critical flows (sign-in, role switching, core CRUD operations).

Deliverables
- Feature-complete dashboards for at least 2 roles (Provider, Teacher).
- E2E test suite scaffolded (Cypress or Playwright).

---

## Phase 3 — Scale & Polish (Marketplace, AI, Platform)

Objectives
- Add AI Concierge integration, marketplace merchant flow, billing, and multi-tenant features.
- Open platform to third-party integrations (API & webhooks).
- Harden security, monitoring, analytics.

Tasks
- Integrate Gemini/LLM for AI concierge.
- Implement billing and subscriptions (Stripe integration suggested).
- Provide admin multi-tenant controls and white-labeling.
- Performance optimizations and observability (Prometheus/Grafana or Sentry for errors).

Deliverables
- Marketplace MVP with commerce flow.
- Production-ready monitoring and SLOs.

---

## Suggested Dependencies (initial)

Node / Frontend
- next (already present)
- react, react-dom
- typescript
- tailwindcss (present)
- gsap (+@gsap/react) (present)
- framer-motion
- lucide/react
- class-variance-authority
- clsx

Auth / Backend
- @nhost/nhost-js@^4 (already present)
- @nhost/nextjs@^2 (already present)
- @nhost/react (present)

Database / ORM
- prisma (optional)
- @prisma/client (present)

Testing / CI
- vitest (present)
- cypress or playwright (E2E)
- eslint, eslint-config-next (present)

Utilities
- @tanstack/react-query
- zod for schema validation

---

## Directory structure (recommended additions)

- src/
  - app/ (Next.js app routes)
  - components/
  - lib/
    - nhost.ts (client)
    - server.ts (server helper)
    - prisma.ts (optional Prisma client)
  - hooks/
  - styles/
  - tests/
- prisma/ (if using Prisma)
- docs/
- scripts/

---

## Environment variables (summary)
- NHOST_SUBDOMAIN
- NHOST_REGION
- NHOST_GRAPHQL_URL
- NHOST_AUTH_URL
- NHOST_STORAGE_URL
- NHOST_FUNCTIONS_URL
- NHOST_ADMIN_SECRET (server-only)
- NHOST_JWT_SECRET (server-only)
- NEXT_PUBLIC_NHOST_SUBDOMAIN
- NEXT_PUBLIC_NHOST_REGION
- DATABASE_URL (if using local Postgres)

---

## CI/CD & Local Dev
- Setup GitHub Actions (example):
  - Job: install (pnpm), typecheck, lint, test
  - For integration tests, spin up a Postgres service or use Nhost test project credentials stored in secrets.
- Local dev: `pnpm install` -> `pnpm dev` (ensure `.env.local` is present).

---

## Next immediate tasks I can implement for you
1. Add `src/lib/nhost.ts` and a typed server helper (`createNhostClient`) matching installed SDKs (Phase 1 task).
2. Wire Prisma and add initial schema + migration.
3. Pin or upgrade `@nhost/nhost-js` and `@nhost/nextjs` to a version with the expected API (anonymous sign-in) and fix corresponding code.

Tell me which of the immediate tasks (1, 2 or 3) you want me to start with and I'll implement it now.