#!/usr/bin/env node
/**
 * Content compiler for The Yield Stack self-hosted newsletter.
 * Single source of truth:
 *   - ../yield_stack_editorial_crm.csv
 *   - ../articles/*.md
 *   - ../articles/diagrams/*
 *
 * Outputs:
 *   - site/public/diagrams/* (copied static assets for Cloudflare)
 *   - site/src/data/editions.generated.json (typed catalog + rendered HTML + email HTML)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'csv-parse/sync';
import { marked } from 'marked';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(SITE_DIR, '..');
const CRM_PATH = path.join(REPO_ROOT, 'yield_stack_editorial_crm.csv');
const DIAGRAMS_SRC = path.join(REPO_ROOT, 'articles', 'diagrams');
const DIAGRAMS_DEST = path.join(SITE_DIR, 'public', 'diagrams');
const DATA_OUT = path.join(SITE_DIR, 'src', 'data', 'editions.generated.json');

function slugify(input, maxLen = 72) {
  const clean = String(input || '')
    .toLowerCase()
    .replace(/['’"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen);
  const lastDash = sliced.lastIndexOf('-');
  return lastDash > 24 ? sliced.slice(0, lastDash) : sliced.replace(/-+$/, '');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function copyDiagrams() {
  fs.mkdirSync(DIAGRAMS_DEST, { recursive: true });
  const copied = new Set();
  if (!fs.existsSync(DIAGRAMS_SRC)) return copied;
  for (const entry of fs.readdirSync(DIAGRAMS_SRC)) {
    const src = path.join(DIAGRAMS_SRC, entry);
    const dst = path.join(DIAGRAMS_DEST, entry);
    if (fs.statSync(src).isFile()) {
      fs.copyFileSync(src, dst);
      copied.add(entry);
    }
  }
  return copied;
}

function parseHeroMetrics(raw) {
  if (!raw || !String(raw).trim()) return [];
  return String(raw)
    .split('|')
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => {
      const eq = item.indexOf('=');
      if (eq === -1) return null;
      const label = item.slice(0, eq).trim();
      let value = item.slice(eq + 1).trim();
      const accent = value.endsWith('*');
      if (accent) value = value.slice(0, -1).trim();
      return label && value ? { label, value, accent } : null;
    })
    .filter(Boolean);
}

function extractCoverFilename(coverStatus) {
  const m = String(coverStatus || '').match(/\(([^)]+\.(?:jpg|jpeg|png|webp))\)/i);
  return m ? m[1] : null;
}

/**
 * Strip the LinkedIn Distribution Pack (AGENTS.md invariant),
 * strip leading title/subtitle header (rendered by Astro layout),
 * rewrite internal article links, and replace Mermaid blocks with
 * crisp 2x rendered PNG figures when available.
 */
