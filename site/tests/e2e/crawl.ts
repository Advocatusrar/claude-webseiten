// Crawler shared by the browser tests: fetches everything the site delivers and links to itself
// (pages, Markdown versions, llms.txt, robots.txt, sitemaps, CSS, JS, SVG, images) once per worker.
import { test as base, type APIRequestContext } from '@playwright/test';
import { seitenAusSitemap } from './hilfen';

/** Absolute address in running text; ends at typographic quotes („so“, ‚so‘, »so«, see site/CLAUDE.md). */
export const ADRESSE = /https?:\/\/[^\s)<>"'\]„“”‚‘’»«›‹]+/g;
/** Path that does not exist: the server answers with the 404 page. */
export const UNBEKANNT = 'seitenname-gibt-es-nicht/';

export const pfad = (url: string) => new URL(url).pathname;

export interface Abruf {
  url: string;
  /** Where the address was found first (page, sitemap or start set), for error messages. */
  von: string;
  status: number;
  typ: string;
  /** Body of text responses (HTML, Markdown, XML, CSS, JS, SVG); null for binary files. */
  text: string | null;
}

export interface Crawl {
  abrufe: Abruf[];
  /** Page paths from the sitemap. */
  sitemap: string[];
  /** Addresses of the start page and of the deliberately unknown path (404 page). */
  start: string;
  unbekannt: string;
}

/**
 * Fetches everything the site delivers and links to itself: start page, all sitemap pages,
 * the 404 page, llms.txt, robots.txt, sitemaps and every own-site link found in them (pages
 * without sitemap entry, Markdown versions, CSS, JS, SVG, images). Absolute links to the
 * configured site address (from the sitemap) are mapped to the test server. Every address is
 * fetched once; the crawl ends when no new own-site address turns up.
 */
async function crawlen(request: APIRequestContext, baseURL: string): Promise<Crawl> {
  const basis = new URL(baseURL.replace(/\/?$/, '/'));
  const index = await (await request.get('sitemap-index.xml')).text();
  const eigeneAdresse = new URL(index.match(/<loc>([^<]+)<\/loc>/)?.[1] ?? basis.href).origin;

  const offen: string[] = [];
  const bekannt = new Map<string, string>();
  const merke = (ziel: string, von: string): string | undefined => {
    let u: URL;
    try {
      u = new URL(ziel.replace(/&amp;/g, '&'), von.startsWith('http') ? von : basis.href);
    } catch {
      return undefined;
    }
    if (u.origin === eigeneAdresse) u = new URL(u.pathname + u.search, basis.origin);
    if (u.origin !== basis.origin) return undefined;
    u.hash = '';
    if (!bekannt.has(u.href)) {
      bekannt.set(u.href, von);
      offen.push(u.href);
    }
    return u.href;
  };

  const start = merke('', 'Startmenge')!;
  const unbekannt = merke(UNBEKANNT, 'Startmenge')!;
  for (const datei of ['llms.txt', 'robots.txt', 'sitemap-index.xml']) merke(datei, 'Startmenge');
  const sitemap = await seitenAusSitemap(request);
  for (const p of sitemap) merke(p, 'Sitemap');

  const abrufe: Abruf[] = [];
  while (offen.length > 0) {
    const url = offen.shift()!;
    const antwort = await request.get(url);
    const typ = antwort.headers()['content-type'] ?? '';
    const istText = /^(text\/|application\/(json|xml|javascript|ld\+json)|image\/svg\+xml)/.test(typ);
    const text = istText ? await antwort.text() : null;
    abrufe.push({ url, von: bekannt.get(url)!, status: antwort.status(), typ, text });
    if (text === null) continue;
    // absolute addresses everywhere (llms.txt, sitemaps, og:image, JSON-LD), relative ones by file type
    for (const m of text.matchAll(ADRESSE)) merke(m[0].replace(/[.,;:!?]+$/, ''), url);
    if (typ.startsWith('text/html') || typ.includes('svg')) {
      for (const m of text.matchAll(/\s(?:href|src)\s*=\s*["']([^"']+)["']/gi)) merke(m[1], url);
    } else if (typ.includes('javascript')) {
      for (const m of text.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["']([^"']+)["']/g)) merke(m[1], url);
    } else if (typ.startsWith('text/css')) {
      for (const m of text.matchAll(/url\(\s*["']?([^"')]+)/g)) merke(m[1], url);
    } else {
      for (const m of text.matchAll(/\]\(\s*([^)\s]+)/g)) merke(m[1], url);
    }
  }
  return { abrufe, sitemap, start, unbekannt };
}

// The crawl runs once per worker and is shared by all tests in it; it has its own timeout.
export const test = base.extend<object, { crawl: Crawl }>({
  crawl: [
    async ({ playwright }, use, workerInfo) => {
      const baseURL = workerInfo.project.use.baseURL!;
      const request = await playwright.request.newContext({ baseURL });
      const crawl = await crawlen(request, baseURL).finally(() => request.dispose());
      await use(crawl);
    },
    { scope: 'worker', timeout: 60_000 },
  ],
});

/** Delivered HTML pages: every page answering 200 plus the 404 page (broken links are reported separately). */
export const htmlSeiten = (c: Crawl) =>
  c.abrufe.filter((a) => a.typ.startsWith('text/html') && (a.status === 200 || a.url === c.unbekannt));
