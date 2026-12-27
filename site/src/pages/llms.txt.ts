import type { APIContext } from 'astro';
import { data, getAllEditions, getWebEditions } from '../lib/content';

export const prerender = true;

export function GET(context: APIContext) {
  const base = (context.site?.toString() || 'https://yieldstack.etentlabs.com').replace(/\/$/, '');
  const webEditions = getWebEditions();
  const allEditions = getAllEditions();

  const lines: string[] = [
    `# ${data.publication.name}`,
    '',
    `> ${data.publication.tagline}. ${data.publication.description}`,
    '',
    '## Core Thesis Pillars',
    '- **Sovereign Rails & Cross-Border Settlement:** PAPSS, BRICS New Development Bank local-currency financing, eCCIs, and dual-regime compliance gateways.',
    '- **Merchant Banking vs. Investment Banking vs. Fintech Orchestration:** Wholesale 16% CRR merchant bank custody vs. 45% CRR commercial banks and B2B commercial sponsor nodes.',
    '- **Downstream Trade Finance & Capital Velocity:** Self-liquidating working-capital instruments (BGs, DFFs, LPO/IDF, SBLCs, Back-to-Back LCs) and annualized ROE mechanics.',
    '- **Programmable Verification & Treasury Control:** Mathematical invariants, hardware delivery oracles, ring-fenced FBO virtual NUBANs, and atomic repayment waterfalls.',
    '- **Agentic Payments:** Deterministic machine-to-machine settlement protocols (`x402`, Web Bot Auth, ACP, UCP).',
    '',
    '## Full Web Editions',
    ...webEditions.map((e) => {
      const url = `${base}/editions/${e.slug}`;
      const plainNote = e.hasPlainEdition ? ` (Plain-English companion: ${url}?mode=plain)` : '';
      const dateStr = e.publishDate ? ` [${e.publishDate}]` : '';
      return `- [${e.editionId}: ${e.title}](${url})${dateStr}: ${e.keyThesis}${plainNote}`;
    }),
    '',
    '## Complete Editorial Ledger (Summary Index)',
    ...allEditions
      .filter((e) => !e.hasWebEdition)
      .map((e) => `- **${e.editionId} (${e.pillar}, ${e.status}):** ${e.title}. ${e.keyThesis}`),
    '',
    '## Pages & Machine-Readable Feeds',
    `- [Front Page](${base}/)`,
    `- [Complete Editorial Ledger](${base}/archive)`,
    `- [Editorial Mandate & Thesis](${base}/thesis)`,
    `- [Full-Text Markdown Corpus for LLMs](${base}/llms-full.txt)`,
    `- [RSS Feed](${base}/rss.xml)`,
    `- [Sitemap](${base}/sitemap.xml)`,
    '',
    '## Author & Links',
    `- Author: ${data.publication.author}`,
    `- Hub: https://etentlabs.com/`,
    `- X: https://x.com/OkayJoshDev`,
    `- GitHub: ${data.publication.repoUrl}`,
    `- Reference Treasury Engine: ${data.publication.treasuryRepoUrl}`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
