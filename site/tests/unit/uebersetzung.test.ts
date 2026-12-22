// An English article keeps the facts of its German original (site/CLAUDE.md, "Englische Fassung": "Messwerte, Quellen
// und Daten bleiben unverändert"; "Englischen Artikel anlegen", step 3), for every published English article:
// - front matter: stand, updatedDate, autor, themen, zielgruppen and titelbild.bild as in the original; every source
//   with the URL and retrieval date of the original, in its order, and the digits of its title and label (the title
//   stays as the source writes it, „US Patent 10,557,696“ also in the German article; the site's own label is
//   translated); as many FAQ entries. testbasiert and messungen: artikelart.test.ts;
// - text: the same outline (## and deeper, in order), the same photos in the same order and as many charts (the English
//   version of a chart: diagramm-tabelle.test.ts), the same tables with the same numbers in every cell, and every
//   number of the original as often as there, in title, description, FAQ, alt text of the title image and text
//   (zahlen.ts: decimal comma and point, thousands, German dates). Numbers written as words are not compared. A product
//   with `name_en` in its data has that English name (produktnamen.ts, operator 22 December 2026), so its numbers are
//   those of the English name: „Forest Fundamentals Beast 8 Zoll“ counts as "Forest Fundamentals Beast 8 (8 inch)"; the
//   German name left in an English article, or another English name, has other numbers and fails.
// Read from the source files (sammlungen.ts), not from src/lib/artikelpaare.ts, which is under test elsewhere. The
// comparisons themselves are checked with synthetic texts, so a changed value fails whatever the real articles hold.
// Added with the English striker article (buying-a-striker, 6 December 2026), whose measurement table has 55 cells.
import { describe, expect, it } from 'vitest';
import type { ArtikelAlle, ArtikelEn } from '../../src/lib/blog';
import type { Sprache } from '../e2e/hilfen';
import { mitEnglischenNamen } from './produktnamen';
import { sammlungAusDateien } from './sammlungen';
import { zahlen } from './zahlen';

const ORIGINALE = new Map(sammlungAusDateien('blog').map((a) => [a.id, a]));
const ENGLISCH = (sammlungAusDateien('blog-en') as ArtikelEn[]).filter((a) => !a.data.draft);

const tag = (d: Date | undefined) => d?.toISOString().slice(0, 10);

/** The facts of the front matter a translation keeps. */
const fakten = ({ data }: ArtikelAlle) => ({
  stand: tag(data.stand),
  updatedDate: tag(data.updatedDate),
  autor: data.autor,
  themen: data.themen,
  zielgruppen: data.zielgruppen,
  titelbild: data.titelbild?.bild,
  quellen: data.quellen.map((q) => ({
    url: q.url,
    abgerufen: tag(q.abgerufen),
    ziffern: `${q.titel} ${q.hinweis ?? ''}`.match(/\d+/g) ?? [],
  })),
  faq: data.faq.length,
});

/** Markdown without comments, link targets and image paths, reference definitions and HTML tags. */
const ohneZiele = (md: string) =>
  md
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/\]\(\s*(?:<[^>\n]*>|[^)\s]*)(?:\s+"[^"]*")?\s*\)/g, '] ')
    .replace(/^\s{0,3}\[[^\]\n]+\]:\s*\S.*$/gm, ' ')
    .replace(/<[^>\n]+>/g, ' ');

