// The product table of the comparison pages and what the pages for parents derive from it (src/lib/messdaten.ts):
// - produkttabelle(): the products with a test of their own (with or without measurements) and those without
//   measurements, in the order given, as the same objects; products with measurements only are left out (they are in
//   the three measurement tables); the list given is not changed;
// - kinderEignungGemessenerInTabelle(): true only if a product in that table that has measurements (a measured product
//   with a test of its own) has a value other than "ungeprueft" for children; a product with measurements only, one
//   without measurements and one with a test of its own but without measurements do not count, whatever their value;
// - both comparison pages list in their product table exactly the products of the filter they had inline before
//   (commit ca37c39, `eigenerTest || !messungen`), written out here for a mix of products: by name in the order of the
//   language, each with its value in the column "Kinderfreundlich" / "Child-friendly"; with the real product files
//   (measurements only, messdaten.test.ts) there is no product table.
// The pages "Nach dem Feuerkurs" / "After the fire-lighting course", whose sentence on the sets switches on it:
// nach-dem-feuerkurs.test.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { kinderEignungGemessenerInTabelle, produkttabelle } from '../../src/lib/messdaten';
import { url } from '../../src/lib/url';
import Comparison from '../../src/pages/en/comparison.astro';
import Vergleichstest from '../../src/pages/vergleichstest.astro';
import { produkteAusDateien, type Produkt } from './produktquellen';

/** What getCollection gives for the products: the real files, or what a test sets (reset after each test). */
const stand = vi.hoisted(() => ({ produkte: undefined as readonly unknown[] | undefined }));

