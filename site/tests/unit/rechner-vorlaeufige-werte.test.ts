// The box "Vorläufige Werte" / "Provisional values" of the age calculator (RechnerAlter.astro, RechnerAlterEn.astro)
// and the caption of its table "Alle Altersgruppen" / "All age groups" while age groups are assumptions. Since
// 6 December 2026 (operator's decision) the box says nothing about supervision: neither "auch die Hinweise zur Aufsicht"
// / "including the supervision notes" nor an age span of them, and the caption reads "Neue Richtwerte zu Stabgrößen,
// Stand: …" / "New guide values for rod sizes, last checked: …". The label of the supervision line (plain for
// `aufsicht_status: "verweis"`) is checked in rechner-aufsicht.test.ts.
// The calculator is rendered in both languages with src/data/rechner.json, whose statuses and rod length rules this test
// sets (and restores afterwards), so every box variant is checked whatever the operator enters: every group an
// assumption ("Alle Werte …"), every group an assumption but the rod length of some groups the operator's rule ("Die
// Stablänge bis … Jahre folgt meiner Regel … Alle anderen Werte …", operator's decision of 13 December 2026, the age
// of the oldest rule group), every group an assumption and the rod length of every group the rule (the real data since
// 13 December 2026: "Die Stablänge folgt meiner Regel: … ab 5 Jahren …, ab 16 Jahren genügen mindestens 7,5 cm. Alle
// anderen Werte …"), and only some groups assumptions ("Einige Altersgruppen …", with or without the rule).
// The small print under the result says that the length follows the rule when a group has it ("Die Länge folgt meiner
// Regel, …" / "The length follows my rule; …"), otherwise that the ranges are provisional. The groups keep their other
// fields, including a "verweis" group if the data file has one.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import RechnerAlter from '../../src/components/RechnerAlter.astro';
import daten from '../../src/data/rechner.json';
import type { RechnerDaten, Status } from '../../src/lib/rechner';
import { entitaeten } from '../e2e/ich-form';

/** The age groups of the data module the component imports; it reads them on each render. */
const GRUPPEN = (daten as unknown as RechnerDaten).stablaenge_nach_alter.altersgruppen;
const ECHTE_STATUS = GRUPPEN.map((g) => g.status);
const ECHTE_REGEL = GRUPPEN.map((g) => g.laenge_status);

/**
 * The groups that get the rule in the cases with the rule: the first two (so the box names the end of the second), or
 * every group (`alle`, the real data since 13 December 2026: the box then names both lengths).
 */
const REGEL_GRUPPEN = [0, 1];

/**
 * The cases: the status of each group (all assumptions, or the first group from a source and the rest assumptions),
 * whether the first two groups have the rod length by rule, and the words the box goes on with after its label, which
 * show that the render used these statuses.
 */
const FAELLE: Record<
  string,
  {
    status: (i: number) => Status;
    regel: boolean | 'alle';
    wort: Record<'de' | 'en', string>;
    auch?: Record<'de' | 'en', string>;
  }
> = {
  alle: { status: () => 'annahme', regel: false, wort: { de: 'Alle', en: 'All' } },
  'alle, Länge nach Regel': {
    status: () => 'annahme',
    regel: true,
    wort: {
      de: `Die Stablänge bis ${GRUPPEN[1].bis} Jahre folgt meiner Regel: Ein Stab mit mindestens 20 cm Gesamtlänge ist für Kinder ab 5 Jahren geeignet.`,
      en: `The rod length up to age ${GRUPPEN[1].bis} follows my rule: a rod at least 20 cm long overall is suitable for children from age 5.`,
    },
    auch: { de: 'Alle anderen Werte dieses Rechners', en: 'All other values in this calculator' },
  },
  'alle, Länge nach Regel für jede Gruppe': {
    status: () => 'annahme',
    regel: 'alle',
    wort: {
      de: 'Die Stablänge folgt meiner Regel: Ein Stab mit mindestens 20 cm Gesamtlänge ist für Kinder ab 5 Jahren geeignet, ab 16 Jahren genügen mindestens 7,5 cm.',
      en: 'The rod length follows my rule: a rod at least 20 cm long overall is suitable for children from age 5, and from age 16 at least 7.5 cm is enough.',
    },
    auch: { de: 'Alle anderen Werte dieses Rechners', en: 'All other values in this calculator' },
  },
  einige: { status: (i) => (i === 0 ? 'quelle' : 'annahme'), regel: false, wort: { de: 'Einige', en: 'Some' } },
  'einige, Länge nach Regel': {
    status: (i) => (i === 0 ? 'quelle' : 'annahme'),
    regel: true,
    wort: { de: 'Einige', en: 'Some' },
  },
};

