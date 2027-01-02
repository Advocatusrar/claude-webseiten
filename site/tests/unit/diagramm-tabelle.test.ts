// A chart (SVG in src/assets/bilder) in an article gets the same table as text (site/CLAUDE.md, „Fotos“): a table of
// the same article, before or after the chart (the striker article put its grip chart below the table, the edge chart
// above it, 4 December 2026; since 2 January 2027 both stand above its table, which is folded). Of the article's tables, the chart's is the nearest one whose first column names exactly
// the bars of the chart; if none does, the nearest table is checked, so the failure says what differs; an article
// without any table fails. Each bar of a chart is a <text class="name"> with the <text class="wert"> after it; the
// chart names exactly the rows of the table (first column), and one column of the table holds the label of every bar,
// written the same way („je 9,0 cm“ in the table is „9,0 cm“ in the chart, whose subtitle says „je Kante“; in an
// English article „9.0 cm each“ is „9.0 cm“). So a value or the order of two values in a label („1,6 cm und 3,1 cm“ for
// the Forest Fundamentals Beast, 3 December 2026) cannot differ from the table. German (src/content/blog) and English
// articles (src/content/blog-en, since buying-a-striker, 6 December 2026). Drafts are included: their charts must match
// before they are published. Only the source files are read; nothing depends on the bars' lengths or on the values
// themselves. The choice of the table is checked with synthetic articles too, so a chart without its table fails
// whatever the real articles hold. Charts of another form (a stacked bar, a dot plot, several values per bar) are named
// in EIGENE_FORM (schnur-grafiken.ts) with their article and checked in schnur-grafiken.test.ts instead, each in its
// own way; only those are left out here, only in that article and, as <name>-en.svg, in its English translation
// (paracord-or-shock-cord, 28 December 2026), whose charts are checked as translations of those below.
// One chart has no table: the names chart of the buying article (EIGENE_NAMEN in namen-grafik.ts, operator 30 December
// 2026, site/CLAUDE.md, „Fotos“), as its alt text names every word of the chart. Only that file in that German article
// and its English file in that English article are left out of the check against a table; every other chart without its
// table still fails, the other chart of the same articles too. Its own describe below checks its alt text instead.
//
// The charts of a published English article are those of its German original, in the same order, with only their words
// translated (docs/spec-englisch.md, item 8: "Messwerte, Quellen und Daten bleiben unverändert"): the same markup apart
// from the words (bars, their lengths and places, colours, size), the same product names (a product with `name_en` in
// its data has that English name, produktnamen.ts: „Forest Fundamentals Beast 8 Zoll“ is "Forest Fundamentals Beast 8
// (8 inch)", operator 22 December 2026; every other name as in the German chart), and in every other text the
// same numbers (zahlen.ts: „9,0 cm“ is „9.0 cm“, „22.11.2026“ is „22 November 2026“), with no German left in the words
// of the English chart (deutscheStellen, nichtBritischeDaten of tests/e2e/sprachen.ts; the product names are compared
// with the German chart instead). A text.name that names no product (a value such as „55,5 cm“, a legend such as
// „Schlaufe von Loch zu Loch“, in the charts of the article on the connection) stays as it is where it reads the same
// in English („35 cm“, „Wildo“), else it is compared as every other text. The values of the English table follow from its chart (above); its other cells and
// its text: uebersetzung.test.ts.
//
// One English chart shows English names of their own, not translations: the names chart of the buying article
// (EIGENE_NAMEN in namen-grafik.ts, operator 29 December 2026). For that pair of files in that pair of articles only,
// each text.name and text.wert of the English chart is exactly the English word given there for the German one in the
// same place, with no German in it; everything else is checked as above. Its own describe below checks the names of
// both charts in their order, the box of each name by its label, that each alt text names each of the six names once
// with its label (swapped labels fail), that neither article has a table of the names any more and that the chart
// stands as a paragraph of its own, and that every other English chart, the other chart of the same article too, is
// still checked as a translation.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { quellartikel, veroeffentlichte } from '../e2e/artikelquellen';
import type { Sprache } from '../e2e/hilfen';
import { deutscheStellen, nichtBritischeDaten } from '../e2e/sprachen';
import { EIGENE_NAMEN } from './namen-grafik';
import { ENGLISCHE_NAMEN, englischerName, PRODUKTNAMEN } from './produktnamen';
import { EIGENE_FORM, SCHNUR_ARTIKEL } from './schnur-grafiken';
import { zahlen } from './zahlen';

const BILDER = new URL('../../src/assets/bilder/', import.meta.url);

/** A chart of src/assets/bilder in Markdown: the file name in group 1. */
const DIAGRAMM = /!\[[^\]]*\]\(\s*<?(?:\.\.\/)+assets\/bilder\/([^)\s>]+\.svg)/gi;

const ENTITAETEN: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
/** Visible text of an SVG text element: tags (tspan) removed, entities decoded, white space collapsed. */
const sichtbar = (roh: string) =>
  roh
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) =>
      e[0] === '#'
        ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1)))
        : (ENTITAETEN[e.toLowerCase()] ?? m),
    )
    .replace(/\s+/g, ' ')
    .trim();

/** The bars of a chart: each name with the labels after it, up to the next name. */
function balken(svg: string): { name: string; werte: string[] }[] {
  const liste: { name: string; werte: string[] }[] = [];
  for (const m of svg.matchAll(/<text\b([^>]*)>([\s\S]*?)<\/text>/g)) {
    const klassen = (/\bclass="([^"]*)"/.exec(m[1])?.[1] ?? '').split(/\s+/);
    if (klassen.includes('name')) liste.push({ name: sichtbar(m[2]), werte: [] });
    else if (klassen.includes('wert')) liste.at(-1)?.werte.push(sichtbar(m[2]));
  }
  return liste;
}

/** The cells of a Markdown table row: | a | b | -> [a, b]. */
const zellen = (zeile: string) =>
  zeile
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((z) => z.trim());

/** A Markdown table: its first and last line in the article, the cells of its header and of the rows below it. */
type Tabelle = { von: number; bis: number; kopf: string[]; zeilen: string[][] };

/** Every Markdown table of an article, in its order. */
function tabellen(zeilen: string[]): Tabelle[] {
  const liste: Tabelle[] = [];
  for (let i = 0; i + 1 < zeilen.length; i++) {
    if (!/^\s*\|/.test(zeilen[i]) || !/^\s*\|?\s*:?-{3,}/.test(zeilen[i + 1])) continue;
    const rows: string[][] = [];
    let j = i + 2;
    for (; j < zeilen.length && /^\s*\|/.test(zeilen[j]); j++) rows.push(zellen(zeilen[j]));
    liste.push({ von: i, bis: j - 1, kopf: zellen(zeilen[i]), zeilen: rows });
    i = j - 1;
  }
  return liste;
}

