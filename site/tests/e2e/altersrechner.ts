// The age calculator (RechnerAlter.astro, RechnerAlterEn.astro) as the tests expect it after the operator's decision of
// 18 December 2026: the minimum overall length of the rod is his rule for every age group, no diameter, no supervision
// line, no box with provisional values. Two age ranges from one data file: `kinder` (5 to 17) on "Nach dem Feuerkurs" and
// its English page, `erwachsene` (from 18) on /rechner/ and /en/calculators/. Everything here is read from
// src/data/rechner.json (once, at import), not through src/lib/rechner.ts, so the tests do not reuse the code under test;
// the wording around the numbers is written out. No browser APIs: vitest imports this file as well.
import { readFileSync } from 'node:fs';
import type { Altersgruppe, RechnerDaten, Regler } from '../../src/lib/rechner';
import type { Sprache } from './hilfen';

export const RECHNER_DATEN = JSON.parse(
  readFileSync(new URL('../../src/data/rechner.json', import.meta.url), 'utf8'),
) as RechnerDaten;

/** The age groups in the order of the data file (`data-gruppe` of a table row is the index in this list). */
export const ALTERSGRUPPEN: Altersgruppe[] = RECHNER_DATEN.stablaenge_nach_alter.altersgruppen;

export type Bereich = 'kinder' | 'erwachsene';
export const BEREICHE: Bereich[] = ['kinder', 'erwachsene'];

/** The slider of each range. */
export const REGLER: Record<Bereich, Regler> = {
  kinder: RECHNER_DATEN.stablaenge_nach_alter.regler.kinder,
  erwachsene: RECHNER_DATEN.stablaenge_nach_alter.regler.erwachsene,
};

/** Every age the slider of a range can take. */
export function alleAlter(bereich: Bereich): number[] {
  const { min, max, step } = REGLER[bereich];
  return Array.from({ length: Math.floor((max - min) / step + 1e-9) + 1 }, (_, i) => min + i * step);
}

/** The group of an age, or undefined. */
export const gruppeFuer = (alter: number): Altersgruppe | undefined =>
  ALTERSGRUPPEN.find((g) => alter >= g.von && alter <= g.bis);

/** The groups a range shows: those an age of its slider falls into, in the order of the data file. */
export const gruppenImBereich = (bereich: Bereich): Altersgruppe[] => {
  const alter = alleAlter(bereich);
  return ALTERSGRUPPEN.filter((g) => alter.some((a) => a >= g.von && a <= g.bis));
};

/** The highest age of the data: the group reaching it is named "ab 18 Jahren" / "From age 18". */
export const HOECHSTES_ALTER = Math.max(...ALTERSGRUPPEN.map((g) => g.bis));

/** The pages with the age calculator, their language and range. */
export const SEITEN_ALTERSRECHNER: { pfad: string; sprache: Sprache; bereich: Bereich }[] = [
  { pfad: 'rechner/', sprache: 'de', bereich: 'erwachsene' },
  { pfad: 'en/calculators/', sprache: 'en', bereich: 'erwachsene' },
  { pfad: 'nach-dem-feuerkurs/', sprache: 'de', bereich: 'kinder' },
  { pfad: 'en/after-the-fire-lighting-course/', sprache: 'en', bereich: 'kinder' },
];

/** A number as the page writes it: German with a decimal comma, English with a point, at most two decimals. */
const zahlText = (wert: number, sprache: Sprache) =>
  new Intl.NumberFormat(sprache === 'de' ? 'de-DE' : 'en-GB', { maximumFractionDigits: 2, useGrouping: false }).format(
    wert,
  );

/** The name of a group in the row of the table: "5 bis 8 Jahre" / "Age 5 to 8", the oldest "ab 18 Jahren" / "From age 18". */
export function gruppenName(g: Altersgruppe, sprache: Sprache): string {
  const offen = g.bis >= HOECHSTES_ALTER;
  if (sprache === 'de') return offen ? `ab ${g.von} Jahren` : `${g.von} bis ${g.bis} Jahre`;
  return offen ? `From age ${g.von}` : `Age ${g.von} to ${g.bis}`;
}

