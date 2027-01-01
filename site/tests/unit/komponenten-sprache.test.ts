// Components that behave per language, rendered with the Astro container at a German or an English
// address (docs/spec-englisch.md and site/CLAUDE.md, "Englische Fassung"):
// - Base.astro: hreflang alternates, og:locale:alternate and language switcher only for a page pair
//   where neither page is noindex (noindex, gegenstueckNoindex); with sprachwahlTrotzNoindex (the target group pages
//   kept out of search, operator's decision of 1 January 2027) such a pair keeps the switcher alone, still without
//   hreflang and og:locale:alternate, and a page without counterpart gets none; pairs are the named pages of SEITEN and the
//   articles and target groups of the content collections (src/lib/artikelpaare.ts), read here from the files
//   (tests/e2e/artikelquellen.ts), so a German article without English version has neither (checked with a synthetic
//   published German article added to the collection: since 1fdd7b5 every published German article is translated);
// - Ueberschriften.astro: table captions and table region names in the language of the page
//   ("Table: …" on English pages, "Tabelle: …" on German ones);
// - Verweis.astro: a link once the target is published in the language of the page, otherwise
//   plain, non-interactive text with "(coming soon)" that keeps its class.
// The articles of the collections come from their source files (sammlungen.ts, astro:content mocked below), not from
// Astro's data store, which vitest reads from .astro/data-store.json: missing on a fresh checkout, as old as the last
// `astro dev` in a working copy.
// The delivered pages are checked in tests/e2e/sprachen.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import Base from '../../src/layouts/Base.astro';
import Ueberschriften from '../../src/components/Ueberschriften.astro';
import Verweis from '../../src/components/Verweis.astro';
import { collections } from '../../src/content.config';
import { alleArtikel, type Artikel, type ArtikelEn } from '../../src/lib/blog';
import { SEITEN } from '../../src/lib/sprache';
import { absoluteUrl, url } from '../../src/lib/url';
import { paareAusSammlungen, veroeffentlichte } from '../e2e/artikelquellen';
import { htmlTextstellen } from '../e2e/ich-form';
import { deutscheStellen, tags } from '../e2e/sprachen';

/** Synthetic entries a test adds to the collections, after those of the source files; emptied after each test. */
const zusaetzlich = vi.hoisted(() => ({ blog: [] as unknown[], 'blog-en': [] as unknown[] }));

vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: Artikel | ArtikelEn) => unknown) =>
      name === 'blog' || name === 'blog-en'
        ? [
            ...(await (await import('./sammlungen')).getCollectionAusDateien(name, filter)),
            ...(zusaetzlich[name] as (Artikel | ArtikelEn)[]).filter((e) => !filter || filter(e)),
          ]
        : echt.getCollection(name as never, filter as never),
  };
});

afterEach(() => {
  zusaetzlich.blog.length = 0;
  zusaetzlich['blog-en'].length = 0;
});

/** A published German article (through the schema of the collection, as getCollection gives it) that no English article names. */
function deutscherArtikel(id: string): Artikel {
  const schema = collections.blog.schema as unknown as { parse: (wert: unknown) => unknown };
  return {
    id,
    collection: 'blog',
    body: 'Ein Absatz.',
    filePath: `src/content/blog/${id}.md`,
    data: schema.parse({
      title: 'Nur auf Deutsch',
      description: 'Ein veröffentlichter deutscher Artikel ohne englische Fassung, lang genug für das Schema.',
      pubDate: '2026-11-30',
      stand: '2026-11-30',
      themen: ['feuerstahl'],
      zielgruppen: ['outdoor'],
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/quelle/', abgerufen: '2026-11-30' }],
    }),
  } as unknown as Artikel;
}

const SITE_URL = 'https://www.example.org';
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
});

/** Request for a page path without base, through url() so a base path is respected. */
const anfrage = (pfad: string) => new Request(new URL(url(pfad), SITE_URL));

