import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';
export const revalidate = 3600; // Revalidate every hour

interface SitemapUrl {
  loc: string;
  lastmod?: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
}

// Static pages configuration
const staticPages: SitemapUrl[] = [
  {
    loc: '/',
    changefreq: 'daily',
    priority: 1.0,
  },
  {
    loc: '/auth-smoke',
    changefreq: 'weekly',
    priority: 0.7,
  },
  {
    loc: '/nhost-check',
    changefreq: 'weekly',
    priority: 0.7,
  },
];

// Dynamic pages generation (for future content)
const generateDynamicPages = async (): Promise<SitemapUrl[]> => {
  const dynamicPages: SitemapUrl[] = [];
  
  // Example: If you had blog posts, user profiles, courses, etc.
  // const posts = await fetchBlogPosts();
  // posts.forEach(post => {
  //   dynamicPages.push({
  //     loc: `/blog/${post.slug}`,
  //     lastmod: post.updatedAt,
  //     changefreq: 'weekly',
  //     priority: 0.8,
  //   });
  // });
  
  return dynamicPages;
};

const generateSitemapXml = (urls: SitemapUrl[], baseUrl: string): string => {
  const urlSet = urls
    .map((url) => {
      const loc = `${baseUrl}${url.loc}`;
      const lastmod = url.lastmod ? `<lastmod>${url.lastmod}</lastmod>` : '';
      const changefreq = url.changefreq ? `<changefreq>${url.changefreq}</changefreq>` : '';
      const priority = url.priority ? `<priority>${url.priority.toFixed(1)}</priority>` : '';
      
      return `
    <url>
      <loc>${loc}</loc>
      ${lastmod}
      ${changefreq}
      ${priority}
    </url>`;
    })
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${urlSet}
</urlset>`;
};

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const { origin } = new URL(request.url);
    const baseUrl = origin;
    
    // Combine static and dynamic pages
    const dynamicPages = await generateDynamicPages();
    const allPages = [...staticPages, ...dynamicPages];
    
    // Add current timestamp to pages that don't have lastmod
    const pagesWithTimestamp = allPages.map(page => ({
      ...page,
      lastmod: page.lastmod ?? new Date().toISOString().split('T')[0],
    }));
    
    const sitemapXml = generateSitemapXml(pagesWithTimestamp, baseUrl);

    return new NextResponse(sitemapXml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600',
      },
    });
  } catch (error) {
    console.error('Error generating sitemap:', error);
    
    return new NextResponse('Internal Server Error', {
      status: 500,
    });
  }
}