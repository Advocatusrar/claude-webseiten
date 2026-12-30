// The chart of the names of the rod in the buying article (feuerstahl-namen.svg in blog/feuerstahl-worauf-achten.md)
// and its English version (feuerstahl-namen-en.svg in blog-en/buying-a-ferro-rod.md, 30 December 2026). The English
// chart shows English names of their own, not translations of the German ones (operator 29 December 2026,
// .claude/rules/artikel.md, docs/glossar.md). diagramm-tabelle.test.ts checks it as the translation of the German chart,
// like every other English chart (the same markup apart from the words, the same text elements and classes, no German),
// with two differences, and only for this pair of files in this pair of articles:
// - each text.name and each text.wert of the English chart is not the German one where it reads the same in English,
//   but exactly the English word given below for the German one in the same place;
// - neither chart has a table (operator 30 December 2026, site/CLAUDE.md, „Fotos“), as its alt text names every word of
//   the chart: both are left out of the check of a chart against its table, every other chart keeps it.
// There it also checks the names of both charts in their order, the box of each name by its label, that the alt text
// names each of the six names once with its label (in the words of `imAltText`) and that neither article has a table of
// the names, and that the chart stands as a paragraph of its own.
export const EIGENE_NAMEN = {
  de: { artikel: 'feuerstahl-worauf-achten.md', datei: 'feuerstahl-namen.svg' },
  en: { artikel: 'buying-a-ferro-rod.md', datei: 'feuerstahl-namen-en.svg' },
  /** The names in the order of the chart: German, its English name of its own, the German label. */
  namen: [
    ['Feuerstahl', 'ferro rod', 'Hauptname'],
    ['Ferroceriumstab', 'ferrocerium rod', 'meint dasselbe'],
    ['Mischmetallstab', 'mischmetal rod', 'meint dasselbe'],
    ['Feuerstab', 'spark rod', 'meint dasselbe'],
    ['Ferro Rod', 'metal match', 'meint dasselbe'],
    ['Zündstahl', 'firesteel', 'doppeldeutig'],
  ],
  /** Each German label with its English one (docs/glossar.md) and the class of the box (g) it stands in. */
  einordnungen: [
    ['Hauptname', 'main name', 'haupt'],
    ['meint dasselbe', 'means the same', 'gleich'],
    ['doppeldeutig', 'ambiguous', 'gleich doppelt'],
  ],
  /**
   * Each German label as the alt text of each language writes it after the names it belongs to: „… und Ferro Rod
   * meinen dasselbe“, "… and metal match mean the same".
   */
  imAltText: {
    de: { Hauptname: 'Hauptname', 'meint dasselbe': 'dasselbe', doppeldeutig: 'doppeldeutig' },
    en: { Hauptname: 'main name', 'meint dasselbe': 'the same', doppeldeutig: 'ambiguous' },
  },
} as const;
