// robots.txt as the built site serves it (astro preview of dist/, or the Docker image with
// E2E_BASE_URL), after the operator decision of 2026-12-01 (docs/zieldefinition.md): the AI training
// crawlers are blocked completely, every other crawler may fetch everything, the sitemap line names
// the sitemap index of the configured site address. Checked by what crawlers make of the file
// (tests/e2e/robots-txt.ts); the details of the text are checked in tests/unit/robots-txt.test.ts.
import { expect, test } from '@playwright/test';
import { seitenAusSitemap } from './hilfen';
import {
  ALT,
  ERLAUBTE_CRAWLER,
  erlaubt,
  KI_TRAINING_CRAWLER,
  LESARTEN,
  parseRobots,
  PFADE,
  RFC9309,
  schreibweisen,
  WEITERE_CRAWLER,
  type Lesart,
} from './robots-txt';

const ALLE_ERLAUBTEN = [...ERLAUBTE_CRAWLER, ...WEITERE_CRAWLER];

/** Every decision that differs from the expected one, as readable lines. */
function abweichungen(text: string, pfade: readonly string[], lesarten: readonly Lesart[] = LESARTEN): string[] {
  const falsch: string[] = [];
  for (const lesart of lesarten)
    for (const pfad of pfade) {
      for (const token of KI_TRAINING_CRAWLER)
        for (const crawler of schreibweisen(token))
          if (erlaubt(text, crawler, pfad, lesart)) falsch.push(`${lesart.name}: ${crawler} darf ${pfad}`);
      for (const token of ALLE_ERLAUBTEN)
        for (const crawler of schreibweisen(token))
          if (!erlaubt(text, crawler, pfad, lesart)) falsch.push(`${lesart.name}: ${crawler} gesperrt auf ${pfad}`);
    }
  return falsch;
}

test('serves /robots.txt as plain text', async ({ request }) => {
  const antwort = await request.get('robots.txt');
  expect(antwort.status()).toBe(200);
  expect(antwort.headers()['content-type']).toMatch(/^text\/plain(;|$)/);
  expect((await antwort.text()).trim()).not.toBe('');
});

test('blocks the AI training crawlers and allows every other crawler on /, /blog/ and /en/', async ({ request }) => {
  for (const pfad of PFADE) expect((await request.get(pfad.slice(1))).status(), `${pfad} gibt es`).toBe(200);
  const text = await (await request.get('robots.txt')).text();
  expect(abweichungen(text, PFADE)).toEqual([]);
});

test('blocks every page of the sitemap for the training crawlers and allows it to all others', async ({ request }) => {
  const seiten = await seitenAusSitemap(request);
  expect(seiten.length).toBeGreaterThan(PFADE.length);
  const text = await (await request.get('robots.txt')).text();
  expect(abweichungen(text, seiten, [RFC9309])).toEqual([]);
});

test('separates the groups so that the older reading sees the same groups as RFC 9309', async ({ request }) => {
  const text = await (await request.get('robots.txt')).text();
  const ohneZeilen = (lesart: Lesart) =>
    parseRobots(text, lesart).gruppen.map((g) => ({
      agents: g.agents,
      regeln: g.regeln.map((r) => `${r.art}: ${r.muster}`),
    }));
  expect(ohneZeilen(ALT)).toEqual(ohneZeilen(RFC9309));
  expect(parseRobots(text).gruppen.length).toBe(KI_TRAINING_CRAWLER.length + 1);
});

test('names the sitemap index once, as an absolute address of the configured site', async ({ request }) => {
  const text = await (await request.get('robots.txt')).text();
  expect(text.match(/^\s*sitemap\s*:/gim) ?? []).toHaveLength(1);
  const [sitemap] = parseRobots(text).sitemaps;
  expect(URL.canParse(sitemap), sitemap).toBe(true);
  expect(new URL(sitemap).protocol).toMatch(/^https?:$/);

  // The sitemap index lists the sitemaps under the site address the build used (SITE_URL, BASE_PATH);
  // the index itself lies next to them.
  const index = await request.get(new URL(sitemap).pathname);
  expect(index.status(), sitemap).toBe(200);
  const xml = await index.text();
  expect(xml).toContain('<sitemapindex');
  const erste = xml.match(/<loc>([^<]+)<\/loc>/)?.[1];
  expect(erste, 'Sitemap im Index').toBeDefined();
  expect(sitemap).toBe(new URL('sitemap-index.xml', erste).href);
});
