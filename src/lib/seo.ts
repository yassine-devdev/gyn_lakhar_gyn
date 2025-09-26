import { Metadata } from 'next';
import { z } from 'zod';

// SEO Configuration Schema
const SEOConfigSchema = z.object({
  title: z.string(),
  description: z.string(),
  keywords: z.array(z.string()).optional(),
  author: z.string().optional(),
  canonical: z.string().optional(),
  openGraph: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    image: z.string().optional(),
    type: z.enum(['website', 'article', 'profile']).default('website'),
    locale: z.string().default('en_US'),
    siteName: z.string().optional(),
  }).optional(),
  twitter: z.object({
    card: z.enum(['summary', 'summary_large_image', 'app', 'player']).default('summary_large_image'),
    site: z.string().optional(),
    creator: z.string().optional(),
    title: z.string().optional(),
    description: z.string().optional(),
    image: z.string().optional(),
  }).optional(),
  robots: z.object({
    index: z.boolean().default(true),
    follow: z.boolean().default(true),
    googleBot: z.object({
      index: z.boolean().default(true),
      follow: z.boolean().default(true),
      'max-image-preview': z.enum(['none', 'standard', 'large']).default('large'),
      'max-snippet': z.number().default(-1),
      'max-video-preview': z.number().default(-1),
    }).optional(),
  }).optional(),
  alternates: z.object({
    canonical: z.string().optional(),
    languages: z.record(z.string(), z.string()).optional(),
  }).optional(),
});

export type SEOConfig = z.infer<typeof SEOConfigSchema>;

