import type { APIRequestContext } from '@playwright/test';

/**
 * Site name decided by the operators (domain funkenundstahl.de), the expected value for unit
 * and browser tests. Written out here on purpose and not read from src/site.ts: a wrongly
 * escaped value there (e.g. 'Funken &amp; Stahl') must fail the tests, not become the expectation.
 */
export const SEITENNAME = 'Funken & Stahl';

/** Name of the site on the English pages (docs/spec-englisch.md, item 5), written out for the same reason. */
export const SEITENNAME_EN = 'Sparks & Steel';

export type Sprache = 'de' | 'en';

/** The site name a page must show, by the language of the page. */
export const SEITENNAMEN: Record<Sprache, string> = { de: SEITENNAME, en: SEITENNAME_EN };

/** Start page of each language, path without base (address table, docs/spec-englisch.md item 2). */
export const STARTSEITEN: Record<Sprache, string> = { de: '', en: 'en/' };

/**
 * Language of a page from its path without base, by the rule of the specification: English lives
 * under /en/, German everywhere else (docs/spec-englisch.md, "Ziel" and item 2). Written out here
 * instead of using spracheVon() from src/lib/sprache.ts, so a wrong spracheVon() fails the tests
 * instead of becoming their expectation; tests/unit/sprache.test.ts compares the two.
 */
export function spracheAusPfad(pfadOhneBasis: string): Sprache {
  return /^\/*en(?:\/|$)/.test(pfadOhneBasis) ? 'en' : 'de';
}

/**
 * Path of an address relative to the base URL of the test run: without base path and leading slash,
 * as the site's own helpers expect it ('' for the start page, 'en/privacy/' ...). Anchors and query
 * strings are dropped.
 */
export function ohneBasisPfad(adresse: string, baseURL: string): string {
  const basis = new URL(baseURL.replace(/\/?$/, '/')).pathname;
  const p = decodeURIComponent(new URL(adresse, baseURL.replace(/\/?$/, '/')).pathname);
  return p.startsWith(basis) ? p.slice(basis.length) : p.replace(/^\/+/, '');
}

/**
 * All page paths from the sitemap, relative to the base URL of the test run.
 * The sitemap contains absolute URLs with the configured SITE_URL; only the path counts.
 */
export async function seitenAusSitemap(request: APIRequestContext): Promise<string[]> {
  const index = await (await request.get('sitemap-index.xml')).text();
  const pfade: string[] = [];
  for (const [, sitemapUrl] of index.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const sitemap = await (await request.get(new URL(sitemapUrl).pathname)).text();
    for (const [, seite] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) pfade.push(new URL(seite).pathname);
  }
  return pfade;
}
