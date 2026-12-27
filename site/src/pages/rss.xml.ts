import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { data, getWebEditions } from '../lib/content';

export const prerender = true;

export function GET(context: APIContext) {
  const site = context.site ?? new URL('https://yieldstack.etentlabs.com');
  const siteStr = site.toString().replace(/\/$/, '');
  const editions = getWebEditions();

  return rss({
    title: data.publication.name,
    description: `${data.publication.tagline}. ${data.publication.description}`,
    site,
    items: editions.map((edition) => {
      const htmlContent = (edition.technical?.emailHtml || '').replaceAll('{{SITE_URL}}', siteStr);
      return {
        title: `${edition.editionId}: ${edition.title}`,
        pubDate: edition.publishDate ? new Date(`${edition.publishDate}T09:00:00Z`) : new Date(),
        description: edition.keyThesis || edition.hook,
        link: `/editions/${edition.slug}`,
        categories: [edition.pillar],
        author: data.publication.author,
        content: htmlContent,
      };
    }),
    customData: `<language>en-us</language>`,
  });
}
