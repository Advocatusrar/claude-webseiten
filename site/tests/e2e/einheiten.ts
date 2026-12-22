// Number and unit on one line (operator decision of 22 December 2026, site/CLAUDE.md): the units and patterns the
// browser tests look for in visible text (einheiten.spec.ts on the delivered pages; rechner.spec.ts,
// comparison-rechner.spec.ts and setfinder.spec.ts on the texts their scripts write). Written out here, not read from
// src/lib/einheiten.ts, which is under test; the rule case by case: tests/unit/einheiten.test.ts.

/** The no-break space. */
export const NB = '\u00a0';

export const EINHEITEN = [
  'mm',
  'cm',
  'km',
  'm',
  'µm',
  'mg',
  'g',
  'kg',
  'oz',
  'lb',
  'lbs',
  '°C',
  '°F',
  '%',
  'inch',
  'inches',
  'Zoll',
  'kB',
  'KB',
  'MB',
  'GB',
  'HRC',
  'HV',
];
const EINHEIT = String.raw`(?:${EINHEITEN.join('|')})[²³]?(?![\p{L}\p{N}_])`;
/** A number, a normal space or line break, a unit. */
export const OFFEN = new RegExp(String.raw`\d[ \t\r\n]+${EINHEIT}`, 'gu');
/** A number, a no-break space, a unit. */
export const GESCHUETZT = new RegExp(String.raw`\d${NB}+${EINHEIT}`, 'gu');

/** Each match of a pattern in a text, with some text around it, for messages. */
export const treffer = (text: string, muster: RegExp) =>
  [...text.matchAll(muster)].map((m) => JSON.stringify(text.slice(Math.max(0, m.index - 25), m.index + 15)));

/** Number and unit in a visible text: the places with a normal space between them, and the count of protected ones. */
export const zahlUndEinheit = (text: string) => ({
  offen: treffer(text, OFFEN),
  geschuetzt: [...text.matchAll(GESCHUETZT)].length,
});