/**
 * The minimum length of a group as the page writes it, in centimetres (the data keeps millimetres): "ab 20 cm",
 * "ab 9,5 cm" / "at least 20 cm", "at least 9.5 cm".
 */
export function laengeText(g: Altersgruppe, sprache: Sprache): string {
  const cm = zahlText(g.laenge_mm.min / 10, sprache);
  return sprache === 'de' ? `ab ${cm} cm` : `at least ${cm} cm`;
}

/** The age as the sentence of the result writes it: "10 Jahre" / "10 years". */
export const alterText = (alter: number, sprache: Sprache) =>
  sprache === 'de' ? `${alter} ${alter === 1 ? 'Jahr' : 'Jahre'}` : `${alter} ${alter === 1 ? 'year' : 'years'}`;

/**
 * The sentence of the result for an age without its note: "Richtwert für 10 Jahre: Stablänge ab 15 cm (meine Regel)." /
 * "Guide value for 10 years: rod length at least 15 cm (my rule)."
 */
export function satzOhneHinweis(alter: number, sprache: Sprache): string {
  const g = gruppeFuer(alter);
  if (!g) throw new Error(`no age group for ${alter}`);
  return sprache === 'de'
    ? `Richtwert für ${alterText(alter, 'de')}: Stablänge ${laengeText(g, 'de')} (meine Regel).`
    : `Guide value for ${alterText(alter, 'en')}: rod length ${laengeText(g, 'en')} (my rule).`;
}

/**
 * The English wording of the notes of the data file, written out (src/lib/rechner-en.ts translates them for the page).
 * The note of 15 to 17 is the operator's assessment since 23 December 2026.
 */
const HINWEIS_EN: Record<string, string> = {
  'Nach meiner Einschätzung darf es ab diesem Alter auch ein härterer Stab sein.':
    'In my assessment, a harder rod is also allowed from this age.',
};

/** The note of a group as the result shows it after the sentence, or '' (no note). */
export function hinweisText(g: Altersgruppe, sprache: Sprache): string {
  if (!g.hinweis) return '';
  if (sprache === 'de') return g.hinweis;
  const en = HINWEIS_EN[g.hinweis];
  if (!en) throw new Error(`no English wording for the note "${g.hinweis}" in the tests`);
  return en;
}

/** The whole sentence of the result for an age: the sentence and, if its group has one, the note after it. */
export function ergebnisSatz(alter: number, sprache: Sprache): string {
  const hinweis = hinweisText(gruppeFuer(alter)!, sprache);
  return `${satzOhneHinweis(alter, sprache)}${hinweis ? ` ${hinweis}` : ''}`;
}

/** The date of the operator's rule ("18. Dezember 2026" / "18 December 2026"). */
export function regelStand(sprache: Sprache): string {
  const iso = RECHNER_DATEN.stablaenge_nach_alter.stand ?? RECHNER_DATEN.stand ?? '';
  return new Intl.DateTimeFormat(sprache === 'de' ? 'de-DE' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`));
}

/** The line under the result: the date of the rule ("Stand: 18. Dezember 2026" / "As of 18 December 2026"). */
export const regelZeile = (sprache: Sprache) =>
  sprache === 'de' ? `Stand: ${regelStand('de')}` : `As of ${regelStand('en')}`;

/** Words the age calculator no longer uses anywhere (decision of 18 December 2026). */
export const ENTFALLEN: Record<Sprache, { wort: string; muster: RegExp }[]> = {
  de: [
    { wort: 'Durchmesser', muster: /durchmesser/i },
    { wort: 'Aufsicht', muster: /aufsicht/i },
    { wort: 'Vorläufige Werte', muster: /vorläufig/i },
    { wort: 'Annahme', muster: /\bannahme/i },
    { wort: 'Platzhalter', muster: /platzhalter/i },
    { wort: 'Herkunft', muster: /herkunft/i },
  ],
  en: [
    { wort: 'diameter', muster: /diameter/i },
    { wort: 'supervision', muster: /supervis/i },
    { wort: 'provisional', muster: /provisional/i },
    { wort: 'assumption', muster: /assumption/i },
    { wort: 'placeholder', muster: /placeholder/i },
    { wort: 'origin', muster: /\borigin\b/i },
  ],
};
