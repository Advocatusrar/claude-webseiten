// Order of the buying guide, checked on the Markdown sources (sammlungen.ts), no build, no browser. Operator's decision
// of 22 December 2026 (outline of package 9): the table moves up, the checklist goes entirely.
// - the buying guide (blog/feuerstahl-worauf-achten, and the English article that names it as `original`) has its
//   buying table as the first ## section after the summary: the heading right after the one with the words „Kurz
//   gesagt“ ("In short") has the word „Kauf“ ("buying"), and that section holds the table (header, delimiter and at
//   least MINDESTENS rows), not only the heading;
// - the table stands once (moved, not copied): no other section has a table with the same header;
// - no checklist any more: no heading of any level has the word stem „Checklist“ (Checkliste, Checklisten,
//   Kauf-Checkliste; Checklist, checklists);
// - the row of the table that names adults („Erwachsene“, "adults") names their minimum rod length as
//   src/data/rechner.json holds it: the age group with the youngest age of the adults' slider (`regler.erwachsene.min`,
//   today 18; 75 mm, „7,5 cm“, "7.5 cm"), as the only length of that sentence, called the operator's rule („meine
//   Regel“, "my rule") because the group has `laenge_status: "regel"`; for children the row links to the age
//   calculator (`#rechner-alter` on „Nach dem Feuerkurs“ / "After the fire-lighting course"). That these links and the
//   anchors of the table reach their targets: scripts/check-site.mjs (every internal link of the HTML pages with its
//   anchor, same-page anchors in the Markdown versions).
// - the striker first (operator's order of 29 December 2026): of the three things the description names as what
//   matters (striker, rod, handle: „Striker“, „Stab“, „Griff“ / "striker", "rod", "handle"), the striker comes first;
//   the first two items of „Kurz gesagt“ ("In short") name the striker, and no later item does (the first: look at the
//   striker first, with the point that the rod alone makes no fire, moved there, not copied; the second: the sparks
//   depend on its sharp edges, split off the first on 29 December 2026 so that the first item ends on the first phone
//   screen, schriftgroesse-alle-seiten.spec.ts); in the table the striker has the second row, right after the row on
//   the type of product, and no other row. The striker counts at the start of a word in any case, so that the German
//   genitive „des Strikers“ counts as "the striker’s" does (and „Strikern“, "strikers"), not inside a word
//   ("polySTRIKER").
// The headings are the operator's wording, so the tests look for words, as whole words anywhere in a heading
// („Worauf solltest du beim Kauf achten?“, „Vor dem Kauf“; not „kaufst“), never for whole headings. The same order in
// the parents' article: kinder-sicherheit.test.ts.
import { describe, expect, it } from 'vitest';
import rechnerDaten from '../../src/data/rechner.json';
import type { Artikel, ArtikelEn } from '../../src/lib/blog';
import type { RechnerDaten } from '../../src/lib/rechner';
import { abschnitte, punkte } from './abschnitte';
import { sammlungAusDateien } from './sammlungen';

/** What the tests rely on in the buying guide: its German slug, words of two ## headings and of the adults' sentence. */
const KAUFBERATUNG = {
  original: 'feuerstahl-worauf-achten',
  de: {
    kurz: 'Kurz gesagt',
    kauf: 'Kauf',
    erwachsene: 'Erwachsene',
    regel: 'meine Regel',
    rechner: 'nach-dem-feuerkurs/#rechner-alter',
    striker: 'Striker',
    wasZaehlt: ['Striker', 'Stab', 'Griff'],
    produktart: 'Produktart',
  },
  en: {
    kurz: 'In short',
    kauf: 'buying',
    erwachsene: 'adults',
    regel: 'my rule',
    rechner: 'after-the-fire-lighting-course/#rechner-alter',
    striker: 'striker',
    wasZaehlt: ['striker', 'rod', 'handle'],
    produktart: 'Type of product',
  },
} as const;

/**
 * At least this many rows in the table (since 2 January 2027 six in each language, exactly so in kauf-aufbau.test.ts),
 * so that a heading moved without it fails.
 */
const MINDESTENS = 3;

/** The buying guide in a language: the German article by its slug, the English one by its `original`. */
const ARTIKEL: Record<'de' | 'en', () => (Artikel | ArtikelEn)[]> = {
  de: () => sammlungAusDateien('blog').filter((a) => a.id === KAUFBERATUNG.original),
  en: () => sammlungAusDateien('blog-en').filter((a) => a.data.original === KAUFBERATUNG.original),
};

