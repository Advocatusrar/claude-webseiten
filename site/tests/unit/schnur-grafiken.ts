// The charts of the article on the connection (blog/verbindung-shockcord-worauf-achten.md) whose form is not "one bar,
// one name, one value": a stacked bar, a dot plot, bars with two or three values, values as ranges. The rule of
// diagramm-tabelle.test.ts (each text.name with exactly one text.wert, one column of the table holding every label)
// does not fit them; schnur-grafiken.test.ts checks each of them against its table instead, in its own way, and
// against the product data where they hold the values. diagramm-tabelle.test.ts leaves out exactly these.
export const EIGENE_FORM: Readonly<Record<string, string>> = {
  'schnur-pullback-laenge.svg': 'one stacked bar, its parts named in the legend',
  'schnur-loecher.svg': 'two holes per set in one label („Stab / Striker“), dots and squares on a scale',
  'schnur-pullback-verteilung.svg': 'a dot plot of every pull, the table counts them in groups',
  'schnur-striker-vergleich.svg': 'three values per rod (Wildo, Sharpal, difference)',
  'schnur-werksschnur.svg': 'a range per set (es fehlen „2,5 bis 9,0“), the bars without labels',
};

/** The article of these charts, as its file is named. */
export const SCHNUR_ARTIKEL = 'verbindung-shockcord-worauf-achten.md';
