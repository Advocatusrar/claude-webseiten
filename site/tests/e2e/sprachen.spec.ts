// The bilingual site (docs/spec-englisch.md, approved 30 November 2026, "Abnahmekriterien"), tested
// against the delivered site: lang and og:locale, hreflang alternates, language switcher, no German
// running text (except, since change 1.2 of 4 December 2026, the titles of sources with `sprache: de` in the
// source list of an English article, read from its file, and the German headwords their labels quote,
// HINWEIS_AUSNAHMEN in sprachen.ts; since 22 December 2026 a list of more than five sources stands in a closed details
// under its H2, QUELLENEINTRAG; since 28 December 2026 the German product titles of the examples on "Useless knowledge",
// BEISPIEL) and no links to German pages on English pages,
// "(coming soon)" for pages that are not translated yet, the English legal texts, the site name, the
// sitemap, dates, the start page at the root of every breadcrumb trail under the name of its menu entry
// ("Start", "Home"; "Basecamp" until 7 December 2026), no redirect by language and no cookies.
//
// Which pages form a pair is read from SEITEN in src/lib/sprache.ts (loaded with Vite, because
// src/lib/url.ts needs import.meta.env), so a page that gets its English path there is covered by
// every test here without changing them. The test derives the pairs from the raw table itself
// (both languages present, a page and not a section with "#") instead of calling seitenpaar(),
// which is under test (tests/unit/sprache.test.ts). Articles and target group pages are not in
// SEITEN: their pairs come from the source files of the content collections (artikelquellen.ts: an
// English article names its German original, a target group pairs once an English article names it),
// not from src/lib/artikelpaare.ts, which is under test (tests/unit/artikelpaare.test.ts). So a new
// English article is covered here as soon as it is published. Product pages of sets pair the same way, from the source
// files of their texts (produktquellen.ts, not src/lib/produktseiten.ts): a noindex product page is online and may be
// linked, but neither it nor its counterpart has a switcher or hreflang, and it is not in the sitemap. The one exception
// (operator's decision of 1 January 2027, spec item 3): the target group pages out of search with articles in both
// languages (zielgruppenAusDerSuche in artikelquellen.ts) are noindex on both sides and keep the switcher in both
// directions, still without hreflang and og:locale:alternate. The language of a page follows from its path
// (spracheAusPfad in hilfen.ts, the rule of the spec).
// Since 28 December 2026 also where the German trade name „Multifunktionsschaber“ breaks on "Useless knowledge" in both
// languages (German hyphenation, also inside the <q lang="de"> of the English page): only between its two words.
// Since 31 December 2026 (M42) a wrong address under /en/ leads to the English start page with one click: the 404 page
// (German) carries the line „This page does not exist. Go to the English start page.“ in lang="en", its link to /en/.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, type APIRequestContext, type Browser, type Page } from '@playwright/test';
import { createViteServer } from 'vitest/node';
import { EINTRAEGE_EN } from '../../src/data/unnuetzes-wissen';
import type * as SpracheModul from '../../src/lib/sprache';
import {
  artikelPfad,
  markdownPfad,
  paareAusSammlungen,
  quellenInSprache,
  veroeffentlichte,
  zielgruppenAusDerSuche,
  zielgruppenPfad,
  type Quellartikel,
  type Quelle,
} from './artikelquellen';
import { htmlSeiten, pfad, test as crawlTest, type Abruf } from './crawl';
import { ohneBasisPfad, SEITENNAMEN, spracheAusPfad, STARTSEITEN, type Sprache } from './hilfen';
import { htmlTextstellen, markdownText } from './ich-form';
import { produktPaareAusQuellen, produkttexteAusQuellen } from './produktquellen';
import { EIN_PROJEKT, NUR_MOBIL_HELL } from './projekte';
import { BREITE_SCHRIFT, seitenschrift } from './schriftgroesse';
import {
  DEUTSCHES_DATUM,
  datumErwartet,
  deutscheStellen,
  hinweisGeprueft,
  istNoindex,
  nichtBritischeDaten,
  ohneQuellentitel,
  tags,
} from './sprachen';
import { umbrueche } from './umbruch';

type Seiten = (typeof SpracheModul)['SEITEN'];
type SeitenName = SpracheModul.SeitenName;
type Paar = Record<Sprache, string>;

const SPRACHEN: Sprache[] = ['de', 'en'];
const andere = (s: Sprache): Sprache => (s === 'de' ? 'en' : 'de');
/** <html lang> and og:locale per language (spec item 4). */
const LANG: Record<Sprache, string> = { de: 'de-DE', en: 'en-GB' };
const OG_LOCALE: Record<Sprache, string> = { de: 'de_DE', en: 'en_GB' };
/** Visible labels of the switcher (spec item 3: "DE | EN") and its accessible name in each language. */
const KURZ: Record<Sprache, string> = { de: 'DE', en: 'EN' };
const SPRACHWAHL: Record<Sprache, string> = { de: 'Sprache', en: 'Language' };
/** The note on the English legal texts (spec item 6). */
const HINWEIS = 'German version is legally binding';
const COMING_SOON = '(coming soon)';

