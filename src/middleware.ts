import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { applyPerformanceHeaders } from './lib/performance-middleware'

// Define protected routes that require authentication
const protectedRoutes = [
  '/dashboard',
  '/profile',
  '/settings',
  '/admin'
]

// Define public routes that should redirect to dashboard if authenticated
const publicRoutes = [
  '/login',
  '/sign-up',
  '/forgot-password'
]

// Define valid routes
const validRoutes = [
  '/',
  '/who-we-are',
  '/our-vision', 
  '/our-features',
  '/contact-us',
  '/login',
  '/sign-up',
  '/privacy-policy',
  '/terms-of-service'
]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Skip middleware for API routes, static files, and Next.js internals
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.includes('.')
  ) {
    return NextResponse.next()
  }

  // Check if the route exists in our valid routes
  if (!validRoutes.includes(pathname)) {
    // Check for common misspellings and redirect
    const redirectMap: Record<string, string> = {
      '/about': '/who-we-are',
      '/about-us': '/who-we-are',
      '/vision': '/our-vision',
      '/features': '/our-features',
      '/contact': '/contact-us',
      '/signup': '/sign-up',
      '/register': '/sign-up',
      '/signin': '/login',
      '/log-in': '/login',
      '/privacy': '/privacy-policy',
      '/terms': '/terms-of-service'
    }

    if (redirectMap[pathname]) {
      return NextResponse.redirect(new URL(redirectMap[pathname], request.url))
    }

    // If no redirect mapping found, redirect to home
    return NextResponse.redirect(new URL('/', request.url))
  }

  // Get authentication status (you'll need to implement this based on your auth system)
  const isAuthenticated = checkAuthStatus(request)

  // Handle protected routes
  if (protectedRoutes.some(route => pathname.startsWith(route))) {
    if (!isAuthenticated) {
      // Redirect to login with return URL
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('returnUrl', pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  // Handle public routes when authenticated
  if (publicRoutes.includes(pathname) && isAuthenticated) {
    // Redirect authenticated users away from auth pages
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // Handle login redirect after successful authentication
  if (pathname === '/login' || pathname === '/sign-up') {
    const returnUrl = request.nextUrl.searchParams.get('returnUrl')
    if (isAuthenticated && returnUrl) {
      return NextResponse.redirect(new URL(returnUrl, request.url))
    }
  }

  // Apply performance optimizations to the response
  const response = NextResponse.next()
  return applyPerformanceHeaders(request, response)
}

// Helper function to check authentication status
// You'll need to implement this based on your authentication system
function checkAuthStatus(request: NextRequest): boolean {
  // Example: Check for session cookie or JWT token
  const sessionCookie = request.cookies.get('nhost-session')
  const authToken = request.headers.get('authorization')
  
  // Implement your authentication logic here
  // For now, returning false as a placeholder
  return Boolean(sessionCookie?.value || authToken)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public (public files)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
  ],
}