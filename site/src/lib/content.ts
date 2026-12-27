import catalog from '../data/editions.generated.json';

export interface EditionFigure {
  caption: string;
  png: string;
  drawio: string;
}

export interface EditionHeading {
  id: string;
  text: string;
}

export interface EditionBody {
  extractedTitle: string;
  rawMarkdown: string;
  html: string;
  emailHtml: string;
  headings: EditionHeading[];
  figures: EditionFigure[];
  wordCount: number;
  readingTimeMinutes: number;
  emDashCount: number;
}

export interface HeroMetric {
  label: string;
  value: string;
  accent: boolean;
}

export interface Edition {
  editionId: string;
  numericId: number;
  slug: string;
  status: string;
  title: string;
  pillar: string;
  publishDate: string | null;
  coverImage: string | null;
  heroMetrics: HeroMetric[];
  keyThesis: string;
  hook: string;
  notes: string;
  hasWebEdition: boolean;
  hasPlainEdition: boolean;
  technical: EditionBody | null;
  plain: EditionBody | null;
}

export interface PublicationCatalog {
  generatedAt: string;
  publication: {
    name: string;
    tagline: string;
    author: string;
    description: string;
    repoUrl: string;
    treasuryRepoUrl: string;
  };
  stats: {
    totalCatalogEditions: number;
    hostedWebEditions: number;
    plainEnglishEditions: number;
    pillarsCount: number;
  };
  pillars: string[];
  editions: Edition[];
}

export const data = catalog as PublicationCatalog;

export function getAllEditions(): Edition[] {
  return data.editions;
}

export function getWebEditions(): Edition[] {
  return data.editions.filter((e) => e.hasWebEdition);
}

export function getEditionBySlug(slug: string): Edition | undefined {
  return data.editions.find((e) => e.slug === slug);
}

export function getEditionById(editionId: string): Edition | undefined {
  const norm = editionId.trim().toUpperCase();
  return data.editions.find((e) => e.editionId.toUpperCase() === norm);
}

export function formatDate(isoDate: string | null): string {
  if (!isoDate) return 'Upcoming';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function getAdjacentWebEditions(slug: string): {
  newer: Edition | null;
  older: Edition | null;
} {
  const web = getWebEditions();
  const idx = web.findIndex((e) => e.slug === slug);
  if (idx === -1) return { newer: null, older: null };
  return {
    newer: idx > 0 ? web[idx - 1] : null,
    older: idx < web.length - 1 ? web[idx + 1] : null,
  };
}