/** Lines between a table and a chart in the given line (0 if the chart were inside the table). */
const abstand = (t: Tabelle, zeile: number) => (zeile < t.von ? t.von - zeile : zeile > t.bis ? zeile - t.bis : 0);

/**
 * The table of a chart in the given line of its article, before or after it: the nearest table whose first column
 * names exactly the bars (on a tie the one after the chart); if none does, the nearest table, so the check names what
 * differs; undefined if the article has no table.
 */
function tabelleZu(alle: Tabelle[], zeile: number, namen: string[]): Tabelle | undefined {
  const soll = JSON.stringify([...namen].sort());
  const nachAbstand = [...alle].sort((a, b) => abstand(a, zeile) - abstand(b, zeile) || b.von - a.von);
  return nachAbstand.find((t) => JSON.stringify(t.zeilen.map((z) => z[0]).sort()) === soll) ?? nachAbstand[0];
}

/** Every chart of src/assets/bilder in the text of an article, with its table; lesen gives the SVG of a file name. */
function diagramme(text: string, lesen: (datei: string) => string) {
  const zeilen = text.split(/\r?\n/);
  const alle = tabellen(zeilen);
  return zeilen.flatMap((zeile, i) =>
    [...zeile.matchAll(DIAGRAMM)].map((m) => {
      const svg = lesen(m[1]);
      return {
        datei: m[1],
        svg,
        tabelle: tabelleZu(
          alle,
          i,
          balken(svg).map((b) => b.name),
        ),
      };
    }),
  );
}

/** „je“ before a German value, „each“ after an English one: the chart says it once, in its subtitle. */
const JE: Record<Sprache, RegExp> = { de: /^je\s+/, en: /\s+each$/ };

/** A table cell written as the chart writes its label: without the „je“ or „each“ of its language. */
const wieImDiagramm = (zelle: string, sprache: Sprache) => zelle.replace(JE[sprache], '');

/** The checks of one chart against its table in an article of the language; throws on the first that fails. */
function pruefen(svg: string, tabelle: Tabelle | undefined, sprache: Sprache = 'de') {
  expect(tabelle, 'Tabelle im selben Artikel, vor oder nach dem Diagramm').toBeDefined();
  const { kopf, zeilen } = tabelle!;
  const bars = balken(svg);
  expect(bars.length, 'Balken (text.name) im Diagramm').toBeGreaterThan(0);
  for (const b of bars) expect(b.werte, `${b.name}: genau eine Beschriftung (text.wert)`).toHaveLength(1);
  // the chart names exactly the rows of the table
  expect(bars.map((b) => b.name).sort(), 'Namen im Diagramm und erste Spalte der Tabelle').toEqual(
    zeilen.map((z) => z[0]).sort(),
  );
  // one column holds the label of every bar, in the same row: the column closest to the chart must match it fully
  const zeileVon = new Map(zeilen.map((z) => [z[0], z]));
  const abweichungen = kopf.slice(1).map((spalte, s) => ({
    spalte,
    liste: bars
      .filter((b) => wieImDiagramm(zeileVon.get(b.name)![s + 1] ?? '', sprache) !== b.werte[0])
      .map((b) => `${b.name}: Diagramm „${b.werte[0]}“, Tabelle „${zeileVon.get(b.name)![s + 1]}“`),
  }));
  const naechste = abweichungen.reduce((a, b) => (b.liste.length < a.liste.length ? b : a));
  expect(naechste.liste, `Beschriftungen gegen die Spalte „${naechste.spalte}“`).toEqual([]);
}

/** The SVG of a chart in src/assets/bilder by its file name. */
const svgLesen = (datei: string) => readFileSync(new URL(datei, BILDER), 'utf8');

/** Folder of the articles of a language, for the names of the cases. */
const ORDNER: Record<Sprache, string> = { de: 'blog', en: 'blog-en' };

/**
 * Whether a chart of an article is one of the charts of another form: in the article on the connection, or as
 * <name>-en.svg in its English translation.
 */
const vonEigenerForm = (sprache: Sprache, a: { datei: string; daten: Record<string, unknown> }, datei: string) =>
  sprache === 'de'
    ? a.datei === SCHNUR_ARTIKEL && datei in EIGENE_FORM
    : String(a.daten.original ?? '') === SCHNUR_ARTIKEL.replace(/\.md$/, '') &&
      datei.endsWith('-en.svg') &&
      datei.replace(/-en\.svg$/, '.svg') in EIGENE_FORM;

/**
 * Whether a chart of an article is the names chart without a table (EIGENE_NAMEN): its German file in its German
 * article, or its English file in its English article, nothing else.
 */
const ohneTabelle = (sprache: Sprache, artikel: string, datei: string) =>
  artikel === EIGENE_NAMEN[sprache].artikel && datei === EIGENE_NAMEN[sprache].datei;

/** Every chart of src/assets/bilder in an article of either language, drafts included, with its table. */
const ALLE_FAELLE = (['de', 'en'] as const).flatMap((sprache) =>
  quellartikel(sprache).flatMap((a) =>
    diagramme(readFileSync(a.url, 'utf8'), svgLesen).map((d) => ({
      ...d,
      sprache,
      eigeneForm: vonEigenerForm(sprache, a, d.datei),
      ohneTabelle: ohneTabelle(sprache, a.datei, d.datei),
      fall: `${ORDNER[sprache]}/${a.datei}: ${d.datei}`,
    })),
  ),
);
/** The charts checked here: all but those of another form (schnur-grafiken.test.ts) and the names chart (below). */
const FAELLE = ALLE_FAELLE.filter((f) => !f.eigeneForm && !f.ohneTabelle);

