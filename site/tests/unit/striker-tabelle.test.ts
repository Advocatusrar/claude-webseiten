// The measurement table of the striker article (blog/striker-worauf-achten and the English article that names it as
// `original`, buying-a-striker) against the striker files (src/content/produkte/striker-*.json), on the sources, no
// build. Operator's release of package 11, 22 December 2026 (dates of edges and handle apart, the English name of the
// Beast):
// - the table with the columns „Striker“, „Scharfe Kanten“, „Länge je Kante“, „Nutzbarer Griff“ ("Striker", "Sharp
//   edges", "Length per edge", "Usable handle") names every striker file once, by `name` in German and by `name_en`
//   (else `name`) in English, and no other striker;
// - in its row: the sharp edges are `scharfe_kanten`; the length per edge is `kantenlaenge_cm` with at least one decimal
//   („9,0 cm“, "9.0 cm"), with „je“ before it ("each" after it) where the striker has more than one edge; a striker whose
//   note (`notiz`, `notiz_en`) names a second edge („Zweite Kante 3,1 cm lang.“, "Second edge 3.1 cm long.", the
//   Forest Fundamentals Beast 8) has both, „1,6 cm und 3,1 cm“ ("1.6 cm and 3.1 cm"); the usable handle is
//   `nutzbarer_griff_cm`, written the same way;
// - every striker has the same `messungen.stand.kanten` and the same `messungen.stand.griffe`; the title of the table
//   („Tabelle: …“, "Table: …", the paragraph right before it) names the edges' date after „Kanten“ ("edges") and the
//   handle's after „Griff“ ("handle"), as the pages write dates („29. September 2026“, "29 September 2026"), and no
//   other date; the article's edges chart (striker-kanten*.svg) names only the edges' date, its handle chart
//   (striker-griff*.svg) only the handle's („Datenstand 29.09.2026“, "data as of 29 September 2026").
// The bars of a chart against this table and an English chart against its German one: diagramm-tabelle.test.ts.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { quellartikel, type Quellartikel } from '../e2e/artikelquellen';
import type { Sprache } from '../e2e/hilfen';
import { datumErwartet, MONATE_DE, MONATE_EN } from '../e2e/sprachen';

const ORIGINAL = 'striker-worauf-achten';
const PRODUKTE = new URL('../../src/content/produkte/', import.meta.url);
const BILDER = new URL('../../src/assets/bilder/', import.meta.url);

interface Striker {
  datei: string;
  name: string;
  name_en?: string;
  messungen: {
    stand?: { kanten?: string; griffe?: string };
    scharfe_kanten: number;
    kantenlaenge_cm: number;
    nutzbarer_griff_cm: number;
    notiz?: string;
    notiz_en?: string;
  };
}

/** Every striker file as it lies in src/content/produkte. */
const STRIKER: Striker[] = readdirSync(fileURLToPath(PRODUKTE))
  .filter((f) => /^striker-.*\.json$/.test(f))
  .sort()
  .map((datei) => ({
    datei,
    ...(JSON.parse(readFileSync(new URL(datei, PRODUKTE), 'utf8')) as Omit<Striker, 'datei'>),
  }));

/** What differs between the languages: the table's columns and title, words, names, notes, dates. */
const SPRACHE = {
  de: {
    spalten: ['Striker', 'Scharfe Kanten', 'Länge je Kante', 'Nutzbarer Griff'],
    titel: 'Tabelle:',
    kanten: 'Kanten',
    griff: 'Griff',
    und: 'und',
    je: (laenge: string) => `je ${laenge}`,
    komma: ',',
    name: (s: Striker) => s.name,
    notiz: (s: Striker) => s.messungen.notiz,
    zweiteKante: /Zweite Kante (\d+(?:,\d+)?) cm/,
    langesDatum: new RegExp(`(\\d{1,2})\\. (${MONATE_DE.join('|')}) (\\d{4})`, 'g'),
    monate: MONATE_DE,
  },
  en: {
    spalten: ['Striker', 'Sharp edges', 'Length per edge', 'Usable handle'],
    titel: 'Table:',
    kanten: 'edges',
    griff: 'handle',
    und: 'and',
    je: (laenge: string) => `${laenge} each`,
    komma: '.',
    name: (s: Striker) => s.name_en ?? s.name,
    notiz: (s: Striker) => s.messungen.notiz_en,
    zweiteKante: /Second edge (\d+(?:\.\d+)?) cm/,
    langesDatum: new RegExp(`(\\d{1,2}) (${MONATE_EN.join('|')}) (\\d{4})`, 'g'),
    monate: MONATE_EN,
  },
} as const;

