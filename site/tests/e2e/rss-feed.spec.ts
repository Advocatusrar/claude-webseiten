// The RSS feed as the built site serves it (astro preview of dist/, or the Docker image with
// E2E_BASE_URL): /rss.xml is RSS 2.0 in UTF-8 with XML declaration, channel "Funken & Stahl" for the
// German blog overview in de-DE with atom:link rel="self"; its items are exactly the published German
// articles (the same as blog overview, sitemap and the frontmatter in src/content/blog, no draft),
// newest first, each with title, absolute link answering 200, guid isPermaLink="true" equal to the
// link, pubDate of the article in RFC 822 and its description, no full text. Every German page
// announces the feed once in the head, the German blog overview shows a visible link "RSS-Feed", and
// the feed names no foreign host except the Atom namespace.
// English (4 December 2026, with the first English article; FEED_SPRACHEN): /en/rss.xml, channel
// "Sparks & Steel" for the English blog overview in en-GB, its items exactly the published English
// articles of src/content/blog-en (the same as the English blog overview and the sitemap, no English
// draft), with the same checks per item; every English page announces it once in the head, the English
// blog overview links it visibly as "RSS feed", and neither feed lists an article of the other language.
// The English tests read pages and files the same in both projects and run in one (EIN_PROJEKT.en).
//
// The feed is parsed by the browser's DOMParser and compared with the strict reader of
// tests/e2e/rss-feed.ts (which the unit tests check). Expected values come from the sitemap, the blog
// overview and the frontmatter of the articles, never from src/lib.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, type APIRequestContext, type Page } from '@playwright/test';
import { frontmatterVon, istEntwurf } from '../../entwurf.mjs';
import { htmlSeiten, pfad, test } from './crawl';
import { ohneBasisPfad, SEITENNAME, SEITENNAME_EN, spracheAusPfad, type Sprache } from './hilfen';
import { EIN_PROJEKT } from './projekte';
import {
  ATOM_NS,
  alleElemente,
  kinder,
  rfc822Lesen,
  RSS_ITEM_ELEMENTE,
  rssAusBaum,
  rssLesen,
  textVon,
  type RssGelesen,
  type XmlElement,
} from './rss-feed';
import { tags } from './sprachen';

/** Path of an article page without base: blog/<slug>/, not the target group pages under blog/zielgruppe/. */
const ARTIKELPFAD = /^blog\/(?!zielgruppe\/)[^/]+\/$/;
/** The same in English: en/blog/<slug>/, not the target group pages under en/blog/audience/. */
const ARTIKELPFAD_EN = /^en\/blog\/(?!audience\/)[^/]+\/$/;
const basis = (baseURL: string) => baseURL.replace(/\/?$/, '/');

// ---------------------------------------------------------------------------------------
// Articles from the frontmatter in src/content/blog and src/content/blog-en (files starting with "_" are templates)

const BLOG_QUELLEN: Record<Sprache, string> = {
  de: fileURLToPath(new URL('../../src/content/blog/', import.meta.url)),
  en: fileURLToPath(new URL('../../src/content/blog-en/', import.meta.url)),
};

interface ArtikelQuelle {
  datei: string;
  slug: string;
  title: string;
  description: string;
  /** "2026-10-22" */
  pubDate: string;
  /**
   * A draft as entwurf.mjs decides it, the one definition the blog collection, vite-bilder.mjs and check-site follow (so
   * "draft": true, draft : true and draft: True are drafts here as well).
   */
  draft: boolean;
}

/** A single-line YAML scalar: double-quoted, single-quoted or plain (comment removed). */
function yamlWert(roh: string, ort: string): string {
  const w = roh.trim();
  if (w.startsWith('"')) {
    const m = w.match(/^("(?:[^"\\]|\\.)*")\s*(?:#.*)?$/);
    if (!m) throw new Error(`${ort}: Wert nicht lesbar: ${w}`);
    return JSON.parse(m[1]);
  }
  if (w.startsWith("'")) {
    const m = w.match(/^'((?:[^']|'')*)'\s*(?:#.*)?$/);
    if (!m) throw new Error(`${ort}: Wert nicht lesbar: ${w}`);
    return m[1].replace(/''/g, "'");
  }
  if (w === '' || /^[>|]/.test(w)) throw new Error(`${ort}: mehrzeiliger Wert wird hier nicht gelesen`);
  return w.replace(/\s+#.*$/, '');
}