describe('Base: hreflang and language switcher', () => {
  const seite = (pfad: string, props: Record<string, unknown> = {}) =>
    container.renderToString(Base, {
      request: anfrage(pfad),
      props: { title: 'Titel', description: 'Beschreibung', ...props },
      slots: { default: '<h1>Titel</h1>' },
    });
  const alternates = (html: string) =>
    tags(html, 'link')
      .filter((l) => l.rel === 'alternate' && 'hreflang' in l)
      .map((l) => `${l.hreflang} ${l.href}`);
  const altLocale = (html: string) =>
    tags(html, 'meta')
      .filter((m) => m.property === 'og:locale:alternate')
      .map((m) => m.content);
  const sprachwahl = (html: string) =>
    tags(html, 'nav').filter((n) => n['aria-label'] === 'Sprache' || n['aria-label'] === 'Language');

  it('names both versions, x-default and the other locale on a page with an indexable counterpart, with the switcher', async () => {
    for (const pfad of ['impressum/', 'en/legal-notice/']) {
      const html = await seite(pfad);
      expect(alternates(html), pfad).toEqual([
        `de ${absoluteUrl('impressum/')}`,
        `en ${absoluteUrl('en/legal-notice/')}`,
        `x-default ${absoluteUrl('impressum/')}`,
      ]);
      expect(altLocale(html), pfad).toEqual([pfad.startsWith('en/') ? 'de_DE' : 'en_GB']);
      expect(sprachwahl(html), pfad).toHaveLength(1);
    }
  });

  it('has neither on a noindex page, even if it has a counterpart', async () => {
    const html = await seite('en/legal-notice/', { noindex: true });
    expect(tags(html, 'meta').some((m) => m.name === 'robots' && m.content === 'noindex')).toBe(true);
    expect(alternates(html)).toEqual([]);
    expect(altLocale(html)).toEqual([]);
    expect(sprachwahl(html)).toEqual([]);
  });

  it('has neither on the counterpart of a noindex page (gegenstueckNoindex), which stays indexable', async () => {
    const html = await seite('impressum/', { gegenstueckNoindex: true });
    expect(tags(html, 'link').filter((l) => l.rel === 'canonical')).toHaveLength(1);
    expect(alternates(html)).toEqual([]);
    expect(altLocale(html)).toEqual([]);
    expect(sprachwahl(html)).toEqual([]);
  });

  describe('sprachwahlTrotzNoindex: the switcher of a pair kept out of search', () => {
    /** The links of the switcher as "hreflang href", the current one marked. */
    const umschalter = (html: string) =>
      [...html.matchAll(/<nav\b[^>]*class="sprachwahl"[^>]*>([\s\S]*?)<\/nav>/g)].map((m) =>
        tags(m[1], 'a').map((a) => `${a.hreflang} ${a.href}${a['aria-current'] === 'page' ? ' current' : ''}`),
      );
    const kanonisch = (html: string) => tags(html, 'link').filter((l) => l.rel === 'canonical');
    const robots = (html: string) => tags(html, 'meta').filter((m) => m.name === 'robots');
    const PAAR = { de: 'blog/zielgruppe/outdoor/', en: 'en/blog/audience/outdoor/' };

    it('with noindex: the switcher to both versions, but noindex, no canonical, no hreflang and no other locale', async () => {
      for (const pfad of [PAAR.de, PAAR.en]) {
        const html = await seite(pfad, { noindex: true, sprachwahlTrotzNoindex: true });
        expect(robots(html), pfad).toEqual([{ name: 'robots', content: 'noindex' }]);
        expect(kanonisch(html), pfad).toEqual([]);
        expect(alternates(html), pfad).toEqual([]);
        expect(altLocale(html), pfad).toEqual([]);
        expect(umschalter(html), pfad).toEqual([
          [
            `de ${url(PAAR.de)}${pfad === PAAR.de ? ' current' : ''}`,
            `en ${url(PAAR.en)}${pfad === PAAR.en ? ' current' : ''}`,
          ],
        ]);
      }
    });

    it('with gegenstueckNoindex: the switcher, the canonical address, no hreflang and no other locale', async () => {
      const html = await seite(PAAR.en, { gegenstueckNoindex: true, sprachwahlTrotzNoindex: true });
      expect(robots(html)).toEqual([]);
      expect(kanonisch(html)).toHaveLength(1);
      expect(alternates(html)).toEqual([]);
      expect(altLocale(html)).toEqual([]);
      expect(umschalter(html)).toEqual([[`de ${url(PAAR.de)}`, `en ${url(PAAR.en)} current`]]);
    });

    it('on an indexable pair it changes nothing: hreflang, the other locale and the switcher as without it', async () => {
      for (const pfad of [PAAR.de, 'impressum/']) {
        const mit = await seite(pfad, { sprachwahlTrotzNoindex: true });
        const ohne = await seite(pfad);
        expect(alternates(mit), pfad).toHaveLength(3);
        expect(alternates(mit), pfad).toEqual(alternates(ohne));
        expect(altLocale(mit), pfad).toEqual(altLocale(ohne));
        expect(umschalter(mit), pfad).toEqual(umschalter(ohne));
        expect(umschalter(mit), pfad).toHaveLength(1);
      }
    });

    it('on a page without counterpart it adds no switcher', async () => {
      for (const pfad of ['gibt-es-nicht/', 'en/gibt-es-nicht/', 'blog/zielgruppe/hersteller/']) {
        const html = await seite(pfad, { noindex: true, sprachwahlTrotzNoindex: true });
        expect(umschalter(html), pfad).toEqual([]);
        expect(alternates(html), pfad).toEqual([]);
        expect(altLocale(html), pfad).toEqual([]);
      }
    });
  });

  it('names both versions and the other locale on both pages of every article and target group pair of the collections, with the switcher', async () => {
    const paare = paareAusSammlungen();
    // the first English article (ce6f1c2) and its target groups
    expect(paare.filter((p) => !p.en.startsWith('en/blog/audience/')).length, 'article pairs').toBeGreaterThan(0);
    expect(paare.filter((p) => p.en.startsWith('en/blog/audience/')).length, 'target group pairs').toBeGreaterThan(0);
    for (const paar of paare)
      for (const pfad of [paar.de, paar.en]) {
        const html = await seite(pfad);
        expect(alternates(html), pfad).toEqual([
          `de ${absoluteUrl(paar.de)}`,
          `en ${absoluteUrl(paar.en)}`,
          `x-default ${absoluteUrl(paar.de)}`,
        ]);
        expect(altLocale(html), pfad).toEqual([pfad.startsWith('en/') ? 'de_DE' : 'en_GB']);
        expect(sprachwahl(html), pfad).toHaveLength(1);
        const links = tags(html, 'a').filter((a) => a.hreflang !== undefined);
        expect(
          links.map((a) => `${a.hreflang} ${a.href}`),
          pfad,
        ).toEqual([`de ${url(paar.de)}`, `en ${url(paar.en)}`]);
      }
  });

  it('has neither on a page without counterpart: a German article without English version, an unknown path', async () => {
    // Since 1fdd7b5 every published German article of the source files has an English version, so the case gets its
    // own article in the collection; German articles of the source files without English version are checked as well.
    zusaetzlich.blog.push(deutscherArtikel('nur-auf-deutsch'));
    // the pages see it as a published German article (without it, the path would only be an unknown one)
    expect((await alleArtikel()).map((a) => a.id)).toContain('nur-auf-deutsch');
    const uebersetzt = new Set(paareAusSammlungen().map((p) => p.de));
    const ohne = [
      ...veroeffentlichte('de')
        .map((a) => `blog/${a.id}/`)
        .filter((p) => !uebersetzt.has(p)),
      'blog/nur-auf-deutsch/',
    ];
    for (const pfad of [...ohne, 'gibt-es-nicht/', 'en/gibt-es-nicht/']) {
      const html = await seite(pfad);
      expect(alternates(html), pfad).toEqual([]);
      expect(altLocale(html), pfad).toEqual([]);
      expect(sprachwahl(html), pfad).toEqual([]);
    }
  });
});

