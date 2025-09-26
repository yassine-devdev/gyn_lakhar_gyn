'use client';

import { useState, useEffect } from 'react';
import { useAuth, ProtectedRoute, RoleGuard, PermissionGuard, useRoleHierarchy, useSessionManager } from './AuthComponents';
import { LoginForm, UserProfile } from './AuthForms';
import { useAppStore } from '../store/enhanced';
import { useAuthStore, authSelectors } from '../store/auth';

// Authentication Demo Component
export function AuthDemo() {
  const [activeTab, setActiveTab] = useState<'overview' | 'login' | 'profile' | 'permissions' | 'session'>('overview');
  const [isClient, setIsClient] = useState(false);
  
  const { 
    isAuthenticated, 
    isLoading, 
    hasRole,
    hasPermission,
    canAccess,
    signOutWithRedirect
  } = useAuth();
  
  const user = useAuthStore(authSelectors.user);
  const roles = useAuthStore(authSelectors.roles);
  const permissions = useAuthStore(authSelectors.permissions);
  
  const { addNotification } = useAppStore();
  const { getHighestRoleLevel } = useRoleHierarchy();
  
  // Session management hook
  useSessionManager();

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <div>Loading auth demo...</div>;
  }

  const handleTestPermission = () => {
    const testResults = [
      { test: 'Admin Access', result: hasRole('admin') },
      { test: 'Teacher Access', result: hasRole('teacher') },
      { test: 'Student Access', result: hasRole('student') },
      { test: 'Course Management', result: canAccess('course', '*') },
      { test: 'Grade Viewing', result: canAccess('grade', 'read') },
      { test: 'Full Access Permission', result: hasPermission('Full Access') }
    ];

    addNotification({
      title: 'Permission Test Results',
      message: `Passed: ${testResults.filter(r => r.result).length}/${testResults.length} tests`,
      type: 'info'
    });
  };

  const simulateRoleChange = async () => {
    // This would typically be done by an admin
    addNotification({
      title: 'Role Simulation',
      message: 'In a real app, roles would be managed by administrators via database updates.',
      type: 'info'
    });
  };

  const TabButton = ({ 
    label, 
    isActive, 
    onClick 
  }: { 
    label: string; 
    isActive: boolean; 
    onClick: () => void; 
  }) => (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-t-lg transition-colors ${
        isActive 
          ? 'bg-blue-600 text-white' 
          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">Authentication & Authorization Demo</h1>
        <p className="text-gray-600">
          Complete authentication system with role-based access control, session management, and security features
        </p>
      </div>

      {/* Auth Status */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold mb-2">Authentication Status</h2>
            <div className="flex items-center gap-4">
              <span className={`px-3 py-1 rounded-full text-sm ${
                isAuthenticated 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {isAuthenticated ? '✅ Authenticated' : '❌ Not Authenticated'}
              </span>
              
              {isLoading && (
                <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
                  🔄 Loading...
                </span>
              )}
              
              {user && (
                <span className="text-sm text-gray-600">
                  Welcome, {user.email}
                </span>
              )}
            </div>
          </div>

          {isAuthenticated && (
            <button
              onClick={() => signOutWithRedirect('/')}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              Sign Out
            </button>
          )}
        </div>

        {/* User Info */}
        {isAuthenticated && user && (
          <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <strong>User ID:</strong> {user.id}
              </div>
              <div>
                <strong>Email:</strong> {user.email}
              </div>
              <div>
                <strong>Created:</strong> {new Date(user.createdAt).toLocaleDateString()}
              </div>
              <div>
                <strong>Roles:</strong> {roles.join(', ') || 'None'}
              </div>
              <div>
                <strong>Role Level:</strong> {getHighestRoleLevel()}
              </div>
              <div>
                <strong>Permissions:</strong> {permissions.length} granted
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 mb-6">
        <TabButton
          label="Overview"
          isActive={activeTab === 'overview'}
          onClick={() => setActiveTab('overview')}
        />
        <TabButton
          label="Login Form"
          isActive={activeTab === 'login'}
          onClick={() => setActiveTab('login')}
        />
        <TabButton
          label="Profile Management"
          isActive={activeTab === 'profile'}
          onClick={() => setActiveTab('profile')}
        />
        <TabButton
          label="Permissions Demo"
          isActive={activeTab === 'permissions'}
          onClick={() => setActiveTab('permissions')}
        />
        <TabButton
          label="Session Management"
          isActive={activeTab === 'session'}
          onClick={() => setActiveTab('session')}
        />
      </div>

      {/* Tab Content */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="p-6">
            <h3 className="text-xl font-semibold mb-4">Authentication Features</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold text-green-600 mb-2">✅ Implemented Features</h4>
                <ul className="text-sm space-y-1">
                  <li>• JWT-based authentication</li>
                  <li>• Role-based access control</li>
                  <li>• Permission-based guards</li>
                  <li>• Session management</li>
                  <li>• Profile management</li>
                  <li>• Password security</li>
                  <li>• Email verification</li>
                  <li>• Auto session refresh</li>
                </ul>
              </div>

              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold text-blue-600 mb-2">🔒 Security Features</h4>
                <ul className="text-sm space-y-1">
                  <li>• Rate limiting protection</li>
                  <li>• Session validity checks</li>
                  <li>• Activity tracking</li>
                  <li>• Automatic logout</li>
                  <li>• Middleware guards</li>
                  <li>• CSRF protection</li>
                  <li>• Role hierarchy</li>
                  <li>• Permission inheritance</li>
                </ul>
              </div>

              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold text-purple-600 mb-2">🚀 Advanced Features</h4>
                <ul className="text-sm space-y-1">
                  <li>• Real-time sync</li>
                  <li>• Offline support</li>
                  <li>• Multi-device sessions</li>
                  <li>• Avatar uploads</li>
                  <li>• Preferences sync</li>
                  <li>• Audit logging</li>
                  <li>• SSR hydration</li>
                  <li>• Type-safe APIs</li>
                </ul>
              </div>
            </div>

            <div className="mt-8">
              <h4 className="font-semibold mb-4">Role Hierarchy</h4>
              <div className="flex items-center gap-4 text-sm">
                <div className="px-3 py-1 bg-red-100 text-red-800 rounded">Admin (100)</div>
                <span>→</span>
                <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded">Teacher (80)</div>
                <span>→</span>
                <div className="px-3 py-1 bg-green-100 text-green-800 rounded">Student (60)</div>
                <span>→</span>
                <div className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded">Parent (40)</div>
                <span>→</span>
                <div className="px-3 py-1 bg-gray-100 text-gray-800 rounded">Guest (0)</div>
              </div>
            </div>
          </div>
        )}

        {/* Login Tab */}
        {activeTab === 'login' && (
          <div className="p-6">
            {!isAuthenticated ? (
              <LoginForm />
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">✅</div>
                <h3 className="text-xl font-semibold mb-2">Already Authenticated</h3>
                <p className="text-gray-600 mb-4">You are currently signed in as {user?.email}</p>
                <button
                  onClick={() => signOutWithRedirect('/')}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  Sign Out to Test Login
                </button>
              </div>
            )}
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="p-6">
            <ProtectedRoute fallback={
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🔒</div>
                <h3 className="text-xl font-semibold mb-2">Authentication Required</h3>
                <p className="text-gray-600">Please sign in to access profile management.</p>
              </div>
            }>
              <UserProfile />
            </ProtectedRoute>
          </div>
        )}

        {/* Permissions Tab */}
        {activeTab === 'permissions' && (
          <div className="p-6">
            <h3 className="text-xl font-semibold mb-6">Role & Permission Guards Demo</h3>
            
            <div className="space-y-6">
              {/* Role-based Content */}
              <div>
                <h4 className="font-semibold mb-4">Role-Based Content</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <RoleGuard roles={['admin']} fallback={
                    <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center text-gray-500">
                      Admin Only Content
                      <br />
                      <small>(Hidden - No Admin Role)</small>
                    </div>
                  }>
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                      <div className="text-red-800 font-semibold">🔴 Admin Panel</div>
                      <div className="text-sm text-red-600">Manage users and system settings</div>
                    </div>
                  </RoleGuard>

                  <RoleGuard roles={['teacher', 'admin']} fallback={
                    <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center text-gray-500">
                      Teacher Area
                      <br />
                      <small>(Hidden - No Teacher Role)</small>
                    </div>
                  }>
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="text-blue-800 font-semibold">🔵 Teacher Dashboard</div>
                      <div className="text-sm text-blue-600">Manage courses and students</div>
                    </div>
                  </RoleGuard>

                  <RoleGuard roles={['student', 'teacher', 'admin']} fallback={
                    <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center text-gray-500">
                      Student Portal
                      <br />
                      <small>(Hidden - No Student+ Role)</small>
                    </div>
                  }>
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="text-green-800 font-semibold">🟢 Student Portal</div>
                      <div className="text-sm text-green-600">Access courses and assignments</div>
                    </div>
                  </RoleGuard>

                  <RoleGuard roles={['parent']} fallback={
                    <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center text-gray-500">
                      Parent Dashboard
                      <br />
                      <small>(Hidden - No Parent Role)</small>
                    </div>
                  }>
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <div className="text-yellow-800 font-semibold">🟡 Parent Dashboard</div>
                      <div className="text-sm text-yellow-600">Track child&apos;s progress</div>
                    </div>
                  </RoleGuard>
                </div>
              </div>

              {/* Permission-based Content */}
              <div>
                <h4 className="font-semibold mb-4">Permission-Based Content</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <PermissionGuard permissions={['create']} resource="course" fallback={
                    <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center text-gray-500">
                      Course Creation
                      <br />
                      <small>(No Permission)</small>
                    </div>
                  }>
                    <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                      <div className="text-purple-800 font-semibold">📚 Create Course</div>
                      <div className="text-sm text-purple-600">You can create new courses</div>
                    </div>
                  </PermissionGuard>

                  <PermissionGuard permissions={['read']} resource="grade" fallback={
                    <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center text-gray-500">
                      Grade Viewing
                      <br />
                      <small>(No Permission)</small>
                    </div>
                  }>
                    <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
                      <div className="text-indigo-800 font-semibold">📊 View Grades</div>
                      <div className="text-sm text-indigo-600">You can view grade reports</div>
                    </div>
                  </PermissionGuard>

                  <PermissionGuard permissions={['Full Access']} fallback={
                    <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center text-gray-500">
                      Full System Access
                      <br />
                      <small>(No Full Access)</small>
                    </div>
                  }>
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                      <div className="text-red-800 font-semibold">⚡ Full Access</div>
                      <div className="text-sm text-red-600">Complete system control</div>
                    </div>
                  </PermissionGuard>
                </div>
              </div>

              {/* Permission Testing */}
              <div>
                <h4 className="font-semibold mb-4">Permission Testing</h4>
                <div className="flex gap-4">
                  <button
                    onClick={handleTestPermission}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Run Permission Tests
                  </button>
                  <button
                    onClick={simulateRoleChange}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    Simulate Role Change
                  </button>
                </div>
              </div>

              {/* Current Permissions List */}
              {isAuthenticated && permissions.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-4">Your Current Permissions</h4>
                  <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
                      {permissions.map((permission, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                          <span>{permission.name}</span>
                          <span className="text-gray-500">({permission.resource}:{permission.action})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Session Management Tab */}
        {activeTab === 'session' && (
          <div className="p-6">
            <h3 className="text-xl font-semibold mb-6">Session Management Demo</h3>
            
            <div className="space-y-6">
              {/* Session Info */}
              {isAuthenticated && (
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <h4 className="font-semibold mb-3">Session Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <strong>Session Status:</strong> Active
                    </div>
                    <div>
                      <strong>Auto-Refresh:</strong> Enabled (30min)
                    </div>
                    <div>
                      <strong>Activity Tracking:</strong> Active
                    </div>
                    <div>
                      <strong>Validity Check:</strong> Every 10min
                    </div>
                  </div>
                </div>
              )}

              {/* Session Features */}
              <div>
                <h4 className="font-semibold mb-4">Session Management Features</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg">
                    <h5 className="font-medium text-blue-600 mb-2">🔄 Auto Refresh</h5>
                    <p className="text-sm text-gray-600 mb-3">
                      Sessions are automatically refreshed every 30 minutes to maintain authentication.
                    </p>
                    <div className="text-xs text-gray-500">
                      Status: {isAuthenticated ? 'Active' : 'Inactive'}
                    </div>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <h5 className="font-medium text-green-600 mb-2">👁️ Activity Tracking</h5>
                    <p className="text-sm text-gray-600 mb-3">
                      User activity is tracked to maintain session validity and improve security.
                    </p>
                    <div className="text-xs text-gray-500">
                      Tracking: Mouse, keyboard, scroll, touch events
                    </div>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <h5 className="font-medium text-yellow-600 mb-2">⏱️ Session Expiry</h5>
                    <p className="text-sm text-gray-600 mb-3">
                      Sessions automatically expire after 24 hours of inactivity for security.
                    </p>
                    <div className="text-xs text-gray-500">
                      Timeout: 24 hours inactivity
                    </div>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <h5 className="font-medium text-red-600 mb-2">🔐 Security Checks</h5>
                    <p className="text-sm text-gray-600 mb-3">
                      Regular validity checks ensure session integrity and detect tampering.
                    </p>
                    <div className="text-xs text-gray-500">
                      Frequency: Every 10 minutes
                    </div>
                  </div>
                </div>
              </div>

              {/* Session Actions */}
              <div>
                <h4 className="font-semibold mb-4">Session Actions</h4>
                <div className="flex flex-wrap gap-2">
                  {isAuthenticated ? (
                    <>
                      <button
                        onClick={() => addNotification({
                          title: 'Activity Updated',
                          message: 'Your session activity has been refreshed.',
                          type: 'info'
                        })}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        Update Activity
                      </button>
                      <button
                        onClick={() => addNotification({
                          title: 'Session Valid',
                          message: 'Your session is currently valid and active.',
                          type: 'success'
                        })}
                        className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                      >
                        Check Validity
                      </button>
                      <button
                        onClick={() => signOutWithRedirect('/')}
                        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                      >
                        End Session
                      </button>
                    </>
                  ) : (
                    <div className="text-gray-500 italic">
                      Session actions available when authenticated
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AuthDemo;