vi.mock('astro:content', async (original) => {
  const { sammlungAusDateien } = await import('./sammlungen');
  return {
    ...(await original<typeof import('astro:content')>()),
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: readonly unknown[] =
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

type Eignung = 'ja' | 'nein' | 'eingeschraenkt' | 'ungeprueft';

/** The measurements of a real set, for synthetic products that have measurements. */
const MESSUNGEN = (() => {
  const p = produkteAusDateien().find((x) => x.id === 'set-light-my-fire-army');
  expect(p?.data.messungen, 'measurements of set-light-my-fire-army').toBeDefined();
  return p!.data.messungen;
})();
const TEST = {
  getestet_am: new Date('2026-12-01T00:00:00Z'),
  tester: 'Test Person',
  gemessen: { laenge_mm: 100 },
  bewertung: { funken: 4 },
};

/** A synthetic product: with measurements and/or a test of its own or neither, and its value for children. */
function produkt(
  id: string,
  { messungen = false, test = false, kinder = 'ungeprueft' }: { messungen?: boolean; test?: boolean; kinder?: Eignung },
): Produkt {
  return {
    id,
    collection: 'produkte',
    data: {
      name: id,
      kategorie: 'set',
      herstellerangaben: {},
      linkshaender: 'ungeprueft',
      kinderfreundlich: kinder,
      ...(messungen ? { messungen: structuredClone(MESSUNGEN) } : {}),
      ...(test ? { eigenerTest: structuredClone(TEST) } : {}),
    },
  } as unknown as Produkt;
}

describe('produkttabelle()', () => {
  it('keeps the products with a test of their own and those without measurements, in the given order, as the same objects; leaves out those with measurements only', () => {
    const liste = [
      produkt('nur-messungen-1', { messungen: true }),
      produkt('getestet-gemessen', { messungen: true, test: true }),
      produkt('nur-hersteller', {}),
      produkt('nur-messungen-2', { messungen: true, kinder: 'ja' }),
      produkt('getestet-ohne-messungen', { test: true }),
    ];
    const vorher = [...liste];
    const tabelle = produkttabelle(liste);
    expect(tabelle.map((p) => p.id)).toEqual(['getestet-gemessen', 'nur-hersteller', 'getestet-ohne-messungen']);
    expect(tabelle[0]).toBe(liste[1]);
    expect(tabelle[1]).toBe(liste[2]);
    expect(tabelle[2]).toBe(liste[4]);
    expect(liste, 'the list given is unchanged').toEqual(vorher);
  });

  it('no products, or measurements only: an empty table', () => {
    expect(produkttabelle([])).toEqual([]);
    expect(
      produkttabelle([produkt('a', { messungen: true }), produkt('b', { messungen: true, kinder: 'ja' })]),
    ).toEqual([]);
  });
});

describe('kinderEignungGemessenerInTabelle()', () => {
  const MIT_WERT: Eignung[] = ['ja', 'nein', 'eingeschraenkt'];

  it('no products, or the real product files (rated products have measurements only, so they are not in the table): false', () => {
    expect(kinderEignungGemessenerInTabelle([])).toBe(false);
    const echt = produkteAusDateien();
    expect(echt.length).toBeGreaterThan(0);
    // The operator's ratings (since 13 December 2026, the Beast 8 set "ja" among them) are on products with measurements
    // and without a test of their own: the product table lists none of them, so their values do not count.
    const bewertet = echt.filter((p) => p.data.kinderfreundlich !== 'ungeprueft');
    expect(bewertet.map((p) => p.id)).toContain('set-forest-fundamentals-beast-8-zoll');
    for (const p of bewertet) {
      expect(p.data.messungen, `${p.id}: measured`).toBeDefined();
      expect(p.data.eigenerTest, `${p.id}: no test of its own`).toBeUndefined();
    }
    const inTabelle = new Set(produkttabelle(echt).map((p) => p.id));
    expect(bewertet.filter((p) => inTabelle.has(p.id)).map((p) => p.id)).toEqual([]);
    expect(kinderEignungGemessenerInTabelle(echt)).toBe(false);
    // the same files with every product unchecked: false as well
    for (const p of echt) Object.assign(p.data, { kinderfreundlich: 'ungeprueft' });
    expect(kinderEignungGemessenerInTabelle(echt)).toBe(false);
  });

  it.each(MIT_WERT)('a measured product with a test of its own and "%s": true', (kinder) => {
    expect(kinderEignungGemessenerInTabelle([produkt('p', { messungen: true, test: true, kinder })])).toBe(true);
  });

  it('a measured product with a test of its own, still "ungeprueft": false', () => {
    expect(kinderEignungGemessenerInTabelle([produkt('p', { messungen: true, test: true })])).toBe(false);
  });

  it.each(
    MIT_WERT.flatMap((kinder) => [
      { fall: 'measurements only (not in the table)', kinder, p: produkt('p', { messungen: true, kinder }) },
      { fall: 'no measurements (in the table)', kinder, p: produkt('p', { kinder }) },
      { fall: 'a test of its own, no measurements (in the table)', kinder, p: produkt('p', { test: true, kinder }) },
    ]),
  )('a product with $fall and "$kinder": false', ({ p }) => {
    expect(kinderEignungGemessenerInTabelle([p])).toBe(false);
  });

  it('a mix: true exactly when one measured product with a test of its own has a value, wherever it stands', () => {
    const andere = [
      ...produkteAusDateien(),
      produkt('nur-messungen', { messungen: true, kinder: 'ja' }),
      produkt('nur-hersteller', { kinder: 'ja' }),
      produkt('getestet-ohne-messungen', { test: true, kinder: 'nein' }),
      produkt('getestet-gemessen-ungeprueft', { messungen: true, test: true }),
    ];
    expect(kinderEignungGemessenerInTabelle(andere)).toBe(false);
    const der = produkt('getestet-gemessen', { messungen: true, test: true, kinder: 'eingeschraenkt' });
    expect(kinderEignungGemessenerInTabelle([...andere, der])).toBe(true);
    expect(kinderEignungGemessenerInTabelle([der, ...andere])).toBe(true);
  });
});

// --- the product table on both comparison pages -----------------------------------------------------------------------

const SITE_URL = 'https://www.example.org';
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
});

type Sprache = 'de' | 'en';
const VERGLEICH: Record<
  Sprache,
  { komponente: unknown; pfad: string; spalte: string; eignung: Record<Eignung, string> }
> = {
  de: {
    komponente: Vergleichstest,
    pfad: 'vergleichstest/',
    spalte: 'Kinderfreundlich',
    eignung: { ja: 'Ja', nein: 'Nein', eingeschraenkt: 'Eingeschränkt', ungeprueft: 'Noch nicht geprüft' },
  },
  en: {
    komponente: Comparison,
    pfad: 'en/comparison/',
    spalte: 'Child-friendly',
    eignung: { ja: 'Yes', nein: 'No', eingeschraenkt: 'Limited', ungeprueft: 'Not checked yet' },
  },
};

const text = (html: string | undefined) =>
  (html ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** The product table of a comparison page as rendered: whether its column on children is there, and its rows. */
async function tabelleAufSeite(sprache: Sprache) {
  const v = VERGLEICH[sprache];
  const html = await container.renderToString(v.komponente as never, {
    request: new Request(new URL(url(v.pfad), SITE_URL)),
  });
  const zeilen = [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map(([, z]) => z);
  return {
    spalte: zeilen.some((z) => new RegExp(`<th\\b[^>]*scope="col"[^>]*>\\s*${v.spalte}\\s*</th>`).test(z)),
    zeilen: zeilen
      .filter((z) => z.includes(`data-label="${v.spalte}"`))
      .map((z) => [
        text(/<th\b[^>]*scope="row"[^>]*>([\s\S]*?)<\/th>/.exec(z)?.[1]),
        text(new RegExp(`<td\\b[^>]*data-label="${v.spalte}"[^>]*>([\\s\\S]*?)</td>`).exec(z)?.[1]),
      ]),
  };
}

describe.each(['de', 'en'] as const)('%s comparison page: the product table', (sprache) => {
  const e = VERGLEICH[sprache].eignung;

  it('with the real product files (measurements only): no product table, as before', async () => {
    expect(await tabelleAufSeite(sprache)).toEqual({ spalte: false, zeilen: [] });
  });

  it('a mix of products: exactly the products with a test of their own and those without measurements, by name, each with its value for children; none with measurements only', async () => {
    const liste = produkteAusDateien();
    // measurements only, with a value: stays out of the table
    const nurMessungen = liste.find((p) => p.id === 'stab-ember-rock-xxl');
    const gemessenGetestet = liste.find((p) => p.id === 'set-light-my-fire-army');
    expect(nurMessungen?.data.messungen && gemessenGetestet?.data.messungen, 'measured').toBeTruthy();
    Object.assign(nurMessungen!.data, { kinderfreundlich: 'ja' });
    Object.assign(gemessenGetestet!.data, { kinderfreundlich: 'nein', eigenerTest: structuredClone(TEST) });
    const herstellerNur = produkt('Aa Synthetisch nur Hersteller', { kinder: 'ja' });
    const getestetOhne = produkt('Zz Synthetisch getestet ohne Messungen', { test: true, kinder: 'eingeschraenkt' });
    const ungeprueft = produkt('Mm Synthetisch ungeprüft', {});
    stand.produkte = [getestetOhne, ...liste, ungeprueft, herstellerNur];
    expect(await tabelleAufSeite(sprache)).toEqual({
      spalte: true,
      zeilen: [
        ['Aa Synthetisch nur Hersteller', e.ja],
        ['Light My Fire Army', e.nein],
        ['Mm Synthetisch ungeprüft', e.ungeprueft],
        ['Zz Synthetisch getestet ohne Messungen', e.eingeschraenkt],
      ],
    });
  });
});
