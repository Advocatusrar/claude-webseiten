// Operator decision 4 (docs/zieldefinition.md): the whole site speaks in the first person of the
// operator. No delivered page says "wir", "uns", "unser…" or "Redaktion": not the HTML pages (text,
// text attributes, JSON-LD), not the Markdown versions of the articles, not llms.txt. Technical
// attributes stay out of the check, so the anchor #so-testen-wir may remain. The author of every
// article is the operator: on the page, in the Markdown version and in the JSON-LD as a person with
// the name from SITE.betreiber.name; the publisher stays the site, in the language of the article
// ("Sparks & Steel" for English articles, as the English start page names it). Since 31 December 2026 (M44) the name
// in the author line of every article links the operator's page in the language of the article (/ueber-mich/,
// /en/about/), checked for every published article, German and English, and the person in the JSON-LD names that page
// as `url` (M45), exactly as the page names itself in its canonical link. The English pages under /en/
// follow the same rule in English (docs/spec-englisch.md, item 9): no "we", "us", "our…" or
// "editorial team" (patterns in ich-form.ts; "US" in capitals, the country, stays allowed).
//
// Quotes and titles of foreign sources stay unchanged (site/CLAUDE.md) and could legitimately
// contain these words. On 30 November 2026 no source title and no quote in src/content contains
// one, so nothing is excluded. If one ever does, exclude exactly that source list entry or quote,
// with the reason, not the whole page. Product names stay as they are written too: the English
// rule leaves exactly the names and titles in NAMEN_EN (ich-form.ts) alone, since 6 December 2026
// "Ours Furtif XL" in buying-a-striker, since 28 December 2026 the German product title
// "Ours Furtif, Feuerstahl-XL-Set mit Juteleine" of an example on useless-knowledge.
//
// Runs against the delivered site (astro preview, in CI the Docker image), because "npm test" runs
// the unit tests before the build and dist/ may still hold an older build at that point.
import { expect, type Page } from '@playwright/test';
import { istPlatzhalter, SITE } from '../../src/site';
import { ohneBasisPfad, SEITENNAMEN, spracheAusPfad, STARTSEITEN, type Sprache } from './hilfen';
import { htmlSeiten, pfad, test, type Abruf } from './crawl';
import { fundstellen, fundstellenEn, htmlTextstellen, markdownText } from './ich-form';
import { veroeffentlichte } from './artikelquellen';

/** Path of an article page; target group pages are not articles. */
const ARTIKEL = /\/blog\/(?!zielgruppe\/)[^/]+\/$/;
const LD = /<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi;
const AUTOR: string = SITE.betreiber.name;
/** The label of the author in the meta line of the page and in the Markdown version, per language. */
const AUTOR_LABEL: Record<Sprache, string> = { de: 'Autor', en: 'Author' };
/** The page the operator's name links in the author line, path without base (written out, not from src/lib). */
const AUTOR_SEITE: Record<Sprache, string> = { de: 'ueber-mich/', en: 'en/about/' };

type Knoten = Record<string, unknown>;

/** All objects in a JSON-LD value, also nested ones (publisher, author ...). */
function knoten(wert: unknown): Knoten[] {
  if (Array.isArray(wert)) return wert.flatMap(knoten);
  if (wert === null || typeof wert !== 'object') return [];
  return [wert as Knoten, ...Object.values(wert).flatMap(knoten)];
}

const jsonLd = (a: Abruf | undefined): Knoten[] =>
  [...(a?.text ?? '').matchAll(LD)].flatMap((m) => knoten(JSON.parse(m[1])));

const sichtbar = async (page: Page, selector: string) =>
  ((await page.locator(selector).textContent()) ?? '').replace(/\s+/g, ' ').trim();

