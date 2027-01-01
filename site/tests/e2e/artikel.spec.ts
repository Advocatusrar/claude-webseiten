// Articles as delivered.
// (1) Structured data: every article page carries exactly one BlogPosting node (not the more general Article) with
//     headline, datePublished and dateModified, matching what the page shows: the H1, article:published_time and
//     article:modified_time, and the dates of the meta line (operator's decision of 1 January 2027, .claude/rules/
//     artikel.md "Datumsanzeige"): „Veröffentlicht: <datePublished>“, „Aktualisiert: <dateModified>“ only if that is
//     later, then „Autor: …“ (English "Published", "Updated", "Author"), so each date once and the last one
//     dateModified; no "Stand" in it any more. Author and
//     publisher of that node are checked in seitenname.spec.ts and ich-form.spec.ts. The blog overview lists the
//     articles in blogPost and the target group pages in hasPart, both as BlogPosting with the values of the article
//     page. No page carries an Article node any more. English articles, the English blog overview and the English
//     target group pages (/en/blog/audience/<id>/) follow the same rules, each list with the articles of its language.
//     The sitemap gives every article page its dateModified as lastmod (article:modified_time of the page, the later of
//     updatedDate ?? stand and pubDate, zuletztGeaendert in src/lib/blog.ts) and no other page a lastmod. Which dates
//     the meta line, the footer and dateModified take from the front matter: tests/unit/artikel-datum.test.ts.
//     Every article list (ul.artikel-liste: „Neueste Artikel“ on the start pages, the blog overviews, the target group
//     pages, both languages) dates each entry „Veröffentlicht: <datePublished of its article>“ ("Published: …") and by
//     nothing else; on the start pages and the blog overviews the dates grow older from top to bottom. Exception
//     (operator's decision of 1 January 2027): on the target group pages with a fixed reading order (`zuerst`, today
//     only the beginners, LETZTES_DATUM) each entry shows only its last date, „Aktualisiert: <dateModified>“
//     ("Updated: …") if that is later than datePublished, otherwise „Veröffentlicht: <datePublished>“.
// (2) Internal links: every published article links in its text (div.prose; two of them when the title photo stands
//     between „Kurz gesagt“ and the rest, both counted) to at least two other pages of the site
//     that exist (rule of the skill neuer-blogartikel, section 5: "Mindestens zwei interne Links auf verwandte Artikel
//     oder Seiten"). Counted are distinct target pages; anchors on the article itself, links to articles that do not
//     exist yet (they appear as text with "(Artikel folgt)"), the "Weiterlesen" box, breadcrumbs and target group tags
//     do not count.
// Both read the HTML of the crawl (crawl.ts) and load no page. The HTML is the same in both projects, so they run in
// one project only.
import { expect } from '@playwright/test';
import { htmlSeiten, pfad, test, type Abruf } from './crawl';
import { NUR_DESKTOP_DUNKEL } from './projekte';

/** Path of an article page, German or English; target group pages are not articles. */
const ARTIKEL = /\/blog\/(?!zielgruppe\/|audience\/)[^/]+\/$/;
/** Target group pages: German /blog/zielgruppe/<id>/, English /en/blog/audience/<id>/. */
const ZIELGRUPPE = /\/blog\/(?:zielgruppe|audience)\/[^/]+\/$/;
/** An address or path under /en/blog/. */
const ENGLISCH = /\/en\/blog\//;
const UEBERSICHT = /\/blog\/$/;
const LD = /<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi;
const DATUM = /^\d{4}-\d{2}-\d{2}$/;

type Knoten = Record<string, unknown>;

/** The labels of the meta line and of the date in the article lists, per language, written out. */
const WOERTER = {
  de: { veroeffentlicht: 'Veröffentlicht', aktualisiert: 'Aktualisiert', autor: 'Autor' },
  en: { veroeffentlicht: 'Published', aktualisiert: 'Updated', autor: 'Author' },
} as const;
/**
 * Target group pages with a fixed reading order (`zuerst` in ZIELGRUPPEN, written out; that only the beginners have one:
 * tests/unit/zielgruppen-reihenfolge.test.ts): each entry shows only its last date.
 */
