import { ReactElement } from 'react';
import { render, RenderOptions, RenderResult } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import '@testing-library/jest-dom';

// Types for testing
interface TestUser {
  id: string;
  email: string;
  name: string;
  avatar: string;
  role: 'admin' | 'teacher' | 'student' | 'parent' | 'user';
  emailVerified: boolean;
  createdAt: Date;
}

interface MockAuthStore {
  user: TestUser | string;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string;
  signIn: ReturnType<typeof vi.fn>;
  signUp: ReturnType<typeof vi.fn>;
  signOut: ReturnType<typeof vi.fn>;
  updateProfile: ReturnType<typeof vi.fn>;
  setUser: ReturnType<typeof vi.fn>;
  setError: ReturnType<typeof vi.fn>;
  clearError: ReturnType<typeof vi.fn>;
  reset: ReturnType<typeof vi.fn>;
}

interface ApiResponse {
  data: Record<string, string | number | boolean>;
  success: boolean;
  message: string;
}

interface MockFetchResponse {
  ok: boolean;
  status: number;
  json: () => Promise<ApiResponse>;
  text: () => Promise<string>;
}

interface StorageItem {
  [key: string]: string;
}

interface MockStorage {
  getItem: ReturnType<typeof vi.fn>;
  setItem: ReturnType<typeof vi.fn>;
  removeItem: ReturnType<typeof vi.fn>;
  clear: ReturnType<typeof vi.fn>;
  key: ReturnType<typeof vi.fn>;
  length: number;
}

// Test providers wrapper
interface ProvidersProps {
  children: React.ReactNode;
}

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });

const TestProviders = ({ children }: ProvidersProps) => {
  const queryClient = createTestQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

// Custom render method
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  wrapper?: React.ComponentType<ProvidersProps>;
}

interface CustomRenderResult extends RenderResult {
  user: ReturnType<typeof userEvent.setup>;
}

export const renderWithProviders = (
  ui: ReactElement,
  options: CustomRenderOptions = {}
): CustomRenderResult => {
  const { wrapper: Wrapper = TestProviders, ...renderOptions } = options;

  const result = render(ui, {
    wrapper: Wrapper,
    ...renderOptions,
  });

  return {
    ...result,
    user: userEvent.setup(),
  };
};

// Mock authentication state helper
export const mockAuthState = (isAuthenticated: boolean, user?: TestUser): MockAuthStore => {
  const mockStore: MockAuthStore = {
    user: user || '',
    isAuthenticated,
    isLoading: false,
    error: '',
    signIn: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
    updateProfile: vi.fn(),
    setUser: vi.fn(),
    setError: vi.fn(),
    clearError: vi.fn(),
    reset: vi.fn(),
  };

  vi.doMock('@/store/auth', () => ({
    useAuthStore: () => mockStore,
  }));

  return mockStore;
};

// Mock router helpers
export const mockRouter = {
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  refresh: vi.fn(),
  prefetch: vi.fn(),
};

// Form testing helpers
export const fillForm = async (
  user: ReturnType<typeof userEvent.setup>,
  formData: Record<string, string>
) => {
  for (const [field, value] of Object.entries(formData)) {
    const input = document.querySelector(`[name="${field}"]`) as HTMLInputElement;
    if (input) {
      await user.clear(input);
      await user.type(input, value);
    }
  }
};

export const submitForm = async (
  user: ReturnType<typeof userEvent.setup>,
  formSelector = 'form'
) => {
  const form = document.querySelector(formSelector) as HTMLFormElement;
  if (form) {
    await user.click(form.querySelector('[type="submit"]') as HTMLButtonElement);
  }
};

// API mocking helpers
export const mockFetch = (response: ApiResponse, status = 200): MockFetchResponse => {
  const mockResponse: MockFetchResponse = {
    ok: status >= 200 && status < 300,
    status,
    json: async () => response,
    text: async () => JSON.stringify(response),
  };

  global.fetch = vi.fn().mockResolvedValue(mockResponse);
  return mockResponse;
};

// Storage mocking helpers
export const mockLocalStorage = (): MockStorage => {
  const storage: StorageItem = {};

  return {
    getItem: vi.fn((key: string) => storage[key] || ''),
    setItem: vi.fn((key: string, value: string) => {
      storage[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete storage[key];
    }),
    clear: vi.fn(() => {
      Object.keys(storage).forEach(key => delete storage[key]);
    }),
    key: vi.fn((index: number) => Object.keys(storage)[index] || ''),
    length: Object.keys(storage).length,
  };
};

export const mockSessionStorage = (): MockStorage => {
  const storage: StorageItem = {};

  return {
    getItem: vi.fn((key: string) => storage[key] || ''),
    setItem: vi.fn((key: string, value: string) => {
      storage[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete storage[key];
    }),
    clear: vi.fn(() => {
      Object.keys(storage).forEach(key => delete storage[key]);
    }),
    key: vi.fn((index: number) => Object.keys(storage)[index] || ''),
    length: Object.keys(storage).length,
  };
};

// Test data generators
export const generateTestUser = (overrides: Partial<TestUser> = {}): TestUser => ({
  id: '123',
  email: 'test@example.com',
  name: 'Test User',
  avatar: '',
  role: 'user',
  emailVerified: true,
  createdAt: new Date(),
  ...overrides,
});

// Accessibility testing helpers  
export const checkA11y = async (element: HTMLElement): Promise<boolean> => {
  // Basic accessibility checks
  const hasAriaLabel = element.hasAttribute('aria-label') || element.hasAttribute('aria-labelledby');
  
  // Check for interactive elements without proper labels
  const interactiveTags = ['button', 'input', 'select', 'textarea', 'a'];
  if (interactiveTags.includes(element.tagName.toLowerCase())) {
    return hasAriaLabel || element.textContent?.trim() !== '';
  }
  
  return true;
};

// Wait for loading states
export const waitForLoadingToFinish = async (): Promise<boolean> => {
  try {
    const { waitFor } = await import('@testing-library/react');
    await waitFor(() => {
      const loadingElement = document.querySelector('[data-testid*="loading"]');
      return !loadingElement;
    });
    return true;
  } catch {
    console.warn('Unable to wait for loading state');
    return false;
  }
};

// Mock date helpers
export const mockDate = (date: string | Date): Date => {
  const mockDate = new Date(date);
  vi.setSystemTime(mockDate);
  return mockDate;
};

// Re-export testing utilities
export * from '@testing-library/react';
export { userEvent };
export { vi } from 'vitest';