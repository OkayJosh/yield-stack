import type { APIContext } from 'astro';
import { data, getWebEditions } from '../lib/content';

export const prerender = true;

export function GET(context: APIContext) {
  const base = (context.site?.toString() || 'https://yieldstack.etentlabs.com').replace(/\/$/, '');
  const webEditions = getWebEditions();

  const sections: string[] = [
    `# ${data.publication.name} (Full Corpus for LLM Search & Research)`,
    '',
    `> ${data.publication.tagline}. Authored by ${data.publication.author}. Canonical site: ${base}/`,
    '',
    `Summary index: ${base}/llms.txt`,
    `RSS feed: ${base}/rss.xml`,
    '',
    '---',
    '',
  ];

  for (const ed of webEditions) {
    const url = `${base}/editions/${ed.slug}`;
    sections.push(`# ${ed.editionId}: ${ed.title}`);
    sections.push('');
    sections.push(`- Canonical URL: ${url}`);
    sections.push(`- Pillar: ${ed.pillar}`);
    if (ed.publishDate) sections.push(`- Published: ${ed.publishDate}`);
    sections.push(`- Author: ${data.publication.author}`);
    sections.push(`- Key Thesis: ${ed.keyThesis}`);
    if (ed.hasPlainEdition) {
      sections.push(`- Plain-English Edition URL: ${url}?mode=plain`);
    }
    sections.push('');
    if (ed.technical?.rawMarkdown) {
      sections.push(ed.technical.rawMarkdown);
      sections.push('');
    }
    sections.push('---');
    sections.push('');
  }

  return new Response(sections.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