describe('charts in articles: every bar label as in the table of the chart in the same article', () => {
  it('finds the charts of the articles (the striker article has two, 3 December 2026, its English version two, 6 December 2026)', () => {
    // guards the search above: without a chart in any article, the cases below would be none
    expect(FAELLE.map((f) => f.fall)).toEqual(
      expect.arrayContaining([
        'blog/striker-worauf-achten.md: striker-kanten.svg',
        'blog/striker-worauf-achten.md: striker-griff.svg',
        'blog-en/buying-a-striker.md: striker-kanten-en.svg',
        'blog-en/buying-a-striker.md: striker-griff-en.svg',
      ]),
    );
  });

  it('leaves out only the charts of another form, each of them in the article on the connection and its translation', () => {
    const namen = Object.keys(EIGENE_FORM);
    expect(
      ALLE_FAELLE.filter((f) => f.eigeneForm)
        .map((f) => f.fall)
        .sort(),
    ).toEqual(
      [
        ...namen.map((n) => `blog/${SCHNUR_ARTIKEL}: ${n}`),
        ...namen.map((n) => `blog-en/paracord-or-shock-cord.md: ${n.replace(/\.svg$/, '-en.svg')}`),
      ].sort(),
    );
    // control: the other chart of that article and of its translation is checked here
    expect(FAELLE.map((f) => f.fall)).toEqual(
      expect.arrayContaining([
        `blog/${SCHNUR_ARTIKEL}: schnur-abdeckung.svg`,
        'blog-en/paracord-or-shock-cord.md: schnur-abdeckung-en.svg',
      ]),
    );
  });

  it('leaves out only the names chart without a table, in its two articles; every other chart without its table fails', () => {
    const { de, en } = EIGENE_NAMEN;
    expect(ALLE_FAELLE.filter((f) => f.ohneTabelle).map((f) => f.fall)).toEqual([
      `blog/${de.artikel}: ${de.datei}`,
      `blog-en/${en.artikel}: ${en.datei}`,
    ]);
    // control: the other chart of both articles is checked against its table
    expect(FAELLE.map((f) => f.fall)).toEqual(
      expect.arrayContaining([
        `blog/${de.artikel}: striker-griff-auswahl.svg`,
        `blog-en/${en.artikel}: striker-griff-auswahl-en.svg`,
      ]),
    );
    // another article, the other language, another file, the files swapped: checked against a table
    for (const [sprache, artikel, datei] of [
      ['de', 'striker-worauf-achten.md', de.datei],
      ['en', 'buying-a-striker.md', en.datei],
      ['de', en.artikel, en.datei],
      ['en', de.artikel, de.datei],
      ['de', de.artikel, en.datei],
      ['en', en.artikel, de.datei],
      ['de', de.artikel, 'striker-griff-auswahl.svg'],
      ['en', en.artikel, 'striker-griff-auswahl-en.svg'],
    ] as const)
      expect(ohneTabelle(sprache, artikel, datei), `${sprache} ${artikel} ${datei}`).toBe(false);
    // and checked against a table, the names chart fails: in its own articles, and in an article without any table
    for (const f of ALLE_FAELLE.filter((x) => x.ohneTabelle))
      expect(() => pruefen(f.svg, f.tabelle, f.sprache), f.fall).toThrow(/Namen im Diagramm|Tabelle im selben Artikel/);
    const allein = diagramme(`Text.\n\n![Namen](../../assets/bilder/${de.datei})\n\nText.`, svgLesen);
    expect(allein.map((d) => d.datei)).toEqual([de.datei]);
    expect(() => pruefen(allein[0].svg, allein[0].tabelle)).toThrow(/Tabelle im selben Artikel/);
  });

  // one test per chart, named in full (it.each would cut the name at 40 characters)
  for (const { fall, svg, tabelle, sprache } of FAELLE) it(fall, () => pruefen(svg, tabelle, sprache));
});

describe('the table of a chart, in synthetic articles', () => {
  const SVG =
    '<svg><text class="name">Alpha</text><text class="wert">1,0 cm</text>' +
    '<text class="name">Beta</text><text class="wert">2,0 cm</text></svg>';
  const BILD = '![Balkendiagramm](../../assets/bilder/probe.svg)';
  const tabelle = (zeilen: string[]) => ['', '| Name | Kanten | Länge |', '| --- | --- | --- |', ...zeilen, ''];
  const EIGENE = tabelle(['| Alpha | 4 | je 1,0 cm |', '| Beta | 2 | 2,0 cm |']);
  const ANDERE = tabelle(['| Gamma | 4 | 1,0 cm |', '| Delta | 2 | 2,0 cm |']);
  const ABWEICHEND = tabelle(['| Alpha | 4 | je 1,0 cm |', '| Beta | 2 | 2,5 cm |']);
  /** The check of the one chart of an article made of the given parts. */
  const artikel = (...teile: (string | string[])[]) => {
    const liste = diagramme(['Text.', ...teile.flat(), 'Text.'].join('\n'), () => SVG);
    expect(liste, 'Diagramme im Artikel').toHaveLength(1);
    return () => pruefen(liste[0].svg, liste[0].tabelle);
  };

  it('passes with the table after the chart and with the table before it', () => {
    expect(artikel(BILD, EIGENE)).not.toThrow();
    expect(artikel(EIGENE, 'Drei Dinge fallen auf:', BILD)).not.toThrow();
  });

  it('fails for a chart in an article without a table', () => {
    expect(artikel(BILD)).toThrow(/Tabelle im selben Artikel/);
  });

  it('fails where the only table, before or after the chart, names other rows', () => {
    expect(artikel(BILD, ANDERE)).toThrow(/Namen im Diagramm/);
    expect(artikel(ANDERE, BILD)).toThrow(/Namen im Diagramm/);
  });

  it('fails where a label differs from the table, before or after the chart', () => {
    expect(artikel(BILD, ABWEICHEND)).toThrow(/Beschriftungen gegen die Spalte „Länge“/);
    expect(artikel(ABWEICHEND, BILD)).toThrow(/Beschriftungen gegen die Spalte „Länge“/);
  });

  it('takes the table naming the bars past a nearer one naming other rows', () => {
    expect(artikel(EIGENE, ANDERE, BILD)).not.toThrow();
    expect(artikel(BILD, ANDERE, EIGENE)).not.toThrow();
  });

  it('takes the nearest of two tables naming the bars, on a tie the one after the chart', () => {
    expect(artikel(ABWEICHEND, BILD, EIGENE)).not.toThrow();
    expect(artikel(EIGENE, BILD, ['Text.', 'Text.'], ABWEICHEND)).not.toThrow();
    expect(artikel(EIGENE, ['Text.', 'Text.'], BILD, ABWEICHEND)).toThrow(/Beschriftungen gegen die Spalte „Länge“/);
  });
});

