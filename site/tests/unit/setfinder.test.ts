// The logic of the set finder (src/lib/setfinder.ts) against the operator's rules of 14 December 2026 (approved outline
// of the set finder with the clarifications after the double check, which win over its first sections):
// - With the real product files: for each of the 16 combinations and in both languages, the number of sets that meet
//   the filters, the best set and up to two alternatives in order, their advantages (the values of the purpose on place
//   1 to 3 among ALL 13 measured sets with "von n" from the data, best place first, at most three and two, else the best
//   place), the flag "calculated, not checked in practice" on the cord buffer only, and the note of the set without cord
//   on that set only. Also the whole order of every combination, read from the module by leaving out the sets already
//   seen (they still count for the places), which takes in the tie-breaks the real data hold below the third place. The
//   expectation is computed in tests/e2e/setfinder-erwartung.ts from the raw files, never through the module or
//   src/lib/messdaten.ts.
// - With synthetic sets, for rules the real data do not show in a result: the order of the tie-breaks (a rod with a
//   handle of its own, only for gloves and the bug-out bag; then the overall rank; then the name, alphabetically in the
//   language), a missing value as the last place, places among all sets before the filters (the set never offered
//   included), at most two advantages per alternative and three for the best set, the best place when no value is on
//   place 1 to 3, fewer than three hits and none.
// The page that shows the result: setfinder-seite.test.ts and tests/e2e/setfinder.spec.ts.
import { describe, expect, it } from 'vitest';
import { alleErgebnisse, finde, finderSets, type Ergebnis, type FinderSet } from '../../src/lib/setfinder';
import type { Sprache } from '../../src/lib/sprache';
import {
  erwartung,
  KOMBINATIONEN,
  NICHT_ANGEBOTEN,
  rohSets,
  type Erwartung,
  type Kombination,
  type Wert,
} from '../e2e/setfinder-erwartung';
import { produkteAusDateien } from './produktquellen';

const SPRACHEN: Sprache[] = ['de', 'en'];
const ROH = rohSets();

/** Id of the set never offered, from the files. */
const NICHT_ANGEBOTEN_ID = ROH.find((s) => s.name.de === NICHT_ANGEBOTEN)!.id;

/** The sets in the order of the module, all of them: the first three, then those after them (left out, still ranked). */
function ganzeReihenfolge(sets: readonly FinderSet[], k: Kombination, sprache: Sprache): string[] {
  const gesehen: string[] = [];
  for (let runde = 0; runde < sets.length; runde++) {
    const e = finde(sets, k, sprache, [NICHT_ANGEBOTEN_ID, ...gesehen]);
    const ids = [e.passt?.id, ...e.alternativen.map((a) => a.id)].filter((x): x is string => x !== undefined);
    if (ids.length === 0) break;
    gesehen.push(...ids);
  }
  return gesehen;
}

/** Compares the result of the module with the expectation for one combination. */
function vergleiche(e: Ergebnis, soll: Erwartung, sprache: Sprache) {
  const wo = `${soll.alter}|${soll.hand}|${soll.zweck} (${sprache})`;
  const treffer = [e.passt, ...e.alternativen].filter((t) => t !== undefined);
  expect(e.auswahl, wo).toEqual({ alter: soll.alter, hand: soll.hand, zweck: soll.zweck });
  expect(e.anzahl, `${wo}: sets meeting the filters`).toBe(soll.anzahl);
  expect(
    treffer.map((t) => t.id),
    `${wo}: best set and alternatives`,
  ).toEqual(soll.treffer.map((t) => t.id));
  expect(e.alternativen.length, `${wo}: alternatives`).toBe(Math.max(0, Math.min(soll.anzahl, 3) - 1));
  for (const [i, t] of treffer.entries()) {
    const s = soll.treffer[i];
    const name = `${wo}, ${t.id}`;
    expect(t.name, `${name}: name in the language`).toBe(s.name[sprache]);
    expect(t.ohneSchnur, `${name}: note "no cord, striker not included"`).toBe(s.ohneSchnur);
    expect(
      t.vorteile.map((v) => v.platz),
      `${name}: places of the advantages, best first (${JSON.stringify(s.kandidaten)})`,
    ).toEqual(s.vorteilPlaetze);
    for (const v of t.vorteile) {
      expect(s.kandidaten, `${name}: advantage ${v.wert}`).toContainEqual({ wert: v.wert, platz: v.platz, von: v.von });
      expect(v.ungeprueft, `${name}: ${v.wert} calculated, not checked in practice`).toBe(v.wert === 'puffer');
    }
    expect(new Set(t.vorteile.map((v) => v.wert)).size, `${name}: an advantage twice`).toBe(t.vorteile.length);
  }
}

