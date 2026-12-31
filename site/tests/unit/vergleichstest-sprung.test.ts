// The jump link under the lead of the comparison pages (src/pages/vergleichstest.astro, src/pages/en/comparison.astro):
// "Zu den gemessenen Sets" / "To the measured sets", without a count since the operator's decision of 17 December 2026
// (the status box right below it names the counts), a filled button (class "knopf", since M38 of package 2,
// 31 December 2026; until then the secondary "knopf knopf-zweit") in a paragraph of its
// own (class "kopf-sprung") right after the lead, before the photo of the head. It leads to the heading of the table of
// the sets (#sets, the h3 "Sets (13)" of Messdaten.astro, which keeps the count). With changed data (a set fewer, a set
// more) the link keeps its wording and the heading says the new count; without a set with measurements (no products, or
// the set files without their measurements) there is no link, and no table to lead to either.
//
// The status box "Stand der Tests" / "Status of the tests" (an aside) stands in the same text block of the head since
// 17 December 2026: after the lead and the jump paragraph, before the photo. With measurements and no product with a test
// of its own it says one sentence, the counts of rods, strikers and sets read from the files: "Stand der Tests: Bisher
// habe ich die Maße von 12 Stäben, 11 Strikern und 13 Sets gemessen." (the English page the same counts in the same
// order, one sentence), no link and nothing on ignition tests. Without measurements the box stays in that place.
//
// The pointer to the calculators (the section "Rechner" / "Calculators", ids rechner / calculators) stands since M38
// right after "Produkte im Vergleich" / "Products compared", before "So teste ich" / "How I test", in both languages,
// and the old anchors of the calculators (empty spans rechner-lebensdauer, rechner-alter) moved with it, at its start.
//
// Rendered with the Astro container from the real product files (read through the schema, as getCollection gives them;
// tests/unit/sammlungen.ts says why getCollection cannot read them in vitest) and from changed copies of them. The
// expected counts are read from the raw files, not through src/lib/messdaten.ts. On the delivered pages, in the browser:
// in the first screen of a phone (390 × 844) right after loading, before the photo, its target once, and the box between
// the link and the photo (tests/e2e/messdaten.spec.ts, the test on a small screen).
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

/** The products of a category with measurements in the raw product files. */
const gemessenIn = (kategorie: string) =>
  DATEIEN.filter((d) => roh(d).kategorie === kategorie && roh(d).messungen).length;
/** The sets with measurements in the raw product files: the count the heading of the table and the status box name. */
const SETS_IN_DATEIEN = gemessenIn('set');
/** The rods and strikers with measurements in the raw product files: the other counts of the status box. */
const STAEBE_IN_DATEIEN = gemessenIn('feuerstahl');
const STRIKER_IN_DATEIEN = gemessenIn('striker');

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

/** The counts the status box names, in its order: rods, strikers, sets. */
type Zahlen = [staebe: number, striker: number, sets: number];

/**
 * Per language: the page, its path, the wording of the jump link (German written out; English: no count, the words of
 * the check without sets below, as the English wording may still change in the review of the translation) and the
 * status box with measurements alone (German written out; English: one sentence with the three counts in order).
 */
const SEITEN: Record<
  Sprache,
  { seite: typeof Vergleichstest; pfad: string; link: string | RegExp; status: (z: Zahlen) => string | RegExp }
> = {
  de: {
    seite: Vergleichstest,
    pfad: '/vergleichstest/',
    link: 'Zu den gemessenen Sets',
    status: ([r, s, n]) =>
      `Stand der Tests: Bisher habe ich die Maße von ${r} Stäben, ${s} Strikern und ${n} Sets gemessen.`,
  },
  en: {
    seite: Comparison,
    pfad: '/en/comparison/',
    link: /^\D*\bmeasured sets\b\D*$/,
    // A label with a colon, then one sentence (no other full stop) with the three counts in order and no other number.
    status: ([r, s, n]) => new RegExp(`^[^.\\d:]+: [^.\\d]*\\b${r}\\b[^.\\d]+\\b${s}\\b[^.\\d]+\\b${n}\\b[^.\\d]*\\.$`),
  },
};
/** Per language: the H2 of the products, of the calculators (with the id of its section) and of the test method. */
const ABSCHNITTE: Record<Sprache, [string, { titel: string; id: string }, string]> = {
  de: ['Produkte im Vergleich', { titel: 'Rechner', id: 'rechner' }, 'So teste ich'],
  en: ['Products compared', { titel: 'Calculators', id: 'calculators' }, 'How I test'],
};
/** A text against a wording that is written out (string) or a pattern. */
const wie = (soll: string | RegExp) => (typeof soll === 'string' ? soll : expect.stringMatching(soll));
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
 * with the attributes and texts of its links, every link to #sets of the page, the targets #sets, every aside of <main>
 * (whether in the text block of the head, its label, text and links), and the positions in the head of the lead, of the
 * jump paragraph, of the status box (the aside) and of the photo (its <picture>).
 */
