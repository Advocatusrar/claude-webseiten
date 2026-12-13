// Numbers of a text in one form for both languages, to compare a translation with its German original
// (tests/unit/uebersetzung.test.ts, tests/unit/diagramm-tabelle.test.ts): German writes „9,0“, „12.000“ and
// „22.11.2026“, British English „9.0“, „12,000“ and „22 November 2026“ (docs/glossar.md, „Schreibweise“). Numbers
// written as words („elf“, „eleven“) are not numbers here. Pure functions only.
import type { Sprache } from '../e2e/hilfen';
import { datumErwartet } from '../e2e/sprachen';

/** A German date written with points, „22.11.2026“: day, month, year. */
const DATUM_DE = /(?<![\d.,])(\d{1,2})\.(\d{1,2})\.(\d{4})(?![.,]?\d)/g;
/** A number with its separators: „9,0“, „12.000“, „2.0“, „12,000.5“. */
const ZAHL = /\d+(?:[.,]\d+)*/g;
/** A number grouped in thousands in the language: German „12.000“ or „12.000,5“, English „12,000“ or „12,000.5“. */
const TAUSENDER: Record<Sprache, RegExp> = {
  de: /^\d{1,3}(?:\.\d{3})+(?:,\d+)?$/,
  en: /^\d{1,3}(?:,\d{3})+(?:\.\d+)?$/,
};

/**
 * The numbers of a text in their order, as English writes them without thousands separators: „9,0“ (German) and
 * „9.0“ (English) are both „9.0“, „12.000“ and „12,000“ both „12000“, a German date „22.11.2026“ is „22“ and „2026“
 * as in „22 November 2026“. A point in a German number that groups no thousands stays a point („FireSteel 2.0“, a
 * name); a comma in an English one that groups no thousands stays a comma, so „1,6“ in an English text differs from
 * the German „1,6“.
 */
export function zahlen(text: string, sprache: Sprache): string[] {
  const t =
    sprache === 'de'
      ? text.replace(DATUM_DE, (_, tag: string, monat: string, jahr: string) =>
          datumErwartet(`${jahr}-${monat.padStart(2, '0')}-${tag.padStart(2, '0')}`, 'en'),
        )
      : text;
  return [...t.matchAll(ZAHL)].map(({ 0: z }) => {
    if (TAUSENDER[sprache].test(z)) return z.replace(sprache === 'de' ? /\./g : /,/g, '').replace(',', '.');
    return sprache === 'de' ? z.replace(/,/g, '.') : z;
  });
}
