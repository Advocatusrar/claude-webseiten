// A chart (SVG in src/assets/bilder) in an article gets the same table as text (site/CLAUDE.md, „Fotos“): a table of
// the same article, before or after the chart (the striker article puts its grip chart below the table, the edge chart
// above it, 4 December 2026). Of the article's tables, the chart's is the nearest one whose first column names exactly
// the bars of the chart; if none does, the nearest table is checked, so the failure says what differs; an article
// without any table fails. Each bar of a chart is a <text class="name"> with the <text class="wert"> after it; the
// chart names exactly the rows of the table (first column), and one column of the table holds the label of every bar,
// written the same way („je 9,0 cm“ in the table is „9,0 cm“ in the chart, whose subtitle says „je Kante“). So a value
// or the order of two values in a label („1,6 cm und 3,1 cm“ for the Forest Fundamentals Beast, 3 December 2026) cannot
// differ from the table. Drafts are included: their charts must match before they are published. Only the source files
// are read; nothing depends on the bars' lengths or on the values themselves. The choice of the table is checked with
// synthetic articles too, so a chart without its table fails whatever the real articles hold.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const BLOG = new URL('../../src/content/blog/', import.meta.url);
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

/** A table cell written as the chart writes its label: without a leading „je “. */
const wieImDiagramm = (zelle: string) => zelle.replace(/^je\s+/, '');

/** The checks of one chart against its table; throws on the first that fails. */
function pruefen(svg: string, tabelle: Tabelle | undefined) {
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
      .filter((b) => wieImDiagramm(zeileVon.get(b.name)![s + 1] ?? '') !== b.werte[0])
      .map((b) => `${b.name}: Diagramm „${b.werte[0]}“, Tabelle „${zeileVon.get(b.name)![s + 1]}“`),
  }));
  const naechste = abweichungen.reduce((a, b) => (b.liste.length < a.liste.length ? b : a));
  expect(naechste.liste, `Beschriftungen gegen die Spalte „${naechste.spalte}“`).toEqual([]);
}

/** Every chart of src/assets/bilder in an article, with its table. */
const FAELLE = readdirSync(BLOG)
  .filter((n) => n.endsWith('.md') && !n.startsWith('_'))
  .sort()
  .flatMap((artikel) =>
    diagramme(readFileSync(new URL(artikel, BLOG), 'utf8'), (datei) =>
      readFileSync(new URL(datei, BILDER), 'utf8'),
    ).map((d) => ({ ...d, fall: `${artikel}: ${d.datei}` })),
  );

describe('charts in articles: every bar label as in the table of the chart in the same article', () => {
  it('finds the charts of the articles (the striker article has two, 3 December 2026)', () => {
    // guards the search above: without a chart in any article, the cases below would be none
    expect(FAELLE.map((f) => f.fall)).toEqual(
      expect.arrayContaining([
        'striker-worauf-achten.md: striker-kanten.svg',
        'striker-worauf-achten.md: striker-griff.svg',
      ]),
    );
  });

  // one test per chart, named in full (it.each would cut the name at 40 characters)
  for (const { fall, svg, tabelle } of FAELLE) it(fall, () => pruefen(svg, tabelle));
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
