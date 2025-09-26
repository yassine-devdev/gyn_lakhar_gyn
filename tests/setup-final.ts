import '@testing-library/jest-dom';
import { vi, afterEach, beforeAll } from 'vitest';

// Fix React 19 compatibility issues
beforeAll(() => {
  // Mock gtag for SEO tests
  Object.defineProperty(globalThis, 'gtag', {
    value: vi.fn(),
    writable: true,
  });
});

// Set up realistic production-like test environment - use vitest env config instead
// NODE_ENV will be set via vitest config or package.json test script
process.env.NEXT_PUBLIC_ENABLE_ANALYTICS = 'true';
process.env.NEXT_PUBLIC_ENABLE_MONITORING = 'true';
process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000';

// Use real Nhost configuration for tests (from .env.test)
process.env.NEXT_PUBLIC_NHOST_SUBDOMAIN = process.env.NEXT_PUBLIC_NHOST_SUBDOMAIN || 'test-subdomain';
process.env.NEXT_PUBLIC_NHOST_REGION = process.env.NEXT_PUBLIC_NHOST_REGION || 'eu-west-1';
process.env.NHOST_SUBDOMAIN = process.env.NHOST_SUBDOMAIN || 'test-subdomain';
process.env.NHOST_REGION = process.env.NHOST_REGION || 'eu-west-1';

// Mock Next.js navigation
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/',
  useParams: () => ({}),
}));

// Mock Next.js headers for server-side tests with proper context
vi.mock('next/headers', () => {
  const cookieStore = new Map<string, string>();
  
  const mockCookies = () => ({
    get: vi.fn((key: string) => {
      const value = cookieStore.get(key);
      return value ? { name: key, value } : undefined;
    }),
    set: vi.fn((key: string, value: string) => {
      cookieStore.set(key, value);
    }),
    delete: vi.fn((key: string) => {
      cookieStore.delete(key);
    }),
    getAll: vi.fn(() => 
      Array.from(cookieStore.entries()).map(([name, value]) => ({ name, value }))
    ),
  });
  
  return {
    cookies: vi.fn(mockCookies),
  };
});

// Mock server context for Nhost
vi.mock('next/server', () => ({
  NextRequest: vi.fn(() => ({
    cookies: new Map(),
    headers: new Map(),
    url: 'http://localhost:3000',
  })),
  NextResponse: {
    json: vi.fn((data: unknown) => ({ json: () => Promise.resolve(data) })),
    redirect: vi.fn(),
  },
}));

// Mock Web APIs
global.fetch = vi.fn();

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock canvas for testing
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: vi.fn(() => ({
    fillRect: vi.fn(),
    clearRect: vi.fn(),
    getImageData: vi.fn(() => ({ data: new Array(4) })),
    putImageData: vi.fn(),
    createImageData: vi.fn(() => []),
    setTransform: vi.fn(),
    drawImage: vi.fn(),
    save: vi.fn(),
    fillText: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    stroke: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    rotate: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    measureText: vi.fn(() => ({ width: 0 })),
    transform: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
  })),
});

// Mock navigator for web vitals testing
Object.defineProperty(navigator, 'connection', {
  value: { effectiveType: '4g' },
  writable: true,
});

// Cleanup after each test
afterEach(() => {
  vi.clearAllMocks();
});