// Where the age calculator (RechnerAlter.astro, RechnerAlterEn.astro) says where its values come from, after the
// operator's decision of 16 December 2026: while the box above the calculator states the rule and that all other values
// are assumptions (box "Vorläufige Werte" / "Provisional values", the variant with the rule: every group an assumption,
// the rod length of at least one group the operator's rule), it says so once there, so
// - the result row "Herkunft der Werte" / "Origin of values" (p data-zeile="status") is not in the page at all, and
// - the column "Herkunft" / "Origin" of the table "Alle Altersgruppen" / "All age groups" shows for the length of a
//   rule group only the marker "Meine Regel" / "My rule", without the sentence of the rule (`laenge_hinweis`).
// In every other case (every group an assumption without the rule: box "Alle Werte …"; only some groups assumptions:
// box "Einige …", with or without the rule; no assumption: no box) the row is there, not hidden, with the origin of the
// default age, and the table shows the sentence after the marker. Unchanged in every case: the diameter of each group
// with its badge, and the data file (laenge_hinweis and hinweis of every group).
// Since 18 December 2026 (operator's decision) the note of the groups („Platzhalter. Wird ersetzt …“ / "Placeholder. I
// will replace …") stands once, as small print under the table, when every group has the same one (the real data); then
// no row of the column "Herkunft" / "Origin" repeats it. When the notes differ or a group has none, each row shows its
// own note after the badge and nothing stands under the table. The small print under the result is only the advice to
// try the rod in the hand, in every case ("Annahme" for the diameter stands once, in the sentence of the result).
// The calculator is rendered in both languages with src/data/rechner.json, whose statuses, rules and notes this test
// sets (restored after each test), and the four pages that show it (/rechner/, /en/calculators/, /nach-dem-feuerkurs/,
// /en/after-the-fire-lighting-course/) with the real data. That the script of the page leaves the row out after the
// slider moves: tests/e2e/rechner-herkunft.spec.ts. The texts of the box: rechner-vorlaeufige-werte.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import RechnerAlter from '../../src/components/RechnerAlter.astro';
import daten from '../../src/data/rechner.json';
import type { RechnerDaten, Status } from '../../src/lib/rechner';
import { url } from '../../src/lib/url';
import AfterTheCourse from '../../src/pages/en/after-the-fire-lighting-course.astro';
import Calculators from '../../src/pages/en/calculators.astro';
import NachDemFeuerkurs from '../../src/pages/nach-dem-feuerkurs.astro';
import Rechner from '../../src/pages/rechner.astro';
import { entitaeten } from '../e2e/ich-form';

/** getCollection: the articles and products from their source files (the data store is stale or missing in vitest). */
vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  const { sammlungAusDateien } = await import('./sammlungen');
  const { produkteAusDateien, produkttexteAusDateien } = await import('./produktquellen');
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: readonly unknown[] =
        name === 'blog' || name === 'blog-en'
          ? sammlungAusDateien(name)
          : name === 'produkte'
            ? produkteAusDateien()
            : name === 'produkttexte' || name === 'produkttexte-en'
              ? produkttexteAusDateien(name)
              : [];
      return eintraege.filter((e) => !filter || filter(e));
    },
  };
});

type Sprache = 'de' | 'en';
const SPRACHEN: Sprache[] = ['de', 'en'];

/** The age groups of the data module the component imports; it reads them on each render. */
const D = daten as unknown as RechnerDaten;
const GRUPPEN = D.stablaenge_nach_alter.altersgruppen;
const ECHT = GRUPPEN.map((g) => ({ status: g.status, laenge_status: g.laenge_status, hinweis: g.hinweis }));
afterEach(() =>
  GRUPPEN.forEach((g, i) => {
    g.status = ECHT[i].status;
    g.laenge_status = ECHT[i].laenge_status;
    g.hinweis = ECHT[i].hinweis;
  }),
);

/** The group of the default age: the row shows its origin as delivered. */
const ALTER = D.stablaenge_nach_alter.regler.alter.default;
const STANDARD = GRUPPEN.findIndex((g) => ALTER >= g.von && ALTER <= g.bis);

