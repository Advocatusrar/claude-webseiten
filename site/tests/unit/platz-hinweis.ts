// The sentence that says how the overall rank by measurements is calculated, written out once for the tests: the
// comparison pages say it after the sentence on the order of the cards (tests/unit/messdaten.test.ts), the product page
// under "Plätze je Messwert" (tests/unit/produktseite-layout.test.ts). Both pages have to show exactly this text, so they
// cannot drift apart; src/lib/messdaten.ts holds it as PLATZ_HINWEIS (checked against this in messdaten.test.ts).
import type { Sprache } from '../../src/lib/sprache';

export const PLATZ_SATZ: Record<Sprache, string> = {
  de: 'Platz 1 hat den größten Wert, alle fünf Werte zählen gleich (auch der Durchmesser: größer ist besser). Fehlt ein Wert, zählt er als letzter Platz. Berechnet aus meinen Messwerten.',
  en: 'Rank 1 has the largest value; all five values count equally (the diameter too: larger is better). If a value is missing, it counts as the last rank. Calculated from my measurements.',
};
