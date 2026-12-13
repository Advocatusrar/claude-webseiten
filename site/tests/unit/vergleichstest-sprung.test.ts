// The jump link under the lead of the comparison pages (src/pages/vergleichstest.astro, src/pages/en/comparison.astro):
// "Zu den 13 gemessenen Sets" / "To the 13 measured sets", a secondary button (class "knopf knopf-zweit") in a
// paragraph of its own (class "kopf-sprung") right after the lead, before the photo of the head. It leads to the
// heading of the table of the sets (#sets, the h3 "Sets (13)" of Messdaten.astro). The number is the count of sets with
// measurements in the product files, not a fixed 13: with changed data (a set fewer, a set more) the link says the new
// count, and without a set with measurements (no products, or the set files without their measurements) there is no
// link, and no table to lead to either.
//
// Rendered with the Astro container from the real product files (read through the schema, as getCollection gives them;
// tests/unit/sammlungen.ts says why getCollection cannot read them in vitest) and from changed copies of them. The
// expected count is read from the raw files, not through src/lib/messdaten.ts. On the delivered pages, in the browser:
// in the first screen of a phone (390 × 844) right after loading, before the photo, its target once
// (tests/e2e/messdaten.spec.ts, the test on a small screen).
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import type { CollectionEntry } from 'astro:content';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { collections } from '../../src/content.config';
import type { Sprache } from '../../src/lib/sprache';
import { absoluteUrl, url } from '../../src/lib/url';
import Vergleichstest from '../../src/pages/vergleichstest.astro';
import Comparison from '../../src/pages/en/comparison.astro';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';

type Produkt = CollectionEntry<'produkte'>;
interface Schema {
  safeParse: (wert: unknown) => { success: boolean; data?: unknown; error?: { message: string } };
}
const SCHEMA = collections.produkte.schema as unknown as Schema;

const ORDNER = new URL('../../src/content/produkte/', import.meta.url);
/** The product files as the glob loader of the collection reads them: every .json whose name does not start with _. */
const DATEIEN = readdirSync(fileURLToPath(ORDNER))
  .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .sort();
const roh = (datei: string): Record<string, unknown> => JSON.parse(readFileSync(new URL(datei, ORDNER), 'utf8'));

/** The products as getCollection('produkte') gives them: the data through the schema, the id from the file name. */
function produkteAusDateien(): Produkt[] {
  return DATEIEN.map((datei) => {
    const geprueft = SCHEMA.safeParse(roh(datei));
    if (!geprueft.success) throw new Error(`src/content/produkte/${datei}: ${geprueft.error?.message}`);
    return { id: datei.replace(/\.json$/, ''), collection: 'produkte', data: geprueft.data } as unknown as Produkt;
  });
}

/** The sets with measurements in the raw product files: the count the link has to name. */
const SETS_IN_DATEIEN = DATEIEN.filter((d) => roh(d).kategorie === 'set' && roh(d).messungen).length;

/** What getCollection gives: the articles from their source files, the products from `stand.produkte` or the files. */
const stand = vi.hoisted(() => ({ produkte: undefined as unknown[] | undefined }));
vi.mock('astro:content', async (original) => {
  const { sammlungAusDateien } = await import('./sammlungen');
  return {
    ...(await original<typeof import('astro:content')>()),
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: unknown[] =
        name === 'blog' || name === 'blog-en'
          ? sammlungAusDateien(name)
          : name === 'produkte'
            ? (stand.produkte ?? produkteAusDateien())
            : [];
      return eintraege.filter((e) => !filter || filter(e));
    },
  };
});
afterEach(() => {
  stand.produkte = undefined;
});

const SEITEN = {
  de: { seite: Vergleichstest, pfad: '/vergleichstest/', link: (n: number) => `Zu den ${n} gemessenen Sets` },
  en: { seite: Comparison, pfad: '/en/comparison/', link: (n: number) => `To the ${n} measured sets` },
} as const;
const SPRACHEN = Object.keys(SEITEN) as Sprache[];

const ORIGIN = new URL(absoluteUrl('')).origin;
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: ORIGIN } });
});