describe('the table of a chart in an English article, in synthetic articles', () => {
  const SVG_EN =
    '<svg><text class="name">Alpha</text><text class="wert">1.0 cm</text>' +
    '<text class="name">Beta</text><text class="wert">2.0 cm</text></svg>';
  const BILD = '![Bar chart](../../assets/bilder/probe-en.svg)';
  const tabelle = (zeilen: string[]) => ['', '| Name | Edges | Length |', '| --- | --- | --- |', ...zeilen, ''];
  /** The check of the one chart of an article in the language, with the table after the chart. */
  const pruefung = (zeilen: string[], sprache: Sprache) => {
    const liste = diagramme(['Text.', BILD, ...tabelle(zeilen), 'Text.'].join('\n'), () => SVG_EN);
    return () => pruefen(liste[0].svg, liste[0].tabelle, sprache);
  };

  it('reads „1.0 cm each“ in an English table as the label „1.0 cm“', () => {
    expect(pruefung(['| Alpha | 4 | 1.0 cm each |', '| Beta | 2 | 2.0 cm |'], 'en')).not.toThrow();
  });

  it('takes „each“ only in English and only after the value, „je“ only in German', () => {
    const SPALTE = /Beschriftungen gegen die Spalte „Length“/;
    expect(pruefung(['| Alpha | 4 | 1.0 cm each |', '| Beta | 2 | 2.0 cm |'], 'de')).toThrow(SPALTE);
    expect(pruefung(['| Alpha | 4 | je 1.0 cm |', '| Beta | 2 | 2.0 cm |'], 'en')).toThrow(SPALTE);
    expect(pruefung(['| Alpha | 4 | each 1.0 cm |', '| Beta | 2 | 2.0 cm |'], 'en')).toThrow(SPALTE);
    expect(pruefung(['| Alpha | 4 | 1.0 cm each |', '| Beta | 2 | 2.5 cm |'], 'en')).toThrow(SPALTE);
  });
});

/** Markup of a chart without its words: comments removed, every text, title and desc emptied (its attributes stay). */
const ohneWorte = (svg: string) =>
  svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(text|title|desc)\b([^>]*)>[\s\S]*?<\/\1\s*>/g, '<$1$2/>')
    .replace(/>\s+</g, '><')
    .trim();

/** The words of a chart in their order: title, desc and every text element, by the class of the text element. */
const worte = (svg: string) =>
  [...svg.matchAll(/<(text|title|desc)\b([^>]*)>([\s\S]*?)<\/\1\s*>/g)].map(([, element, attribute, inhalt]) => ({
    klasse: element === 'text' ? (/\bclass="([^"]*)"/.exec(attribute)?.[1] ?? '') : element,
    text: sichtbar(inhalt),
  }));

/** Fixed English words of a chart: each German text.name and text.wert with the English one in its place. */
type FesteWorte = { namen: ReadonlyMap<string, string>; werte: ReadonlyMap<string, string> };

/** The fixed words of the names chart (EIGENE_NAMEN). */
const NAMEN_WORTE: FesteWorte = {
  namen: new Map(EIGENE_NAMEN.namen.map(([de, en]) => [de, en])),
  werte: new Map(EIGENE_NAMEN.einordnungen.map(([de, en]) => [de, en])),
};

/**
 * The fixed words for an English chart against a German one: those of the names chart for exactly that pair of files
 * in exactly that pair of articles, else none (the chart is checked as a translation).
 */
const festeWorte = (artikel: string, original: string | undefined, en: string, de: string) =>
  artikel === `blog-en/${EIGENE_NAMEN.en.artikel}` &&
  original === `blog/${EIGENE_NAMEN.de.artikel}` &&
  en === EIGENE_NAMEN.en.datei &&
  de === EIGENE_NAMEN.de.datei
    ? NAMEN_WORTE
    : undefined;

/**
 * What differs between an English chart and the chart of its German original, empty if the English one is the German
 * chart with only its words translated: the same markup apart from the words, the same product names (text.name; the
 * English name of `namen` where a product has one), the same numbers in every other text, and no German in those
 * (deutscheStellen, nichtBritischeDaten). With `feste`, every text.name and text.wert is exactly the fixed English word
 * for the German one in its place, with no German in it; a German one without a fixed word fails.
 */
function uebersetzungsFehler(
  en: string,
  de: string,
  namen: ReadonlyMap<string, string> = ENGLISCHE_NAMEN,
  produkte: ReadonlySet<string> = PRODUKTNAMEN,
  feste?: FesteWorte,
): string[] {
  const fehler: string[] = [];
  if (ohneWorte(en) !== ohneWorte(de)) fehler.push('Markup ohne Worte (Balken, Längen, Lagen, Farben) weicht ab');
  const [we, wd] = [worte(en), worte(de)];
  if (we.length !== wd.length || we.some((w, i) => w.klasse !== wd[i].klasse))
    return [
      ...fehler,
      `Textelemente: ${JSON.stringify(we.map((w) => w.klasse))} gegen ${JSON.stringify(wd.map((w) => w.klasse))}`,
    ];
  we.forEach((w, i) => {
    const d = wd[i];
    const wo = `${w.klasse} ${i + 1}`;
    const klassen = w.klasse.split(/\s+/);
    const fest = klassen.includes('name') ? feste?.namen : klassen.includes('wert') ? feste?.werte : undefined;
    if (fest) {
      const soll = fest.get(d.text);
      if (soll === undefined) fehler.push(`${wo}: kein festes englisches Wort für „${d.text}“`);
      else if (w.text !== soll) fehler.push(`${wo}: festes Wort „${w.text}“ statt „${soll}“`);
      for (const f of [...deutscheStellen(w.text), ...nichtBritischeDaten(w.text)]) fehler.push(`${wo}: ${f}`);
      return;
    }
    // A product by its name; any other text.name as it is where it reads the same in English (no German, the numbers
    // written alike), else as the other texts below.
    const bleibt =
      produkte.has(d.text) ||
      namen.has(d.text) ||
      (deutscheStellen(d.text).length === 0 &&
        JSON.stringify(zahlen(d.text, 'de')) === JSON.stringify(zahlen(d.text, 'en')));
    if (w.klasse.split(/\s+/).includes('name') && bleibt) {
      const soll = englischerName(d.text, namen);
      if (w.text !== soll) fehler.push(`${wo}: Name „${w.text}“ statt „${soll}“`);
      return;
    }
    const [ze, zd] = [zahlen(w.text, 'en'), zahlen(d.text, 'de')];
    if (JSON.stringify(ze) !== JSON.stringify(zd))
      fehler.push(`${wo}: Zahlen ${JSON.stringify(ze)} in „${w.text}“ statt ${JSON.stringify(zd)} aus „${d.text}“`);
    for (const f of [...deutscheStellen(w.text), ...nichtBritischeDaten(w.text)]) fehler.push(`${wo}: ${f}`);
  });
  return fehler;
}

