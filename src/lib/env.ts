import { z } from 'zod'

// Environment variable schema with strict validation
const envSchema = z.object({
  // Next.js Environment
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3000'),
  
  // Nhost Configuration
  NEXT_PUBLIC_NHOST_SUBDOMAIN: z.string().min(1, 'Nhost subdomain is required'),
  NEXT_PUBLIC_NHOST_REGION: z.string().min(1, 'Nhost region is required'),
  NHOST_ADMIN_SECRET: z.string().optional(),
  
  // Database & Auth
  DATABASE_URL: z.string().url().optional(),
  NEXTAUTH_SECRET: z.string().min(32, 'NextAuth secret must be at least 32 characters').optional(),
  
  // Feature Flags
  NEXT_PUBLIC_ENABLE_ANALYTICS: z.coerce.boolean().default(false),
  NEXT_PUBLIC_ENABLE_MONITORING: z.coerce.boolean().default(false),
  
  // API Configuration
  API_RATE_LIMIT: z.coerce.number().positive().default(100),
  API_TIMEOUT: z.coerce.number().positive().default(30000),
  
  // Build Configuration
  ANALYZE_BUNDLE: z.coerce.boolean().default(false),
  VERCEL_ENV: z.enum(['production', 'preview', 'development']).optional(),
})

// Environment validation function
export function validateEnv() {
  const result = envSchema.safeParse(process.env)
  
  if (!result.success) {
    console.warn('⚠️ Invalid environment variables detected:')
    result.error.issues.forEach((issue) => {
      console.warn(`  - ${issue.path.join('.')}: ${issue.message}`)
    })

    console.warn('⚠️ Using fallback environment configuration')
    return {
      NODE_ENV: process.env.NODE_ENV || 'development',
      NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      NEXT_PUBLIC_NHOST_SUBDOMAIN: process.env.NEXT_PUBLIC_NHOST_SUBDOMAIN || '',
      NEXT_PUBLIC_NHOST_REGION: process.env.NEXT_PUBLIC_NHOST_REGION || '',
  NEXT_PUBLIC_ENABLE_ANALYTICS: process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === 'true',
  NEXT_PUBLIC_ENABLE_MONITORING: process.env.NEXT_PUBLIC_ENABLE_MONITORING === 'true',
  API_RATE_LIMIT: Number(process.env.API_RATE_LIMIT ?? 100),
  API_TIMEOUT: Number(process.env.API_TIMEOUT ?? 30000),
  ANALYZE_BUNDLE: process.env.ANALYZE_BUNDLE === 'true',
      NHOST_SUBDOMAIN: process.env.NHOST_SUBDOMAIN || '',
      NHOST_REGION: process.env.NHOST_REGION || '',
      NHOST_GRAPHQL_URL: process.env.NHOST_GRAPHQL_URL || '',
      NHOST_AUTH_URL: process.env.NHOST_AUTH_URL || '',
      NHOST_STORAGE_URL: process.env.NHOST_STORAGE_URL || '',
      NHOST_FUNCTIONS_URL: process.env.NHOST_FUNCTIONS_URL || '',
      DATABASE_URL: process.env.DATABASE_URL || '',
      HASURA_GRAPHQL_ADMIN_SECRET: process.env.HASURA_GRAPHQL_ADMIN_SECRET || '',
      NHOST_ADMIN_SECRET: process.env.NHOST_ADMIN_SECRET || '',
      HASURA_GRAPHQL_JWT_SECRET: process.env.HASURA_GRAPHQL_JWT_SECRET || '',
      NHOST_JWT_SECRET: process.env.NHOST_JWT_SECRET || '',
      NHOST_WEBHOOK_SECRET: process.env.NHOST_WEBHOOK_SECRET || '',
      GRAFANA_ADMIN_PASSWORD: process.env.GRAFANA_ADMIN_PASSWORD || '',
      VERCEL_ENV: process.env.VERCEL_ENV as 'development' | 'preview' | 'production' | undefined
    }
  }
  
  return result.data
}

// Type-safe environment variables
export const env = validateEnv()

// Runtime environment helpers
export const isDev = env.NODE_ENV === 'development'
export const isProd = env.NODE_ENV === 'production'
export const isTest = env.NODE_ENV === 'test'

// Feature flag helpers
export const features = {
  analytics: env.NEXT_PUBLIC_ENABLE_ANALYTICS,
  monitoring: env.NEXT_PUBLIC_ENABLE_MONITORING,
} as const

// Nhost configuration
export const nhostConfig = {
  subdomain: env.NEXT_PUBLIC_NHOST_SUBDOMAIN,
  region: env.NEXT_PUBLIC_NHOST_REGION,
  adminSecret: env.NHOST_ADMIN_SECRET,
} as const

// Type exports for strict typing
export type Env = z.infer<typeof envSchema>
export type Features = typeof features
export type NhostConfig = typeof nhostConfig

// Development helpers
if (isDev) {
  console.log('🔧 Environment Configuration Loaded')
  console.table({
    NODE_ENV: env.NODE_ENV,
    APP_URL: env.NEXT_PUBLIC_APP_URL,
    NHOST_SUBDOMAIN: env.NEXT_PUBLIC_NHOST_SUBDOMAIN,
    FEATURES: Object.entries(features)
      .filter(([, enabled]) => enabled)
      .map(([name]) => name)
      .join(', ') || 'none',
  })
}