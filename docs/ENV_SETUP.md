# Environment & Nhost Setup Guide

This guide describes the minimal environment and provisioning steps to get the project running with Nhost (auth, GraphQL/Hasura, and managed Postgres). It also includes local dev suggestions.

## Goals
- Configure Nhost project and secrets.
- Wire the Next.js app to Nhost via environment variables.
- Provide local dev options (local Postgres or Nhost remote DB).

## 1) Create or use an existing Nhost project
- Sign in at https://app.nhost.io and create a new project.
- Note the project `subdomain` and `region` (for example `ogknbgdxjvjhqbuidjea` and `ap-south-1`).
- Copy the generated Postgres connection string and admin secrets.

## 2) Set environment variables
- Add the following to your deployment provider (Vercel/Netlify/Render/GitHub Actions) or to a local `.env` (for local dev):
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

- Use the `.env.example` in the repo as a template for local development. Never commit real secrets.

## 3) Choose DB strategy
Option A — Use Nhost-managed Postgres (recommended for simplicity)
- Use the provided Postgres connection string from Nhost for production.
- Keep the string secret and only use it server-side.

Option B — Local Postgres (developer machines)
- Install Postgres locally (e.g., via Docker):
  - docker run --name local-postgres -e POSTGRES_PASSWORD=pass -e POSTGRES_USER=user -e POSTGRES_DB=gyn -p 5432:5432 -d postgres:15
- Set DATABASE_URL in `.env` to your local Postgres connection string.

## 4) Link Hasura / GraphQL
- Use the `NHOST_GRAPHQL_URL` to access your GraphQL endpoint.
- Configure Hasura metadata and permissions via the Nhost console or via migrations if you plan to manage schema as code.

## 5) Nhost Auth
- Nhost provides auth endpoints and SDKs. In this repo we use `@nhost/nhost-js` and `@nhost/nextjs`.
- Ensure `NEXT_PUBLIC_NHOST_*` envs are available to the client for SDK initialization.

## 6) Local dev workflow
1. Copy `.env.example` to `.env.local` and fill placeholders for local dev.
2. Install dependencies:
   - pnpm install
3. Run the dev server:
   - pnpm dev
4. If using local Postgres, run Prisma migrations (if applicable):
   - npx prisma migrate dev

## 7) Security & best practices
- Never commit `.env` files with real secrets.
- Use deployment provider secret stores (Vercel/GitHub Actions/Render) for production secrets.
- Rotate secrets immediately if leaked.

## 8) Next steps I can implement for you
- Add a small `src/lib/nhost.ts` initializer that reads envs safely and exports a typed client.
- Add a server-only helper to read the session cookie and initialize server-side nhost client.
- Create migrations and initial schema for typical app entities (users, schools, tenants).

If you'd like, I can now implement the nhost initializer and wire server-side auth/session handling in code and tests. Reply with which of the next steps you want me to take.