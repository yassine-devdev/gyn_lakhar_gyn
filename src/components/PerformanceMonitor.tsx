'use client';

import { useEffect } from 'react';
import { reportWebVitals, initPerformanceMonitoring } from '@/lib/performance';
import { useReportWebVitals } from 'next/web-vitals';

export function PerformanceMonitor() {
  useReportWebVitals(reportWebVitals);

  useEffect(() => {
    initPerformanceMonitoring();
  }, []);

  return null; // This component doesn't render anything
}