// --- what the page must say, written out -------------------------------------------------------------------------

/** The sentences of the rule in the data file (laenge_hinweis) and their English translation. */
const REGELSATZ_EN: Record<string, string> = {
  'Stab mit mindestens 20 cm Gesamtlänge, geeignet für Kinder ab 5 Jahren.':
    'A rod at least 20 cm long overall, suitable for children from age 5.',
  'Stab mit mindestens 7,5 cm Gesamtlänge.': 'A rod at least 7.5 cm long overall.',
};
/** The notes of the groups in the data file (hinweis, here: the diameter is a placeholder) and their translation. */
const HINWEIS_EN: Record<string, string> = {
  'Platzhalter. Wird ersetzt, sobald ich eigene Erfahrungswerte habe.':
    'Placeholder. I will replace this when I have my own experience.',
};
/** Every note a case may give a group: those of the data file and, as another note, a sentence of a rule. */
const HINWEISE_EN: Record<string, string> = { ...HINWEIS_EN, ...REGELSATZ_EN };
/** A text of the data file in the language of the page. */
const auf = (sprache: Sprache, deutsch: string | null | undefined, uebersetzung: Record<string, string>) =>
  sprache === 'de' ? deutsch : uebersetzung[deutsch ?? ''];

const BADGE: Record<Sprache, Record<Status, string>> = {
  de: { annahme: 'Annahme', quelle: 'Quelle', gemessen: 'Eigene Messung', regel: 'Meine Regel' },
  en: { annahme: 'Assumption', quelle: 'Source', gemessen: 'My own measurement', regel: 'My rule' },
};
const WORT: Record<Sprache, { zeile: string; laenge: string; durchmesser: string; spalte: string; box: string }> = {
  de: {
    zeile: 'Herkunft der Werte:',
    laenge: 'Länge:',
    durchmesser: 'Durchmesser:',
    spalte: 'Herkunft',
    box: 'Vorläufige Werte:',
  },
  en: {
    zeile: 'Origin of values:',
    laenge: 'Length:',
    durchmesser: 'Diameter:',
    spalte: 'Origin',
    box: 'Provisional values:',
  },
};
/** How the box goes on after its label in each variant. */
const BOX_ANFANG: Record<'regel' | 'alle' | 'einige', Record<Sprache, RegExp>> = {
  regel: {
    de: /^Vorläufige Werte: Die Stablänge [^.]*folgt meiner Regel\b.* Alle anderen Werte dieses Rechners /,
    en: /^Provisional values: The rod length [^.]*follows my rule\b.* All other values in this calculator /,
  },
  alle: { de: /^Vorläufige Werte: Alle Werte /, en: /^Provisional values: All values / },
  einige: { de: /^Vorläufige Werte: Einige /, en: /^Provisional values: Some / },
};
/** The small print under the result, the same in every case. */
const KLEIN: Record<Sprache, string> = {
  de: 'Probier den Stab am besten vorher in der Hand aus, bei Kindern gemeinsam mit ihnen.',
  en: 'Ideally, try holding the rod first, together with children when it is for them.',
};

/** The origin the result row shows for a group: the rule for the length and the status for the diameter, or the status. */
function herkunft(sprache: Sprache, status: Status, regel: boolean): string {
  if (!regel) return BADGE[sprache][status];
  return sprache === 'de'
    ? `Länge: Meine Regel; Durchmesser: ${BADGE.de[status]}`
    : `Length: my rule; diameter: ${BADGE.en[status].toLowerCase()}`;
}

// --- reading the HTML --------------------------------------------------------------------------------------------

/** The text of an HTML fragment: tags removed, character references decoded, white space collapsed. */
const text = (fragment: string) =>
  entitaeten(fragment.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;])/g, '$1')
    .trim();

/** The element that starts with the first match of `start` (an opening tag of `name`), up to its own closing tag. */
function element(html: string, start: RegExp, name: string): string | undefined {
  const m = start.exec(html);
  if (!m) return undefined;
  const re = new RegExp(`<(/?)${name}\\b[^>]*>`, 'gi');
  re.lastIndex = m.index;
  let tiefe = 0;
  for (let t = re.exec(html); t; t = re.exec(html)) {
    tiefe += t[1] ? -1 : 1;
    if (tiefe === 0) return html.slice(m.index, t.index + t[0].length);
  }
  return undefined;
}

