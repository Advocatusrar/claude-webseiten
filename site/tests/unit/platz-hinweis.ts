// The sentence that says how the overall rank („Gesamtplatzierung“) is calculated, written out once for the tests: the
// comparison pages say it after the sentence on the order of the cards (tests/unit/messdaten.test.ts), the product page
// under "Plätze je Messwert" (tests/unit/produktseite-layout.test.ts). Both pages have to show exactly this text, so they
// cannot drift apart; src/lib/messdaten.ts holds it as PLATZ_HINWEIS (checked against this in messdaten.test.ts). The
// wording is the operator's of 18 December 2026 (docs/spec-daten.md, change 1.4, revised the same day: „ergibt sich aus
// dem Durchschnitt“ / "is based on the average"; the German name „Die Gesamtplatzierung“ instead of „Der Gesamtplatz“
// since the release of package 3 the same day, the English sentence unchanged): it starts by saying that the overall
// rank comes from the average of the ranks for five values and names them, in the order of the rows of "Plätze je Messwert" on
// the product page (PLATZ_WERTE, checked against those rows in produktseite-layout.test.ts). The names in the sentence
// match the rows in meaning, not word for word ("Gesamtlänge des Stabs" for the row "Stab gesamt").
import type { Sprache } from '../../src/lib/sprache';

export const PLATZ_SATZ: Record<Sprache, string> = {
  de: 'Die Gesamtplatzierung ergibt sich aus dem Durchschnitt der Plätze bei fünf Werten: nutzbare Stablänge, Gesamtlänge des Stabs, freie Schnur, Durchmesser des Stabs und Griff des Strikers. Bei jedem Wert bekommt der größte Wert Platz 1, alle fünf zählen gleich. Fehlt ein Wert, zählt er als letzter Platz.',
  en: 'The overall rank is based on the average of the ranks for five values: usable rod length, overall rod length, free cord, rod diameter and striker handle. For each value the largest value gets rank 1; all five count equally. If a value is missing, it counts as the last rank.',
};

/** The words before the five values in the first sentence of PLATZ_SATZ, per language. */
export const PLATZ_EINLEITUNG: Record<Sprache, string> = {
  de: 'Die Gesamtplatzierung ergibt sich aus dem Durchschnitt der Plätze bei fünf Werten:',
  en: 'The overall rank is based on the average of the ranks for five values:',
};

/**
 * The five values the sentence names, each with the label of its row in "Plätze je Messwert" on the product page, in
 * the order of those rows: [label of the row, the words of the sentence].
 */
export const PLATZ_WERTE: Record<Sprache, [string, string][]> = {
  de: [
    ['Nutzbare Stablänge', 'nutzbare Stablänge'],
    ['Stab gesamt', 'Gesamtlänge des Stabs'],
    ['Freie Schnur (berechnet)', 'freie Schnur'],
    ['Durchmesser Stab', 'Durchmesser des Stabs'],
    ['Griff Striker', 'Griff des Strikers'],
  ],
  en: [
    ['Usable rod length', 'usable rod length'],
    ['Overall rod length', 'overall rod length'],
    ['Free cord (calculated)', 'free cord'],
    ['Rod diameter', 'rod diameter'],
    ['Striker handle', 'striker handle'],
  ],
};

/**
 * The sentences the comparison pages add under "Sets (13)" since 24 December 2026 (operator; English the translation
 * of docs/glossar.md), written out once for the tests: right after PLATZ_SATZ that the overall rank is no rating of
 * quality, then in the paragraph after it the origin of the measured sets and the pointer to the set finder (the text
 * and the page of its link). Only on the comparison pages, not in their head: the product page keeps PLATZ_SATZ alone
 * (tests/unit/produktseite-layout.test.ts). The sentence on the origin holds only while no measured set was supplied by
 * a manufacturer (.claude/rules/vergleichstest.md; tests/unit/messdaten.test.ts checks it against the product texts).
 */
export const SETS_SAETZE: Record<
  Sprache,
  { keineBewertung: string; herkunft: string; setFinder: { satz: string; link: string; pfad: string } }
> = {
  de: {
    keineBewertung: 'Die Gesamtplatzierung ist keine Bewertung der Qualität.',
    herkunft: 'Alle gemessenen Sets sind selbst gekauft, keins hat ein Hersteller gestellt.',
    setFinder: { satz: 'Welches Set zu dir passt, zeigt der Set-Finder.', link: 'Set-Finder', pfad: 'set-finder/' },
  },
  en: {
    keineBewertung: 'The overall rank is not a rating of quality.',
    herkunft: 'I bought all the measured sets myself; no manufacturer supplied any of them.',
    setFinder: { satz: 'The set finder shows which set suits you.', link: 'set finder', pfad: 'en/set-finder/' },
  },
};