/** A length in cm as the table writes it: at least one decimal, the decimal sign of the language („9,0 cm“). */
const cm = (wert: number, sprache: Sprache) =>
  `${(Number.isInteger(wert) ? wert.toFixed(1) : String(wert)).replace('.', SPRACHE[sprache].komma)} cm`;

/** The second edge a striker's note names in the language („3,1“), if any. */
const zweiteKante = (s: Striker, sprache: Sprache) =>
  SPRACHE[sprache].zweiteKante.exec(SPRACHE[sprache].notiz(s) ?? '')?.[1];

/** The row the table must have for a striker: name, sharp edges, length per edge, usable handle. */
function sollZeile(s: Striker, sprache: Sprache): string[] {
  const w = SPRACHE[sprache];
  const m = s.messungen;
  const zweite = zweiteKante(s, sprache);
  const laenge = cm(m.kantenlaenge_cm, sprache);
  const kanten =
    zweite !== undefined ? `${laenge} ${w.und} ${zweite} cm` : m.scharfe_kanten > 1 ? w.je(laenge) : laenge;
  return [w.name(s), String(m.scharfe_kanten), kanten, cm(m.nutzbarer_griff_cm, sprache)];
}

/** The cells of a Markdown table row: | a | b | -> [a, b]. */
const zellen = (zeile: string) =>
  zeile
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((z) => z.trim());

/** The striker table of an article: its title (the paragraph right before it), its header and its rows. */
function strikerTabelle(text: string, sprache: Sprache) {
  const zeilen = text.split(/\r?\n/);
  const gefunden: { titel: string; kopf: string[]; zeilen: string[][] }[] = [];
  for (let i = 0; i + 1 < zeilen.length; i++) {
    if (!/^\s*\|/.test(zeilen[i]) || !/^\s*\|?\s*:?-{3,}/.test(zeilen[i + 1])) continue;
    const kopf = zellen(zeilen[i]);
    let j = i + 2;
    const rows: string[][] = [];
    for (; j < zeilen.length && /^\s*\|/.test(zeilen[j]); j++) rows.push(zellen(zeilen[j]));
    let t = i - 1;
    while (t >= 0 && zeilen[t].trim() === '') t--;
    if (SPRACHE[sprache].spalten.every((s) => kopf.includes(s)))
      gefunden.push({ titel: t >= 0 ? zeilen[t].trim() : '', kopf, zeilen: rows });
    i = j - 1;
  }
  expect(gefunden, `genau eine Tabelle mit den Spalten ${SPRACHE[sprache].spalten.join(', ')}`).toHaveLength(1);
  return gefunden[0];
}

/** Every date in a text as ISO date: the long form of the language („29. September 2026“) and „29.09.2026“. */
function daten(text: string, sprache: Sprache): string[] {
  const iso = (tag: string, monat: number, jahr: string) =>
    `${jahr}-${String(monat).padStart(2, '0')}-${tag.padStart(2, '0')}`;
  const w = SPRACHE[sprache];
  return [
    ...[...text.matchAll(w.langesDatum)].map(([, tag, monat, jahr]) =>
      iso(tag, (w.monate as readonly string[]).indexOf(monat) + 1, jahr),
    ),
    ...[...text.matchAll(/(?<![\d.])(\d{1,2})\.(\d{1,2})\.(\d{4})(?!\d)/g)].map(([, tag, monat, jahr]) =>
      iso(tag, Number(monat), jahr),
    ),
  ].sort();
}

