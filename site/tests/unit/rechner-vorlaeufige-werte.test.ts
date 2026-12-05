// The box "Vorläufige Werte" / "Provisional values" of the age calculator (RechnerAlter.astro, RechnerAlterEn.astro),
// shown while every age group is an assumption. It says which supervision notes are assumptions as well: all of them
// if no group's note is a pointer (`aufsicht_status: "verweis"`, src/data/rechner.json), else the age span of the
// others ("für die Altersgruppen bis 15 Jahre" / "for ages up to 15", "… von 9 bis 12 Jahren" / "… 9 to 12" if it does
// not start at the youngest group), and none if every note is a pointer. "verweis" groups may only sit at the edges of
// the age scale: one inside the span of the others is an error. The clause functions are checked with fixed groups;
// the rendered calculator of both languages with the data file, through the clause element [data-klausel="aufsicht"],
// against the ages whose note is no pointer.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import RechnerAlter from '../../src/components/RechnerAlter.astro';
import { aufsichtAnnahmeBereich, aufsichtAnnahmeKlausel, type Altersgruppe } from '../../src/lib/rechner';
import { supervisionAssumptionClause } from '../../src/lib/rechner-en';
import { ALLE_ALTER, ALTERSGRUPPEN } from '../e2e/aufsicht';

/** A fixed age group: an assumption without aufsicht_status, unless `felder` says otherwise. */
const gruppe = (von: number, bis: number, felder: Partial<Altersgruppe> = {}): Altersgruppe => ({
  von,
  bis,
  laenge_mm: { min: 80, max: 100 },
  durchmesser_mm: { min: 10, max: 13 },
  aufsicht: 'Eine Annahme.',
  status: 'annahme',
  ...felder,
});

/** Four fixed groups from 5 to 80; those at the given indices have aufsicht_status "verweis". */
const vier = (...verweise: number[]): Altersgruppe[] =>
  [
    [5, 8],
    [9, 12],
    [13, 15],
    [16, 80],
  ].map(([von, bis], i) => gruppe(von, bis, verweise.includes(i) ? { aufsicht_status: 'verweis' } : {}));

const KLAUSEL = { de: aufsichtAnnahmeKlausel, en: supervisionAssumptionClause } as const;

/** Both clauses for the groups, given in order and reversed (the order of the data file must not matter). */
function klauseln(gruppen: Altersgruppe[]) {
  const de = KLAUSEL.de(gruppen);
  const en = KLAUSEL.en(gruppen);
  expect([KLAUSEL.de(gruppen.toReversed()), KLAUSEL.en(gruppen.toReversed())], 'reversed order').toEqual([de, en]);
  return { de, en };
}

describe('clause on the supervision notes in the box "Vorläufige Werte", fixed groups', () => {
  it('without a "verweis" group is the clause of before: all supervision notes are assumptions', () => {
    expect(klauseln(vier())).toEqual({
      de: ', auch die Hinweise zur Aufsicht',
      en: ', including the supervision notes',
    });
    expect(klauseln([gruppe(5, 80)])).toEqual({
      de: ', auch die Hinweise zur Aufsicht',
      en: ', including the supervision notes',
    });
  });

  it('with "verweis" on the oldest groups names the ages up to the oldest group without it', () => {
    expect(klauseln(vier(3))).toEqual({
      de: ', auch die Hinweise zur Aufsicht für die Altersgruppen bis 15 Jahre',
      en: ', including the supervision notes for ages up to 15',
    });
    expect(klauseln(vier(2, 3))).toEqual({
      de: ', auch die Hinweise zur Aufsicht für die Altersgruppen bis 12 Jahre',
      en: ', including the supervision notes for ages up to 12',
    });
  });

  it('names the span from its first age if it does not start at the youngest group', () => {
    expect(klauseln(vier(0))).toEqual({
      de: ', auch die Hinweise zur Aufsicht für die Altersgruppen von 9 bis 80 Jahren',
      en: ', including the supervision notes for ages 9 to 80',
    });
    expect(klauseln(vier(0, 1))).toEqual({
      de: ', auch die Hinweise zur Aufsicht für die Altersgruppen von 13 bis 80 Jahren',
      en: ', including the supervision notes for ages 13 to 80',
    });
    expect(klauseln(vier(0, 3))).toEqual({
      de: ', auch die Hinweise zur Aufsicht für die Altersgruppen von 9 bis 15 Jahren',
      en: ', including the supervision notes for ages 9 to 15',
    });
  });

  it('is empty if every group has "verweis"', () => {
    expect(klauseln(vier(0, 1, 2, 3))).toEqual({ de: '', en: '' });
    expect(klauseln([gruppe(5, 80, { aufsicht_status: 'verweis' })])).toEqual({ de: '', en: '' });
  });

  it('counts only groups that are an assumption without "verweis" for the range', () => {
    const gruppen = [gruppe(5, 8), gruppe(9, 15, { status: 'quelle' }), gruppe(16, 80, { aufsicht_status: 'verweis' })];
    expect(aufsichtAnnahmeBereich(gruppen)).toEqual({ von: 5, bis: 8 });
    expect(aufsichtAnnahmeBereich(vier())).toEqual({ von: 5, bis: 80 });
    expect(aufsichtAnnahmeBereich(vier(0, 1, 2, 3))).toBeNull();
  });

  it('throws if a "verweis" group lies inside the span of the others (allowed only at the edges)', () => {
    // [1]: between the assumptions 5 to 8 and 13 to 80; [0, 2]: the youngest is allowed, 13 to 15 lies inside 9 to 80.
    for (const verweise of [[1], [2], [1, 2], [0, 2], [1, 3]]) {
      for (const [reihenfolge, gruppen] of [
        ['in order', vier(...verweise)],
        ['reversed', vier(...verweise).toReversed()],
      ] as const) {
        const fall = `verweis at ${verweise.join(' and ')}, ${reihenfolge}`;
        expect(() => aufsichtAnnahmeBereich(gruppen), `${fall}: range`).toThrow(/verweis/);
        expect(() => KLAUSEL.de(gruppen), `${fall}: German clause`).toThrow(/verweis/);
        expect(() => KLAUSEL.en(gruppen), `${fall}: English clause`).toThrow(/verweis/);
      }
    }
  });
});

