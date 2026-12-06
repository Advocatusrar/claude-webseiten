// The box "Vorläufige Werte" / "Provisional values" of the age calculator (RechnerAlter.astro, RechnerAlterEn.astro)
// and the caption of its table "Alle Altersgruppen" / "All age groups" while age groups are assumptions. Since
// 6 December 2026 (operator's decision) the box says nothing about supervision: neither "auch die Hinweise zur Aufsicht"
// / "including the supervision notes" nor an age span of them, and the caption reads "Neue Richtwerte zu Stabgrößen,
// Stand: …" / "New guide values for rod sizes, last checked: …". The label of the supervision line (plain for
// `aufsicht_status: "verweis"`) is checked in rechner-aufsicht.test.ts.
// The calculator is rendered in both languages with src/data/rechner.json, whose statuses this test sets (and restores
// afterwards), so both box variants are checked whatever the operator enters: every group an assumption ("Alle Werte …")
// and only some ("Einige Altersgruppen …"). The groups keep their other fields, including a "verweis" group if the data
// file has one.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import RechnerAlter from '../../src/components/RechnerAlter.astro';
import daten from '../../src/data/rechner.json';
import type { RechnerDaten, Status } from '../../src/lib/rechner';
import { entitaeten } from '../e2e/ich-form';

/** The age groups of the data module the component imports; it reads them on each render. */
const GRUPPEN = (daten as unknown as RechnerDaten).stablaenge_nach_alter.altersgruppen;
const ECHTE_STATUS = GRUPPEN.map((g) => g.status);

/**
 * The cases: the status of each group (all assumptions, or the first group from a source and the rest assumptions) and
 * the word the box goes on with after its label, which shows that the render used these statuses.
 */
const FAELLE: Record<'alle' | 'einige', { status: (i: number) => Status; wort: Record<'de' | 'en', string> }> = {
  alle: { status: () => 'annahme', wort: { de: 'Alle', en: 'All' } },
  einige: { status: (i) => (i === 0 ? 'quelle' : 'annahme'), wort: { de: 'Einige', en: 'Some' } },
};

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
afterAll(() => GRUPPEN.forEach((g, i) => (g.status = ECHTE_STATUS[i])));

/** The texts of the note boxes starting with "Vorläufige Werte:" / "Provisional values:" and of the table caption. */
async function rendern(sprache: 'de' | 'en') {
  const html = await container.renderToString(RechnerAlter, { props: { sprache } });
  const boxen = [...html.matchAll(/<p\b[^>]*\brole="note"[^>]*>([\s\S]*?)<\/p>/g)]
    .map((m) => text(m[1]))
    .filter((t) => t.startsWith(BOX[sprache]));
  const caption = html.match(/<caption\b[^>]*\bid="alt-tabelle-caption"[^>]*>([\s\S]*?)<\/caption>/)?.[1];
  return { boxen, caption: caption === undefined ? undefined : text(caption) };
}

describe('age calculator while age groups are assumptions, German and English', () => {
  for (const [fall, { status, wort }] of Object.entries(FAELLE)) {
    it(`${fall}: the box "Vorläufige Werte" never mentions supervision; the caption is "Neue Richtwerte …"`, async () => {
      GRUPPEN.forEach((g, i) => (g.status = status(i)));
      for (const sprache of ['de', 'en'] as const) {
        const { boxen, caption } = await rendern(sprache);
        expect(boxen, `${sprache}: one box "${BOX[sprache]}"`).toHaveLength(1);
        expect(boxen[0], `${sprache}: box for "${fall}"`).toMatch(new RegExp(`^${BOX[sprache]} ${wort[sprache]}\\b`));
        expect(boxen[0], `${sprache}: box`).not.toMatch(AUFSICHT);
        expect(caption, `${sprache}: caption`).toMatch(CAPTION[sprache]);
      }
    });
  }
});
