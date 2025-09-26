'use client';

import { create } from 'zustand';
import { devtools, persist, subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { StateCreator } from 'zustand';
import { isDev } from '../lib/env';

// Enhanced store configuration types
interface EnhancedStoreConfig<T> {
  persist?: {
    name: string;
    partialize?: (state: T) => Partial<T>;
  };
  devtools?: {
    name: string;
  };
  enableImmer?: boolean;
}

// Application state interface
export interface AppState {
  // UI State
  theme: 'light' | 'dark' | 'system';
  sidebarCollapsed: boolean;
  notifications: Notification[];
  
  // Feature flags
  features: {
    enableAnalytics: boolean;
    enableNotifications: boolean;
    enableRealtime: boolean;
    betaFeatures: boolean;
  };
  
  // User preferences
  preferences: {
    language: string;
    timezone: string;
    reducedMotion: boolean;
    soundEnabled: boolean;
  };
  
  // Actions
  setTheme: (theme: AppState['theme']) => void;
  toggleSidebar: () => void;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
  updateFeature: (feature: keyof AppState['features'], enabled: boolean) => void;
  updatePreferences: (preferences: Partial<AppState['preferences']>) => void;
  resetState: () => void;
}

// Notification type
export interface Notification {
  id: string;
  title: string;
  message?: string;
  type: 'success' | 'error' | 'warning' | 'info';
  timestamp: number;
  persistent?: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// Cache state interface
export interface CacheState {
  // API Cache
  queries: Record<string, {
    data: unknown;
    timestamp: number;
    staleTime: number;
  }>;
  
  // User data cache
  userData: {
    profile: unknown | null;
    preferences: unknown | null;
    permissions: string[];
  };
  
  // Application cache
  appData: {
    config: Record<string, unknown>;
    metadata: Record<string, unknown>;
  };
  
  // Actions
  setQuery: (key: string, data: unknown, staleTime?: number) => void;
  getQuery: (key: string) => unknown | null;
  invalidateQuery: (key: string) => void;
  clearExpiredQueries: () => void;
  setUserData: (key: keyof CacheState['userData'], data: unknown) => void;
  setAppData: (key: keyof CacheState['appData'], data: Record<string, unknown>) => void;
  clearCache: () => void;
}

// Initial app state
const initialAppState = {
  theme: 'system' as const,
  sidebarCollapsed: false,
  notifications: [],
  features: {
    enableAnalytics: false,
    enableNotifications: true,
    enableRealtime: true,
    betaFeatures: false
  },
  preferences: {
    language: 'en',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    reducedMotion: false,
    soundEnabled: true
  }
};

// Enhanced store creator function
export function createEnhancedStore<T extends Record<string, unknown>>(
  stateCreator: StateCreator<T, [], [], T>,
  config: EnhancedStoreConfig<T> = {}
) {
  let store = stateCreator;

  // Apply selector middleware
  store = subscribeWithSelector(store) as StateCreator<T, [], [], T>;

  // Apply persistence if configured
  if (config.persist) {
    store = persist(store, {
      name: config.persist.name,
      partialize: config.persist.partialize
    }) as StateCreator<T, [], [], T>;
  }

  // Apply devtools if configured and in development
  if (config.devtools && isDev) {
    store = devtools(store, {
      name: config.devtools.name
    }) as StateCreator<T, [], [], T>;
  }

  return create<T>()(store);
}

// Main application store
export const useAppStore = create<AppState>()(
  devtools(
    persist(
      subscribeWithSelector(
        immer((set) => ({
          ...initialAppState,
          
          // Theme actions
          setTheme: (theme) => set((state) => {
            state.theme = theme;
          }),
          
          // Sidebar actions
          toggleSidebar: () => set((state) => {
            state.sidebarCollapsed = !state.sidebarCollapsed;
          }),
          
          // Notification actions
          addNotification: (notification) => set((state) => {
            state.notifications.push({
              ...notification,
              id: Date.now().toString(),
              timestamp: Date.now()
            });
          }),
          
          removeNotification: (id) => set((state) => {
            state.notifications = state.notifications.filter(n => n.id !== id);
          }),
          
          clearNotifications: () => set((state) => {
            state.notifications = [];
          }),
          
          // Feature flag actions
          updateFeature: (feature, enabled) => set((state) => {
            state.features[feature] = enabled;
          }),
          
          // Preferences actions
          updatePreferences: (preferences) => set((state) => {
            Object.assign(state.preferences, preferences);
          }),
          
          // Reset action
          resetState: () => set(() => initialAppState)
        }))
      ),
      {
        name: 'app-store',
        partialize: (state) => ({
          theme: state.theme,
          sidebarCollapsed: state.sidebarCollapsed,
          features: state.features,
          preferences: state.preferences
        })
      }
    ),
    { name: 'AppStore' }
  )
);

// Cache store
export const useCacheStore = create<CacheState>()(
  devtools(
    persist(
      subscribeWithSelector((set, get) => ({
        queries: {},
        userData: {
          profile: null,
          preferences: null,
          permissions: []
        },
        appData: {
          config: {},
          metadata: {}
        },
        
        // Query cache actions
        setQuery: (key, data, staleTime = 5 * 60 * 1000) => set((state) => ({
          queries: {
            ...state.queries,
            [key]: {
              data,
              timestamp: Date.now(),
              staleTime
            }
          }
        })),
        
        getQuery: (key) => {
          const query = get().queries[key];
          if (!query) return null;
          
          const isStale = Date.now() - query.timestamp > query.staleTime;
          return isStale ? null : query.data;
        },
        
        invalidateQuery: (key) => set((state) => {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { [key]: _, ...rest } = state.queries;
          return { queries: rest };
        }),
        
        clearExpiredQueries: () => set((state) => {
          const now = Date.now();
          const validQueries = Object.entries(state.queries)
            .filter(([, query]) => now - query.timestamp <= query.staleTime)
            .reduce((acc, [key, query]) => ({
              ...acc,
              [key]: query
            }), {});
          
          return { queries: validQueries };
        }),
        
        // User data actions
        setUserData: (key, data) => set((state) => ({
          userData: { ...state.userData, [key]: data }
        })),
        
        // App data actions
        setAppData: (key, data) => set((state) => ({
          appData: { ...state.appData, [key]: data }
        })),
        
        // Clear cache
        clearCache: () => set({
          queries: {},
          userData: { profile: null, preferences: null, permissions: [] },
          appData: { config: {}, metadata: {} }
        })
      })),
      {
        name: 'cache-store',
        partialize: (state) => ({
          userData: state.userData,
          appData: state.appData
        })
      }
    ),
    { name: 'CacheStore' }
  )
);

// Store selectors for optimized access
export const appSelectors = {
  theme: (state: AppState) => state.theme,
  notifications: (state: AppState) => state.notifications,
  features: (state: AppState) => state.features,
  preferences: (state: AppState) => state.preferences,
  sidebarCollapsed: (state: AppState) => state.sidebarCollapsed
};

export const cacheSelectors = {
  queries: (state: CacheState) => state.queries,
  userData: (state: CacheState) => state.userData,
  appData: (state: CacheState) => state.appData
};

// Real-time sync utilities
export const syncUtils = {
  // Manual sync with server
  syncAppState: async () => {
    try {
      // Implementation would depend on your backend
      console.log('Syncing app state with server...');
    } catch (error) {
      console.error('Failed to sync app state:', error);
    }
  },
  
  // Subscribe to real-time updates
  subscribeToUpdates: () => {
    // Implementation would depend on your real-time solution (WebSocket, SSE, etc.)
    console.log('Subscribing to real-time updates...');
    
    return () => {
      console.log('Unsubscribing from updates...');
    };
  },
  
  // Conflict resolution
  resolveConflict: <T>(clientState: T, serverState: T, strategy: 'client' | 'server' | 'merge' = 'merge'): T => {
    switch (strategy) {
      case 'client':
        return clientState;
      case 'server':
        return serverState;
      case 'merge':
        return { ...serverState, ...clientState };
      default:
        return clientState;
    }
  }
};

// Hook for temporal features (undo/redo) - simplified implementation
export const useTemporalStore = () => {
  return {
    undo: () => {
      console.log('Undo functionality - would integrate with zundo temporal middleware');
    },
    redo: () => {
      console.log('Redo functionality - would integrate with zundo temporal middleware');
    },
    canUndo: false,
    canRedo: false,
    clear: () => {
      console.log('Clear history functionality');
    }
  };
};

const enhancedStoreExports = {
  useAppStore,
  useCacheStore,
  useTemporalStore,
  appSelectors,
  cacheSelectors,
  syncUtils
};

export default enhancedStoreExports;