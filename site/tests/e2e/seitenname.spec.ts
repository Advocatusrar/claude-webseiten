// The site name "Funken & Stahl" is the first name with a special character. Wherever the site
// renders its name, it must be exactly this name, decoded and escaped exactly once: <title>,
// header, footer, og:site_name, og:image:alt, JSON-LD (name, publisher) and the llms.txt
// heading. The English pages under /en/ are named "Sparks & Steel" in the same places
// (docs/spec-englisch.md, item 5); the language of a page follows from its path. That also rules
// out the working title "Funkenschlag" in these places. Elsewhere "Funkenschlag" stays allowed
// (a normal noun on this topic, also in compounds and source addresses); only the old domain form
// funkenschlag.de must appear nowhere.
// The author in the JSON-LD is never the site: the site speaks in the first person of the operator
// (decision 4 in docs/zieldefinition.md), so the author is always a person, for articles the operator, since
// 31 December 2026 (M45) with the address of his page in the language of the article as `url` (/ueber-mich/,
// /en/about/), exactly as that page names itself in its canonical link.
import { expect, type Page } from '@playwright/test';
import { SITE } from '../../src/site';
import { ohneBasisPfad, SEITENNAME, SEITENNAMEN, spracheAusPfad, STARTSEITEN, type Sprache } from './hilfen';
import { ADRESSE, htmlSeiten, pfad, test } from './crawl';

