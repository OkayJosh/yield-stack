import type { APIContext } from 'astro';

export const prerender = true;

export function GET(context: APIContext) {
  const base = (context.site?.toString() || 'https://yieldstack.etentlabs.com').replace(/\/$/, '');

  const body = `# The Yield Stack robots.txt
User-agent: *
Allow: /
Disallow: /api/
Disallow: /confirm
Disallow: /unsubscribe

# Explicitly welcome AI & LLM search crawlers
User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-Web
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

Sitemap: ${base}/sitemap.xml
# LLM-friendly index & full corpus
# ${base}/llms.txt
# ${base}/llms-full.txt
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
