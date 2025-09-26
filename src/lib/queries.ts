'use client';

import { useMutation, useQuery, useQueryClient, UseQueryOptions } from '@tanstack/react-query';
import { nhost } from './nhost';
import { z } from 'zod';

// Base API error type
export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

// Generic API response wrapper
export interface ApiResponse<T = unknown> {
  data?: T;
  error?: ApiError;
  success: boolean;
}

// User data schema and types
export const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  displayName: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  roles: z.array(z.object({
    role: z.string()
  })),
  metadata: z.record(z.string(), z.any()).optional(),
  createdAt: z.string(),
  updatedAt: z.string()
});

export type User = z.infer<typeof UserSchema>;

// Profile data schema
export const ProfileSchema = z.object({
  id: z.string(),
  userId: z.string(),
  firstName: z.string().nullable(),
  lastName: z.string().nullable(),
  bio: z.string().nullable(),
  location: z.string().nullable(),
  website: z.string().nullable(),
  socialLinks: z.record(z.string(), z.string()).optional(),
  preferences: z.record(z.string(), z.any()).optional(),
  createdAt: z.string(),
  updatedAt: z.string()
});

export type Profile = z.infer<typeof ProfileSchema>;

// Query keys factory for consistent cache management
export const queryKeys = {
  // Auth queries
  auth: {
    user: () => ['auth', 'user'] as const,
    session: () => ['auth', 'session'] as const,
  },
  
  // User queries
  users: {
    all: (filters?: Record<string, unknown>) => ['users', 'list', filters] as const,
    detail: (id: string) => ['users', 'detail', id] as const,
    profile: (userId: string) => ['users', 'profile', userId] as const,
  },
  
  // Generic resource queries
  resource: {
    list: (resource: string, filters?: Record<string, unknown>) => [resource, 'list', filters] as const,
    detail: (resource: string, id: string) => [resource, 'detail', id] as const,
  }
} as const;

// Custom hooks for authentication
export function useAuthQuery(options?: UseQueryOptions<User | null>) {
  return useQuery({
    queryKey: queryKeys.auth.user(),
    queryFn: async (): Promise<User | null> => {
      const session = await nhost.auth.getSession();
      
      if (!session?.user) return null;
      
      // Fetch additional user data from GraphQL
      const { data, error } = await nhost.graphql.request(`
        query GetUser($id: uuid!) {
          user: users_by_pk(id: $id) {
            id
            email
            displayName
            avatarUrl
            createdAt
            updatedAt
            userRoles {
              role {
                name
              }
            }
            metadata
          }
        }
      `, { id: session.user.id });

      if (error) throw error;
      
      const user = data?.user;
      if (!user) return null;

      return {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        roles: user.userRoles?.map((ur: { role: { name: string } }) => ({ role: ur.role.name })) || [],
        metadata: user.metadata,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      };
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: (failureCount, error: unknown) => {
      // Don't retry auth errors
      if (error && typeof error === 'object' && 'response' in error) {
        const httpError = error as { response?: { status?: number } };
        if (httpError.response?.status === 401) return false;
      }
      return failureCount < 3;
    },
    ...options
  });
}

// Profile queries with optimistic updates
export function useProfileQuery(userId: string, options?: UseQueryOptions<Profile | null>) {
  return useQuery({
    queryKey: queryKeys.users.profile(userId),
    queryFn: async (): Promise<Profile | null> => {
      const { data, error } = await nhost.graphql.request(`
        query GetProfile($userId: uuid!) {
          profile: profiles_by_pk(user_id: $userId) {
            id
            userId: user_id
            firstName: first_name
            lastName: last_name
            bio
            location
            website
            socialLinks: social_links
            preferences
            createdAt: created_at
            updatedAt: updated_at
          }
        }
      `, { userId });

      if (error) throw error;
      return data?.profile || null;
    },
    enabled: !!userId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    ...options
  });
}

// Optimistic profile update mutation
export function useProfileMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (updates: Partial<Profile & { userId: string }>): Promise<Profile> => {
      const { data, error } = await nhost.graphql.request(`
        mutation UpdateProfile(
          $userId: uuid!
          $firstName: String
          $lastName: String
          $bio: String
          $location: String
          $website: String
          $socialLinks: jsonb
          $preferences: jsonb
        ) {
          updateProfile: update_profiles_by_pk(
            pk_columns: { user_id: $userId }
            _set: {
              first_name: $firstName
              last_name: $lastName
              bio: $bio
              location: $location
              website: $website
              social_links: $socialLinks
              preferences: $preferences
              updated_at: "now()"
            }
          ) {
            id
            userId: user_id
            firstName: first_name
            lastName: last_name
            bio
            location
            website
            socialLinks: social_links
            preferences
            createdAt: created_at
            updatedAt: updated_at
          }
        }
      `, updates);

      if (error) throw error;
      return data.updateProfile;
    },
    
    // Optimistic updates
    onMutate: async (newProfile) => {
      if (!newProfile.userId) return;
      
      const queryKey = queryKeys.users.profile(newProfile.userId);
      
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey });
      
      // Snapshot previous value
      const previousProfile = queryClient.getQueryData<Profile>(queryKey);
      
      // Optimistically update
      queryClient.setQueryData<Profile>(queryKey, (old) => ({
        ...old!,
        ...newProfile,
        updatedAt: new Date().toISOString()
      }));
      
      return { previousProfile, queryKey };
    },
    
    onError: (error, variables, context) => {
      // Rollback on error
      if (context?.previousProfile && context?.queryKey) {
        queryClient.setQueryData(context.queryKey, context.previousProfile);
      }
    },
    
    onSettled: (data, error, variables) => {
      if (variables.userId) {
        // Refetch to ensure consistency
        queryClient.invalidateQueries({ 
          queryKey: queryKeys.users.profile(variables.userId) 
        });
      }
    }
  });
}

