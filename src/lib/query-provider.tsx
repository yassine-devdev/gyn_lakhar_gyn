'use client'

import React, { useState } from 'react'
import { QueryClient, QueryClientProvider, useQuery, useMutation } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { isDev } from '../lib/env'

// React Query configuration
const queryConfig = {
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      retry: (failureCount: number, error: Error & { status?: number }) => {
        // Don't retry on 4xx errors
        if (error?.status && error.status >= 400 && error.status < 500) {
          return false
        }
        return failureCount < 3
      },
      refetchOnWindowFocus: false,
      refetchOnReconnect: 'always' as const,
    },
    mutations: {
      retry: 1,
    },
  },
}

// Provider component
export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () => new QueryClient(queryConfig)
  )

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {isDev && (
        <ReactQueryDevtools
          initialIsOpen={false}
        />
      )}
    </QueryClientProvider>
  )
}

// Custom hooks for common query patterns
export { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

// Typed API hooks
export function useTypedQuery<T>(
  key: (string | number)[],
  queryFn: () => Promise<T>,
  options?: {
    enabled?: boolean
    staleTime?: number
    cacheTime?: number
    onSuccess?: (data: T) => void
    onError?: (error: Error) => void
  }
) {
  return useQuery({
    queryKey: key,
    queryFn,
    ...options,
  })
}

export function useTypedMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: {
    onSuccess?: (data: TData, variables: TVariables) => void
    onError?: (error: Error, variables: TVariables) => void
    onMutate?: (variables: TVariables) => Promise<unknown> | unknown
  }
) {
  return useMutation({
    mutationFn,
    ...options,
  })
}