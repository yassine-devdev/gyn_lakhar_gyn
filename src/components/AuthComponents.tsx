'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore, authSelectors, type UserRole } from '../store/auth';

// Protected route wrapper component
interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: UserRole[];
  requiredPermissions?: string[];
  fallback?: React.ReactNode;
  redirectTo?: string;
}

export function ProtectedRoute({
  children,
  requiredRoles = [],
  requiredPermissions = [],
  fallback = <div>Access denied</div>,
  redirectTo = '/login'
}: ProtectedRouteProps) {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  
  const isAuthenticated = useAuthStore(authSelectors.isAuthenticated);
  const isLoading = useAuthStore(authSelectors.isLoading);
  const userRoles = useAuthStore(authSelectors.roles);
  const { hasRole, hasPermission, checkSessionValidity } = useAuthStore();

  useEffect(() => {
    setIsClient(true);
    
    // Check session validity on mount
    if (!checkSessionValidity()) {
      router.push(redirectTo);
      return;
    }
  }, [checkSessionValidity, redirectTo, router]);

  useEffect(() => {
    if (!isClient || isLoading) return;

    // Redirect if not authenticated
    if (!isAuthenticated) {
      router.push(redirectTo);
      return;
    }

    // Check role requirements
    if (requiredRoles.length > 0 && !requiredRoles.some(role => hasRole(role))) {
      router.push('/unauthorized');
      return;
    }

    // Check permission requirements
    if (requiredPermissions.length > 0 && !requiredPermissions.some(permission => hasPermission(permission))) {
      router.push('/unauthorized');
      return;
    }
  }, [
    isClient,
    isAuthenticated,
    isLoading,
    requiredRoles,
    requiredPermissions,
    userRoles,
    hasRole,
    hasPermission,
    router,
    redirectTo
  ]);

  // Show loading state
  if (!isClient || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Show fallback if not authenticated or insufficient permissions
  if (!isAuthenticated || 
      (requiredRoles.length > 0 && !requiredRoles.some(role => hasRole(role))) ||
      (requiredPermissions.length > 0 && !requiredPermissions.some(permission => hasPermission(permission)))) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

// Role-based component rendering
interface RoleGuardProps {
  children: React.ReactNode;
  roles: UserRole[];
  fallback?: React.ReactNode;
}

export function RoleGuard({ children, roles, fallback = null }: RoleGuardProps) {
  const { hasRole } = useAuthStore();
  
  if (!roles.some(role => hasRole(role))) {
    return <>{fallback}</>;
  }
  
  return <>{children}</>;
}

// Permission-based component rendering
interface PermissionGuardProps {
  children: React.ReactNode;
  permissions: string[];
  resource?: string;
  fallback?: React.ReactNode;
}

export function PermissionGuard({ 
  children, 
  permissions, 
  resource, 
  fallback = null 
}: PermissionGuardProps) {
  const { hasPermission, canAccess } = useAuthStore();
  
  const hasRequiredPermission = permissions.some(permission => {
    if (resource) {
      return canAccess(resource, permission);
    }
    return hasPermission(permission);
  });
  
  if (!hasRequiredPermission) {
    return <>{fallback}</>;
  }
  
  return <>{children}</>;
}

// Authentication hook with session management
export function useAuth() {
  const authStore = useAuthStore();
  const router = useRouter();

  const signInWithRedirect = async (email: string, password: string, redirectTo = '/dashboard') => {
    const result = await authStore.signIn(email, password);
    
    if (result.success) {
      router.push(redirectTo);
    }
    
    return result;
  };

  const signUpWithRedirect = async (
    email: string, 
    password: string, 
    userData?: Parameters<typeof authStore.signUp>[2],
    redirectTo = '/dashboard'
  ) => {
    const result = await authStore.signUp(email, password, userData);
    
    if (result.success) {
      router.push(redirectTo);
    }
    
    return result;
  };

  const signOutWithRedirect = async (redirectTo = '/') => {
    await authStore.signOut();
    router.push(redirectTo);
  };

  const requireAuth = (redirectTo = '/login') => {
    if (!authStore.isAuthenticated) {
      router.push(redirectTo);
      return false;
    }
    return true;
  };

  const requireRole = (roles: UserRole[], redirectTo = '/unauthorized') => {
    if (!roles.some(role => authStore.hasRole(role))) {
      router.push(redirectTo);
      return false;
    }
    return true;
  };

  const requirePermission = (permission: string, resource?: string, redirectTo = '/unauthorized') => {
    const hasPermission = resource ? 
      authStore.canAccess(resource, permission) : 
      authStore.hasPermission(permission);
    
    if (!hasPermission) {
      router.push(redirectTo);
      return false;
    }
    return true;
  };

  return {
    // State
    ...authStore,
    
    // Enhanced actions
    signInWithRedirect,
    signUpWithRedirect,
    signOutWithRedirect,
    
    // Guards
    requireAuth,
    requireRole,
    requirePermission
  };
}

// Session management hook
export function useSessionManager() {
  const { refreshSession, checkSessionValidity, updateLastActivity, signOut } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    let refreshInterval: NodeJS.Timeout;
    let activityInterval: NodeJS.Timeout;

    const setupSessionManagement = () => {
      // Auto-refresh session every 30 minutes
      refreshInterval = setInterval(async () => {
        const isValid = await refreshSession();
        if (!isValid) {
          router.push('/login');
        }
      }, 30 * 60 * 1000);

      // Update activity every 5 minutes
      activityInterval = setInterval(() => {
        updateLastActivity();
      }, 5 * 60 * 1000);

      // Activity tracking
      const handleActivity = () => updateLastActivity();
      
      window.addEventListener('mousedown', handleActivity);
      window.addEventListener('keydown', handleActivity);
      window.addEventListener('scroll', handleActivity);
      window.addEventListener('touchstart', handleActivity);

      return () => {
        window.removeEventListener('mousedown', handleActivity);
        window.removeEventListener('keydown', handleActivity);
        window.removeEventListener('scroll', handleActivity);
        window.removeEventListener('touchstart', handleActivity);
      };
    };

    // Session validity check on mount and periodically
    const checkValidity = () => {
      if (!checkSessionValidity()) {
        signOut();
        router.push('/login');
      }
    };

    // Initial check
    checkValidity();
    
    // Setup management
    const cleanup = setupSessionManagement();
    
    // Periodic validity check every 10 minutes
    const validityInterval = setInterval(checkValidity, 10 * 60 * 1000);

    return () => {
      clearInterval(refreshInterval);
      clearInterval(activityInterval);
      clearInterval(validityInterval);
      cleanup?.();
    };
  }, [refreshSession, checkSessionValidity, updateLastActivity, signOut, router]);

  return {
    refreshSession,
    checkSessionValidity,
    updateLastActivity
  };
}

// Role hierarchy helper hook
export function useRoleHierarchy() {
  const userRoles = useAuthStore(authSelectors.roles);

  const getRoleLevel = (role: UserRole): number => {
    const roleLevels: Record<UserRole, number> = {
      guest: 0,
      parent: 40,
      student: 60,
      teacher: 80,
      admin: 100
    };
    return roleLevels[role] || 0;
  };

  const getHighestRoleLevel = (): number => {
    return Math.max(...userRoles.map(getRoleLevel));
  };

  const hasHigherRoleThan = (targetRole: UserRole): boolean => {
    const targetLevel = getRoleLevel(targetRole);
    return getHighestRoleLevel() > targetLevel;
  };

  const hasRoleOrHigher = (targetRole: UserRole): boolean => {
    const targetLevel = getRoleLevel(targetRole);
    return getHighestRoleLevel() >= targetLevel;
  };

  return {
    getRoleLevel,
    getHighestRoleLevel,
    hasHigherRoleThan,
    hasRoleOrHigher,
    userRoles
  };
}

const authComponents = {
  ProtectedRoute,
  RoleGuard,
  PermissionGuard,
  useAuth,
  useSessionManager,
  useRoleHierarchy
};

export default authComponents;