/** The small print under the result, with and without groups whose length is the rule. */
const KLEIN = {
  de: {
    regel: 'Die Länge folgt meiner Regel, die Spannen für den Durchmesser sind vorläufige Richtwerte.',
    ohne: 'Die Spannen sind vorläufige Richtwerte.',
  },
  en: {
    regel: 'The length follows my rule; the ranges for the diameter are provisional guide values.',
    ohne: 'The ranges are provisional guide values.',
  },
} as const;

/** The start of the box and of the caption in each language. */
const BOX = { de: 'Vorläufige Werte:', en: 'Provisional values:' } as const;
const CAPTION = {
  de: /^Neue Richtwerte zu Stabgrößen, Stand: \S/,
  en: /^New guide values for rod sizes, last checked: \S/,
};

/** Supervision in any form: Aufsicht, beaufsichtigt, supervision, supervised, supervise … */
const AUFSICHT = /aufsicht|supervis/i;

/** The text of an HTML fragment: tags removed, character references decoded, white space collapsed. */
const text = (fragment: string) =>
  entitaeten(fragment.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,])/g, '$1')
    .trim();

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});
afterAll(() =>
  GRUPPEN.forEach((g, i) => {
    g.status = ECHTE_STATUS[i];
    g.laenge_status = ECHTE_REGEL[i];
  }),
);

/**
 * The texts of the note boxes starting with "Vorläufige Werte:" / "Provisional values:", of the table caption and of the
 * small print right after the announcement of the result.
 */
async function rendern(sprache: 'de' | 'en') {
  const html = await container.renderToString(RechnerAlter, { props: { sprache } });
  const boxen = [...html.matchAll(/<p\b[^>]*\brole="note"[^>]*>([\s\S]*?)<\/p>/g)]
    .map((m) => text(m[1]))
    .filter((t) => t.startsWith(BOX[sprache]));
  const caption = html.match(/<caption\b[^>]*\bid="alt-tabelle-caption"[^>]*>([\s\S]*?)<\/caption>/)?.[1];
  const klein = html.match(/\bdata-ansage\b[^>]*><\/p>\s*<p\b[^>]*\bclass="klein"[^>]*>([\s\S]*?)<\/p>/)?.[1];
  return {
    boxen,
    caption: caption === undefined ? undefined : text(caption),
    klein: klein === undefined ? undefined : text(klein),
  };
}

describe('age calculator while age groups are assumptions, German and English', () => {
  for (const [fall, { status, regel, wort, auch }] of Object.entries(FAELLE)) {
    it(`${fall}: the box "Vorläufige Werte" never mentions supervision; the caption is "Neue Richtwerte …"`, async () => {
      GRUPPEN.forEach((g, i) => {
        g.status = status(i);
        g.laenge_status = regel === 'alle' || (regel && REGEL_GRUPPEN.includes(i)) ? 'regel' : undefined;
      });
      for (const sprache of ['de', 'en'] as const) {
        const { boxen, caption, klein } = await rendern(sprache);
        expect(boxen, `${sprache}: one box "${BOX[sprache]}"`).toHaveLength(1);
        expect(
          boxen[0].startsWith(`${BOX[sprache]} ${wort[sprache]}`),
          `${sprache}: box for "${fall}": ${boxen[0]}`,
        ).toBe(true);
        // "Alle" / "All" as a whole word (not "Alle anderen"), "Einige" / "Some" likewise
        if (!regel || status(0) === 'quelle')
          expect(boxen[0], `${sprache}: box`).toMatch(
            new RegExp(`^${BOX[sprache]} ${wort[sprache]} (?!anderen|other)`),
          );
        if (auch) expect(boxen[0], `${sprache}: box`).toContain(auch[sprache]);
        expect(boxen[0], `${sprache}: box`).not.toMatch(AUFSICHT);
        expect(caption, `${sprache}: caption`).toMatch(CAPTION[sprache]);
        expect(klein, `${sprache}: small print`).toMatch(new RegExp(`^${KLEIN[sprache][regel ? 'regel' : 'ohne']} `));
      }
    });
  }
});