describe('Ueberschriften: tables in the language of the page', () => {
  const tabelle = (spalte: string) =>
    `<table><thead><tr><th>${spalte}</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table>`;
  const inhalt = (wort: string) =>
    `${tabelle('A')}<h2>Sizes</h2><p>${wort}: Rod sizes</p>${tabelle('B')}${tabelle('C')}`;
  const rendern = (pfad: string, wort: string) =>
    container.renderToString(Ueberschriften, {
      request: anfrage(pfad),
      props: { ab: 2 },
      slots: { default: inhalt(wort) },
    });
  const regionen = (html: string) =>
    tags(html, 'div')
      .filter((d) => d.role === 'region')
      .map((d) => d['aria-label'] ?? `caption ${d['aria-labelledby']}`);
  const captions = (html: string) =>
    [...html.matchAll(/<caption\b[^>]*>([\s\S]*?)<\/caption>/g)].map((m) => m[1].replace(/<[^>]+>/g, ''));

  it('takes "Table: …" as caption on English pages and names the other regions "Table: <heading>" and "Table <n>"', async () => {
    const html = await rendern('en/privacy/', 'Table');
    expect(captions(html)).toEqual(['Rod sizes']);
    expect(html).not.toContain('<p>Table:');
    expect(regionen(html)).toEqual(['Table 1', 'caption md-tabelle-2', 'Table: Sizes']);
    const deutsch = htmlTextstellen(html).flatMap(({ wo, text }) => deutscheStellen(text).map((f) => `${wo}: ${f}`));
    expect(deutsch).toEqual([]);
  });

  it('keeps "Tabelle: …" on German pages', async () => {
    const html = await rendern('datenschutz/', 'Tabelle');
    expect(captions(html)).toEqual(['Rod sizes']);
    expect(html).not.toContain('<p>Tabelle:');
    expect(regionen(html)).toEqual(['Tabelle 1', 'caption md-tabelle-2', 'Tabelle: Sizes']);
  });
});

