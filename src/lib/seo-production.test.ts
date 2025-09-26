import { describe, it, expect, vi, beforeEach } from 'vitest';
import { generateMetadata, generateStructuredData, trackSEOMetrics } from '@/lib/seo';

describe('SEO Library (Production)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });
    
    // Mock gtag for analytics
    global.gtag = vi.fn();
  });

  describe('Metadata Generation', () => {
    it('should generate complete metadata with defaults', () => {
      const metadata = generateMetadata({
        title: 'Test Page',
        description: 'Test description for SEO testing',
      });

      expect(metadata.title).toBe('Test Page');
      expect(metadata.description).toBe('Test description for SEO testing');
      expect(metadata.keywords).toEqual(expect.any(Array));
      expect(metadata.authors).toBeDefined();
      expect(metadata.robots).toEqual(expect.objectContaining({
        index: true,
        follow: true,
      }));
    });

    it('should generate Open Graph metadata correctly', () => {
      const metadata = generateMetadata({
        title: 'OG Test',
        description: 'OG Description',
        openGraph: {
          title: 'Custom OG Title',
          description: 'Custom OG Description',
          image: 'https://example.com/image.jpg',
          type: 'article',
        },
      });

      expect(metadata.openGraph?.title).toBe('Custom OG Title');
      expect(metadata.openGraph?.description).toBe('Custom OG Description');
      expect(metadata.openGraph?.images).toEqual([{
        url: 'https://example.com/image.jpg',
        width: 1200,
        height: 630,
        alt: 'Custom OG Title',
      }]);
    });

    it('should handle robots configuration', () => {
      const metadata = generateMetadata({
        title: 'Robot Test',
        description: 'Robot Description',
        robots: {
          index: false,
          follow: true,
        },
      });

      const robots = metadata.robots as { index: boolean; follow: boolean };
      expect(robots.index).toBe(false);
      expect(robots.follow).toBe(true);
    });

    it('should handle keywords properly', () => {
      const metadata = generateMetadata({
        title: 'Keywords Test',
        description: 'Keywords Description',
        keywords: ['test', 'seo', 'metadata'],
      });

      expect(metadata.keywords).toEqual(['test', 'seo', 'metadata']);
    });
  });

  describe('Structured Data Generation', () => {
    it('should generate WebSite structured data', () => {
      const structuredData = generateStructuredData('WebSite', {
        name: 'Test Website',
        url: 'https://example.com',
        description: 'A test website',
      });

      expect(structuredData['@context']).toBe('https://schema.org');
      expect(structuredData['@type']).toBe('WebSite');
      expect(structuredData.name).toBe('Test Website');
      expect(structuredData.url).toBe('https://example.com');
    });

    it('should generate Organization structured data', () => {
      const structuredData = generateStructuredData('Organization', {
        name: 'Test Organization',
        description: 'A test organization',
      });

      expect(structuredData['@type']).toBe('Organization');
      expect(structuredData.name).toBe('Test Organization');
    });

    it('should generate Article structured data', () => {
      const structuredData = generateStructuredData('Article', {
        headline: 'Test Article',
        description: 'A test article',
        author: 'Test Author',
        datePublished: '2024-01-01',
      });

      expect(structuredData['@type']).toBe('Article');
      expect(structuredData.headline).toBe('Test Article');
      expect(structuredData.author).toBe('Test Author');
    });
  });

  describe('SEO Metrics Tracking', () => {
    beforeEach(() => {
      // Mock window and document for metrics tracking
      Object.defineProperty(window, 'location', {
        value: { href: 'https://example.com/test' },
        writable: true,
      });
      
      Object.defineProperty(document, 'referrer', {
        value: 'https://google.com',
        writable: true,
      });

      Object.defineProperty(document, 'title', {
        value: 'Test Page',
        writable: true,
      });
    });

    it('should track page view metrics in production', () => {
      const metrics = {
        page: '/test',
        title: 'Test Page',
        url: 'https://example.com/test',
      };

      expect(() => trackSEOMetrics(metrics)).not.toThrow();
    });

    it('should handle tracking errors gracefully', () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));
      
      const metrics = {
        page: '/error-test',
        title: 'Error Test',
      };

      expect(() => trackSEOMetrics(metrics)).not.toThrow();
    });

    it('should work without gtag available', () => {
      global.gtag = undefined;
      
      const metrics = {
        page: '/no-gtag',
        title: 'No Gtag Test',
      };

      expect(() => trackSEOMetrics(metrics)).not.toThrow();
    });
  });

  describe('Default Configuration', () => {
    it('should have production-ready defaults', () => {
      const metadata = generateMetadata({});

      expect(metadata.title).toBeDefined();
      expect(metadata.description).toBeDefined();
      expect(metadata.keywords).toEqual(expect.any(Array));
      expect(metadata.robots).toEqual(expect.objectContaining({
        index: true,
        follow: true,
      }));
    });
  });
});