/** The level of every heading from ## on, in order. */
const gliederung = (md: string) => [...md.matchAll(/^ {0,3}(#{2,6})[ \t]/gm)].map((m) => m[1].length);

/** The images of the text in order: a photo by its path, a chart (SVG) as „Diagramm“. */
const bilder = (md: string) =>
  [...md.matchAll(/!\[[^\]]*\]\(\s*<?([^)\s>]+)/g)].map((m) => (/\.svg$/i.test(m[1]) ? 'Diagramm' : m[1]));

/** Every table of the text in order, each row as the numbers of its cells: „9.0 | 2 | 1.6 3.1“. */
function tabellen(md: string, sprache: Sprache): string[][] {
  const liste: string[][] = [];
  let offen = false;
  for (const zeile of md.split(/\r?\n/)) {
    if (!/^\s*\|/.test(zeile)) {
      offen = false;
      continue;
    }
    if (!offen) liste.push([]);
    offen = true;
    if (/^\s*\|?\s*:?-{3,}/.test(zeile)) continue;
    const zellen = zeile
      .trim()
      .replace(/^\||\|$/g, '')
      .split('|')
      .map((z) => zahlen(z, sprache).join(' '));
    liste.at(-1)!.push(zellen.join(' | '));
  }
  return liste;
}

/** The texts of an article that carry numbers: title, description, FAQ, alt text of the title image, text. */
const texte = ({ data, body }: ArtikelAlle) =>
  [
    data.title,
    data.description,
    ...data.faq.flatMap((f) => [f.frage, f.antwort]),
    data.titelbild?.alt ?? '',
    ohneZiele(body ?? ''),
  ].join('\n');

/** The numbers of a text, sorted, so that the same numbers in another order compare equal. */
const alleZahlen = (text: string, sprache: Sprache) => zahlen(text, sprache).sort();

describe('every published English article keeps the facts of its German original', () => {
  it('finds the published English articles and their originals (four on 6 December 2026, buying-a-striker among them)', () => {
    expect(ENGLISCH.map((e) => e.id)).toContain('buying-a-striker');
    for (const e of ENGLISCH) {
      const o = ORIGINALE.get(e.data.original);
      expect(o, `${e.filePath}: original ${e.data.original}`).toBeDefined();
      expect(o!.data.draft, `${e.filePath}: original ${e.data.original} published`).toBe(false);
    }
  });

  for (const e of ENGLISCH) {
    const o = ORIGINALE.get(e.data.original);
    if (o === undefined) continue;
    describe(`${e.id} (original ${o.id})`, () => {
      it('the front matter: dates, author, topics, target groups, title image, sources and FAQ', () => {
        expect(fakten(e)).toEqual(fakten(o));
      });

      it('the outline, the photos and the charts in their order', () => {
        expect(gliederung(e.body ?? ''), 'Überschriften ab ##').toEqual(gliederung(o.body ?? ''));
        expect(bilder(e.body ?? ''), 'Bilder').toEqual(bilder(o.body ?? ''));
      });

      it('every table with the numbers of every cell', () => {
        expect(tabellen(e.body ?? '', 'en')).toEqual(tabellen(mitEnglischenNamen(o.body ?? ''), 'de'));
      });

      it('every number of the original, as often as there', () => {
        expect(alleZahlen(texte(e), 'en')).toEqual(alleZahlen(mitEnglischenNamen(texte(o)), 'de'));
      });
    });
  }
});

describe('numbers in both languages (zahlen.ts)', () => {
  it.each([
    ['9,0 cm', '9.0 cm', ['9.0']],
    ['je 9,0 cm', '9.0 cm each', ['9.0']],
    ['1,6 cm und 3,1 cm', '1.6 cm and 3.1 cm', ['1.6', '3.1']],
    ['etwa 12.000', 'about 12,000', ['12000']],
    ['12.000,5 g', '12,000.5 g', ['12000.5']],
    ['Swedish FireSteel 2.0 Army', 'Swedish FireSteel 2.0 Army', ['2.0']],
    ['Datenstand 22.11.2026', 'data as of 22 November 2026', ['22', '2026']],
    ['am 3.12.2026.', 'on 3 December 2026.', ['3', '2026']],
    ['23. November 2026', '23 November 2026', ['23', '2026']],
    ['S. 15', 'p. 15', ['15']],
    ['2 × 2 cm, 90°', '2 × 2 cm, 90°', ['2', '2', '90']],
  ])('%j (German) and %j (English) give the same numbers', (de, en, erwartet) => {
    expect(zahlen(de, 'de')).toEqual(erwartet);
    expect(zahlen(en, 'en')).toEqual(erwartet);
  });

  it.each([
    ['a decimal comma left in English', '9,0 cm', '9,0 cm'],
    ['a lost decimal point', '9,0 cm', '90 cm'],
    ['a moved decimal point', '1,6 cm', '16 cm'],
    ['a changed value', '2,7 cm', '2.8 cm'],
    ['a German thousands point read as decimal', '12.000', '12.000'],
    ['another day', '22.11.2026', '23 November 2026'],
  ])('tell %s apart: %j and %j', (_, de, en) => {
    expect(zahlen(en, 'en')).not.toEqual(zahlen(de, 'de'));
  });
});

describe('the comparisons, with synthetic articles', () => {
  const TABELLE_DE = [
    '| Striker | Kanten | Länge |',
    '| --- | --- | --- |',
    '| A | 4 | je 9,0 cm |',
    '| B | 2 | 1,6 cm und 3,1 cm |',
  ];
  const TABELLE_EN = [
    '| Striker | Edges | Length |',
    '| --- | --- | --- |',
    '| A | 4 | 9.0 cm each |',
    '| B | 2 | 1.6 cm and 3.1 cm |',
  ];
  const text = (...zeilen: string[]) => ['Text.', '', ...zeilen, '', 'Text.'].join('\n');

  it('a table: the same numbers in every cell pass, a changed, moved or missing one fails', () => {
    const de = tabellen(text(...TABELLE_DE), 'de');
    // one table: the header without numbers, then per row the numbers of each cell
    expect(de).toEqual([[' |  | ', ' | 4 | 9.0', ' | 2 | 1.6 3.1']]);
    expect(tabellen(text(...TABELLE_EN), 'en')).toEqual(de);
    // a value changed, two values of a row swapped with another row's, a row left out, the decimal comma kept
    for (const falsch of [
      TABELLE_EN.map((z) => z.replace('9.0 cm each', '9.5 cm each')),
      [...TABELLE_EN.slice(0, 2), TABELLE_EN[3], TABELLE_EN[2]],
      TABELLE_EN.slice(0, 3),
      TABELLE_EN.map((z) => z.replace('1.6 cm', '1,6 cm')),
    ])
      expect(tabellen(text(...falsch), 'en'), falsch.join('\n')).not.toEqual(de);
  });

  it('every number of the text: link targets, image paths and comments do not count, a number in the text does', () => {
    const de = ohneZiele(
      'Mehr im [Artikel 2](../artikel-2/). ![Bild](../../assets/bilder/foto-3.jpg) <!-- 4 --> 5,5 cm',
    );
    const en = ohneZiele(
      'More in [article 2](../article-two/). ![Image](../../assets/bilder/photo-9.jpg) <!-- 8 --> 5.5 cm',
    );
    expect(alleZahlen(en, 'en')).toEqual(alleZahlen(de, 'de'));
    expect(alleZahlen(`${en} 7`, 'en')).not.toEqual(alleZahlen(de, 'de'));
  });

  it('a product with an English name: its numbers are those of name_en, other names keep theirs', () => {
    const namen = new Map([['Beast 8 Zoll', 'Beast 8 (8 inch)']]);
    const de = mitEnglischenNamen(text('| Beast 8 Zoll | 2 |', '| --- | --- |', '| Sharpal 129N | 2 |'), namen);
    const en = (name: string) => text(`| ${name} | 2 |`, '| --- | --- |', '| Sharpal 129N | 2 |');
    expect(de).toContain('| Beast 8 (8 inch) | 2 |');
    expect(tabellen(en('Beast 8 (8 inch)'), 'en')).toEqual(tabellen(de, 'de'));
    expect(alleZahlen(en('Beast 8 (8 inch)'), 'en')).toEqual(alleZahlen(de, 'de'));
    // the German name left, another inch, the name without its inches
    for (const name of ['Beast 8 Zoll', 'Beast 8 (9 inch)', 'Beast 8'])
      expect(tabellen(en(name), 'en'), name).not.toEqual(tabellen(de, 'de'));
    // another product keeps its numbers: a changed model number fails
    expect(tabellen(en('Beast 8 (8 inch)').replace('129N', '128N'), 'en')).not.toEqual(tabellen(de, 'de'));
  });

  it('the outline counts the levels from ## on, the images name photos by path and charts as such', () => {
    expect(gliederung('# Titel\n\n## A\n\n### B\n\nText ## C\n\n## D')).toEqual([2, 3, 2]);
    expect(
      bilder(
        '![a](../../assets/bilder/foto.jpg)\n\n![b](../../assets/bilder/kanten.svg)\n\n![c](<../../assets/bilder/x.svg>)',
      ),
    ).toEqual(['../../assets/bilder/foto.jpg', 'Diagramm', 'Diagramm']);
  });
});