/** True if `titel` has the word(s) `worte` as whole words, in any case: "Kurze Checkliste …", not "Checklisten". */
const hatWorte = (titel: string, worte: string) =>
  new RegExp(`(?<![\\p{L}\\d])${worte.split(/\s+/).join('\\s+')}(?![\\p{L}\\d])`, 'iu').test(titel);

/** A word that begins with `wort`, in any case: „des Strikers“, "the striker’s", "strikers"; not "polySTRIKER". */
const wortAnfang = (wort: string) => new RegExp(`(?<![\\p{L}\\d])${wort}`, 'iu');

interface Tabelle {
  kopf: string[];
  zeilen: string[][];
}

/** The cells of a table line: split at unescaped pipes, the outer ones dropped, trimmed. */
const zellen = (zeile: string) =>
  zeile
    .trim()
    .replace(/^\|/, '')
    .replace(/(?<!\\)\|$/, '')
    .split(/(?<!\\)\|/)
    .map((z) => z.trim());

/** The Markdown tables of a text: a header line, a delimiter line (| --- | :-: |) and the rows after them. */
function tabellen(text: string): Tabelle[] {
  const zeilen = text.split('\n');
  const ergebnis: Tabelle[] = [];
  for (let i = 0; i + 1 < zeilen.length; i++) {
    if (!/^\s*\|/.test(zeilen[i]) || !/^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/.test(zeilen[i + 1])) continue;
    const tabelle: Tabelle = { kopf: zellen(zeilen[i]), zeilen: [] };
    let j = i + 2;
    for (; j < zeilen.length && /^\s*\|/.test(zeilen[j]); j++) tabelle.zeilen.push(zellen(zeilen[j]));
    ergebnis.push(tabelle);
    i = j - 1;
  }
  return ergebnis;
}

/** The sentences of a text: split after . ! ? followed by whitespace ("7.5 cm" and "7,5 cm" stay whole). */
const saetze = (text: string) =>
  text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

/** Lengths in cm a text names, as written: "7,5 cm", "7.5 cm", "20 cm". */
const zentimeter = (text: string) => [...text.matchAll(/(?<![\d.,])(\d+(?:[.,]\d+)?)\s*cm\b/g)].map((m) => m[1]);

