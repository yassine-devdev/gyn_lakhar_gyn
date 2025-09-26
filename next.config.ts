import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  
  // Redirects for common misspellings and alternative paths
  async redirects() {
    return [
      // Alternative spellings and common paths
      {
        source: '/home',
        destination: '/',
        permanent: true,
      },
      {
        source: '/index',
        destination: '/',
        permanent: true,
      },
      {
        source: '/about',
        destination: '/who-we-are',
        permanent: true,
      },
      {
        source: '/about-us',
        destination: '/who-we-are',
        permanent: true,
      },
      {
        source: '/vision',
        destination: '/our-vision',
        permanent: true,
      },
      {
        source: '/mission',
        destination: '/our-vision',
        permanent: true,
      },
      {
        source: '/features',
        destination: '/our-features',
        permanent: true,
      },
      {
        source: '/contact',
        destination: '/contact-us',
        permanent: true,
      },
      {
        source: '/contact-form',
        destination: '/contact-us',
        permanent: true,
      },
      {
        source: '/signup',
        destination: '/sign-up',
        permanent: true,
      },
      {
        source: '/register',
        destination: '/sign-up',
        permanent: true,
      },
      {
        source: '/signin',
        destination: '/login',
        permanent: true,
      },
      {
        source: '/log-in',
        destination: '/login',
        permanent: true,
      },
      {
        source: '/privacy',
        destination: '/privacy-policy',
        permanent: true,
      },
      {
        source: '/terms',
        destination: '/terms-of-service',
        permanent: true,
      },
      // Legacy routes (in case you had different paths before)
      {
        source: '/pages/:path*',
        destination: '/:path*',
        permanent: true,
      },
      // Educational platform specific redirects
      {
        source: '/students',
        destination: '/sign-up',
        permanent: false,
      },
      {
        source: '/teachers',
        destination: '/sign-up',
        permanent: false,
      },
      {
        source: '/parents',
        destination: '/sign-up',
        permanent: false,
      },
      {
        source: '/admissions',
        destination: '/contact-us',
        permanent: false,
      },
      {
        source: '/enrollment',
        destination: '/sign-up',
        permanent: false,
      },
    ]
  },

  // Rewrites for clean URLs (optional)
  async rewrites() {
    return [
      // API rewrites if needed
      {
        source: '/api/v1/:path*',
        destination: '/api/:path*',
      },
    ]
  },

  // Headers for security and performance
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ]
  },
};

export default nextConfig;
