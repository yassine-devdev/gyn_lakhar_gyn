'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useAuth } from './AuthComponents';
import { useAppStore } from '../store/enhanced';
import { useAuthStore, authSelectors } from '../store/auth';

// Login Form Component
export function LoginForm() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    remember: false
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  
  const { signInWithRedirect } = useAuth();
  const { addNotification } = useAppStore();

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      const result = await signInWithRedirect(formData.email, formData.password);
      
      if (result.success) {
        addNotification({
          title: 'Welcome back!',
          message: 'You have successfully signed in.',
          type: 'success'
        });
      } else {
        setErrors({ submit: result.error || 'Login failed' });
        addNotification({
          title: 'Login Failed',
          message: result.error || 'Please check your credentials and try again.',
          type: 'error'
        });
      }
    } catch {
      setErrors({ submit: 'An unexpected error occurred' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-md p-8">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Sign In</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Access your Grow Your Need account
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {errors.submit && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {errors.submit}
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Email Address
          </label>
          <input
            type="email"
            id="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.email ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="your@email.com"
          />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Password
          </label>
          <input
            type="password"
            id="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.password ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter your password"
          />
          {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.remember}
              onChange={(e) => setFormData({ ...formData, remember: e.target.checked })}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">Remember me</span>
          </label>
          
          <button
            type="button"
            className="text-sm text-blue-600 hover:text-blue-500"
            onClick={() => {/* Handle forgot password */}}
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Don&apos;t have an account?{' '}
          <button className="text-blue-600 hover:text-blue-500 font-medium">
            Sign up here
          </button>
        </p>
      </div>
    </div>
  );
}

// User Profile Management Component
export function UserProfile() {
  const { profile, updateProfile, uploadAvatar } = useAuth();
  const user = useAuthStore(authSelectors.user);
  const { addNotification } = useAppStore();
  
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    personal: {
      firstName: '',
      lastName: '',
      phone: '',
      dateOfBirth: ''
    },
    preferences: {
      language: 'en',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      notifications: {
        email: true,
        push: true,
        sms: false
      },
      privacy: {
        profileVisibility: 'private' as 'private' | 'public' | 'contacts',
        dataSharing: false
      }
    }
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        personal: {
          firstName: profile.personal?.firstName || '',
          lastName: profile.personal?.lastName || '',
          phone: profile.personal?.phone || '',
          dateOfBirth: profile.personal?.dateOfBirth || ''
        },
        preferences: {
          language: profile.preferences?.language || 'en',
          timezone: profile.preferences?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
          notifications: {
            email: profile.preferences?.notifications?.email ?? true,
            push: profile.preferences?.notifications?.push ?? true,
            sms: profile.preferences?.notifications?.sms ?? false
          },
          privacy: {
            profileVisibility: (['private', 'public', 'contacts'].includes(profile.preferences?.privacy?.profileVisibility) ? profile.preferences?.privacy?.profileVisibility : 'private') as 'private' | 'public' | 'contacts',
            dataSharing: profile.preferences?.privacy?.dataSharing ?? false
          }
        }
      });
    }
  }, [profile]);

  const handleSave = async () => {
    setIsLoading(true);
    
    try {
      const result = await updateProfile(formData);
      
      if (result.success) {
        setIsEditing(false);
        addNotification({
          title: 'Profile Updated',
          message: 'Your profile has been successfully updated.',
          type: 'success'
        });
      } else {
        addNotification({
          title: 'Update Failed',
          message: result.error || 'Failed to update profile.',
          type: 'error'
        });
      }
    } catch {
      addNotification({
        title: 'Error',
        message: 'An unexpected error occurred.',
        type: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarUpload = async (file: File) => {
    setIsLoading(true);
    
    try {
      const result = await uploadAvatar(file);
      
      if (result.success) {
        addNotification({
          title: 'Avatar Updated',
          message: 'Your profile picture has been updated.',
          type: 'success'
        });
      } else {
        addNotification({
          title: 'Upload Failed',
          message: result.error || 'Failed to upload avatar.',
          type: 'error'
        });
      }
    } catch {
      addNotification({
        title: 'Error',
        message: 'An unexpected error occurred.',
        type: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Please sign in to view your profile.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-md">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Profile Settings</h2>
          <div className="flex gap-2">
            {isEditing ? (
              <>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={isLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Avatar Section */}
        <div className="flex items-center gap-6 mb-8">
          <div className="relative">
            <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
              {user.avatarUrl ? (
                <Image src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" width={48} height={48} />
              ) : (
                <span className="text-2xl font-bold text-gray-500">
                  {formData.personal.firstName?.[0] || user.email[0].toUpperCase()}
                </span>
              )}
            </div>
            {isEditing && (
              <label className="absolute -bottom-2 -right-2 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setAvatarFile(file);
                      handleAvatarUpload(file);
                    }
                  }}
                />
                📷
              </label>
            )}
          </div>
          
          <div>
            <h3 className="text-lg font-semibold">
              {formData.personal.firstName || formData.personal.lastName
                ? `${formData.personal.firstName} ${formData.personal.lastName}`.trim()
                : user.email}
            </h3>
            <p className="text-gray-600">{user.email}</p>
            <p className="text-sm text-gray-500">
              Member since {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Personal Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              First Name
            </label>
            <input
              type="text"
              value={formData.personal.firstName}
              onChange={(e) => setFormData({
                ...formData,
                personal: { ...formData.personal, firstName: e.target.value }
              })}
              disabled={!isEditing}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Last Name
            </label>
            <input
              type="text"
              value={formData.personal.lastName}
              onChange={(e) => setFormData({
                ...formData,
                personal: { ...formData.personal, lastName: e.target.value }
              })}
              disabled={!isEditing}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={formData.personal.phone}
              onChange={(e) => setFormData({
                ...formData,
                personal: { ...formData.personal, phone: e.target.value }
              })}
              disabled={!isEditing}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Date of Birth
            </label>
            <input
              type="date"
              value={formData.personal.dateOfBirth}
              onChange={(e) => setFormData({
                ...formData,
                personal: { ...formData.personal, dateOfBirth: e.target.value }
              })}
              disabled={!isEditing}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
            />
          </div>
        </div>

        {/* Preferences */}
        <div className="border-t pt-6">
          <h4 className="text-lg font-semibold mb-4">Preferences</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Language
              </label>
              <select
                value={formData.preferences.language}
                onChange={(e) => setFormData({
                  ...formData,
                  preferences: { ...formData.preferences, language: e.target.value }
                })}
                disabled={!isEditing}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
              >
                <option value="en">English</option>
                <option value="es">Español</option>
                <option value="fr">Français</option>
                <option value="de">Deutsch</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Timezone
              </label>
              <input
                type="text"
                value={formData.preferences.timezone}
                onChange={(e) => setFormData({
                  ...formData,
                  preferences: { ...formData.preferences, timezone: e.target.value }
                })}
                disabled={!isEditing}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
              />
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="mt-6">
            <h5 className="font-medium mb-3">Notification Preferences</h5>
            <div className="space-y-2">
              {Object.entries(formData.preferences.notifications).map(([key, value]) => (
                <label key={key} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={(e) => setFormData({
                      ...formData,
                      preferences: {
                        ...formData.preferences,
                        notifications: {
                          ...formData.preferences.notifications,
                          [key]: e.target.checked
                        }
                      }
                    })}
                    disabled={!isEditing}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                  />
                  <span className="ml-2 text-sm capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()} Notifications
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Privacy Settings */}
          <div className="mt-6">
            <h5 className="font-medium mb-3">Privacy Settings</h5>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Profile Visibility
                </label>
                <select
                  value={formData.preferences.privacy.profileVisibility}
                  onChange={(e) => setFormData({
                    ...formData,
                    preferences: {
                      ...formData.preferences,
                      privacy: {
                        ...formData.preferences.privacy,
                        profileVisibility: e.target.value as 'public' | 'private' | 'contacts'
                      }
                    }
                  })}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
                >
                  <option value="public">Public</option>
                  <option value="contacts">Contacts Only</option>
                  <option value="private">Private</option>
                </select>
              </div>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.preferences.privacy.dataSharing}
                  onChange={(e) => setFormData({
                    ...formData,
                    preferences: {
                      ...formData.preferences,
                      privacy: {
                        ...formData.preferences.privacy,
                        dataSharing: e.target.checked
                      }
                    }
                  })}
                  disabled={!isEditing}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
                />
                <span className="ml-2 text-sm">
                  Allow anonymous data sharing for service improvement
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const AuthForms = { LoginForm, UserProfile };
export default AuthForms;