// The age calculator (RechnerAlter.astro, RechnerAlterEn.astro) after the operator's decision of 18 December 2026 (new
// rule for the rod length by age, "Paket 4b"), as a component in both languages and on the four pages that show it,
// rendered in the Astro container with the real data of src/data/rechner.json (expectations read from that file through
// tests/e2e/altersrechner.ts, not through src/lib/rechner.ts):
// - two age ranges from one data file: with the property `kinderSeite` ("Nach dem Feuerkurs" and its English page) the
//   slider covers `regler.kinder` (5 to 17, default 10), without it (/rechner/, /en/calculators/) `regler.erwachsene`
//   (18 to 80, default 30): min, max, value and the line under the slider;
// - its introduction says it shows the minimum length of the rod (overall length); only with `kinderSeite` it goes on
//   with the sentence that the values say nothing about whether a child should strike sparks yet (once on the page);
// - without `kinderSeite` the sentence „Für Kinder und Jugendliche von 5 bis 17 Jahren: Stablänge nach Alter auf der
//   Seite Nach dem Feuerkurs.“ (English likewise), the numbers from `regler.kinder`, linked to #rechner-alter of
//   "Nach dem Feuerkurs" in the language of the page; with `kinderSeite` not;
// - the result: the sentence of the default age in centimetres („Richtwert für 10 Jahre: Stablänge ab 15 cm (meine
//   Regel).“), the note of the group only where the group has one (15 to 17: a harder rod is allowed), checked for every
//   group of the range as default age; the line „Stand: 18. Dezember 2026“ / "As of 18 December 2026" (date from
//   `stablaenge_nach_alter.stand`); the advice to try the rod in the hand, with „bei
//   Kindern gemeinsam mit ihnen“ / "together with children when it is for them" only with `kinderSeite`;
// - without JavaScript (decision of 31 December 2026, M43): one <noscript> in the calculator, under the result, with the
//   sentence „Ohne JavaScript zeigt der Rechner das Ergebnis für den Standardwert.“ / "Without JavaScript the calculator
//   shows the result for the default value." (singular: one default value), in both languages and on all four pages;
//   the small print above it stays as it is;
// - the table "Alle Altersgruppen" / "All age groups" only with `kinderSeite` (on /rechner/ there is only one group):
//   in a closed details block, the columns Alter and Mindestlänge / Age and Minimum length and no other, one row per
//   group of the range in the order of the data („5 bis 8 Jahre“ … „15 bis 17 Jahre“, never „ab 15 Jahren“; English
//   "Age 5 to 8" … "Age 15 to 17"), each with its minimum length in cm („ab 9,5 cm“ / "at least 9.5 cm"),
//   `data-gruppe` the index in the data, the row of the
//   default age marked „Deine Auswahl“ / "Your selection";
// - gone everywhere in the calculator: the box „Vorläufige Werte“ (no role="note"), the row „Herkunft der Werte“, the
//   diameter, the supervision (no row, no field, no column; the word only in the sentence on the values of
//   `kinderSeite`), „Annahme“, „Platzhalter“ (English likewise).
// The script (slider, marked row, announcement) runs in the browser: tests/e2e/rechner-herkunft.spec.ts and
// comparison-rechner.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import RechnerAlter from '../../src/components/RechnerAlter.astro';
import daten from '../../src/data/rechner.json';
import type { RechnerDaten } from '../../src/lib/rechner';
import { hinweisEn } from '../../src/lib/rechner-en';
import { url } from '../../src/lib/url';
import AfterTheCourse from '../../src/pages/en/after-the-fire-lighting-course.astro';
import Calculators from '../../src/pages/en/calculators.astro';
import NachDemFeuerkurs from '../../src/pages/nach-dem-feuerkurs.astro';
import Rechner from '../../src/pages/rechner.astro';
import {
  ALTERSGRUPPEN,
  ENTFALLEN,
  gruppeFuer,
  gruppenImBereich,
  gruppenName,
  laengeText,
  REGLER,
  regelZeile,
  satzOhneHinweis,
  SEITEN_ALTERSRECHNER,
  type Bereich,
} from '../e2e/altersrechner';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';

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

/** The slider of the data module the component imports (it reads it on each render); a test sets the default age. */
const MODUL_REGLER = (daten as unknown as RechnerDaten).stablaenge_nach_alter.regler;
const STANDARD_ECHT = { kinder: MODUL_REGLER.kinder.default, erwachsene: MODUL_REGLER.erwachsene.default };
afterEach(() => {
  MODUL_REGLER.kinder.default = STANDARD_ECHT.kinder;
  MODUL_REGLER.erwachsene.default = STANDARD_ECHT.erwachsene;
});

