// German formatting for dates and numbers, plus the English date, and limits for lists. Used on the server and in client scripts.
import type { Sprache } from './sprache';

const datumFormat = new Intl.DateTimeFormat('de-DE', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  // Dates from frontmatter ("2026-10-22") are parsed as UTC midnight.
  timeZone: 'UTC',
});

/** "22. Oktober 2026" */
export function datumDeutsch(datum: Date | string): string {
  return datumFormat.format(typeof datum === 'string' ? new Date(datum) : datum);
}

const datumFormatEn = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** "22 October 2026" (British English, docs/spec-englisch.md item 1). */
export function datumEnglisch(datum: Date | string): string {
  return datumFormatEn.format(typeof datum === 'string' ? new Date(datum) : datum);
}

/** Date as text in the language of the page: "22. Oktober 2026" or "22 October 2026". */
export function datumText(datum: Date | string, sprache: Sprache): string {
  return sprache === 'en' ? datumEnglisch(datum) : datumDeutsch(datum);
}

/** "2026-10-22" for the datetime attribute of <time>. */
export function datumIso(datum: Date | string): string {
  const d = typeof datum === 'string' ? new Date(datum) : datum;
  return d.toISOString().slice(0, 10);
}

/** German number format with a fixed number of decimals, e.g. zahl(8.24, 1) -> "8,2". */
export function zahl(wert: number, nachkommastellen = 0): string {
  return new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: nachkommastellen,
    maximumFractionDigits: nachkommastellen,
  }).format(wert);
}

/** German number format that shows decimals only when needed (max. 2), e.g. 6 -> "6", 6.4 -> "6,4". */
export function zahlFlexibel(wert: number): string {
  return new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 }).format(wert);
}

/**
 * Number in the language of the page, decimals only when needed (max. 2): German decimal comma ("7,5"), English
 * decimal point ("7.5"). A negative value gets the real minus sign U+2212 ("−0,8"), not the hyphen.
 */
export function zahlSprache(wert: number, sprache: Sprache): string {
  const text =
    sprache === 'en' ? new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }).format(wert) : zahlFlexibel(wert);
  return text.replace(/^-/, '\u2212');
}

/** Number for a text input field: German decimal comma, no thousands separator, e.g. 7.5 -> "7,5". */
export function zahlEingabe(wert: number): string {
  return String(wert).replace('.', ',');
}

/** Number with optional unit, e.g. mitEinheit(7.5, 'mm') -> "7,5 mm", mitEinheit(5, '') -> "5". */
export function mitEinheit(wert: number, einheit = ''): string {
  return einheit ? `${zahlFlexibel(wert)} ${einheit}` : zahlFlexibel(wert);
}

/**
 * The site's own label about a source (`hinweis`), as it stands after the title of a source in the source
 * list: " (manufacturer page)", or "" without a label. In the language of the page, never part of the title.
 */
export function quellenHinweis(quelle: { hinweis?: string }): string {
  return quelle.hinweis ? ` (${quelle.hinweis})` : '';
}

/** A source list of an article with more entries than this is collapsed (QuellenKlappe.astro), in both languages. */
export const QUELLEN_OFFEN_MAX = 5;