function transformMarkdown(rawMd, { slugByFilename, availableDiagrams, siteBaseUrl = '' }) {
  let md = rawMd.replace(/\r\n/g, '\n');

  // 1. Exclude ## LinkedIn Distribution Pack from article body
  const distIdx = md.search(/^##\s+LinkedIn Distribution Pack\b/im);
  if (distIdx !== -1) {
    md = md.slice(0, distIdx).trimEnd();
    // Clean trailing horizontal rule before removed section
    md = md.replace(/\n+---\s*$/, '').trimEnd();
  }

  // 2. Extract H1 title if present, then remove top title + subtitle + opening hr
  let extractedTitle = '';
  const h1Match = md.match(/^#\s+(.+)\n+/);
  if (h1Match) {
    extractedTitle = h1Match[1].trim();
    md = md.slice(h1Match[0].length);
  }
  // Remove recurring italic subtitle line
  md = md.replace(/^\*Positioning Strategically[^\n]*\*\n+/, '');
  // Remove opening horizontal rule
  md = md.replace(/^---\n+/, '');

  // 3. Rewrite relative links to sibling articles
  md = md.replace(/\]\(\.\/([^)\s]+\.md)\)/g, (full, relFile) => {
    const targetSlug = slugByFilename.get(relFile);
    return targetSlug ? `](/editions/${targetSlug})` : full;
  });

  // Clean plain Markdown copy for /llms-full.txt (before HTML figure substitution)
  const rawMarkdown = md.trim();

  // 4. Replace Mermaid fenced blocks + figure caption line with responsive figure HTML
  const figures = [];
  const mermaidFigureRegex =
    /```mermaid\n([\s\S]*?)```\n+\*(Figure\s+\d+:[^*\n]+?)(?:\s*\|\s*editable draw\.io file:\s*\[[^\]]+\]\((?:\.\/)?diagrams\/([^)]+\.drawio)\))?\*/g;

  md = md.replace(mermaidFigureRegex, (_match, mermaidBody, captionText, drawioFilename) => {
    const cleanCaption = captionText.trim();
    const pngName = drawioFilename ? drawioFilename.replace(/\.drawio$/i, '.png') : null;
    const hasPng = Boolean(pngName && availableDiagrams.has(pngName));

    if (hasPng) {
      const imgUrl = `${siteBaseUrl}/diagrams/${pngName}`;
      const drawioUrl = `${siteBaseUrl}/diagrams/${drawioFilename}`;
      figures.push({
        caption: cleanCaption,
        png: `/diagrams/${pngName}`,
        drawio: `/diagrams/${drawioFilename}`,
      });
      return [
        `<figure class="ys-figure">`,
        `  <button type="button" class="ys-figure-trigger" data-zoom-src="${imgUrl}" data-zoom-caption="${escapeHtml(cleanCaption)}" aria-label="Zoom ${escapeHtml(cleanCaption)}">`,
        `    <img src="${imgUrl}" alt="${escapeHtml(cleanCaption)}" loading="lazy" decoding="async" />`,
        `    <span class="ys-figure-zoom-hint">Click to expand</span>`,
        `  </button>`,
        `  <figcaption>`,
        `    <span>${escapeHtml(cleanCaption)}</span>`,
        `    <a class="ys-drawio-link" href="${drawioUrl}" download>Download .drawio</a>`,
        `  </figcaption>`,
        `</figure>`,
      ].join('\n');
    }

    // Fallback when no PNG exists yet: clean diagram source callout
    return [
      `<figure class="ys-figure ys-figure-mermaid">`,
      `  <pre class="mermaid">${escapeHtml(mermaidBody.trim())}</pre>`,
      `  <figcaption><span>${escapeHtml(cleanCaption)}</span></figcaption>`,
      `</figure>`,
    ].join('\n');
  });

  // Also handle plain-english layman editions that have mermaid blocks without a .drawio link
  const plainMermaidRegex = /```mermaid\n([\s\S]*?)```\n+\*(Figure\s+\d+:[^*\n]+)\*/g;
  md = md.replace(plainMermaidRegex, (_match, mermaidBody, captionText) => {
    return [
      `<figure class="ys-figure ys-figure-mermaid">`,
      `  <pre class="mermaid">${escapeHtml(mermaidBody.trim())}</pre>`,
      `  <figcaption><span>${escapeHtml(captionText.trim())}</span></figcaption>`,
      `</figure>`,
    ].join('\n');
  });

  // 5. Extract H2 headings for Table of Contents and add deterministic IDs
  const headings = [];
  const renderer = new marked.Renderer();
  renderer.heading = function ({ tokens, depth }) {
    const text = this.parser.parseInline(tokens);
    const plainText = text.replace(/<[^>]+>/g, '').trim();
    const id = slugify(plainText);
    if (depth === 2) {
      headings.push({ id, text: plainText });
    }
    return `<h${depth} id="${id}">${text}</h${depth}>\n`;
  };
  renderer.table = function (token) {
    const html = marked.Renderer.prototype.table.call(this, token);
    return `<div class="ys-table-wrap">${html}</div>\n`;
  };
  renderer.link = function (token) {
    const html = marked.Renderer.prototype.link.call(this, token);
    if (/^https?:\/\//i.test(token.href || '')) {
      return html.replace('<a ', '<a target="_blank" rel="noopener noreferrer" ');
    }
    return html;
  };

  marked.setOptions({
    gfm: true,
    breaks: false,
  });

  const html = marked.parse(md, { renderer });

  // Email-safe Markdown -> HTML (no interactive buttons, clean absolute-ready image tags)
  const emailMd = md
    .replace(
      /<figure class="ys-figure">[\s\S]*?<img src="([^"]+)" alt="([^"]+)"[\s\S]*?<figcaption>\s*<span>([^<]+)<\/span>[\s\S]*?<\/figure>/g,
      (_m, src, alt, cap) =>
        `<p style="margin:24px 0 8px 0;"><img src="{{SITE_URL}}${src}" alt="${alt}" style="width:100%;height:auto;border-radius:8px;border:1px solid #d4d8e0;display:block;" /></p><p style="margin:0 0 24px 0;font-size:13px;color:#64748b;font-style:italic;">${cap}</p>`,
    )
    .replace(/<figure class="ys-figure ys-figure-mermaid">[\s\S]*?<\/figure>/g, '');

  const emailHtml = marked.parse(emailMd, { gfm: true, breaks: false });

  // Word count & reading time
  const plainWords = md
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*`|>[\]()]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const readingTimeMinutes = Math.max(2, Math.round(plainWords / 220));

  // Em-dash audit (AGENTS.md invariant)
  const emDashCount = (md.match(/—/g) || []).length;

  return {
    extractedTitle,
    rawMarkdown,
    html,
    emailHtml,
    headings,
    figures,
    wordCount: plainWords,
    readingTimeMinutes,
    emDashCount,
  };
}

function main() {
  const availableDiagrams = copyDiagrams();
  const csvRaw = fs.readFileSync(CRM_PATH, 'utf8');
  const rows = parse(csvRaw, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  // First pass: map article filenames -> slugs for cross-edition link rewriting
  const slugByFilename = new Map();
  for (const row of rows) {
    if (row.local_article_path && row.local_article_path.startsWith('articles/')) {
      const filename = path.basename(row.local_article_path);
      const slug = slugify(`${row.edition_id}-${row.title}`).slice(0, 72);
      slugByFilename.set(filename, slug);
    }
  }

  const editions = [];
  let webCount = 0;
  let totalEmDashes = 0;

  for (const row of rows) {
    const editionId = row.edition_id;
    const slug = slugify(`${editionId}-${row.title}`).slice(0, 72);
    const localRel = row.local_article_path || '';
    const sourceRel = row.source_file || '';
    const coverFile = extractCoverFilename(row.cover_image_status);
    const coverImage = coverFile && availableDiagrams.has(coverFile) ? `/diagrams/${coverFile}` : null;
    const heroMetrics = parseHeroMetrics(row.hero_metrics);

    const fullArticlePath = localRel ? path.join(REPO_ROOT, localRel) : null;
    const hasLocalArticle = Boolean(fullArticlePath && fs.existsSync(fullArticlePath));

    let technical = null;
    let plain = null;

    if (hasLocalArticle) {
      const raw = fs.readFileSync(fullArticlePath, 'utf8');
      technical = transformMarkdown(raw, { slugByFilename, availableDiagrams });
      webCount += 1;
      totalEmDashes += technical.emDashCount;

      // Check for companion Plain-English / Layman edition in articles/
      if (sourceRel && sourceRel.startsWith('articles/') && sourceRel.includes('layman')) {
        const plainPath = path.join(REPO_ROOT, sourceRel);
        if (fs.existsSync(plainPath)) {
          const rawPlain = fs.readFileSync(plainPath, 'utf8');
          plain = transformMarkdown(rawPlain, { slugByFilename, availableDiagrams });
          totalEmDashes += plain.emDashCount;
        }
      }
    }

    const numericId = Number(String(editionId).replace(/\D+/g, '')) || 0;
    const publishDate = /^\d{4}-\d{2}-\d{2}$/.test(row.target_publish_date || '')
      ? row.target_publish_date
      : null;

    editions.push({
      editionId,
      numericId,
      slug,
      status: row.status,
      title: row.title,
      pillar: row.pillar,
      publishDate,
      coverImage,
      heroMetrics,
      keyThesis: row.key_thesis,
      hook: row.cta_or_hook,
      notes: row.notes,
      hasWebEdition: hasLocalArticle,
      hasPlainEdition: Boolean(plain),
      technical,
      plain,
    });
  }

  // Sort newest first by numericId
  editions.sort((a, b) => b.numericId - a.numericId);

  const pillars = Array.from(new Set(editions.map((e) => e.pillar).filter(Boolean))).sort();

  const payload = {
    generatedAt: new Date().toISOString(),
    publication: {
      name: 'The Yield Stack',
      tagline: 'Positioning Strategically for Macro Trends Affecting Fintech Products',
      author: 'Joshua Olatunji',
      description:
        'Institutional-grade macro-fintech research dissecting capital plumbing, central bank liquidity mechanics, sovereign settlement rails, project finance, and programmable treasury infrastructure across Africa and emerging South-South corridors.',
      repoUrl: 'https://github.com/OkayJosh/yield-stack',
      treasuryRepoUrl: 'https://github.com/OkayJosh/corporate-treasury',
    },
    stats: {
      totalCatalogEditions: editions.length,
      hostedWebEditions: webCount,
      plainEnglishEditions: editions.filter((e) => e.hasPlainEdition).length,
      pillarsCount: pillars.length,
    },
    pillars,
    editions,
  };

  fs.mkdirSync(path.dirname(DATA_OUT), { recursive: true });
  fs.writeFileSync(DATA_OUT, JSON.stringify(payload, null, 2), 'utf8');

  console.log(
    `[sync-content] Synced ${editions.length} CRM editions (${webCount} full web editions, ${availableDiagrams.size} diagram assets).`,
  );
  if (totalEmDashes > 0) {
    console.warn(`[sync-content] WARNING: Found ${totalEmDashes} em dash(es) in hosted web editions!`);
  } else {
    console.log('[sync-content] Editorial check passed: 0 em dashes in hosted web editions.');
  }
}

main();