/** What the calculator must say, written out; numbers and names of the groups come from the data. */
const SOLL: Record<
  Sprache,
  {
    einleitung: string;
    werteSatz: string;
    verweis: (r: { min: number; max: number }) => string;
    verweisPfad: string;
    bereich: (r: { min: number; max: number; default: number }) => string;
    klein: Record<Bereich, string>;
    tabelle: { titel: string; spalten: string[]; auswahl: string };
    jahre: string;
    ohneSkript: string;
  }
> = {
  de: {
    einleitung:
      'Ein Feuerstahl sollte zur Hand passen, die ihn hält. Der Rechner zeigt für ein Alter die Mindestlänge des Stabs (Gesamtlänge).',
    werteSatz:
      'Die Werte sagen nichts darüber aus, ob ein Kind schon Funken schlagen sollte. Das entscheidet die Aufsicht.',
    verweis: (r) =>
      `Für Kinder und Jugendliche von ${r.min} bis ${r.max} Jahren: Stablänge nach Alter auf der Seite Nach dem Feuerkurs.`,
    verweisPfad: 'nach-dem-feuerkurs/',
    bereich: (r) => `${r.min} bis ${r.max} Jahre, Standard ${r.default}`,
    klein: {
      kinder: 'Probier den Stab am besten vorher in der Hand aus, bei Kindern gemeinsam mit ihnen.',
      erwachsene: 'Probier den Stab am besten vorher in der Hand aus.',
    },
    tabelle: { titel: 'Alle Altersgruppen', spalten: ['Alter', 'Mindestlänge'], auswahl: 'Deine Auswahl' },
    jahre: 'Jahre',
    ohneSkript: 'Ohne JavaScript zeigt der Rechner das Ergebnis für den Standardwert.',
  },
  en: {
    einleitung:
      'A ferro rod should fit the hand holding it. For a given age, the calculator shows the minimum length of the rod (overall length).',
    werteSatz:
      'The values say nothing about whether a child should strike sparks yet. That is for the supervising adult to decide.',
    verweis: (r) =>
      `For children and teenagers aged ${r.min} to ${r.max}: rod length by age on the page After the fire-lighting course.`,
    verweisPfad: 'en/after-the-fire-lighting-course/',
    bereich: (r) => `${r.min} to ${r.max} years, default ${r.default}`,
    klein: {
      kinder: 'Ideally, try holding the rod first, together with children when it is for them.',
      erwachsene: 'Ideally, try holding the rod first.',
    },
    tabelle: { titel: 'All age groups', spalten: ['Age', 'Minimum length'], auswahl: 'Your selection' },
    jahre: 'years',
    ohneSkript: 'Without JavaScript the calculator shows the result for the default value.',
  },
};

// --- reading the HTML --------------------------------------------------------------------------------------------