function artikelQuellen(sprache: Sprache = 'de'): ArtikelQuelle[] {
  const BLOG_QUELLE = BLOG_QUELLEN[sprache];
  const dateien = (dir: string): string[] =>
    readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? dateien(join(dir, n)) : [join(dir, n)]));
  return dateien(BLOG_QUELLE)
    .filter((d) => d.endsWith('.md') && !basename(d).startsWith('_'))
    .map((datei) => {
      const text = readFileSync(datei, 'utf8');
      const kopf = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      if (!kopf) throw new Error(`${datei}: kein Frontmatter`);
      const felder = new Map<string, string>();
      let letzter = '';
      for (const zeile of kopf[1].split(/\r?\n/)) {
        const m = zeile.match(/^([A-Za-z_][\w-]*):(.*)$/);
        if (m) {
          letzter = m[1];
          felder.set(m[1], m[2]);
        } else if (/^\s+\S/.test(zeile) && ['title', 'description', 'pubDate', 'slug'].includes(letzter))
          throw new Error(`${datei}: ${letzter} über mehrere Zeilen wird hier nicht gelesen`);
      }
      const wert = (k: string) => (felder.has(k) ? yamlWert(felder.get(k)!, `${datei} ${k}`) : undefined);
      const pubDate = wert('pubDate') ?? '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(pubDate)) throw new Error(`${datei}: pubDate ${pubDate} ist kein Datum`);
      return {
        datei,
        slug: wert('slug') ?? relative(BLOG_QUELLE, datei).split(sep).join('/').replace(/\.md$/, '').toLowerCase(),
        title: wert('title') ?? '',
        description: wert('description') ?? '',
        pubDate,
        draft: istEntwurf(frontmatterVon(text)),
      };
    });
}

// ---------------------------------------------------------------------------------------
// Feed, sitemap and blog overview

interface GeladenerFeed {
  status: number;
  typ: string;
  text: string;
  /** The document as the browser's DOMParser reads it. */
  baum: XmlElement;
  /** The same, read by the strict reader of the tests. */
  rss: RssGelesen;
}

/** The document as the browser's XML parser reads it, as an element tree; null with the error if it fails. */
async function domLesen(page: Page, xml: string): Promise<{ fehler: string | null; wurzel: XmlElement | null }> {
  return page.evaluate((text) => {
    // On a page of the site (the tests navigate between the feeds) Trusted Types are enforced (require-trusted-types-for
    // in the policy of docker/nginx.conf): parseFromString then takes TrustedHTML only, for XML as well. A policy of
    // this helper alone hands it the feed unchanged; not a default policy, so a sink the site's scripts feed a string
    // still throws (trusted-types.spec.ts). Where the browser has no Trusted Types, the string as it is.
    type Richtlinien = {
      createPolicy(name: string, regeln: { createHTML(s: string): string }): { createHTML(s: string): string };
    };
    const tt = (window as Window & { trustedTypes?: Richtlinien }).trustedTypes;
    const eingabe = tt ? tt.createPolicy('rss-feed-test-domparser', { createHTML: (s) => s }).createHTML(text) : text;
    const doc = new DOMParser().parseFromString(eingabe, 'application/xml');
    const fehler = doc.getElementsByTagNameNS('*', 'parsererror')[0];
    if (fehler) return { fehler: fehler.textContent ?? 'parsererror', wurzel: null };
    type Knoten = {
      name: string;
      lokal: string;
      ns: string;
      attrs: Record<string, string>;
      kinder: (Knoten | string)[];
    };
    const baum = (el: Element): Knoten => ({
      name: el.tagName,
      lokal: el.localName,
      ns: el.namespaceURI ?? '',
      attrs: Object.fromEntries([...el.attributes].map((a) => [a.name, a.value])),
      kinder: [...el.childNodes].flatMap((k): (Knoten | string)[] =>
        k.nodeType === Node.ELEMENT_NODE
          ? [baum(k as Element)]
          : k.nodeType === Node.TEXT_NODE || k.nodeType === Node.CDATA_SECTION_NODE
            ? [k.nodeValue ?? '']
            : [],
      ),
    });
    return { fehler: null, wurzel: baum(doc.documentElement) };
  }, xml);
}

