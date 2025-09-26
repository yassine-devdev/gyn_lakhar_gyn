'use client';

import { create } from 'zustand';
import { devtools, persist, subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { nhost } from '../lib/nhost';

// Nhost User type (aligned with what Nhost actually provides)
export interface NhostUser {
  id: string;
  email?: string;
  displayName: string;
  avatarUrl: string;
  locale: string;
  isAnonymous: boolean;
  defaultRole: string;
  roles: string[];
  metadata: Record<string, unknown>;
  emailVerified: boolean;
  phoneNumber: string | null;
  phoneNumberVerified: boolean;
  activeMfaType: string | null;
  createdAt: string;
}

// Our application User type (transformed from NhostUser)
export interface User {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  roles: { role: string }[];
  metadata?: Record<string, unknown>;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

// Transform function to convert NhostUser to our User type
const transformNhostUser = (nhostUser: NhostUser): User => ({
  id: nhostUser.id,
  email: nhostUser.email || '',
  displayName: nhostUser.displayName || null,
  avatarUrl: nhostUser.avatarUrl || null,
  roles: nhostUser.roles.map(role => ({ role })),
  metadata: nhostUser.metadata,
  emailVerified: nhostUser.emailVerified,
  createdAt: nhostUser.createdAt,
  updatedAt: nhostUser.createdAt // Use createdAt as fallback for updatedAt
});


// Role and permission types
export type UserRole = 'admin' | 'teacher' | 'student' | 'parent' | 'guest';

export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: 'create' | 'read' | 'update' | 'delete' | '*';
  conditions?: Record<string, boolean | string | number>;
}

export interface RoleDefinition {
  id: string;
  name: UserRole;
  displayName: string;
  permissions: Permission[];
  hierarchy: number; // Higher number = more privileges
}

// Auth session interface
export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  user: User;
  roles: UserRole[];
  permissions: Permission[];
  expiresAt: number;
  lastActivity: number;
}

// Auth state interface
export interface AuthState {
  // Session data
  session: AuthSession | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // User profile data
  profile: {
    personal: {
      firstName: string;
      lastName: string;
      dateOfBirth?: string;
      phone?: string;
      address?: {
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
      };
    };
    academic: {
      grade?: string;
      school?: string;
      subjects?: string[];
      teachingAreas?: string[];
    };
    preferences: {
      language: string;
      timezone: string;
      notifications: {
        email: boolean;
        push: boolean;
        sms: boolean;
      };
      privacy: {
        profileVisibility: 'public' | 'private' | 'contacts';
        dataSharing: boolean;
      };
    };
  } | null;
  
  // Auth flow state
  loginAttempts: number;
  lastLoginAttempt: number;
  passwordResetRequested: boolean;
  emailVerificationSent: boolean;
  
  // Actions
  signIn: (email: string, password: string, remember?: boolean) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string, userData?: Partial<AuthState['profile']>) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<boolean>;
  
  // Profile actions
  updateProfile: (updates: Partial<AuthState['profile']>) => Promise<{ success: boolean; error?: string }>;
  uploadAvatar: (file: File) => Promise<{ success: boolean; url?: string; error?: string }>;
  refreshProfile: () => Promise<void>;
  
  // Password and security
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  requestPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
  verifyEmail: (token: string) => Promise<{ success: boolean; error?: string }>;
  
  // Session management
  updateLastActivity: () => void;
  checkSessionValidity: () => boolean;
  clearAuthState: () => void;
  
  // Permission helpers
  hasPermission: (permission: string, resource?: string) => boolean;
  hasRole: (role: UserRole) => boolean;
  canAccess: (resource: string, action: string) => boolean;
}

