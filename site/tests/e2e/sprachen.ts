// Checks for the bilingual site (docs/spec-englisch.md): German running text on English pages,
// dates per language, and the tags of an HTML page. Pure functions only, shared by
// tests/e2e/sprachen.spec.ts (every delivered page) and tests/unit/sprache.test.ts (synthetic data):
// vitest imports this file, so it must not load Playwright.
import { SITE } from '../../src/site';
import { entitaeten } from './ich-form';
import type { Sprache } from './hilfen';

/**
 * Typical German words that are no English words: function words, the Anrede and the German interface
 * texts of the site ("Zum Inhalt", "Stand dieser Seite", "Artikel folgt", "Tabelle: …", "Keine
 * Werbung"). Written in lower case or capitalised as here; a word in capitals only (MIT, DAS) is an
 * abbreviation and not counted. Left out on purpose because they are also English words: die, an,
 * in, so, was, will, also, man, war, hat, bin, fast, gift, kind, art, hell, rot, um, den, mir, dir,
 * von, im, Stand.
 */
const WOERTER = [
  'und',
  'oder',
  'nicht',
  'ist',
  'sind',
  'wird',
  'werden',
  'wurde',
  'auch',
  'noch',
  'nur',
  'schon',
  'sich',
  'dass',
  'wenn',
  'weil',
  'aber',
  'der',
  'das',
  'des',
  'dem',
  'ein',
  'eine',
  'einen',
  'einem',
  'einer',
  'eines',
  'kein',
  'keine',
  'keinen',
  'keinem',
  'keiner',
  'dieser',
  'diese',
  'dieses',
  'diesem',
  'diesen',
  'mit',
  'zum',
  'zur',
  'bei',
  'nach',
  'vom',
  'aus',
  'auf',
  'zu',
  'ich',
  'du',
  'dein',
  'deine',
  'mein',
  'meine',
  'hier',
  'jetzt',
  'mehr',
  'sehr',
  'alle',
  'ohne',
  'durch',
  'gegen',
  'unter',
  'Seite',
  'Seiten',
  'Artikel',
  'folgt',
  'Inhalt',
  'Tabelle',
  'Sprache',
  'Rechtliches',
  'Brotkrumen',
  'Hauptnavigation',
  'Vergleichstest',
  'Rechner',
  'Impressum',
  'Datenschutz\\p{L}*',
  'Kontakt',
  'Werbung',
  'Feuerstahl',
  'Zunder',
  'Funken',
  'Stahl',
  'Zielgruppen?',
  'Themen',
];

const klein = (w: string) => `[${w[0].toLowerCase()}${w[0].toUpperCase()}]${w.slice(1)}`;

/** A word from WOERTER as a whole word. */
export const DEUTSCHES_WORT = new RegExp(
  `(?<![\\p{L}\\p{N}])(?:${WOERTER.map(klein).join('|')})(?![\\p{L}\\p{N}])`,
  'gu',
);

/** Umlauts, ß and the German low quotation marks „ and ‚ (English uses ‘…’ and “…”). */
export const DEUTSCHES_ZEICHEN = /[äöüÄÖÜß„‚]/gu;

export const MONATE_DE = [
  'Januar',
  'Februar',
  'März',
  'April',
  'Mai',
  'Juni',
  'Juli',
  'August',
  'September',
  'Oktober',
  'November',
  'Dezember',
];
export const MONATE_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** A German date: "30. November 2026" or "30.11.2026". English pages write "30 November 2026". */
export const DEUTSCHES_DATUM = new RegExp(
  `(?<!\\d)\\d{1,2}\\.\\s*(?:${MONATE_DE.join('|')})(?!\\p{L})|(?<![\\d.])\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4}|\\d{2})(?![\\d])`,
  'gu',
);

/** Dates in an English but not British form: "November 30, 2026", "30th November", "30th of November". */
export const NICHT_BRITISCHES_DATUM = new RegExp(
  `(?:${MONATE_EN.join('|')})\\s+\\d{1,2}(?:st|nd|rd|th)?,?\\s+\\d{4}|\\d{1,2}(?:st|nd|rd|th)\\s+(?:of\\s+)?(?:${MONATE_EN.join('|')})`,
  'gu',
);

