import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
const GRAPHQL_ENDPOINT =
  process.env.NHOST_GRAPHQL_URL ||
  process.env.NEXT_PUBLIC_NHOST_GRAPHQL_URL ||
  buildFallbackGraphQLEndpoint();

// Public route patterns (always accessible)
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/sign-up',
  '/signup', 
  '/forgot-password',
  '/verify-email',
  '/who-we-are',
  '/our-features',
  '/our-vision',
  '/contact-us',
  '/about',
  '/contact',
  '/pricing',
  '/privacy-policy',
  '/terms-of-service',
  '/state-demo',
  '/auth-demo',
  '/api/health'
];

// Route role requirements
const ROUTE_PERMISSIONS = {
  '/dashboard': ['student', 'teacher', 'parent', 'admin'],
  '/profile': ['student', 'teacher', 'parent', 'admin'],
  '/courses': ['student', 'teacher', 'admin'],
  '/assignments': ['student', 'teacher', 'admin'],
  '/grades': ['student', 'teacher', 'parent', 'admin'],
  '/teacher': ['teacher', 'admin'],
  '/admin': ['admin'],
  '/users/manage': ['admin'],
  '/system': ['admin']
} as const;

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Skip middleware for static files and API routes (except auth-related)
  if (
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/static/') ||
    pathname.includes('.') ||
    (pathname.startsWith('/api/') && !pathname.startsWith('/api/auth'))
  ) {
    return NextResponse.next();
  }

  // Check if route is public
  const isPublicRoute = PUBLIC_ROUTES.some(route => {
    if (route === '/') {
      return pathname === route;
    }
    return pathname.startsWith(route);
  });

  if (isPublicRoute) {
    return NextResponse.next();
  }

  // Get session from cookie or header
  const sessionToken = request.cookies.get('nhostSession')?.value ||
                      request.headers.get('authorization')?.replace('Bearer ', '');

  if (!sessionToken) {
    // Redirect to login for protected routes
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    // Validate session with Nhost
    const sessionValidation = await validateSession(sessionToken);
    
    if (!sessionValidation.isValid) {
      // Invalid session - redirect to login
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      
      const response = NextResponse.redirect(loginUrl);
      response.cookies.delete('nhostSession');
      return response;
    }

    // Check route permissions
    if (!sessionValidation.user) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    const hasPermission = await checkRoutePermission(
      pathname, 
      sessionValidation.user.roles || []
    );

    if (!hasPermission) {
      // Insufficient permissions - redirect to unauthorized page
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }

    // Add user info to headers for downstream consumption
    const response = NextResponse.next();
    response.headers.set('x-user-id', sessionValidation.user.id);
    response.headers.set('x-user-roles', JSON.stringify(sessionValidation.user.roles));
    response.headers.set('x-user-email', sessionValidation.user.email);

    return response;

  } catch (error) {
    console.error('Middleware error:', error);
    
    // On error, redirect to login
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }
}

// Session validation helper
async function validateSession(sessionToken: string) {
  try {
    // Validate token by making authenticated GraphQL request
    const userResponse = await fetchGraphQL<{ users: Array<{ id: string; email: string; emailVerified: boolean; disabled: boolean; metadata: Record<string, unknown> }> }>(
      `query GetCurrentUser {
        users(limit: 1) {
          id
          email
          emailVerified
          disabled
          metadata
        }
      }`,
      {},
      sessionToken
    );

    if (!userResponse?.users?.[0]) {
      return { isValid: false, user: null };
    }

    const userData = userResponse.users[0];

    if (userData.disabled) {
      return { isValid: false, user: null };
    }

    // Fetch user roles separately  
    const roleResponse = await fetchGraphQL<{ userRoles: Array<{ role: string }> }>(
      `query GetUserRoles($userId: uuid!) {
        userRoles: user_roles(where: {user_id: {_eq: $userId}}) {
          role
        }
      }`,
      { userId: userData.id },
      sessionToken
    );

    const roles = roleResponse?.userRoles?.map((ur) => ur.role) ?? ['guest'];

    return {
      isValid: true,
      user: {
        id: userData.id,
        email: userData.email,
        emailVerified: userData.emailVerified,
        roles,
        metadata: userData.metadata
      }
    };

  } catch (error) {
    console.error('Session validation error:', error);
    return { isValid: false, user: null };
  }
}

// Route permission checker
async function checkRoutePermission(pathname: string, userRoles: string[]): Promise<boolean> {
  // Find matching route permission
  const routeKey = Object.keys(ROUTE_PERMISSIONS).find(route => {
    if (route === pathname) return true;
    return pathname.startsWith(route + '/');
  });

  if (!routeKey) {
    // If no specific permission required, allow access to authenticated users
    return true;
  }

  const requiredRoles = ROUTE_PERMISSIONS[routeKey as keyof typeof ROUTE_PERMISSIONS];
  
  // Check if user has any of the required roles
  return requiredRoles.some(role => userRoles.includes(role));
}

// Configure matcher to run middleware on specific paths
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*$).*)',
  ],
};

type GraphQLVariables = Record<string, unknown> | undefined;

async function fetchGraphQL<T>(query: string, variables: GraphQLVariables, token: string) {
  if (!GRAPHQL_ENDPOINT) {
    console.error('Missing GraphQL endpoint for middleware');
    return null;
  }

  const res = await fetch(GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    console.error('GraphQL request failed with status', res.status);
    return null;
  }

  const body = await res.json();

  if (body.errors) {
    console.error('GraphQL responded with errors', body.errors);
    return null;
  }

  return body.data as T;
}

function buildFallbackGraphQLEndpoint(): string | undefined {
  const subdomain = process.env.NHOST_SUBDOMAIN || process.env.NEXT_PUBLIC_NHOST_SUBDOMAIN;
  if (!subdomain) return undefined;

  return `https://${subdomain}.nhost.run/v1/graphql`;
}