describe('Ueberschriften: links on English pages to English articles and target group pages', () => {
  it('stay links when the page exists in English (from the collections), become "(coming soon)" otherwise', async () => {
    const [eigener] = veroeffentlichte('en');
    expect(eigener, 'a published English article').toBeDefined();
    const zielgruppe = paareAusSammlungen().find((p) => p.en.startsWith('en/blog/audience/'))!;
    const ziele = {
      artikel: `../${eigener.id}/`,
      markdown: `../${eigener.id}.md`,
      zielgruppe: url(zielgruppe.en),
      fehlt: '../not-translated-yet/',
      fehltMd: '../not-translated-yet.md',
      // a German target group id is no English address
      falscheId: `../audience/${zielgruppe.de.split('/').at(-2)}/`,
    };
    const inhalt = Object.entries(ziele)
      .map(([text, href]) => `<p><a href="${href}">${text}</a></p>`)
      .join('');
    const html = await container.renderToString(Ueberschriften, {
      request: anfrage(`en/blog/${eigener.id}/`),
      props: { ab: 2 },
      slots: { default: inhalt },
    });
    expect(
      tags(html, 'a').map((a) => a.href),
      'links',
    ).toEqual([ziele.artikel, ziele.markdown, ziele.zielgruppe]);
    const folgt = [...html.matchAll(/<span class="folgt">([^<]*)<\/span>/g)].map((m) => m[1]);
    expect(folgt).toEqual(['fehlt (coming soon)', 'fehltMd (coming soon)', 'falscheId (coming soon)']);
  });
});

describe('Verweis: link or "(coming soon)"', () => {
  const vorher = structuredClone(SEITEN.rechner);
  afterEach(() => {
    SEITEN.rechner = { ...vorher };
  });
  const verweis = (pfad: string, props: Record<string, unknown>, text = 'See the calculators') =>
    container.renderToString(Verweis, { request: anfrage(pfad), props, slots: { default: text } });

  it('is plain, non-interactive text with "(coming soon)" that keeps its class, while the page is not translated', async () => {
    delete SEITEN.rechner.en;
    const html = (await verweis('en/', { seite: 'rechner', class: 'knopf' })).trim();
    expect(html).toMatch(/^<span\b[^>]*>[^<]*<\/span>$/);
    const [span] = tags(html, 'span');
    expect(span.class.split(/\s+/).sort()).toEqual(['folgt', 'knopf']);
    // no link, no role, not focusable: nothing to click or tab to
    expect(Object.keys(span).sort()).toEqual(['class']);
    expect(
      html
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
    ).toBe('See the calculators (coming soon)');
  });

  it('is plain text with the class "folgt" only when no class is given', async () => {
    // llms.txt has no English version yet (SEITEN)
    expect(SEITEN.llms.en).toBeUndefined();
    const [span] = tags(await verweis('en/', { seite: 'llms' }, 'llms.txt'), 'span');
    expect(span).toEqual({ class: 'folgt' });
  });

  it('is a link with its class to the page in the language of the page once it exists there', async () => {
    expect(tags(await verweis('en/', { seite: 'datenschutz', class: 'knopf' }, 'Privacy'), 'a')).toEqual([
      { class: 'knopf', href: url('en/privacy/') },
    ]);
    expect(tags(await verweis('', { seite: 'rechner', class: 'knopf' }, 'Zu den Rechnern'), 'a')).toEqual([
      { class: 'knopf', href: url('rechner/') },
    ]);
    expect(tags(await verweis('en/', { seite: 'rechner', class: 'knopf' }), 'a')).toEqual([
      { class: 'knopf', href: url('en/calculators/') },
    ]);
  });

  it('becomes a link as soon as the target gets its English path in SEITEN', async () => {
    delete SEITEN.rechner.en;
    expect(await verweis('en/', { seite: 'rechner', class: 'knopf' })).toContain('coming soon');
    SEITEN.rechner.en = 'en/calculators/';
    const html = await verweis('en/', { seite: 'rechner', class: 'knopf' });
    expect(tags(html, 'a')).toEqual([{ class: 'knopf', href: url('en/calculators/') }]);
    expect(html).not.toContain('coming soon');
  });
});
