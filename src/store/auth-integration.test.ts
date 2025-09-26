import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAuthStore } from '@/store/auth';

describe('Auth Store (Integration)', () => {
  beforeEach(() => {
    // Reset store state before each test
    const { getState } = useAuthStore;
    const initialState = getState();
    useAuthStore.setState(initialState);
  });

  describe('Store Initialization', () => {
    it('should initialize with correct default state', () => {
      const { result } = renderHook(() => useAuthStore());
      
      expect(result.current.user).toBe(null);
      expect(result.current.session).toBe(null);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  describe('Authentication State Management', () => {
    it('should handle user session updates', async () => {
      const { result } = renderHook(() => useAuthStore());
      
      const mockUser = {
        id: 'test-user-id',
        email: 'test@example.com',
        displayName: 'Test User',
        metadata: {},
      };

      const mockSession = {
        accessToken: 'test-token',
        user: mockUser,
      };

      act(() => {
        result.current.setSession(mockSession);
      });

      expect(result.current.user).toEqual(mockUser);
      expect(result.current.session).toEqual(mockSession);
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.isLoading).toBe(false);
    });

    it('should handle logout correctly', async () => {
      const { result } = renderHook(() => useAuthStore());
      
      // First set a user
      const mockSession = {
        accessToken: 'test-token',
        user: { id: 'test', email: 'test@example.com' },
      };

      act(() => {
        result.current.setSession(mockSession);
      });

      expect(result.current.isAuthenticated).toBe(true);

      // Then logout
      act(() => {
        result.current.setSession(null);
      });

      expect(result.current.user).toBe(null);
      expect(result.current.session).toBe(null);
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  describe('Profile Management', () => {
    it('should update user profile correctly', async () => {
      const { result } = renderHook(() => useAuthStore());
      
      const initialUser = {
        id: 'test-user',
        email: 'test@example.com',
        displayName: 'Test User',
        metadata: {},
      };

      act(() => {
        result.current.setSession({
          accessToken: 'token',
          user: initialUser,
        });
      });

      const updatedProfile = {
        displayName: 'Updated User',
        metadata: { bio: 'Updated bio' },
      };

      act(() => {
        result.current.updateProfile(updatedProfile);
      });

      expect(result.current.user?.displayName).toBe('Updated User');
      expect(result.current.user?.metadata).toEqual({ bio: 'Updated bio' });
    });
  });

  describe('Error Handling', () => {
    it('should handle authentication errors gracefully', () => {
      const { result } = renderHook(() => useAuthStore());
      
      const error = 'Authentication failed';

      act(() => {
        result.current.setError(error);
      });

      expect(result.current.error).toBe(error);
      expect(result.current.isLoading).toBe(false);
    });

    it('should clear errors when authentication succeeds', () => {
      const { result } = renderHook(() => useAuthStore());
      
      // Set error first
      act(() => {
        result.current.setError('Some error');
      });

      expect(result.current.error).toBe('Some error');

      // Then authenticate successfully
      act(() => {
        result.current.setSession({
          accessToken: 'token',
          user: { id: 'test', email: 'test@example.com' },
        });
      });

      expect(result.current.error).toBe(null);
      expect(result.current.isAuthenticated).toBe(true);
    });
  });
});