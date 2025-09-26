import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAuthStore } from '@/store/auth';
import { nhost } from '@/lib/nhost';

// Mock Nhost client - use factory function to avoid hoisting issues
vi.mock('@/lib/nhost', () => ({
  nhost: {
    auth: {
      getUser: vi.fn(),
      signInEmailPassword: vi.fn(),
      signUpEmailPassword: vi.fn(),
      signOut: vi.fn(),
      onAuthStateChanged: vi.fn(),
      getAccessToken: vi.fn(),
      refreshSession: vi.fn(),
      changePassword: vi.fn(),
      resetPassword: vi.fn(),
      sendVerificationEmail: vi.fn(),
    },
    graphql: {
      request: vi.fn(),
    },
    storage: {
      upload: vi.fn(),
    },
  },
}));

const mockNhost = vi.mocked(nhost);

describe('Auth Store', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset store state
    useAuthStore.getState().clearAuthState();
  });

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const { result } = renderHook(() => useAuthStore());
      
      expect(result.current.session).toBe(null);
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.isLoading).toBe(true);
      expect(result.current.profile).toBe(null);
      expect(result.current.loginAttempts).toBe(0);
      expect(result.current.passwordResetRequested).toBe(false);
      expect(result.current.emailVerificationSent).toBe(false);
    });
  });

  describe('Authentication Actions', () => {
    it('should handle successful sign in', async () => {
      const { result } = renderHook(() => useAuthStore());

      const mockUser = {
        id: '123',
        email: 'test@example.com',
        displayName: 'Test User',
        avatarUrl: '',
        roles: [{ role: 'student' }],
        emailVerified: true,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
      };

      mockNhost.auth.signInEmailPassword.mockResolvedValue({
        user: mockUser,
        session: {
          accessToken: 'mock-token',
          refreshToken: 'mock-refresh',
        },
        error: null,
      });

      await act(async () => {
        const response = await result.current.signIn('test@example.com', 'password123');
        expect(response.success).toBe(true);
      });

      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.session?.user).toEqual(mockUser);
    });

    it('should handle sign in failure', async () => {
      const { result } = renderHook(() => useAuthStore());

      mockNhost.auth.signInEmailPassword.mockResolvedValue({
        user: null,
        session: null,
        error: { message: 'Invalid credentials' },
      });

      await act(async () => {
        const response = await result.current.signIn('test@example.com', 'wrongpassword');
        expect(response.success).toBe(false);
        expect(response.error).toBe('Invalid credentials');
      });

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.session).toBe(null);
    });

    it('should handle successful sign up', async () => {
      const { result } = renderHook(() => useAuthStore());

      const mockUser = {
        id: '123',
        email: 'test@example.com',
        displayName: 'Test User',
        avatarUrl: '',
        roles: [{ role: 'student' }],
        emailVerified: false,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
      };

      mockNhost.auth.signUpEmailPassword.mockResolvedValue({
        user: mockUser,
        session: {
          accessToken: 'mock-token',
          refreshToken: 'mock-refresh',
        },
        error: null,
      });

      const userData = {
        personal: {
          firstName: 'Test',
          lastName: 'User',
        },
      };

      await act(async () => {
        const response = await result.current.signUp('test@example.com', 'password123', userData);
        expect(response.success).toBe(true);
      });

      expect(result.current.isAuthenticated).toBe(true);
    });

    it('should handle sign up failure', async () => {
      const { result } = renderHook(() => useAuthStore());

      mockNhost.auth.signUpEmailPassword.mockResolvedValue({
        user: null,
        session: null,
        error: { message: 'User already exists' },
      });

      await act(async () => {
        const response = await result.current.signUp('test@example.com', 'password123');
        expect(response.success).toBe(false);
        expect(response.error).toBe('User already exists');
      });

      expect(result.current.isAuthenticated).toBe(false);
    });

    it('should handle sign out', async () => {
      const { result } = renderHook(() => useAuthStore());

      // First set up authenticated state
      const mockUser = {
        id: '123',
        email: 'test@example.com',
        displayName: 'Test User',
        avatarUrl: '',
        roles: [{ role: 'student' }],
        emailVerified: true,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
      };

      mockNhost.auth.signInEmailPassword.mockResolvedValue({
        user: mockUser,
        session: {
          accessToken: 'mock-token',
          refreshToken: 'mock-refresh',
        },
        error: null,
      });

      await act(async () => {
        await result.current.signIn('test@example.com', 'password123');
      });

      expect(result.current.isAuthenticated).toBe(true);

      // Now sign out
      mockNhost.auth.signOut.mockResolvedValue({ error: null });

      await act(async () => {
        await result.current.signOut();
      });

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.session).toBe(null);
    });
  });

  describe('Profile Management', () => {
    it('should handle profile updates', async () => {
      const { result } = renderHook(() => useAuthStore());

      // Set up authenticated user first
      const mockUser = {
        id: '123',
        email: 'test@example.com',
        displayName: 'Test User',
        avatarUrl: '',
        roles: [{ role: 'student' }],
        emailVerified: true,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
      };

      mockNhost.auth.signInEmailPassword.mockResolvedValue({
        user: mockUser,
        session: {
          accessToken: 'mock-token',
          refreshToken: 'mock-refresh',
        },
        error: null,
      });

      await act(async () => {
        await result.current.signIn('test@example.com', 'password123');
      });

      // Mock successful profile update
      mockNhost.graphql.request.mockResolvedValue({
        data: {
          updateUser: {
            id: '123',
            displayName: 'Updated Name',
            avatarUrl: 'https://example.com/avatar.jpg',
          },
        },
      });

      const profileUpdates = {
        personal: {
          firstName: 'Updated',
          lastName: 'Name',
        },
      };

      await act(async () => {
        const response = await result.current.updateProfile(profileUpdates);
        expect(response.success).toBe(true);
      });

      expect(result.current.profile?.personal?.firstName).toBe('Updated');
      expect(result.current.profile?.personal?.lastName).toBe('Name');
    });

    it('should handle profile update failures', async () => {
      const { result } = renderHook(() => useAuthStore());

      // Set up authenticated user first
      const mockUser = {
        id: '123',
        email: 'test@example.com',
        displayName: 'Test User',
        avatarUrl: '',
        roles: [{ role: 'student' }],
        emailVerified: true,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
      };

      mockNhost.auth.signInEmailPassword.mockResolvedValue({
        user: mockUser,
        session: {
          accessToken: 'mock-token',
          refreshToken: 'mock-refresh',
        },
        error: null,
      });

      await act(async () => {
        await result.current.signIn('test@example.com', 'password123');
      });

      // Mock failed profile update
      mockNhost.graphql.request.mockRejectedValue(new Error('Update failed'));

      const profileUpdates = {
        personal: {
          firstName: 'Updated',
          lastName: 'Name',
        },
      };

      await act(async () => {
        const response = await result.current.updateProfile(profileUpdates);
        expect(response.success).toBe(false);
        expect(response.error).toBe('Update failed');
      });
    });
  });

  describe('Security Actions', () => {
    it('should handle password change', async () => {
      const { result } = renderHook(() => useAuthStore());

      mockNhost.auth.changePassword.mockResolvedValue({
        error: null,
      });

      await act(async () => {
        const response = await result.current.changePassword('oldpassword', 'newpassword');
        expect(response.success).toBe(true);
      });

      expect(mockNhost.auth.changePassword).toHaveBeenCalledWith({
        oldPassword: 'oldpassword',
        newPassword: 'newpassword',
      });
    });

    it('should handle password reset request', async () => {
      const { result } = renderHook(() => useAuthStore());

      mockNhost.auth.resetPassword.mockResolvedValue({
        error: null,
      });

      await act(async () => {
        const response = await result.current.requestPasswordReset('test@example.com');
        expect(response.success).toBe(true);
      });

      expect(result.current.passwordResetRequested).toBe(true);
      expect(mockNhost.auth.resetPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
      });
    });
  });

  describe('Permission System', () => {
    it('should check permissions correctly', async () => {
      const { result } = renderHook(() => useAuthStore());

      // Set up authenticated user with student role
      const mockUser = {
        id: '123',
        email: 'test@example.com',
        displayName: 'Test User',
        avatarUrl: '',
        roles: [{ role: 'student' }],
        emailVerified: true,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
      };

      mockNhost.auth.signInEmailPassword.mockResolvedValue({
        user: mockUser,
        session: {
          accessToken: 'mock-token',
          refreshToken: 'mock-refresh',
        },
        error: null,
      });

      await act(async () => {
        await result.current.signIn('test@example.com', 'password123');
      });

      // Test role checking
      expect(result.current.hasRole('student')).toBe(true);
      expect(result.current.hasRole('teacher')).toBe(false);
      expect(result.current.hasRole('admin')).toBe(false);

      // Test permission checking
      expect(result.current.canAccess('course', 'read')).toBe(true);
      expect(result.current.canAccess('course', 'create')).toBe(false);
    });
  });

  describe('Session Management', () => {
    it('should update last activity', () => {
      const { result } = renderHook(() => useAuthStore());

      const initialTime = Date.now();
      
      act(() => {
        result.current.updateLastActivity();
      });

      // Check that last activity was updated (approximately)
      expect(result.current.session?.lastActivity).toBeGreaterThanOrEqual(initialTime);
    });

    it('should check session validity', async () => {
      const { result } = renderHook(() => useAuthStore());

      // Initially no session
      expect(result.current.checkSessionValidity()).toBe(false);

      // Set up authenticated user
      const mockUser = {
        id: '123',
        email: 'test@example.com',
        displayName: 'Test User',
        avatarUrl: '',
        roles: [{ role: 'student' }],
        emailVerified: true,
        createdAt: '2023-01-01T00:00:00.000Z',
        updatedAt: '2023-01-01T00:00:00.000Z',
      };

      mockNhost.auth.signInEmailPassword.mockResolvedValue({
        user: mockUser,
        session: {
          accessToken: 'mock-token',
          refreshToken: 'mock-refresh',
        },
        error: null,
      });

      await act(async () => {
        await result.current.signIn('test@example.com', 'password123');
      });

      // Should have valid session now
      expect(result.current.checkSessionValidity()).toBe(true);
    });

    it('should clear auth state', () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.clearAuthState();
      });

      expect(result.current.session).toBe(null);
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.profile).toBe(null);
      expect(result.current.loginAttempts).toBe(0);
      expect(result.current.passwordResetRequested).toBe(false);
      expect(result.current.emailVerificationSent).toBe(false);
    });
  });
});