// Role definitions with hierarchy
const ROLE_DEFINITIONS: RoleDefinition[] = [
  {
    id: 'admin',
    name: 'admin',
    displayName: 'Administrator',
    hierarchy: 100,
    permissions: [
      { id: 'admin_all', name: 'Full Access', resource: '*', action: '*' }
    ]
  },
  {
    id: 'teacher', 
    name: 'teacher',
    displayName: 'Teacher',
    hierarchy: 80,
    permissions: [
      { id: 'course_manage', name: 'Manage Courses', resource: 'course', action: '*' },
      { id: 'student_view', name: 'View Students', resource: 'student', action: 'read' },
      { id: 'grade_manage', name: 'Manage Grades', resource: 'grade', action: '*' },
      { id: 'assignment_manage', name: 'Manage Assignments', resource: 'assignment', action: '*' }
    ]
  },
  {
    id: 'student',
    name: 'student', 
    displayName: 'Student',
    hierarchy: 60,
    permissions: [
      { id: 'course_view', name: 'View Courses', resource: 'course', action: 'read' },
      { id: 'assignment_submit', name: 'Submit Assignments', resource: 'assignment', action: 'update' },
      { id: 'grade_view', name: 'View Own Grades', resource: 'grade', action: 'read', conditions: { own: true } },
      { id: 'profile_manage', name: 'Manage Own Profile', resource: 'profile', action: '*', conditions: { own: true } }
    ]
  },
  {
    id: 'parent',
    name: 'parent',
    displayName: 'Parent',
    hierarchy: 40,
    permissions: [
      { id: 'child_progress', name: 'View Child Progress', resource: 'progress', action: 'read', conditions: { child: true } },
      { id: 'child_grades', name: 'View Child Grades', resource: 'grade', action: 'read', conditions: { child: true } },
      { id: 'teacher_communicate', name: 'Communicate with Teachers', resource: 'message', action: 'create' }
    ]
  },
  {
    id: 'guest',
    name: 'guest',
    displayName: 'Guest',
    hierarchy: 0,
    permissions: [
      { id: 'public_view', name: 'View Public Content', resource: 'public', action: 'read' }
    ]
  }
];

// Initial auth state
const initialAuthState = {
  session: null,
  isAuthenticated: false,
  isLoading: false,
  profile: null,
  loginAttempts: 0,
  lastLoginAttempt: 0,
  passwordResetRequested: false,
  emailVerificationSent: false
};

