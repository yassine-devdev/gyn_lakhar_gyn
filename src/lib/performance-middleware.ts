import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Cache configuration for different asset types
const CACHE_CONFIG = {
  // Static assets (images, fonts, icons) - cache for 1 year
  static: {
    maxAge: 31536000, // 1 year
    staleWhileRevalidate: 86400, // 1 day
    patterns: [/\.(jpg|jpeg|png|gif|svg|ico|webp|woff|woff2|ttf|eot)$/],
  },
  // JavaScript and CSS files - cache for 1 week
  assets: {
    maxAge: 604800, // 1 week
    staleWhileRevalidate: 3600, // 1 hour
    patterns: [/\.(js|css)$/],
  },
  // API routes - cache for 5 minutes
  api: {
    maxAge: 300, // 5 minutes
    staleWhileRevalidate: 60, // 1 minute
    patterns: [/^\/api\/(?!auth)/], // Cache API but not auth
  },
  // HTML pages - cache for 1 hour
  pages: {
    maxAge: 3600, // 1 hour
    staleWhileRevalidate: 300, // 5 minutes
    patterns: [/\.html$/, /^\/$/], // HTML files and root
  },
  // Dynamic content - short cache
  dynamic: {
    maxAge: 60, // 1 minute
    staleWhileRevalidate: 30, // 30 seconds
    patterns: [/^\/(?!api|_next)/], // Pages but not API or Next.js internals
  },
} as const;

// Security headers configuration
const SECURITY_HEADERS = {
  // Prevent XSS attacks
  'X-XSS-Protection': '1; mode=block',
  // Prevent MIME type sniffing
  'X-Content-Type-Options': 'nosniff',
  // Prevent clickjacking
  'X-Frame-Options': 'DENY',
  // Referrer policy for privacy
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  // Permissions policy
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
} as const;

// Performance headers
const PERFORMANCE_HEADERS = {
  // Enable compression
  'Accept-Encoding': 'gzip, deflate, br',
  // Prefetch DNS for external domains
  'X-DNS-Prefetch-Control': 'on',
} as const;

// Get cache configuration for a request
const getCacheConfig = (pathname: string) => {
  for (const [type, config] of Object.entries(CACHE_CONFIG)) {
    for (const pattern of config.patterns) {
      if (pattern.test(pathname)) {
        return { type, ...config };
      }
    }
  }
  
  // Default to dynamic content caching
  return { type: 'dynamic', ...CACHE_CONFIG.dynamic };
};

// Generate cache headers
const generateCacheHeaders = (config: ReturnType<typeof getCacheConfig>) => {
  const headers: Record<string, string> = {};
  
  // Set Cache-Control header
  headers['Cache-Control'] = [
    `public`,
    `max-age=${config.maxAge}`,
    `s-maxage=${config.maxAge}`,
    `stale-while-revalidate=${config.staleWhileRevalidate}`,
  ].join(', ');
  
  // Set ETag for cache validation
  const etag = `"${Date.now()}-${config.type}"`;
  headers['ETag'] = etag;
  
  return headers;
};

// Check if request is for a static asset
const isStaticAsset = (pathname: string): boolean => {
  return pathname.startsWith('/_next/static/') || 
         pathname.startsWith('/static/') ||
         CACHE_CONFIG.static.patterns.some(pattern => pattern.test(pathname));
};

// Check if request is from a bot/crawler
const isBotRequest = (userAgent?: string): boolean => {
  if (!userAgent) return false;
  
  const botPatterns = [
    'googlebot', 'bingbot', 'slurp', 'duckduckbot', 
    'baiduspider', 'yandexbot', 'facebookexternalhit',
    'twitterbot', 'linkedinbot', 'whatsapp'
  ];
  
  return botPatterns.some(bot => 
    userAgent.toLowerCase().includes(bot.toLowerCase())
  );
};

// Apply performance optimizations to response
export function applyPerformanceHeaders(
  request: NextRequest, 
  response: NextResponse
): NextResponse {
  const { pathname } = request.nextUrl;
  const userAgent = request.headers.get('user-agent') ?? '';
  const isBot = isBotRequest(userAgent);
  
  // Skip optimization for Next.js internals (except static assets)
  if (pathname.startsWith('/_next/') && !pathname.startsWith('/_next/static/')) {
    return response;
  }
  
  // Get appropriate cache configuration
  const cacheConfig = getCacheConfig(pathname);
  
  // Apply security headers (except for static assets to reduce overhead)
  if (!isStaticAsset(pathname)) {
    Object.entries(SECURITY_HEADERS).forEach(([key, value]) => {
      response.headers.set(key, value);
    });
  }
  
  // Apply performance headers
  Object.entries(PERFORMANCE_HEADERS).forEach(([key, value]) => {
    response.headers.set(key, value);
  });
  
  // Apply cache headers
  const cacheHeaders = generateCacheHeaders(cacheConfig);
  Object.entries(cacheHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });
  
  // Special handling for bots - longer cache times
  if (isBot) {
    response.headers.set(
      'Cache-Control', 
      `public, max-age=${cacheConfig.maxAge * 2}, s-maxage=${cacheConfig.maxAge * 2}`
    );
  }
  
  // Add performance hints for browsers
  if (!isStaticAsset(pathname)) {
    // Preload critical resources
    response.headers.set('Link', [
      '</_next/static/css/app.css>; rel=preload; as=style',
      '</_next/static/js/app.js>; rel=preload; as=script',
    ].join(', '));
  }
  
  // Add debugging headers in development
  if (process.env.NODE_ENV === 'development') {
    response.headers.set('X-Cache-Type', cacheConfig.type);
    response.headers.set('X-Is-Bot', isBot.toString());
    response.headers.set('X-Pathname', pathname);
  }
  
  return response;
}

// Export configurations for use in other modules
export { CACHE_CONFIG, SECURITY_HEADERS, PERFORMANCE_HEADERS };