import { NextWebVitalsMetric } from 'next/app';

// Core Web Vitals tracking configuration
interface WebVitalsConfig {
  enabled: boolean;
  debug: boolean;
  trackingId?: string;
  endpoint?: string;
  sampleRate: number;
}

const config: WebVitalsConfig = {
  enabled: process.env.NODE_ENV === 'production',
  debug: process.env.NODE_ENV === 'development',
  trackingId: process.env.NEXT_PUBLIC_GA_ID,
  endpoint: '/api/analytics/web-vitals',
  sampleRate: 1.0, // Track 100% of visitors
};

// Performance thresholds based on Core Web Vitals
const THRESHOLDS = {
  CLS: { good: 0.1, poor: 0.25 },
  FID: { good: 100, poor: 300 },
  FCP: { good: 1800, poor: 3000 },
  INP: { good: 200, poor: 500 },
  LCP: { good: 2500, poor: 4000 },
  TTFB: { good: 800, poor: 1800 },
} as const;

type MetricName = keyof typeof THRESHOLDS;

// Rating function for metrics
const getRating = (metricName: MetricName, value: number): 'good' | 'needs-improvement' | 'poor' => {
  const thresholds = THRESHOLDS[metricName];
  if (value <= thresholds.good) return 'good';
  if (value <= thresholds.poor) return 'needs-improvement';
  return 'poor';
};

// Enhanced metric data interface
export interface EnhancedMetric {
  id: string;
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  timestamp: number;
  url: string;
  userAgent: string;
  connectionType?: string;
}

// Send metrics to analytics endpoint
export const sendToAnalytics = async (metric: EnhancedMetric): Promise<void> => {
  if (!config.enabled || !config.endpoint) return;

  try {
    await fetch(config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(metric),
      keepalive: true, // Ensure request completes even if page unloads
    });
  } catch (error) {
    if (config.debug) {
      console.error('Failed to send web vitals metric:', error);
    }
  }
};

// Send to Google Analytics (if configured)
const sendToGoogleAnalytics = (metric: EnhancedMetric): void => {
  if (!config.trackingId || typeof window === 'undefined') return;

  // Check if gtag is available
  const gtag = (window as unknown as Record<string, unknown>).gtag;
  if (typeof gtag === 'function') {
    (gtag as (...args: unknown[]) => void)('event', metric.name, {
      custom_parameter_1: metric.rating,
      custom_parameter_2: Math.round(metric.value),
      custom_parameter_3: metric.id,
    });
  }
};

// Console logging for development
const logMetric = (metric: EnhancedMetric): void => {
  if (!config.debug) return;

  const emoji = metric.rating === 'good' ? '✅' : metric.rating === 'needs-improvement' ? '⚠️' : '❌';
  console.log(
    `${emoji} ${metric.name}:`,
    Math.round(metric.value),
    `ms (${metric.rating})`,
    `- ${metric.url}`
  );
};

// Performance observer for additional metrics
const observePerformance = (): void => {
  if (typeof window === 'undefined' || !window.PerformanceObserver) return;

  // Observe long tasks (blocking the main thread)
  try {
    const longTaskObserver = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (entry.duration > 50) { // Tasks over 50ms
          const customMetric: EnhancedMetric = {
            id: `long-task-${Date.now()}`,
            name: 'long-task' as MetricName,
            value: entry.duration,
            rating: entry.duration > 100 ? 'poor' : 'needs-improvement',
            timestamp: Date.now(),
            url: window.location.href,
            userAgent: navigator.userAgent,
          };
          
          sendToAnalytics(customMetric);
          logMetric(customMetric);
        }
      });
    });

    longTaskObserver.observe({ type: 'longtask', buffered: true });
  } catch {
    if (config.debug) {
      console.warn('Long task observer not supported');
    }
  }
};

// Main web vitals reporting function
export const reportWebVitals = (metric: NextWebVitalsMetric): void => {
  // Sample rate check
  if (Math.random() > config.sampleRate) return;

  const metricName = metric.name as MetricName;
  
  // Skip unknown metrics
  if (!THRESHOLDS[metricName]) return;

  const enhancedMetric: EnhancedMetric = {
    ...metric,
    rating: getRating(metricName, metric.value),
    timestamp: Date.now(),
    url: typeof window !== 'undefined' ? window.location.href : '',
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    connectionType: 
      typeof navigator !== 'undefined' && 'connection' in navigator
        ? ((navigator as unknown as { connection?: { effectiveType?: string } }).connection?.effectiveType)
        : undefined,
  };

  // Send to various analytics services
  sendToAnalytics(enhancedMetric);
  sendToGoogleAnalytics(enhancedMetric);
  logMetric(enhancedMetric);
};

// Initialize performance monitoring
export const initPerformanceMonitoring = (): void => {
  if (typeof window === 'undefined') return;

  // Start observing performance
  observePerformance();

  // Monitor page visibility changes
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      // Send any pending metrics when page becomes hidden
      if ('sendBeacon' in navigator) {
        // Final metrics can be sent here if needed
      }
    }
  });
};

// Export configuration for use in other modules
export { config as webVitalsConfig };

// Types for external use
export type { WebVitalsConfig };