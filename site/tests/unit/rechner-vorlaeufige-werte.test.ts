// The box "Vorläufige Werte" / "Provisional values" of the age calculator (RechnerAlter.astro, RechnerAlterEn.astro),
// shown while every age group is an assumption. It says which supervision notes are assumptions as well: all of them
// if no group's note is a pointer (`aufsicht_status: "verweis"`, src/data/rechner.json), else the age range of the
// others ("bis 15 Jahre" / "up to age 15", "von 9 bis 12 Jahre" / "from age 9 to 12" if it does not start at the
// youngest group), and none if every note is a pointer. The clause functions are checked with fixed groups; the
// rendered calculator of both languages with the data file, against the ages whose note is no pointer.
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
      de: ', auch die Hinweise zur Aufsicht bis 15 Jahre',
      en: ', including the supervision notes up to age 15',
    });
    expect(klauseln(vier(2, 3))).toEqual({
      de: ', auch die Hinweise zur Aufsicht bis 12 Jahre',
      en: ', including the supervision notes up to age 12',
    });
  });

  it('names the range from its first age if it does not start at the youngest group', () => {
    expect(klauseln(vier(0))).toEqual({
      de: ', auch die Hinweise zur Aufsicht von 9 bis 80 Jahre',
      en: ', including the supervision notes from age 9 to 80',
    });
    expect(klauseln(vier(0, 3))).toEqual({
      de: ', auch die Hinweise zur Aufsicht von 9 bis 15 Jahre',
      en: ', including the supervision notes from age 9 to 15',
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
});

/** The parts of the box around the clause, and the clause with the range it names (`bis` alone: from the youngest). */
const BOX = {
  de: {
    anfang: 'Vorläufige Werte: Alle Werte dieses Rechners sind derzeit meine Annahmen (Platzhalter)',
    ende: '. Sie sind weder durch Quellen belegt',
    klausel: /^, auch die Hinweise zur Aufsicht(?: (?:bis (?<bis>\d+)|von (?<von>\d+) bis (?<bis2>\d+)) Jahre)?$/,
  },
  en: {
    anfang: 'Provisional values: All values in this calculator are currently my assumptions (placeholders)',
    ende: '. They are neither supported by sources',
    klausel: /^, including the supervision notes(?: (?:up to age (?<bis>\d+)|from age (?<von>\d+) to (?<bis2>\d+)))?$/,
  },
} as const;

/** Text of the note boxes (role="note") of the rendered calculator, tags removed and white space collapsed. */
const hinweisboxen = (html: string) =>
  [...html.matchAll(/<p\b[^>]*\brole="note"[^>]*>([\s\S]*?)<\/p>/g)].map((m) =>
    m[1]
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim(),
  );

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
      const { anfang, ende, klausel: muster } = BOX[sprache];
      const box = hinweisboxen(html[sprache]).filter((t) => t.startsWith(anfang));
      // The box is shown only while every group is an assumption (anteilAnnahmen "alle").
      expect(box, `${sprache}: box`).toHaveLength(alleAnnahmen ? 1 : 0);
      if (!alleAnnahmen) continue;
      const rest = box[0].slice(anfang.length);
      expect(rest, `${sprache}: text after the clause`).toContain(ende);
      const klausel = rest.slice(0, rest.indexOf(ende));
      expect(genannteAlter(klausel, muster), `${sprache}: "${klausel}"`).toEqual(ohneVerweis);
    }
  });
});
