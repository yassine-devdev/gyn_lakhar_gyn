import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { PerformanceMonitor } from './PerformanceMonitor';

// Mock the performance utilities
vi.mock('@/lib/performance', () => ({
  reportWebVitals: vi.fn(),
  initPerformanceMonitoring: vi.fn(),
}));

// Mock Next.js web vitals hook
vi.mock('next/web-vitals', () => ({
  useReportWebVitals: vi.fn((callback) => {
    // Simulate calling the callback with a metric
    if (callback) {
      setTimeout(() => {
        callback({
          id: 'test-metric',
          name: 'CLS',
          value: 0.05,
          label: 'web-vital',
        });
      }, 0);
    }
  }),
}));

describe('PerformanceMonitor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render without visible content', () => {
    const { container } = render(<PerformanceMonitor />);
    
    // Component should not render any visible content
    expect(container.firstChild).toBeNull();
  });

  it('should initialize performance monitoring on mount', async () => {
    const { initPerformanceMonitoring } = await import('@/lib/performance');
    
    render(<PerformanceMonitor />);
    
    expect(initPerformanceMonitoring).toHaveBeenCalledTimes(1);
  });

  it('should set up web vitals reporting', async () => {
    const { reportWebVitals } = await import('@/lib/performance');
    const { useReportWebVitals } = await import('next/web-vitals');
    
    render(<PerformanceMonitor />);
    
    expect(useReportWebVitals).toHaveBeenCalledWith(reportWebVitals);
  });

  it('should handle multiple instances gracefully', async () => {
    const { initPerformanceMonitoring } = await import('@/lib/performance');
    
    // Render multiple instances
    render(<PerformanceMonitor />);
    render(<PerformanceMonitor />);
    render(<PerformanceMonitor />);
    
    // Should be called for each instance
    expect(initPerformanceMonitoring).toHaveBeenCalledTimes(3);
  });
});