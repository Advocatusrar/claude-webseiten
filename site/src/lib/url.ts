// Helpers for internal links. Every internal link goes through url() so the
// base path (BASE_PATH, see adresse.mjs) and trailingSlash: 'always'
// are respected.

const RAW_BASE = import.meta.env.BASE_URL || '/';
export const BASE = RAW_BASE.endsWith('/') ? RAW_BASE : `${RAW_BASE}/`;

/** True if the last path segment looks like a file name (has an extension). */
function istDatei(pfad: string): boolean {
  const letzter = pfad.split('/').pop() ?? '';
  return /\.[a-z0-9]+$/i.test(letzter);
}

/**
 * Path without leading slashes and, for pages, with a trailing slash; files such as llms.txt and
 * the empty path (start page) stay as they are. No anchor handling: split it off first.
 */
export function pfadNormiert(pfad: string): string {
  const teil = pfad.replace(/^\/+/, '');
  return teil === '' || teil.endsWith('/') || istDatei(teil) ? teil : `${teil}/`;
}

/**
 * Internal path including the base path.
 * url('') -> '/'
 * url('blog') -> '/blog/'
 * url('rechner/#rechner-alter') -> '/rechner/#rechner-alter'
 * url('blog/artikel.md') -> '/blog/artikel.md'
 */
export function url(pfad = ''): string {
  const ankerPos = pfad.indexOf('#');
  const teil = ankerPos >= 0 ? pfad.slice(0, ankerPos) : pfad;
  const anker = ankerPos >= 0 ? pfad.slice(ankerPos) : '';
  return `${BASE}${pfadNormiert(teil)}${anker}`;
}

/** Absolute URL including domain, e.g. for canonical, JSON-LD and llms.txt. */
export function absoluteUrl(pfad = '', site: string | URL | undefined = import.meta.env.SITE): string {
  return new URL(url(pfad), site ?? 'http://localhost').href;
}

export const pfade = {
  start: '',
  vergleichstest: 'vergleichstest/',
  testmethode: 'testmethode/',
  rechner: 'rechner/',
  setFinder: 'set-finder/',
  blog: 'blog/',
  kontakt: 'kontakt/',
  ueberMich: 'ueber-mich/',
  nachFeuerkurs: 'nach-dem-feuerkurs/',
  unnuetzesWissen: 'unnuetzes-wissen/',
  impressum: 'impressum/',
  datenschutz: 'datenschutz/',
  artikel: (id: string) => `blog/${id}/`,
  artikelMarkdown: (id: string) => `blog/${id}.md`,
  /** Folder of the target group pages (not an article). */
  zielgruppen: 'blog/zielgruppe/',
  zielgruppe: (z: string) => `blog/zielgruppe/${z}/`,
  /** Product page of a set under the comparison: the id of its product text (src/content/produkttexte). */
  produkt: (id: string) => `vergleichstest/${id}/`,
} as const;

/**
 * Paths of the English pages (docs/spec-englisch.md, item 2). Only pages that are translated and
 * checked are listed here (spec item 10); `llms` ('en/llms.txt') follows in a later step.
 * blog: 'en/blog/', article: 'en/blog/<english-slug>/' (own content collection blog-en),
 * target group: 'en/blog/audience/<id-en>/' (ids in docs/glossar.md, ZIELGRUPPEN_EN in labels.ts).
 * Which German page belongs to which English one is decided in src/lib/sprache.ts (named pages) and
 * src/lib/artikelpaare.ts (articles and target groups, derived from the collections).
 */
export const pfadeEn = {
  start: 'en/',
  vergleichstest: 'en/comparison/',
  testmethode: 'en/test-method/',
  rechner: 'en/calculators/',
  setFinder: 'en/set-finder/',
  blog: 'en/blog/',
  kontakt: 'en/contact/',
  ueberMich: 'en/about/',
  nachFeuerkurs: 'en/after-the-fire-lighting-course/',
  unnuetzesWissen: 'en/useless-knowledge/',
  impressum: 'en/legal-notice/',
  datenschutz: 'en/privacy/',
  artikel: (id: string) => `en/blog/${id}/`,
  artikelMarkdown: (id: string) => `en/blog/${id}.md`,
  /** Folder of the target group pages (not an article). */
  zielgruppen: 'en/blog/audience/',
  /** Page of a target group by its English id (ZIELGRUPPEN_EN[...].id), e.g. 'beginners'. */
  zielgruppe: (idEn: string) => `en/blog/audience/${idEn}/`,
  /** Product page of a set under the comparison: the id of its English product text (src/content/produkttexte-en). */
  produkt: (id: string) => `en/comparison/${id}/`,
} as const;

/** Removes the base path from a pathname so pages can compare their location. */
export function ohneBasis(pathname: string): string {
  const p = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return p.startsWith(BASE) ? p.slice(BASE.length) : p.replace(/^\/+/, '');
}
