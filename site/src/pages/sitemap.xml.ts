import type { APIContext } from 'astro';
import { getWebEditions } from '../lib/content';

export const prerender = true;

export function GET(context: APIContext) {
  const base = (context.site?.toString() || 'https://yieldstack.workers.dev').replace(/\/$/, '');
  const staticPaths = ['/', '/archive', '/thesis', '/rss.xml'];
  const editionPaths = getWebEditions().map((e) => `/editions/${e.slug}`);

  const urls = [...staticPaths, ...editionPaths]
    .map((p) => `  <url><loc>${base}${p}</loc></url>`)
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