describe.each(SPRACHEN)('set finder with the real product files (%s)', (sprache) => {
  const sets = finderSets(produkteAusDateien(), sprache);
  const ergebnisse = alleErgebnisse(sets, sprache);

  it('ranks all 13 measured sets, the one never offered included', () => {
    expect(sets.map((s) => s.id).sort()).toEqual(ROH.map((s) => s.id));
    expect(sets).toHaveLength(13);
    expect(ROH.map((s) => s.name.de)).toContain(NICHT_ANGEBOTEN);
  });

  it('gives each of the 16 combinations once, in any order', () => {
    expect(ergebnisse.map((e) => e.auswahl).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)))).toEqual(
      [...KOMBINATIONEN].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))),
    );
  });

  it.each(KOMBINATIONEN.map((k) => [`${k.alter}|${k.hand}|${k.zweck}`, k] as const))(
    '%s: filters, order, advantages and notes as the rules give them',
    (_, k) => {
      const e = ergebnisse.find((x) => JSON.stringify(x.auswahl) === JSON.stringify(k))!;
      vergleiche(e, erwartung(ROH, k, sprache), sprache);
    },
  );

  it.each(KOMBINATIONEN.map((k) => [`${k.alter}|${k.hand}|${k.zweck}`, k] as const))(
    '%s: the whole order of the sets that meet the filters, ties included',
    (_, k) => {
      expect(ganzeReihenfolge(sets, k, sprache)).toEqual(erwartung(ROH, k, sprache).reihenfolge);
    },
  );

  it(`never offers "${NICHT_ANGEBOTEN}"`, () => {
    for (const e of ergebnisse) {
      expect(reihe(e), JSON.stringify(e.auswahl)).not.toContain(NICHT_ANGEBOTEN_ID);
    }
  });
});

// ---------- Synthetic sets ----------

type Angaben = Partial<Record<Wert, number>> & {
  name?: string;
  bauart?: string;
  kinder?: boolean;
  links?: boolean;
  hart?: boolean;
};

/** A set as finderSets() gives it, with only the values the finder reads. */
function set(id: string, a: Angaben): FinderSet {
  return {
    id,
    name: a.name ?? id,
    m: { freie_laenge_cm: a.schnur, puffer_cm: a.puffer, schnurmessung: 'ohne-vermerk' },
    stab: {
      id: `stab-${id}`,
      name: id,
      m: {
        gesamtlaenge_cm: a.gesamt,
        nutzbare_stablaenge_cm: a.nutzbar,
        durchmesser_mm: a.durchmesser,
        nutzbare_grifflaenge_cm: a.grifflaenge,
        bauart: a.bauart ?? 'blanker-stab',
      },
    },
    striker: { id: `striker-${id}`, name: id, m: { nutzbarer_griff_cm: a.griff } },
    kinderfreundlich: a.kinder ? 'ja' : 'ungeprueft',
    linkshaender: a.links ? 'ja' : 'ungeprueft',
    harterFeuerstahl: a.hart ? 'ja' : 'ungeprueft',
  } as unknown as FinderSet;
}

/** Every value given: the same middle values for all, so that only what a test changes decides. */
const MITTE = { gesamt: 12, nutzbar: 7, schnur: 10, durchmesser: 10, griff: 4, puffer: 0, grifflaenge: 5 };
const auswahl = (
  zweck: Kombination['zweck'],
  alter: Kombination['alter'] = 'ab16',
  hand: Kombination['hand'] = 'rechts',
) => ({
  alter,
  hand,
  zweck,
});
const reihe = (e: Ergebnis) => [e.passt?.id, ...e.alternativen.map((a) => a.id)].filter((x) => x !== undefined);