/** The clause in each language, with the span it names (`bis` alone: from the youngest group). */
const MUSTER = {
  de: /^, auch die Hinweise zur Aufsicht(?: für die Altersgruppen (?:bis (?<bis>\d+) Jahre|von (?<von>\d+) bis (?<bis2>\d+) Jahren))?$/,
  en: /^, including the supervision notes(?: for ages (?:up to (?<bis>\d+)|(?<von>\d+) to (?<bis2>\d+)))?$/,
} as const;

const ENTITAETEN: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };

/**
 * The clause elements [data-klausel="aufsicht"] of the rendered calculator: their text (white space collapsed, not
 * trimmed), whether they sit in a note box (role="note") and whether white space precedes them.
 */
function klauselElemente(html: string) {
  const boxen = [...html.matchAll(/<p\b[^>]*\brole="note"[^>]*>[\s\S]*?<\/p>/g)].map((m) => [
    m.index,
    m.index + m[0].length,
  ]);
  return [...html.matchAll(/<span\b[^>]*\bdata-klausel="aufsicht"[^>]*>([\s\S]*?)<\/span>/g)].map((m) => ({
    text: m[1]
      .replace(/<[^>]*>/g, '')
      .replace(/&(?:amp|lt|gt|quot|#39);/g, (e) => ENTITAETEN[e])
      .replace(/\s+/g, ' '),
    inBox: boxen.some(([anfang, ende]) => m.index > anfang && m.index < ende),
    leerzeichenDavor: /\s$/.test(html.slice(0, m.index)),
  }));
}

const gruppeFuer = (alter: number) => ALTERSGRUPPEN.find((g) => alter >= g.von && alter <= g.bis);

/** The ages of the slider that have a group: those are the ages with a supervision note. */
const MIT_GRUPPE = ALLE_ALTER.filter((alter) => gruppeFuer(alter));

/** The ages (with a group) whose supervision note the clause calls an assumption. */
function genannteAlter(klausel: string, muster: RegExp): number[] {
  if (klausel === '') return [];
  const treffer = klausel.match(muster);
  expect(treffer, `clause "${klausel}"`).not.toBeNull();
  const { bis, von, bis2 } = treffer!.groups!;
  const [ab, bisEinschliesslich] = bis
    ? [-Infinity, Number(bis)]
    : von
      ? [Number(von), Number(bis2)]
      : [-Infinity, Infinity];
  return MIT_GRUPPE.filter((alter) => alter >= ab && alter <= bisEinschliesslich);
}

describe('box "Vorläufige Werte" of the rendered age calculator, data of src/data/rechner.json', () => {
  it('calls exactly the supervision notes of the groups without "verweis" assumptions, in German and English', async () => {
    const container = await AstroContainer.create();
    const html = {
      de: await container.renderToString(RechnerAlter),
      en: await container.renderToString(RechnerAlter, { props: { sprache: 'en' } }),
    };
    const alleAnnahmen = ALTERSGRUPPEN.every((g) => g.status === 'annahme');
    const ohneVerweis = MIT_GRUPPE.filter((alter) => gruppeFuer(alter)!.aufsicht_status !== 'verweis');
    for (const sprache of ['de', 'en'] as const) {
      const elemente = klauselElemente(html[sprache]);
      // The box with the clause is shown only while every group is an assumption (anteilAnnahmen "alle").
      expect(elemente, `${sprache}: clause elements`).toHaveLength(alleAnnahmen ? 1 : 0);
      if (!alleAnnahmen) continue;
      const [{ text, inBox, leerzeichenDavor }] = elemente;
      expect(inBox, `${sprache}: clause inside the note box`).toBe(true);
      // The clause starts with a comma (or is empty): white space before it would show as "(Platzhalter) , auch …".
      expect(leerzeichenDavor, `${sprache}: white space before the clause`).toBe(false);
      expect(genannteAlter(text, MUSTER[sprache]), `${sprache}: "${text}"`).toEqual(ohneVerweis);
    }
  });
});
