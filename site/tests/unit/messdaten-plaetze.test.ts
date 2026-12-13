// The numbers of a product page that are computed from the product files at build time (src/lib/messdaten.ts, commit
// eaa30a6), and the list of measured sets rated for children (part B, operator's rating of 13 December 2026):
// - plaetzeJeMesswert(): one line per measurement the set has a value for, in the order usable rod length, overall rod
//   length, free cord length, rod diameter, usable striker handle (units cm, cm, cm, mm, cm); the larger value takes the
//   better place for all five, the diameter included; standard competition ranking (5, 4, 4, 3 -> 1, 2, 2, 4); `von` is
//   the number of sets with a value for that measurement; a measurement the set has no value for gives no line; equal
//   means equal to 0.01 (no floating point residue splits a tie, 0.01 apart is no tie); zero is a value, a negative
//   free cord length one too; `gleichauf` names the other sets with the same value in the order of the rows; the order
//   of the rows does not change any place; an unknown id throws;
// - mittlerePlatz(): the mean of the five places (`werte` always 5); a value the set does not have counts as the last
//   place, the number of sets in the comparison (operator decision of 13 December 2026), not as the place after the
//   sets with a value and not skipped; every set has a mean, a set without any value too (last place five times), and
//   counts for the others (`von` the number of sets); the place of the mean among all sets: lower is better, equal means
//   share the place (competition ranking), also between sets with and without missing values; the return type has no
//   undefined; an unknown id throws;
// - both against the real product files: the Beast 8 set has places 1 of 13, 2 of 13, 2 of 12, 6 of 13 and 8 of 13 with
//   the values and ties the product page shows, and mean 3.8, rank 2 of 13; the Silent Bushcraft set mean 3.6, rank 1
//   of 13; every place of every set agrees with a brute force recount written here;
// - kinderEignungGemessenerSets(): the measured sets (category set, with measurements) in four groups by their rating
//   for children, "ja", "eingeschraenkt", "nein", "ungeprueft", always all four keys (an empty group an empty list),
//   every measured set in exactly one group, no rod, striker or set without measurements in any; each group by name in
//   the language (English: name_en where there is one), or by the name a page shows instead (`namen`, the name of a
//   product page) where it gives one, and sorted by the name it gives; checked for every combination of empty and
//   filled groups (16), in German and English, with names given, and against the real files (the groups as the files
//   rate the sets).
// The page that shows them: tests/e2e/produktseite.spec.ts; the pages for parents that name the rated sets:
// nach-dem-feuerkurs.test.ts.
import { describe, expect, expectTypeOf, it } from 'vitest';
import {
  kinderEignungGemessenerSets,
  messdaten,
  mittlerePlatz,
  plaetzeJeMesswert,
  type MittelPlatz,
  type SetZeile,
} from '../../src/lib/messdaten';
import { produkteAusDateien, type Produkt } from './produktquellen';

type Werte = Partial<Record<'nutzbar' | 'gesamt' | 'schnur' | 'durchmesser' | 'griff', number>>;

/** A set row with the five ranked values where given (written into the fields messdaten() reads), nothing else. */
function set(id: string, w: Werte): SetZeile {
  const nurDefiniert = (o: Record<string, number | undefined>) =>
    Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
  return {
    id,
    name: `Name ${id}`,
    m: nurDefiniert({ freie_laenge_cm: w.schnur }),
    stab: {
      id: `stab-${id}`,
      name: `Stab ${id}`,
      m: nurDefiniert({
        nutzbare_stablaenge_cm: w.nutzbar,
        gesamtlaenge_cm: w.gesamt,
        durchmesser_mm: w.durchmesser,
      }),
    },
    striker: { id: `striker-${id}`, name: `Striker ${id}`, m: nurDefiniert({ nutzbarer_griff_cm: w.griff }) },
  } as unknown as SetZeile;
}

/** Place and count per measurement of one set: { nutzbar: '1/4', ... }. */
const kurz = (sets: SetZeile[], id: string) =>
  Object.fromEntries(plaetzeJeMesswert(sets, id).map((z) => [z.messwert, `${z.platz}/${z.von}`]));

