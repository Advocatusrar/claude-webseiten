// The sentence that says how the overall rank by measurements is calculated, written out once for the tests: the
// comparison pages say it after the sentence on the order of the cards (tests/unit/messdaten.test.ts), the product page
// under "Plätze je Messwert" (tests/unit/produktseite-layout.test.ts). Both pages have to show exactly this text, so they
// cannot drift apart; src/lib/messdaten.ts holds it as PLATZ_HINWEIS (checked against this in messdaten.test.ts). Since
// the operator's decision 5 of 18 December 2026 it starts by naming the five values, in the order of the rows of
// "Plätze je Messwert" on the product page (PLATZ_WERTE, checked against those rows in produktseite-layout.test.ts).
import type { Sprache } from '../../src/lib/sprache';

export const PLATZ_SATZ: Record<Sprache, string> = {
  de: 'Gerechnet wird mit nutzbarer Stablänge, Stab gesamt, freier Schnur, Durchmesser und Griff des Strikers. Platz 1 hat den größten Wert, alle fünf Werte zählen gleich (auch der Durchmesser: größer ist besser). Fehlt ein Wert, zählt er als letzter Platz. Berechnet aus meinen Messwerten.',
  en: 'The calculation uses usable rod length, overall rod length, free cord, rod diameter and striker handle. Rank 1 has the largest value; all five values count equally (the diameter too: larger is better). If a value is missing, it counts as the last rank. Calculated from my measurements.',
};

/**
 * The five values the sentence names, each with the label of its row in "Plätze je Messwert" on the product page, in
 * the order of those rows: [label of the row, the words of the sentence].
 */
export const PLATZ_WERTE: Record<Sprache, [string, string][]> = {
  de: [
    ['Nutzbare Stablänge', 'nutzbarer Stablänge'],
    ['Stab gesamt', 'Stab gesamt'],
    ['Freie Schnur (berechnet)', 'freier Schnur'],
    ['Durchmesser Stab', 'Durchmesser'],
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