/** SEITEN from src/lib/sprache.ts, loaded through Vite like the unit tests do. */
async function seitenLaden(): Promise<Seiten> {
  const server = await createViteServer({
    configFile: false,
    root: fileURLToPath(new URL('../../', import.meta.url)),
    logLevel: 'silent',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  try {
    return ((await server.ssrLoadModule('/src/lib/sprache.ts')) as typeof SpracheModul).SEITEN;
  } finally {
    await server.close();
  }
}

const test = crawlTest.extend<object, { seiten: Seiten }>({
  seiten: [async ({}, use) => use(await seitenLaden()), { scope: 'worker' }],
});

/**
 * Pages published in both languages: the named pages of SEITEN with both paths present, a page or file, not a section
 * with "#"; the articles and target group pages of the content collections; and the product pages of sets (noindex
 * ones included: they are online, the tests below expect them without switcher and hreflang).
 */
function seitenpaare(seiten: Seiten): Paar[] {
  return [
    ...Object.values(seiten).flatMap((e) =>
      e.en !== undefined && !e.de.includes('#') && !e.en.includes('#') ? [{ de: e.de, en: e.en }] : [],
    ),
    ...paareAusSammlungen(),
    ...produktPaareAusQuellen(),
  ];
}

const paarVon = (paare: Paar[], relativ: string) => paare.find((p) => p.de === relativ || p.en === relativ);
/** A page (path ends with a slash), not a file such as llms.txt. */
const istHtmlSeite = (p: string) => p === '' || p.endsWith('/');
/** Targets that belong to a language: pages and the text files (Markdown versions, llms.txt). */
const istSprachgebunden = (p: string) => istHtmlSeite(p) || /\.(md|txt)$/.test(p);
const absolut = (relativ: string, baseURL: string) => new URL(relativ, baseURL.replace(/\/?$/, '/')).href;

/** Article and target group pages under en/blog/: the targets of the links between English articles. */
const ENGLISCHE_BLOGSEITE = /^en\/blog\/(?:audience\/)?[^/]+\/$/;

/**
 * The links in the text of an English article to English articles and target group pages, read from its Markdown
 * source (relative links, as the articles write them): link text and target, path without base.
 */
function blogVerweise(a: Quellartikel, baseURL: string): { text: string; ziel: string }[] {
  const seitenpfad = artikelPfad(a);
  const rumpf = readFileSync(a.url, 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  return [...rumpf.matchAll(/(?<!!)\[([^\]]+)\]\(\s*<?(\.\.?\/[^)\s>]*)>?\s*\)/g)]
    .map(([, text, ziel]) => ({ text, ziel: ohneBasisPfad(new URL(ziel, absolut(seitenpfad, baseURL)).href, baseURL) }))
    .filter((v) => ENGLISCHE_BLOGSEITE.test(v.ziel));
}

/**
 * True while a published English article links to an English article or target group page that is not published:
 * then its page shows "text (coming soon)". The source of every "(coming soon)" on the delivered site since 9bcc147,
 * when the last named page an English text links to (the calculators) got its English path.
 */
function folgtInEnglischenArtikeln(baseURL: string): boolean {
  const vorhanden = new Set(paareAusSammlungen().map((p) => p.en));
  return veroeffentlichte('en').some((a) => blogVerweise(a, baseURL).some((v) => !vorhanden.has(v.ziel)));
}

/** The pages of the crawl in one language (200 answers; the 404 page is German). */
function seitenIn(sprache: Sprache, html: Abruf[], baseURL: string): Abruf[] {
  return html.filter((a) => a.status === 200 && spracheAusPfad(ohneBasisPfad(a.url, baseURL)) === sprache);
}

/** hreflang alternates of a page as "hreflang path" (path without base), sorted. */
function alternates(html: string, baseURL: string): string[] {
  return tags(html, 'link')
    .filter((l) => (l.rel ?? '').toLowerCase().split(/\s+/).includes('alternate') && 'hreflang' in l)
    .map((l) => `${l.hreflang} ${ohneBasisPfad(l.href ?? '', baseURL)}`)
    .sort();
}

interface PaarSeite {
  url: string;
  status: number;
  text: string;
  noindex: boolean;
}

/**
 * Both pages of every page pair, fetched directly (key: path without base): a noindex page need not
 * be linked anywhere, so it may be missing in the crawl.
 */
async function paarSeitenLaden(
  paare: Paar[],
  request: APIRequestContext,
  baseURL: string,
): Promise<Map<string, PaarSeite>> {
  const karte = new Map<string, PaarSeite>();
  for (const paar of paare)
    for (const s of SPRACHEN) {
      if (!istHtmlSeite(paar[s]) || karte.has(paar[s])) continue;
      const antwort = await request.get(paar[s], { maxRedirects: 0 });
      const text = await antwort.text();
      karte.set(paar[s], { url: absolut(paar[s], baseURL), status: antwort.status(), text, noindex: istNoindex(text) });
    }
  return karte;
}

/**
 * A pair that hreflang and the switcher link: both pages delivered and neither of them noindex. A page
 * that is noindex in one language is not named in the other either (site/CLAUDE.md, "Kein Umschalter
 * und kein hreflang auf noindex-Seiten", since fb249bb): the pair is then unlinked on both sides.
 */
const wirksam = (paar: Paar, seiten: Map<string, PaarSeite>) =>
  SPRACHEN.every((s) => seiten.get(paar[s])?.status === 200 && !seiten.get(paar[s])!.noindex);

/**
 * The pairs of target group pages out of search with published articles in both languages (decision of 1 January 2027,
 * read from the sources): both pages noindex, no hreflang, no og:locale:alternate, but the switcher in both directions.
 */
const AUS_DER_SUCHE: Paar[] = zielgruppenAusDerSuche().map((z) => ({
  de: zielgruppenPfad(z, 'de'),
  en: zielgruppenPfad(z, 'en'),
}));
const ausDerSuche = (paar: Paar) => AUS_DER_SUCHE.some((p) => p.de === paar.de && p.en === paar.en);
/** A pair whose pages show the switcher: an effective one, or one out of search whose pages both answer 200. */
const mitUmschalter = (paar: Paar, seiten: Map<string, PaarSeite>) =>
  wirksam(paar, seiten) || (ausDerSuche(paar) && SPRACHEN.every((s) => seiten.get(paar[s])?.status === 200));

/** The HTML pages of the crawl plus the pages of a pair the crawl did not reach. */
function mitPaarSeiten(html: Abruf[], paarSeiten: Map<string, PaarSeite>, baseURL: string) {
  const gecrawlt = new Set(html.map((a) => ohneBasisPfad(a.url, baseURL)));
  return [
    ...html.map((a) => ({ url: a.url, text: a.text ?? '' })),
    ...[...paarSeiten].filter(([p]) => !gecrawlt.has(p)).map(([, seite]) => ({ url: seite.url, text: seite.text })),
  ];
}

interface LinkInfo {
  tag: string;
  lang: string | null;
  href: string | null;
  hreflang: string | null;
  text: string;
  inSprachwahl: boolean;
  inHinweis: boolean;
  /** For an element inside the link of an entry of the article's source list: the href of that link, as written. */
  quellenLink: string | null;
  /** For an element inside the link of an example on "Useless knowledge" (BEISPIEL): the href of that link, as written. */
  beispielLink: string | null;
}

/**
 * The link of each entry of an article's source list: in the list right under its H2, or, with more than five sources
 * (QuellenKlappe.astro, operator's decision of 22 December 2026), in the list inside the closed details under the H2.
 */
const QUELLENEINTRAG = [
  'main article section.quellen > ol > li > a',
  'main article section.quellen > details.aufklapp > .aufklapp-inhalt > ol > li > a',
].join(', ');

/** The link of each example of German trade names on "Useless knowledge" (UnnuetzesWissen.astro). */
const BEISPIEL = 'main ul.handelsbeispiele > li > a';

/**
 * The German product titles of those examples (field `deutsch`, src/data/unnuetzes-wissen.ts), each with the address
 * of its link: on the English page they stand as <cite lang="de"> in that link (operator's order of 28 December 2026).
 */
const DEUTSCHE_PRODUKTTITEL = EINTRAEGE_EN.flatMap((e) => e.beispiele?.liste ?? [])
  .filter((b) => b.deutsch)
  .map((b) => ({ url: b.url, titel: b.produkt }));

/** Elements of the open page matching `selektor`, with where they stand (switcher, legal note, source list, example). */
function elemente(page: Page, selektor: string): Promise<LinkInfo[]> {
  return page.evaluate(
    ([sel, wahl, hinweis, eintrag, beispiel]) =>
      [...document.querySelectorAll(sel)].map((e) => ({
        tag: e.tagName.toLowerCase(),
        lang: e.getAttribute('lang'),
        href: e instanceof HTMLAnchorElement || e instanceof HTMLAreaElement ? e.href : null,
        hreflang: e.getAttribute('hreflang'),
        text: (e.textContent ?? '').replace(/\s+/g, ' ').trim(),
        inSprachwahl: e.closest(`header nav[aria-label="${wahl}"]`) !== null,
        inHinweis: (e.closest('main p, main aside, main div')?.textContent ?? '').includes(hinweis),
        quellenLink: e.parentElement?.closest(eintrag)?.getAttribute('href') ?? null,
        beispielLink: e.parentElement?.closest(beispiel)?.getAttribute('href') ?? null,
      })),
    [selektor, SPRACHWAHL.en, HINWEIS, QUELLENEINTRAG, BEISPIEL] as const,
  );
}

/**
 * With JavaScript off: on each page of each pair the switcher link to the other language, a click on it, and there the
 * page of that language with its own language marked in the switcher.
 */
async function umschaltenOhneSkript(browser: Browser, baseURL: string, paare: Paar[]) {
  const kontext = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await kontext.newPage();
    for (const paar of paare) {
      for (const von of SPRACHEN) {
        const nach = andere(von);
        await page.goto(paar[von]);
        const link = page
          .getByRole('banner')
          .getByRole('navigation', { name: SPRACHWAHL[von], exact: true })
          .getByRole('link', { name: new RegExp(`^${KURZ[nach]}(?![A-Z])`) });
        await expect(link, `/${paar[von]}: ${KURZ[nach]}-Link im Sprachumschalter`).toHaveCount(1);
        await link.click();
        await expect(page, `/${paar[von]} → ${KURZ[nach]}`).toHaveURL(absolut(paar[nach], baseURL));
        await expect(page.locator('html')).toHaveAttribute('lang', LANG[nach]);
        await expect(
          page
            .getByRole('banner')
            .getByRole('navigation', { name: SPRACHWAHL[nach], exact: true })
            .locator('a[aria-current="page"]'),
        ).toHaveAttribute('hreflang', nach);
      }
    }
  } finally {
    await kontext.close();
  }
}