describe('plaetzeJeMesswert()', () => {
  it('one line per measurement in a fixed order with its value and unit', () => {
    const sets = [set('a', { nutzbar: 11.7, gesamt: 20.3, schnur: 34, durchmesser: 12.7, griff: 3.5 })];
    expect(plaetzeJeMesswert(sets, 'a')).toEqual([
      { messwert: 'nutzbar', wert: 11.7, einheit: 'cm', platz: 1, von: 1, gleichauf: [] },
      { messwert: 'gesamt', wert: 20.3, einheit: 'cm', platz: 1, von: 1, gleichauf: [] },
      { messwert: 'schnur', wert: 34, einheit: 'cm', platz: 1, von: 1, gleichauf: [] },
      { messwert: 'durchmesser', wert: 12.7, einheit: 'mm', platz: 1, von: 1, gleichauf: [] },
      { messwert: 'griff', wert: 3.5, einheit: 'cm', platz: 1, von: 1, gleichauf: [] },
    ]);
  });

  it('competition ranking, larger is better for all five (the diameter too): 5, 4, 4, 3 give 1, 2, 2, 4', () => {
    const alle = (x: number): Werte => ({ nutzbar: x, gesamt: x, schnur: x, durchmesser: x, griff: x });
    const sets = [set('drei', alle(3)), set('vier-a', alle(4)), set('fuenf', alle(5)), set('vier-b', alle(4))];
    const ueberall = (p: string) => ({ nutzbar: p, gesamt: p, schnur: p, durchmesser: p, griff: p });
    expect(kurz(sets, 'fuenf')).toEqual(ueberall('1/4'));
    expect(kurz(sets, 'vier-a')).toEqual(ueberall('2/4'));
    expect(kurz(sets, 'vier-b')).toEqual(ueberall('2/4'));
    expect(kurz(sets, 'drei')).toEqual(ueberall('4/4'));
  });

  it('each measurement ranks on its own: a set can lead in one and trail in another', () => {
    const sets = [
      set('a', { nutzbar: 12, gesamt: 15, schnur: 30, durchmesser: 8, griff: 4 }),
      set('b', { nutzbar: 10, gesamt: 20, schnur: 40, durchmesser: 12, griff: 3 }),
      set('c', { nutzbar: 11, gesamt: 18, schnur: 20, durchmesser: 10, griff: 5 }),
    ];
    expect(kurz(sets, 'a')).toEqual({ nutzbar: '1/3', gesamt: '3/3', schnur: '2/3', durchmesser: '3/3', griff: '2/3' });
    expect(kurz(sets, 'b')).toEqual({ nutzbar: '3/3', gesamt: '1/3', schnur: '1/3', durchmesser: '1/3', griff: '3/3' });
    expect(kurz(sets, 'c')).toEqual({ nutzbar: '2/3', gesamt: '2/3', schnur: '3/3', durchmesser: '2/3', griff: '1/3' });
  });

  it('`von` counts only the sets with a value; a missing value gives no line, and a set without any value no lines', () => {
    const sets = [
      set('ohne-schnur', { nutzbar: 10, gesamt: 15, durchmesser: 10, griff: 3 }),
      set('voll', { nutzbar: 12, gesamt: 16, schnur: 30, durchmesser: 9, griff: 4 }),
      set('nur-schnur', { schnur: 35 }),
      set('leer', {}),
    ];
    expect(kurz(sets, 'ohne-schnur')).toEqual({ nutzbar: '2/2', gesamt: '2/2', durchmesser: '1/2', griff: '2/2' });
    expect(plaetzeJeMesswert(sets, 'ohne-schnur').map((z) => z.messwert)).toEqual([
      'nutzbar',
      'gesamt',
      'durchmesser',
      'griff',
    ]);
    expect(kurz(sets, 'voll')).toEqual({
      nutzbar: '1/2',
      gesamt: '1/2',
      schnur: '2/2',
      durchmesser: '2/2',
      griff: '1/2',
    });
    expect(kurz(sets, 'nur-schnur')).toEqual({ schnur: '1/2' });
    expect(plaetzeJeMesswert(sets, 'leer')).toEqual([]);
  });

  it('zero is a value and ranks last; a negative free cord length ranks below zero', () => {
    const sets = [set('null', { schnur: 0 }), set('minus', { schnur: -2.5 }), set('plus', { schnur: 4 })];
    expect(plaetzeJeMesswert(sets, 'null')).toEqual([
      { messwert: 'schnur', wert: 0, einheit: 'cm', platz: 2, von: 3, gleichauf: [] },
    ]);
    expect(kurz(sets, 'minus')).toEqual({ schnur: '3/3' });
    expect(kurz(sets, 'plus')).toEqual({ schnur: '1/3' });
  });

  it('ties: equal to 0.01, floating point residue included; 0.01 apart is no tie; the others named in the order of the rows', () => {
    const rest = 1.1 + 2.2; // 3.3000000000000003
    expect(rest).not.toBe(3.3);
    const sets = [
      set('z', { gesamt: rest }),
      set('a', { gesamt: 3.3 }),
      set('m', { gesamt: 3.3 }),
      set('knapp', { gesamt: 3.31 }),
      set('klein', { gesamt: 2 }),
    ];
    expect(plaetzeJeMesswert(sets, 'a')).toEqual([
      { messwert: 'gesamt', wert: 3.3, einheit: 'cm', platz: 2, von: 5, gleichauf: ['Name z', 'Name m'] },
    ]);
    expect(plaetzeJeMesswert(sets, 'z')[0]).toMatchObject({ platz: 2, gleichauf: ['Name a', 'Name m'] });
    expect(plaetzeJeMesswert(sets, 'knapp')[0]).toMatchObject({ platz: 1, gleichauf: [] });
    expect(plaetzeJeMesswert(sets, 'klein')[0]).toMatchObject({ platz: 5, gleichauf: [] });
  });

  it('the order of the rows changes no place', () => {
    const sets = [
      set('a', { nutzbar: 12, gesamt: 15, schnur: 30, durchmesser: 8, griff: 4 }),
      set('b', { nutzbar: 10, gesamt: 20, durchmesser: 12, griff: 4 }),
      set('c', { nutzbar: 12, gesamt: 18, schnur: 20, durchmesser: 10, griff: 5 }),
      set('d', { nutzbar: 9, gesamt: 15, schnur: 31, durchmesser: 12, griff: 2 }),
    ];
    const umgekehrt = [...sets].reverse();
    for (const id of ['a', 'b', 'c', 'd']) expect(kurz(umgekehrt, id), id).toEqual(kurz(sets, id));
  });

  it('an id that is not one of the sets throws', () => {
    expect(() => plaetzeJeMesswert([set('a', { nutzbar: 1 })], 'b')).toThrow(/Set b is not one of the measured sets/);
    expect(() => plaetzeJeMesswert([], 'a')).toThrow(/Set a/);
  });
});