/** The text of an HTML fragment: tags removed, character references decoded, white space collapsed. */
const text = (fragment: string | undefined) =>
  entitaeten((fragment ?? '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:])/g, '$1')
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

/** The first paragraph whose opening tag matches `attribut`, as text. */
const absatz = (html: string, attribut: RegExp) =>
  text(element(html, new RegExp(`<p\\b[^>]*${attribut.source}[^>]*>`), 'p')?.replace(/^<p\b[^>]*>/, ''));

/**
 * The age calculators of a piece of HTML, and for the first one, measured in one go: its introduction (the paragraph
 * right after its heading) and the paragraph after that, the links of that paragraph, the slider (min, max, value, the
 * number field and the line under it), the sentence of the result, the small print under the result (outside
 * <noscript>), the text of each <noscript> in the calculator and whether it stands in the result, the boxes, every
 * row, field or label of something that is gone, its text without the sentence on the values, and the table: block,
 * title, open, columns, rows (index, name, length, marked).
 */
function vermessen(html: string, sprache: Sprache) {
  const anzahl = [...html.matchAll(/<section\b[^>]*\bdata-rechner="alter"/g)].length;
  const r = element(html, /<section\b[^>]*\bdata-rechner="alter"[^>]*>/, 'section') ?? '';
  const absaetze = [...r.matchAll(/<\/h2>\s*<p\b[^>]*>([\s\S]*?)<\/p>\s*(?:<p\b[^>]*>([\s\S]*?)<\/p>)?/g)][0];
  const zweiter = absaetze?.[2] ?? '';
  const [regler] = tags(r, 'input').filter((i) => i.type === 'range');
  const [zahl] = tags(r, 'input').filter((i) => i['data-zahl'] === 'alter');
  const ergebnis = element(r, /<div\b[^>]*\bclass="ergebnis"[^>]*>/, 'div') ?? '';
  const NOSCRIPT = /<noscript\b[^>]*>([\s\S]*?)<\/noscript>/g;
  const block = element(r, /<details\b[^>]*>/, 'details');
  const zeilen = [...(block ?? '').matchAll(/<tr\b([^>]*\bdata-gruppe="(\d+)"[^>]*)>([\s\S]*?)<\/tr>/g)].map((m) => {
    const markierung = /<span\b[^>]*\bdata-markierung\b[^>]*>([\s\S]*?)<\/span>/.exec(m[3]);
    return {
      gruppe: Number(m[2]),
      name: text(/<th\b[^>]*>([\s\S]*?)<span\b/.exec(m[3])?.[1]),
      laenge: [...m[3].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g)].map((t) => text(t[1])),
      aktiv: /\bclass="[^"]*\baktiv\b/.test(m[1]),
      markiert: markierung ? !/\shidden\b/.test(markierung[0].slice(0, markierung[0].indexOf('>'))) : false,
      markierungText: text(markierung?.[1]),
    };
  });
  return {
    anzahl,
    einleitung: text(absaetze?.[1]),
    verweis: text(zweiter),
    verweisLinks: tags(zweiter, 'a').map((a) => a.href),
    regler: regler && { min: regler.min, max: regler.max, value: regler.value, valuetext: regler['aria-valuetext'] },
    zahl: zahl?.value,
    bereich: absatz(r, /\bclass="regler-bereich"/),
    satz: absatz(r, /\bdata-feld="satz"/),
    klein: [...ergebnis.replace(NOSCRIPT, '').matchAll(/<p\b[^>]*\bclass="klein"[^>]*>([\s\S]*?)<\/p>/g)].map((m) =>
      text(m[1]),
    ),
    ohneSkript: [...r.matchAll(NOSCRIPT)].map((m) => text(m[1])),
    ohneSkriptImErgebnis: [...ergebnis.matchAll(NOSCRIPT)].length,
    boxen: [...r.matchAll(/<p\b[^>]*\brole="note"/g)].length,
    entfallenMarkup: [...r.matchAll(/\bdata-(?:zeile|feld)="(?:status|aufsicht[^"]*|durchmesser[^"]*)"/g)].map(
      (m) => m[0],
    ),
    textOhneWerteSatz: text(r).replace(SOLL[sprache].werteSatz, ''),
    tabelle: block && {
      titel: text(/<summary\b[^>]*>([\s\S]*?)<\/summary>/.exec(block)?.[1]),
      offen: /^<details\b[^>]*\sopen\b/.test(block),
      spalten: [...block.matchAll(/<th\b[^>]*\bscope="col"[^>]*>([\s\S]*?)<\/th>/g)].map((m) => text(m[1])),
      zeilen,
    },
    tabellenImRechner: [...r.matchAll(/<table\b/g)].length,
  };
}

/** What the measured calculator must be for a range in a language, with the default age `alter`. */
function erwartet(sprache: Sprache, bereich: Bereich, alter: number) {
  const soll = SOLL[sprache];
  const r = { ...REGLER[bereich], default: alter };
  const kinder = bereich === 'kinder';
  const gruppe = gruppeFuer(alter)!;
  const hinweis = gruppe.hinweis ? ` ${sprache === 'de' ? gruppe.hinweis : hinweisEn(gruppe.hinweis)}` : '';
  const gruppen = gruppenImBereich(bereich);
  const index = (g: (typeof ALTERSGRUPPEN)[number]) => ALTERSGRUPPEN.indexOf(g);
  return {
    anzahl: 1,
    einleitung: kinder ? `${soll.einleitung} ${soll.werteSatz}` : soll.einleitung,
    verweis: kinder ? '' : soll.verweis(REGLER.kinder),
    verweisLinks: kinder ? [] : [`${url(soll.verweisPfad)}#rechner-alter`],
    regler: {
      min: String(r.min),
      max: String(r.max),
      value: String(alter),
      valuetext: `${alter} ${soll.jahre}`,
    },
    zahl: String(alter),
    bereich: soll.bereich(r),
    satz: `${satzOhneHinweis(alter, sprache)}${hinweis}`,
    klein: [regelZeile(sprache), soll.klein[bereich]],
    ohneSkript: [soll.ohneSkript],
    ohneSkriptImErgebnis: 1,
    boxen: 0,
    entfallenMarkup: [],
    tabelle: kinder
      ? {
          titel: soll.tabelle.titel,
          offen: false,
          spalten: soll.tabelle.spalten,
          zeilen: gruppen.map((g) => ({
            gruppe: index(g),
            name: gruppenName(g, sprache),
            laenge: [laengeText(g, sprache)],
            aktiv: g === gruppe,
            markiert: g === gruppe,
            markierungText: soll.tabelle.auswahl,
          })),
        }
      : undefined,
    tabellenImRechner: kinder ? 1 : 0,
  };
}

