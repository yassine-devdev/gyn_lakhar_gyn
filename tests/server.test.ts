import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createNhostClient, SESSION_KEY } from '../src/lib/server'
import { cookies } from 'next/headers'

interface Session {
  accessToken: string
  accessTokenExpiresIn: number
  accessTokenExpiresAt: string
  refreshToken: string
  user: unknown
  mfa: unknown
  nhostSessionId: string
}

// Mock next/headers cookies API
vi.mock('next/headers', () => {
  const store: Record<string, string> = {}

  return {
    cookies: async () => ({
      get: (key: string) => (key in store ? { name: key, value: store[key] } : undefined),
      set: (key: string, value: string) => { store[key] = value },
      delete: (key: string) => { delete store[key] },
      getAll: () => Object.entries(store).map(([name, value]) => ({ name, value })),
    }),
  }
})

describe('createNhostClient (server)', () => {
  beforeEach(async () => {
    // Set required environment variables for testing
    process.env.NHOST_SUBDOMAIN = 'test-subdomain'
    process.env.NHOST_REGION = 'eu-west-1'
    
    // Clear cookies store
    const cookieStore = await cookies()
    cookieStore.delete(SESSION_KEY)
  })

  it('creates a client without throwing', async () => {
    // The createNhostClient function handles undefined context
    const client = await createNhostClient();
    expect(client).toBeTruthy();
    expect(typeof client).toBe('object');
  });

  it('reads existing session from cookies', async () => {
    const mockSession = { user: { id: '123', email: 'test@example.com' } };

    const cookieStore = await cookies();
    cookieStore.set(SESSION_KEY, JSON.stringify(mockSession));

    // The createNhostClient function handles undefined context and uses cookies
    const client = await createNhostClient();
    expect(client).toBeTruthy();
  });

  it('clears session cookie on signOut', async () => {
    const session: Session = {
      accessToken: 'a',
      accessTokenExpiresIn: 1,
      accessTokenExpiresAt: new Date().toISOString(),
      refreshToken: 'r',
      user: null,
      mfa: null,
      nhostSessionId: 'x',
    }

    ;(await cookies()).set(SESSION_KEY, JSON.stringify(session))

    const client = await createNhostClient()
    await client.auth.signOut({})

    expect((await cookies()).get(SESSION_KEY)).toBeUndefined()
  })
})
// ...existing code...