/** The charts of every published English article with those of its German original, paired in their order. */
const PAARE = veroeffentlichte('en').flatMap((e) => {
  const original = quellartikel('de').find((d) => d.id === String(e.daten.original).trim());
  const liste = (url: URL) => diagramme(readFileSync(url, 'utf8'), svgLesen);
  const [en, de] = [liste(e.url), original ? liste(original.url) : []];
  return [{ artikel: `blog-en/${e.datei}`, original: original && `blog/${original.datei}`, en, de }];
});
type Paar = (typeof PAARE)[number];

/** What differs between the charts of an English article and those of its original, paired in their order. */
const paarFehler = ({ artikel, original, en, de }: Paar) =>
  en.flatMap((d, i) =>
    uebersetzungsFehler(
      d.svg,
      de[i].svg,
      ENGLISCHE_NAMEN,
      PRODUKTNAMEN,
      festeWorte(artikel, original, d.datei, de[i].datei),
    ).map((f) => `${d.datei} gegen ${de[i].datei}: ${f}`),
  );

describe('the charts of an English article: those of its German original, only their words translated', () => {
  it('finds the published English articles with charts (buying-a-striker has two, 6 December 2026)', () => {
    expect(PAARE.filter((p) => p.en.length > 0).map((p) => p.artikel)).toContain('blog-en/buying-a-striker.md');
  });

  for (const paar of PAARE) {
    const { artikel, original, en, de } = paar;
    it(`${artikel}: as many charts as ${original ?? 'its original'}, each its translation`, () => {
      expect(original, `${artikel}: German original`).toBeDefined();
      expect(
        en.map((d) => d.datei),
        `charts of ${artikel} and of ${original}: ${de.map((d) => d.datei).join(', ')}`,
      ).toHaveLength(de.length);
      expect(paarFehler(paar)).toEqual([]);
    });
  }
});

describe('an English chart against its German one, synthetic', () => {
  const DE =
    '<svg viewBox="0 0 100 50"><title>Kanten je Striker</title>' +
    '<text class="unter" x="1" y="2"><tspan>Länge je Kante in cm.</tspan><tspan>Datenstand 22.11.2026</tspan></text>' +
    '<text class="gruppe" x="1" y="5">4 Kanten</text>' +
    '<text class="name" x="1" y="10">Ödland XXL 20 cm</text><rect x="1" y="12" width="40" height="5"/>' +
    '<text class="wert" x="45" y="16">1,6 cm und 3,1 cm</text></svg>';
  const EN =
    '<svg viewBox="0 0 100 50"><title>Edges per striker</title>' +
    '<text class="unter" x="1" y="2"><tspan>Length of each edge in cm.</tspan><tspan>Data as of 22 November 2026</tspan></text>' +
    '<text class="gruppe" x="1" y="5">4 edges</text>' +
    '<text class="name" x="1" y="10">Ödland XXL 20 cm</text><rect x="1" y="12" width="40" height="5"/>' +
    '<text class="wert" x="45" y="16">1.6 cm and 3.1 cm</text></svg>';

  it('passes the translation, also with its subtitle in other lines', () => {
    expect(uebersetzungsFehler(EN, DE)).toEqual([]);
    expect(uebersetzungsFehler(EN.replace('</tspan><tspan>', ' '), DE)).toEqual([]);
  });

  it.each([
    ['a changed bar', EN.replace('width="40"', 'width="41"'), /Markup ohne Worte/],
    ['a bar moved', EN.replace('x="45"', 'x="46"'), /Markup ohne Worte/],
    ['a changed value', EN.replace('3.1 cm', '3.2 cm'), /wert 5: Zahlen/],
    ['two values swapped', EN.replace('1.6 cm and 3.1 cm', '3.1 cm and 1.6 cm'), /wert 5: Zahlen/],
    ['a decimal comma left', EN.replace('1.6 cm', '1,6 cm'), /wert 5: Zahlen/],
    ['German left in a label', EN.replace(' and ', ' und '), /wert 5: Wort „und“/],
    [
      'an untranslated subtitle',
      EN.replace('Length of each edge in cm.', 'Länge je Kante in cm.'),
      /unter 2: Zeichen „ä“/,
    ],
    ['another date', EN.replace('22 November', '23 November'), /unter 2: Zahlen/],
    ['an American date', EN.replace('22 November 2026', 'November 22, 2026'), /unter 2: Datum/],
    ['a changed count', EN.replace('4 edges', '2 edges'), /gruppe 3: Zahlen/],
    ['a translated product name', EN.replace('Ödland XXL 20 cm', 'Wasteland XXL 20 cm'), /name 4: Name/],
    [
      'a text element left out',
      EN.replace('<text class="gruppe" x="1" y="5">4 edges</text>', ''),
      /Textelemente|Markup/,
    ],
  ])('fails for %s', (_, en, fehler) => {
    expect(uebersetzungsFehler(en, DE).join('\n')).toMatch(fehler);
  });

  it('a text.name that names no product: as it is where it reads the same in English, else translated with its numbers', () => {
    const name = (text: string) => `<svg><text class="name" x="1" y="1">${text}</text></svg>`;
    const fehler = (en: string, de: string) => uebersetzungsFehler(name(en), name(de)).join('\n');
    for (const [en, de] of [
      ['55.5 cm single loop length', '55,5 cm einfache Schlaufenlänge'],
      ['Loop from hole to hole', 'Schlaufe von Loch zu Loch'],
      ['Sharpal 129N (striker only)', 'Sharpal 129N (nur Striker)'],
      ['35 cm', '35 cm'],
      ['Wildo', 'Wildo'],
    ])
      expect(fehler(en, de), en).toBe('');
    for (const [en, de, soll] of [
      ['55,5 cm single loop length', '55,5 cm einfache Schlaufenlänge', /name 1: Zahlen/],
      ['55.6 cm single loop length', '55,5 cm einfache Schlaufenlänge', /name 1: Zahlen/],
      ['55.5 cm einfache Schlaufenlänge', '55,5 cm einfache Schlaufenlänge', /name 1: Zeichen „ä“/],
      ['36 cm', '35 cm', /name 1: Name „36 cm“ statt „35 cm“/],
      ['Wasteland', 'Wildo', /name 1: Name „Wasteland“ statt „Wildo“/],
    ] as const)
      expect(fehler(en, de), en).toMatch(soll);
    // a product stays a product: its name is compared, not its numbers
    expect(fehler('Wasteland XXL 20 cm', 'Ödland XXL 20 cm')).toMatch(/name 1: Name/);
  });

  it('takes the English name of a product with name_en from its data, and only that name', () => {
    // the real data: the Beast 8 has an English name (docs/glossar.md), the Ödland XXL 20 cm none
    expect(englischerName('Forest Fundamentals Beast 8 Zoll')).toBe('Forest Fundamentals Beast 8 (8 inch)');
    expect(englischerName('Ödland XXL 20 cm')).toBe('Ödland XXL 20 cm');
    const namen = new Map([['Ödland XXL 20 cm', 'Wasteland XXL 20 cm']]);
    const englisch = (name: string) => EN.replace('>Ödland XXL 20 cm<', `>${name}<`);
    expect(uebersetzungsFehler(englisch('Wasteland XXL 20 cm'), DE, namen)).toEqual([]);
    for (const name of ['Ödland XXL 20 cm', 'Wasteland XXL 21 cm', 'Wasteland XXL'])
      expect(uebersetzungsFehler(englisch(name), DE, namen).join('\n'), name).toMatch(
        /name 4: Name „.*“ statt „Wasteland XXL 20 cm“/,
      );
  });
});

