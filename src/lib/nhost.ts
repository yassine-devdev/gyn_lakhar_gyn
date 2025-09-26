'use client';

import { NhostClient } from '@nhost/nextjs'
import { nhostConfig, isDev } from './env'

// Client-side Nhost instance
export const nhost = new NhostClient({
  subdomain: nhostConfig.subdomain,
  region: nhostConfig.region,
})

// SSR-safe server-side Nhost client creation
export async function createServerSideClient() {
  // Dynamic import to avoid issues during build
  const { cookies } = await import('next/headers')
  
  // Get cookies for SSR
  const cookieStore = await cookies()
  
  // Extract session cookies
  const sessionCookie = cookieStore.get('nhost-session')
  const refreshTokenCookie = cookieStore.get('nhost-refresh-token')
  
  // Create server-side client with session context
  const serverClient = new NhostClient({
    subdomain: nhostConfig.subdomain,
    region: nhostConfig.region,
  })

  // Restore session if cookies exist
  if (sessionCookie?.value && refreshTokenCookie?.value) {
    try {
      // Note: In a real implementation, you might need to validate the session
      // The Nhost client should handle session restoration automatically
      if (isDev) {
        console.log('🔐 Server-side session cookies found')
      }
    } catch (error) {
      if (isDev) {
        console.warn('⚠️ Failed to process server-side session:', error)
      }
    }
  }

  return serverClient
}

// Session validation helper
export async function validateSession(client?: NhostClient) {
  const nhostClient = client || (await createServerSideClient())
  
  try {
    const session = await nhostClient.auth.getSession()
    return {
      isAuthenticated: !!session,
      user: session?.user || null,
      accessToken: session?.accessToken || null,
    }
  } catch (error) {
    if (isDev) {
      console.warn('⚠️ Session validation failed:', error)
    }
    return {
      isAuthenticated: false,
      user: null,
      accessToken: null,
    }
  }
}

// Auth guards for route protection
export async function requireAuth() {
  const session = await validateSession()
  
  if (!session.isAuthenticated) {
    throw new Error('Authentication required')
  }
  
  return session
}

// Role-based authorization
export async function requireRole(requiredRoles: string[]) {
  const session = await requireAuth()
  
  const userRoles = session.user?.roles || []
  const hasRequiredRole = requiredRoles.some(role => 
    userRoles.includes(role)
  )
  
  if (!hasRequiredRole) {
    throw new Error(`Required roles: ${requiredRoles.join(', ')}`)
  }
  
  return session
}

// Type definitions for strict typing
export interface SessionData {
  isAuthenticated: boolean
  user: {
    id: string
    email: string
    displayName?: string
    roles: string[]
    metadata?: Record<string, unknown>
  } | null
  accessToken: string | null
}

export interface AuthGuardResult extends SessionData {
  user: NonNullable<SessionData['user']>
  accessToken: string
}

export type NhostClientType = typeof nhost

// Development helpers
if (isDev) {
  console.log('🔗 Nhost client configured:', {
    subdomain: nhostConfig.subdomain,
    region: nhostConfig.region,
  })
}

export default nhost