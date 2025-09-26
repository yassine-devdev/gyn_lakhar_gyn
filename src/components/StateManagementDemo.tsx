'use client';

import { useState, useEffect } from 'react';
import { useAppStore, useCacheStore, appSelectors, syncUtils } from '../store/enhanced';
import { useRealtimeSync, stateSyncUtils } from '../store/realtime';

// State Management Demo Component
export function StateManagementDemo() {
  const [isClient, setIsClient] = useState(false);
  
  // App store hooks
  const theme = useAppStore(appSelectors.theme);
  const sidebarCollapsed = useAppStore(appSelectors.sidebarCollapsed);
  const notifications = useAppStore(appSelectors.notifications);
  const features = useAppStore(appSelectors.features);
  const preferences = useAppStore(appSelectors.preferences);
  
  // App store actions
  const { 
    setTheme, 
    toggleSidebar, 
    addNotification, 
    removeNotification,
    clearNotifications,
    updateFeature,
    updatePreferences,
    resetState
  } = useAppStore();

  // Cache store
  const { setQuery, getQuery, clearCache } = useCacheStore();
  
  // Real-time sync
  const realtimeSync = useRealtimeSync({
    enabled: false, // Disabled for demo
    endpoint: 'ws://localhost:8080/ws'
  });

  useEffect(() => {
    setIsClient(true);
    
    // Demo some cache operations
    setQuery('user-profile', { name: 'John Doe', email: 'john@example.com' });
    setQuery('app-config', { version: '1.0.0', features: ['dark-mode', 'notifications'] });

    // Subscribe to sync events if enabled
    if (realtimeSync.isEnabled) {
      const unsubscribe = realtimeSync.subscribe?.((event) => {
        console.log('Sync event received:', event);
      });
      
      return unsubscribe;
    }
  }, [realtimeSync, setQuery]);

  if (!isClient) {
    return <div>Loading state management demo...</div>;
  }

  const handleAddTestNotification = () => {
    addNotification({
      title: 'Test Notification',
      message: `Created at ${new Date().toLocaleTimeString()}`,
      type: 'info'
    });
  };

  const handleTestCacheQuery = () => {
    const profile = getQuery('user-profile');
    const config = getQuery('app-config');
    
    addNotification({
      title: 'Cache Query Results',
      message: `Profile: ${profile ? 'Found' : 'Not found'}, Config: ${config ? 'Found' : 'Not found'}`,
      type: 'success'
    });
  };

  const handleSyncState = async () => {
    await syncUtils.syncAppState();
    addNotification({
      title: 'State Sync',
      message: 'App state synchronized with server',
      type: 'success'
    });
  };

  const handleBatchSync = () => {
    stateSyncUtils.batchSync([
      { theme },
      { features },
      { preferences }
    ]);
    addNotification({
      title: 'Batch Sync',
      message: 'Multiple state slices synchronized',
      type: 'info'
    });
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Enhanced State Management Demo</h1>
        <p className="text-gray-600">
          Showcase of React Query + Zustand with real-time sync capabilities
        </p>
      </div>

      {/* Theme Controls */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold mb-4">Theme Management</h2>
        <div className="flex gap-2 mb-4">
          {(['light', 'dark', 'system'] as const).map((themeOption) => (
            <button
              key={themeOption}
              onClick={() => setTheme(themeOption)}
              className={`px-4 py-2 rounded transition-colors ${
                theme === themeOption
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {themeOption.charAt(0).toUpperCase() + themeOption.slice(1)}
            </button>
          ))}
        </div>
        <p className="text-sm text-gray-600">Current theme: {theme}</p>
      </div>

      {/* UI State Controls */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold mb-4">UI State Management</h2>
        <div className="flex gap-4 mb-4">
          <button
            onClick={toggleSidebar}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
          >
            {sidebarCollapsed ? 'Expand' : 'Collapse'} Sidebar
          </button>
          <button
            onClick={handleAddTestNotification}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            Add Test Notification
          </button>
          <button
            onClick={clearNotifications}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            Clear Notifications
          </button>
        </div>
        <div className="text-sm text-gray-600">
          <p>Sidebar: {sidebarCollapsed ? 'Collapsed' : 'Expanded'}</p>
          <p>Notifications: {notifications.length} active</p>
        </div>
      </div>

      {/* Feature Flags */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold mb-4">Feature Flags</h2>
        <div className="grid grid-cols-2 gap-4 mb-4">
          {Object.entries(features).map(([feature, enabled]) => (
            <label key={feature} className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => updateFeature(feature as keyof typeof features, e.target.checked)}
                className="rounded"
              />
              <span className="text-sm">
                {feature.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* User Preferences */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold mb-4">User Preferences</h2>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-1">Language</label>
            <select
              value={preferences.language}
              onChange={(e) => updatePreferences({ language: e.target.value })}
              className="w-full p-2 border rounded"
              title="Select language preference"
            >
              <option value="en">English</option>
              <option value="fr">Français</option>
              <option value="es">Español</option>
              <option value="de">Deutsch</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Timezone</label>
            <input
              type="text"
              value={preferences.timezone}
              onChange={(e) => updatePreferences({ timezone: e.target.value })}
              className="w-full p-2 border rounded"
              placeholder="America/New_York"
            />
          </div>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={preferences.reducedMotion}
              onChange={(e) => updatePreferences({ reducedMotion: e.target.checked })}
              className="rounded"
            />
            <span className="text-sm">Reduced Motion</span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={preferences.soundEnabled}
              onChange={(e) => updatePreferences({ soundEnabled: e.target.checked })}
              className="rounded"
            />
            <span className="text-sm">Sound Enabled</span>
          </label>
        </div>
      </div>

      {/* Cache Management */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold mb-4">Cache Management</h2>
        <div className="flex gap-2 mb-4">
          <button
            onClick={handleTestCacheQuery}
            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
          >
            Test Cache Query
          </button>
          <button
            onClick={() => clearCache()}
            className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 transition-colors"
          >
            Clear Cache
          </button>
        </div>
      </div>

      {/* Real-time Sync */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold mb-4">Real-time Synchronization</h2>
        <div className="flex gap-2 mb-4">
          <button
            onClick={handleSyncState}
            className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors"
          >
            Manual Sync
          </button>
          <button
            onClick={handleBatchSync}
            className="px-4 py-2 bg-teal-600 text-white rounded hover:bg-teal-700 transition-colors"
          >
            Batch Sync
          </button>
          <button
            onClick={() => realtimeSync.connect?.()}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
          >
            Connect WebSocket
          </button>
          <button
            onClick={() => realtimeSync.disconnect?.()}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            Disconnect
          </button>
        </div>
        <div className="text-sm text-gray-600">
          <p>Real-time sync: {realtimeSync.isEnabled ? 'Enabled' : 'Disabled'}</p>
          <p>Status: {realtimeSync.getStatus?.()?.connected ? 'Connected' : 'Disconnected'}</p>
        </div>
      </div>

      {/* State Reset */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold mb-4">State Management</h2>
        <div className="flex gap-2">
          <button
            onClick={resetState}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            Reset All State
          </button>
        </div>
        <p className="text-sm text-gray-600 mt-2">
          This will reset all state to initial values
        </p>
      </div>

      {/* Active Notifications */}
      {notifications.length > 0 && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border">
          <h2 className="text-xl font-semibold mb-4">Active Notifications</h2>
          <div className="space-y-2">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-3 rounded border-l-4 flex justify-between items-center ${
                  notification.type === 'success' ? 'bg-green-50 border-green-400' :
                  notification.type === 'error' ? 'bg-red-50 border-red-400' :
                  notification.type === 'warning' ? 'bg-yellow-50 border-yellow-400' :
                  'bg-blue-50 border-blue-400'
                }`}
              >
                <div>
                  <p className="font-medium">{notification.title}</p>
                  {notification.message && (
                    <p className="text-sm text-gray-600">{notification.message}</p>
                  )}
                  <p className="text-xs text-gray-500">
                    {new Date(notification.timestamp).toLocaleTimeString()}
                  </p>
                </div>
                <button
                  onClick={() => removeNotification(notification.id)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default StateManagementDemo;