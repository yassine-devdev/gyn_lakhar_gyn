import React from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { devtools } from 'zustand/middleware'
import { isDev } from '../lib/env'

// Auth Store
interface AuthState {
  isAuthenticated: boolean
  user: {
    id: string
    email: string
    displayName?: string
    roles: string[]
  } | null
  isLoading: boolean
  // Actions
  setUser: (user: AuthState['user']) => void
  setLoading: (loading: boolean) => void
  logout: () => void
  hydrate: () => void
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set, get) => ({
        isAuthenticated: false,
        user: null,
        isLoading: true,
        
        setUser: (user) => {
          set({
            user,
            isAuthenticated: !!user,
            isLoading: false,
          })
        },
        
        setLoading: (isLoading) => {
          set({ isLoading })
        },
        
        logout: () => {
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          })
        },
        
        hydrate: () => {
          // SSR-safe hydration
          if (typeof window !== 'undefined') {
            const state = get()
            set({
              ...state,
              isLoading: false,
            })
          }
        },
      }),
      {
        name: 'gyn-auth-store',
        partialize: (state) => ({
          user: state.user,
          isAuthenticated: state.isAuthenticated,
        }),
      }
    ),
    {
      name: 'AuthStore',
      enabled: isDev,
    }
  )
)

// UI Store for global UI state
interface UIState {
  isMobileMenuOpen: boolean
  isModalOpen: boolean
  modalContent: React.ReactNode | null
  theme: 'light' | 'dark' | 'system'
  preferences: {
    reducedMotion: boolean
    highContrast: boolean
    fontSize: 'small' | 'medium' | 'large'
  }
  toast: {
    message: string
    type: 'success' | 'error' | 'info' | 'warning'
    visible: boolean
  } | null
  // Actions
  toggleMobileMenu: () => void
  closeMobileMenu: () => void
  openModal: (content: React.ReactNode) => void
  closeModal: () => void
  setTheme: (theme: 'light' | 'dark' | 'system') => void
  setPreferences: (preferences: Partial<UIState['preferences']>) => void
  showToast: (message: string, type: 'success' | 'error' | 'info' | 'warning') => void
  hideToast: () => void
}

export const useUIStore = create<UIState>()(
  devtools(
    (set) => ({
      isMobileMenuOpen: false,
      isModalOpen: false,
      modalContent: null,
      theme: 'system',
      preferences: {
        reducedMotion: false,
        highContrast: false,
        fontSize: 'medium'
      },
      toast: null,
      
      toggleMobileMenu: () => {
        set((state) => ({
          isMobileMenuOpen: !state.isMobileMenuOpen,
        }))
      },
      
      closeMobileMenu: () => {
        set({ isMobileMenuOpen: false })
      },
      
      openModal: (content) => {
        set({
          isModalOpen: true,
          modalContent: content,
        })
      },
      
      closeModal: () => {
        set({
          isModalOpen: false,
          modalContent: null,
        })
      },
      
      setTheme: (theme) => {
        set({ theme })
      },
      
      setPreferences: (newPreferences) => {
        set((state) => ({
          preferences: { ...state.preferences, ...newPreferences }
        }))
      },
      
      showToast: (message, type) => {
        set({
          toast: {
            message,
            type,
            visible: true,
          },
        })
        
        // Auto-hide toast after 5 seconds
        setTimeout(() => {
          set({ toast: null })
        }, 5000)
      },
      
      hideToast: () => {
        set({ toast: null })
      },
    }),
    {
      name: 'UIStore',
      enabled: isDev,
    }
  )
)

// Form Store for complex form state management
interface FormState {
  forms: Record<string, {
    data: Record<string, unknown>
    errors: Record<string, string>
    isSubmitting: boolean
    isDirty: boolean
  }>
  // Actions
  setFormData: (formId: string, data: Record<string, unknown>) => void
  setFormErrors: (formId: string, errors: Record<string, string>) => void
  setFormSubmitting: (formId: string, isSubmitting: boolean) => void
  setFormDirty: (formId: string, isDirty: boolean) => void
  clearForm: (formId: string) => void
  getForm: (formId: string) => FormState['forms'][string]
}

export const useFormStore = create<FormState>()(
  devtools(
    (set, get) => ({
      forms: {},
      
      setFormData: (formId, data) => {
        set((state) => ({
          forms: {
            ...state.forms,
            [formId]: {
              ...state.forms[formId],
              data,
              isDirty: true,
            },
          },
        }))
      },
      
      setFormErrors: (formId, errors) => {
        set((state) => ({
          forms: {
            ...state.forms,
            [formId]: {
              ...state.forms[formId],
              errors,
            },
          },
        }))
      },
      
      setFormSubmitting: (formId, isSubmitting) => {
        set((state) => ({
          forms: {
            ...state.forms,
            [formId]: {
              ...state.forms[formId],
              isSubmitting,
            },
          },
        }))
      },
      
      setFormDirty: (formId, isDirty) => {
        set((state) => ({
          forms: {
            ...state.forms,
            [formId]: {
              ...state.forms[formId],
              isDirty,
            },
          },
        }))
      },
      
      clearForm: (formId) => {
        set((state) => ({
          forms: {
            ...state.forms,
            [formId]: {
              data: {},
              errors: {},
              isSubmitting: false,
              isDirty: false,
            },
          },
        }))
      },
      
      getForm: (formId) => {
        const state = get()
        return state.forms[formId] || {
          data: {},
          errors: {},
          isSubmitting: false,
          isDirty: false,
        }
      },
    }),
    {
      name: 'FormStore',
      enabled: isDev,
    }
  )
)

// SSR-safe hydration hook
export function useStoreHydration() {
  const hydrate = useAuthStore((state) => state.hydrate)
  
  React.useEffect(() => {
    hydrate()
  }, [hydrate])
}

// Re-export for cleaner imports
export {
  useAuthStore as useAuth,
  useUIStore as useUI,
  useFormStore as useForm,
}