/** All headings of a Markdown body, of any level, without the hashes. */
const alleUeberschriften = (body: string) => [...body.matchAll(/^ {0,3}#{1,6}[ \t]+(.*)$/gm)].map((m) => m[1].trim());

/** The minimum rod length of the adults by the operator's rule, from src/data/rechner.json. */
const ALTER = (rechnerDaten as unknown as RechnerDaten).stablaenge_nach_alter;
const ERWACHSENE_AB = ALTER.regler.erwachsene.min;
const ERWACHSENE = ALTER.altersgruppen.find((g) => g.von <= ERWACHSENE_AB && ERWACHSENE_AB <= g.bis);

/** A length in mm as the article writes it in cm: "7,5" in German, "7.5" in English (no thousands, no trailing 0). */
const cmText = (mm: number, sprache: 'de' | 'en') => {
  const text = String(mm / 10);
  return sprache === 'de' ? text.replace('.', ',') : text;
};

describe('data: the adults’ group in src/data/rechner.json', () => {
  it('is an age group by the operator’s rule with a minimum length', () => {
    expect(ERWACHSENE, `group with age ${ERWACHSENE_AB}`).toBeDefined();
    expect(ERWACHSENE!.laenge_status).toBe('regel');
    expect(ERWACHSENE!.laenge_mm.min).toBeGreaterThan(0);
  });

  it('cmText writes mm as the articles write cm', () => {
    expect(cmText(75, 'de')).toBe('7,5');
    expect(cmText(75, 'en')).toBe('7.5');
    expect(cmText(200, 'de')).toBe('20');
    expect(cmText(95, 'en')).toBe('9.5');
  });
});

describe.each(['de', 'en'] as const)('buying guide (%s)', (sprache) => {
  const namen = KAUFBERATUNG[sprache];
  const treffer = ARTIKEL[sprache]();
  const body = treffer[0]?.body ?? '';
  const teile = abschnitte(body);
  const ueberschriften = `## headings: ${teile.map((a) => a.titel).join(' | ')}`;
  const kurz = teile.findIndex((a) => hatWorte(a.titel, namen.kurz));
  const kauf = teile[kurz + 1];
  const tabelle = tabellen(kauf?.text ?? '')[0];

  it('exists once', () => {
    expect(
      treffer.map((a) => a.filePath),
      `${sprache} article for ${KAUFBERATUNG.original}`,
    ).toHaveLength(1);
  });

  it(`has the section „${namen.kauf}“ with its table right after „${namen.kurz}“`, () => {
    expect(kurz, ueberschriften).toBeGreaterThanOrEqual(0);
    expect(hatWorte(kauf?.titel ?? '', namen.kauf), ueberschriften).toBe(true);
    expect(tabelle, `table in „${kauf?.titel}“`).toBeDefined();
    expect(tabelle!.kopf.length, `columns of the table in „${kauf!.titel}“`).toBeGreaterThanOrEqual(2);
    expect(tabelle!.zeilen.length, `rows of the table in „${kauf!.titel}“`).toBeGreaterThanOrEqual(MINDESTENS);
  });

  it('has that table once: no other section has a table with the same header', () => {
    expect(tabelle, `table in „${kauf?.titel}“`).toBeDefined();
    const kopf = tabelle!.kopf.join(' | ');
    const auch = teile.flatMap((a, i) =>
      tabellen(a.text).some((t) => t.kopf.join(' | ') === kopf) && i !== kurz + 1 ? [a.titel] : [],
    );
    const inKauf = tabellen(kauf!.text).filter((t) => t.kopf.join(' | ') === kopf);
    expect(auch, `other sections with the table „${kopf}“`).toEqual([]);
    expect(inKauf, `tables „${kopf}“ in „${kauf!.titel}“`).toHaveLength(1);
  });

  it('has no checklist any more: no heading with the word stem „Checklist“', () => {
    const alle = alleUeberschriften(body);
    // Control: the headings are read, those of the ## sections among them.
    expect(alle, 'headings of the article').toEqual(expect.arrayContaining(teile.map((a) => a.titel)));
    expect(alle.filter((t) => /checklist/i.test(t))).toEqual([]);
  });

  it(`names the adults’ minimum length from src/data/rechner.json in the table, as the operator’s rule, and links to the age calculator for children`, () => {
    expect(tabelle, `table in „${kauf?.titel}“`).toBeDefined();
    const zeilen = tabelle!.zeilen.filter((z) => z.some((zelle) => hatWorte(zelle, namen.erwachsene)));
    expect(
      zeilen.map((z) => z[0]),
      `rows naming „${namen.erwachsene}“`,
    ).toHaveLength(1);
    const zeile = zeilen[0].join(' | ');
    const satz = saetze(zeile).filter((s) => hatWorte(s, namen.erwachsene));
    expect(satz, `sentences naming „${namen.erwachsene}“ in: ${zeile}`).toHaveLength(1);
    expect(zentimeter(satz[0]), satz[0]).toEqual([cmText(ERWACHSENE!.laenge_mm.min!, sprache)]);
    expect(hatWorte(satz[0], namen.regel), satz[0]).toBe(true);
    const links = [...zeile.matchAll(/\]\(\s*<?([^)\s>]+)>?\s*\)/g)].map((m) => m[1]);
    expect(
      links.some((l) => l.endsWith(`/${namen.rechner}`)),
      `links of the row: ${links.join(', ')}`,
    ).toBe(true);
  });
});

describe.each(['de', 'en'] as const)('buying guide (%s): the striker first (operator 29 December 2026)', (sprache) => {
  const namen = KAUFBERATUNG[sprache];
  const artikel = ARTIKEL[sprache]()[0];
  const teile = abschnitte(artikel?.body ?? '');
  const kurz = teile.findIndex((a) => hatWorte(a.titel, namen.kurz));
  const tabelle = tabellen(teile[kurz + 1]?.text ?? '')[0];
  const striker = (text: string) => wortAnfang(namen.striker).test(text);

  it('names the striker first in the description, before the rod and the handle', () => {
    const beschreibung = artikel?.data.description ?? '';
    // At the start of a word, so that „des Stabs“ and "the rod’s" count.
    const stellen = namen.wasZaehlt.map((wort) => beschreibung.search(wortAnfang(wort)));
    expect(
      { alleGenannt: stellen.every((i) => i >= 0), strikerZuerst: stellen[0] < Math.min(...stellen.slice(1)) },
      `${namen.wasZaehlt.join(', ')} at ${stellen.join(', ')} in: ${beschreibung}`,
    ).toEqual({ alleGenannt: true, strikerZuerst: true });
  });

  it(`names the striker in the first two items of „${namen.kurz}“ and in no later one`, () => {
    const liste = punkte(teile[kurz]?.text ?? '');
    expect(liste.length, `items of „${namen.kurz}“`).toBeGreaterThanOrEqual(3);
    expect(
      liste.flatMap((punkt, i) => (striker(punkt) ? [i + 1] : [])),
      `items naming the striker: ${liste.join(' | ')}`,
    ).toEqual([1, 2]);
  });

  it('has the striker in the second row of the table, after the type of product, and in no other', () => {
    expect(tabelle, `table in „${teile[kurz + 1]?.titel}“`).toBeDefined();
    const erste = tabelle!.zeilen.map((z) => z[0]);
    expect(
      { produktart: erste[0], striker: erste.flatMap((zelle, i) => (striker(zelle) ? [i + 1] : [])) },
      `first cells of the rows: ${erste.join(' | ')}`,
    ).toEqual({ produktart: namen.produktart, striker: [2] });
  });
});