describe('set finder: tie-breaks, in this order', () => {
  // "griff" and "holz" equal to "besser" in every value of every purpose but the usable rod length, where "besser" is
  // ahead: so "besser" has the better overall rank. Names chosen against the rule each time.
  const sets = [
    set('griff', { ...MITTE, name: 'Zulu', bauart: 'separater-griff', hart: true }),
    set('besser', { ...MITTE, nutzbar: 9, name: 'Alpha', hart: true }),
    set('holz', { ...MITTE, name: 'Yankee', bauart: 'buchenholzgriff', hart: true }),
    set('metall', { ...MITTE, name: 'Xray', bauart: 'ganzer-metallstab', hart: true }),
  ];

  it.each(['handschuhe', 'fluchtrucksack'] as const)(
    '%s: a rod with a handle of its own (separater-griff, buchenholzgriff) wins first, before the overall rank and the name',
    (zweck) => {
      const e = finde(sets, auswahl(zweck), 'de', []);
      expect(e.anzahl).toBe(4);
      // equal sums; own handle first (by overall rank, then name: Yankee before Zulu), then the better overall rank
      expect(reihe(e)).toEqual(['holz', 'griff', 'besser']);
    },
  );

  it.each(['anfaenger', 'camping'] as const)('%s: no handle rule, the better overall rank wins', (zweck) => {
    expect(reihe(finde(sets, auswahl(zweck), 'de', []))[0]).toBe('besser');
  });

  it('the overall rank wins before the name, and the name last, alphabetically in German', () => {
    const gleich = [
      set('pfeil', { ...MITTE, name: 'Pfeil' }),
      set('oedland', { ...MITTE, name: 'Ödland' }),
      set('vorn', { ...MITTE, nutzbar: 8, name: 'Zebra' }),
    ];
    // "Zebra" has the better overall rank; "Ödland" comes before "Pfeil" in German (not by code point: Ö after P).
    expect(reihe(finde(gleich, auswahl('anfaenger'), 'de', []))).toEqual(['vorn', 'oedland', 'pfeil']);
  });

  it('sorts the names alphabetically in English as well, not by code point (É after P there)', () => {
    const en = [
      set('a', { ...MITTE, name: 'Pike' }),
      set('b', { ...MITTE, name: 'Carp' }),
      set('c', { ...MITTE, name: 'Éclair' }),
    ];
    expect(reihe(finde(en, auswahl('handschuhe'), 'en', []))).toEqual(['b', 'c', 'a']);
  });
});

describe('set finder: places and filters', () => {
  it('counts a missing value as the last place (the number of sets), not as no value', () => {
    // "ohne" is first in overall rod length and striker handle but has no cord buffer: 1 + 1 + 4 = 6 against 2 + 2 + 1.
    const sets = [
      set('ohne', { ...MITTE, gesamt: 30, griff: 9, puffer: undefined }),
      set('mit', { ...MITTE, gesamt: 20, griff: 8, puffer: 5 }),
      set('c', { ...MITTE }),
      set('d', { ...MITTE }),
    ];
    const e = finde(sets, auswahl('anfaenger'), 'de', []);
    expect(reihe(e).slice(0, 2)).toEqual(['mit', 'ohne']);
    // "von n" counts only the sets with the value: the buffer of "mit" is place 1 of 3.
    expect(e.passt!.vorteile).toContainEqual(expect.objectContaining({ wert: 'puffer', platz: 1, von: 3 }));
  });

  it('computes the places among all sets, the one never offered and those filtered out included, then filters', () => {
    const sets = [
      set('gross', { ...MITTE, gesamt: 30, griff: 9 }),
      set('aus', { ...MITTE, gesamt: 25, griff: 8 }),
      set('kind', { ...MITTE, gesamt: 20, griff: 7, kinder: true }),
    ];
    const e = finde(sets, auswahl('anfaenger', 'kind'), 'de', ['aus']);
    expect(e.anzahl).toBe(1);
    expect(e.passt!.id).toBe('kind');
    // Among the one set left it would be place 1 of 1 (or 2 of 2 without the one never offered).
    expect(
      e
        .passt!.vorteile.filter((v) => v.wert !== 'puffer')
        .map((v) => [v.wert, v.platz, v.von])
        .sort(),
    ).toEqual([
      ['gesamt', 3, 3],
      ['griff', 3, 3],
    ]);
  });

  it.each([
    ['children', auswahl('anfaenger', 'kind'), ['alle', 'k']],
    ['left-handers', auswahl('anfaenger', 'ab16', 'links'), ['alle', 'l']],
    ['the gas stove', auswahl('camping'), ['alle', 'h']],
    ['children, left-handers and the gas stove', auswahl('camping', 'kind', 'links'), ['alle']],
  ])('filters for %s by the ratings of the sets', (_, a, soll) => {
    const sets = [
      set('k', { ...MITTE, kinder: true }),
      set('l', { ...MITTE, links: true }),
      set('h', { ...MITTE, hart: true }),
      set('alle', { ...MITTE, gesamt: 5, kinder: true, links: true, hart: true }),
      set('keins', { ...MITTE }),
    ];
    const e = finde(sets, a, 'de', []);
    expect(reihe(e).sort()).toEqual(soll);
  });
});