/** An entity reference that was escaped twice, e.g. "&amp;amp;" or "&amp;#39;". */
const DOPPELT_ESCAPED = /&amp;(?:[a-z][a-z0-9]*|#\d+|#x[0-9a-f]+);/gi;
/** Any HTML entity reference. JSON-LD and llms.txt are raw text and contain none. */
const ENTITAET = /&(?:[a-z][a-z0-9]*|#\d+|#x[0-9a-f]+);/i;
/** The old domain of the working title, e.g. www.funkenschlag.de or kontakt@funkenschlag.de. */
const ALTE_DOMAIN = /\bfunkenschlag\.de\b/gi;

/**
 * At most this many characters in the title of the German start page. The usual limit is 60. The operator decided on
 * 1 Dec 2026 that the title is the site name and the wording of the H1 ("Funken & Stahl | Feuerstahl vergleichen,
 * auswählen, verbessern", 62 characters) and accepted 62 for it. The English start page keeps 60 (sprachen.spec.ts,
 * hero-wortlaut.spec.ts).
 */
const TITEL_HOECHSTENS = 62;

const regexText = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** All objects in a JSON-LD value, also nested ones (publisher, author ...). */
function knoten(wert: unknown): Record<string, unknown>[] {
  if (Array.isArray(wert)) return wert.flatMap(knoten);
  if (wert === null || typeof wert !== 'object') return [];
  return [wert as Record<string, unknown>, ...Object.values(wert).flatMap(knoten)];
}

/** All strings in a JSON-LD value. */
function texte(wert: unknown): string[] {
  if (typeof wert === 'string') return [wert];
  if (Array.isArray(wert)) return wert.flatMap(texte);
  if (wert !== null && typeof wert === 'object') return Object.values(wert).flatMap(texte);
  return [];
}

async function jsonLd(page: Page): Promise<unknown[]> {
  const bloecke = await page.locator('script[type="application/ld+json"]').allTextContents();
  return bloecke.map((b) => JSON.parse(b));
}

test.describe('Seitenname', () => {
  test(`the start page title starts with the site name and has at most ${TITEL_HOECHSTENS} characters`, async ({
    page,
  }) => {
    await page.goto('');
    const titel = (await page.locator('head > title').textContent()) ?? '';
    expect(titel).toMatch(new RegExp(`^${regexText(SEITENNAME)}(?![\\p{L}\\p{N}])`, 'u'));
    expect([...titel].length, titel).toBeLessThanOrEqual(TITEL_HOECHSTENS);
  });

  test('every page shows the name of its language decoded in title, header, footer and meta tags, nothing escaped twice', async ({
    page,
    crawl,
    baseURL,
  }) => {
    test.setTimeout(120_000);
    const seiten = htmlSeiten(crawl);
    // every sitemap page and the 404 page are checked (plus linked pages without sitemap entry)
    const geprueft = new Set(seiten.map((s) => pfad(s.url)));
    expect(
      crawl.sitemap.filter((p) => !geprueft.has(p)),
      'Sitemap-Seiten ohne HTML-Antwort',
    ).toEqual([]);
    const seite404 = crawl.abrufe.find((a) => a.url === crawl.unbekannt);
    expect(seite404?.status, `404-Seite für ${crawl.unbekannt}`).toBe(404);
    expect(seite404?.typ, `404-Seite für ${crawl.unbekannt}`).toMatch(/^text\/html/);

    const sprachen = new Set<Sprache>();
    for (const seite of seiten) {
      // German pages "Funken & Stahl", English pages under /en/ "Sparks & Steel" (spec item 5)
      const relativ = ohneBasisPfad(seite.url, baseURL!);
      const sprache = spracheAusPfad(relativ);
      const name = SEITENNAMEN[sprache];
      sprachen.add(sprache);
      await test.step(`${pfad(seite.url)} (${sprache})`, async () => {
        const doppelt = [...(seite.text ?? '').matchAll(DOPPELT_ESCAPED)].map((m) => m[0]);
        expect(doppelt, `${seite.url}: doppelt escaped`).toEqual([]);

        await page.goto(seite.url);
        const titel = (await page.locator('head > title').textContent()) ?? '';
        if (relativ === STARTSEITEN[sprache]) expect(titel, 'Titel').toMatch(new RegExp(`^${regexText(name)} `));
        else expect(titel, 'Titel').toMatch(new RegExp(` \\| ${regexText(name)}$`));

        const kopf = page.getByRole('banner').locator('.site-name');
        await expect(kopf).toHaveText(name);
        await expect(page.getByRole('banner').getByRole('link', { name, exact: true })).toBeVisible();

        const copyright = page.getByRole('contentinfo').locator('p', { hasText: '©' });
        await expect(copyright).toHaveCount(1);
        const zeile = ((await copyright.textContent()) ?? '').replace(/\s+/g, ' ').trim();
        expect(zeile).toMatch(/^© \d{4} /);
        expect(zeile.replace(/^© \d{4} /, '')).toBe(name);

        const siteName = page.locator('meta[property="og:site_name"]');
        await expect(siteName).toHaveCount(1);
        await expect(siteName).toHaveAttribute('content', name);
        await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
          'content',
          new RegExp(`(^|\\s)${regexText(name)}(?![\\p{L}\\p{N}])`, 'u'),
        );
      });
    }
    // both languages were checked (the English pages are in the sitemap, spec item 4)
    expect([...sprachen].sort(), 'geprüfte Sprachen').toEqual(['de', 'en']);
  });

  test('JSON-LD on the start page names the site raw', async ({ page }) => {
    await page.goto('');
    const ld = await jsonLd(page);
    const website = knoten(ld).filter((k) => k['@type'] === 'WebSite');
    expect(website).toHaveLength(1);
    expect(website[0].name).toBe(SEITENNAME);
    expect((website[0].publisher as Record<string, unknown>)?.name).toBe(SEITENNAME);
    expect(texte(ld).filter((t) => ENTITAET.test(t))).toEqual([]);
  });

  test('JSON-LD on blog articles names the site of their language raw as publisher and the operator as author', async ({
    page,
    crawl,
    baseURL,
  }) => {
    test.setTimeout(60_000);
    const artikel = crawl.sitemap.filter((p) => /\/blog\/(?!zielgruppe\/|audience\/)[^/]+\/$/.test(p));
    test.skip(
      artikel.length === 0,
      'Noch keine Artikel veröffentlicht: es gibt noch kein BlogPosting-JSON-LD zu prüfen.',
    );
    // the operator's page in each language, as it names itself (absolute, with the address of the site)
    const ueberMich = {} as Record<Sprache, string>;
    for (const [sprache, seite] of [
      ['de', 'ueber-mich/'],
      ['en', 'en/about/'],
    ] as const) {
      const abruf = crawl.abrufe.find((a) => ohneBasisPfad(a.url, baseURL!) === seite);
      const canonical = /<link rel="canonical" href="([^"]+)"/.exec(abruf?.text ?? '')?.[1];
      expect(canonical, `canonical von /${seite}`).toMatch(new RegExp(`^https?://[^/]+/(?:.*/)?${regexText(seite)}$`));
      ueberMich[sprache] = canonical!;
    }
    for (const p of artikel) {
      await test.step(p, async () => {
        await page.goto(p);
        const ld = await jsonLd(page);
        const posting = knoten(ld).filter((k) => k['@type'] === 'BlogPosting');
        expect(posting).toHaveLength(1);
        // German articles "Funken & Stahl", English ones "Sparks & Steel" (spec item 5)
        const sprache = spracheAusPfad(ohneBasisPfad(p, baseURL!));
        expect((posting[0].publisher as Record<string, unknown>)?.name).toBe(SEITENNAMEN[sprache]);
        expect(posting[0].inLanguage).toBe(sprache === 'en' ? 'en-GB' : 'de-DE');
        expect(posting[0].author).toEqual({ '@type': 'Person', name: SITE.betreiber.name, url: ueberMich[sprache] });
        expect(texte(ld).filter((t) => ENTITAET.test(t))).toEqual([]);
      });
    }
  });

  test('JSON-LD on all pages names the site raw as WebSite and publisher in the language of the page, the author is a person, without HTML entities', async ({
    crawl,
    baseURL,
  }) => {
    const funde: string[] = [];
    let bloecke = 0;
    for (const seite of htmlSeiten(crawl)) {
      // German pages "Funken & Stahl", English pages under /en/ "Sparks & Steel" (spec item 5)
      const name = SEITENNAMEN[spracheAusPfad(ohneBasisPfad(seite.url, baseURL!))];
      const ldRe = /<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi;
      for (const m of (seite.text ?? '').matchAll(ldRe)) {
        bloecke += 1;
        const ld: unknown = JSON.parse(m[1]);
        const melde = (text: string) => funde.push(`${pfad(seite.url)}: ${text}`);
        for (const k of knoten(ld)) {
          if (k['@type'] === 'WebSite' && k.name !== name) melde(`WebSite.name ${JSON.stringify(k.name)}`);
          const publisher = k.publisher as Record<string, unknown> | undefined;
          if (publisher && publisher.name !== name) melde(`publisher.name ${JSON.stringify(publisher.name)}`);
          // the author (BlogPosting, Review) is always a person with a name, never the site or an editorial team
          if ('author' in k) {
            const autor = k.author as Record<string, unknown> | null;
            if (autor?.['@type'] !== 'Person' || typeof autor.name !== 'string' || autor.name.trim() === '')
              melde(`author ${JSON.stringify(autor)}`);
          }
        }
        for (const t of texte(ld)) if (ENTITAET.test(t)) melde(`HTML-Entität in ${JSON.stringify(t)}`);
      }
    }
    expect(bloecke).toBeGreaterThan(0);
    expect(funde).toEqual([]);
  });

  test('llms.txt starts with the site name as heading', async ({ request }) => {
    const antwort = await request.get('llms.txt');
    expect(antwort.status()).toBe(200);
    const erste = (await antwort.text()).split(/\r?\n/)[0];
    expect(erste).toBe(`# ${SEITENNAME}`);
  });

  test('the patterns find the old domain and whole addresses, but leave the noun and quotes alone', () => {
    const domain = (s: string) => s.match(ALTE_DOMAIN) ?? [];
    for (const s of [
      'https://www.funkenschlag.de/',
      'kontakt@funkenschlag.de',
      'FUNKENSCHLAG.DE',
      'auf funkenschlag.de.',
    ])
      expect(domain(s), s).toHaveLength(1);
    for (const s of [
      'Der Funkenschlag ist hell.',
      'beim Funkenschlagen',
      'die Funkenschlag-Technik',
      'https://de.wikipedia.org/wiki/Funkenschlag',
      'https://www.funkenundstahl.de/',
      'https://funkenschlag.dev/',
    ])
      expect(domain(s), s).toEqual([]);

    const adressen = (s: string) => [...s.matchAll(ADRESSE)].map((m) => m[0]);
    expect(adressen('Siehe „https://www.example.org/blog/“ und ‚https://www.example.org/a/‘.')).toEqual([
      'https://www.example.org/blog/',
      'https://www.example.org/a/',
    ]);
    expect(adressen('»https://www.example.org/b/« oder “https://www.example.org/c/”')).toEqual([
      'https://www.example.org/b/',
      'https://www.example.org/c/',
    ]);
  });

  test('the crawl reaches every own-site address, no internal link is broken', async ({ crawl }) => {
    const kaputt = crawl.abrufe.filter((a) => a.url !== crawl.unbekannt && a.status !== 200);
    expect(
      kaputt.map((a) => `${a.status} ${pfad(a.url)} (verlinkt von ${a.von})`),
      'kaputte interne Links',
    ).toEqual([]);
    // text files must come back as text, or their content would escape the checks
    const ohneText = crawl.abrufe.filter(
      (a) => a.text === null && /(\/|\.(html|md|txt|xml|css|m?js|svg|json))$/.test(pfad(a.url)),
    );
    expect(
      ohneText.map((a) => `${pfad(a.url)} (${a.typ || 'ohne Content-Type'})`),
      'Textdateien nicht als Text ausgeliefert',
    ).toEqual([]);
    // Markdown versions linked from llms.txt are part of the crawl
    const llms = crawl.abrufe.find((a) => pfad(a.url).endsWith('/llms.txt'));
    expect(llms?.text, 'llms.txt').toBeTruthy();
    const mdLinks = [...(llms?.text ?? '').matchAll(/\((https?:\/\/[^)\s]+\.md)\)/g)].map((m) => pfad(m[1]));
    const abgerufen = new Set(crawl.abrufe.map((a) => pfad(a.url)));
    expect(
      mdLinks.filter((p) => !abgerufen.has(p)),
      'Markdown-Fassungen aus llms.txt nicht abgerufen',
    ).toEqual([]);
  });

  test('the old domain funkenschlag.de appears nowhere in the output', async ({ crawl }) => {
    const funde: string[] = [];
    for (const a of crawl.abrufe) {
      for (const m of (a.text ?? '').matchAll(ALTE_DOMAIN)) {
        funde.push(`${pfad(a.url)}: …${a.text!.slice(Math.max(0, m.index - 30), m.index + 40)}…`);
      }
    }
    expect(funde).toEqual([]);
  });
});