/** The measured calculator in the form of `erwartet` (the text without the sentence on the values is checked apart). */
const befund = (m: ReturnType<typeof vermessen>) => {
  const { textOhneWerteSatz: _, ...rest } = m;
  return rest;
};

/** The words that are gone, as far as they still stand in the calculator (outside the sentence on the values). */
const entfallen = (m: ReturnType<typeof vermessen>, sprache: Sprache) =>
  ENTFALLEN[sprache].filter((e) => e.muster.test(m.textOhneWerteSatz)).map((e) => e.wort);

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: 'https://www.example.org' } });
});

/** The component alone, at an address of its language (the date of the rule follows the language of the address). */
const komponente = (sprache: Sprache, kinderSeite?: boolean) =>
  container.renderToString(RechnerAlter, {
    props: { sprache, ...(kinderSeite === undefined ? {} : { kinderSeite }) },
    request: new Request(new URL(url(sprache === 'de' ? '' : 'en/'), 'https://www.example.org')),
  });

describe.each(SPRACHEN)('%s age calculator as a component', (sprache) => {
  it.each([
    { fall: 'without the property', kinderSeite: undefined, bereich: 'erwachsene' as const },
    { fall: 'kinderSeite false', kinderSeite: false, bereich: 'erwachsene' as const },
    { fall: 'kinderSeite', kinderSeite: true, bereich: 'kinder' as const },
  ])('$fall: the range, the pointer, the result, the table; nothing that is gone', async ({ kinderSeite, bereich }) => {
    const m = vermessen(await komponente(sprache, kinderSeite), sprache);
    expect(befund(m)).toEqual(erwartet(sprache, bereich, REGLER[bereich].default));
    expect(entfallen(m, sprache), 'words that are gone').toEqual([]);
  });

  it.each(['kinder', 'erwachsene'] as const)(
    '%s: every group of the range as default age gives its sentence (the note only in its group) and its marked row',
    async (bereich) => {
      const gruppen = gruppenImBereich(bereich);
      expect(gruppen.length, 'groups of the range').toBeGreaterThan(0);
      const saetze: string[] = [];
      for (const g of gruppen)
        for (const alter of [g.von, Math.min(g.bis, REGLER[bereich].max)]) {
          MODUL_REGLER[bereich].default = alter;
          const m = vermessen(await komponente(sprache, bereich === 'kinder'), sprache);
          expect(befund(m), `default age ${alter}`).toEqual(erwartet(sprache, bereich, alter));
          saetze.push(m.satz);
        }
      // the note on the harder rod stands exactly in the sentences of the group that has it
      const mitHinweis = gruppen.filter((g) => g.hinweis);
      expect(
        mitHinweis.map((g) => [g.von, g.bis]),
        'groups with a note',
      ).toEqual(bereich === 'kinder' ? [[15, 17]] : []);
      const hinweis = sprache === 'de' ? ALTERSGRUPPEN[3].hinweis! : hinweisEn(ALTERSGRUPPEN[3].hinweis);
      expect(saetze.filter((s) => s.endsWith(hinweis)).length, 'sentences with the note').toBe(mitHinweis.length * 2);
    },
  );
});

describe('the four pages with the age calculator, with the real data', () => {
  const KOMPONENTE: Record<string, unknown> = {
    'rechner/': Rechner,
    'en/calculators/': Calculators,
    'nach-dem-feuerkurs/': NachDemFeuerkurs,
    'en/after-the-fire-lighting-course/': AfterTheCourse,
  };
  it.each(SEITEN_ALTERSRECHNER)(
    '/$pfad: one age calculator for $bereich, as the component; the sentence on the values once or never',
    async ({ pfad, sprache, bereich }) => {
      const html = await container.renderToString(KOMPONENTE[pfad] as typeof Rechner, {
        request: new Request(new URL(url(pfad), 'https://www.example.org')),
      });
      const m = vermessen(html, sprache);
      expect(befund(m)).toEqual(erwartet(sprache, bereich, REGLER[bereich].default));
      expect(entfallen(m, sprache), 'words that are gone').toEqual([]);
      expect(text(html).split(SOLL[sprache].werteSatz).length - 1, 'the sentence on the values').toBe(
        bereich === 'kinder' ? 1 : 0,
      );
    },
  );
});