const LETZTES_DATUM = ['/blog/zielgruppe/einsteiger/', '/en/blog/audience/beginners/'];
/** Pages whose article list is sorted newest first: the start pages („Neueste Artikel“) and the blog overviews. */
const NEUESTE_ZUERST = /^\/(?:en\/)?(?:blog\/)?$/;

/** The elements of a name whose opening tag matches `start`, each up to its own closing tag (not nested in each other). */
function elemente(html: string, start: RegExp, name: string): string[] {
  const funde: string[] = [];
  const auf = new RegExp(start.source, 'g');
  for (let m = auf.exec(html); m; m = auf.exec(html)) {
    const tags = new RegExp(`<(/?)${name}\\b[^>]*>`, 'g');
    tags.lastIndex = m.index;
    let tiefe = 0;
    let ende = html.length;
    for (let t = tags.exec(html); t; t = tags.exec(html)) {
      tiefe += t[1] ? -1 : 1;
      if (tiefe === 0) {
        ende = t.index + t[0].length;
        break;
      }
    }
    funde.push(html.slice(m.index, ende));
    auf.lastIndex = ende;
  }
  return funde;
}

/** All objects in a JSON-LD value, also nested ones. */
function knoten(wert: unknown): Knoten[] {
  if (Array.isArray(wert)) return wert.flatMap(knoten);
  if (wert === null || typeof wert !== 'object') return [];
  return [wert as Knoten, ...Object.values(wert).flatMap(knoten)];
}

const jsonLd = (a: Abruf): Knoten[] => [...(a.text ?? '').matchAll(LD)].flatMap((m) => knoten(JSON.parse(m[1])));
const hatTyp = (k: Knoten, typ: string) => [k['@type']].flat().includes(typ);

/** Text of an HTML fragment: tags removed, entities decoded once, whitespace collapsed. */
const text = (html: string) =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * The elements <div class="prose"> … </div> of an article page, nested divs included, one after the other; '' if there
 * is none. The text is one such element, or two when the title photo stands between „Kurz gesagt“ and the rest
 * (bilder.spec.ts).
 */
function prosa(html: string): string {
  const teile: string[] = [];
  const auf = /<div class="prose">/g;
  for (let start = auf.exec(html); start; start = auf.exec(html)) {
    const tags = /<\/?div\b[^>]*>/g;
    tags.lastIndex = start.index;
    let tiefe = 0;
    let ende = html.length;
    for (let m = tags.exec(html); m; m = tags.exec(html)) {
      tiefe += m[0].startsWith('</') ? -1 : 1;
      if (tiefe === 0) {
        ende = m.index;
        break;
      }
    }
    teile.push(html.slice(start.index, ende));
    auf.lastIndex = ende;
  }
  return teile.join('\n');
}