/** The page of a language, rendered with the products of `produkte` (or the real files). */
async function rendern(sprache: Sprache, produkte?: Produkt[]): Promise<string> {
  stand.produkte = produkte;
  const s = SEITEN[sprache];
  return container.renderToString(s.seite, { request: new Request(new URL(url(s.pfad), ORIGIN)) });
}

/** The text of an HTML fragment: tags removed, character references decoded, whitespace collapsed. */
const text = (html: string) =>
  entitaeten(html.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();

/** The element starting with the first match of `start`, up to its matching end tag. */
function element(html: string, start: RegExp): string {
  const m = start.exec(html);
  expect(m, `${start}`).not.toBeNull();
  const name = /^<([a-z0-9]+)/i.exec(m![0])![1];
  const marke = new RegExp(`<(/?)${name}\\b[^>]*>`, 'gi');
  marke.lastIndex = m!.index;
  let tiefe = 0;
  for (let t = marke.exec(html); t; t = marke.exec(html)) {
    tiefe += t[1] ? -1 : 1;
    if (tiefe === 0) return html.slice(m!.index, t.index + t[0].length);
  }
  throw new Error(`no end of ${start}`);
}

/** Every element of the page with the attribute id="sets", as its tag name and text. */
const ziele = (html: string) =>
  [...html.matchAll(/<([a-z0-9]+)\b[^>]*\sid="sets"[^>]*>/gi)].map((m) => ({
    tag: m[1].toLowerCase(),
    text: text(element(html.slice(m.index), /^<[a-z0-9]+\b[^>]*>/i)),
  }));

/**
 * The head of the page and what the test looks at in it: every jump paragraph (class "kopf-sprung") of the whole page
 * with the attributes and texts of its links, every link to #sets of the page, the targets #sets, and the positions in
 * the head of the lead, of the jump paragraph and of the photo (its <picture>).
 */
function kopf(html: string) {
  const main = element(html, /<main\b[^>]*>/);
  const k = element(main, /<div\b[^>]*class="seiten-kopf-bild"[^>]*>/);
  const prose = element(k, /<div\b[^>]*class="prose"[^>]*>/);
  const absaetze = [...main.matchAll(/<p\b[^>]*class="kopf-sprung"[^>]*>/g)].map((m) =>
    element(main.slice(m.index), /^<p\b[^>]*>/),
  );
  return {
    absaetze: absaetze.map((p) => ({
      inKopfProse: prose.includes(p),
      links: [...p.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map(([a]) => ({ attr: tags(a, 'a')[0], text: text(a) })),
      text: text(p),
    })),
    nachSets: tags(html, 'a').filter((a) => a.href === '#sets').length,
    ziele: ziele(html),
    lage: {
      lead: k.search(/<p\b[^>]*class="lead"/),
      sprung: k.search(/<p\b[^>]*class="kopf-sprung"/),
      foto: k.search(/<picture\b/),
    },
  };
}

/** The classes of an element, sorted. */
const klassen = (attr: Record<string, string>) => (attr.class ?? '').split(/\s+/).filter(Boolean).sort();

/** The products of the files with changes: a set fewer, a set more, no products, no measurements. */
const ENTFERNT = 'set-bushmen-hardy-xl-optimiert';
const VORLAGE = 'set-ember-rock-xxl';
const FAELLE: { name: string; produkte: () => Produkt[]; sets: number }[] = [
  {
    // its rod and striker stay in the set "ab Werk", so the build does not stop for a rod or striker in no set
    name: `without ${ENTFERNT}`,
    produkte: () => produkteAusDateien().filter((p) => p.id !== ENTFERNT),
    sets: SETS_IN_DATEIEN - 1,
  },
  {
    name: `with a copy of ${VORLAGE} as a set of its own`,
    produkte: () => {
      const liste = produkteAusDateien();
      const kopie = structuredClone(liste.find((p) => p.id === VORLAGE)!);
      return [
        ...liste,
        { ...kopie, id: 'set-kopie', data: { ...kopie.data, name: 'Kopie eines Sets', name_en: 'Copy of a set' } },
      ];
    },
    sets: SETS_IN_DATEIEN + 1,
  },
];
const OHNE_SETS: { name: string; produkte: () => Produkt[] }[] = [
  { name: 'no products at all', produkte: () => [] },
  {
    // the set files are still products of the page (the general table), but none of them is a measured set
    name: 'the product files without their measurements',
    produkte: () =>
      produkteAusDateien().map((p) => {
        const ohne = structuredClone(p);
        delete (ohne.data as { messungen?: unknown }).messungen;
        return ohne;
      }),
  },
];

describe('jump link to the measured sets under the lead of the comparison page', () => {
  it('test data: the product files have sets with measurements; the changed data say other counts (control)', () => {
    expect(SETS_IN_DATEIEN).toBeGreaterThan(1);
    expect(produkteAusDateien().filter((p) => p.data.kategorie === 'set' && p.data.messungen)).toHaveLength(
      SETS_IN_DATEIEN,
    );
    for (const f of FAELLE)
      expect(
        f.produkte().filter((p) => p.data.kategorie === 'set' && p.data.messungen),
        f.name,
      ).toHaveLength(f.sets);
    for (const f of OHNE_SETS)
      expect(
        f.produkte().filter((p) => p.data.messungen),
        f.name,
      ).toHaveLength(0);
    expect(OHNE_SETS[1].produkte().filter((p) => p.data.kategorie === 'set').length, 'set products kept').toBe(
      DATEIEN.filter((d) => roh(d).kategorie === 'set').length,
    );
  });

  describe.each(SPRACHEN)('%s', (sprache) => {
    const soll = SEITEN[sprache].link;

    it('with the real product files: one secondary button after the lead, before the photo, with the count of the sets, to #sets, the h3 of the table', async () => {
      const k = kopf(await rendern(sprache));
      expect(k.absaetze).toEqual([
        {
          inKopfProse: true,
          links: [{ attr: expect.objectContaining({ href: '#sets' }), text: soll(SETS_IN_DATEIEN) }],
          text: soll(SETS_IN_DATEIEN),
        },
      ]);
      expect(klassen(k.absaetze[0].links[0].attr), 'classes of the link').toEqual(['knopf', 'knopf-zweit']);
      expect(k.nachSets, 'links to #sets on the page').toBe(1);
      expect(k.ziele, 'the target #sets: once, the heading of the table with the same count').toEqual([
        { tag: 'h3', text: `Sets (${SETS_IN_DATEIEN})` },
      ]);
      expect(k.lage.lead, 'lead in the head').toBeGreaterThanOrEqual(0);
      expect(k.lage.sprung, 'jump paragraph after the lead').toBeGreaterThan(k.lage.lead);
      expect(k.lage.foto, 'photo after the jump paragraph').toBeGreaterThan(k.lage.sprung);
    });

    it.each(FAELLE)('with changed data ($name): the link names the new count', async ({ produkte, sets }) => {
      const k = kopf(await rendern(sprache, produkte()));
      expect(k.absaetze.map((p) => p.links.map((a) => [a.attr.href, a.text]))).toEqual([[['#sets', soll(sets)]]]);
      expect(k.ziele).toEqual([{ tag: 'h3', text: `Sets (${sets})` }]);
    });

    it.each(OHNE_SETS)(
      'without a measured set ($name): no jump link, no link to #sets, no target',
      async ({ produkte }) => {
        const html = await rendern(sprache, produkte());
        const k = kopf(html);
        expect(k.lage.lead, 'the head with its lead is there (control)').toBeGreaterThanOrEqual(0);
        expect(k.lage.foto, 'the photo is there (control)').toBeGreaterThan(k.lage.lead);
        expect(k.absaetze, 'jump paragraphs').toEqual([]);
        expect(k.nachSets, 'links to #sets').toBe(0);
        expect(k.ziele, 'targets #sets').toEqual([]);
        expect(text(element(html, /<main\b[^>]*>/)), 'no wording of the link').not.toMatch(
          sprache === 'de' ? /gemessenen Sets/ : /measured sets/,
        );
      },
    );
  });
});