/**
 * German text that may stand on English pages (docs/spec-englisch.md 1.2, criterion "keinen deutschen
 * Fließtext, außer Eigennamen, Zitaten, Titeln deutscher Quellen in der Quellenliste … und dem Link auf
 * die maßgebliche deutsche Rechtsfassung"):
 *
 * - the operator's name and postal address (legal notice, privacy policy): an address is given as it
 *   is written, it is not translated;
 * - Düsseldorf: place name, location of the data centre (privacy policy);
 * - "Bayerisches Landesamt für Datenschutzaufsicht": official German name of the supervisory
 *   authority, given in brackets after its English name, so readers can find the authority;
 * - "Ödland XXL": product name of a set, written as the product is sold, as in the German original: in full ("Ödland
 *   XXL 20 cm") in the measurement tables (buying-a-striker, 6 December 2026; paracord-or-shock-cord, the FireCord table
 *   of useless-knowledge), and since 28 December 2026 also as the short name without "20 cm" where the original uses it
 *   (the paragraph on cords with extras on useless-knowledge, the sentence on the longest cord in
 *   paracord-or-shock-cord). Only this name is exempt: "Ödland" alone or in another name stays checked. The other
 *   German product names there ("Lebe die Wildnis XXL", "Forest Fundamentals Beast 8 Zoll") have no word or character
 *   the check finds, so they need no entry.
 *
 * The link to the German legal version and the German entry of the language switcher are no
 * exceptions here: they are marked lang="de-DE" and handled as elements by the browser test, as are
 * German quotes marked lang="de" (blockquote, q, also the German trade names quoted on useless-knowledge), the titles
 * of German sources in the source list of an English article (<cite lang="de">, field `sprache`, change 1.2 of the
 * spec; in the Markdown version unmarked, see ohneQuellentitel) and the German product titles of the examples on
 * useless-knowledge (<cite lang="de"> in the link of the example, field `deutsch`, 28 December 2026). German headwords
 * that the label of such a source quotes are exempt only there (HINWEIS_AUSNAHMEN). Anything else needs a new entry
 * with its reason.
 */
export const AUSNAHMEN: readonly { text: string; grund: string }[] = [
  { text: SITE.betreiber.name, grund: 'Name des Betreibers (Anschrift)' },
  { text: SITE.betreiber.strasse, grund: 'Anschrift des Betreibers' },
  { text: SITE.betreiber.ort, grund: 'Anschrift des Betreibers' },
  { text: 'Düsseldorf', grund: 'Ortsname: Standort des Rechenzentrums' },
  {
    text: 'Bayerisches Landesamt für Datenschutzaufsicht',
    grund: 'amtlicher Name der Aufsichtsbehörde, in Klammern nach dem englischen Namen',
  },
  {
    text: 'Ödland XXL',
    grund:
      'Produktname eines Sets, ganz („Ödland XXL 20 cm“, Messtabellen) oder als Kurzname wie im Original (useless-knowledge, paracord-or-shock-cord)',
  },
];

/** Soft hyphen and zero-width characters: they hide a word from the pattern, not from readers. */
const UNSICHTBAR = /[­​-‍⁠﻿]/g;

function mitKontext(t: string, m: RegExpMatchArray, art: string): string {
  const von = Math.max(0, m.index! - 40);
  return `${art} „${m[0]}“ in „${t.slice(von, m.index! + m[0].length + 40).trim()}“`;
}

/**
 * Signs of German running text in a text from an English page: German dates, typical German words,
 * umlauts, ß and German quotation marks. The exceptions are removed first.
 */
export function deutscheStellen(text: string, ausnahmen: readonly string[] = AUSNAHMEN.map((a) => a.text)): string[] {
  let t = text.replace(UNSICHTBAR, '').replace(/\s+/g, ' ');
  for (const a of ausnahmen) if (a.trim()) t = t.split(a.replace(/\s+/g, ' ')).join(' ');
  return [
    ...[...t.matchAll(DEUTSCHES_DATUM)].map((m) => mitKontext(t, m, 'Datum')),
    ...[...t.matchAll(DEUTSCHES_WORT)].map((m) => mitKontext(t, m, 'Wort')),
    ...[...t.matchAll(DEUTSCHES_ZEICHEN)].map((m) => mitKontext(t, m, 'Zeichen')),
  ];
}

const regexText = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * German words that may stand on an English page in one place only: in the label (`hinweis`) of a source with a German
 * title (`sprache: de`), in the entry of that source in the source list of the article page or of its Markdown version.
 * They are the German headwords such a label quotes from its source: the label of "DWDS: Feuerzeug" in
 * buying-a-ferro-rod is "synonym group with Feuerstahl, Feuerschläger, Schlageisen", and docs/glossar.md
 * ("Synonymgruppe mit") keeps the headwords German. Each is exempt only as a whole word; the rest of the label is in the
 * language of the page and stays checked, as does every other label, the label of a source without `sprache: de`, and
 * the same word anywhere else. Anything else needs a new entry with its reason.
 */
