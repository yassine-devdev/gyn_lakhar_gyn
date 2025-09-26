import { NextRequest, NextResponse } from 'next/server';
import type { EnhancedMetric } from '@/lib/performance';

export const runtime = 'edge';

// Metrics storage configuration (in production, use a proper database)
const STORAGE_CONFIG = {
  enabled: process.env.NODE_ENV === 'production',
  maxEntries: 1000, // Limit stored metrics
  retentionDays: 30,
};

// In-memory storage (replace with database in production)
const metricsStore = new Map<string, EnhancedMetric[]>();

// Validate metric data
const validateMetric = (metric: unknown): metric is EnhancedMetric => {
  if (typeof metric !== 'object' || metric === null) return false;
  
  const m = metric as Record<string, unknown>;
  
  return (
    typeof m.id === 'string' &&
    typeof m.name === 'string' &&
    typeof m.value === 'number' &&
    typeof m.rating === 'string' &&
    typeof m.timestamp === 'number' &&
    typeof m.url === 'string' &&
    ['good', 'needs-improvement', 'poor'].includes(m.rating as string)
  );
};

// Store metric (replace with database operation in production)
const storeMetric = (metric: EnhancedMetric): void => {
  if (!STORAGE_CONFIG.enabled) return;

  const key = new Date(metric.timestamp).toISOString().split('T')[0]; // Daily buckets
  const dayMetrics = metricsStore.get(key) ?? [];
  
  dayMetrics.push(metric);
  
  // Limit entries per day
  if (dayMetrics.length > STORAGE_CONFIG.maxEntries) {
    dayMetrics.shift(); // Remove oldest
  }
  
  metricsStore.set(key, dayMetrics);
  
  // Clean old data
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - STORAGE_CONFIG.retentionDays);
  
  for (const [dateKey] of metricsStore) {
    if (new Date(dateKey) < cutoffDate) {
      metricsStore.delete(dateKey);
    }
  }
};

// Process metric for analytics
const processMetric = (metric: EnhancedMetric): void => {
  // Store the metric
  storeMetric(metric);
  
  // In production, you might:
  // 1. Send to external analytics (Mixpanel, Amplitude, etc.)
  // 2. Store in database (PostgreSQL, MongoDB, etc.)
  // 3. Send to monitoring service (DataDog, New Relic, etc.)
  // 4. Trigger alerts for poor performance
  
  // Example: Log poor performance
  if (metric.rating === 'poor') {
    console.warn(`Poor ${metric.name} performance detected:`, {
      value: metric.value,
      url: metric.url,
      userAgent: metric.userAgent.substring(0, 100), // Truncate for privacy
    });
  }
};

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // Parse the metric data
    const body = await request.json();
    
    if (!validateMetric(body)) {
      return new NextResponse('Invalid metric data', { status: 400 });
    }
    
    const metric = body as EnhancedMetric;
    
    // Basic spam protection
    const now = Date.now();
    if (Math.abs(metric.timestamp - now) > 60000) { // More than 1 minute off
      return new NextResponse('Invalid timestamp', { status: 400 });
    }
    
    // Process the metric
    processMetric(metric);
    
    return new NextResponse('OK', { status: 200 });
    
  } catch (error) {
    console.error('Error processing web vitals metric:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

// GET endpoint for metrics dashboard (optional)
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') ?? '7', 10);
    const metricName = searchParams.get('metric');
    
    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    // Collect metrics from storage
    const allMetrics: EnhancedMetric[] = [];
    
    for (const [dateKey, dayMetrics] of metricsStore) {
      const date = new Date(dateKey);
      if (date >= startDate && date <= endDate) {
        const filteredMetrics = metricName 
          ? dayMetrics.filter(m => m.name === metricName)
          : dayMetrics;
        allMetrics.push(...filteredMetrics);
      }
    }
    
    // Calculate statistics
    const stats = {
      totalMetrics: allMetrics.length,
      metrics: {} as Record<string, {
        count: number;
        average: number;
        good: number;
        needsImprovement: number;
        poor: number;
      }>,
    };
    
    // Group by metric name
    const groupedMetrics = allMetrics.reduce((acc, metric) => {
      if (!acc[metric.name]) {
        acc[metric.name] = [];
      }
      acc[metric.name].push(metric);
      return acc;
    }, {} as Record<string, EnhancedMetric[]>);
    
    // Calculate stats for each metric
    Object.entries(groupedMetrics).forEach(([name, metrics]) => {
      const values = metrics.map(m => m.value);
      const ratings = metrics.map(m => m.rating);
      
      stats.metrics[name] = {
        count: metrics.length,
        average: values.reduce((a, b) => a + b, 0) / values.length,
        good: ratings.filter(r => r === 'good').length,
        needsImprovement: ratings.filter(r => r === 'needs-improvement').length,
        poor: ratings.filter(r => r === 'poor').length,
      };
    });
    
    return NextResponse.json(stats);
    
  } catch (error) {
    console.error('Error retrieving web vitals metrics:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}