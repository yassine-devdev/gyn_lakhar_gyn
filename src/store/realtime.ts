'use client';

import type { AppState } from './enhanced';
import { useAppStore } from './enhanced';

// Real-time sync configuration
export interface RealtimeSyncConfig {
  enabled: boolean;
  endpoint?: string;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  syncInterval?: number;
  conflictResolution?: 'client-wins' | 'server-wins' | 'merge';
}

// Sync event types
export type SyncEvent = 
  | { type: 'state-update'; data: Partial<AppState> }
  | { type: 'feature-toggle'; data: { feature: string; enabled: boolean } }
  | { type: 'notification'; data: { title: string; message: string; type: string } }
  | { type: 'theme-change'; data: { theme: AppState['theme'] } }
  | { type: 'preferences-update'; data: Partial<AppState['preferences']> };

// WebSocket connection manager
class RealtimeSyncManager {
  private ws: WebSocket | null = null;
  private config: RealtimeSyncConfig;
  private reconnectAttempts = 0;
  private isConnected = false;
  private subscribers: Set<(event: SyncEvent) => void> = new Set();

  constructor(config: RealtimeSyncConfig) {
    this.config = {
      reconnectInterval: 3000,
      maxReconnectAttempts: 5,
      syncInterval: 30000,
      conflictResolution: 'merge',
      ...config
    };
  }

  // Initialize connection
  connect(): void {
    if (!this.config.enabled || !this.config.endpoint) {
      console.log('Real-time sync disabled or no endpoint configured');
      return;
    }

    try {
      this.ws = new WebSocket(this.config.endpoint);
      
      this.ws.onopen = () => {
        console.log('Real-time sync connected');
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.startPeriodicSync();
      };

      this.ws.onmessage = (event) => {
        try {
          const syncEvent: SyncEvent = JSON.parse(event.data);
          this.handleServerEvent(syncEvent);
        } catch (error) {
          console.error('Failed to parse sync message:', error);
        }
      };

      this.ws.onclose = () => {
        console.log('Real-time sync disconnected');
        this.isConnected = false;
        this.attemptReconnect();
      };

      this.ws.onerror = (error) => {
        console.error('Real-time sync error:', error);
      };

    } catch (error) {
      console.error('Failed to establish real-time connection:', error);
    }
  }