export const HINWEIS_AUSNAHMEN: readonly { text: string; grund: string }[] = [
  {
    text: 'Feuerstahl',
    grund: 'deutsches Stichwort, aus der Quelle (DWDS: Feuerzeug) zitiert; die Begriffsliste lässt es deutsch',
  },
  {
    text: 'Feuerschläger',
    grund: 'deutsches Stichwort, aus der Quelle (DWDS: Feuerzeug) zitiert; die Begriffsliste lässt es deutsch',
  },
  {
    text: 'Schlageisen',
    grund: 'deutsches Stichwort, aus der Quelle (DWDS: Feuerzeug) zitiert; die Begriffsliste lässt es deutsch',
  },
];

/**
 * The label (`hinweis`) of a source as the check reads it: for a source with `sprache: de` without the quoted German
 * headwords of HINWEIS_AUSNAHMEN (whole words only), for any other source unchanged; undefined without a label. Only for
 * the label in the entry of the source in the source list (ohneQuellentitel, tests/e2e/sprachen.spec.ts).
 */
export function hinweisGeprueft(quelle: { sprache?: string; hinweis?: string }): string | undefined {
  const { sprache, hinweis } = quelle;
  if (hinweis === undefined || sprache !== 'de') return hinweis;
  return HINWEIS_AUSNAHMEN.reduce(
    (t, { text }) => t.replace(new RegExp(`(?<![\\p{L}\\p{N}])${regexText(text)}(?![\\p{L}\\p{N}])`, 'gu'), ' '),
    hinweis,
  );
}

/**
 * A Markdown version without the titles of the given sources in its source list, i.e. in the entries
 * "1. [title](url)" or, with a label, "1. [title (hinweis)](url)" that src/lib/markdown.ts writes, each only with the
 * URL of its source and, if the source has one, its label. Markdown has no language markup, so the titles of German
 * sources (field `sprache`) stand there unmarked (docs/spec-englisch.md, change 1.2): exactly these titles are exempt
 * from deutscheStellen, the same words anywhere else in the text are not. The label `hinweis` is in the language of the
 * page and stays checked, except the German headwords it quotes when the source has `sprache: de` (hinweisGeprueft).
 */
export function ohneQuellentitel(
  md: string,
  quellen: readonly { titel: string; url: string; sprache?: string; hinweis?: string }[],
): string {
  let text = md;
  for (const quelle of quellen) {
    const { titel, url, hinweis } = quelle;
    const rest = hinweis ? ` (${hinweis})` : '';
    const geprueft = hinweis ? ` (${hinweisGeprueft(quelle)})` : '';
    const eintrag = new RegExp(
      `^([ \\t]{0,3}\\d+\\.[ \\t]+)\\[${regexText(titel)}${regexText(rest)}\\]\\(${regexText(url)}\\)`,
      'gm',
    );
    text = text.replace(eintrag, (_, anfang: string) => `${anfang}[${geprueft}](${url})`);
  }
  return text;
}

/** Dates that are not in the British form "30 November 2026". */
export function nichtBritischeDaten(text: string): string[] {
  const t = text.replace(/\s+/g, ' ');
  return [...t.matchAll(NICHT_BRITISCHES_DATUM)].map((m) => mitKontext(t, m, 'Datum'));
}

/**
 * The expected text of a date in the language of the page, from its ISO form "2026-11-30":
 * "30. November 2026" (German) or "30 November 2026" (British English, spec item 1). Written out
 * here instead of using src/lib/format.ts, which is under test.
 */
export function datumErwartet(iso: string, sprache: Sprache): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) throw new Error(`kein ISO-Datum: ${iso}`);
  const [, jahr, monat, tag] = m;
  const t = Number(tag);
  return sprache === 'en'
    ? `${t} ${MONATE_EN[Number(monat) - 1]} ${jahr}`
    : `${t}. ${MONATE_DE[Number(monat) - 1]} ${jahr}`;
}

/** Attributes of every tag `name` in an HTML text (names in lower case, values with entities decoded). */
export function tags(html: string, name: string): Record<string, string>[] {
  const tagRe = new RegExp(`<${name}\\b((?:[^>"']|"[^"]*"|'[^']*')*)>`, 'gi');
  const attrRe = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  return [...html.matchAll(tagRe)].map(([, attrs]) => {
    const werte: Record<string, string> = {};
    for (const [, n, d, e, o] of attrs.matchAll(attrRe)) werte[n.toLowerCase()] = entitaeten(d ?? e ?? o ?? '');
    return werte;
  });
}

/** True if the HTML page carries <meta name="robots" content="…noindex…">. */
export function istNoindex(html: string): boolean {
  return tags(html, 'meta').some((m) => (m.name ?? '').toLowerCase() === 'robots' && /noindex/i.test(m.content ?? ''));
}