function kopf(html: string) {
  const main = element(html, /<main\b[^>]*>/);
  const k = element(main, /<div\b[^>]*class="seiten-kopf-bild"[^>]*>/);
  const prose = element(k, /<div\b[^>]*class="prose"[^>]*>/);
  const absaetze = [...main.matchAll(/<p\b[^>]*class="kopf-sprung"[^>]*>/g)].map((m) =>
    element(main.slice(m.index), /^<p\b[^>]*>/),
  );
  const asides = [...main.matchAll(/<aside\b[^>]*>/g)].map((m) => element(main.slice(m.index), /^<aside\b[^>]*>/));
  return {
    kaesten: asides.map((a) => ({
      inKopfProse: prose.includes(a),
      label: tags(a, 'aside')[0]['aria-label'],
      text: text(a),
      links: tags(a, 'a').map((x) => x.href),
    })),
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
      kasten: k.search(/<aside\b/),
      foto: k.search(/<picture\b/),
    },
  };
}

/** The classes of an element, sorted. */
const klassen = (attr: Record<string, string>) => (attr.class ?? '').split(/\s+/).filter(Boolean).sort();

/** The products of the files with changes: a set fewer, a set more, no products, no measurements. */
const ENTFERNT = 'set-bushmen-hardy-xl-ab-werk';
const VORLAGE = 'set-ember-rock-xxl';
/** The counts of the status box with the real product files. */
const ZAHLEN: Zahlen = [STAEBE_IN_DATEIEN, STRIKER_IN_DATEIEN, SETS_IN_DATEIEN];
const FAELLE: { name: string; produkte: () => Produkt[]; sets: number }[] = [
  {
    // its rod and striker stay in the set "optimiert", so the build does not stop for a rod or striker in no set; the
    // status box keeps the counts of rods and strikers ("optimiert" itself has a note in src/lib/set-hinweise.ts, and
    // removing it would stop the build for that: tests/unit/messdaten.test.ts)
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
    // Three different counts, so that the status box cannot pass with two of them swapped.
    expect(new Set(ZAHLEN).size, `counts ${ZAHLEN}`).toBe(3);
    for (const [kategorie, n] of [
      ['feuerstahl', STAEBE_IN_DATEIEN],
      ['striker', STRIKER_IN_DATEIEN],
    ] as const)
      for (const f of FAELLE)
        expect(
          f.produkte().filter((p) => p.data.kategorie === kategorie && p.data.messungen),
          `${f.name}: ${kategorie}`,
        ).toHaveLength(n);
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
    const soll = wie(SEITEN[sprache].link);
    const status = (z: Zahlen) => wie(SEITEN[sprache].status(z));
    const label = sprache === 'de' ? 'Stand der Tests' : 'Status of the tests';

    it('with the real product files: one filled button after the lead, before the photo, without a count, to #sets, the h3 of the table', async () => {
      const k = kopf(await rendern(sprache));
      expect(k.absaetze).toEqual([
        {
          inKopfProse: true,
          links: [{ attr: expect.objectContaining({ href: '#sets' }), text: soll }],
          text: soll,
        },
      ]);
      expect(k.absaetze[0].text, 'no number in the button').not.toMatch(/\d/);
      expect(klassen(k.absaetze[0].links[0].attr), 'classes of the link: a filled button').toEqual(['knopf']);
      expect(k.nachSets, 'links to #sets on the page').toBe(1);
      expect(k.ziele, 'the target #sets: once, the heading of the table with the same count').toEqual([
        { tag: 'h3', text: `Sets (${SETS_IN_DATEIEN})` },
      ]);
      expect(k.lage.lead, 'lead in the head').toBeGreaterThanOrEqual(0);
      expect(k.lage.sprung, 'jump paragraph after the lead').toBeGreaterThan(k.lage.lead);
      expect(k.lage.foto, 'photo after the jump paragraph').toBeGreaterThan(k.lage.sprung);
    });

    it('the section of the calculators right after the products, before the test method, the old anchors at its start', async () => {
      const main = element(await rendern(sprache), /<main\b[^>]*>/);
      // the sections of <main> that are not inside another one: id and the text of their H2
      const abschnitte: { id: string; titel: string; html: string }[] = [];
      let bis = -1;
      for (const m of main.matchAll(/<section\b[^>]*>/g)) {
        if (m.index < bis) continue;
        const html = element(main.slice(m.index), /^<section\b[^>]*>/);
        bis = m.index + html.length;
        abschnitte.push({
          id: tags(m[0], 'section')[0].id ?? '',
          titel: text(element(html, /<h2\b[^>]*>/)),
          html,
        });
      }
      const [produkte, rechner, methode] = ABSCHNITTE[sprache];
      const titel = abschnitte.map((a) => a.titel);
      const i = titel.indexOf(rechner.titel);
      expect(i, `"${rechner.titel}" among ${titel.join(', ')}`).toBeGreaterThan(0);
      expect(titel.slice(i - 1, i + 2), 'products, calculators, test method in a row').toEqual([
        produkte,
        rechner.titel,
        methode,
      ]);
      expect(abschnitte[i]!.id, 'the id of the section').toBe(rechner.id);
      expect(
        abschnitte[i]!.html,
        'the old anchors of the calculators, empty, at the start of the section, before its heading',
      ).toMatch(
        /^<section\b[^>]*>\s*(?:<!--[\s\S]*?-->\s*)?<span id="rechner-lebensdauer"><\/span>\s*<span id="rechner-alter"><\/span>\s*<h2\b/,
      );
      for (const id of ['rechner-lebensdauer', 'rechner-alter', rechner.id])
        expect(main.match(new RegExp(`\\sid="${id}"`, 'g')), `#${id} on the page`).toHaveLength(1);
    });

    it('with the real product files: the status box in the text block of the head after the button, before the photo; one sentence with the counts from the files, no link', async () => {
      const k = kopf(await rendern(sprache));
      expect(k.kaesten, 'the asides of <main>: the status box only, in the head').toEqual([
        { inKopfProse: true, label, text: status(ZAHLEN), links: [] },
      ]);
      expect(k.lage.kasten, 'status box after the jump paragraph').toBeGreaterThan(k.lage.sprung);
      expect(k.lage.foto, 'photo after the status box').toBeGreaterThan(k.lage.kasten);
    });

    it.each(FAELLE)(
      'with changed data ($name): the link keeps its wording, the heading of the table and the status box name the new count',
      async ({ produkte, sets }) => {
        const k = kopf(await rendern(sprache, produkte()));
        expect(k.absaetze.map((p) => p.links.map((a) => [a.attr.href, a.text]))).toEqual([[['#sets', soll]]]);
        expect(k.ziele).toEqual([{ tag: 'h3', text: `Sets (${sets})` }]);
        expect(k.kaesten.map((x) => x.text)).toEqual([status([STAEBE_IN_DATEIEN, STRIKER_IN_DATEIEN, sets])]);
      },
    );

    it.each(OHNE_SETS)(
      'without a measured set ($name): no jump link, no link to #sets, no target',
      async ({ produkte }) => {
        const html = await rendern(sprache, produkte());
        const k = kopf(html);
        expect(k.lage.lead, 'the head with its lead is there (control)').toBeGreaterThanOrEqual(0);
        expect(k.lage.foto, 'the photo is there (control)').toBeGreaterThan(k.lage.lead);
        // The status box stays in its place: in the text block of the head, after the lead, before the photo.
        expect(
          k.kaesten.map((x) => [x.inKopfProse, x.label]),
          'the status box in the head',
        ).toEqual([[true, label]]);
        expect(k.lage.kasten, 'status box after the lead').toBeGreaterThan(k.lage.lead);
        expect(k.lage.foto, 'photo after the status box').toBeGreaterThan(k.lage.kasten);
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
