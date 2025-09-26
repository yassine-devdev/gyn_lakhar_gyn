import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { NextWebVitalsMetric } from 'next/app';
import type { EnhancedMetric } from '@/lib/performance';
import * as performanceModule from '@/lib/performance';

const { reportWebVitals, webVitalsConfig, sendToAnalytics } = performanceModule;

type MetricName = 'CLS' | 'FCP' | 'FID' | 'INP' | 'LCP' | 'TTFB';

type WebVitalMetric = {
  id: string;
  name: MetricName;
  value: number;
  label: 'web-vital';
  startTime: number;
};

type ConnectionInfo = {
  effectiveType?: string;
};

declare global {
  interface Navigator {
    connection?: ConnectionInfo;
  }
}

describe('performance monitoring utilities', () => {
  const originalFetch: typeof fetch = global.fetch;
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>;

  const createMetric = (overrides?: Partial<WebVitalMetric>): NextWebVitalsMetric => {
    const base: WebVitalMetric = {
      id: 'metric-1',
      name: 'CLS',
      value: 0.05,
      label: 'web-vital',
      startTime: Date.now(),
    };

    return { ...base, ...(overrides ?? {}) };
  };

  const createEnhancedMetric = (overrides?: Partial<EnhancedMetric>): EnhancedMetric => ({
    id: 'metric-1',
    name: 'CLS',
    value: 0.05,
    rating: 'good',
    timestamp: Date.now(),
    url: 'https://example.com',
    userAgent: 'Vitest',
    ...(overrides ?? {}),
  });

  beforeEach(() => {
    vi.clearAllMocks();
    webVitalsConfig.enabled = true;
    webVitalsConfig.debug = false;
    webVitalsConfig.sampleRate = 1;

    fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 })
    );
    global.fetch = fetchMock;
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  describe('webVitalsConfig', () => {
    it('exposes default configuration', () => {
      expect(webVitalsConfig.endpoint).toBe('/api/analytics/web-vitals');
      expect(webVitalsConfig.sampleRate).toBeGreaterThan(0);
    });
  });

  describe('reportWebVitals', () => {
    it('enriches metrics and forwards them to analytics', () => {
      const sendSpy = vi
        .spyOn(performanceModule, 'sendToAnalytics')
        .mockImplementation(async () => {
          return;
        });

      const metric = createMetric({ id: 'cls-good' });
      reportWebVitals(metric);

      expect(sendSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'cls-good',
          name: 'CLS',
          rating: 'good',
          timestamp: expect.any(Number),
          url: expect.any(String),
        })
      );
    });

    it('derives connection type when available', () => {
      const sendSpy = vi
        .spyOn(performanceModule, 'sendToAnalytics')
        .mockImplementation(async () => {
          return;
        });

      Object.defineProperty(navigator, 'connection', {
        configurable: true,
        value: { effectiveType: '4g' },
      });

      reportWebVitals(createMetric());

      expect(sendSpy).toHaveBeenCalledWith(
        expect.objectContaining({ connectionType: '4g' })
      );
    });

    it('respects the sample rate gate', () => {
      const sendSpy = vi
        .spyOn(performanceModule, 'sendToAnalytics')
        .mockImplementation(async () => {
          return;
        });

      webVitalsConfig.sampleRate = 0.1;
      vi.spyOn(Math, 'random').mockReturnValue(0.95);

      reportWebVitals(createMetric());

      expect(sendSpy).not.toHaveBeenCalled();
    });

    it('ignores unsupported metrics', () => {
      const sendSpy = vi
        .spyOn(performanceModule, 'sendToAnalytics')
        .mockImplementation(async () => {
          return;
        });

      const nextMetric: NextWebVitalsMetric = {
        id: 'custom-1',
        name: 'Next.js-render',
        value: 1,
        label: 'custom',
        startTime: Date.now(),
      };

      reportWebVitals(nextMetric);

      expect(sendSpy).not.toHaveBeenCalled();
    });
  });

  describe('sendToAnalytics', () => {
    it('POSTs metrics to the configured endpoint', async () => {
      await sendToAnalytics(createEnhancedMetric());

      expect(fetchMock).toHaveBeenCalledWith('/api/analytics/web-vitals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: expect.any(String),
        keepalive: true,
      });
    });

    it('logs failures when debug mode is enabled', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {
        return;
      });
      fetchMock.mockRejectedValueOnce(new Error('network error'));

      webVitalsConfig.debug = true;

      await expect(sendToAnalytics(createEnhancedMetric())).resolves.toBeUndefined();
      expect(consoleSpy).toHaveBeenCalledWith(
        'Failed to send web vitals metric:',
        expect.any(Error)
      );
    });

    it('skips requests when analytics is disabled', async () => {
      webVitalsConfig.enabled = false;

      await sendToAnalytics(createEnhancedMetric());

      expect(fetchMock).not.toHaveBeenCalled();
    });
  });
});