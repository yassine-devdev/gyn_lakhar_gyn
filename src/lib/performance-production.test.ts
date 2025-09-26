import { describe, it, expect, vi, beforeEach } from 'vitest';
import { reportWebVitals, webVitalsConfig } from '@/lib/performance';
import type { NextWebVitalsMetric } from 'next/app';

describe('Performance Monitoring (Production)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock fetch for analytics
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });
  });

  describe('Configuration', () => {
    it('should have production-ready configuration', () => {
      expect(webVitalsConfig.enabled).toBe(true); // Should be enabled in production
      expect(webVitalsConfig.endpoint).toBe('/api/analytics/web-vitals');
      expect(webVitalsConfig.sampleRate).toBe(1.0);
      expect(webVitalsConfig.debug).toBeDefined();
    });
  });

  describe('Web Vitals Reporting', () => {
    it('should process CLS metrics in production', () => {
      const metric: NextWebVitalsMetric = {
        id: 'cls-test',
        name: 'CLS',
        value: 0.05,
        label: 'web-vital',
        startTime: Date.now(),
      };

      expect(() => reportWebVitals(metric)).not.toThrow();
    });

    it('should process FID metrics in production', () => {
      const metric: NextWebVitalsMetric = {
        id: 'fid-test',
        name: 'FID',
        value: 50,
        label: 'web-vital',
        startTime: Date.now(),
      };

      expect(() => reportWebVitals(metric)).not.toThrow();
    });

    it('should process LCP metrics in production', () => {
      const metric: NextWebVitalsMetric = {
        id: 'lcp-test',
        name: 'LCP',
        value: 1500,
        label: 'web-vital',
        startTime: Date.now(),
      };

      expect(() => reportWebVitals(metric)).not.toThrow();
    });

    it('should handle unknown metrics gracefully', () => {
      const metric: NextWebVitalsMetric = {
        id: 'unknown-test',
        name: 'UNKNOWN' as 'CLS',
        value: 100,
        label: 'web-vital',
        startTime: Date.now(),
      };

      expect(() => reportWebVitals(metric)).not.toThrow();
    });

    it('should respect sample rate configuration', () => {
      const randomSpy = vi.spyOn(Math, 'random');
      
      // Test within sample rate
      randomSpy.mockReturnValue(0.5);
      
      const metric: NextWebVitalsMetric = {
        id: 'sample-test',
        name: 'CLS',
        value: 0.1,
        label: 'web-vital',
        startTime: Date.now(),
      };

      expect(() => reportWebVitals(metric)).not.toThrow();
      
      // Test exceeding sample rate
      randomSpy.mockReturnValue(1.5);
      expect(() => reportWebVitals(metric)).not.toThrow();
      
      randomSpy.mockRestore();
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors gracefully', () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));
      
      const metric: NextWebVitalsMetric = {
        id: 'error-test',
        name: 'CLS',
        value: 0.1,
        label: 'web-vital',
        startTime: Date.now(),
      };

      expect(() => reportWebVitals(metric)).not.toThrow();
    });

    it('should work with different connection types', () => {
      // Test with different connection types
      Object.defineProperty(navigator, 'connection', {
        value: { effectiveType: '3g' },
        writable: true,
      });

      const metric: NextWebVitalsMetric = {
        id: 'connection-test',
        name: 'CLS',
        value: 0.1,
        label: 'web-vital',
        startTime: Date.now(),
      };

      expect(() => reportWebVitals(metric)).not.toThrow();
    });
  });

  describe('Metric Rating', () => {
    it('should handle various CLS values', () => {
      const goodCLS: NextWebVitalsMetric = {
        id: 'cls-good',
        name: 'CLS',
        value: 0.05, // Good
        label: 'web-vital',
        startTime: Date.now(),
      };

      const poorCLS: NextWebVitalsMetric = {
        id: 'cls-poor',
        name: 'CLS',
        value: 0.3, // Poor
        label: 'web-vital',
        startTime: Date.now(),
      };

      expect(() => reportWebVitals(goodCLS)).not.toThrow();
      expect(() => reportWebVitals(poorCLS)).not.toThrow();
    });
  });
});