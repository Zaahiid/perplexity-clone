import type { DisplaySource, SourceDocument } from './types';

/** Domains whose type/grouping we can name with confidence. */
const KNOWN: Record<string, { type: string; group: string }> = {
  'nature.com': { type: 'Peer-reviewed', group: 'Primary sources' },
  'cell.com': { type: 'Peer-reviewed', group: 'Primary sources' },
  'science.org': { type: 'Peer-reviewed', group: 'Primary sources' },
  'arxiv.org': { type: 'Preprint', group: 'Primary sources' },
  'pubmed.ncbi.nlm.nih.gov': { type: 'Peer-reviewed', group: 'Primary sources' },
  'reuters.com': { type: 'News', group: 'News' },
  'apnews.com': { type: 'News', group: 'News' },
  'bbc.co.uk': { type: 'News', group: 'News' },
  'asia.nikkei.com': { type: 'News', group: 'News' },
  'wikipedia.org': { type: 'Encyclopedia', group: 'Reference' },
  'youtube.com': { type: 'Video', group: 'Media' },
  'reddit.com': { type: 'Discussion', group: 'Discussion' },
};

const SUFFIX_RULES: Array<[RegExp, { type: string; group: string }]> = [
  [/\.gov$/, { type: 'Government', group: 'Reference' }],
  [/\.edu$/, { type: 'Academic', group: 'Research' }],
  [/\.org$/, { type: 'Organisation', group: 'Reference' }],
];

export const SOURCE_GROUP_ORDER = [
  'Primary sources',
  'Research',
  'News',
  'Discussion',
  'Media',
  'Reference',
  'Web',
];

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'unknown';
  }
}

function classify(domain: string) {
  if (KNOWN[domain]) return KNOWN[domain];
  for (const [pattern, value] of SUFFIX_RULES) {
    if (pattern.test(domain)) return value;
  }
  return { type: 'Web page', group: 'Web' };
}

/** Trim a document's text down to a panel-sized excerpt on a word boundary. */
function excerpt(text: string, max = 210): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

/**
 * Decorate the raw `sources` payload for display. The index is the citation
 * number the backend's prompt uses — [1] refers to the first document — so
 * ordering here must stay as received.
 */
export function decorateSources(docs: SourceDocument[]): DisplaySource[] {
  return docs.map((doc, i) => {
    const url = typeof doc.metadata?.url === 'string' ? doc.metadata.url : '';
    const domain = hostOf(url);
    const { type, group } = classify(domain);

    return {
      id: `s${i + 1}`,
      mark: String(i + 1),
      domain,
      url,
      type,
      group,
      title: doc.metadata?.title || domain || 'Untitled source',
      excerpt: excerpt(doc.pageContent ?? ''),
    };
  });
}

/** Group decorated sources for the panel, dropping empty groups. */
export function groupSources(sources: DisplaySource[]) {
  return SOURCE_GROUP_ORDER.map((label) => ({
    label,
    items: sources.filter((s) => s.group === label),
  })).filter((g) => g.items.length > 0);
}

/** Distinct domain count, for the "10 sources · 4 domains" meta line. */
export function domainCount(sources: DisplaySource[]): number {
  return new Set(sources.map((s) => s.domain)).size;
}
