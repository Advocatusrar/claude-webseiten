// The buttons of the start page heroes (src/pages/index.astro, src/pages/en/index.astro), rendered with synthetic
// collections, so that the rule of the English hero is checked in the cases the real articles do not show. Since the
// operator's decision of 29 December 2026 the first button is the primary one (class "knopf") and leads to the set
// finder ("Set finden" / "Find a set", set-finder/ and en/set-finder/), in both languages and whatever the collections
// hold; the second one, a secondary one ("knopf knopf-zweit"), leads to the how-to article ("feuerstahl-benutzen"). The
// English hero has that button only if the article has a published English translation (found by `original`, not by
// its own slug), leading to that translation, and leaves it out otherwise. It never links the German article instead.
// The last button, a secondary one too, leads to the comparison ("Gemessene Sets vergleichen" / "Compare measured
// sets"), in both languages and always. Since the same day the card „Dein Feuerstahl-Set“ / "Your ferro rod set"
// (section.dein-set, FunkenSet.astro) stands in the hero with its three links; outside it the hero has no link but these
// buttons. The German hero has all three, the second to the German article, whatever the collections hold: it does not
// look the article up (that it exists is the site check's job after the build, scripts/check-site.mjs, internal links).
// The browser tests (hero-wortlaut.spec.ts, hero-knoepfe.ts) check the buttons of the real pages against the real
// articles; what the links of the card say and where they lead: betreiber-bilder.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { collections } from '../../src/content.config';
import type { Artikel, ArtikelEn } from '../../src/lib/blog';
import { url } from '../../src/lib/url';
import StartEn from '../../src/pages/en/index.astro';
import StartDe from '../../src/pages/index.astro';

type Name = 'blog' | 'blog-en';

/** What getCollection gives for the articles: the synthetic collections a test sets (reset after each test). */
const stand = vi.hoisted(() => ({ sammlungen: {} as Partial<Record<'blog' | 'blog-en', readonly unknown[]>> }));

vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) =>
      name === 'blog' || name === 'blog-en'
        ? (stand.sammlungen[name] ?? []).filter((e) => !filter || filter(e))
        : echt.getCollection(name as never, filter as never),
  };
});

afterEach(() => {
  stand.sammlungen = {};
});

/** An entry as getCollection gives it: the data through the schema of the collection. */
function eintrag<S extends Name>(
  name: S,
  id: string,
  daten: { pubDate: string; draft?: boolean; original?: string },
): S extends 'blog' ? Artikel : ArtikelEn {
  const schema = collections[name].schema as unknown as { parse: (wert: unknown) => unknown };
  return {
    id,
    collection: name,
    body: 'Ein Absatz.',
    filePath: `src/content/${name}/${id}.md`,
    data: schema.parse({
      title: `Synthetischer Artikel ${id}`,
      description: 'Ein synthetischer Artikel für den Test der Knöpfe auf den Startseiten, lang genug für das Schema.',
      stand: '2026-11-01',
      themen: ['feuerstahl'],
      zielgruppen: ['einsteiger'],
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/quelle/', abgerufen: '2026-11-01' }],
      ...daten,
    }),
  } as unknown as S extends 'blog' ? Artikel : ArtikelEn;
}

/** The German articles of the hero buttons and one more, all published. */
const DEUTSCH = [
  eintrag('blog', 'feuerstahl-benutzen', { pubDate: '2026-11-20' }),
  eintrag('blog', 'striker-worauf-achten', { pubDate: '2026-11-10' }),
  eintrag('blog', 'anderer-artikel', { pubDate: '2026-11-05' }),
];

/**
 * Translations with slugs of their own (not the German ones), the striker one newer, so that neither the slug nor the
 * date order of the collection can stand in for the rule.
 */
const BENUTZEN_EN = eintrag('blog-en', 'using-it', { pubDate: '2026-12-01', original: 'feuerstahl-benutzen' });
const STRIKER_EN = eintrag('blog-en', 'striker-guide', { pubDate: '2026-12-03', original: 'striker-worauf-achten' });

const SITE_URL = 'https://www.example.org';
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
});

type Komponente = Parameters<AstroContainer['renderToString']>[0];

/** The element that starts at `von` (an opening tag of `name`), up to its own closing tag (nested ones counted). */
function element(html: string, von: number, name: string): string {
  const re = new RegExp(`<(/?)${name}\\b[^>]*>`, 'g');
  re.lastIndex = von;
  let tiefe = 0;
  for (let t = re.exec(html); t; t = re.exec(html)) {
    tiefe += t[1] ? -1 : 1;
    if (tiefe === 0) return html.slice(von, t.index + t[0].length);
  }
  throw new Error(`<${name}> from ${von} is not closed`);
}

/**
 * The links in the hero of a start page rendered with these collections: its paragraph of buttons, every link of the
 * hero outside the card „Dein Feuerstahl-Set“, and the number of links in the card (which stands in the hero once).
 */
