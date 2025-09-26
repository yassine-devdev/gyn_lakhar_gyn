import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  generateMetadata,
  generateStructuredData,
  trackSEOMetrics,
  defaultSEOConfig,
  type SEOMetrics,
} from '@/lib/seo';

type AnalyticsEvent = {
  page_title: string;
  page_location: string;
  page_path: string;
} & Partial<SEOMetrics>;

type GTagFunction = (command: 'event', eventName: string, parameters: AnalyticsEvent) => void;

type GlobalWithAnalytics = typeof globalThis & {
  fetch: typeof fetch;
  gtag?: GTagFunction;
};

type StructuredAction = Record<string, string>;

type WebSiteStructuredData = {
  '@context': string;
  '@type': 'WebSite';
  name: string;
  description: string;
  publisher: {
    '@type': string;
    name: string;
  };
  potentialAction: StructuredAction[];
};

type OrganizationStructuredData = {
  '@context': string;
  '@type': 'Organization';
  name: string;
  logo: string;
  slogan?: string;
};

const globalScope = globalThis as GlobalWithAnalytics;

const originalFetch: typeof fetch = globalScope.fetch;
const originalGtag = globalScope.gtag;
const originalWindowGtagDescriptor = Object.getOwnPropertyDescriptor(window, 'gtag');
const originalHref = window.location.href;
const originalTitle = document.title;
const originalReferrer = document.referrer;
const originalUserAgent = navigator.userAgent;

let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>;
let gtagMock: ReturnType<typeof vi.fn<GTagFunction>>;

