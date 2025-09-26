import { createServerSideClient } from '@nhost/nextjs'
import type { GetServerSidePropsContext } from 'next'
import type { NextRequest } from 'next/server'
import type { NhostClient } from '@nhost/nhost-js'

/**
 * Create a server-side Nhost client for API routes or server components.
 *
 * The `createServerSideClient` from `@nhost/nextjs` expects a server
 * context. We accept an optional `GetServerSidePropsContext` here and
 * pass an empty object when omitted so this helper is easy to call in
 * tests and simple API handlers.
 */
export const createNhostClient = (
  context?: GetServerSidePropsContext | NextRequest
): Promise<NhostClient> => {
  // The SDK expects a GetServerSidePropsContext. Tests and some handlers
  // may pass a NextRequest; coerce safely to the expected shape for the
  // underlying SDK. This keeps the helper ergonomic while preserving
  // strong typing for callers that have the proper context.
  const ctx = (context as GetServerSidePropsContext) ?? ({} as GetServerSidePropsContext)

  return createServerSideClient(
    {
      subdomain: process.env.NHOST_SUBDOMAIN!,
      region: process.env.NHOST_REGION!,
    },
    ctx
  ) as unknown as Promise<NhostClient>
}

export const SESSION_KEY = 'nhost-session'