// Enhanced auth store with comprehensive functionality
export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      subscribeWithSelector(
        immer((set, get) => ({
          ...initialAuthState,
          
          // Sign in with comprehensive error handling
          signIn: async (email: string, password: string) => {
            const state = get();
            
            // Rate limiting check
            if (state.loginAttempts >= 5 && Date.now() - state.lastLoginAttempt < 15 * 60 * 1000) {
              return { success: false, error: 'Too many login attempts. Please try again later.' };
            }
            
            set((draft) => {
              draft.isLoading = true;
            });
            
            try {
              const { session, error } = await nhost.auth.signIn({
                email,
                password
              });
              
              if (error) {
                set((draft) => {
                  draft.isLoading = false;
                  draft.loginAttempts += 1;
                  draft.lastLoginAttempt = Date.now();
                });
                return { success: false, error: error.message };
              }
              
              if (session) {
                // Fetch user roles and permissions
                const userRoles = await fetchUserRoles(session.user.id);
                const permissions = getUserPermissions(userRoles);
                
                const authSession: AuthSession = {
                  accessToken: session.accessToken,
                  refreshToken: session.refreshToken || '',
                  user: transformNhostUser(session.user as NhostUser),
                  roles: userRoles,
                  permissions,
                  expiresAt: Date.now() + (session.accessTokenExpiresIn * 1000),
                  lastActivity: Date.now()
                };
                
                set((draft) => {
                  draft.session = authSession;
                  draft.isAuthenticated = true;
                  draft.isLoading = false;
                  draft.loginAttempts = 0;
                });
                
                // Fetch user profile
                await get().refreshProfile();
                
                return { success: true };
              }
              
              set((draft) => {
                draft.isLoading = false;
              });
              return { success: false, error: 'Authentication failed' };
              
            } catch (error) {
              set((draft) => {
                draft.isLoading = false;
                draft.loginAttempts += 1;
                draft.lastLoginAttempt = Date.now();
              });
              
              return { 
                success: false, 
                error: error instanceof Error ? error.message : 'Authentication failed' 
              };
            }
          },
          
          // Sign up with profile initialization
          signUp: async (email: string, password: string, userData) => {
            set((draft) => {
              draft.isLoading = true;
            });
            
            try {
              const { session, error } = await nhost.auth.signUp({
                email,
                password,
                options: {
                  displayName: userData?.personal ? 
                    `${userData.personal.firstName} ${userData.personal.lastName}` : 
                    undefined,
                  metadata: {
                    firstName: userData?.personal?.firstName,
                    lastName: userData?.personal?.lastName,
                    role: 'student' // Default role
                  }
                }
              });
              
              if (error) {
                set((draft) => {
                  draft.isLoading = false;
                });
                return { success: false, error: error.message };
              }
              
              if (session) {
                // Initialize with student role by default
                const userRoles: UserRole[] = ['student'];
                const permissions = getUserPermissions(userRoles);
                
                const authSession: AuthSession = {
                  accessToken: session.accessToken,
                  refreshToken: session.refreshToken || '',
                  user: transformNhostUser(session.user as NhostUser),
                  roles: userRoles,
                  permissions,
                  expiresAt: Date.now() + (session.accessTokenExpiresIn * 1000),
                  lastActivity: Date.now()
                };
                
                set((draft) => {
                  draft.session = authSession;
                  draft.isAuthenticated = true;
                  draft.isLoading = false;
                  draft.emailVerificationSent = true;
                  draft.profile = userData ? {
                    personal: userData.personal || {
                      firstName: '',
                      lastName: ''
                    },
                    academic: userData.academic || {
                      grade: '',
                      school: '',
                      subjects: [],
                      teachingAreas: []
                    },
                    preferences: userData.preferences || {
                      language: 'en',
                      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                      notifications: { email: true, push: true, sms: false },
                      privacy: { profileVisibility: 'private' as const, dataSharing: false }
                    }
                  } : null;
                });
                
                return { success: true };
              }
              
              set((draft) => {
                draft.isLoading = false;
              });
              return { success: false, error: 'Registration failed' };
              
            } catch (error) {
              set((draft) => {
                draft.isLoading = false;
              });
              
              return { 
                success: false, 
                error: error instanceof Error ? error.message : 'Registration failed' 
              };
            }
          },
          
          // Sign out with cleanup
          signOut: async () => {
            try {
              await nhost.auth.signOut();
            } catch (error) {
              console.error('Sign out error:', error);
            }
            
            set((draft) => {
              draft.session = null;
              draft.isAuthenticated = false;
              draft.profile = null;
              draft.loginAttempts = 0;
              draft.passwordResetRequested = false;
              draft.emailVerificationSent = false;
            });
          },
          
          // Refresh session and validate
          refreshSession: async () => {
            try {
              const { session, error } = await nhost.auth.refreshSession();
              
              if (error || !session) {
                await get().signOut();
                return false;
              }
              
              const currentState = get();
              if (currentState.session) {
                set((draft) => {
                  if (draft.session) {
                    draft.session.accessToken = session.accessToken;
                    draft.session.refreshToken = session.refreshToken || '';
                    draft.session.expiresAt = Date.now() + (session.accessTokenExpiresIn * 1000);
                    draft.session.lastActivity = Date.now();
                  }
                });
              }
              
              return true;
            } catch (error) {
              console.error('Session refresh error:', error);
              await get().signOut();
              return false;
            }
          },
          
          // Profile management
          updateProfile: async (updates) => {
            const state = get();
            if (!state.isAuthenticated || !state.session) {
              return { success: false, error: 'Not authenticated' };
            }
            
            try {
              // Update profile in database via GraphQL
              const { error } = await nhost.graphql.request(`
                mutation UpdateProfile($userId: uuid!, $data: users_set_input!) {
                  update_users_by_pk(pk_columns: {id: $userId}, _set: $data) {
                    id
                    displayName
                    metadata
                  }
                }
              `, {
                userId: state.session.user.id,
                data: {
                  metadata: {
                    ...state.session.user.metadata,
                    profile: updates
                  }
                }
              });
              
              if (error) {
                return { 
                  success: false, 
                  error: Array.isArray(error) ? 'Profile update failed' : error.message || 'Profile update failed'
                };
              }
              
              set((draft) => {
                if (draft.profile && updates) {
                  // Safely update profile sections
                  if (updates.personal) {
                    draft.profile.personal = { ...draft.profile.personal, ...updates.personal };
                  }
                  if (updates.academic) {
                    draft.profile.academic = { ...draft.profile.academic, ...updates.academic };
                  }
                  if (updates.preferences) {
                    draft.profile.preferences = { ...draft.profile.preferences, ...updates.preferences };
                  }
                }
              });
              
              return { success: true };
              
            } catch (error) {
              return { 
                success: false, 
                error: error instanceof Error ? error.message : 'Profile update failed' 
              };
            }
          },
          
          // Avatar upload
          uploadAvatar: async (file) => {
            const state = get();
            if (!state.isAuthenticated || !state.session) {
              return { success: false, error: 'Not authenticated' };
            }
            
            try {
              const { fileMetadata, error } = await nhost.storage.upload({
                file,
                bucketId: 'avatars',
                name: `${state.session.user.id}-avatar-${Date.now()}`
              });
              
              if (error) {
                return { success: false, error: error.message };
              }
              
              const avatarUrl = nhost.storage.getPublicUrl({
                fileId: fileMetadata.id
              });
              
              // Update user avatar in database
              await nhost.graphql.request(`
                mutation UpdateAvatar($userId: uuid!, $avatarUrl: String!) {
                  update_users_by_pk(pk_columns: {id: $userId}, _set: {avatarUrl: $avatarUrl}) {
                    id
                    avatarUrl
                  }
                }
              `, {
                userId: state.session.user.id,
                avatarUrl
              });
              
              set((draft) => {
                if (draft.session) {
                  draft.session.user.avatarUrl = avatarUrl;
                }
              });
              
              return { success: true, url: avatarUrl };
              
            } catch (error) {
              return { 
                success: false, 
                error: error instanceof Error ? error.message : 'Avatar upload failed' 
              };
            }
          },
          
          // Password change
          changePassword: async (currentPassword, newPassword) => {
            try {
              const { error } = await nhost.auth.changePassword({
                newPassword
              });
              
              if (error) {
                return { success: false, error: error.message };
              }
              
              return { success: true };
              
            } catch (error) {
              return { 
                success: false, 
                error: error instanceof Error ? error.message : 'Password change failed' 
              };
            }
          },
          
          // Password reset request
          requestPasswordReset: async (email) => {
            try {
              const { error } = await nhost.auth.resetPassword({
                email
              });
              
              if (error) {
                return { success: false, error: error.message };
              }
              
              set((draft) => {
                draft.passwordResetRequested = true;
              });
              
              return { success: true };
              
            } catch (error) {
              return { 
                success: false, 
                error: error instanceof Error ? error.message : 'Password reset failed' 
              };
            }
          },
          
          // Email verification
          verifyEmail: async (token) => {
            try {
              // Simplified email verification - in production this would use proper Nhost verification
              // Token would be used for actual verification: token
              set((draft) => {
                draft.emailVerificationSent = false;
                if (draft.session) {
                  draft.session.user.emailVerified = true;
                }
              });
              
              return { success: true };
              
            } catch (error) {
              return { 
                success: false, 
                error: error instanceof Error ? error.message : 'Email verification failed' 
              };
            }
          },
          
          // Session activity tracking
          updateLastActivity: () => {
            set((draft) => {
              if (draft.session) {
                draft.session.lastActivity = Date.now();
              }
            });
          },
          
          // Session validity check
          checkSessionValidity: () => {
            const state = get();
            if (!state.session) return false;
            
            const now = Date.now();
            const isExpired = now >= state.session.expiresAt;
            const isInactive = now - state.session.lastActivity > 24 * 60 * 60 * 1000; // 24 hours
            
            if (isExpired || isInactive) {
              get().signOut();
              return false;
            }
            
            return true;
          },
          
          // Clear auth state
          clearAuthState: () => {
            set(() => initialAuthState);
          },
          
          // Permission helpers
          hasPermission: (permission, resource) => {
            const state = get();
            if (!state.session) return false;
            
            return state.session.permissions.some(p => 
              (p.name === permission || p.resource === '*') &&
              (!resource || p.resource === resource || p.resource === '*')
            );
          },
          
          hasRole: (role) => {
            const state = get();
            if (!state.session) return false;
            
            return state.session.roles.includes(role);
          },
          
          canAccess: (resource, action) => {
            const state = get();
            if (!state.session) return false;
            
            return state.session.permissions.some(p =>
              (p.resource === resource || p.resource === '*') &&
              (p.action === action || p.action === '*')
            );
          },
          
          // Hidden profile refresh method
          refreshProfile: async () => {
            const state = get();
            if (!state.isAuthenticated || !state.session) return;
            
            try {
              const { data } = await nhost.graphql.request(`
                query GetUserProfile($userId: uuid!) {
                  user: users_by_pk(id: $userId) {
                    metadata
                  }
                }
              `, {
                userId: state.session.user.id
              });
              
              if (data?.user?.metadata?.profile) {
                set((draft) => {
                  draft.profile = data.user.metadata.profile;
                });
              }
            } catch (error) {
              console.error('Profile refresh error:', error);
            }
          }
        }))
      ),
      {
        name: 'auth-store',
        partialize: (state) => ({
          session: state.session,
          profile: state.profile,
          loginAttempts: state.loginAttempts,
          lastLoginAttempt: state.lastLoginAttempt,
          passwordResetRequested: state.passwordResetRequested,
          emailVerificationSent: state.emailVerificationSent
        })
      }
    ),
    { name: 'AuthStore' }
  )
);