describe('the names chart of the buying article: English names of their own, no table (EIGENE_NAMEN, namen-grafik.ts)', () => {
  const { de: DE_ORT, en: EN_ORT } = EIGENE_NAMEN;
  const ORT = { de: DE_ORT, en: EN_ORT } as const;
  const [DE, EN] = [svgLesen(DE_ORT.datei), svgLesen(EN_ORT.datei)];
  const ARTIKEL = `blog-en/${EN_ORT.artikel}`;
  const ORIGINAL = `blog/${DE_ORT.artikel}`;
  /** The English label of a German one and the class of its box. */
  const EINORDNUNG = new Map(EIGENE_NAMEN.einordnungen.map(([de, en, klasse]) => [de, { en, klasse }]));
  /** The boxes of a chart in their order: the class of the g, its text.name and its text.wert. */
  const kaesten = (svg: string) =>
    [...svg.matchAll(/<g\b[^>]*\bclass="([^"]*)"[^>]*>([\s\S]*?)<\/g>/g)].map(([, klasse, inhalt]) => {
      const b = balken(inhalt);
      expect(b, `box ${klasse}: one text.name with one text.wert`).toHaveLength(1);
      return [klasse, b[0].name, b[0].werte.join(' / ')];
    });
  /** The source text of the article of a language. */
  const artikelText = (sprache: Sprache) => {
    const a = quellartikel(sprache).find((q) => q.datei === ORT[sprache].artikel);
    expect(a, ORT[sprache].artikel).toBeDefined();
    return readFileSync(a!.url, 'utf8');
  };
  /** A word as a whole word, in any case. */
  const ganzesWort = (wort: string, flags = 'iu') =>
    new RegExp(`(?<![\\p{L}\\p{N}])${wort.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, flags);
  /** Whether a text names a word as a whole word, in any case. */
  const nennt = (text: string, wort: string) => ganzesWort(wort).test(text);
  /** The six names in a language. */
  const namenIn = (sprache: Sprache) => EIGENE_NAMEN.namen.map(([de, en]) => (sprache === 'de' ? de : en));
  /** Each name in a language with its German label, sorted by name. */
  const sollZuordnung = (sprache: Sprache) =>
    EIGENE_NAMEN.namen.map(([de, en, e]) => [sprache === 'de' ? de : en, e]).sort(([a], [b]) => a.localeCompare(b));
  /**
   * The names an alt text of a language gives with the label of each, sorted by name: after its first sentence (which
   * names the chart), each name takes the next label after it, as the alt text writes it (imAltText); a name without a
   * label after it has none. A name given twice is there twice.
   */
  const zuordnung = (alt: string, sprache: Sprache) => {
    const rest = alt.replace(/^[^.]*\.\s*/, '');
    const woerter: { wort: string; label?: string }[] = [
      ...namenIn(sprache).map((wort) => ({ wort })),
      ...Object.entries(EIGENE_NAMEN.imAltText[sprache]).map(([label, wort]) => ({ wort, label })),
    ];
    const treffer = woerter
      .flatMap((w) => [...rest.matchAll(ganzesWort(w.wort, 'giu'))].map((m) => ({ ...w, stelle: m.index })))
      .sort((a, b) => a.stelle - b.stelle);
    const liste: [string, string | undefined][] = [];
    let offen: string[] = [];
    for (const t of treffer) {
      if (t.label === undefined) offen.push(t.wort);
      else {
        for (const n of offen) liste.push([n, t.label]);
        offen = [];
      }
    }
    for (const n of offen) liste.push([n, undefined]);
    return liste.sort(([a], [b]) => a.localeCompare(b));
  };
  /** The line of the chart in the source text of the article of a language (it stands there once). */
  const bildZeile = (sprache: Sprache, zeilen: string[]) => {
    const treffer = zeilen.flatMap((z, i) => (z.includes(`assets/bilder/${ORT[sprache].datei})`) ? [i] : []));
    expect(treffer, `${ORT[sprache].datei} once in ${ORT[sprache].artikel}`).toHaveLength(1);
    return treffer[0];
  };
  /**
   * What is left of a table of the names in the text of an article of a language: a table, a folded block or a table
   * title between the chart and the next heading, and any table with two or more of the six names as a cell.
   */
  const namenTabellen = (text: string, sprache: Sprache) => {
    const zeilen = text.split(/\r?\n/);
    const bild = bildZeile(sprache, zeilen);
    const ende = zeilen.findIndex((z, i) => i > bild && /^#{1,6}\s/.test(z));
    const danach = zeilen
      .slice(bild + 1, ende < 0 ? undefined : ende)
      .filter((z) => /^\s*\||<details|<table|^\s*(Tabelle|Table):/i.test(z))
      .map((z) => `after the chart: ${z.trim()}`);
    const namen = new Set(namenIn(sprache).map((n) => n.toLowerCase()));
    const mitNamen = tabellen(zeilen)
      .filter((t) => new Set([t.kopf, ...t.zeilen].flat().filter((z) => namen.has(z.toLowerCase()))).size >= 2)
      .map((t) => `table with the names: ${zeilen[t.von].trim()}`);
    return [...danach, ...mitNamen];
  };

  it('takes the fixed words for that pair of files in that pair of articles only, every other chart as a translation', () => {
    const faelle = PAARE.flatMap((p) =>
      p.en.map((d, i) => ({
        fall: `${p.artikel}: ${d.datei} gegen ${p.de[i]?.datei}`,
        fest: festeWorte(p.artikel, p.original, d.datei, p.de[i]?.datei ?? '') !== undefined,
      })),
    );
    expect(faelle.filter((f) => f.fest).map((f) => f.fall)).toEqual([
      `${ARTIKEL}: ${EN_ORT.datei} gegen ${DE_ORT.datei}`,
    ]);
    // control: the other chart of the same article and the charts of the striker article, as translations
    expect(faelle.filter((f) => !f.fest).map((f) => f.fall)).toEqual(
      expect.arrayContaining([
        `${ARTIKEL}: striker-griff-auswahl-en.svg gegen striker-griff-auswahl.svg`,
        'blog-en/buying-a-striker.md: striker-kanten-en.svg gegen striker-kanten.svg',
      ]),
    );
    // another article, another original, another file, the files swapped: no fixed words
    for (const [artikel, original, en, de] of [
      ['blog-en/buying-a-striker.md', ORIGINAL, EN_ORT.datei, DE_ORT.datei],
      [ARTIKEL, 'blog/striker-worauf-achten.md', EN_ORT.datei, DE_ORT.datei],
      [ARTIKEL, ORIGINAL, 'striker-griff-auswahl-en.svg', DE_ORT.datei],
      [ARTIKEL, ORIGINAL, EN_ORT.datei, 'striker-griff-auswahl.svg'],
      [ARTIKEL, ORIGINAL, DE_ORT.datei, EN_ORT.datei],
    ])
      expect(festeWorte(artikel, original, en, de), `${artikel} ${original} ${en} ${de}`).toBeUndefined();
  });

  it('control: without the fixed words, the English names fail as translations; with them, another chart still does', () => {
    expect(uebersetzungsFehler(EN, DE)).toEqual([
      'name 6: Name „ferrocerium rod“ statt „Ferroceriumstab“',
      'name 8: Name „mischmetal rod“ statt „Mischmetallstab“',
      'name 10: Name „spark rod“ statt „Feuerstab“',
      'name 12: Name „metal match“ statt „Ferro Rod“',
    ]);
    const paar = PAARE.find((p) => p.artikel === ARTIKEL)!;
    expect(paarFehler(paar), 'the real pair').toEqual([]);
    // the names chart in another article is checked as a translation and fails
    expect(paarFehler({ ...paar, artikel: 'blog-en/buying-a-striker.md' }).join('\n')).toMatch(
      /feuerstahl-namen-en\.svg gegen feuerstahl-namen\.svg: name 10: Name „spark rod“ statt „Feuerstab“/,
    );
    // a changed product name in the other chart of the same article fails
    const anders = paar.en.map((d) =>
      d.datei === 'striker-griff-auswahl-en.svg'
        ? { ...d, svg: d.svg.replace(/(class="name"[^>]*>)[^<]+/, '$1Probe') }
        : d,
    );
    expect(anders.find((d) => d.datei === 'striker-griff-auswahl-en.svg')!.svg).toContain('>Probe<');
    expect(paarFehler({ ...paar, en: anders }).join('\n')).toMatch(
      /striker-griff-auswahl-en\.svg gegen striker-griff-auswahl\.svg: name \d+: Name „Probe“/,
    );
  });

  it.each([
    [
      'another English name',
      EN.replace('>spark rod<', '>fire rod<'),
      /name 10: festes Wort „fire rod“ statt „spark rod“/,
    ],
    [
      'two names swapped',
      EN.replace('>spark rod<', '>@<').replace('>metal match<', '>spark rod<').replace('>@<', '>metal match<'),
      /name 10: festes Wort „metal match“ statt „spark rod“/,
    ],
    ['a German name left', EN.replace('>spark rod<', '>Feuerstab<'), /name 10: festes Wort „Feuerstab“/],
    ['an umlaut in a name', EN.replace('>firesteel<', '>Zündstahl<'), /name 14: .*Zeichen „ü“/],
    [
      'two labels swapped',
      EN.replace('>ambiguous<', '>@<').replace('>means the same<', '>ambiguous<').replace('>@<', '>means the same<'),
      /wert 7: festes Wort „ambiguous“ statt „means the same“/,
    ],
    ['a German label left', EN.replace('>ambiguous<', '>doppeldeutig<'), /wert 15: festes Wort „doppeldeutig“/],
    [
      'an untranslated subtitle',
      EN.replace('>Names for the modern ferro rod<', '>Namen für den modernen Feuerstahl<'),
      /unter 3: Zeichen „ü“/,
    ],
    ['a box moved', EN.replace('x="94" y="266"', 'x="95" y="266"'), /Markup ohne Worte/],
    ['a box of another kind', EN.replace('class="gleich doppelt"', 'class="gleich"'), /Markup ohne Worte/],
    [
      'a name with another class',
      EN.replace('class="name" x="170" y="285.7"', 'class="wert" x="170" y="285.7"'),
      /Markup ohne Worte|Textelemente/,
    ],
  ])('with the fixed words, fails for %s', (_, en, fehler) => {
    expect(uebersetzungsFehler(EN, DE, ENGLISCHE_NAMEN, PRODUKTNAMEN, NAMEN_WORTE)).toEqual([]);
    expect(uebersetzungsFehler(en, DE, ENGLISCHE_NAMEN, PRODUKTNAMEN, NAMEN_WORTE).join('\n')).toMatch(fehler);
  });

  it('with the fixed words, fails for a German name or label without a fixed English one', () => {
    const fehler = (de: string) => uebersetzungsFehler(EN, de, ENGLISCHE_NAMEN, PRODUKTNAMEN, NAMEN_WORTE).join('\n');
    expect(fehler(DE.replace('>Feuerstab<', '>Funkenstab<'))).toMatch(
      /name 10: kein festes englisches Wort für „Funkenstab“/,
    );
    expect(fehler(DE.replace('>doppeldeutig<', '>mehrdeutig<'))).toMatch(
      /wert 15: kein festes englisches Wort für „mehrdeutig“/,
    );
  });

  it('each chart: exactly its six names in their order, each with its label, in the box of that label', () => {
    expect(kaesten(DE)).toEqual(EIGENE_NAMEN.namen.map(([de, , e]) => [EINORDNUNG.get(e)!.klasse, de, e]));
    expect(kaesten(EN)).toEqual(
      EIGENE_NAMEN.namen.map(([, en, e]) => [EINORDNUNG.get(e)!.klasse, en, EINORDNUNG.get(e)!.en]),
    );
    // nothing else is a name or a label
    expect(balken(DE).map((b) => b.name)).toEqual(EIGENE_NAMEN.namen.map(([de]) => de));
    expect(balken(EN).map((b) => b.name)).toEqual(EIGENE_NAMEN.namen.map(([, en]) => en));
  });

  it('no German in the English chart: no German word, and no German name or label of the German chart', () => {
    const englisch = new Set(EIGENE_NAMEN.namen.map(([, en]) => en.toLowerCase()));
    // „Ferro Rod“ in the German chart is English: the English chart has it as its main name
    const deutsch = [...EIGENE_NAMEN.namen.map(([de]) => de), ...EIGENE_NAMEN.einordnungen.map(([de]) => de)].filter(
      (w) => !englisch.has(w.toLowerCase()),
    );
    expect(deutsch).toHaveLength(8);
    const texte = worte(EN).map((w) => w.text);
    expect(texte).toHaveLength(15);
    for (const t of texte) {
      expect([...deutscheStellen(t), ...nichtBritischeDaten(t)], t).toEqual([]);
      for (const w of deutsch) expect(nennt(t, w), `„${w}“ in „${t}“`).toBe(false);
    }
  });

  /** The alt text of the chart in the article of a language. */
  const altText = (sprache: Sprache) => {
    const zeilen = artikelText(sprache).split(/\r?\n/);
    return /!\[([^\]]*)\]\(/.exec(zeilen[bildZeile(sprache, zeilen)])![1];
  };

  it('neither article has a table of the names: none after the chart up to the next heading, none with two names', () => {
    for (const sprache of ['de', 'en'] as const) expect(namenTabellen(artikelText(sprache), sprache)).toEqual([]);
  });

  it.each(['de', 'en'] as const)(
    '%s: a table of the names, back under the chart or elsewhere in the article, fails',
    (sprache) => {
      const zeilen = artikelText(sprache).split(/\r?\n/);
      const bild = bildZeile(sprache, zeilen);
      const kopf = sprache === 'de' ? '| Name | Einordnung |' : '| Name | Meaning |';
      const reihen = EIGENE_NAMEN.namen.map(([de, en, e]) =>
        sprache === 'de' ? `| ${de} | ${e} |` : `| ${en} | ${e} |`,
      );
      const block = [
        '',
        '<details class="aufklapp">',
        '<summary>Tabelle</summary>',
        '',
        kopf,
        '| --- | --- |',
        ...reihen,
      ];
      const mit = (stelle: number, teile: string[]) =>
        [...zeilen.slice(0, stelle), ...teile, ...zeilen.slice(stelle)].join('\n');
      expect(namenTabellen(mit(bild + 1, [...block, '', '</details>', '']), sprache).join('\n')).toMatch(
        /after the chart: <details[\s\S]*after the chart: \| Name[\s\S]*table with the names: \| Name/,
      );
      // only a table, at the end of the article: two of the names are a table of the names, one is not
      expect(namenTabellen(mit(zeilen.length, ['', kopf, '| --- | --- |', ...reihen.slice(4)]), sprache)).toEqual([
        `table with the names: ${kopf}`,
      ]);
      expect(namenTabellen(mit(zeilen.length, ['', kopf, '| --- | --- |', reihen[5]]), sprache)).toEqual([]);
      // a table title or a table right under the chart, without any of the names
      const titel = sprache === 'de' ? 'Tabelle: Probe' : 'Table: Sample';
      expect(namenTabellen(mit(bild + 1, ['', titel, '']), sprache)).toEqual([`after the chart: ${titel}`]);
    },
  );

  it('each chart stands as a paragraph of its own in its article: a blank line before and after it', () => {
    for (const sprache of ['de', 'en'] as const) {
      const zeilen = artikelText(sprache).split(/\r?\n/);
      const bild = bildZeile(sprache, zeilen);
      expect([zeilen[bild - 1], zeilen[bild + 1]], `${ORT[sprache].artikel}: lines around the chart`).toEqual(['', '']);
    }
  });

  it('the alt text of each chart: after its first sentence each of the six names once, with its label, no German in English', () => {
    for (const sprache of ['de', 'en'] as const) {
      const alt = altText(sprache);
      expect(zuordnung(alt, sprache), alt).toEqual(sollZuordnung(sprache));
      if (sprache === 'en') expect([...deutscheStellen(alt), ...nichtBritischeDaten(alt)]).toEqual([]);
    }
  });

  it.each([
    [
      'de',
      'two names swapped',
      (a: string) =>
        a
          .replace('Feuerstahl ist', '@ ist')
          .replace('Zündstahl ist', 'Feuerstahl ist')
          .replace('@ ist', 'Zündstahl ist'),
    ],
    [
      'de',
      'a name under another label',
      (a: string) =>
        a.replace(' und Ferro Rod meinen', ' meinen').replace('Zündstahl ist', 'Ferro Rod und Zündstahl sind'),
    ],
    [
      'de',
      'two labels swapped',
      (a: string) => a.replace('Hauptname', '@').replace('doppeldeutig', 'Hauptname').replace('@', 'doppeldeutig'),
    ],
    ['de', 'a name left out', (a: string) => a.replace('Mischmetallstab, ', '')],
    ['de', 'a name twice', (a: string) => a.replace('Zündstahl ist', 'Zündstahl und Feuerstab sind')],
    ['de', 'a name without a label after it', (a: string) => a.replace(' ist doppeldeutig.', ' auch.')],
    [
      'en',
      'two names swapped',
      (a: string) => a.replace('spark rod', '@').replace('firesteel', 'spark rod').replace('@', 'firesteel'),
    ],
    [
      'en',
      'two labels swapped',
      (a: string) => a.replace('main name', '@').replace('ambiguous', 'main name').replace('@', 'ambiguous'),
    ],
    ['en', 'a name left out', (a: string) => a.replace('mischmetal rod, ', '')],
  ] as const)('the alt text: %s, %s, fails', (sprache, _, aendern) => {
    const alt = altText(sprache);
    expect(aendern(alt), 'changed').not.toBe(alt);
    expect(zuordnung(aendern(alt), sprache)).not.toEqual(sollZuordnung(sprache));
  });
});