test.describe('Articles', { tag: NUR_DESKTOP_DUNKEL }, () => {
  test('articles are BlogPosting with headline and dates of the page, also in the blog overview and on the target group pages; no Article node', async ({
    crawl,
  }) => {
    const seiten = htmlSeiten(crawl);
    const artikel = seiten.filter((a) => a.status === 200 && ARTIKEL.test(pfad(a.url)));
    test.skip(
      artikel.length === 0,
      'Noch keine Artikel veröffentlicht: es gibt noch kein BlogPosting-JSON-LD zu prüfen.',
    );

    // the BlogPosting of each article page, by path
    const postings = new Map<string, Knoten>();
    for (const seite of artikel) {
      const p = pfad(seite.url);
      const html = seite.text ?? '';
      const posting = jsonLd(seite).filter((k) => hatTyp(k, 'BlogPosting'));
      expect(posting, `${p}: BlogPosting-Knoten`).toHaveLength(1);
      const { headline, datePublished, dateModified, url } = posting[0];
      const meta = (name: string) =>
        html.match(new RegExp(`<meta\\b[^>]*property="article:${name}"[^>]*content="([^"]*)"`))?.[1];
      const zeile = html.match(/<p class="meta">([\s\S]*?)<\/p>/)?.[1] ?? '';
      const daten = [...zeile.matchAll(/<time\b[^>]*datetime="([^"]+)"/g)].map((m) => m[1]);
      // the meta line: published, updated only if later, author; each date once, in this order
      const l = WOERTER[ENGLISCH.test(p) ? 'en' : 'de'];
      const aktualisiert = typeof dateModified === 'string' && dateModified > String(datePublished);
      expect(daten, `${p}: Daten der Meta-Zeile`).toEqual(
        aktualisiert ? [datePublished, dateModified] : [datePublished],
      );
      expect(text(zeile), `${p}: Meta-Zeile`).toMatch(
        new RegExp(
          `^${l.veroeffentlicht}: [^·]+ ${aktualisiert ? `· ${l.aktualisiert}: [^·]+ ` : ''}· ${l.autor}: [^·]+$`,
        ),
      );
      expect(
        { headline, datePublished, dateModified, url: typeof url === 'string' ? pfad(url) : url },
        `${p}: BlogPosting passt zur Seite`,
      ).toEqual({
        headline: text(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? ''),
        datePublished: meta('published_time'),
        dateModified: meta('modified_time'),
        url: p,
      });
      expect(headline, `${p}: headline`).toMatch(/\S/);
      expect(datePublished, `${p}: datePublished`).toMatch(DATUM);
      expect(dateModified, `${p}: dateModified`).toMatch(DATUM);
      expect(daten.at(-1), `${p}: letztes Datum der Meta-Zeile`).toBe(dateModified);
      expect(dateModified! >= datePublished!, `${p}: dateModified ${dateModified} vor ${datePublished}`).toBe(true);
      postings.set(p, posting[0]);
    }

    // the lists: every entry is a BlogPosting with the values of the article page
    const kurz = (k: Knoten) => ({
      '@type': k['@type'],
      headline: k.headline,
      url: typeof k.url === 'string' ? pfad(k.url) : k.url,
    });
    const uebersicht = seiten.filter((a) => UEBERSICHT.test(pfad(a.url)));
    expect(uebersicht.length, 'Blog-Übersicht').toBeGreaterThan(0);
    for (const seite of uebersicht) {
      const p = pfad(seite.url);
      const blog = jsonLd(seite).filter((k) => 'blogPost' in k);
      expect(blog, `${p}: Knoten mit blogPost`).toHaveLength(1);
      const eintraege = blog[0].blogPost as Knoten[];
      const erwartet = [...postings]
        .filter(([a]) => a.startsWith(p))
        .map(([, k]) => ({ ...kurz(k), datePublished: k.datePublished, dateModified: k.dateModified }));
      expect(
        eintraege.map((k) => ({ ...kurz(k), datePublished: k.datePublished, dateModified: k.dateModified })),
        `${p}: blogPost`,
      ).toEqual(expect.arrayContaining(erwartet));
      expect(eintraege, `${p}: blogPost`).toHaveLength(erwartet.length);
    }

    let teile = 0;
    let teileEn = 0;
    for (const seite of seiten.filter((a) => a.status === 200 && ZIELGRUPPE.test(pfad(a.url)))) {
      const p = pfad(seite.url);
      for (const k of jsonLd(seite).filter((n) => 'hasPart' in n)) {
        for (const teil of k.hasPart as Knoten[]) {
          teile += 1;
          const ziel = postings.get(typeof teil.url === 'string' ? pfad(teil.url) : '');
          expect(ziel, `${p}: hasPart ${JSON.stringify(teil.url)} ist kein Artikel`).toBeDefined();
          expect(kurz(teil), `${p}: hasPart`).toEqual(kurz(ziel!));
          // an article of the language of the page
          expect(
            ENGLISCH.test(String(teil.url)),
            `${p}: hasPart ${JSON.stringify(teil.url)} in der Sprache der Seite`,
          ).toBe(ENGLISCH.test(p));
          if (ENGLISCH.test(p)) teileEn += 1;
        }
      }
    }
    expect(teile, 'hasPart-Einträge auf den Zielgruppenseiten').toBeGreaterThan(0);
    // English target group pages exist once an English article is published, and list it
    if ([...postings.keys()].some((x) => ENGLISCH.test(x)))
      expect(teileEn, 'hasPart-Einträge auf den englischen Zielgruppenseiten').toBeGreaterThan(0);

    // no page carries the general type Article any more
    const funde = seiten.flatMap((s) =>
      jsonLd(s)
        .filter((k) => hatTyp(k, 'Article'))
        .map((k) => `${pfad(s.url)}: ${JSON.stringify(k).slice(0, 80)}`),
    );
    expect(funde, 'Article-Knoten').toEqual([]);
  });

  test('every article list dates each entry by the publication date of its article alone, the pages with a fixed reading order by its last date; newest first on the start pages and the blog overviews', async ({
    crawl,
  }) => {
    const seiten = htmlSeiten(crawl).filter((a) => a.status === 200);
    const meta = (html: string, name: string) =>
      html.match(new RegExp(`<meta\\b[^>]*property="article:${name}"[^>]*content="([^"]*)"`))?.[1];
    // the publication and the modification date of each article page, by path
    const artikelDaten = new Map(
      seiten
        .filter((a) => ARTIKEL.test(pfad(a.url)))
        .map((a) => [
          pfad(a.url),
          { veroeffentlicht: meta(a.text ?? '', 'published_time'), geaendert: meta(a.text ?? '', 'modified_time') },
        ]),
    );
    test.skip(artikelDaten.size === 0, 'Noch keine Artikel veröffentlicht.');
    const funde: string[] = [];
    const mitListe: string[] = [];
    for (const seite of seiten) {
      const p = pfad(seite.url);
      const listen = elemente(seite.text ?? '', /<ul\b[^>]*\bclass="artikel-liste"[^>]*>/, 'ul');
      if (listen.length === 0) continue;
      mitListe.push(p);
      const l = WOERTER[/^\/en\//.test(p) ? 'en' : 'de'];
      const letztes = LETZTES_DATUM.includes(p);
      for (const liste of listen) {
        const daten: string[] = [];
        // each entry: the link of its title and its date line (the target group tags after it are lists of their own)
        for (const li of elemente(liste.slice(liste.indexOf('>') + 1), /<li\b[^>]*>/, 'li')) {
          const ziel = li.match(/<h[23]\b[^>]*>\s*<a\b[^>]*href="([^"]*)"/)?.[1];
          const zeile = elemente(li, /<p\b[^>]*\bclass="meta"[^>]*>/, 'p')[0] ?? '';
          const zeiten = [...zeile.matchAll(/<time\b[^>]*datetime="([^"]+)"/g)].map((m) => m[1]);
          const artikel = ziel === undefined ? undefined : artikelDaten.get(new URL(ziel, seite.url).pathname);
          if (artikel?.veroeffentlicht === undefined || (letztes && artikel.geaendert === undefined)) {
            funde.push(`${p}: Eintrag ${ziel} ohne Artikelseite mit article:published_time und modified_time`);
            continue;
          }
          // the last date: dateModified (article:modified_time) if it is later than the publication
          const spaeter = letztes && artikel.geaendert! > artikel.veroeffentlicht;
          const erwartet = spaeter ? artikel.geaendert! : artikel.veroeffentlicht;
          const wort = spaeter ? l.aktualisiert : l.veroeffentlicht;
          if (JSON.stringify(zeiten) !== JSON.stringify([erwartet]))
            funde.push(`${p}: ${ziel}: Daten ${JSON.stringify(zeiten)} statt [${erwartet}]`);
          if (
            !text(zeile).startsWith(`${wort}: `) ||
            text(zeile).includes(spaeter ? l.veroeffentlicht : l.aktualisiert) ||
            /Stand|Last checked/.test(text(zeile))
          )
            funde.push(`${p}: ${ziel}: Datumszeile „${text(zeile)}“`);
          daten.push(zeiten[0]);
        }
        if (daten.length === 0) funde.push(`${p}: Artikelliste ohne Einträge`);
        if (NEUESTE_ZUERST.test(p) && JSON.stringify(daten) !== JSON.stringify([...daten].sort().reverse()))
          funde.push(`${p}: Daten nicht von oben nach unten älter: ${daten.join(', ')}`);
      }
    }
    expect(funde).toEqual([]);
    expect(
      LETZTES_DATUM.filter((x) => mitListe.includes(x)),
      'Zielgruppenseiten mit fester Lesereihenfolge',
    ).toEqual(LETZTES_DATUM);
    // the lists were found: both start pages, both blog overviews and target group pages of both languages
    for (const [was, muster] of [
      ['Startseiten', /^\/(?:en\/)?$/],
      ['Blog-Übersichten', /^\/(?:en\/)?blog\/$/],
      ['deutsche Zielgruppenseiten', /^\/blog\/zielgruppe\//],
      ['englische Zielgruppenseiten', /^\/en\/blog\/audience\//],
    ] as const)
      expect(mitListe.filter((p) => muster.test(p)).length, `Artikellisten auf ${was}`).toBeGreaterThan(
        was.startsWith('Start') || was.startsWith('Blog') ? 1 : 0,
      );
  });

  test('the sitemap gives each article page its dateModified as lastmod, and no other page a lastmod', async ({
    crawl,
  }) => {
    const artikel = htmlSeiten(crawl).filter((a) => a.status === 200 && ARTIKEL.test(pfad(a.url)));
    test.skip(artikel.length === 0, 'Noch keine Artikel veröffentlicht.');
    // the page sitemaps (not the index) as the crawl fetched them: path of each <loc> with its <lastmod>, if any
    const eintraege = new Map<string, string | undefined>();
    for (const karte of crawl.abrufe.filter((a) => /<urlset\b/.test(a.text ?? '')))
      for (const [, url] of (karte.text ?? '').matchAll(/<url>([\s\S]*?)<\/url>/g)) {
        const loc = url.match(/<loc>([^<]+)<\/loc>/)?.[1];
        expect(loc, `${pfad(karte.url)}: <url> ohne <loc>`).toBeDefined();
        eintraege.set(pfad(loc!), url.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]);
      }
    expect(eintraege.size, 'Einträge der Sitemaps').toBeGreaterThan(0);

    const funde: string[] = [];
    for (const seite of artikel) {
      const p = pfad(seite.url);
      const html = seite.text ?? '';
      // article:modified_time, which the test above finds equal to dateModified and to the last date of the meta line
      const geaendert = html.match(/<meta\b[^>]*property="article:modified_time"[^>]*content="([^"]*)"/)?.[1];
      expect(geaendert, `${p}: article:modified_time`).toBeDefined();
      expect(eintraege.has(p), `${p}: in der Sitemap`).toBe(true);
      const lastmod = eintraege.get(p);
      // a day (2026-12-04) or a moment of that day in UTC (2026-12-04T00:00:00.000Z, as @astrojs/sitemap writes it)
      if (
        lastmod === undefined ||
        !/^\d{4}-\d{2}-\d{2}(T00:00:00(\.000)?Z)?$/.test(lastmod) ||
        lastmod.slice(0, 10) !== geaendert
      )
        funde.push(`${p}: lastmod ${lastmod} statt ${geaendert}`);
    }
    const artikelPfade = new Set(artikel.map((a) => pfad(a.url)));
    for (const [p, lastmod] of eintraege)
      if (!artikelPfade.has(p) && lastmod !== undefined)
        funde.push(`${p}: lastmod ${lastmod} auf einer Seite ohne Artikel`);
    expect(funde).toEqual([]);
  });

  test('every published article links in its text to at least two other existing pages of the site', async ({
    crawl,
  }) => {
    const artikel = htmlSeiten(crawl).filter((a) => a.status === 200 && ARTIKEL.test(pfad(a.url)));
    test.skip(artikel.length === 0, 'Noch keine Artikel veröffentlicht.');
    const vorhanden = new Set(crawl.abrufe.filter((a) => a.status === 200).map((a) => pfad(a.url)));

    const zuWenig: string[] = [];
    for (const seite of artikel) {
      const p = pfad(seite.url);
      const html = prosa(seite.text ?? '');
      expect(html, `${p}: Artikeltext (div.prose)`).toMatch(/<p\b/);
      // the site address of the absolute links in the page (canonical), mapped like the crawl does
      const eigene = new URL(seite.text?.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? seite.url).origin;
      const ziele = new Set<string>();
      for (const [, href] of html.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)) {
        const u = new URL(text(href), seite.url);
        if (u.origin !== new URL(seite.url).origin && u.origin !== eigene) continue;
        if (u.pathname === p || !vorhanden.has(u.pathname)) continue;
        ziele.add(u.pathname);
      }
      if (ziele.size < 2) zuWenig.push(`${p}: ${ziele.size} (${[...ziele].join(', ')})`);
    }
    expect(zuWenig, 'Artikel mit weniger als zwei internen Links im Text').toEqual([]);
  });
});