describe('mittlerePlatz()', () => {
  it('the mean over the five places, unrounded: 1, 2, 2, 6, 8 give 3.8', () => {
    // places by construction: the set "x" is 1st, 2nd, 2nd, 6th and 8th of nine sets
    const andere = (i: number): Werte => ({
      nutzbar: 1,
      gesamt: i === 0 ? 30 : 1,
      schnur: i === 0 ? 50 : 1,
      durchmesser: i < 5 ? 20 : 1,
      griff: i < 7 ? 9 : 1,
    });
    const sets = [
      set('x', { nutzbar: 12, gesamt: 20, schnur: 34, durchmesser: 12, griff: 3.5 }),
      ...Array.from({ length: 8 }, (_, i) => set(`o${i}`, andere(i))),
    ];
    expect(kurz(sets, 'x')).toEqual({ nutzbar: '1/9', gesamt: '2/9', schnur: '2/9', durchmesser: '6/9', griff: '8/9' });
    expect(mittlerePlatz(sets, 'x')).toEqual({ mittel: 3.8, werte: 5, platz: expect.any(Number), von: 9 });
  });

  it('a missing value counts as the last place, the number of sets, and is part of the mean of five', () => {
    // four sets; the cord length only for a and c (its place "of 2"), the handle for none
    const sets = [
      set('a', { nutzbar: 9, gesamt: 9, schnur: 9, durchmesser: 9 }),
      set('b', { nutzbar: 8, gesamt: 8, durchmesser: 8 }),
      set('c', { nutzbar: 7, gesamt: 7, schnur: 1, durchmesser: 7 }),
      set('d', { nutzbar: 6, gesamt: 6, schnur: undefined, durchmesser: 6 }),
    ];
    expect(kurz(sets, 'b')).toEqual({ nutzbar: '2/4', gesamt: '2/4', durchmesser: '2/4' });
    expect(kurz(sets, 'c')).toEqual({ nutzbar: '3/4', gesamt: '3/4', schnur: '2/2', durchmesser: '3/4' });
    // a: 1, 1, 1, 1 and the handle 4; b: 2, 2, cord 4 (not 3, the place after the two with a value), 2, handle 4
    expect(mittlerePlatz(sets, 'a')).toEqual({ mittel: 8 / 5, werte: 5, platz: 1, von: 4 });
    expect(mittlerePlatz(sets, 'b')).toEqual({ mittel: 14 / 5, werte: 5, platz: 2, von: 4 });
    expect(mittlerePlatz(sets, 'c')).toEqual({ mittel: 15 / 5, werte: 5, platz: 3, von: 4 });
    expect(mittlerePlatz(sets, 'd')).toEqual({ mittel: 20 / 5, werte: 5, platz: 4, von: 4 });
    // skipping the missing values would give b 2.0 (6/3), the place after the sets with a value 2.0 too (2, 2, 3, 2, 1)
  });

  it('ranks the means, lower is better; equal means share the place (competition ranking), also with missing values', () => {
    // the last place is 4: a misses three values, d one; both 14/5
    const sets = [
      set('a', { nutzbar: 9, gesamt: 9 }),
      set('b', { nutzbar: 7, gesamt: 5 }),
      set('c', { nutzbar: 8, gesamt: 6, schnur: 3, durchmesser: 1 }),
      set('d', { nutzbar: 6, gesamt: 7, schnur: 2, durchmesser: 0 }),
    ];
    // places: a 1, 1, 4, 4, 4 | b 3, 4, 4, 4, 4 | c 2, 3, 1, 1, 4 | d 4, 2, 2, 2, 4
    expect(kurz(sets, 'b')).toEqual({ nutzbar: '3/4', gesamt: '4/4' });
    expect(kurz(sets, 'c')).toEqual({ nutzbar: '2/4', gesamt: '3/4', schnur: '1/2', durchmesser: '1/2' });
    expect(mittlerePlatz(sets, 'c')).toEqual({ mittel: 11 / 5, werte: 5, platz: 1, von: 4 });
    expect(mittlerePlatz(sets, 'a')).toEqual({ mittel: 14 / 5, werte: 5, platz: 2, von: 4 });
    expect(mittlerePlatz(sets, 'd')).toEqual({ mittel: 14 / 5, werte: 5, platz: 2, von: 4 });
    expect(mittlerePlatz(sets, 'b')).toEqual({ mittel: 19 / 5, werte: 5, platz: 4, von: 4 });
    // a tie of a set with two missing values and one without the handle only: 17/5 each, the place after them skipped
    const gleich = [
      set('zwei', { nutzbar: 8, gesamt: 7 }),
      set('vier', { nutzbar: 7, gesamt: 8, schnur: 8, durchmesser: 7 }),
      set('eins', { nutzbar: 9, gesamt: 9, schnur: 9, durchmesser: 9 }),
      set('schluss', { nutzbar: 0, gesamt: 0, schnur: 0, durchmesser: 8 }),
    ];
    // places: zwei 2, 3, 4, 4, 4 | vier 3, 2, 2, 3, 4 | eins 1, 1, 1, 1, 4 | schluss 4, 4, 3, 2, 4
    expect(kurz(gleich, 'vier')).toEqual({ nutzbar: '3/4', gesamt: '2/4', schnur: '2/3', durchmesser: '3/3' });
    expect(mittlerePlatz(gleich, 'eins')).toEqual({ mittel: 8 / 5, werte: 5, platz: 1, von: 4 });
    expect(mittlerePlatz(gleich, 'vier')).toEqual({ mittel: 14 / 5, werte: 5, platz: 2, von: 4 });
    expect(mittlerePlatz(gleich, 'zwei')).toEqual({ mittel: 17 / 5, werte: 5, platz: 3, von: 4 });
    expect(mittlerePlatz(gleich, 'schluss')).toEqual({ mittel: 17 / 5, werte: 5, platz: 3, von: 4 });
  });

  it('a set without any value has the last place five times and its mean, and counts for the others; an unknown id throws', () => {
    const sets = [set('a', { nutzbar: 3 }), set('leer', {}), set('b', { nutzbar: 2 })];
    // the last place is 3: a 1 + 4 × 3, b 2 + 4 × 3, leer 5 × 3
    expect(mittlerePlatz(sets, 'a')).toEqual({ mittel: 13 / 5, werte: 5, platz: 1, von: 3 });
    expect(mittlerePlatz(sets, 'b')).toEqual({ mittel: 14 / 5, werte: 5, platz: 2, von: 3 });
    expect(mittlerePlatz(sets, 'leer')).toEqual({ mittel: 3, werte: 5, platz: 3, von: 3 });
    // one set alone: last place 1 everywhere
    expect(mittlerePlatz([set('allein', {})], 'allein')).toEqual({ mittel: 1, werte: 5, platz: 1, von: 1 });
    expect(() => mittlerePlatz(sets, 'c')).toThrow(/Set c is not one of the measured sets/);
    // every set has a mean: the type says so too
    expectTypeOf(mittlerePlatz).returns.toEqualTypeOf<MittelPlatz>();
  });
});