/** /rss.xml (or /en/rss.xml): status, type, the bytes decoded as UTF-8 (fails on invalid UTF-8), parsed twice. */
async function feedLaden(request: APIRequestContext, page: Page, feedpfad = 'rss.xml'): Promise<GeladenerFeed> {
  const antwort = await request.get(feedpfad, { maxRedirects: 0 });
  expect(antwort.status(), `/${feedpfad}`).toBe(200);
  const text = new TextDecoder('utf-8', { fatal: true }).decode(await antwort.body());
  const dom = await domLesen(page, text);
  expect(dom.fehler, 'DOMParser').toBeNull();
  const rss = rssLesen(text);
  return { status: antwort.status(), typ: antwort.headers()['content-type'] ?? '', text, baum: dom.wurzel!, rss };
}

/** Absolute addresses of all pages in the sitemaps (the configured site address, not the test server). */
async function sitemapAdressen(request: APIRequestContext): Promise<string[]> {
  const index = await (await request.get('sitemap-index.xml')).text();
  const adressen: string[] = [];
  for (const [, sitemap] of index.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const text = await (await request.get(new URL(sitemap).pathname)).text();
    for (const [, seite] of text.matchAll(/<loc>([^<]+)<\/loc>/g)) adressen.push(seite.replace(/&amp;/g, '&'));
  }
  return adressen;
}

/** The address of the page with the path (without base) in the sitemap; fails if there is none. */
function ausSitemap(adressen: string[], relativ: string, baseURL: string): string {
  const treffer = adressen.filter((a) => ohneBasisPfad(a, baseURL) === relativ);
  expect(treffer, `/${relativ} in der Sitemap`).toHaveLength(1);
  return treffer[0];
}

/** An address of the configured site, on the test server (same path). */
const aufTestserver = (adresse: string, baseURL: string) => new URL(new URL(adresse).pathname, basis(baseURL)).href;

