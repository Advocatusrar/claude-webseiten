// A chart (SVG in src/assets/bilder) in an article gets the same table as text (site/CLAUDE.md, „Fotos“): the first table
// after the chart in the article. Each bar of a chart is a <text class="name"> with the <text class="wert"> after it; the
// chart names exactly the rows of the table (first column), and one column of the table holds the label of every bar,
// written the same way („je 9,0 cm“ in the table is „9,0 cm“ in the chart, whose subtitle says „je Kante“). So a value
// or the order of two values in a label („1,6 cm und 3,1 cm“ for the Forest Fundamentals Beast, 3 December 2026) cannot
// differ from the table. Drafts are included: their charts must match before they are published. Only the source files
// are read; nothing depends on the bars' lengths or on the values themselves.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const BLOG = new URL('../../src/content/blog/', import.meta.url);
const BILDER = new URL('../../src/assets/bilder/', import.meta.url);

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

/** The first Markdown table at or after the given line: the cells of its header and of the rows below it. */
function ersteTabelle(zeilen: string[], ab: number): { kopf: string[]; zeilen: string[][] } | undefined {
  for (let i = ab; i + 1 < zeilen.length; i++) {
    if (!/^\s*\|/.test(zeilen[i]) || !/^\s*\|?\s*:?-{3,}/.test(zeilen[i + 1])) continue;
    const rows: string[][] = [];
    for (let j = i + 2; j < zeilen.length && /^\s*\|/.test(zeilen[j]); j++) rows.push(zellen(zeilen[j]));
    return { kopf: zellen(zeilen[i]), zeilen: rows };
  }
  return undefined;
}

/** A table cell written as the chart writes its label: without a leading „je “. */
const wieImDiagramm = (zelle: string) => zelle.replace(/^je\s+/, '');

/** Every chart of src/assets/bilder in an article, with the first table after it. */
const FAELLE = readdirSync(BLOG)
  .filter((n) => n.endsWith('.md') && !n.startsWith('_'))
  .sort()
  .flatMap((artikel) => {
    const zeilen = readFileSync(new URL(artikel, BLOG), 'utf8').split(/\r?\n/);
    return zeilen.flatMap((zeile, i) =>
      [...zeile.matchAll(/!\[[^\]]*\]\(\s*<?(?:\.\.\/)+assets\/bilder\/([^)\s>]+\.svg)/gi)].map((m) => ({
        fall: `${artikel}: ${m[1]}`,
        svg: readFileSync(new URL(m[1], BILDER), 'utf8'),
        tabelle: ersteTabelle(zeilen, i + 1),
      })),
    );
  });

describe('charts in articles: every bar label as in the table after the chart', () => {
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
  for (const { fall, svg, tabelle } of FAELLE)
    it(fall, () => {
      expect(tabelle, 'Tabelle nach dem Diagramm').toBeDefined();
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
    });
});