describe('words in a heading', () => {
  it.each([
    ['Worauf solltest du beim Kauf achten?', 'Kauf', true],
    ['Vor dem Kauf', 'Kauf', true],
    ['Ferro-Stab, Magnesiumblock oder Feuerstein: Was kaufst du da?', 'Kauf', false],
    ['Feuerstahl kaufen', 'Kauf', false],
    ['Kauf-Checkliste', 'Kauf', true],
    ['Kurz gesagt', 'Kurz gesagt', true],
    ['Kurz gesagt: das Wichtigste', 'Kurz gesagt', true],
    ['Kurz zusammengefasst', 'Kurz gesagt', false],
    ['What should you look for when buying?', 'buying', true],
    ['Before buying', 'buying', true],
    ['Buy a rod', 'buying', false],
    ['Buyings', 'buying', false],
    ['In short', 'In short', true],
    ['In shortened form', 'In short', false],
    ['Within short reach', 'In short', false],
    ['Für Erwachsene mindestens 7,5 cm Gesamtlänge (meine Regel).', 'meine Regel', true],
    ['Erwachsenen reicht ein kürzerer Stab.', 'Erwachsene', false],
    ['For adults, at least 7.5 cm overall length (my rule).', 'my rule', true],
  ] as const)('„%s“ has „%s“: %s', (titel, worte, erwartet) => {
    expect(hatWorte(titel, worte)).toBe(erwartet);
  });
});

describe('the striker at the start of a word', () => {
  it.each([
    ['Achte zuerst auf den Striker.', 'Striker', true],
    ['Größe und Anzahl der Funken hängen von den scharfen Kanten des Strikers ab.', 'Striker', true],
    ['Messungen an elf Strikern', 'Striker', true],
    ['nutzbarer Striker-Griff', 'Striker', true],
    ['Look at the striker first.', 'striker', true],
    ['The sparks depend mainly on the striker’s sharp edges.', 'striker', true],
    ['All eleven strikers', 'striker', true],
    ['Exotac polySTRIKER XL', 'Striker', false],
    ['Strike count', 'striker', false],
    ['Der Griff muss sicher sitzen.', 'Striker', false],
  ] as const)('„%s“ has a word beginning with „%s“: %s', (text, wort, erwartet) => {
    expect(wortAnfang(wort).test(text)).toBe(erwartet);
  });
});

describe('helpers', () => {
  it('tabellen: header and rows of each table, a table needs its delimiter line', () => {
    const text = [
      'Text.',
      '',
      '| A | B |',
      '| --- | :-: |',
      '| a1 | b1 [x](../y/#z) |',
      '| a2 | b2 \\| c |',
      '',
      '| kein | Kopf |',
      '| ohne | Trennzeile |',
      '',
      'C | D',
      '--- | ---',
      '',
    ].join('\n');
    expect(tabellen(text)).toEqual([
      {
        kopf: ['A', 'B'],
        zeilen: [
          ['a1', 'b1 [x](../y/#z)'],
          ['a2', 'b2 \\| c'],
        ],
      },
    ]);
  });

  it('zentimeter: lengths in cm as written, not mm or other words', () => {
    expect(zentimeter('mindestens 7,5 cm, sonst 20 cm oder 9.5cm')).toEqual(['7,5', '20', '9.5']);
    expect(zentimeter('75 mm, 10 cms, 3 Zentimeter')).toEqual([]);
  });

  it('saetze: splits after . ! ? and keeps decimal numbers whole', () => {
    expect(saetze('At least 7.5 cm (my rule). Longer for children, see [x](../y/).')).toEqual([
      'At least 7.5 cm (my rule).',
      'Longer for children, see [x](../y/).',
    ]);
  });
});
