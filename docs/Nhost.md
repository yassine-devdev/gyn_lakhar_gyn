# Nhost Project — Environment & Configuration

This document contains the project-level information and the environment variables generated for your Nhost project. The values below are preserved from the original configuration. Do not commit secrets to source control — keep this file out of repositories or ensure it is ignored.

## Project Info

- Region: ap-south-1 (Mumbai)

## Subdomain

- ogknbgdxjvjhqbuidjea

## Postgres Connection

Connection string (managed Postgres):

postgres://postgres:GrowyourNEED_123@ogknbgdxjvjhqbuidjea.db.ap-south-1.nhost.run:5432/ogknbgdxjvjhqbuidjea

> Note: This connection string includes credentials. Treat it as a secret and do not expose it publicly or commit it to version control.

## System Environment Variables

These environment variables are provided by Nhost and map to the project subdomain and region. Keep their values in your deployment/CI secret store rather than committing them.

| Variable | Value |
|---|---|
| NHOST_ADMIN_SECRET | {{ secrets.HASURA_GRAPHQL_ADMIN_SECRET }} |
| NHOST_WEBHOOK_SECRET | {{ secrets.NHOST_WEBHOOK_SECRET }} |
| NHOST_SUBDOMAIN | ogknbgdxjvjhqbuidjea |
| NHOST_REGION | ap-south-1 |
| NHOST_HASURA_URL | https://ogknbgdxjvjhqbuidjea.hasura.ap-south-1.nhost.run/console |
| NHOST_AUTH_URL | https://ogknbgdxjvjhqbuidjea.auth.ap-south-1.nhost.run/v1 |
| NHOST_GRAPHQL_URL | https://ogknbgdxjvjhqbuidjea.graphql.ap-south-1.nhost.run/v1 |
| NHOST_STORAGE_URL | https://ogknbgdxjvjhqbuidjea.storage.ap-south-1.nhost.run/v1 |
| NHOST_FUNCTIONS_URL | https://ogknbgdxjvjhqbuidjea.functions.ap-south-1.nhost.run/v1 |
NHOST_JWT_SECRET={"key": "{{ secrets.HASURA_GRAPHQL_JWT_SECRET }}", "type": "HS256" }
### NHOST_JWT_SECRET

```json
{
  "key": "{{ eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWUsImlhdCI6MTUxNjIzOTAyMn0.KMUFsIDTnFmyG3nMiGM6H9FNFUROf3wh7SmqJp-QV30 }}",
  "type": "HS256"
}
```

## Usage examples

- Add these variables to your deployment environment (Vercel, Netlify, Render, GitHub Actions, or your host) under project secrets. Use the provided `NHOST_*` names so server code can read them via `process.env.NHOST_GRAPHQL_URL`, etc.
- In Next.js server-side code (API routes, server actions), read the admin-only secrets only on the server. Never expose `NHOST_ADMIN_SECRET` or the Postgres connection string to client code.

Example (Node / Next.js):

```ts
const graphqlUrl = process.env.NHOST_GRAPHQL_URL!; // server-only
const authUrl = process.env.NHOST_AUTH_URL!;
// Use nhost-js or graphql-request with server-side credentials
```

## Security & operational notes

- Rotate all admin secrets immediately if they were ever committed or shared unintentionally.
- Store secrets in your CI/CD secret manager (GitHub Secrets, Vercel Environment, etc.).
- Validate incoming webhooks using `NHOST_WEBHOOK_SECRET` and perform constant-time comparisons.
- Limit the surface area for the Postgres connection by using read-only roles for client operations via Hasura, and only use the full Postgres URL in trusted server-side jobs or admin functions.

## Where to find more information

- Nhost Console: `NHOST_HASURA_URL` (Hasura console for GraphQL/metadata)
- Auth endpoints: `NHOST_AUTH_URL`
- GraphQL API: `NHOST_GRAPHQL_URL`
- Storage and Functions: `NHOST_STORAGE_URL`, `NHOST_FUNCTIONS_URL`