/** All elements of a name whose opening tag matches `start` (not nested in each other), in order. */
function elemente(html: string, start: RegExp, name: string): string[] {
  const funde: string[] = [];
  let rest = html;
  for (;;) {
    const teil = element(rest, start, name);
    if (teil === undefined) return funde;
    funde.push(teil);
    rest = rest.slice(rest.indexOf(teil) + teil.length);
  }
}

/**
 * What the age calculators of a page say about the origin, measured in one go: the number of calculators; for the first
 * one the boxes, the result rows "status" (opening tag and text), whether the label of the row stands anywhere in it,
 * the small print under the result, per row of the table the origin cell (its text split into length and diameter, a
 * cell without the rule has only the second, and the texts of its rule markers), and the small print after the table
 * inside the block "Alle Altersgruppen".
 */
function vermessen(html: string, sprache: Sprache) {
  const rechner = elemente(html, /<section\b[^>]*\bdata-rechner="alter"[^>]*>/, 'section');
  const r = rechner[0] ?? '';
  const zeilen = elemente(r, /<p\b[^>]*\bdata-zeile="status"[^>]*>/, 'p').map((p) => ({
    tag: /^<p\b[^>]*>/.exec(p)![0],
    text: text(p),
  }));
  const zellen = elemente(r, /<tr\b[^>]*\bdata-gruppe=/, 'tr').map((tr) => {
    const td = element(tr, new RegExp(`<td\\b[^>]*\\bdata-label="${WORT[sprache].spalte}"[^>]*>`), 'td') ?? '';
    const t = text(td);
    const i = t.indexOf(WORT[sprache].durchmesser);
    return {
      laenge: i > 0 ? t.slice(0, i).trim() : undefined,
      durchmesser: i > 0 ? t.slice(i) : t,
      marken: [...td.matchAll(/<span\b[^>]*\bclass="status status-regel"[^>]*>([\s\S]*?)<\/span>/g)].map((m) =>
        text(m[1]),
      ),
    };
  });
  const block = element(r, /<details\b[^>]*>/, 'details') ?? '';
  const nachTabelle = block.slice(block.indexOf('</table>'));
  return {
    anzahl: rechner.length,
    boxen: [...r.matchAll(/<p\b[^>]*\brole="note"[^>]*>([\s\S]*?)<\/p>/g)]
      .map((m) => text(m[1]))
      .filter((t) => t.startsWith(WORT[sprache].box)),
    zeilen,
    beschriftung: text(r).includes(WORT[sprache].zeile.slice(0, -1)),
    feld: /\bdata-feld="status"/.test(r),
    klein: text(/\bdata-ansage\b[^>]*><\/p>\s*<p\b[^>]*\bclass="klein"[^>]*>([\s\S]*?)<\/p>/.exec(r)?.[1] ?? ''),
    zellen,
    tabelle: block.includes('</table>'),
    unterTabelle: [...nachTabelle.matchAll(/<p\b[^>]*\bclass="klein"[^>]*>([\s\S]*?)<\/p>/g)].map((m) => text(m[1])),
  };
}

/**
 * The note every group has in common (it then stands once under the table), or none: the notes differ, or a group has
 * none. Read from the groups here, not through the code under test.
 */
const gemeinsamerHinweis = () =>
  GRUPPEN.every((g) => g.hinweis) && new Set(GRUPPEN.map((g) => g.hinweis)).size === 1 ? GRUPPEN[0].hinweis : undefined;

/**
 * The cell of a group as it must read, with or without the sentence of the rule after the marker; the note of the group
 * after the badge of the diameter only while there is no common note under the table.
 */