async function hero(sprache: 'de' | 'en', blog: readonly unknown[], blogEn: readonly unknown[]) {
  stand.sammlungen = { blog, 'blog-en': blogEn };
  const html = await container.renderToString((sprache === 'en' ? StartEn : StartDe) as Komponente, {
    request: new Request(new URL(url(sprache === 'en' ? 'en/' : ''), SITE_URL)),
  });
  const von = html.search(/<section\b[^>]*\bclass="hero"/);
  expect(von, 'hero section').toBeGreaterThanOrEqual(0);
  const teil = element(html, von, 'section');
  const karten = [...teil.matchAll(/<section\b[^>]*\bclass="dein-set"/g)].map((m) => element(teil, m.index, 'section'));
  expect(karten, 'the card in the hero').toHaveLength(1);
  const ohneKarte = teil.replace(karten[0], '');
  const absatz = /<p\b[^>]*\bclass="hero-knoepfe"[^>]*>([\s\S]*?)<\/p>/.exec(teil);
  const text = (s: string) =>
    s
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  const links = (s: string) =>
    [...s.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attribute, inhalt]) => ({
      klasse: /\bclass="([^"]*)"/.exec(attribute)?.[1] ?? null,
      href: /\bhref="([^"]*)"/.exec(attribute)?.[1] ?? null,
      text: text(inhalt),
    }));
  return {
    absatz: absatz !== null,
    knoepfe: absatz ? links(absatz[1]) : [],
    alleLinks: links(ohneKarte),
    kartenLinks: links(karten[0]).length,
  };
}

/**
 * The first button is always the primary one (class "knopf") and leads to the set finder; the second one, a secondary
 * one ("knopf knopf-zweit"), leads to the how-to article and is left out in English while that article has no published
 * translation; the last one, secondary as well, leads to the comparison in both languages, always.
 */
const ERSTER = 'knopf';
const ZWEITER = 'knopf knopf-zweit';
const SETFINDER_EN = { text: 'Find a set', klasse: ERSTER, href: url('en/set-finder/') };
const BENUTZEN = { text: 'Using a ferro rod properly' };
const VERGLEICH_EN = { text: 'Compare measured sets', klasse: ZWEITER, href: url('en/comparison/') };
const SETFINDER_DE = { klasse: ERSTER, text: 'Set finden', href: url('set-finder/') };

describe('English start page hero: the set finder button first, one for the how-to article if it has a published translation, and the comparison button last', () => {
  it('translated: the set finder button, then the button to the translation (by original, not slug or date), then the comparison', async () => {
    const h = await hero('en', DEUTSCH, [STRIKER_EN, BENUTZEN_EN]);
    const erwartet = [SETFINDER_EN, { ...BENUTZEN, klasse: ZWEITER, href: url('en/blog/using-it/') }, VERGLEICH_EN];
    expect(h.knoepfe).toEqual(erwartet);
    expect(h.alleLinks, 'every link in the hero outside the card').toEqual(erwartet);
    expect(h.kartenLinks, 'links in the card').toBe(3);
  });

  // The striker guide has no button any more: its translation changes nothing. Without the translation of the how-to
  // article (none, or only a draft) only the set finder and the comparison buttons stand, and no link to a German page
  // comes in with them.
  it.each([
    [
      'only the how-to article',
      [BENUTZEN_EN],
      [SETFINDER_EN, { ...BENUTZEN, klasse: ZWEITER, href: url('en/blog/using-it/') }, VERGLEICH_EN],
    ],
    ['only the striker guide', [STRIKER_EN], [SETFINDER_EN, VERGLEICH_EN]],
    [
      'the how-to article only as a draft',
      [
        eintrag('blog-en', 'using-it', { pubDate: '2026-12-01', original: 'feuerstahl-benutzen', draft: true }),
        STRIKER_EN,
      ],
      [SETFINDER_EN, VERGLEICH_EN],
    ],
  ])('%s translated: as described', async (_, englisch, erwartet) => {
    const h = await hero('en', DEUTSCH, englisch);
    expect(h.knoepfe).toEqual(erwartet);
    expect(h.alleLinks, 'every link in the hero outside the card').toEqual(erwartet);
    expect(h.kartenLinks, 'links in the card').toBe(3);
  });

  it('none translated: the set finder and the comparison buttons only, and the hero links neither the German article nor an English slug that only looks like it', async () => {
    // An English article whose own slug is that of the German how-to article, but which translates another article.
    const tarnung = eintrag('blog-en', 'feuerstahl-benutzen', { pubDate: '2026-12-02', original: 'anderer-artikel' });
    for (const englisch of [[], [tarnung]]) {
      const h = await hero('en', DEUTSCH, englisch);
      expect(h.knoepfe).toEqual([SETFINDER_EN, VERGLEICH_EN]);
      expect(h.alleLinks, 'links in the hero outside the card').toEqual([SETFINDER_EN, VERGLEICH_EN]);
      expect(h.kartenLinks, 'links in the card').toBe(3);
    }
  });
});

describe('German start page hero: all three buttons, whatever the collections hold', () => {
  it.each([
    ['with the article and its translation', DEUTSCH, [BENUTZEN_EN, STRIKER_EN]],
    ['without any translation', DEUTSCH, []],
    // The page does not look the article up; that it exists is checked after the build (check-site.mjs). (Without
    // translations: an English article whose original is missing stops the build, src/lib/artikelpaare.ts.)
    ['without the article in the collection', [DEUTSCH[2]], []],
    ['with no article at all', [], []],
  ])('%s', async (_, blog, englisch) => {
    const h = await hero('de', blog, englisch);
    expect(h.knoepfe).toEqual([
      SETFINDER_DE,
      { klasse: ZWEITER, text: 'Feuerstahl richtig benutzen', href: url('blog/feuerstahl-benutzen/') },
      { klasse: ZWEITER, text: 'Gemessene Sets vergleichen', href: url('vergleichstest/') },
    ]);
    expect(h.alleLinks, 'every link in the hero outside the card').toEqual(h.knoepfe);
    expect(h.kartenLinks, 'links in the card').toBe(3);
  });
});