// Generic list query with infinite loading
export function useInfiniteResourceQuery<T>(
  resource: string,
  query: string,
  variables: Record<string, unknown> = {},
  options?: {
    pageSize?: number;
    enabled?: boolean;
    select?: (data: unknown) => T[];
  }
) {
  const pageSize = options?.pageSize || 20;
  
  return useQuery({
    queryKey: queryKeys.resource.list(resource, { ...variables, pageSize }),
    queryFn: async (): Promise<{ items: T[]; hasNextPage: boolean; nextCursor?: string }> => {
      const { data, error } = await nhost.graphql.request(query, {
        ...variables,
        limit: pageSize,
        offset: 0
      });

      if (error) throw error;

      const items = options?.select ? options.select(data) : data[resource] || [];
      const hasNextPage = items.length === pageSize;

      return {
        items,
        hasNextPage,
        nextCursor: hasNextPage ? String(pageSize) : undefined
      };
    },
    enabled: options?.enabled !== false,
    staleTime: 30 * 1000, // 30 seconds
  });
}

// Real-time subscription hook
export function useRealtimeSubscription<T>(
  subscription: string,
  variables: Record<string, unknown> = {},
  options: {
    onData?: (data: T) => void;
    onError?: (error: unknown) => void;
    enabled?: boolean;
  } = {}
) {
  const queryClient = useQueryClient();
  
  return useQuery({
    queryKey: ['subscription', subscription, variables],
    queryFn: () => Promise.resolve(null), // No initial fetch
    enabled: false, // Managed by subscription
    
    // Set up subscription in component effect
    meta: {
      subscription: {
        query: subscription,
        variables,
        onData: (data: T) => {
          options.onData?.(data);
          
          // Update relevant queries based on subscription data
          queryClient.invalidateQueries({
            predicate: (query) => {
              // Custom logic to determine which queries to invalidate
              return query.queryKey[0] === 'users' || query.queryKey[0] === 'auth';
            }
          });
        },
        onError: options.onError
      }
    }
  });
}

// Batch mutation for multiple operations
export function useBatchMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (operations: Array<{
      query: string;
      variables: Record<string, unknown>;
      optimisticUpdate?: {
        queryKey: readonly unknown[];
        updater: (old: unknown) => unknown;
      };
    }>) => {
      const results = [];
      
      for (const operation of operations) {
        // Apply optimistic update
        if (operation.optimisticUpdate) {
          queryClient.setQueryData(
            operation.optimisticUpdate.queryKey,
            operation.optimisticUpdate.updater
          );
        }
        
        try {
          const { data, error } = await nhost.graphql.request(
            operation.query,
            operation.variables
          );
          
          if (error) throw error;
          results.push(data);
        } catch (error) {
          // Rollback optimistic update on error
          if (operation.optimisticUpdate) {
            queryClient.invalidateQueries({
              queryKey: operation.optimisticUpdate.queryKey
            });
          }
          throw error;
        }
      }
      
      return results;
    },
    
    onSettled: () => {
      // Refetch affected queries
      queryClient.invalidateQueries({
        predicate: (query) => {
          // Invalidate user and auth related queries
          return ['users', 'auth', 'profiles'].includes(query.queryKey[0] as string);
        }
      });
    }
  });
}

// Cache management utilities
export const cacheUtils = {
  // Prefetch user data
  prefetchUser: (queryClient: ReturnType<typeof useQueryClient>, userId: string) => {
    return queryClient.prefetchQuery({
      queryKey: queryKeys.users.detail(userId),
      queryFn: async () => {
        const { data, error } = await nhost.graphql.request(`
          query GetUser($id: uuid!) {
            user: users_by_pk(id: $id) {
              id
              email
              displayName
              avatarUrl
              createdAt
              updatedAt
            }
          }
        `, { id: userId });

        if (error) throw error;
        return data.user;
      },
      staleTime: 5 * 60 * 1000
    });
  },

  // Clear all auth-related cache
  clearAuthCache: (queryClient: ReturnType<typeof useQueryClient>) => {
    queryClient.removeQueries({ queryKey: ['auth'] });
    queryClient.removeQueries({ queryKey: ['users'] });
  },

  // Update user cache across all related queries
  updateUserCache: (
    queryClient: ReturnType<typeof useQueryClient>, 
    userId: string, 
    userData: Partial<User>
  ) => {
    // Update user detail cache
    queryClient.setQueryData(queryKeys.users.detail(userId), (old: User | undefined) => 
      old ? { ...old, ...userData } : undefined
    );

    // Update auth cache if it's the current user
    queryClient.setQueryData(queryKeys.auth.user(), (old: User | null) => 
      old?.id === userId ? { ...old, ...userData } : old
    );
  }
};

const queryUtils = {
  queryKeys,
  useAuthQuery,
  useProfileQuery,
  useProfileMutation,
  useInfiniteResourceQuery,
  useRealtimeSubscription,
  useBatchMutation,
  cacheUtils
};

export default queryUtils;