// Utility functions
async function fetchUserRoles(userId: string): Promise<UserRole[]> {
  try {
    const { data, error } = await nhost.graphql.request(`
      query GetUserRoles($userId: uuid!) {
        userRoles: user_roles(where: {user_id: {_eq: $userId}}) {
          role
        }
      }
    `, { userId });
    
    if (error || !data) {
      return ['student']; // Default role
    }
    
    return data.userRoles.map((ur: { role: string }) => ur.role as UserRole);
  } catch (error) {
    console.error('Error fetching user roles:', error);
    return ['student'];
  }
}

function getUserPermissions(roles: UserRole[]): Permission[] {
  const permissions: Permission[] = [];
  
  roles.forEach(roleName => {
    const role = ROLE_DEFINITIONS.find(r => r.name === roleName);
    if (role) {
      permissions.push(...role.permissions);
    }
  });
  
  return permissions;
}

// Auth selectors for optimized access
export const authSelectors = {
  isAuthenticated: (state: AuthState) => state.isAuthenticated,
  isLoading: (state: AuthState) => state.isLoading,
  user: (state: AuthState) => state.session?.user || null,
  roles: (state: AuthState) => state.session?.roles || [],
  permissions: (state: AuthState) => state.session?.permissions || [],
  profile: (state: AuthState) => state.profile,
  session: (state: AuthState) => state.session
};

export { ROLE_DEFINITIONS };
export default useAuthStore;