test.describe('Ich-Form', () => {
  test('the expected author is a real name', () => {
    expect(AUTOR.trim()).not.toBe('');
    expect(istPlatzhalter(AUTOR)).toBe(false);
    expect(fundstellen(AUTOR)).toEqual([]);
  });

  test('no page, Markdown version or llms.txt says wir, uns, unser… or Redaktion, no English one we, us, our… or editorial team', async ({
    crawl,
    baseURL,
  }) => {
    const html = htmlSeiten(crawl);
    const markdown = crawl.abrufe.filter((a) => a.status === 200 && a.typ.startsWith('text/markdown'));
    const llms = crawl.abrufe.filter((a) => pfad(a.url).endsWith('/llms.txt'));

    // every page is checked: all sitemap pages, the 404 page, every article's Markdown version, llms.txt
    const htmlPfade = new Set(html.map((a) => pfad(a.url)));
    expect(
      crawl.sitemap.filter((p) => !htmlPfade.has(p)),
      'Sitemap-Seiten ohne HTML-Antwort',
    ).toEqual([]);
    expect(htmlPfade.has(pfad(crawl.unbekannt)), '404-Seite').toBe(true);
    const mdPfade = new Set(markdown.map((a) => pfad(a.url)));
    expect(
      crawl.sitemap
        .filter((p) => ARTIKEL.test(p))
        .map((p) => p.replace(/\/$/, '.md'))
        .filter((p) => !mdPfade.has(p)),
      'Artikel ohne geprüfte Markdown-Fassung',
    ).toEqual([]);
    expect(llms.map((a) => a.status)).toEqual([200]);

    const funde: string[] = [];
    // English pages and files (under /en/) are checked against the English rule as well (spec item 9)
    const englisch = (a: Abruf) => spracheAusPfad(ohneBasisPfad(a.url, baseURL!)) === 'en';
    let englischGeprueft = 0;
    for (const seite of html) {
      const stellen = htmlTextstellen(seite.text ?? '');
      // the extraction reaches the text: the header names the site in the language of the page, decoded once
      const name = SEITENNAMEN[englisch(seite) ? 'en' : 'de'];
      expect(stellen[0].text, `${pfad(seite.url)}: Text ohne Seitenname`).toContain(name);
      if (englisch(seite)) englischGeprueft += 1;
      for (const { wo, text } of stellen) {
        for (const f of fundstellen(text)) funde.push(`${pfad(seite.url)} (${wo}): ${f}`);
        if (englisch(seite)) for (const f of fundstellenEn(text)) funde.push(`${pfad(seite.url)} (${wo}): ${f}`);
      }
    }
    expect(englischGeprueft, 'englische Seiten geprüft').toBeGreaterThan(0);
    for (const datei of [...markdown, ...llms]) {
      const text = markdownText(datei.text ?? '');
      // the file has text: articles and llms.txt start with a "# " heading
      expect(text, `${pfad(datei.url)}: keine Überschrift am Anfang`).toMatch(/^# \S/);
      for (const f of fundstellen(text)) funde.push(`${pfad(datei.url)}: ${f}`);
      if (englisch(datei)) for (const f of fundstellenEn(text)) funde.push(`${pfad(datei.url)}: ${f}`);
    }
    expect(funde).toEqual([]);
  });

  test('every article names the operator as author, in the JSON-LD as a person; the site of its language is the publisher', async ({
    page,
    crawl,
    baseURL,
  }) => {
    const artikel = crawl.sitemap.filter((p) => ARTIKEL.test(p));
    test.skip(
      artikel.length === 0,
      'Noch keine Artikel veröffentlicht: es gibt noch kein BlogPosting-JSON-LD zu prüfen.',
    );

    // the site as the start page of each language describes it: WebSite with its publisher
    const website = {} as Record<Sprache, Knoten>;
    for (const sprache of ['de', 'en'] as const) {
      const abruf = crawl.abrufe.find((a) => ohneBasisPfad(a.url, baseURL!) === STARTSEITEN[sprache]);
      const start = jsonLd(abruf).filter((k) => k['@type'] === 'WebSite');
      expect(start, sprache).toHaveLength(1);
      website[sprache] = start[0].publisher as Knoten;
      expect(website[sprache], sprache).toEqual(
        expect.objectContaining({ '@type': 'Organization', name: SEITENNAMEN[sprache], url: start[0].url }),
      );
    }

    // the operator's page in each language, as it names itself (absolute, with the address of the site)
    const autorAdresse = {} as Record<Sprache, string>;
    for (const sprache of ['de', 'en'] as const) {
      const abruf = crawl.abrufe.find((a) => ohneBasisPfad(a.url, baseURL!) === AUTOR_SEITE[sprache]);
      const canonical = /<link rel="canonical" href="([^"]+)"/.exec(abruf?.text ?? '')?.[1];
      expect(canonical, `canonical von /${AUTOR_SEITE[sprache]}`).toMatch(/^https?:\/\/[^/]+\//);
      expect(canonical!.endsWith(`/${AUTOR_SEITE[sprache]}`), canonical).toBe(true);
      autorAdresse[sprache] = canonical!;
    }

    for (const p of artikel) {
      await test.step(p, async () => {
        const sprache = spracheAusPfad(ohneBasisPfad(p, baseURL!));
        const label = AUTOR_LABEL[sprache];
        const abruf = crawl.abrufe.find((a) => pfad(a.url) === p);
        const posting = jsonLd(abruf).filter((k) => k['@type'] === 'BlogPosting');
        expect(posting).toHaveLength(1);
        expect(posting[0].author).toEqual({ '@type': 'Person', name: AUTOR, url: autorAdresse[sprache] });
        expect(posting[0].publisher).toEqual(website[sprache]);

        const md = crawl.abrufe.find((a) => pfad(a.url) === p.replace(/\/$/, '.md'));
        expect(md?.text ?? '').toMatch(
          new RegExp(`^${label}: ${AUTOR.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} *$`, 'm'),
        );

        await page.goto(p);
        const meta = await sichtbar(page, 'main article header .meta');
        expect(meta.match(new RegExp(`(?:^|· )${label}: (.+?)(?= · |$)`))?.[1], meta).toBe(AUTOR);
        // the name is the one link to the operator's page in the line, in the language of the article
        const links = await page
          .locator('main article header .meta a')
          .evaluateAll((alle) => alle.map((a) => [(a as HTMLAnchorElement).href, (a.textContent ?? '').trim()]));
        expect(
          links.map(([href, text]) => [ohneBasisPfad(href, baseURL!), text]),
          'Link des Autornamens',
        ).toEqual([[AUTOR_SEITE[sprache], AUTOR]]);
      });
    }
    expect(
      artikel.filter((p) => spracheAusPfad(ohneBasisPfad(p, baseURL!)) === 'en').length,
      'englische Artikel geprüft',
    ).toBe(veroeffentlichte('en').length);
    expect(
      artikel.filter((p) => spracheAusPfad(ohneBasisPfad(p, baseURL!)) === 'de').length,
      'deutsche Artikel geprüft',
    ).toBe(veroeffentlichte('de').length);
  });
});