// --- the real product files ------------------------------------------------------------------------------------------

describe('places and mean with the real product files', () => {
  const BEAST = 'set-forest-fundamentals-beast-8-zoll';

  it('the Silent Bushcraft set: mean 3.6, rank 1 of 13, one missing value counted as the last place', () => {
    const { sets } = messdaten(produkteAusDateien(), 'de');
    const silent = 'set-silent-bushcraft-xxxl-sharpal-129n';
    // no free cord length (no cord): that value is the last place, 13
    expect(plaetzeJeMesswert(sets, silent).map((z) => z.messwert)).toEqual([
      'nutzbar',
      'gesamt',
      'durchmesser',
      'griff',
    ]);
    expect(mittlerePlatz(sets, silent)).toEqual({ mittel: 3.6, werte: 5, platz: 1, von: 13 });
  });

  it('the Beast 8 set: the values, places and ties its product page shows; mean 3.8, rank 2 of 13', () => {
    const { sets } = messdaten(produkteAusDateien(), 'de');
    expect(sets).toHaveLength(13);
    const zeilen = plaetzeJeMesswert(sets, BEAST);
    expect(zeilen.map((z) => [z.messwert, z.wert, z.einheit, `${z.platz} von ${z.von}`])).toEqual([
      ['nutzbar', 11.7, 'cm', '1 von 13'],
      ['gesamt', 20.3, 'cm', '2 von 13'],
      ['schnur', 34, 'cm', '2 von 12'],
      ['durchmesser', 12.7, 'mm', '6 von 13'],
      ['griff', 3.5, 'cm', '8 von 13'],
    ]);
    expect(zeilen.map((z) => z.gleichauf)).toEqual([
      ['Silent Bushcraft XXXL + Sharpal 129N'],
      ['Ödland XXL 20 cm'],
      [],
      [],
      expect.any(Array),
    ]);
    expect(zeilen[4].gleichauf).toHaveLength(4);
    const mittel = mittlerePlatz(sets, BEAST);
    expect(mittel).toEqual({ mittel: 3.8, werte: 5, platz: 2, von: 13 });
    expect(
      new Intl.NumberFormat('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(mittel.mittel),
    ).toBe('3,8');
  });

  it('every place of every set agrees with a brute force recount, in both languages', () => {
    for (const sprache of ['de', 'en'] as const) {
      const { sets } = messdaten(produkteAusDateien(), sprache);
      const werte: Record<string, (s: SetZeile) => number | undefined> = {
        nutzbar: (s) => s.stab.m.nutzbare_stablaenge_cm,
        gesamt: (s) => s.stab.m.gesamtlaenge_cm,
        schnur: (s) => s.m.freie_laenge_cm,
        durchmesser: (s) => s.stab.m.durchmesser_mm,
        griff: (s) => s.striker.m.nutzbarer_griff_cm,
      };
      const mittelwerte = new Map<string, number>();
      for (const s of sets) {
        const erwartet = Object.entries(werte).flatMap(([messwert, wert]) => {
          const w = wert(s);
          if (w === undefined) return [];
          const mit = sets.map(wert).filter((x): x is number => x !== undefined);
          const besser = mit.filter((x) => x.toFixed(2) !== w.toFixed(2) && x > w).length;
          const gleich = sets.filter((o) => o.id !== s.id && wert(o)?.toFixed(2) === w.toFixed(2)).map((o) => o.name);
          return [{ messwert, platz: besser + 1, von: mit.length, gleichauf: gleich }];
        });
        expect(
          plaetzeJeMesswert(sets, s.id).map(({ messwert, platz, von, gleichauf }) => ({
            messwert,
            platz,
            von,
            gleichauf,
          })),
          `${sprache} ${s.id}`,
        ).toEqual(erwartet);
        // a missing value as the last place, the number of sets
        const summe = Object.keys(werte).reduce(
          (a, messwert) => a + (erwartet.find((z) => z.messwert === messwert)?.platz ?? sets.length),
          0,
        );
        mittelwerte.set(s.id, summe / 5);
      }
      expect(
        sets.filter((s) => plaetzeJeMesswert(sets, s.id).length < 5).length,
        `${sprache}: sets with a missing value (control)`,
      ).toBeGreaterThan(0);
      for (const s of sets) {
        const eigener = mittelwerte.get(s.id)!;
        const besser = [...mittelwerte.values()].filter((m) => m < eigener - 1e-9).length;
        expect(mittlerePlatz(sets, s.id), `${sprache} ${s.id}: mean`).toEqual({
          mittel: expect.closeTo(eigener, 9),
          werte: 5,
          platz: besser + 1,
          von: sets.length,
        });
      }
    }
  });
});

// --- Synthetic products ----------------------------------------------------------------------------------------------

/** A synthetic product of a category with or without measurements, its rating for children and its names. */
function produkt(
  id: string,
  {
    kategorie = 'set',
    messungen = true,
    kinder = 'ungeprueft',
    name = id,
    name_en,
  }: { kategorie?: string; messungen?: boolean; kinder?: string; name?: string; name_en?: string },
): Produkt {
  return {
    id,
    collection: 'produkte',
    data: {
      name,
      ...(name_en ? { name_en } : {}),
      kategorie,
      herstellerangaben: {},
      linkshaender: 'ungeprueft',
      kinderfreundlich: kinder,
      ...(messungen ? { messungen: { tester: 'Funken & Stahl' } } : {}),
    },
  } as unknown as Produkt;
}

// --- kinderEignungGemessenerSets() -----------------------------------------------------------------------------------

const BEWERTUNGEN = ['ja', 'eingeschraenkt', 'nein', 'ungeprueft'] as const;
type Bewertung = (typeof BEWERTUNGEN)[number];

/** Every subset of the four ratings: 16 combinations of empty and filled groups. */
const KOMBINATIONEN: Bewertung[][] = Array.from({ length: 2 ** BEWERTUNGEN.length }, (_, maske) =>
  BEWERTUNGEN.filter((_, i) => maske & (1 << i)),
);

/** Names per rating that sort differently in German and English (name_en), so the sort follows the language. */
const NAMEN: Record<Bewertung, { name: string; name_en?: string }[]> = {
  ja: [{ name: 'Zeder', name_en: 'Alder' }, { name: 'Birke' }],
  eingeschraenkt: [
    { name: 'Ödland', name_en: 'Wasteland' },
    { name: 'Pappel', name_en: 'Poplar' },
  ],
  nein: [
    { name: 'Ulme', name_en: 'Elm' },
    { name: 'Eiche', name_en: 'Oak' },
  ],
  ungeprueft: [
    { name: 'Linde', name_en: 'Lime' },
    { name: 'Ahorn', name_en: 'Maple' },
  ],
};

/** Products that are in no group whatever their rating: a rod, a striker, a set without measurements. */
const NIE_IN_EINER_GRUPPE = BEWERTUNGEN.flatMap((kinder) => [
  produkt(`stab-${kinder}`, { kategorie: 'feuerstahl', kinder, name: `Stab ${kinder}` }),
  produkt(`striker-${kinder}`, { kategorie: 'striker', kinder, name: `Striker ${kinder}` }),
  produkt(`ohne-${kinder}`, { messungen: false, kinder, name: `Ohne ${kinder}` }),
]);

describe('kinderEignungGemessenerSets()', () => {
  it.each(KOMBINATIONEN.map((k) => [k.length === 0 ? 'none' : k.join(' + '), k] as const))(
    'filled groups: %s; the others empty; both languages, each group sorted by its names there',
    (_, gefuellt) => {
      const sets = gefuellt.flatMap((kinder) =>
        NAMEN[kinder].map((n, i) => produkt(`${kinder}-${i}`, { kinder, ...n })),
      );
      const liste = [...NIE_IN_EINER_GRUPPE, ...sets].reverse();
      const vorher = liste.map((p) => p.id);
      for (const sprache of ['de', 'en'] as const) {
        const ort = sprache === 'en' ? 'en-GB' : 'de';
        const gruppen = kinderEignungGemessenerSets(liste, sprache);
        expect(Object.keys(gruppen).sort(), sprache).toEqual([...BEWERTUNGEN].sort());
        for (const kinder of BEWERTUNGEN) {
          // written out here: the sets of the rating, by name in the language, sorted
          const soll = gefuellt.includes(kinder)
            ? NAMEN[kinder]
                .map((n, i) => ({ id: `${kinder}-${i}`, name: sprache === 'en' ? (n.name_en ?? n.name) : n.name }))
                .sort((a, b) => a.name.localeCompare(b.name, ort))
            : [];
          expect(gruppen[kinder], `${sprache}, ${kinder}`).toEqual(soll);
        }
      }
      expect(liste.map((p) => p.id)).toEqual(vorher);
    },
  );

  it('sorts by the language: Ö with O in German, the English names in English', () => {
    const liste = [...NAMEN.eingeschraenkt, ...NAMEN.ja].map((n, i) => produkt(`s${i}`, { kinder: 'ja', ...n }));
    expect(kinderEignungGemessenerSets(liste, 'de').ja.map((s) => s.name)).toEqual([
      'Birke',
      'Ödland',
      'Pappel',
      'Zeder',
    ]);
    expect(kinderEignungGemessenerSets(liste, 'en').ja.map((s) => s.name)).toEqual([
      'Alder',
      'Birke',
      'Poplar',
      'Wasteland',
    ]);
  });

  it('names given (the names of product pages): shown instead of the product name and sorted by them; only for the ids given', () => {
    const liste = [
      produkt('a', { kinder: 'ja', name: 'Birke', name_en: 'Birch' }),
      produkt('b', { kinder: 'ja', name: 'Zeder', name_en: 'Cedar' }),
      produkt('c', { kinder: 'nein', name: 'Ahorn', name_en: 'Maple' }),
      produkt('stab', { kategorie: 'feuerstahl', kinder: 'ja', name: 'Stab' }),
    ];
    // "Zeder" shown as "Alpha" sorts first; a name for a rod changes nothing, a name for an unknown id neither
    const namen = { b: 'Alpha', stab: 'Stabseite', unbekannt: 'Niemand' };
    expect(kinderEignungGemessenerSets(liste, 'de', namen)).toEqual({
      ja: [
        { id: 'b', name: 'Alpha' },
        { id: 'a', name: 'Birke' },
      ],
      eingeschraenkt: [],
      nein: [{ id: 'c', name: 'Ahorn' }],
      ungeprueft: [],
    });
    expect(kinderEignungGemessenerSets(liste, 'en', { c: 'Zebra' })).toEqual({
      ja: [
        { id: 'a', name: 'Birch' },
        { id: 'b', name: 'Cedar' },
      ],
      eingeschraenkt: [],
      nein: [{ id: 'c', name: 'Zebra' }],
      ungeprueft: [],
    });
    // without names (the default) as before
    expect(kinderEignungGemessenerSets(liste, 'de').ja.map((x) => x.name)).toEqual(['Birke', 'Zeder']);
  });

  it('the real product files: every measured set in the group of its rating, nothing else, in both languages', () => {
    const echt = produkteAusDateien();
    // read from the files here, not through the function under test
    const gemessen = echt.filter((p) => p.data.kategorie === 'set' && p.data.messungen);
    expect(gemessen.length, 'measured sets').toBeGreaterThan(0);
    for (const sprache of ['de', 'en'] as const) {
      const gruppen = kinderEignungGemessenerSets(echt, sprache);
      for (const kinder of BEWERTUNGEN)
        expect(gruppen[kinder].map((s) => s.id).sort(), `${sprache}, ${kinder}`).toEqual(
          gemessen
            .filter((p) => p.data.kinderfreundlich === kinder)
            .map((p) => p.id)
            .sort(),
        );
    }
    expect(kinderEignungGemessenerSets(echt, 'en').ja.map((s) => s.id)).toContain(
      'set-forest-fundamentals-beast-8-zoll',
    );
  });
});
