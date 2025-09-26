import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';
export const revalidate = 86400; // Revalidate daily

interface RobotsRule {
  userAgent: string;
  allow?: string[];
  disallow?: string[];
  crawlDelay?: number;
}

const robotsConfig = {
  rules: [
    {
      userAgent: '*',
      allow: ['/'],
      disallow: [
        '/api/',
        '/admin/',
        '/_next/',
        '/private/',
        '/temp/',
      ],
    },
    {
      userAgent: 'Googlebot',
      allow: ['/'],
      disallow: ['/api/', '/admin/'],
    },
    {
      userAgent: 'Bingbot',
      allow: ['/'],
      disallow: ['/api/', '/admin/'],
      crawlDelay: 1,
    },
  ] as RobotsRule[],
  sitemap: true,
  host: true,
};

const generateRobotsTxt = (baseUrl: string): string => {
  const lines: string[] = [];

  robotsConfig.rules.forEach((rule) => {
    lines.push(`User-agent: ${rule.userAgent}`);
    
    if (rule.allow) {
      rule.allow.forEach((path) => lines.push(`Allow: ${path}`));
    }
    
    if (rule.disallow) {
      rule.disallow.forEach((path) => lines.push(`Disallow: ${path}`));
    }
    
    if (rule.crawlDelay) {
      lines.push(`Crawl-delay: ${rule.crawlDelay}`);
    }
    
    lines.push(''); // Empty line between rules
  });

  if (robotsConfig.host) {
    lines.push(`Host: ${baseUrl}`);
  }

  if (robotsConfig.sitemap) {
    lines.push(`Sitemap: ${baseUrl}/sitemap.xml`);
  }

  return lines.join('\n');
};

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { origin } = new URL(request.url);
    const robotsTxt = generateRobotsTxt(origin);

    return new NextResponse(robotsTxt, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain',
        'Cache-Control': 'public, max-age=86400, s-maxage=86400', // Cache for 24 hours
      },
    });
  } catch (error) {
    console.error('Error generating robots.txt:', error);
    
    // Fallback robots.txt
    const fallbackRobots = `User-agent: *
Allow: /

Disallow: /api/
Disallow: /admin/

Sitemap: ${new URL(request.url).origin}/sitemap.xml`;

    return new NextResponse(fallbackRobots, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain',
      },
    });
  }
}