// Order of the buying guide, checked on the Markdown sources (sammlungen.ts), no build, no browser:
// - the buying guide (blog/feuerstahl-worauf-achten, and the English article that names it as `original`) has its
//   checklist as the first ## section after the summary: the heading right after the one with the words "Kurz gesagt"
//   ("In short") has the word "Checkliste" ("Checklist");
// - it has one checklist section only (moved, not copied), and that section holds the list, not only the heading.
// The headings are the operator's wording, so the tests look for words, as whole words anywhere in a heading
// ("Checkliste vor dem Kauf", "Kurze Checkliste", "Kauf-Checkliste"; not "Checklisten"), never for whole headings.
// The same order in the parents' article: kinder-sicherheit.test.ts.
import { describe, expect, it } from 'vitest';
import type { Artikel, ArtikelEn } from '../../src/lib/blog';
import { abschnitte, punkte } from './abschnitte';
import { sammlungAusDateien } from './sammlungen';

/** What the tests rely on in the buying guide: its German slug and the words of two ## headings. */
const KAUFBERATUNG = {
  original: 'feuerstahl-worauf-achten',
  de: { kurz: 'Kurz gesagt', checkliste: 'Checkliste' },
  en: { kurz: 'In short', checkliste: 'Checklist' },
} as const;

/** At least this many checklist items (today 10 in each language), so that a heading moved without its list fails. */
const MINDESTENS = 3;

/** The buying guide in a language: the German article by its slug, the English one by its `original`. */
const ARTIKEL: Record<'de' | 'en', () => (Artikel | ArtikelEn)[]> = {
  de: () => sammlungAusDateien('blog').filter((a) => a.id === KAUFBERATUNG.original),
  en: () => sammlungAusDateien('blog-en').filter((a) => a.data.original === KAUFBERATUNG.original),
};

/** True if `titel` has the word(s) `worte` as whole words, in any case: "Kurze Checkliste …", not "Checklisten". */
const hatWorte = (titel: string, worte: string) =>
  new RegExp(`(?<![\\p{L}\\d])${worte.split(/\s+/).join('\\s+')}(?![\\p{L}\\d])`, 'iu').test(titel);

describe.each(['de', 'en'] as const)('buying guide (%s)', (sprache) => {
  const namen = KAUFBERATUNG[sprache];
  const treffer = ARTIKEL[sprache]();
  const teile = abschnitte(treffer[0]?.body ?? '');
  const ueberschriften = `## headings: ${teile.map((a) => a.titel).join(' | ')}`;

  it('exists once', () => {
    expect(
      treffer.map((a) => a.filePath),
      `${sprache} article for ${KAUFBERATUNG.original}`,
    ).toHaveLength(1);
  });

  it(`has the section „${namen.checkliste}“ with its list right after „${namen.kurz}“, and only there`, () => {
    const kurz = teile.findIndex((a) => hatWorte(a.titel, namen.kurz));
    expect(kurz, ueberschriften).toBeGreaterThanOrEqual(0);
    expect(hatWorte(teile[kurz + 1]?.titel ?? '', namen.checkliste), ueberschriften).toBe(true);
    const listen = teile.filter((a) => hatWorte(a.titel, namen.checkliste));
    expect(listen, ueberschriften).toHaveLength(1);
    expect(punkte(listen[0]!.text).length, `items of „${listen[0]!.titel}“`).toBeGreaterThanOrEqual(MINDESTENS);
  });
});

describe('words in a heading', () => {
  it.each([
    ['Checkliste vor dem Kauf', 'Checkliste', true],
    ['Kurze Checkliste vor dem Kauf', 'Checkliste', true],
    ['Die Kauf-Checkliste', 'Checkliste', true],
    ['Checklisten im Vergleich', 'Checkliste', false],
    ['Was ist mit „Feuerstahl“ gemeint?', 'Checkliste', false],
    ['Kurz gesagt', 'Kurz gesagt', true],
    ['Kurz gesagt: das Wichtigste', 'Kurz gesagt', true],
    ['Kurz zusammengefasst', 'Kurz gesagt', false],
    ['Checklist before buying', 'Checklist', true],
    ['A short checklist before buying', 'Checklist', true],
    ['Checklists compared', 'Checklist', false],
    ['In short', 'In short', true],
    ['In shortened form', 'In short', false],
    ['Within short reach', 'In short', false],
  ] as const)('„%s“ has „%s“: %s', (titel, worte, erwartet) => {
    expect(hatWorte(titel, worte)).toBe(erwartet);
  });
});