function zelleSoll(sprache: Sprache, i: number, status: Status, regel: boolean, satz: boolean) {
  const g = GRUPPEN[i];
  const regelsatz = auf(sprache, g.laenge_hinweis, REGELSATZ_EN);
  const notiz = gemeinsamerHinweis() || !g.hinweis ? '' : ` ${auf(sprache, g.hinweis, HINWEISE_EN)}`;
  const durchmesser = `${BADGE[sprache][status]}${notiz}`;
  return regel
    ? {
        laenge: `${WORT[sprache].laenge} ${BADGE[sprache].regel}${satz ? ` ${regelsatz}` : ''}`,
        durchmesser: `${WORT[sprache].durchmesser} ${durchmesser}`,
        marken: [BADGE[sprache].regel],
      }
    : { laenge: undefined, durchmesser, marken: [] };
}

/** What a measured calculator says about the origin, in the form `erwartet` gives. */
function befund(m: ReturnType<typeof vermessen>) {
  expect(m.tabelle, 'the table of all age groups in its block').toBe(true);
  return {
    zeilen: m.zeilen.map((z) => ({ text: z.text, verborgen: /\shidden\b/.test(z.tag) })),
    beschriftung: m.beschriftung,
    feld: m.feld,
    klein: m.klein,
    zellen: m.zellen,
    unterTabelle: m.unterTabelle,
  };
}

/**
 * What the calculator must say about the origin for these statuses and rules: while the box says it (`imHinweis`) no
 * row, no label, no field and no sentence of the rule in the table; otherwise the row, shown, with the origin of the
 * default age, and the sentence after each marker. The small print under the result is the same in every case; under
 * the table the common note of the groups, once, or nothing.
 */
function erwartet(sprache: Sprache, status: (i: number) => Status, regel: (i: number) => boolean, imHinweis: boolean) {
  const gemeinsam = gemeinsamerHinweis();
  return {
    zeilen: imHinweis
      ? []
      : [{ text: `${WORT[sprache].zeile} ${herkunft(sprache, status(STANDARD), regel(STANDARD))}`, verborgen: false }],
    beschriftung: !imHinweis,
    feld: !imHinweis,
    klein: KLEIN[sprache],
    zellen: GRUPPEN.map((_, i) => zelleSoll(sprache, i, status(i), regel(i), !imHinweis)),
    unterTabelle: gemeinsam ? [auf(sprache, gemeinsam, HINWEISE_EN)] : [],
  };
}

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: 'https://www.example.org' } });
});

// --- the cases ---------------------------------------------------------------------------------------------------

/**
 * The status of each group, which groups have the rod length by rule, the box that must show, and whether the origin is
 * said in the box (then no row and no sentence of the rule in the table).
 */
const FAELLE: {
  fall: string;
  status: (i: number) => Status;
  regel: (i: number) => boolean;
  box: 'regel' | 'alle' | 'einige' | null;
  imHinweis: boolean;
  /** The note of each group, if the case changes it (otherwise that of the data file). */
  hinweis?: (i: number) => string | null | undefined;
}[] = [
  {
    fall: 'every group an assumption, the rule for every group (the real data)',
    status: () => 'annahme',
    regel: () => true,
    box: 'regel',
    imHinweis: true,
  },
  {
    fall: 'every group an assumption, the rule for the first two groups',
    status: () => 'annahme',
    regel: (i) => i < 2,
    box: 'regel',
    imHinweis: true,
  },
  {
    fall: 'every group an assumption, no rule',
    status: () => 'annahme',
    regel: () => false,
    box: 'alle',
    imHinweis: false,
  },
  {
    fall: 'some groups assumptions, the rule for every group',
    status: (i) => (i === 0 ? 'quelle' : 'annahme'),
    regel: () => true,
    box: 'einige',
    imHinweis: false,
  },
  {
    fall: 'some groups assumptions, the rule for the first two groups',
    status: (i) => (i === 0 ? 'quelle' : 'annahme'),
    regel: (i) => i < 2,
    box: 'einige',
    imHinweis: false,
  },
  {
    fall: 'no assumption (own measurements), the rule for every group',
    status: () => 'gemessen',
    regel: () => true,
    box: null,
    imHinweis: false,
  },
  {
    // as the real data, but the first group has another note: each row its own note, none under the table
    fall: 'another note in the first group',
    status: () => 'annahme',
    regel: () => true,
    box: 'regel',
    imHinweis: true,
    hinweis: (i) => (i === 0 ? 'Stab mit mindestens 7,5 cm Gesamtlänge.' : ECHT[i].hinweis),
  },
  {
    // as the real data, but the first group has no note: the others keep theirs in the row, none under the table
    fall: 'no note in the first group',
    status: () => 'annahme',
    regel: () => true,
    box: 'regel',
    imHinweis: true,
    hinweis: (i) => (i === 0 ? undefined : ECHT[i].hinweis),
  },
  {
    // no box (own measurements), every group the same note: once under the table
    fall: 'own measurements, no rule',
    status: () => 'gemessen',
    regel: () => false,
    box: null,
    imHinweis: false,
  },
];