// Default SEO Configuration
export const defaultSEOConfig: SEOConfig = {
  title: 'Grow Your Need - Educational Technology Platform',
  description: 'Empowering learners through innovative educational technology. Discover personalized learning experiences that adapt to your unique needs and goals.',
  keywords: ['education', 'learning', 'technology', 'personalized learning', 'online education'],
  author: 'Grow Your Need Team',
  openGraph: {
    title: 'Grow Your Need - Educational Technology Platform',
    description: 'Empowering learners through innovative educational technology. Discover personalized learning experiences that adapt to your unique needs and goals.',
    type: 'website',
    locale: 'en_US',
    siteName: 'Grow Your Need',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@growyourneed',
    creator: '@growyourneed',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

// Metadata Generation Function
export function generateMetadata(
  config: Partial<SEOConfig>
): Metadata {
  const validatedConfig = SEOConfigSchema.parse({
    ...defaultSEOConfig,
    ...config,
  });
  
  return {
    title: validatedConfig.title,
    description: validatedConfig.description,
    keywords: validatedConfig.keywords,
    authors: validatedConfig.author ? [{ name: validatedConfig.author }] : undefined,
    creator: validatedConfig.author,
    publisher: validatedConfig.author,
    
    robots: {
      index: validatedConfig.robots?.index ?? true,
      follow: validatedConfig.robots?.follow ?? true,
      googleBot: validatedConfig.robots?.googleBot && {
        index: validatedConfig.robots.googleBot.index,
        follow: validatedConfig.robots.googleBot.follow,
        'max-image-preview': validatedConfig.robots.googleBot['max-image-preview'],
        'max-snippet': validatedConfig.robots.googleBot['max-snippet'],
        'max-video-preview': validatedConfig.robots.googleBot['max-video-preview'],
      },
    },

    openGraph: {
      title: validatedConfig.openGraph?.title || validatedConfig.title,
      description: validatedConfig.openGraph?.description || validatedConfig.description,
      url: validatedConfig.canonical ? new URL(validatedConfig.canonical) : undefined,
      siteName: validatedConfig.openGraph?.siteName,
      images: validatedConfig.openGraph?.image ? [{
        url: validatedConfig.openGraph.image,
        width: 1200,
        height: 630,
        alt: validatedConfig.openGraph.title || validatedConfig.title,
      }] : undefined,
      locale: validatedConfig.openGraph?.locale,
      type: validatedConfig.openGraph?.type,
    },

    twitter: {
      card: validatedConfig.twitter?.card,
      site: validatedConfig.twitter?.site,
      creator: validatedConfig.twitter?.creator,
      title: validatedConfig.twitter?.title || validatedConfig.title,
      description: validatedConfig.twitter?.description || validatedConfig.description,
      images: validatedConfig.twitter?.image ? [validatedConfig.twitter.image] : undefined,
    },

    alternates: {
      canonical: validatedConfig.alternates?.canonical || validatedConfig.canonical,
      languages: validatedConfig.alternates?.languages,
    },

    other: {
      'theme-color': '#3b82f6',
      'color-scheme': 'light dark',
      'apple-mobile-web-app-capable': 'yes',
      'apple-mobile-web-app-status-bar-style': 'black-translucent',
      'format-detection': 'telephone=no',
    },
  };
}

// Dynamic Open Graph Image Generation
export function generateOGImageUrl(params: {
  title: string;
  description?: string;
  theme?: 'light' | 'dark';
  template?: 'default' | 'article' | 'profile';
}): string {
  const searchParams = new URLSearchParams({
    title: params.title,
    ...(params.description && { description: params.description }),
    theme: params.theme || 'light',
    template: params.template || 'default',
  });

  return `/api/og?${searchParams.toString()}`;
}

// Structured Data Generation
export function generateStructuredData(type: 'Organization' | 'WebSite' | 'Article' | 'Course', data: Record<string, unknown>) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  
  const baseStructure = {
    '@context': 'https://schema.org',
    '@type': type,
    ...data,
  };

  switch (type) {
    case 'Organization':
      return {
        ...baseStructure,
        name: 'Grow Your Need',
        url: baseUrl,
        logo: `${baseUrl}/logo.png`,
        description: 'Educational technology platform empowering personalized learning',
        foundingDate: '2024',
        founders: [{
          '@type': 'Person',
          name: 'Grow Your Need Team'
        }],
        ...data,
      };

    case 'WebSite':
      return {
        ...baseStructure,
        name: 'Grow Your Need',
        url: baseUrl,
        description: 'Educational technology platform for personalized learning',
        publisher: {
          '@type': 'Organization',
          name: 'Grow Your Need',
        },
        potentialAction: [{
          '@type': 'SearchAction',
          target: `${baseUrl}/search?q={search_term_string}`,
          'query-input': 'required name=search_term_string'
        }],
        ...data,
      };

    case 'Article':
      return {
        ...baseStructure,
        publisher: {
          '@type': 'Organization',
          name: 'Grow Your Need',
          logo: {
            '@type': 'ImageObject',
            url: `${baseUrl}/logo.png`
          }
        },
        ...data,
      };

    case 'Course':
      return {
        ...baseStructure,
        provider: {
          '@type': 'Organization',
          name: 'Grow Your Need',
          url: baseUrl,
        },
        ...data,
      };

    default:
      return baseStructure;
  }
}

// Page-specific SEO configurations
export const pageSEOConfigs: Record<string, Partial<SEOConfig>> = {
  home: {
    title: 'Grow Your Need - Educational Technology Platform',
    description: 'Empowering learners through innovative educational technology. Discover personalized learning experiences that adapt to your unique needs and goals.',
    keywords: ['education', 'learning', 'technology', 'personalized learning', 'online education'],
  },
  
  'who-we-are': {
    title: 'Who We Are - Grow Your Need',
    description: 'Learn about our mission, team, and the story behind Grow Your Need. We are passionate about transforming education through technology.',
    keywords: ['about us', 'mission', 'team', 'education technology', 'company'],
  },
  
  'our-vision': {
    title: 'Our Vision - Grow Your Need',
    description: 'Discover our goals and vision for the future of education. We envision a world where learning is personalized, accessible, and engaging for everyone.',
    keywords: ['vision', 'future of education', 'goals', 'educational innovation'],
  },
  
  'our-features': {
    title: 'Features - Grow Your Need',
    description: 'Explore the powerful tools and capabilities we offer. From personalized learning paths to advanced analytics, discover what makes us unique.',
    keywords: ['features', 'capabilities', 'tools', 'personalized learning', 'analytics'],
  },
  
  'contact-us': {
    title: 'Contact Us - Grow Your Need',
    description: 'Get in touch with our support team and learn more about how we can help you achieve your educational goals.',
    keywords: ['contact', 'support', 'help', 'get in touch'],
  },
  
  login: {
    title: 'Login - Grow Your Need',
    description: 'Access your account and continue your learning journey with Grow Your Need.',
    keywords: ['login', 'sign in', 'access account'],
    robots: {
      index: false,
      follow: false,
    },
  },
  
  'sign-up': {
    title: 'Sign Up - Grow Your Need',
    description: 'Join our community and start growing your potential with personalized learning experiences.',
    keywords: ['sign up', 'register', 'join', 'create account'],
    robots: {
      index: false,
      follow: false,
    },
  },
};

// SEO Performance Metrics
export interface SEOMetrics {
  pageViews: number;
  uniqueVisitors: number;
  bounceRate: number;
  averageTimeOnPage: number;
  socialShares: number;
  organicTraffic: number;
  clickThroughRate: number;
  impressions: number;
  position: number;
}

// SEO Analytics Helper
export function trackSEOMetrics(page: string, metrics: Partial<SEOMetrics>) {
  // In production, this would integrate with analytics services like Google Analytics, Plausible, etc.
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
    // Example: Google Analytics 4 event tracking
    if ('gtag' in window) {
      const gtag = (window as { gtag: (...args: unknown[]) => void }).gtag;
      gtag('event', 'page_view', {
        page_title: document.title,
        page_location: window.location.href,
        page_path: window.location.pathname,
        ...metrics,
      });
    }
    
    // Example: Custom analytics endpoint
    fetch('/api/analytics/seo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        page,
        metrics,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        referrer: document.referrer,
      }),
    }).catch(console.error);
  }
}