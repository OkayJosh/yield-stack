import type { APIContext } from 'astro';
import { data, getWebEditions } from '../lib/content';

export const prerender = true;

export function GET(context: APIContext) {
  const base = (context.site?.toString() || 'https://yieldstack.etentlabs.com').replace(/\/$/, '');
  const today = data.generatedAt.slice(0, 10);

  const entries: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }> = [
    { loc: `${base}/`, lastmod: today, changefreq: 'weekly', priority: '1.0' },
    { loc: `${base}/archive`, lastmod: today, changefreq: 'weekly', priority: '0.8' },
    { loc: `${base}/thesis`, lastmod: today, changefreq: 'monthly', priority: '0.7' },
    ...getWebEditions().map((e) => ({
      loc: `${base}/editions/${e.slug}`,
      lastmod: e.publishDate || today,
      changefreq: 'monthly',
      priority: '0.9',
    })),
    { loc: `${base}/rss.xml`, lastmod: today, changefreq: 'weekly', priority: '0.6' },
    { loc: `${base}/llms.txt`, lastmod: today, changefreq: 'weekly', priority: '0.6' },
    { loc: `${base}/llms-full.txt`, lastmod: today, changefreq: 'weekly', priority: '0.5' },
  ];

  const urls = entries
    .map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