test.describe('Sprachen', () => {
  test('every page has lang and og:locale of its language: en-GB under /en/, de-DE everywhere else', async ({
    crawl,
    baseURL,
  }) => {
    const anzahl: Record<Sprache, number> = { de: 0, en: 0 };
    const funde: string[] = [];
    for (const seite of htmlSeiten(crawl)) {
      const html = seite.text ?? '';
      const sprache = spracheAusPfad(ohneBasisPfad(seite.url, baseURL!));
      anzahl[sprache] += 1;
      const lang = tags(html, 'html').map((t) => t.lang);
      if (lang.length !== 1 || lang[0] !== LANG[sprache])
        funde.push(`${pfad(seite.url)}: <html lang> ${JSON.stringify(lang)} statt ${LANG[sprache]}`);
      const locale = tags(html, 'meta')
        .filter((m) => m.property === 'og:locale')
        .map((m) => m.content);
      if (locale.length !== 1 || locale[0] !== OG_LOCALE[sprache])
        funde.push(`${pfad(seite.url)}: og:locale ${JSON.stringify(locale)} statt ${OG_LOCALE[sprache]}`);
    }
    expect(anzahl.de, 'deutsche Seiten').toBeGreaterThan(0);
    expect(anzahl.en, 'englische Seiten').toBeGreaterThan(0);
    expect(funde).toEqual([]);
  });

  test('pages with a counterpart name de, en and x-default per hreflang, the targets answer 200 and agree; other pages, noindex pages and their counterparts have none', async ({
    crawl,
    baseURL,
    request,
    seiten,
  }) => {
    const paare = seitenpaare(seiten);
    const paarSeiten = await paarSeitenLaden(paare, request, baseURL!);
    const funde: string[] = [];

    // every page of every pair from SEITEN is delivered, and the loop below covers it
    for (const [relativ, seite] of paarSeiten)
      if (seite.status !== 200) funde.push(`Seitenpaar: /${relativ} antwortet ${seite.status}`);

    let mitPaar = 0;
    let noindex = 0;
    for (const seite of mitPaarSeiten(htmlSeiten(crawl), paarSeiten, baseURL!)) {
      const text = seite.text;
      const relativ = ohneBasisPfad(seite.url, baseURL!);
      const sprache = spracheAusPfad(relativ);
      const paar = seite.url === crawl.unbekannt ? undefined : paarVon(paare, relativ);
      const ohneIndex = istNoindex(text);
      const eigene = alternates(text, baseURL!);
      const altLocale = tags(text, 'meta')
        .filter((m) => m.property === 'og:locale:alternate')
        .map((m) => m.content);
      if (ohneIndex) noindex += 1;
      if (paar) mitPaar += 1;
      if (!paar || !wirksam(paar, paarSeiten)) {
        const grund = !paar ? 'ohne Gegenstück' : ohneIndex ? 'auf noindex-Seite' : 'zu einem noindex-Gegenstück';
        if (eigene.length > 0) funde.push(`${pfad(seite.url)}: hreflang ${grund}: ${eigene}`);
        if (altLocale.length > 0) funde.push(`${pfad(seite.url)}: og:locale:alternate ${grund}`);
        continue;
      }
      // both versions and x-default on the German one, each exactly once
      const erwartet = [`de ${paar.de}`, `en ${paar.en}`, `x-default ${paar.de}`].sort();
      if (JSON.stringify(eigene) !== JSON.stringify(erwartet))
        funde.push(`${pfad(seite.url)}: hreflang ${JSON.stringify(eigene)} statt ${JSON.stringify(erwartet)}`);
      // absolute addresses on the site's own domain, the own language is the canonical address
      const canonical = tags(text, 'link').find((l) => l.rel === 'canonical')?.href ?? '';
      for (const l of tags(text, 'link').filter((l) => 'hreflang' in l)) {
        if (!/^https?:\/\//.test(l.href ?? '') || new URL(l.href!).origin !== new URL(canonical).origin)
          funde.push(`${pfad(seite.url)}: hreflang ${l.hreflang} nicht absolut auf der eigenen Domain: ${l.href}`);
        if (l.hreflang === sprache && l.href !== canonical)
          funde.push(`${pfad(seite.url)}: hreflang ${sprache} ${l.href} ist nicht die kanonische Adresse ${canonical}`);
      }
      if (JSON.stringify(altLocale) !== JSON.stringify([OG_LOCALE[andere(sprache)]]))
        funde.push(`${pfad(seite.url)}: og:locale:alternate ${JSON.stringify(altLocale)}`);
      // the targets answer 200 themselves (no redirect), in their language, and name the same versions
      for (const s of SPRACHEN) {
        const ziel = paarSeiten.get(paar[s])!;
        const zielText = ziel.text;
        if (ziel.status !== 200) funde.push(`${pfad(seite.url)}: hreflang-Ziel ${paar[s]} antwortet ${ziel.status}`);
        if (tags(zielText, 'html')[0]?.lang !== LANG[s])
          funde.push(`${pfad(seite.url)}: hreflang-Ziel ${paar[s]} ist nicht ${LANG[s]}`);
        const gegenseitig = alternates(zielText, baseURL!);
        if (JSON.stringify(gegenseitig) !== JSON.stringify(eigene))
          funde.push(`${pfad(seite.url)}: ${paar[s]} nennt andere Fassungen: ${JSON.stringify(gegenseitig)}`);
      }
    }
    // the target group pages out of search are noindex on both sides, so the loop above found them without hreflang
    expect(AUS_DER_SUCHE.length, 'Zielgruppenpaare außerhalb der Suche').toBeGreaterThan(0);
    for (const paar of AUS_DER_SUCHE)
      for (const s of SPRACHEN) {
        const ziel = paarSeiten.get(paar[s]);
        if (ziel?.status !== 200 || !ziel.noindex)
          funde.push(`/${paar[s]}: Zielgruppenseite außerhalb der Suche (${ziel?.status}) ohne noindex`);
      }
    expect(funde).toEqual([]);
    // every page of every pair was looked at, and the noindex rule ran on real pages (target groups
    // without articles, and out of search)
    expect(mitPaar, 'Seiten mit Gegenstück').toBe(2 * paare.filter((p) => istHtmlSeite(p.de)).length);
    expect(mitPaar, 'Seiten mit Gegenstück').toBeGreaterThan(0);
    expect(noindex, 'noindex-Seiten').toBeGreaterThan(0);
  });

  test('the language switcher appears exactly on pages with a counterpart (neither of them noindex, or both target group pages out of search), links both versions and marks the current one, without script', async ({
    page,
    crawl,
    baseURL,
    request,
    seiten,
  }) => {
    test.setTimeout(120_000);
    const paare = seitenpaare(seiten);
    const paarSeiten = await paarSeitenLaden(paare, request, baseURL!);
    const anzahl = { mit: 0, ohne: 0, ausDerSuche: 0 };
    for (const seite of mitPaarSeiten(htmlSeiten(crawl), paarSeiten, baseURL!)) {
      const relativ = ohneBasisPfad(seite.url, baseURL!);
      const sprache = spracheAusPfad(relativ);
      const gefunden = seite.url === crawl.unbekannt ? undefined : paarVon(paare, relativ);
      const paar = gefunden && mitUmschalter(gefunden, paarSeiten) ? gefunden : undefined;
      if (paar && ausDerSuche(paar)) anzahl.ausDerSuche += 1;
      await test.step(`${pfad(seite.url)} (${paar ? 'mit' : 'ohne'} Umschalter)`, async () => {
        await page.goto(seite.url);
        const kopf = page.getByRole('banner');
        const wahl = kopf.getByRole('navigation', { name: SPRACHWAHL[sprache], exact: true });
        if (!paar) {
          anzahl.ohne += 1;
          await expect(wahl).toHaveCount(0);
          await expect(kopf.locator('a[hreflang]')).toHaveCount(0);
          // no link in the header leads to the other language
          const ziele = await kopf.locator('a[href]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
          const fremd = ziele.filter(
            (z) =>
              new URL(z).origin === new URL(page.url()).origin &&
              spracheAusPfad(ohneBasisPfad(z, baseURL!)) !== sprache,
          );
          expect(fremd, 'Links im Kopf in die andere Sprache').toEqual([]);
          return;
        }
        anzahl.mit += 1;
        await expect(wahl).toHaveCount(1);
        await expect(wahl).toBeVisible();
        const links = wahl.getByRole('link');
        await expect(links).toHaveCount(2);
        for (const [i, s] of SPRACHEN.entries()) {
          const link = links.nth(i);
          await expect(link).toBeVisible();
          expect((await link.innerText()).trim(), 'sichtbare Beschriftung').toMatch(new RegExp(`^${KURZ[s]}(?![A-Z])`));
          const href = (await link.getAttribute('href')) ?? '';
          expect(ohneBasisPfad(new URL(href, page.url()).href, baseURL!), `${KURZ[s]}-Link`).toBe(paar[s]);
          expect(new URL(href, page.url()).hash, `${KURZ[s]}-Link ohne Anker`).toBe('');
          await expect(link).toHaveAttribute('hreflang', s);
          if (s === sprache) await expect(link).toHaveAttribute('aria-current', 'page');
          else await expect(link).not.toHaveAttribute('aria-current');
        }
        // plain links: no script inside, no event handler attributes, no javascript: address
        await expect(wahl.locator('script')).toHaveCount(0);
        const handler = await wahl
          .locator('*')
          .evaluateAll((es) =>
            es.flatMap((e) => e.getAttributeNames().filter((n) => n.toLowerCase().startsWith('on'))),
          );
        expect(handler, 'Event-Handler im Sprachumschalter').toEqual([]);
      });
    }
    expect(anzahl.mit, 'Seiten mit Sprachumschalter').toBeGreaterThan(0);
    expect(anzahl.ohne, 'Seiten ohne Sprachumschalter').toBeGreaterThan(0);
    // both pages of every target group pair out of search, with the switcher
    expect(anzahl.ausDerSuche, 'Zielgruppenseiten außerhalb der Suche mit Umschalter').toBe(2 * AUS_DER_SUCHE.length);
    expect(anzahl.ausDerSuche, 'Zielgruppenseiten außerhalb der Suche mit Umschalter').toBeGreaterThan(0);
  });

  test('the switcher leads to the counterpart and back, also without JavaScript', async ({
    browser,
    baseURL,
    request,
    seiten,
  }) => {
    const alle = seitenpaare(seiten).filter((p) => istHtmlSeite(p.de));
    const paarSeiten = await paarSeitenLaden(alle, request, baseURL!);
    const paare = alle.filter((p) => wirksam(p, paarSeiten));
    expect(paare.length).toBeGreaterThan(0);
    await umschaltenOhneSkript(browser, baseURL!, paare);
  });

  test(
    'the switcher of the target group pages out of search leads to the counterpart and back, also without JavaScript',
    EIN_PROJEKT.en,
    async ({ browser, baseURL }) => {
      // both directions of every pair (decision of 1 January 2027); the same HTML in both projects, so one of them
      expect(AUS_DER_SUCHE.length, 'Zielgruppenpaare außerhalb der Suche').toBeGreaterThan(0);
      await umschaltenOhneSkript(browser, baseURL!, AUS_DER_SUCHE);
    },
  );

  test('no page redirects by browser language, and no page sets cookies or uses browser storage', async ({
    browser,
    request,
    crawl,
    baseURL,
  }) => {
    test.setTimeout(120_000);
    const seiten = htmlSeiten(crawl).filter((a) => a.status === 200);
    const acceptLanguage: Record<Sprache, string> = { de: 'de-DE,de;q=0.9', en: 'en-GB,en;q=0.9' };
    const funde: string[] = [];
    // the server ignores Accept-Language: every page answers itself, in its own language
    for (const seite of seiten) {
      const eigene = spracheAusPfad(ohneBasisPfad(seite.url, baseURL!));
      for (const s of SPRACHEN) {
        const antwort = await request.get(seite.url, {
          headers: { 'Accept-Language': acceptLanguage[s] },
          maxRedirects: 0,
        });
        if (antwort.status() !== 200) funde.push(`${pfad(seite.url)} mit ${s}: Status ${antwort.status()}`);
        if (antwort.headers()['set-cookie'] !== undefined) funde.push(`${pfad(seite.url)}: Set-Cookie`);
        if (tags(await antwort.text(), 'html')[0]?.lang !== LANG[eigene])
          funde.push(`${pfad(seite.url)} mit ${s}: andere Sprache`);
      }
    }
    // a browser in either language stays on the page it asked for and keeps nothing
    for (const locale of ['en-GB', 'de-DE']) {
      const kontext = await browser.newContext({ baseURL, locale });
      try {
        const page = await kontext.newPage();
        for (const seite of seiten) {
          await page.goto(seite.url);
          if (page.url() !== seite.url)
            funde.push(`${pfad(seite.url)} im Browser ${locale}: weiter nach ${page.url()}`);
        }
        const cookies = await kontext.cookies();
        if (cookies.length > 0) funde.push(`Browser ${locale}: Cookies ${cookies.map((c) => c.name).join(', ')}`);
        const speicher = await page.evaluate(() => localStorage.length + sessionStorage.length);
        if (speicher > 0) funde.push(`Browser ${locale}: ${speicher} Einträge im Browser-Speicher`);
      } finally {
        await kontext.close();
      }
    }
    expect(seiten.length).toBeGreaterThan(0);
    expect(funde).toEqual([]);
  });

  test('English pages contain no German running text, except names, the address, quotes, the titles of German sources in the source list with the headwords their labels quote, the German product titles on "Useless knowledge", and the link to the binding German version', async ({
    page,
    crawl,
    baseURL,
    seiten,
  }) => {
    test.setTimeout(120_000);
    const paare = seitenpaare(seiten);
    const englisch = seitenIn('en', htmlSeiten(crawl), baseURL!);
    expect(englisch.length, 'englische Seiten').toBeGreaterThan(0);
    // the sources with a German title (sprache: de) of each published English article, from its file, by the paths of
    // its page and its Markdown version (spec change 1.2)
    const deutscheQuellen = new Map<string, Quelle[]>();
    for (const a of veroeffentlichte('en')) {
      const quellen = quellenInSprache(a, 'de');
      deutscheQuellen.set(artikelPfad(a), quellen);
      const md = markdownPfad(a);
      if (md !== undefined) deutscheQuellen.set(md, quellen);
    }
    const norm = (t: string) => t.replace(/\s+/g, ' ').trim();
    const funde: string[] = [];
    for (const seite of englisch) {
      const relativ = ohneBasisPfad(seite.url, baseURL!);
      const deutsch = paarVon(paare, relativ)?.de;
      const quellen = deutscheQuellen.get(relativ) ?? [];
      const produkttitel = relativ === seiten.unnuetzesWissen.en ? DEUTSCHE_PRODUKTTITEL : [];
      const markiert = new Set<Quelle>();
      await page.goto(seite.url);
      // text marked as German is allowed only for the switcher, the legal note's link, quotes, on an English article
      // page for the title of a source with sprache: de, as <cite> in the link of its entry in the source list, and on
      // "Useless knowledge" for the German product title of an example, as <cite> in the link of that example
      for (const m of await elemente(page, 'body [lang]')) {
        if (!/^de(?:-|$)/i.test(m.lang ?? '')) continue;
        const ziel = m.href === null ? undefined : ohneBasisPfad(m.href, baseURL!);
        const quelle =
          m.tag === 'cite' ? quellen.find((q) => q.url === m.quellenLink && norm(q.titel) === m.text) : undefined;
        if (quelle) markiert.add(quelle);
        const titel =
          m.tag === 'cite' && produkttitel.some((b) => b.url === m.beispielLink && norm(b.titel) === m.text);
        const erlaubt =
          (m.tag === 'a' && m.inSprachwahl && ziel === deutsch) ||
          (m.tag === 'a' && m.inHinweis && m.hreflang === 'de' && ziel === deutsch) ||
          m.tag === 'blockquote' ||
          m.tag === 'q' ||
          quelle !== undefined ||
          titel;
        if (!erlaubt)
          funde.push(
            `${pfad(seite.url)}: als Deutsch markiert, aber weder Umschalter noch Rechtshinweis noch Zitat noch Titel einer deutschen Quelle (sprache: de) in der Quellenliste noch deutscher Produkttitel eines Beispiels: <${m.tag}> „${m.text}“`,
          );
      }
      // and every such title is marked: a short one ("Duden: Feuerstein") has no word the check below would notice
      for (const q of quellen)
        if (!markiert.has(q))
          funde.push(
            `${pfad(seite.url)}: Titel der deutschen Quelle nicht als <cite lang="de"> markiert: „${q.titel}“`,
          );
      // the label after the title of a source with sprache: de, as the check reads it (hinweisGeprueft: without the
      // German headwords it quotes, HINWEIS_AUSNAHMEN), to replace the label in the link of that source's entry only
      const hinweise = quellen.flatMap((q) =>
        q.hinweis === undefined
          ? []
          : [{ url: q.url, hinweis: norm(`(${q.hinweis})`), geprueft: `(${hinweisGeprueft(q)})` }],
      );
      // the rest of the page: text, text attributes and JSON-LD, without the elements marked as German; in the source
      // list a link whose remaining text is exactly the label of its source gets the label as the check reads it
      const html = await page.evaluate(
        ({ hinweise, eintrag }) => {
          const kopie = document.documentElement.cloneNode(true) as HTMLElement;
          for (const e of kopie.querySelectorAll('[lang]'))
            if (/^de(?:-|$)/i.test(e.getAttribute('lang') ?? '')) e.remove();
          for (const a of kopie.querySelectorAll(eintrag)) {
            const rest = (a.textContent ?? '').replace(/\s+/g, ' ').trim();
            const h = hinweise.find((x) => x.url === a.getAttribute('href') && x.hinweis === rest);
            if (h) a.textContent = h.geprueft;
          }
          return kopie.outerHTML;
        },
        { hinweise, eintrag: QUELLENEINTRAG },
      );
      const stellen = htmlTextstellen(html);
      // the extraction reaches the text: the header names the site
      expect(stellen[0].text, `${pfad(seite.url)}: Text ohne Seitenname`).toContain(SEITENNAMEN.en);
      for (const { wo, text } of stellen)
        for (const f of deutscheStellen(text)) funde.push(`${pfad(seite.url)} (${wo}): ${f}`);
    }
    // English text files (Markdown versions, llms.txt under /en/) as well; Markdown has no language markup, so in the
    // Markdown version of an English article exactly the titles of its sources with sprache: de stay unchecked, in the
    // entries of the source list, and the German headwords their labels quote (ohneQuellentitel, hinweisGeprueft)
    for (const datei of crawl.abrufe.filter(
      (a) =>
        a.status === 200 &&
        /^text\/(markdown|plain)/.test(a.typ) &&
        spracheAusPfad(ohneBasisPfad(a.url, baseURL!)) === 'en',
    )) {
      const quellen = deutscheQuellen.get(ohneBasisPfad(datei.url, baseURL!)) ?? [];
      for (const f of deutscheStellen(markdownText(ohneQuellentitel(datei.text ?? '', quellen))))
        funde.push(`${pfad(datei.url)}: ${f}`);
    }
    expect(funde).toEqual([]);
  });

  test('English pages link to German pages only in the language switcher and the note on the binding legal version', async ({
    page,
    crawl,
    baseURL,
    seiten,
  }) => {
    const paare = seitenpaare(seiten);
    const funde: string[] = [];
    let erlaubt = 0;
    for (const seite of seitenIn('en', htmlSeiten(crawl), baseURL!)) {
      const deutsch = paarVon(paare, ohneBasisPfad(seite.url, baseURL!))?.de;
      await page.goto(seite.url);
      const eigeneDomain = new URL(tags(seite.text ?? '', 'link').find((l) => l.rel === 'canonical')?.href ?? seite.url)
        .origin;
      for (const l of await elemente(page, 'a[href], area[href]')) {
        const ziel = new URL(l.href!);
        if (ziel.origin !== new URL(page.url()).origin && ziel.origin !== eigeneDomain) continue;
        const relativ = ohneBasisPfad(ziel.href, baseURL!);
        if (!istSprachgebunden(relativ) || spracheAusPfad(relativ) === 'en') continue;
        if ((l.inSprachwahl || l.inHinweis) && relativ === deutsch) erlaubt += 1;
        else funde.push(`${pfad(seite.url)}: Link „${l.text}“ auf die deutsche Seite /${relativ}`);
      }
    }
    // the allowed links were found, so the check sees the links of the page
    expect(erlaubt, 'Umschalter- und Rechtshinweis-Links').toBeGreaterThan(0);
    expect(funde).toEqual([]);
  });

  test('English pages link only to published English pages; links to the others show "(coming soon)" as plain text', async ({
    page,
    crawl,
    baseURL,
    seiten,
  }) => {
    // named pages, English articles with their Markdown versions, English target group pages and English product pages
    // (online even while noindex: the comparison and the article on children link them)
    const veroeffentlicht = new Set([
      ...Object.values(seiten).flatMap((e) => (e.en === undefined ? [] : [e.en.replace(/#.*$/, '')])),
      ...paareAusSammlungen().map((p) => p.en),
      ...veroeffentlichte('en').flatMap((a) => markdownPfad(a) ?? []),
      ...produkttexteAusQuellen('en').map((t) => t.pfad),
    ]);
    const funde: string[] = [];
    let hinweise = 0;
    for (const seite of seitenIn('en', htmlSeiten(crawl), baseURL!)) {
      await page.goto(seite.url);
      for (const l of await elemente(page, 'a[href]')) {
        const ziel = new URL(l.href!);
        if (ziel.origin !== new URL(page.url()).origin) continue;
        const relativ = ohneBasisPfad(ziel.href, baseURL!);
        if (istSprachgebunden(relativ) && spracheAusPfad(relativ) === 'en' && !veroeffentlicht.has(relativ))
          funde.push(`${pfad(seite.url)}: Link „${l.text}“ auf die nicht veröffentlichte Seite /${relativ}`);
      }
      // every "(coming soon)": plain text after the kept link text, in the innermost element holding it
      const stellen = await page.evaluate((marke) => {
        const norm = (e: Element) => (e.textContent ?? '').replace(/\s+/g, ' ');
        return [...document.body.querySelectorAll('*')]
          .filter((e) => norm(e).includes(marke) && ![...e.children].some((k) => norm(k).includes(marke)))
          .map((e) => ({
            imLink: e.closest('a') !== null,
            teile: norm(e).split(marke),
          }));
      }, COMING_SOON);
      for (const s of stellen) {
        hinweise += s.teile.length - 1;
        if (s.imLink) funde.push(`${pfad(seite.url)}: „${COMING_SOON}“ in einem Link`);
        if (s.teile.slice(0, -1).some((t) => t.trim() === ''))
          funde.push(`${pfad(seite.url)}: „${COMING_SOON}“ ohne Text davor: ${JSON.stringify(s.teile)}`);
      }
    }
    // the check above sees the notes: while an English article links to an English page that is not published, its
    // page shows one (read from the sources, not from SEITEN: llms.txt has no English version, but no English text
    // links to it)
    if (folgtInEnglischenArtikeln(baseURL!)) expect(hinweise, `„${COMING_SOON}“`).toBeGreaterThan(0);
    // German pages use "(Artikel folgt)", never the English note
    for (const seite of seitenIn('de', htmlSeiten(crawl), baseURL!))
      if (htmlTextstellen(seite.text ?? '')[0].text.includes(COMING_SOON))
        funde.push(`${pfad(seite.url)}: „${COMING_SOON}“ auf einer deutschen Seite`);
    expect(funde).toEqual([]);
  });

  // Links in the text of an English article to other English articles and target group pages, read from its Markdown
  // source: a link once the target is published in English (artikelquellen.ts), plain text "text (coming soon)" before,
  // on the page and in the Markdown version. Reads the HTML of the crawl and loads no page, so it runs in one project.
  test(
    'links in English articles to English articles and target groups are links once published, "(coming soon)" before, also in the Markdown version',
    EIN_PROJEKT.en,
    async ({ crawl, baseURL }) => {
      const artikel = veroeffentlichte('en');
      test.skip(artikel.length === 0, 'Noch kein englischer Artikel veröffentlicht.');
      const vorhanden = new Set(paareAusSammlungen().map((p) => p.en));
      const entitaeten = (t: string) =>
        t
          .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
          .replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
          .replace(/&quot;/g, '"')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&amp;/g, '&');
      const nurText = (html: string) =>
        entitaeten(html.replace(/<[^>]*>/g, ''))
          .replace(/\s+/g, ' ')
          .trim();
      const anzahl = { link: 0, folgt: 0 };
      const funde: string[] = [];
      for (const a of artikel) {
        const seitenpfad = artikelPfad(a);
        const html = crawl.abrufe.find((x) => ohneBasisPfad(x.url, baseURL!) === seitenpfad)?.text ?? '';
        const prosa = html.slice(html.search(/<div class="prose">/), html.search(/<section class="quellen"/));
        expect(prosa.length, `/${seitenpfad}: Artikeltext`).toBeGreaterThan(0);
        const anker = [...prosa.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attrs, inhalt]) => ({
          ziel: ohneBasisPfad(
            new URL(tags(`<a${attrs}>`, 'a')[0].href ?? '', absolut(seitenpfad, baseURL!)).href,
            baseURL!,
          ),
          text: nurText(inhalt),
        }));
        const md = markdownPfad(a);
        const mdText = md ? (crawl.abrufe.find((x) => ohneBasisPfad(x.url, baseURL!) === md)?.text ?? '') : undefined;
        for (const { text, ziel: relativ } of blogVerweise(a, baseURL!)) {
          const wo = `/${seitenpfad}: „${text}“ → /${relativ}`;
          const alsLink = anker.filter((l) => l.text === text);
          if (vorhanden.has(relativ)) {
            anzahl.link += 1;
            if (!alsLink.some((l) => l.ziel === relativ)) funde.push(`${wo}: kein Link auf der Seite`);
            if (mdText !== undefined && !mdText.includes(`[${text}](`)) funde.push(`${wo}: kein Link in ${md}`);
          } else {
            anzahl.folgt += 1;
            if (alsLink.length > 0) funde.push(`${wo}: Link auf eine nicht veröffentlichte Seite`);
            if (!nurText(prosa).includes(`${text} ${COMING_SOON}`))
              funde.push(`${wo}: ohne „${COMING_SOON}“ auf der Seite`);
            if (mdText !== undefined) {
              if (!mdText.includes(`${text} ${COMING_SOON}`)) funde.push(`${wo}: ohne „${COMING_SOON}“ in ${md}`);
              if (mdText.includes(`[${text}](`)) funde.push(`${wo}: Link in ${md}`);
            }
          }
        }
      }
      expect(funde).toEqual([]);
      // the first English article links two English articles that are not translated yet (ce6f1c2)
      expect(anzahl.link + anzahl.folgt, 'Links auf englische Artikel und Zielgruppen im Quelltext').toBeGreaterThan(0);
    },
  );

  // Links in the current English texts to other named pages (contact, test method, privacy,
  // calculators). The expectation follows SEITEN: once the target has its English path there, the
  // text must be a link to it, before that it shows "(coming soon)". If a text is reworded, adjust
  // its entry here. The start page has no such link since 29 December 2026 (its calculators box with
  // "See the calculators" is gone; its link to the calculators in "What are you looking for?" is checked in
  // hero-wortlaut.spec.ts). Since 9bcc147 every target below has its English path, so the "(coming soon)"
  // branch has no case on the delivered site; it applies again to an entry for a page that is not
  // translated yet. That form of Verweis is checked with a synthetic untranslated target in
  // tests/unit/komponenten-sprache.test.ts ("Verweis: link or (coming soon)"), its button style
  // below, and every "(coming soon)" on the delivered pages by the tests above and below.
  const VERWEISE: { seite: SeitenName; text: string; ziel: SeitenName }[] = [
    { seite: 'impressum', text: 'Contact', ziel: 'kontakt' },
    { seite: 'impressum', text: 'How I test', ziel: 'testmethode' },
    { seite: 'impressum', text: 'privacy policy', ziel: 'datenschutz' },
    { seite: 'datenschutz', text: 'calculators', ziel: 'rechner' },
  ];

  test('links in the English texts become links once the target is published in English, "(coming soon)" before', async ({
    page,
    baseURL,
    seiten,
  }) => {
    for (const v of VERWEISE) {
      await test.step(`${v.seite}: „${v.text}“ → ${v.ziel}`, async () => {
        const quelle = seiten[v.seite].en;
        expect(quelle, `englische Fassung von ${v.seite}`).toBeDefined();
        await page.goto(quelle!);
        const inhalt = page.getByRole('main');
        const link = inhalt.getByRole('link', { name: v.text, exact: true });
        const ziel = seiten[v.ziel].en;
        if (ziel === undefined) {
          await expect(link).toHaveCount(0);
          await expect(inhalt.getByText(`${v.text} ${COMING_SOON}`, { exact: true })).toHaveCount(1);
        } else {
          await expect(link.first()).toBeVisible();
          const u = new URL((await link.first().getAttribute('href')) ?? '', page.url());
          expect(ohneBasisPfad(u.href, baseURL!) + u.hash).toBe(ziel);
        }
      });
    }
  });

  test('text for a page that is not translated yet cannot be reached by keyboard', async ({ page, crawl, baseURL }) => {
    test.setTimeout(60_000);
    const funde: string[] = [];
    let hinweise = 0;
    for (const seite of seitenIn('en', htmlSeiten(crawl), baseURL!)) {
      await page.goto(seite.url);
      // the innermost elements holding "(coming soon)": no link, button or role, not focusable
      const stellen = await page.evaluate((marke) => {
        const norm = (e: Element) => (e.textContent ?? '').replace(/\s+/g, ' ');
        return [...document.body.querySelectorAll('*')]
          .filter((e) => norm(e).includes(marke) && ![...e.children].some((k) => norm(k).includes(marke)))
          .map((e) => ({
            text: norm(e).trim(),
            fokussierbar: (e as HTMLElement).tabIndex >= 0,
            interaktiv: e.closest('a[href], button, [role="link"], [role="button"], [onclick]') !== null,
          }));
      }, COMING_SOON);
      hinweise += stellen.length;
      for (const s of stellen)
        if (s.fokussierbar || s.interaktiv) funde.push(`${pfad(seite.url)}: „${s.text}“ ist interaktiv`);
      // tabbing through the page never lands on such text
      const anzahl = await page.evaluate(
        () => document.querySelectorAll('a[href], button, input, select, textarea, [tabindex]').length,
      );
      let fokussiert = 0;
      for (let i = 0; i <= anzahl; i++) {
        await page.keyboard.press('Tab');
        const text = await page.evaluate(() =>
          document.activeElement && document.activeElement !== document.body
            ? (document.activeElement.textContent ?? '').replace(/\s+/g, ' ').trim()
            : null,
        );
        if (text === null) continue;
        fokussiert += 1;
        if (text.includes(COMING_SOON)) funde.push(`${pfad(seite.url)}: Tab erreicht „${text}“`);
      }
      expect(fokussiert, `${pfad(seite.url)}: per Tab erreichte Elemente`).toBeGreaterThan(0);
    }
    // the check above sees the notes (as in the test of plain text above)
    if (folgtInEnglischenArtikeln(baseURL!)) expect(hinweise, `„${COMING_SOON}“`).toBeGreaterThan(0);
    expect(funde).toEqual([]);
  });

  // A button (Verweis with class "knopf") whose target has no English path is <span class="folgt knopf"> "text (coming
  // soon)", no link (tests/unit/komponenten-sprache.test.ts, with a synthetic untranslated target); global.css draws it
  // with a dashed outline, no fill and no hover effect. Since 9bcc147 the target of every button on the English pages
  // has its English path, so that form is put next to the working set finder button of the English start page (the
  // first button of the hero, always there; until 29 December 2026 the calculators button, which is gone) and measured
  // with the styles of the page; were that button ever that form, a working one would be put next to it. The checks are
  // relative (transparent or not, colour under the mouse equals colour without), so they hold in both colour schemes and
  // one project is enough.
  test(
    'a button for a page that is not translated yet has a dashed outline, no fill and no hover effect, unlike a working one',
    EIN_PROJEKT.en,
    async ({ page }) => {
      await page.goto(STARTSEITEN.en);
      const knopf = page.getByRole('main').locator('.knopf', { hasText: 'Find a set' });
      await expect(knopf).toHaveCount(1);
      const [mitZiel, ohneZiel] = await knopf.evaluate((echt, marke) => {
        const text = (echt.textContent ?? '').replace(/\s+/g, ' ').replace(marke, '').trim();
        const neu = (tag: string, klassen: string, inhalt: string) =>
          Object.assign(document.createElement(tag), { className: klassen, textContent: inhalt });
        const mit = echt.matches('a[href]') ? echt : Object.assign(neu('a', 'knopf', text), { href: '#' });
        const ohne = mit === echt ? neu('span', 'folgt knopf', `${text} ${marke}`) : echt;
        echt.after(mit === echt ? ohne : mit);
        mit.dataset.knopf = 'mit';
        ohne.dataset.knopf = 'ohne';
        return [mit, ohne].map((e) => ({
          rand: getComputedStyle(e).borderTopStyle,
          fuellung: getComputedStyle(e).backgroundColor,
          farbe: getComputedStyle(e).color,
        }));
      }, COMING_SOON);
      const TRANSPARENT = 'rgba(0, 0, 0, 0)';
      expect(ohneZiel, 'Knopf ohne Ziel').toMatchObject({ rand: 'dashed', fuellung: TRANSPARENT });
      expect(mitZiel.rand, 'Rand des Knopfs mit Ziel').not.toBe('dashed');
      expect(mitZiel.fuellung, 'Füllung des Knopfs mit Ziel').not.toBe(TRANSPARENT);
      // with the mouse on it: the working button brightens (.knopf:hover), so the hover takes effect; the one without
      // target stays as it is
      const unterMaus = async (wer: 'mit' | 'ohne') => {
        const e = page.locator(`[data-knopf="${wer}"]`);
        await e.hover();
        await expect.poll(() => e.evaluate((x) => x.matches(':hover')), `Maus auf dem Knopf ${wer} Ziel`).toBe(true);
        return e.evaluate((x) => ({ filter: getComputedStyle(x).filter, farbe: getComputedStyle(x).color }));
      };
      expect((await unterMaus('mit')).filter, 'Knopf mit Ziel unter der Maus').toBe('brightness(1.1)');
      expect(await unterMaus('ohne'), 'Knopf ohne Ziel unter der Maus').toEqual({
        filter: 'none',
        farbe: ohneZiel.farbe,
      });
    },
  );

  test('the English legal texts name the German version as legally binding at the top and link to it', async ({
    page,
    baseURL,
    seiten,
  }) => {
    for (const name of ['impressum', 'datenschutz'] as const) {
      await test.step(name, async () => {
        const { de, en } = seiten[name];
        expect(en, `englische Fassung von ${name}`).toBeDefined();
        await page.goto(en!);
        const inhalt = page.getByRole('main');
        const hinweis = inhalt
          .locator(':is(p, aside, div)', { hasText: HINWEIS })
          .filter({ has: page.locator('a[href]') })
          .last();
        await expect(hinweis).toBeVisible();
        // above the legal text: before its first section heading
        expect(
          await hinweis.evaluate((e) => {
            const h2 = document.querySelector('main h2');
            return h2 === null || (e.compareDocumentPosition(h2) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
          }),
          'Hinweis vor dem ersten Abschnitt',
        ).toBe(true);
        const link = hinweis.locator('a[href]');
        await expect(link).toHaveCount(1);
        await expect(link).toHaveAttribute('hreflang', 'de');
        expect(ohneBasisPfad(new URL((await link.getAttribute('href')) ?? '', page.url()).href, baseURL!)).toBe(de);
        await link.click();
        await expect(page).toHaveURL(absolut(de, baseURL!));
        await expect(page.locator('html')).toHaveAttribute('lang', LANG.de);
        await expect(page.locator('h1')).toHaveCount(1);
      });
    }
  });

  test('English pages are in the sitemap, each with its German original; pages of a pair are listed unless noindex', async ({
    crawl,
    baseURL,
    request,
    seiten,
  }) => {
    const sitemap = crawl.sitemap.map((p) => ohneBasisPfad(p, baseURL!));
    const paare = seitenpaare(seiten).filter((p) => istHtmlSeite(p.en));
    expect(paare.length, 'Seitenpaare').toBeGreaterThan(0);
    const paarSeiten = [...(await paarSeitenLaden(paare, request, baseURL!))];
    expect(
      paarSeiten.filter(([p, seite]) => !seite.noindex && !sitemap.includes(p)).map(([p]) => p),
      'indexierbare Seiten mit Gegenstück, die in der Sitemap fehlen',
    ).toEqual([]);
    expect(
      paarSeiten.filter(([p, seite]) => seite.noindex && sitemap.includes(p)).map(([p]) => p),
      'noindex-Seiten in der Sitemap',
    ).toEqual([]);
    const englisch = sitemap.filter((p) => spracheAusPfad(p) === 'en');
    expect(englisch.length, 'englische Seiten in der Sitemap').toBeGreaterThan(0);
    // every English page in the sitemap is a published translation (spec items 8 and 10)
    expect(
      englisch.filter((p) => !paarVon(paare, p)),
      'englische Seiten ohne deutsches Original (SEITEN, Artikel, Zielgruppen)',
    ).toEqual([]);
  });

  test('the English start page title starts with the English site name and has at most 60 characters', async ({
    page,
  }) => {
    await page.goto(STARTSEITEN.en);
    const titel = (await page.locator('head > title').textContent()) ?? '';
    expect(titel.startsWith(`${SEITENNAMEN.en} `), titel).toBe(true);
    expect([...titel].length, titel).toBeLessThanOrEqual(60);
  });

  test('JSON-LD on both start pages names the site in the language of the page', async ({ page }) => {
    for (const sprache of SPRACHEN) {
      await test.step(sprache, async () => {
        await page.goto(STARTSEITEN[sprache]);
        const bloecke = await page.locator('script[type="application/ld+json"]').allTextContents();
        const website = bloecke
          .map((b) => JSON.parse(b) as Record<string, unknown>)
          .filter((k) => k['@type'] === 'WebSite');
        expect(website).toHaveLength(1);
        expect(website[0].name).toBe(SEITENNAMEN[sprache]);
        expect((website[0].publisher as Record<string, unknown>)?.name).toBe(SEITENNAMEN[sprache]);
        expect(website[0].inLanguage).toBe(LANG[sprache]);
      });
    }
  });

  test('English pages never use the German site name', async ({ crawl, baseURL }) => {
    const englisch = seitenIn('en', htmlSeiten(crawl), baseURL!);
    expect(englisch.length).toBeGreaterThan(0);
    const funde = englisch.flatMap((seite) =>
      htmlTextstellen(seite.text ?? '')
        .filter(({ text }) => text.includes(SEITENNAMEN.de))
        .map(({ wo }) => `${pfad(seite.url)} (${wo})`),
    );
    expect(funde).toEqual([]);
  });

  // HTML only, no layout: one project is enough.
  test(
    'every breadcrumb trail starts at the start page of its language under the name of its menu entry (Start, Home), the same in the BreadcrumbList',
    { tag: NUR_MOBIL_HELL },
    async ({ crawl, baseURL }) => {
      /** Name of the start page in menu and breadcrumbs, written out (not read from src/lib/ui.ts). */
      const START: Record<Sprache, string> = { de: 'Start', en: 'Home' };
      /** Pages that must have a trail, written out, so that the test cannot pass on no page at all. */
      const MIT_KRUMEN = [
        'vergleichstest/',
        'testmethode/',
        'rechner/',
        'set-finder/',
        'blog/',
        'ueber-mich/',
        'nach-dem-feuerkurs/',
        'kontakt/',
        'en/comparison/',
        'en/test-method/',
        'en/calculators/',
        'en/set-finder/',
        'en/about/',
        'en/after-the-fire-lighting-course/',
        'en/contact/',
      ];
      const textVon = (html: string) => htmlTextstellen(html)[0].text.replace(/\s+/g, ' ').trim();
      /** Links of a piece of HTML as [text, path without base]. */
      const linksIn = (html: string) =>
        [...html.matchAll(/<a\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/a\s*>/gi)].map(([, attrs, inhalt]) => [
          textVon(inhalt),
          ohneBasisPfad(tags(`<a${attrs}>`, 'a')[0].href ?? '', baseURL!),
        ]);
      const funde: string[] = [];
      const mitKrumen: string[] = [];
      for (const seite of htmlSeiten(crawl).filter((a) => a.status === 200)) {
        const html = seite.text ?? '';
        const relativ = ohneBasisPfad(seite.url, baseURL!);
        const sprache = spracheAusPfad(relativ);
        const start = STARTSEITEN[sprache];
        const sichtbar = /<nav\b[^>]*\bclass="[^"]*\bkrumen\b[^"]*"[^>]*>([\s\S]*?)<\/nav\s*>/i.exec(html)?.[1];
        const listen = [...html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script\s*>/gi)]
          .flatMap(([, json]) => [JSON.parse(json) as Record<string, unknown>].flat())
          .filter((x) => x['@type'] === 'BreadcrumbList');
        if (sichtbar === undefined && listen.length === 0) continue;
        mitKrumen.push(relativ);
        const ist = (was: string, wert: unknown, soll: unknown) => {
          if (JSON.stringify(wert) !== JSON.stringify(soll))
            funde.push(`/${relativ} ${was}: ${JSON.stringify(wert)} statt ${JSON.stringify(soll)}`);
        };
        const krumen = [...(sichtbar ?? '').matchAll(/<li\b[^>]*>([\s\S]*?)<\/li\s*>/gi)].map(([, inhalt]) => inhalt);
        ist('visible trail and BreadcrumbList', [sichtbar !== undefined, listen.length], [true, 1]);
        ist('first entry of the visible trail', krumen.length > 0 ? linksIn(krumen[0]) : [], [[START[sprache], start]]);
        const hauptmenue = /<nav\b[^>]*\bid="hauptmenue"[^>]*>([\s\S]*?)<\/nav\s*>/i.exec(html)?.[1] ?? '';
        ist(
          'menu entry of the start page',
          linksIn(hauptmenue).filter(([, ziel]) => ziel === start),
          [[START[sprache], start]],
        );
        const eintraege = ((listen[0]?.itemListElement ?? []) as Record<string, unknown>[]).map((e) => ({
          position: e.position,
          name: e.name,
          ziel: ohneBasisPfad(String(e.item), baseURL!),
        }));
        ist('first entry of the BreadcrumbList', eintraege.slice(0, 1), [
          { position: 1, name: START[sprache], ziel: start },
        ]);
        ist(
          'names visible and in the BreadcrumbList',
          krumen.map(textVon),
          eintraege.map((e) => e.name),
        );
      }
      expect(mitKrumen, 'pages with a breadcrumb trail').toEqual(expect.arrayContaining(MIT_KRUMEN));
      expect(funde).toEqual([]);
    },
  );

  // HTML only, no layout: one project is enough. Operator's decision of 14 December 2026: the contact page left the main
  // menu for the footer, in both languages; its address and its language pair stay.
  test(
    'every page links the contact page of its language in its footer, and no page has it in its main menu',
    { tag: NUR_MOBIL_HELL },
    async ({ crawl, baseURL }) => {
      /** Contact page per language, name and path written out (not read from src/lib/ui.ts or SEITEN). */
      const KONTAKT: Record<Sprache, { text: string; pfad: string }> = {
        de: { text: 'Kontakt', pfad: 'kontakt/' },
        en: { text: 'Contact', pfad: 'en/contact/' },
      };
      const linksIn = (html: string) =>
        [...html.matchAll(/<a\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/a\s*>/gi)].map(([, attrs, inhalt]) => ({
          text: htmlTextstellen(inhalt)[0]?.text.replace(/\s+/g, ' ').trim() ?? '',
          ziel: ohneBasisPfad(tags(`<a${attrs}>`, 'a')[0].href ?? '', baseURL!),
        }));
      const funde: string[] = [];
      const geprueft: Record<Sprache, number> = { de: 0, en: 0 };
      for (const seite of htmlSeiten(crawl)) {
        const html = seite.text ?? '';
        const relativ = ohneBasisPfad(seite.url, baseURL!);
        const sprache = seite.url === crawl.unbekannt ? 'de' : spracheAusPfad(relativ);
        const k = KONTAKT[sprache];
        const fuss = /<footer\b[^>]*>([\s\S]*?)<\/footer\s*>/i.exec(html)?.[1];
        const menue = /<nav\b[^>]*\bid="hauptmenue"[^>]*>([\s\S]*?)<\/nav\s*>/i.exec(html)?.[1];
        if (fuss === undefined || menue === undefined) {
          funde.push(`/${relativ}: ${fuss === undefined ? 'no footer' : 'no main menu'}`);
          continue;
        }
        geprueft[sprache]++;
        const imFuss = linksIn(fuss).filter((l) => l.ziel === k.pfad);
        if (JSON.stringify(imFuss) !== JSON.stringify([{ text: k.text, ziel: k.pfad }]))
          funde.push(`/${relativ}: footer links to the contact page ${JSON.stringify(imFuss)}`);
        const imMenue = linksIn(menue).filter(
          (l) => Object.values(KONTAKT).some((x) => l.ziel === x.pfad) || /^(?:Kontakt|Contact)$/i.test(l.text),
        );
        if (imMenue.length > 0) funde.push(`/${relativ}: main menu has ${JSON.stringify(imMenue)}`);
      }
      // Control: the check reached the pages of both languages, the contact pages among them.
      expect(geprueft.de, 'German pages').toBeGreaterThan(20);
      expect(geprueft.en, 'English pages').toBeGreaterThan(10);
      expect(
        htmlSeiten(crawl).map((a) => ohneBasisPfad(a.url, baseURL!)),
        'the contact pages were crawled',
      ).toEqual(expect.arrayContaining([KONTAKT.de.pfad, KONTAKT.en.pfad]));
      expect(funde).toEqual([]);
    },
  );

  test('dates are written in the language of the page: "30 November 2026" on English pages, "30. November 2026" on German ones', async ({
    crawl,
    baseURL,
  }) => {
    const funde: string[] = [];
    let deutsch = 0;
    for (const seite of htmlSeiten(crawl)) {
      const html = seite.text ?? '';
      const sprache = spracheAusPfad(ohneBasisPfad(seite.url, baseURL!));
      for (const [, attrs, inhalt] of html.matchAll(/<time\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/time\s*>/gi)) {
        const iso = (tags(`<time${attrs}>`, 'time')[0].datetime ?? '').slice(0, 10);
        const text = htmlTextstellen(inhalt)[0].text.replace(/\s+/g, ' ').trim();
        if (sprache === 'de') deutsch += 1;
        if (text !== datumErwartet(iso, sprache))
          funde.push(`${pfad(seite.url)}: <time datetime="${iso}">${text}</time> statt ${datumErwartet(iso, sprache)}`);
      }
      if (sprache === 'en')
        for (const { wo, text } of htmlTextstellen(html)) {
          for (const f of nichtBritischeDaten(text)) funde.push(`${pfad(seite.url)} (${wo}): ${f}`);
          for (const m of text.matchAll(DEUTSCHES_DATUM))
            funde.push(`${pfad(seite.url)} (${wo}): deutsches Datum ${m[0]}`);
        }
    }
    // German pages show dates (articles, blog), so the comparison above runs
    expect(deutsch, 'Datumsangaben auf deutschen Seiten').toBeGreaterThan(0);
    expect(funde).toEqual([]);
  });

  // Style only, no layout: one project is enough. Which elements are marked lang="de" there, and that the page writes no
  // quotation marks of its own around them: tests/unit/unnuetzes-wissen.test.ts.
  test(
    'on "Useless knowledge" the German trade names are drawn in English single quotation marks, and the German product titles stand upright',
    { tag: NUR_MOBIL_HELL },
    async ({ page, seiten }) => {
      const englisch = seiten.unnuetzesWissen.en;
      if (englisch === undefined) throw new Error('SEITEN has no English path for "unnuetzesWissen"');
      await page.goto(englisch);
      const { zitate, titel } = await page.evaluate(() => {
        const stil = (e: Element, pseudo?: string) => getComputedStyle(e, pseudo);
        return {
          zitate: [...document.querySelectorAll('main q[lang="de"]')].map((q) => [
            stil(q).quotes,
            stil(q, '::before').content,
            stil(q, '::after').content,
          ]),
          titel: [...document.querySelectorAll('main cite[lang="de"]')].map((c) => stil(c).fontStyle),
        };
      });
      // control: the page has both (how many, and where: the unit test)
      expect([zitate.length > 0, titel.length > 0], 'German trade names, German product titles').toEqual([true, true]);
      expect(zitate, 'German trade names: quotes, ::before, ::after').toEqual(
        zitate.map(() => ['"‘" "’" "“" "”"', 'open-quote', 'close-quote']),
      );
      expect(titel, 'German product titles: font-style').toEqual(titel.map(() => 'normal'));
    },
  );

  // Reported on 28 December 2026: at 390 px the browser hyphenated the word „Multifunkti-onsschaber“. Layout of one
  // word, the viewport set here: one project, in the font of the CI (BREITE_SCHRIFT). That the pages write a soft
  // hyphen after „Multifunktions“ and no other in the word: tests/unit/unnuetzes-wissen.test.ts.
  test(
    'on "Useless knowledge", German and English, the trade name „Multifunktionsschaber“ breaks only between its two words, at 320 to 430 px',
    { tag: NUR_MOBIL_HELL },
    async ({ page, seiten }) => {
      const woanders: string[] = [];
      let getrennt = 0;
      for (const pfad of Object.values(seiten.unnuetzesWissen)) {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(pfad);
        await seitenschrift(page, BREITE_SCHRIFT);
        const stellen = page.locator('main p, main li').filter({ hasText: /Multifunktions\u00ad?schaber/ });
        expect(await stellen.count(), `control: ${pfad} shows the word`).toBeGreaterThan(0);
        for (let breite = 320; breite <= 430; breite += 10) {
          await page.setViewportSize({ width: breite, height: 844 });
          for (const { brueche } of await stellen.evaluateAll(umbrueche))
            for (const { wort, vorn } of brueche) {
              if (!wort.replaceAll('\u00ad', '').includes('Multifunktionsschaber')) continue;
              // the soft hyphen at the break is drawn, so it ends what stands before the break
              if (vorn.replace(/^[„‘]/, '').replaceAll('\u00ad', '') === 'Multifunktions') getrennt += 1;
              else woanders.push(`${pfad} at ${breite} px: ${vorn}-`);
            }
        }
      }
      expect(woanders, 'breaks elsewhere in the word').toEqual([]);
      expect(getrennt, 'control: at some width the word breaks after „Multifunktions“').toBeGreaterThan(0);
    },
  );

  test(
    'a wrong address under /en/ leads to the English start page with one click, from an English line on the 404 page',
    { tag: NUR_MOBIL_HELL },
    async ({ page, baseURL }) => {
      const antwort = await page.goto('en/gibt-es-nicht/');
      expect(antwort?.status(), '/en/gibt-es-nicht/').toBe(404);
      const zeile = page.locator('main p[lang="en"]');
      await expect(zeile).toHaveCount(1);
      await expect(zeile).toBeVisible();
      await expect(zeile).toHaveText('This page does not exist. Go to the English start page.');
      await zeile.getByRole('link', { name: 'Go to the English start page', exact: true }).click();
      await expect.poll(() => ohneBasisPfad(page.url(), baseURL!), 'after the click').toBe(STARTSEITEN.en);
      await expect(page.locator('html')).toHaveAttribute('lang', LANG.en);
      await expect(page.locator('h1')).toBeVisible();
    },
  );
});