/** The visible words of a chart: style and comments removed, every tag a space. */
const svgText = (svg: string) =>
  svg
    .replace(/<style\b[\s\S]*?<\/style>/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ');

/** The German article and the English one that names it as `original`, drafts included. */
const ARTIKEL: Record<Sprache, Quellartikel[]> = {
  de: quellartikel('de').filter((a) => a.id === ORIGINAL),
  en: quellartikel('en').filter((a) => String(a.daten.original ?? '').trim() === ORIGINAL),
};
const ORDNER: Record<Sprache, string> = { de: 'blog', en: 'blog-en' };

/** The one date of a field of `messungen.stand` that every striker has; fails if they differ. */
function stand(feld: 'kanten' | 'griffe'): string {
  const alle = [...new Set(STRIKER.map((s) => s.messungen.stand?.[feld]))];
  expect(alle, `messungen.stand.${feld} aller Striker`).toHaveLength(1);
  expect(alle[0], `messungen.stand.${feld}`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  return alle[0]!;
}

describe('the striker table of striker-worauf-achten and buying-a-striker against src/content/produkte/striker-*.json', () => {
  it('finds the German article and its one English version', () => {
    expect(ARTIKEL.de.map((a) => a.datei)).toEqual(['striker-worauf-achten.md']);
    expect(ARTIKEL.en.map((a) => a.datei)).toEqual(['buying-a-striker.md']);
  });

  it('the Forest Fundamentals Beast 8 is the one striker whose note names a second edge, in both languages', () => {
    // guards the case „1,6 cm und 3,1 cm“ below: without it, no row would test it
    for (const sprache of ['de', 'en'] as const)
      expect(
        STRIKER.filter((s) => zweiteKante(s, sprache) !== undefined).map((s) => s.datei),
        sprache,
      ).toEqual(['striker-forest-fundamentals-beast-8-zoll.json']);
  });

  for (const sprache of ['de', 'en'] as const)
    describe(sprache, () => {
      const artikel = ARTIKEL[sprache];
      const fall = artikel.map((a) => `${ORDNER[sprache]}/${a.datei}`).join(', ') || ORDNER[sprache];
      const lesen = () => {
        expect(artikel, `${ORDNER[sprache]}: Artikel zu ${ORIGINAL}`).toHaveLength(1);
        return readFileSync(artikel[0].url, 'utf8');
      };

      it(`${fall}: one row per striker, with its name, sharp edges, length per edge and usable handle`, () => {
        const { kopf, zeilen } = strikerTabelle(lesen(), sprache);
        const spalten = SPRACHE[sprache].spalten.map((s) => kopf.indexOf(s));
        const ist = zeilen.map((z) => spalten.map((s) => z[s] ?? ''));
        expect(ist.map((z) => z[0]).sort(), 'Striker der Tabelle und striker-*.json').toEqual(
          STRIKER.map((s) => SPRACHE[sprache].name(s)).sort(),
        );
        const abweichungen = STRIKER.flatMap((s) => {
          const soll = sollZeile(s, sprache);
          const zeile = ist.find((z) => z[0] === soll[0])!;
          return soll
            .map((wert, k) => ({ wert, k }))
            .filter(({ wert, k }) => zeile[k] !== wert)
            .map(({ wert, k }) => `${s.datei}, ${SPRACHE[sprache].spalten[k]}: Tabelle „${zeile[k]}“, Datei „${wert}“`);
        });
        expect(abweichungen).toEqual([]);
      });

      it(`${fall}: the title of the table names the date of the edges and of the handle`, () => {
        const { titel } = strikerTabelle(lesen(), sprache);
        const w = SPRACHE[sprache];
        expect(titel.startsWith(w.titel), `Tabellentitel „${titel}“`).toBe(true);
        const [kanten, griffe] = [stand('kanten'), stand('griffe')];
        expect(titel).toContain(`${w.kanten} ${datumErwartet(kanten, sprache)}`);
        expect(titel).toContain(`${w.griff} ${datumErwartet(griffe, sprache)}`);
        expect(daten(titel, sprache), `Daten im Tabellentitel „${titel}“`).toEqual([kanten, griffe].sort());
      });

      it(`${fall}: the edges chart names the date of the edges, the handle chart that of the handle`, () => {
        const dateien = [
          ...lesen().matchAll(/\]\(\s*<?(?:\.\.\/)+assets\/bilder\/(striker-(kanten|griff)[^)\s>]*\.svg)/g),
        ];
        expect(dateien.map(([, , art]) => art).sort(), 'Diagramme striker-kanten*.svg und striker-griff*.svg').toEqual([
          'griff',
          'kanten',
        ]);
        const fehler = dateien.flatMap(([, datei, art]) => {
          const soll = stand(art === 'kanten' ? 'kanten' : 'griffe');
          const ist = daten(svgText(readFileSync(new URL(datei, BILDER), 'utf8')), sprache);
          return ist.length > 0 && ist.every((d) => d === soll)
            ? []
            : [`${datei}: ${JSON.stringify(ist)} statt ${soll}`];
        });
        expect(fehler).toEqual([]);
      });
    });
});