  // Disconnect WebSocket
  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
      this.isConnected = false;
    }
  }

  // Attempt to reconnect
  private attemptReconnect(): void {
    if (this.reconnectAttempts < this.config.maxReconnectAttempts!) {
      this.reconnectAttempts++;
      console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.config.maxReconnectAttempts})`);
      
      setTimeout(() => {
        this.connect();
      }, this.config.reconnectInterval);
    } else {
      console.error('Max reconnection attempts reached');
    }
  }

  // Handle incoming server events
  private handleServerEvent(event: SyncEvent): void {
    const store = useAppStore.getState();

    switch (event.type) {
      case 'state-update':
        this.handleStateUpdate(event.data);
        break;
      
      case 'feature-toggle':
        store.updateFeature(
          event.data.feature as keyof AppState['features'], 
          event.data.enabled
        );
        break;
      
      case 'notification':
        store.addNotification({
          title: event.data.title,
          message: event.data.message,
          type: event.data.type as 'success' | 'error' | 'warning' | 'info'
        });
        break;
      
      case 'theme-change':
        store.setTheme(event.data.theme);
        break;
      
      case 'preferences-update':
        store.updatePreferences(event.data);
        break;
    }

    // Notify subscribers
    this.subscribers.forEach(subscriber => subscriber(event));
  }

  // Handle full state updates with conflict resolution
  private handleStateUpdate(serverState: Partial<AppState>): void {
    const store = useAppStore.getState();
    const clientState = {
      theme: store.theme,
      features: store.features,
      preferences: store.preferences
    };

    let resolvedState: Partial<AppState>;

    switch (this.config.conflictResolution) {
      case 'client-wins':
        resolvedState = clientState;
        break;
      
      case 'server-wins':
        resolvedState = serverState;
        break;
      
      case 'merge':
      default:
        resolvedState = {
          ...serverState,
          ...clientState,
          features: { ...serverState.features, ...clientState.features },
          preferences: { ...serverState.preferences, ...clientState.preferences }
        };
        break;
    }

    // Apply resolved state
    if (resolvedState.theme) store.setTheme(resolvedState.theme);
    if (resolvedState.features) {
      Object.entries(resolvedState.features).forEach(([key, value]) => {
        store.updateFeature(key as keyof AppState['features'], value);
      });
    }
    if (resolvedState.preferences) {
      store.updatePreferences(resolvedState.preferences);
    }
  }

  // Send state to server
  sendStateUpdate(data: Partial<AppState>): void {
    if (this.isConnected && this.ws) {
      const event: SyncEvent = { type: 'state-update', data };
      this.ws.send(JSON.stringify(event));
    }
  }

  // Subscribe to sync events
  subscribe(callback: (event: SyncEvent) => void): () => void {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  // Periodic sync with server
  private startPeriodicSync(): void {
    if (this.config.syncInterval) {
      setInterval(() => {
        if (this.isConnected) {
          const store = useAppStore.getState();
          this.sendStateUpdate({
            theme: store.theme,
            features: store.features,
            preferences: store.preferences
          });
        }
      }, this.config.syncInterval);
    }
  }

  // Get connection status
  getStatus(): { connected: boolean; attempts: number } {
    return {
      connected: this.isConnected,
      attempts: this.reconnectAttempts
    };
  }
}

// Create singleton instance
let syncManager: RealtimeSyncManager | null = null;

export const createRealtimeSync = (config: RealtimeSyncConfig): RealtimeSyncManager => {
  if (!syncManager) {
    syncManager = new RealtimeSyncManager(config);
  }
  return syncManager;
};

// React hook for real-time sync
export const useRealtimeSync = (config?: Partial<RealtimeSyncConfig>) => {
  const defaultConfig: RealtimeSyncConfig = {
    enabled: process.env.NODE_ENV === 'development', // Enable in dev for testing
    endpoint: process.env.NEXT_PUBLIC_WS_ENDPOINT || 'ws://localhost:8080/ws',
    ...config
  };

  if (!syncManager) {
    syncManager = createRealtimeSync(defaultConfig);
  }

  const connect = () => syncManager?.connect();
  const disconnect = () => syncManager?.disconnect();
  const sendUpdate = (data: Partial<AppState>) => syncManager?.sendStateUpdate(data);
  const subscribe = (callback: (event: SyncEvent) => void) => syncManager?.subscribe(callback);
  const getStatus = () => syncManager?.getStatus();

  return {
    connect,
    disconnect,
    sendUpdate,
    subscribe,
    getStatus,
    isEnabled: defaultConfig.enabled
  };
};

// State synchronization utilities
export const stateSyncUtils = {
  // Batch sync multiple state changes
  batchSync: (updates: Partial<AppState>[]) => {
    if (syncManager) {
      updates.forEach(update => {
        if (syncManager) {
          syncManager.sendStateUpdate(update);
        }
      });
    }
  },

  // Sync specific state slice
  syncSlice: (slice: 'theme' | 'features' | 'preferences') => {
    const store = useAppStore.getState();
    const data: Partial<AppState> = {
      [slice]: store[slice]
    };
    syncManager?.sendStateUpdate(data);
  },

  // Force full state sync
  syncFull: () => {
    const store = useAppStore.getState();
    syncManager?.sendStateUpdate({
      theme: store.theme,
      features: store.features,
      preferences: store.preferences
    });
  },

  // Handle offline/online states
  handleOnlineStatus: () => {
    const syncOnline = () => {
      console.log('Back online - reconnecting sync...');
      syncManager?.connect();
    };

    const syncOffline = () => {
      console.log('Gone offline - disconnecting sync...');
      syncManager?.disconnect();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('online', syncOnline);
      window.addEventListener('offline', syncOffline);

      return () => {
        window.removeEventListener('online', syncOnline);
        window.removeEventListener('offline', syncOffline);
      };
    }

    return () => {};
  }
};

const realtimeExports = {
  createRealtimeSync,
  useRealtimeSync,
  stateSyncUtils
};

export default realtimeExports;