describe('origin of the values in the age calculator, by the box above it', () => {
  it('every group of the data file has a sentence of the rule and a note, each with its translation written out here', () => {
    // so that the cases below show or hide a real sentence, and the diameter keeps a real note
    for (const [i, g] of GRUPPEN.entries()) {
      expect(Object.keys(REGELSATZ_EN), `group ${i}: laenge_hinweis`).toContain(g.laenge_hinweis);
      expect(Object.keys(HINWEIS_EN), `group ${i}: hinweis`).toContain(g.hinweis);
    }
    // the real data: every group has the same note, so it stands once under the table
    expect(gemeinsamerHinweis(), 'common note of the groups').toBe(GRUPPEN[0].hinweis);
  });

  it.each(FAELLE)('$fall', async ({ status, regel, box, imHinweis, hinweis }) => {
    GRUPPEN.forEach((g, i) => {
      g.status = status(i);
      g.laenge_status = regel(i) ? 'regel' : undefined;
      if (hinweis) g.hinweis = hinweis(i);
    });
    const funde: Record<string, unknown> = {};
    const soll: Record<string, unknown> = {};
    for (const sprache of SPRACHEN) {
      const m = vermessen(await container.renderToString(RechnerAlter, { props: { sprache } }), sprache);
      expect(m.anzahl, `${sprache}: one age calculator`).toBe(1);
      // the box of the case, so the render used these statuses
      expect(m.boxen.length, `${sprache}: boxes`).toBe(box ? 1 : 0);
      if (box) expect(m.boxen[0], `${sprache}: box`).toMatch(BOX_ANFANG[box][sprache]);
      funde[sprache] = befund(m);
      soll[sprache] = erwartet(sprache, status, regel, imHinweis);
    }
    expect(funde).toEqual(soll);
  });
});

describe('the four pages with the calculator, with the real data', () => {
  const SEITEN = [
    { sprache: 'de', komponente: Rechner, pfad: 'rechner/' },
    { sprache: 'en', komponente: Calculators, pfad: 'en/calculators/' },
    { sprache: 'de', komponente: NachDemFeuerkurs, pfad: 'nach-dem-feuerkurs/' },
    { sprache: 'en', komponente: AfterTheCourse, pfad: 'en/after-the-fire-lighting-course/' },
  ] as const;
  // What the real data are decides what the pages show (since 13 December 2026: every group an assumption, the rule
  // for every group, so the origin stands in the box).
  const status = (i: number) => ECHT[i].status as Status;
  const regel = (i: number) => ECHT[i].laenge_status === 'regel';
  const imHinweis = GRUPPEN.every((_, i) => status(i) === 'annahme') && GRUPPEN.some((_, i) => regel(i));

  it.each(SEITEN)('/$pfad: the calculator as the box of the real data asks', async ({ sprache, komponente, pfad }) => {
    const html = await container.renderToString(komponente, {
      request: new Request(new URL(url(pfad), 'https://www.example.org')),
    });
    const m = vermessen(html, sprache);
    expect(m.anzahl, 'one age calculator').toBe(1);
    if (imHinweis) expect(m.boxen, 'the box with the rule').toEqual([expect.stringMatching(BOX_ANFANG.regel[sprache])]);
    expect(befund(m)).toEqual(erwartet(sprache, status, regel, imHinweis));
  });
});