describe('set finder: advantages and the number of sets shown', () => {
  it('shows at most three advantages for the best set and two per alternative, best place first', () => {
    // Bug-out bag: overall rod length, striker handle, handle length of the rod, diameter.
    const sets = [
      set('erst', { ...MITTE, gesamt: 30, griff: 9, grifflaenge: 9, durchmesser: 15 }),
      set('zweit', { ...MITTE, gesamt: 20, griff: 8, grifflaenge: 6, durchmesser: 14 }),
      set('dritt', { ...MITTE, gesamt: 19, griff: 7, grifflaenge: 8, durchmesser: 13 }),
      set('d', { ...MITTE, grifflaenge: 7 }),
      set('e', { ...MITTE }),
    ];
    const e = finde(sets, auswahl('fluchtrucksack'), 'de', []);
    expect(reihe(e)).toEqual(['erst', 'zweit', 'dritt']);
    expect(e.passt!.vorteile.map((v) => v.platz)).toEqual([1, 1, 1]);
    // "zweit": places 2, 2, 4, 2; "dritt": 3, 3, 2, 3 -> the two best, best first
    expect(e.alternativen.map((a) => a.vorteile.map((v) => v.platz))).toEqual([
      [2, 2],
      [2, 3],
    ]);
    expect(e.alternativen[1].vorteile[0]).toEqual(expect.objectContaining({ wert: 'grifflaenge', platz: 2, von: 5 }));
  });

  it('shows the best place once when no value of the purpose is on place 1 to 3', () => {
    // Gloves: striker handle, handle length of the rod, diameter. "a" to "c" take the places 1 to 3 everywhere.
    const sets = [
      ...['a', 'b', 'c'].map((id, i) => set(id, { ...MITTE, griff: 9 - i, grifflaenge: 9 - i, durchmesser: 19 - i })),
      // places 4, 5, 5
      set('hinten', { ...MITTE, griff: 5, grifflaenge: 2, durchmesser: 14 }),
      // places 5, 4, 4
      set('letzt', { ...MITTE, griff: 1, grifflaenge: 3, durchmesser: 15 }),
    ];
    const e = finde(sets, auswahl('handschuhe'), 'de', ['a', 'b', 'c']);
    const treffer = [e.passt!, ...e.alternativen];
    expect(treffer.map((t) => t.id).sort()).toEqual(['hinten', 'letzt']);
    const von = (id: string) => treffer.find((t) => t.id === id)!.vorteile;
    expect(von('hinten')).toEqual([expect.objectContaining({ wert: 'griff', platz: 4, von: 5 })]);
    expect(von('letzt').map((v) => v.platz)).toEqual([4]);
  });

  it('shows fewer alternatives when fewer sets meet the filters, and none when no set does', () => {
    const sets = [set('k1', { ...MITTE, kinder: true }), set('k2', { ...MITTE, kinder: true }), set('x', MITTE)];
    const zwei = finde(sets, auswahl('handschuhe', 'kind'), 'de', []);
    expect([zwei.anzahl, reihe(zwei).length, zwei.alternativen.length]).toEqual([2, 2, 1]);
    const keins = finde(sets, auswahl('camping', 'kind'), 'de', []);
    expect(keins).toEqual(expect.objectContaining({ anzahl: 0, passt: undefined, alternativen: [] }));
  });
});