describe('SEO utilities', () => {
  beforeEach(() => {
    fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 })
    );
    gtagMock = vi.fn<GTagFunction>();

    globalScope.fetch = fetchMock;
    globalScope.gtag = gtagMock;
    Object.defineProperty(window, 'gtag', {
      configurable: true,
      value: gtagMock,
    });

    window.history.replaceState(null, '', 'https://growyourneed.com/test');
    document.title = 'Test Title';

    Object.defineProperty(document, 'referrer', {
      configurable: true,
      value: 'https://referrer.example.com',
    });

    Object.defineProperty(navigator, 'userAgent', {
      configurable: true,
      value: 'Vitest User Agent',
    });

    vi.stubEnv('NODE_ENV', 'production');
  });

  afterEach(() => {
    globalScope.fetch = originalFetch;

    if (originalGtag) {
      globalScope.gtag = originalGtag;
    } else {
      Reflect.deleteProperty(globalScope, 'gtag');
    }

    if (originalWindowGtagDescriptor) {
      Object.defineProperty(window, 'gtag', originalWindowGtagDescriptor);
    } else {
      Reflect.deleteProperty(window, 'gtag');
    }

    window.history.replaceState(null, '', originalHref);
    document.title = originalTitle;

    Object.defineProperty(document, 'referrer', {
      configurable: true,
      value: originalReferrer,
    });

    Object.defineProperty(navigator, 'userAgent', {
      configurable: true,
      value: originalUserAgent,
    });

    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  describe('generateMetadata', () => {
    it('merges defaults with overrides', () => {
      const metadata = generateMetadata({
        title: 'Custom Title',
        description: 'Custom description',
        keywords: ['custom', 'keywords'],
      });

      expect(metadata.title).toBe('Custom Title');
      expect(metadata.description).toBe('Custom description');
      expect(metadata.keywords).toEqual(['custom', 'keywords']);
      expect(metadata.authors).toEqual([{ name: defaultSEOConfig.author ?? '' }]);
    });

    it('builds social metadata blocks', () => {
      const metadata = generateMetadata({
        title: 'Article Title',
        description: 'Article description',
        openGraph: {
          title: 'OG Title',
          description: 'OG Description',
          image: 'https://example.com/og.jpg',
          locale: 'fr_FR',
          type: 'article',
        },
        twitter: {
          card: 'summary_large_image',
          title: 'Twitter Title',
          description: 'Twitter Description',
          image: 'https://example.com/twitter.jpg',
        },
      });

      expect(metadata.openGraph?.title).toBe('OG Title');
      expect(metadata.openGraph?.description).toBe('OG Description');
      const openGraphImages = metadata.openGraph?.images;
      expect(Array.isArray(openGraphImages)).toBe(true);
      if (Array.isArray(openGraphImages)) {
        expect(openGraphImages[0]).toEqual({
          url: 'https://example.com/og.jpg',
          width: 1200,
          height: 630,
          alt: 'OG Title',
        });
      }

      expect(metadata.twitter?.title).toBe('Twitter Title');
      expect(metadata.twitter?.description).toBe('Twitter Description');
      const twitterImages = metadata.twitter?.images;
      expect(Array.isArray(twitterImages)).toBe(true);
      if (Array.isArray(twitterImages)) {
        expect(twitterImages[0]).toBe('https://example.com/twitter.jpg');
      }
    });

    it('enforces schema validation', () => {
      expect(() =>
        generateMetadata(JSON.parse('{"title":123,"description":"Invalid configuration"}'))
      ).toThrow();
    });
  });

  describe('generateStructuredData', () => {
    it('produces website structured data with defaults', () => {
      const structured = generateStructuredData('WebSite', {
        name: 'Test Site',
        description: 'A test website',
      });

      expect(structured['@context']).toBe('https://schema.org');
      expect(structured['@type']).toBe('WebSite');
      const websiteData = structured as WebSiteStructuredData;

      expect(websiteData.name).toBe('Test Site');
      expect(websiteData.description).toBe('A test website');
      expect(websiteData.publisher).toMatchObject({
        '@type': 'Organization',
        name: 'Grow Your Need',
      });
      expect(Array.isArray(websiteData.potentialAction)).toBe(true);
    });

    it('fills organization schema with platform defaults', () => {
      const structured = generateStructuredData('Organization', {
        slogan: 'Learning together',
      });

      expect(structured['@type']).toBe('Organization');
      const organizationData = structured as OrganizationStructuredData;

      expect(organizationData.name).toBe('Grow Your Need');
      expect(organizationData.logo).toContain('/logo.png');
      expect(organizationData.slogan).toBe('Learning together');
    });
  });

  describe('trackSEOMetrics', () => {
    const sampleMetrics: Partial<SEOMetrics> = {
      pageViews: 100,
      uniqueVisitors: 80,
      bounceRate: 0.25,
      averageTimeOnPage: 180,
    };

    it('sends events to gtag and backend in production', () => {
      trackSEOMetrics('/test', sampleMetrics);

      expect(gtagMock).toHaveBeenCalledWith(
        'event',
        'page_view',
        expect.objectContaining({
          page_title: 'Test Title',
          page_location: 'https://growyourneed.com/test',
          page_path: '/test',
        })
      );

      expect(fetchMock).toHaveBeenCalledWith('/api/analytics/seo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: expect.stringContaining('"page":"/test"'),
      });
    });

    it('falls back to custom endpoint when gtag is unavailable', () => {
  Reflect.deleteProperty(globalScope, 'gtag');
  Reflect.deleteProperty(window, 'gtag');

      trackSEOMetrics('/no-gtag', { pageViews: 12 });

      expect(gtagMock).not.toHaveBeenCalled();
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('logs fetch errors without throwing', () => {
      const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {
        return;
      });

      fetchMock.mockRejectedValueOnce(new Error('Network error'));

      expect(() => trackSEOMetrics('/error-case', { pageViews: 5 })).not.toThrow();
      expect(errorSpy).toHaveBeenCalled();
    });
  });

  describe('default SEO configuration', () => {
    it('exposes a well-formed baseline', () => {
      expect(defaultSEOConfig.title).toContain('Grow Your Need');
      expect(defaultSEOConfig.description.length).toBeGreaterThan(20);
      expect(defaultSEOConfig.keywords?.length).toBeGreaterThan(3);
      expect(defaultSEOConfig.robots?.index).toBe(true);
    });
  });
});