/** Article paths (without base) linked in the main content of the blog overview, in order. */
async function artikelDerUebersicht(page: Page, baseURL: string, sprache: Sprache = 'de'): Promise<string[]> {
  const uebersicht = sprache === 'en' ? 'en/blog/' : 'blog/';
  const muster = sprache === 'en' ? ARTIKELPFAD_EN : ARTIKELPFAD;
  const antwort = await page.goto(uebersicht);
  expect(antwort?.status(), `/${uebersicht}`).toBe(200);
  const hrefs = await page.locator('main a[href]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  return [...new Set(hrefs.map((h) => ohneBasisPfad(h, baseURL)).filter((p) => muster.test(p)))];
}

const sortiert = (liste: string[]) => [...liste].sort();
const istFeedLink = (l: Record<string, string>) =>
  (l.rel ?? '').toLowerCase().split(/\s+/).includes('alternate') && /^application\/rss\+xml$/i.test(l.type ?? '');

test.describe('RSS-Feed', () => {
  test('serves /rss.xml as a well-formed RSS 2.0 document in UTF-8 with XML declaration', async ({ request, page }) => {
    const feed = await feedLaden(request, page);
    expect(feed.typ).toMatch(/xml/);
    expect(feed.text.startsWith('<?xml '), JSON.stringify(feed.text.slice(0, 40))).toBe(true);
    expect(feed.rss.deklaration?.version).toBe('1.0');
    expect(feed.rss.deklaration?.encoding?.toUpperCase()).toBe('UTF-8');
    expect(feed.baum.lokal).toBe('rss');
    expect(feed.baum.ns).toBe('');
    expect(feed.baum.attrs.version).toBe('2.0');
    expect(kinder(feed.baum, 'channel')).toHaveLength(1);
    // the strict reader of the tests reads the same as the browser
    expect(rssAusBaum(feed.baum, feed.rss.deklaration)).toEqual(feed.rss);
  });

  test('names the channel "Funken & Stahl" with the & escaped, links the blog overview and itself absolutely, in de-DE', async ({
    request,
    page,
    baseURL,
  }) => {
    const feed = await feedLaden(request, page);
    const adressen = await sitemapAdressen(request);
    const start = ausSitemap(adressen, '', baseURL!);
    const roh = feed.text.match(/<channel>\s*<title>([^<]*)<\/title>/)?.[1];
    expect(roh, 'Kanaltitel im Quelltext').toMatch(/^Funken &(?:amp|#38|#x26); Stahl$/);
    expect(feed.rss.kanal.title).toBe(SEITENNAME);
    expect(feed.rss.kanal.link).toBe(ausSitemap(adressen, 'blog/', baseURL!));
    expect(feed.rss.kanal.language).toBe('de-DE');
    expect(feed.rss.kanal.description.trim()).not.toBe('');

    const selbst = feed.rss.kanal.atomLinks.filter((l) => l.rel === 'self');
    expect(selbst).toHaveLength(1);
    expect(selbst[0].type).toBe('application/rss+xml');
    expect(selbst[0].href).toBe(new URL('rss.xml', start).href);
    expect((await request.get(aufTestserver(selbst[0].href, baseURL!))).status(), selbst[0].href).toBe(200);
  });

  test('lists exactly the published German articles: the same as blog overview, sitemap and frontmatter, no draft, newest first', async ({
    request,
    page,
    baseURL,
  }) => {
    const feed = await feedLaden(request, page);
    const quellen = artikelQuellen();
    const veroeffentlicht = quellen.filter((q) => !q.draft).map((q) => `blog/${q.slug}/`);
    expect(veroeffentlicht.length, 'veröffentlichte Artikel').toBeGreaterThan(0);

    const imFeed = feed.rss.eintraege.map((e) => ohneBasisPfad(e.link, baseURL!));
    const inSitemap = (await sitemapAdressen(request))
      .map((a) => ohneBasisPfad(a, baseURL!))
      .filter((p) => ARTIKELPFAD.test(p));
    const inUebersicht = await artikelDerUebersicht(page, baseURL!);
    expect(new Set(imFeed).size, 'jeder Artikel einmal').toBe(imFeed.length);
    expect(sortiert(imFeed), 'Feed und Frontmatter').toEqual(sortiert(veroeffentlicht));
    expect(sortiert(imFeed), 'Feed und Sitemap').toEqual(sortiert(inSitemap));
    expect(sortiert(imFeed), 'Feed und Blog-Übersicht').toEqual(sortiert(inUebersicht));

    // no trace of a draft: neither its slug nor its title
    for (const entwurf of quellen.filter((q) => q.draft)) {
      const slug = new RegExp(
        `(?<![A-Za-z0-9_-])${entwurf.slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z0-9_-])`,
      );
      expect(feed.text, `Entwurf ${entwurf.slug}`).not.toMatch(slug);
      expect(
        feed.rss.eintraege.map((e) => e.title),
        `Entwurf ${entwurf.slug}`,
      ).not.toContain(entwurf.title);
    }

    // newest first
    const zeitpunkte = feed.rss.eintraege.map((e) => rfc822Lesen(e.pubDate).zeitpunkt);
    for (let i = 1; i < zeitpunkte.length; i += 1)
      expect(
        zeitpunkte[i],
        `${feed.rss.eintraege[i].title} nach ${feed.rss.eintraege[i - 1].title}`,
      ).toBeLessThanOrEqual(zeitpunkte[i - 1]);
  });

  test('gives each item title, absolute link answering 200, guid isPermaLink="true" equal to the link, the pubDate and description of the article, no full text', async ({
    request,
    page,
    baseURL,
  }) => {
    const feed = await feedLaden(request, page);
    const quellen = new Map(artikelQuellen().map((q) => [`blog/${q.slug}/`, q]));
    const eigeneSeite = new URL(ausSitemap(await sitemapAdressen(request), '', baseURL!)).origin;
    expect(feed.rss.eintraege.length).toBeGreaterThan(0);

    for (const e of feed.rss.eintraege) {
      await test.step(e.link, async () => {
        expect(URL.canParse(e.link), `${e.link} ist absolut`).toBe(true);
        expect(new URL(e.link).origin).toBe(eigeneSeite);
        const quelle = quellen.get(ohneBasisPfad(e.link, baseURL!));
        expect(quelle, `${e.link} gehört zu einem Artikel in src/content/blog`).toBeDefined();
        expect(e.title).toBe(quelle!.title);
        expect(e.description).toBe(quelle!.description);
        expect(rfc822Lesen(e.pubDate).datum, e.pubDate).toBe(quelle!.pubDate);
        expect(e.guid).toBe(e.link);
        expect(e.isPermaLink).toBe('true');
        expect((await request.get(aufTestserver(e.link, baseURL!), { maxRedirects: 0 })).status()).toBe(200);
        // only metadata elements of RSS 2.0, the required ones once each
        for (const name of e.elemente)
          expect(
            RSS_ITEM_ELEMENTE.map((n) => ` ${n}`),
            name,
          ).toContain(name);
        for (const pflicht of ['title', 'link', 'guid', 'pubDate', 'description'])
          expect(
            e.elemente.filter((n) => n === ` ${pflicht}`),
            pflicht,
          ).toHaveLength(1);
      });
    }
    expect(
      alleElemente(feed.baum)
        .filter((el) => el.lokal === 'encoded')
        .map((el) => el.name),
    ).toEqual([]);
  });

  test('every German page announces the feed exactly once, in the head, at rss.xml under the base path', async ({
    crawl,
    baseURL,
  }) => {
    const erwartet = new URL('rss.xml', basis(baseURL!)).href;
    const deutsche = htmlSeiten(crawl).filter((s) => spracheAusPfad(ohneBasisPfad(s.url, baseURL!)) === 'de');
    const pfade = deutsche.map((s) => ohneBasisPfad(s.url, baseURL!));
    for (const p of ['', 'blog/', 'vergleichstest/', 'impressum/']) expect(pfade, `/${p}`).toContain(p);
    expect(
      pfade.some((p) => ARTIKELPFAD.test(p)),
      'ein Artikel',
    ).toBe(true);
    expect(
      deutsche.map((s) => s.url),
      '404-Seite',
    ).toContain(crawl.unbekannt);

    const funde: string[] = [];
    for (const seite of deutsche) {
      const html = seite.text ?? '';
      const kopfEnde = html.search(/<\/head\s*>/i);
      const imKopf = tags(kopfEnde < 0 ? '' : html.slice(0, kopfEnde), 'link').filter(istFeedLink);
      const ueberall = tags(html, 'link').filter(istFeedLink);
      if (imKopf.length !== 1 || ueberall.length !== 1)
        funde.push(`${pfad(seite.url)}: ${imKopf.length} im Kopf, ${ueberall.length} insgesamt statt genau einem`);
      for (const l of ueberall) {
        const ziel = new URL(l.href ?? '', seite.url).href;
        if (ziel !== erwartet) funde.push(`${pfad(seite.url)}: href="${l.href}" führt zu ${ziel} statt ${erwartet}`);
      }
    }
    expect(funde).toEqual([]);
  });

  test('the German blog overview shows a visible link "RSS-Feed" to the feed', async ({ page, request, baseURL }) => {
    const antwort = await page.goto('blog/');
    expect(antwort?.status()).toBe(200);
    const link = page.getByRole('link', { name: 'RSS-Feed', exact: true });
    await expect(link).toHaveCount(1);
    await expect(link).toBeVisible();
    const ziel = await link.evaluate((a) => (a as HTMLAnchorElement).href);
    expect(ziel).toBe(new URL('rss.xml', basis(baseURL!)).href);
    const feed = await request.get(ziel, { maxRedirects: 0 });
    expect(feed.status()).toBe(200);
    expect(rssLesen(await feed.text()).kanal.title).toBe(SEITENNAME);
  });

  test('the feed names no foreign host: every address is on the site, except the Atom namespace name', async ({
    request,
    page,
    baseURL,
  }) => {
    const feed = await feedLaden(request, page);
    const eigeneSeite = new URL(ausSitemap(await sitemapAdressen(request), '', baseURL!)).origin;

    // every absolute address in the source text, wherever it stands
    const fremd = [...feed.text.matchAll(/\b[a-z][a-z0-9+.-]*:\/\/[^\s<>"']+/gi)]
      .map((m) => m[0])
      .filter((u) => !URL.canParse(u) || new URL(u).origin !== eigeneSeite);
    expect(fremd.filter((u) => u !== ATOM_NS)).toEqual([]);

    // the Atom address only as a namespace name, never as an address to fetch
    const funde: string[] = [];
    for (const el of alleElemente(feed.baum)) {
      if (el.ns !== '' && el.ns !== ATOM_NS) funde.push(`<${el.name}> im Namensraum ${el.ns}`);
      for (const [name, wert] of Object.entries(el.attrs)) {
        const istNamensraum = name === 'xmlns' || name.startsWith('xmlns:');
        if (istNamensraum && wert !== ATOM_NS) funde.push(`<${el.name}> ${name}="${wert}"`);
        if (
          !istNamensraum &&
          /^\s*(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(wert) &&
          new URL(wert, eigeneSeite).origin !== eigeneSeite
        )
          funde.push(`<${el.name}> ${name}="${wert}"`);
      }
      for (const k of el.kinder)
        if (typeof k === 'string' && /^\s*\/\//.test(k)) funde.push(`<${el.name}> Text ${JSON.stringify(k)}`);
    }
    expect(funde).toEqual([]);
    expect(textVon(feed.baum)).not.toContain(ATOM_NS);
  });
});

test.describe('RSS feed (English)', EIN_PROJEKT.en, () => {
  test('serves /en/rss.xml as well-formed RSS 2.0 in UTF-8: channel "Sparks & Steel" with the & escaped, the English blog overview, en-GB, itself as self link, no foreign host', async ({
    request,
    page,
    baseURL,
  }) => {
    const feed = await feedLaden(request, page, 'en/rss.xml');
    expect(feed.typ).toMatch(/xml/);
    expect(feed.text.startsWith('<?xml '), JSON.stringify(feed.text.slice(0, 40))).toBe(true);
    expect(feed.rss.deklaration?.encoding?.toUpperCase()).toBe('UTF-8');
    expect(feed.baum.lokal).toBe('rss');
    expect(feed.baum.attrs.version).toBe('2.0');
    expect(kinder(feed.baum, 'channel')).toHaveLength(1);
    expect(rssAusBaum(feed.baum, feed.rss.deklaration)).toEqual(feed.rss);

    const adressen = await sitemapAdressen(request);
    const start = ausSitemap(adressen, '', baseURL!);
    const roh = feed.text.match(/<channel>\s*<title>([^<]*)<\/title>/)?.[1];
    expect(roh, 'Kanaltitel im Quelltext').toMatch(/^Sparks &(?:amp|#38|#x26); Steel$/);
    expect(feed.rss.kanal.title).toBe(SEITENNAME_EN);
    expect(feed.rss.kanal.link).toBe(ausSitemap(adressen, 'en/blog/', baseURL!));
    expect(feed.rss.kanal.language).toBe('en-GB');
    expect(feed.rss.kanal.description.trim()).not.toBe('');
    const selbst = feed.rss.kanal.atomLinks.filter((l) => l.rel === 'self');
    expect(selbst).toHaveLength(1);
    expect(selbst[0].type).toBe('application/rss+xml');
    expect(selbst[0].href).toBe(new URL('en/rss.xml', start).href);

    const eigeneSeite = new URL(start).origin;
    const fremd = [...feed.text.matchAll(/\b[a-z][a-z0-9+.-]*:\/\/[^\s<>"']+/gi)]
      .map((m) => m[0])
      .filter((u) => u !== ATOM_NS && (!URL.canParse(u) || new URL(u).origin !== eigeneSeite));
    expect(fremd).toEqual([]);
  });

  test('lists exactly the published English articles, as source, English blog overview and sitemap, each with the values of its source, no draft, newest first; neither feed lists an article of the other language', async ({
    request,
    page,
    baseURL,
  }) => {
    const feed = await feedLaden(request, page, 'en/rss.xml');
    const quellen = artikelQuellen('en');
    const veroeffentlicht = quellen.filter((q) => !q.draft).map((q) => `en/blog/${q.slug}/`);
    expect(veroeffentlicht.length, 'veröffentlichte englische Artikel').toBeGreaterThan(0);

    const imFeed = feed.rss.eintraege.map((e) => ohneBasisPfad(e.link, baseURL!));
    const inSitemap = (await sitemapAdressen(request))
      .map((a) => ohneBasisPfad(a, baseURL!))
      .filter((p) => ARTIKELPFAD_EN.test(p));
    expect(new Set(imFeed).size, 'jeder Artikel einmal').toBe(imFeed.length);
    expect(sortiert(imFeed), 'Feed und Frontmatter').toEqual(sortiert(veroeffentlicht));
    expect(sortiert(imFeed), 'Feed und Sitemap').toEqual(sortiert(inSitemap));
    expect(sortiert(imFeed), 'Feed und englische Blog-Übersicht').toEqual(
      sortiert(await artikelDerUebersicht(page, baseURL!, 'en')),
    );

    const jeLink = new Map(quellen.map((q) => [`en/blog/${q.slug}/`, q]));
    const eigeneSeite = new URL(ausSitemap(await sitemapAdressen(request), '', baseURL!)).origin;
    for (const e of feed.rss.eintraege) {
      const quelle = jeLink.get(ohneBasisPfad(e.link, baseURL!));
      expect(quelle, `${e.link} gehört zu einem Artikel in src/content/blog-en`).toBeDefined();
      expect(new URL(e.link).origin).toBe(eigeneSeite);
      expect(e.title).toBe(quelle!.title);
      expect(e.description).toBe(quelle!.description);
      expect(rfc822Lesen(e.pubDate).datum, e.pubDate).toBe(quelle!.pubDate);
      expect(e.guid).toBe(e.link);
      expect(e.isPermaLink).toBe('true');
      expect((await request.get(aufTestserver(e.link, baseURL!), { maxRedirects: 0 })).status(), e.link).toBe(200);
    }
    const zeitpunkte = feed.rss.eintraege.map((e) => rfc822Lesen(e.pubDate).zeitpunkt);
    for (let i = 1; i < zeitpunkte.length; i += 1) expect(zeitpunkte[i]).toBeLessThanOrEqual(zeitpunkte[i - 1]);

    // no trace of an English draft: neither its slug nor its title
    for (const entwurf of quellen.filter((q) => q.draft)) {
      const slug = new RegExp(
        `(?<![A-Za-z0-9_-])${entwurf.slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z0-9_-])`,
      );
      expect(feed.text, `Entwurf ${entwurf.slug}`).not.toMatch(slug);
      expect(feed.rss.eintraege.map((e) => e.title)).not.toContain(entwurf.title);
    }

    // the German feed lists German articles only, the English feed English ones only
    const deutsch = await feedLaden(request, page);
    expect(
      deutsch.rss.eintraege.map((e) => ohneBasisPfad(e.link, baseURL!)).filter((p) => !ARTIKELPFAD.test(p)),
      'deutscher Feed: andere als deutsche Artikel',
    ).toEqual([]);
    expect(
      imFeed.filter((p) => !ARTIKELPFAD_EN.test(p)),
      'englischer Feed: andere als englische Artikel',
    ).toEqual([]);
  });

  test('every English page announces /en/rss.xml exactly once in the head (not the German feed), the English blog overview links it as "RSS feed"', async ({
    crawl,
    baseURL,
    page,
  }) => {
    // the German pages, with the German feed only, are checked above
    const erwartet = new URL('en/rss.xml', basis(baseURL!)).href;
    const englische = htmlSeiten(crawl).filter(
      (s) => s.status === 200 && spracheAusPfad(ohneBasisPfad(s.url, baseURL!)) === 'en',
    );
    const pfade = englische.map((s) => ohneBasisPfad(s.url, baseURL!));
    for (const p of ['en/', 'en/blog/', 'en/legal-notice/']) expect(pfade, `/${p}`).toContain(p);
    expect(
      pfade.some((p) => ARTIKELPFAD_EN.test(p)),
      'ein englischer Artikel',
    ).toBe(true);

    const funde: string[] = [];
    for (const seite of englische) {
      const html = seite.text ?? '';
      const kopfEnde = html.search(/<\/head\s*>/i);
      const imKopf = tags(kopfEnde < 0 ? '' : html.slice(0, kopfEnde), 'link').filter(istFeedLink);
      const ueberall = tags(html, 'link').filter(istFeedLink);
      if (imKopf.length !== 1 || ueberall.length !== 1)
        funde.push(`${pfad(seite.url)}: ${imKopf.length} im Kopf, ${ueberall.length} insgesamt statt genau einem`);
      for (const l of ueberall) {
        const ziel = new URL(l.href ?? '', seite.url).href;
        if (ziel !== erwartet) funde.push(`${pfad(seite.url)}: href="${l.href}" führt zu ${ziel} statt ${erwartet}`);
      }
    }
    expect(funde).toEqual([]);

    const antwort = await page.goto('en/blog/');
    expect(antwort?.status()).toBe(200);
    const link = page.getByRole('link', { name: 'RSS feed', exact: true });
    await expect(link).toHaveCount(1);
    await expect(link).toBeVisible();
    expect(await link.evaluate((a) => (a as HTMLAnchorElement).href)).toBe(erwartet);
  });
});
