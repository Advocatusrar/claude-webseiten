// The logic of the set finder (src/lib/setfinder.ts) against the operator's rules of 14 December 2026 (approved outline
// of the set finder with the clarifications after the double check, which win over its first sections):
// - With the real product files: for each of the 40 combinations (5 age groups x 2 hands x 4 purposes) and in both languages, the number of sets that meet
//   the filters, the best set and up to two alternatives in order, their advantages (the values of the purpose on place
//   1 to 3 among ALL 13 measured sets with "von n" from the data, best place first, at most three and two, else the best
//   place; for the gas stove no places but the flag "hard ferro rod"), the flag "calculated, not checked in practice" on
//   the cord buffer only, and the parts of the delivery note ("no cord", "striker not included") on the Silent Bushcraft
//   set only, which is never the best set (operator's decision of 14 December 2026). Also the whole order of every combination, read from the module by leaving out the sets already
//   seen (they still count for the places), which takes in the tie-breaks the real data hold below the third place. The
//   expectation is computed in tests/e2e/setfinder-erwartung.ts from the raw files, never through the module or
//   src/lib/messdaten.ts.
// - With synthetic sets, for rules the real data do not show in a result: the order of the tie-breaks (a rod with a
//   handle of its own, only for gloves and the bug-out bag; then the overall rank; then the name, alphabetically in the
//   language), a missing value as the last place, places among all sets before the filters (the set never offered
//   included), at most two advantages per alternative and three for the best set, the best place when no value is on
//   place 1 to 3, fewer than three hits and none; a set without cord or without striker in the delivery never first
//   (the next other set is, the rest keep their order, at most two alternatives), unless all sets are of that kind; for
//   the gas stove the line on hardness and no places, the best-place fallback for the other purposes.
// - Anchored apart from the module and src/data/set-regeln.json, by the operator's decisions written out in
//   tests/e2e/setfinder-erwartung.ts: exactly the Wildo Fire-Flash Pro Large and the Light My Fire Army are rated hard
//   (and the gas stove shows exactly these two from age 18), exactly the Silent Bushcraft set has no striker in
//   the delivery, the ratings for children and left-handers follow the measurements by the two limits (20 cm, 2 edges);
// - The age groups (operator's decision of 18 December 2026): the five groups of src/data/rechner.json, keyed as the
//   dropdown values written out, the start value from 18; each filters by its minimum overall rod length from that file
//   (module and expectation compared, boundary values from the data: exactly the minimum passes, 0.05 cm less does not;
//   19.95 cm is not 20 cm); the number of sets per age group without the other filters as the data give it; the gas stove
//   for an age group whose minimum length both hard sets miss gives no set (operator: leave it so).
//   the build check pruefeRegeldaten() stops on a listed set without its product file or flag and on an unlisted set
//   with the flag; the delivery note says only the parts that apply.
// - The striker edges and the values for beginners (operator's decisions of 25 December 2026): for the purpose
//   "beginners" and for every age group under 18 (whatever the purpose) only sets whose striker has at least 2 measured
//   sharp edges, for all 40 combinations with synthetic sets (0, 1, 2, 3 edges and none measured; a missing value does
//   not pass; from 18 the other purposes keep every set), next to the filter for left-handers; the places still among
//   all sets, those without enough edges included; the number from its own key in src/data/set-regeln.json (written
//   out there as 2, and the module follows another number in that key, not the one for left-handers); where the filter
//   of beginners and under 18 applies and the limit of the left-handers is not stricter (that key 2 or 3), both hands
//   read one sentence with that number („für beide Hände“ / "for either hand"), followed by „Deshalb kann die
//   Empfehlung gleich bleiben, wenn du die Hand wechselst.“ / "That is why the recommendation can stay the same if you
//   switch hands." only with at least one set, and the other hand then gets the same sets (operator, 28 December 2026);
//   if it says 1, the sentence for left-handers names their stricter 2 and right-handers read the sentence with 1; their
//   own 2 elsewhere, and in all 40 combinations and both languages the sentence on the edges names exactly the fewest
//   edges of a set the module shows; with the real
//   files the number of sets per age group with the filter. Beginners rank the usable rod length (not the overall
//   one), the striker handle and the cord buffer; the other purposes keep their values.
// - The addition to the buffer (operator, 31 December 2026): every advantage on the cord buffer is calculated and not
//   checked in practice; where the set's buffer rests on an assumed striker extension (`striker_verlaengerung_annahme`
//   true in its measurements) it is marked as resting on that assumption instead, on the buffer only, read from the flag
//   (with the real files, for every combination and language, and with synthetic sets: true, false, missing). Its text:
//   „…, berechnet, Annahme“ / "…, calculated, assumption" as on the card of the set, else „…, rechnerisch, nicht in der
//   Praxis geprüft“ / "…, calculated, not yet checked in practice", nothing on the other values.
// The page that shows the result: setfinder-seite.test.ts and tests/e2e/setfinder.spec.ts.
import type { CollectionEntry } from 'astro:content';
import { afterEach, describe, expect, it, vi } from 'vitest';
import regeln from '../../src/data/set-regeln.json';
import {
  ALLE_AUSWAHLEN,
  alleErgebnisse,
  ALTERSGRUPPEN as MODUL_ALTERSGRUPPEN,
  altersgruppeDaten,
  ANFAENGER_UND_UNTER_18_MIN_KANTEN,
  finde,
  finderSets,
  pruefeRegeldaten,
  STARTWAHL,
  ZWECK_WERTE as MODUL_ZWECK_WERTE,
  type Ergebnis,
  type FinderSet,
  type Vorteil,
} from '../../src/lib/setfinder';
import { lieferumfangText, vorteilText } from '../../src/lib/setfinder-texte';
import type { Sprache } from '../../src/lib/sprache';
import {
  ALTER_WERTE,
  ALTERSSTUFEN,
  altersstufe,
  ANDERER_STRIKER_AB_15,
  ANDERER_STRIKER_AB_ALTER,
  erwartung,
  HARTE_SETS,
  KANTEN_MIN,
  kantenRegel,
  KINDER_MIN_CM,
  KOMBINATIONEN,
  LINKSHAENDER_MIN_KANTEN,
  NICHT_ANGEBOTEN,
  OHNE_STRIKER_SETS,
  rohSets,
  scharfGenug,
  START,
  ZWECK_WERTE,
  type Alter,
  type Erwartung,
  type Kombination,
  type Wert,
} from '../e2e/setfinder-erwartung';
import { produkteAusDateien } from './produktquellen';

const SPRACHEN: Sprache[] = ['de', 'en'];
const ROH = rohSets();

/** Id of the set never offered, from the files. */
const NICHT_ANGEBOTEN_ID = ROH.find((s) => s.name.de === NICHT_ANGEBOTEN)!.id;

/**
 * The sets in the order of the module, all of them: the first three, then those after them (left out, still ranked).
 * `f` is the module's finde(), or that of a module imported with other rule data.
 */
function ganzeReihenfolge(sets: readonly FinderSet[], k: Kombination, sprache: Sprache, f = finde): string[] {
  const gesehen: string[] = [];
  for (let runde = 0; runde < sets.length; runde++) {
    const e = f(sets, k, sprache, [NICHT_ANGEBOTEN_ID, ...gesehen]);
    const ids = [e.passt?.id, ...e.alternativen.map((a) => a.id)].filter((x): x is string => x !== undefined);
    if (ids.length === 0) break;
    gesehen.push(...ids);
  }
  return gesehen;
}

/** The key of a result ("ab18|rechts|anfaenger"). */
const schluesselVon = (e: Ergebnis) => `${e.auswahl.alter}|${e.auswahl.hand}|${e.auswahl.zweck}`;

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
  expect(e.nurAlternative, `${wo}: a set without cord or striker first by the order, only an alternative`).toBe(
    soll.nurAlternative,
  );
  for (const [i, t] of treffer.entries()) {
    const s = soll.treffer[i];
    const name = `${wo}, ${t.id}`;
    expect(t.name, `${name}: name in the language`).toBe(s.name[sprache]);
    expect(t.andererStriker ?? false, `${name}: shown with another striker`).toBe(s.andererStriker);
    expect(t.ohneSchnur, `${name}: note "no cord"`).toBe(s.ohneSchnur);
    expect(t.ohneStriker, `${name}: note "striker not included"`).toBe(s.ohneStriker);
    expect(t.harterFeuerstahl, `${name}: line "hard ferro rod (my assessment)"`).toBe(s.haerte);
    expect(
      t.vorteile.map((v) => v.platz),
      `${name}: places of the advantages, best first (${JSON.stringify(s.kandidaten)})`,
    ).toEqual(s.vorteilPlaetze);
    for (const v of t.vorteile) {
      expect(s.kandidaten, `${name}: advantage ${v.wert}`).toContainEqual({ wert: v.wert, platz: v.platz, von: v.von });
      expect(v.ungeprueft, `${name}: ${v.wert} calculated, not checked in practice`).toBe(v.wert === 'puffer');
      expect(v.annahme, `${name}: ${v.wert} on an assumed striker extension`).toBe(
        v.wert === 'puffer' && s.pufferAnnahme,
      );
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

  it.each(KOMBINATIONEN.map((k) => [`${k.alter}|${k.hand}|${k.zweck}`, k] as const))(
    '%s: exactly one result, with filters, order, advantages and notes as the rules give them',
    (_, k) => {
      const e = ergebnisse.filter((x) => JSON.stringify(x.auswahl) === JSON.stringify(k));
      expect(e, 'results of the combination').toHaveLength(1);
      vergleiche(e[0], erwartung(ROH, k, sprache), sprache);
    },
  );

  it.each(KOMBINATIONEN.map((k) => [`${k.alter}|${k.hand}|${k.zweck}`, k] as const))(
    '%s: the whole order of the sets that meet the filters, ties included (round by round, as shown)',
    (_, k) => {
      expect(ganzeReihenfolge(sets, k, sprache)).toEqual(erwartung(ROH, k, sprache).runden);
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
  keineSchnur?: boolean;
  ohneStriker?: boolean;
  /** Sharp edges of the striker (scharfe_kanten); undefined: not measured. */
  kanten?: number;
  /** striker_verlaengerung_annahme of the set; undefined: not given. */
  annahme?: boolean;
};

/** A set as finderSets() gives it, with only the values the finder reads. */
function set(id: string, a: Angaben): FinderSet {
  return {
    id,
    name: a.name ?? id,
    m: {
      freie_laenge_cm: a.schnur,
      puffer_cm: a.puffer,
      schnurmessung: a.keineSchnur ? 'keine-schnur' : 'ohne-vermerk',
      striker_nicht_im_lieferumfang: a.ohneStriker,
      ...(a.annahme === undefined ? {} : { striker_verlaengerung_annahme: a.annahme }),
    },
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
    striker: { id: `striker-${id}`, name: id, m: { nutzbarer_griff_cm: a.griff, scharfe_kanten: a.kanten } },
    kinderfreundlich: a.kinder ? 'ja' : 'ungeprueft',
    linkshaender: a.links ? 'ja' : 'ungeprueft',
    harterFeuerstahl: a.hart ? 'ja' : 'ungeprueft',
  } as unknown as FinderSet;
}

/**
 * Every value given: the same middle values for all, so that only what a test changes decides; a striker with as many
 * sharp edges as beginners and under 18 need (KANTEN_MIN), so that this filter decides only where a test changes it.
 */
const MITTE = {
  gesamt: 12,
  nutzbar: 7,
  schnur: 10,
  durchmesser: 10,
  griff: 4,
  puffer: 0,
  grifflaenge: 5,
  kanten: KANTEN_MIN,
};
const auswahl = (
  zweck: Kombination['zweck'],
  alter: Kombination['alter'] = 'ab18',
  hand: Kombination['hand'] = 'rechts',
) => ({
  alter,
  hand,
  zweck,
});
const reihe = (e: Ergebnis) => [e.passt?.id, ...e.alternativen.map((a) => a.id)].filter((x) => x !== undefined);

describe('set finder: tie-breaks, in this order', () => {
  // "griff" and "holz" equal to "besser" in every value of every purpose but the free cord length (a value of the overall
  // rank only, no longer the usable rod length, which beginners rank since 25 December 2026), where "besser" is ahead:
  // so "besser" has the better overall rank. Names chosen against the rule each time.
  const sets = [
    set('griff', { ...MITTE, name: 'Zulu', bauart: 'separater-griff', hart: true }),
    set('besser', { ...MITTE, schnur: 12, name: 'Alpha', hart: true }),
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

  it('beginners: equal sums of their values, so the overall rank decides there and not the sum (control)', () => {
    // the free cord length is no value of the beginners: all four sets have the same sum, "besser" wins by the tie-break
    expect(ZWECK_WERTE.anfaenger).not.toContain('schnur');
    const e = finde(sets, auswahl('anfaenger'), 'de', []);
    expect(e.anzahl).toBe(4);
    // then the name, no handle rule: Xray before Yankee before Zulu
    expect(reihe(e)).toEqual(['besser', 'metall', 'holz']);
  });

  it('the overall rank wins before the name, and the name last, alphabetically in German', () => {
    const gleich = [
      set('pfeil', { ...MITTE, name: 'Pfeil' }),
      set('oedland', { ...MITTE, name: 'Ödland' }),
      set('vorn', { ...MITTE, schnur: 11, name: 'Zebra' }),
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
    // "ohne" is first in usable rod length and striker handle but has no cord buffer: 1 + 1 + 4 = 6 against 2 + 2 + 1.
    const sets = [
      set('ohne', { ...MITTE, nutzbar: 11, griff: 9, puffer: undefined }),
      set('mit', { ...MITTE, nutzbar: 10, griff: 8, puffer: 5 }),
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
      set('gross', { ...MITTE, gesamt: 30, nutzbar: 20, griff: 9 }),
      set('aus', { ...MITTE, gesamt: 25, nutzbar: 15, griff: 8, links: true }),
      set('links', { ...MITTE, gesamt: 20, nutzbar: 10, griff: 7, links: true }),
    ];
    const e = finde(sets, auswahl('anfaenger', '5-8', 'links'), 'de', ['aus']);
    expect(e.anzahl).toBe(1);
    expect(e.passt!.id).toBe('links');
    // Among the one set left it would be place 1 of 1 (or 2 of 2 without the one never offered).
    expect(
      e
        .passt!.vorteile.filter((v) => v.wert !== 'puffer')
        .map((v) => [v.wert, v.platz, v.von])
        .sort(),
    ).toEqual([
      ['griff', 3, 3],
      ['nutzbar', 3, 3],
    ]);
  });

  it.each([
    ['age 5 to 8 (from 20 cm)', auswahl('anfaenger', '5-8'), ['alle', 'k']],
    [
      'age 12 to 14 (from 12 cm, exactly 12 cm included)',
      auswahl('anfaenger', '12-14'),
      ['alle', 'h', 'k', 'keins', 'l'],
    ],
    ['from age 18 (from 7.5 cm, shorter rods not)', auswahl('anfaenger'), ['alle', 'h', 'k', 'keins', 'l']],
    ['left-handers', auswahl('anfaenger', 'ab18', 'links'), ['alle', 'l']],
    ['the gas stove', auswahl('camping'), ['alle', 'h']],
    ['age 5 to 8, left-handers and the gas stove', auswahl('camping', '5-8', 'links'), ['alle']],
  ])('filters for %s by the rod length and the ratings of the sets', (_, a, soll) => {
    const sets = [
      set('k', { ...MITTE, gesamt: 20 }),
      set('l', { ...MITTE, links: true }),
      set('h', { ...MITTE, hart: true }),
      set('alle', { ...MITTE, gesamt: 20, links: true, hart: true }),
      set('keins', { ...MITTE }),
      // shorter than every minimum length, with every rating
      set('kurz', { ...MITTE, gesamt: 7, kinder: true, links: true, hart: true }),
    ];
    // every set the filters let through, round by round (only three are shown at a time)
    expect(ganzeReihenfolge(sets, a, 'de').sort()).toEqual(soll);
  });

  it('the rating "for children" of a set (kinderfreundlich) does not filter any more, only the rod length does', () => {
    const sets = [set('bewertet', { ...MITTE, gesamt: 12, kinder: true }), set('lang', { ...MITTE, gesamt: 20 })];
    expect(ganzeReihenfolge(sets, auswahl('anfaenger', '5-8'), 'de')).toEqual(['lang']);
  });

  it.each(ALTER_WERTE)(
    '%s: a rod exactly as long as the minimum length of the age group passes, 0.05 cm shorter does not (no rounding to mm)',
    (alter) => {
      // the boundary values of every age group, from src/data/rechner.json (19.95 and 20, 14.95 and 15, … 7.45 and 7.5)
      const grenzen = ALTERSSTUFEN.flatMap((x) => [
        { id: `${x.alter}-genau`, cm: x.mindestMm / 10 },
        { id: `${x.alter}-knapp`, cm: Math.round(x.mindestMm * 10 - 5) / 100 },
      ]);
      expect(grenzen.map((g) => g.cm)).toContain(19.95);
      const sets = grenzen.map((g) => set(g.id, { ...MITTE, gesamt: g.cm }));
      const min = altersstufe(alter).mindestMm / 10;
      expect(ganzeReihenfolge(sets, auswahl('anfaenger', alter), 'de').sort()).toEqual(
        grenzen
          .filter((g) => g.cm >= min)
          .map((g) => g.id)
          .sort(),
      );
    },
  );
});

describe('set finder: the age groups are those of the age calculator (operator 18 December 2026)', () => {
  it('five age groups from src/data/rechner.json, keyed as the dropdown values; the start value is "from 18"', () => {
    expect(ALTERSSTUFEN.map((x) => x.alter)).toEqual([...ALTER_WERTE]);
    expect([...MODUL_ALTERSGRUPPEN]).toEqual([...ALTER_WERTE]);
    expect(ALTERSSTUFEN.map((x) => [x.von, x.bis, x.mindestMm])).toEqual([
      [5, 8, 200],
      [9, 11, 150],
      [12, 14, 120],
      [15, 17, 95],
      [18, 80, 75],
    ]);
    for (const x of ALTERSSTUFEN)
      expect(altersgruppeDaten(x.alter), x.alter).toEqual({ von: x.von, bis: x.bis, mindestlaengeMm: x.mindestMm });
    expect(STARTWAHL).toEqual(START);
    expect(START.alter).toBe('ab18');
  });

  it('40 combinations: 5 age groups x 2 hands x 4 purposes, in the module and in the expectation', () => {
    expect(KOMBINATIONEN).toHaveLength(40);
    expect(ALLE_AUSWAHLEN).toEqual(KOMBINATIONEN);
  });

  it('the number of sets per age group without the other filters (right-handers, beginners), as the data give it', () => {
    // with the data of 18 December 2026 by the length alone: 3, 5, 9, 12 and 12 sets; with the edges for beginners
    // (25 December 2026): 2, 2, 5, 8 and 8
    const langeSets = (alter: Alter) =>
      ROH.filter((s) => s.name.de !== NICHT_ANGEBOTEN && s.gesamtlaengeCm !== undefined).filter(
        (s) => Math.round(s.gesamtlaengeCm! * 100) >= altersstufe(alter).mindestMm * 10,
      );
    const nurLaenge = ALTER_WERTE.map((alter) => langeSets(alter).length);
    const soll = ALTER_WERTE.map((alter) => langeSets(alter).filter((s) => scharfGenug(s.scharfeKanten)).length);
    for (const sprache of SPRACHEN) {
      const sets = finderSets(produkteAusDateien(), sprache);
      expect(
        ALTER_WERTE.map(
          (alter) =>
            alleErgebnisse(sets, sprache).find((e) => schluesselVon(e) === `${alter}|rechts|anfaenger`)!.anzahl,
        ),
        sprache,
      ).toEqual(soll);
    }
    // the older the group, the shorter the minimum length, so never fewer sets
    for (let i = 1; i < soll.length; i++) expect(soll[i]).toBeGreaterThanOrEqual(soll[i - 1]);
    // control: the groups split the sets (otherwise the filter would show nothing)
    expect(soll[0]).toBeGreaterThan(0);
    expect(soll[0]).toBeLessThan(soll.at(-1)!);
    // control: the edges take sets away in the real data, in every age group
    for (const [i, alter] of ALTER_WERTE.entries())
      expect(soll[i], `${alter}: fewer sets with the edges`).toBeLessThan(nurLaenge[i]);
  });

  it('the number of sets per age group for the other purposes of right-handers: the edges under 18 only, from 18 the length alone', () => {
    // with the data of 25 December 2026: gloves and bug-out bag 2, 2, 5, 8 and from 18 12 sets
    const anzahl = (alter: Alter, mitKanten: boolean) =>
      ROH.filter(
        (s) =>
          s.name.de !== NICHT_ANGEBOTEN &&
          s.gesamtlaengeCm !== undefined &&
          Math.round(s.gesamtlaengeCm * 100) >= altersstufe(alter).mindestMm * 10 &&
          (!mitKanten || scharfGenug(s.scharfeKanten)),
      ).length;
    for (const sprache of SPRACHEN) {
      const ergebnisse = alleErgebnisse(finderSets(produkteAusDateien(), sprache), sprache);
      for (const zweck of ['fluchtrucksack', 'handschuhe'] as const)
        expect(
          ALTER_WERTE.map((alter) => ergebnisse.find((e) => schluesselVon(e) === `${alter}|rechts|${zweck}`)!.anzahl),
          `${zweck} (${sprache})`,
        ).toEqual(ALTER_WERTE.map((alter) => anzahl(alter, altersstufe(alter).von < 18)));
    }
    // control: from 18 the edges would take sets away, so "no filter from 18" is seen
    expect(anzahl('ab18', true)).toBeLessThan(anzahl('ab18', false));
  });

  it('the gas stove gives no set for an age group whose minimum length both hard sets miss (operator: leave it so)', () => {
    const hart = ROH.filter((s) => HARTE_SETS.includes(s.name.de));
    expect(hart).toHaveLength(2);
    const ohne = ALTER_WERTE.filter((alter) =>
      hart.every((s) => Math.round(s.gesamtlaengeCm! * 100) < altersstufe(alter).mindestMm * 10),
    );
    // with the data of 18 December 2026 (the hard sets 11 and 9.5 cm long): 5 to 8, 9 to 11 and 12 to 14
    expect(ohne.length, 'age groups without a hard set').toBeGreaterThan(0);
    for (const sprache of SPRACHEN) {
      const sets = finderSets(produkteAusDateien(), sprache);
      for (const alter of ALTER_WERTE)
        for (const hand of ['rechts', 'links'] as const) {
          const e = finde(sets, auswahl('camping', alter, hand), sprache);
          if (ohne.includes(alter))
            expect(e, `${alter}|${hand}|camping (${sprache})`).toEqual(
              expect.objectContaining({ anzahl: 0, passt: undefined, alternativen: [] }),
            );
          else expect(e.anzahl, `${alter}|${hand}|camping (${sprache})`).toBeGreaterThan(0);
        }
    }
  });
});

describe('set finder: advantages and the number of sets shown', () => {
  it('shows at most three advantages for the best set and two per alternative, best place first', () => {
    // Bug-out bag: overall rod length, striker handle, handle length on the rod, diameter.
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
    // Gloves: striker handle, handle length on the rod, diameter. "a" to "c" take the places 1 to 3 everywhere.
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
    const sets = [set('k1', { ...MITTE, gesamt: 20 }), set('k2', { ...MITTE, gesamt: 21 }), set('x', MITTE)];
    const zwei = finde(sets, auswahl('handschuhe', '5-8'), 'de', []);
    expect([zwei.anzahl, reihe(zwei).length, zwei.alternativen.length]).toEqual([2, 2, 1]);
    const keins = finde(sets, auswahl('camping', '5-8'), 'de', []);
    expect(keins).toEqual(expect.objectContaining({ anzahl: 0, passt: undefined, alternativen: [] }));
  });
});

// ---------- The striker edges and the values for beginners (operator, 25 December 2026) ----------

const kombi = (k: Kombination) => `${k.alter}|${k.hand}|${k.zweck}`;

describe('set finder: the striker edges for beginners and under 18 (operator 25 December 2026)', () => {
  // Strikers with 0, 1, 2 (the limit), 3 sharp edges and one without the measurement; every rod long enough for every age
  // group, every set rated for left-handers and hard, so that only the edges decide.
  const KANTEN = [0, 1, KANTEN_MIN, KANTEN_MIN + 1, undefined];
  const idVon = (k: number | undefined) => `kanten-${k ?? 'ohne'}`;
  const sets = KANTEN.map((k) => set(idVon(k), { ...MITTE, gesamt: 25, links: true, hart: true, kanten: k }));

  it('applies to the purpose "beginners" and to every age group under 18, so not only to the three other purposes from 18 (6 of 40)', () => {
    expect(KANTEN_MIN).toBe(2);
    expect(KOMBINATIONEN.filter((k) => !kantenRegel(k)).map(kombi)).toEqual([
      'ab18|rechts|fluchtrucksack',
      'ab18|rechts|handschuhe',
      'ab18|rechts|camping',
      'ab18|links|fluchtrucksack',
      'ab18|links|handschuhe',
      'ab18|links|camping',
    ]);
  });

  it.each(KOMBINATIONEN.map((k) => [kombi(k), k] as const))(
    '%s: where the rule applies only strikers with at least 2 sharp edges (1 and none measured do not pass), elsewhere every set',
    (_, k) => {
      const soll = kantenRegel(k) ? [idVon(KANTEN_MIN), idVon(KANTEN_MIN + 1)] : KANTEN.map(idVon);
      expect(ganzeReihenfolge(sets, k, 'de').sort()).toEqual([...soll].sort());
    },
  );

  it('is a filter next to the one for left-handers, which still reads only the rating of the set', () => {
    const paar = [
      // enough edges, not rated for left-handers
      set('scharf-rechts', { ...MITTE, kanten: 3 }),
      // rated for left-handers, but only one edge measured (synthetic: the real ratings follow the edges)
      set('links-stumpf', { ...MITTE, links: true, kanten: 1 }),
      set('beides', { ...MITTE, links: true, kanten: 2 }),
    ];
    const zeigt = (zweck: Kombination['zweck'], alter: Alter, hand: Kombination['hand']) =>
      ganzeReihenfolge(paar, auswahl(zweck, alter, hand), 'de').sort();
    expect(zeigt('anfaenger', 'ab18', 'rechts')).toEqual(['beides', 'scharf-rechts']);
    expect(zeigt('anfaenger', 'ab18', 'links')).toEqual(['beides']);
    expect(zeigt('handschuhe', '15-17', 'links')).toEqual(['beides']);
    // from 18 the other purposes: the left-hander filter alone, by the rating
    expect(zeigt('handschuhe', 'ab18', 'links')).toEqual(['beides', 'links-stumpf']);
    expect(zeigt('handschuhe', 'ab18', 'rechts')).toEqual(['beides', 'links-stumpf', 'scharf-rechts']);
  });

  it('computes the places among all sets, those with too few or no measured edges included, then filters', () => {
    const drei = [
      set('stumpf', { ...MITTE, nutzbar: 12, griff: 9, kanten: 1 }),
      set('ohne', { ...MITTE, nutzbar: 11, griff: 8, kanten: undefined }),
      set('scharf', { ...MITTE, nutzbar: 10, griff: 7, kanten: 2 }),
    ];
    const e = finde(drei, auswahl('anfaenger'), 'de', []);
    expect([e.anzahl, reihe(e)]).toEqual([1, ['scharf']]);
    // among the one set left it would be place 1 of 1 everywhere
    expect(e.passt!.vorteile.map((v) => [v.wert, v.platz, v.von])).toEqual([
      ['puffer', 1, 3],
      ['nutzbar', 3, 3],
      ['griff', 3, 3],
    ]);
  });
});

describe('set finder: the number of edges comes from its own key in src/data/set-regeln.json', () => {
  const REGELN = '../../src/data/set-regeln.json';
  afterEach(() => {
    vi.doUnmock(REGELN);
    vi.resetModules();
  });

  /** The module and its texts with another number of edges for beginners and under 18 in set-regeln.json. */
  async function mitKanten(n: number) {
    vi.resetModules();
    vi.doMock(REGELN, () => ({ default: { ...regeln, anfaenger_und_unter_18_min_kanten: n } }));
    return { modul: await import('../../src/lib/setfinder'), texte: await import('../../src/lib/setfinder-texte') };
  }

  it('is 2 there (the operator, written out), in its own key; the module and its sentence follow another number there', async () => {
    expect(regeln.anfaenger_und_unter_18_min_kanten).toBe(KANTEN_MIN);
    expect(ANFAENGER_UND_UNTER_18_MIN_KANTEN).toBe(KANTEN_MIN);
    const { modul, texte } = await mitKanten(3);
    expect(modul.ANFAENGER_UND_UNTER_18_MIN_KANTEN).toBe(3);
    const sets = [1, 2, 3, 4].map((k) => set(`k${k}`, { ...MITTE, gesamt: 25, links: true, kanten: k }));
    for (const a of [auswahl('anfaenger'), auswahl('handschuhe', '5-8'), auswahl('fluchtrucksack', '15-17', 'links')])
      expect(reihe(modul.finde(sets, a, 'de', [])).sort(), JSON.stringify(a)).toEqual(['k3', 'k4']);
    // from 18 the other purposes: no edge filter, whatever the number
    expect(modul.finde(sets, auswahl('handschuhe'), 'de', []).anzahl).toBe(4);
    // 3 is stricter than the 2 of the left-handers: both hands read the one sentence, with 3 (since 28 December 2026)
    for (const hand of ['rechts', 'links'] as const) {
      const a = { alter: 'ab18', hand, zweck: 'anfaenger' } as const;
      expect(texte.regelTeile(a, 'de').kanten, hand).toBe(
        'Für Anfänger und alle unter 18 zeige ich für beide Hände nur Sets, deren Striker mindestens 3 scharfe Kanten hat.',
      );
      expect(texte.regelTeile(a, 'en').kanten, hand).toBe(
        'For beginners and anyone under 18, I show only sets whose striker has at least 3 sharp edges, for either hand.',
      );
    }
  });

  // The sentences on the edges as the operator worded them, with the number they name.
  const LINKS_SATZ: Record<Sprache, (n: number) => string> = {
    de: (n) => `Für Linkshänder zeige ich nur Sets, deren Striker mindestens ${n} scharfe Kanten hat.`,
    en: (n) => `For left-handers, I show only sets whose striker has at least ${n} sharp edges.`,
  };
  const KANTEN_SATZ: Record<Sprache, (n: number) => string> = {
    de: (n) => `Für Anfänger und alle unter 18 zeige ich nur Sets, deren Striker mindestens ${n} scharfe Kanten hat.`,
    en: (n) => `For beginners and anyone under 18, I show only sets whose striker has at least ${n} sharp edges.`,
  };
  /**
   * The sentence both hands read where that filter applies and the limit of the left-handers is not stricter, and the
   * sentence behind it where at least one set meets the criteria (operator, 28 December 2026).
   */
  const BEIDE_SATZ: Record<Sprache, (n: number) => string> = {
    de: (n) =>
      `Für Anfänger und alle unter 18 zeige ich für beide Hände nur Sets, deren Striker mindestens ${n} scharfe Kanten hat.`,
    en: (n) =>
      `For beginners and anyone under 18, I show only sets whose striker has at least ${n} sharp edges, for either hand.`,
  };
  const GLEICH_SATZ: Record<Sprache, string> = {
    de: 'Deshalb kann die Empfehlung gleich bleiben, wenn du die Hand wechselst.',
    en: 'That is why the recommendation can stay the same if you switch hands.',
  };

  it.each([
    [3, 'beide'],
    [2, 'beide'],
    [1, 'links strenger'],
  ] as const)(
    'that number %i (%s): where that filter applies, both hands read one sentence with that number if the limit of the left-handers (2) is not stricter, the note on the same recommendation behind it only with at least one set; else the sentence for left-handers names their stricter number and right-handers read theirs; from 18 without that filter left-handers read their own 2; every sentence on the edges names the fewest edges of a set shown',
    async (n, fall) => {
      expect(regeln.linkshaender_min_kanten, 'the limit of the left-handers').toBe(LINKSHAENDER_MIN_KANTEN);
      expect(LINKSHAENDER_MIN_KANTEN, 'the cases above assume 2').toBe(2);
      const { modul, texte } = await mitKanten(n);
      const beide = fall === 'beide';
      for (const treffer of [0, 1, 3]) {
        const ist = KOMBINATIONEN.flatMap((k) =>
          SPRACHEN.map((sprache) => {
            const { links, kanten } = texte.regelTeile(k, sprache, treffer);
            return [kombi(k), sprache, treffer, links, kanten];
          }),
        );
        const soll = KOMBINATIONEN.flatMap((k) =>
          SPRACHEN.map((sprache) => {
            const filter = kantenRegel(k);
            // left-handers their own sentence, with the stricter number where that filter applies too, unless both
            // hands read the one sentence
            const links =
              k.hand === 'links' && !(filter && beide)
                ? LINKS_SATZ[sprache](filter ? Math.max(LINKSHAENDER_MIN_KANTEN, n) : LINKSHAENDER_MIN_KANTEN)
                : undefined;
            const kanten =
              filter && beide
                ? [BEIDE_SATZ[sprache](n), ...(treffer > 0 ? [GLEICH_SATZ[sprache]] : [])].join(' ')
                : filter && k.hand === 'rechts'
                  ? KANTEN_SATZ[sprache](n)
                  : undefined;
            return [kombi(k), sprache, treffer, links, kanten];
          }),
        );
        expect(ist).toEqual(soll);
      }
      // without the number of sets, as for no set: no note on the same recommendation
      for (const k of KOMBINATIONEN)
        for (const sprache of SPRACHEN)
          expect(texte.regelTeile(k, sprache).kanten ?? '', kombi(k)).not.toContain(GLEICH_SATZ[sprache]);
      // What the module shows says the same: strikers with 0 to 4 edges, rated for left-handers from 2 edges as the
      // real ratings are, every rod long enough for every age group and hard; the sentence on the edges (where one
      // stands) names exactly the fewest edges of a set shown, so never less than is filtered and never more.
      const sets = [0, 1, 2, 3, 4].map((kanten) =>
        set(`k${kanten}`, { ...MITTE, gesamt: 25, hart: true, links: kanten >= LINKSHAENDER_MIN_KANTEN, kanten }),
      );
      const genannt = KOMBINATIONEN.map((k) => {
        const { links, kanten } = texte.regelTeile(k, 'de', 1);
        const satz = links ?? kanten;
        return [kombi(k), satz === undefined ? undefined : Number(/mindestens (\d+) scharfe/.exec(satz)?.[1])];
      });
      const gezeigt = KOMBINATIONEN.map((k) => {
        const wenigste = Math.min(...ganzeReihenfolge(sets, k, 'de', modul.finde).map((id) => Number(id.slice(1))));
        return [kombi(k), k.hand === 'links' || kantenRegel(k) ? wenigste : undefined];
      });
      expect(genannt).toEqual(gezeigt);
      // Where both hands read the one sentence, the other hand gets the same sets in the same order (what the note on
      // the same recommendation says).
      for (const k of KOMBINATIONEN.filter((x) => beide && kantenRegel(x) && x.hand === 'rechts'))
        expect(ganzeReihenfolge(sets, { ...k, hand: 'links' }, 'de', modul.finde), kombi(k)).toEqual(
          ganzeReihenfolge(sets, k, 'de', modul.finde),
        );
    },
  );
});

describe('set finder: the values of each purpose (beginners since 25 December 2026)', () => {
  it('beginners rank the usable rod length, the striker handle and the cord buffer; the other purposes keep their values', () => {
    expect(MODUL_ZWECK_WERTE).toEqual(ZWECK_WERTE);
    expect(ZWECK_WERTE).toEqual({
      anfaenger: ['nutzbar', 'griff', 'puffer'],
      fluchtrucksack: ['gesamt', 'griff', 'grifflaenge', 'durchmesser'],
      handschuhe: ['griff', 'grifflaenge', 'durchmesser'],
      camping: ['nutzbar', 'gesamt', 'schnur', 'durchmesser', 'griff'],
    });
  });

  it('beginners: a longer usable rod wins over a longer rod overall; the bug-out bag still ranks the overall length', () => {
    const sets = [
      set('lang', { ...MITTE, gesamt: 30, nutzbar: 5 }),
      set('nutzbar', { ...MITTE, gesamt: 15, nutzbar: 12 }),
      set('mitte', { ...MITTE, gesamt: 20, nutzbar: 8 }),
    ];
    const anfaenger = finde(sets, auswahl('anfaenger'), 'de', []);
    expect(reihe(anfaenger)).toEqual(['nutzbar', 'mitte', 'lang']);
    expect(anfaenger.passt!.vorteile.map((v) => v.wert)).toContain('nutzbar');
    expect(anfaenger.passt!.vorteile.map((v) => v.wert)).not.toContain('gesamt');
    expect(reihe(finde(sets, auswahl('fluchtrucksack'), 'de', []))).toEqual(['lang', 'mitte', 'nutzbar']);
  });
});

// ---------- Anchors: the operator's decisions, written out ----------

describe('set finder: the operator assessments and rules, anchored apart from the module and set-regeln.json', () => {
  const idVon = (name: string) => ROH.find((s) => s.name.de === name)?.id;

  it('rates exactly the Wildo Fire-Flash Pro Large and the Light My Fire Army hard, in the product files and in set-regeln.json', () => {
    expect(
      ROH.filter((s) => s.harterFeuerstahl === 'ja')
        .map((s) => s.name.de)
        .sort(),
    ).toEqual([...HARTE_SETS].sort());
    expect([...regeln.harte_feuerstaehle].sort()).toEqual([...HARTE_SETS].sort());
    expect(HARTE_SETS.map(idVon), 'both sets exist').not.toContain(undefined);
  });

  it.each(
    SPRACHEN.flatMap((sprache) =>
      (['rechts', 'links'] as const).map((hand) => [`ab18|${hand}|camping (${sprache})`, sprache, hand] as const),
    ),
  )('%s shows exactly the two sets rated hard', (_, sprache, hand) => {
    const e = finde(finderSets(produkteAusDateien(), sprache), auswahl('camping', 'ab18', hand), sprache);
    expect(reihe(e).sort()).toEqual(HARTE_SETS.map(idVon).sort());
  });

  it('has no striker in the delivery of exactly the Silent Bushcraft XXXL + Sharpal 129N, in the product files and in set-regeln.json', () => {
    const roh = produkteAusDateien().filter((p) => p.data.messungen?.striker_nicht_im_lieferumfang !== undefined);
    expect(roh.map((p) => [p.data.name, p.data.messungen?.striker_nicht_im_lieferumfang])).toEqual(
      OHNE_STRIKER_SETS.map((n) => [n, true]),
    );
    expect(regeln.sets_ohne_striker_im_lieferumfang).toEqual(OHNE_STRIKER_SETS);
  });

  it('rates a set for children exactly when its rod is at least 20 cm long overall, for left-handers exactly when its striker has at least 2 sharp edges (the limits of set-regeln.json)', () => {
    expect([regeln.kinder_min_gesamtlaenge_cm, regeln.linkshaender_min_kanten]).toEqual([
      KINDER_MIN_CM,
      LINKSHAENDER_MIN_KANTEN,
    ]);
    const ist = ROH.map((s) => [s.id, s.kinderfreundlich === 'ja', s.linkshaender === 'ja']);
    const soll = ROH.map((s) => [
      s.id,
      s.gesamtlaengeCm !== undefined && s.gesamtlaengeCm >= regeln.kinder_min_gesamtlaenge_cm,
      s.scharfeKanten !== undefined && s.scharfeKanten >= regeln.linkshaender_min_kanten,
    ]);
    expect(ist).toEqual(soll);
    // Control: both rules split the sets (otherwise "exactly when" would hold for any limit beyond all values).
    for (const i of [1, 2]) expect(new Set(soll.map((x) => x[i])), `rule ${i}`).toEqual(new Set([true, false]));
  });
});

describe('set finder: the build check of the rule data (pruefeRegeldaten)', () => {
  const SILENT = OHNE_STRIKER_SETS[0];
  type Eintrag = CollectionEntry<'produkte'>;
  const produkt = (name: string, d: { hart?: boolean; ohneStriker?: boolean; kategorie?: string } = {}): Eintrag =>
    ({
      id: name.toLowerCase().replace(/\W+/g, '-'),
      collection: 'produkte',
      data: {
        name,
        kategorie: d.kategorie ?? 'set',
        herstellerangaben: {},
        ...(d.hart ? { harter_feuerstahl: 'ja' } : {}),
        messungen: { schnurmessung: 'ohne-vermerk', ...(d.ohneStriker ? { striker_nicht_im_lieferumfang: true } : {}) },
      },
    }) as unknown as Eintrag;
  /** Every listed set with its flag and one more set: what set-regeln.json asks for. */
  const richtig = () => [
    ...HARTE_SETS.map((n) => produkt(n, { hart: true })),
    produkt(SILENT, { ohneStriker: true }),
    produkt('Anderes Set'),
  ];

  it('passes the product files and data as the lists ask', () => {
    expect(() => pruefeRegeldaten(produkteAusDateien())).not.toThrow();
    expect(() => pruefeRegeldaten(richtig())).not.toThrow();
  });

  it.each([
    [
      'a set rated hard renamed',
      () => richtig().map((p) => (p.data.name === HARTE_SETS[0] ? produkt(`${HARTE_SETS[0]} II`, { hart: true }) : p)),
      new RegExp(
        `harter_feuerstahl: ja.*missing in the product files: ${HARTE_SETS[0]};.*not in the list: ${HARTE_SETS[0]} II`,
      ),
    ],
    [
      'a listed set without the rating',
      () => richtig().map((p) => (p.data.name === HARTE_SETS[1] ? produkt(HARTE_SETS[1]) : p)),
      new RegExp(`harter_feuerstahl: ja.*missing in the product files: ${HARTE_SETS[1]}\\.`),
    ],
    [
      'an unlisted set rated hard',
      () => [...richtig(), produkt('Weiches Set', { hart: true })],
      /harter_feuerstahl: ja.*not in the list: Weiches Set\./,
    ],
    [
      'the set without striker gone',
      () => richtig().filter((p) => p.data.name !== SILENT),
      new RegExp(
        `striker_nicht_im_lieferumfang: true.*missing in the product files: ${SILENT.replace(/[+]/g, '\\+')}\\.`,
      ),
    ],
    [
      'an unlisted set without striker',
      () => [...richtig(), produkt('Set ohne Striker', { ohneStriker: true })],
      /striker_nicht_im_lieferumfang: true.*not in the list: Set ohne Striker\./,
    ],
  ])('stops the build on %s', (_, produkte, meldung) => {
    expect(() => pruefeRegeldaten(produkte())).toThrow(meldung);
  });
});

describe('set finder: the buffer on an assumed striker extension (operator 31 December 2026)', () => {
  it('marks the advantage on the buffer of a set with the flag true, nothing else, no other set', () => {
    // Beginners: usable rod length, striker handle, buffer; every set on place 1 to 3 in each value.
    const sets = [
      set('angenommen', { ...MITTE, nutzbar: 9, griff: 9, puffer: 9, annahme: true }),
      set('gemessen', { ...MITTE, nutzbar: 8, griff: 8, puffer: 8, annahme: false }),
      set('ohne', { ...MITTE, nutzbar: 7, griff: 7, puffer: 7 }),
    ];
    const e = finde(sets, auswahl('anfaenger'), 'de', []);
    const treffer = [e.passt!, ...e.alternativen];
    expect(treffer.map((t) => t.id)).toEqual(['angenommen', 'gemessen', 'ohne']);
    expect(
      treffer.map((t) => [t.id, t.vorteile.map((v) => [v.wert, v.ungeprueft, v.annahme])]),
      'value, calculated, assumption',
    ).toEqual([
      [
        'angenommen',
        [
          ['nutzbar', false, false],
          ['griff', false, false],
          ['puffer', true, true],
        ],
      ],
      [
        'gemessen',
        [
          ['nutzbar', false, false],
          ['griff', false, false],
        ],
      ],
      [
        'ohne',
        [
          ['nutzbar', false, false],
          ['griff', false, false],
        ],
      ],
    ]);
    // the buffer as the one advantage of each (three sets ahead in the other values, left out but ranked): the usual mark
    // on the sets without the flag, the assumption on the one with it, whatever its place
    const vorn = ['f1', 'f2', 'f3'].map((id, i) => set(id, { ...MITTE, nutzbar: 20 - i, griff: 20 - i }));
    const nurPuffer = finde(
      [
        ...vorn,
        set('gemessen', { ...MITTE, puffer: 9, annahme: false }),
        set('ohne', { ...MITTE, puffer: 8 }),
        set('angenommen', { ...MITTE, puffer: 7, annahme: true }),
      ],
      auswahl('anfaenger'),
      'de',
      ['f1', 'f2', 'f3'],
    );
    expect(
      [nurPuffer.passt!, ...nurPuffer.alternativen].map((t) => [
        t.id,
        t.vorteile.map((v) => [v.wert, v.platz, v.ungeprueft, v.annahme]),
      ]),
    ).toEqual([
      ['gemessen', [['puffer', 1, true, false]]],
      ['ohne', [['puffer', 2, true, false]]],
      ['angenommen', [['puffer', 3, true, true]]],
    ]);
  });

  it('the text: „berechnet, Annahme“ / "calculated, assumption" on that buffer, else the usual addition, nothing on other values', () => {
    const v = (wert: 'puffer' | 'griff', ungeprueft: boolean, annahme: boolean): Vorteil => ({
      wert,
      messwert: 1,
      einheit: 'cm',
      platz: 2,
      von: 12,
      ungeprueft,
      annahme,
    });
    expect(
      [v('puffer', true, true), v('puffer', true, false), v('griff', false, false)].map((x) => [
        vorteilText(x, 'de'),
        vorteilText(x, 'en'),
      ]),
    ).toEqual([
      [
        'Platz 2 von 12 beim Puffer der Schnur, berechnet, Annahme',
        'Rank 2 of 12 for cord buffer, calculated, assumption',
      ],
      [
        'Platz 2 von 12 beim Puffer der Schnur, rechnerisch, nicht in der Praxis geprüft',
        'Rank 2 of 12 for cord buffer, calculated, not yet checked in practice',
      ],
      ['Platz 2 von 12 beim nutzbaren Griff des Strikers', 'Rank 2 of 12 for usable striker handle'],
    ]);
  });
});

describe('set finder: the delivery note of a set', () => {
  it('says "no cord" for a set without cord only, "striker not included" only where the data say so', () => {
    const sets = [
      set('schnurlos', { ...MITTE, gesamt: 30, keineSchnur: true }),
      set('beides', { ...MITTE, gesamt: 29, keineSchnur: true, ohneStriker: true }),
      set('normal', { ...MITTE, gesamt: 28 }),
    ];
    const e = finde(sets, auswahl('anfaenger'), 'de', []);
    const treffer = [e.passt!, ...e.alternativen];
    // "normal" ranks last but is the only one with cord and striker: the best set (decision of 14 December 2026).
    expect(treffer.map((t) => [t.id, t.ohneSchnur, t.ohneStriker])).toEqual([
      ['normal', false, false],
      ['schnurlos', true, false],
      ['beides', true, true],
    ]);
    expect(treffer.map((t) => [lieferumfangText(t, 'de'), lieferumfangText(t, 'en')])).toEqual([
      ['', ''],
      ['Ohne Schnur.', 'No cord.'],
      ['Ohne Schnur, Striker nicht im Lieferumfang.', 'No cord, striker not included.'],
    ]);
  });
});

describe('set finder: a set without cord or without striker in the delivery is never the best set', () => {
  // Bug-out bag: the larger values rank first; "o" sets are without cord, "s" sets without striker in the delivery.
  const reihe5 = (angaben: Record<string, Angaben>) =>
    finde(
      Object.entries(angaben).map(([id, a], i) => set(id, { ...MITTE, gesamt: 30 - i, ...a })),
      auswahl('fluchtrucksack'),
      'de',
      [],
    );

  it('makes the first other set the best one; the rest keep their order as at most two alternatives', () => {
    const e = reihe5({ o: { keineSchnur: true }, a: {}, b: {}, c: {} });
    expect(reihe(e)).toEqual(['a', 'o', 'b']);
    // At most three advantages for the best set, two for the set moved down among the alternatives.
    expect(e.passt!.vorteile.length).toBeLessThanOrEqual(3);
    expect(e.alternativen.map((x) => x.vorteile.length <= 2)).toEqual([true, true]);
  });

  it('does the same for a set with cord whose striker is not part of the delivery, and for two such sets', () => {
    expect(reihe(reihe5({ s: { ohneStriker: true }, a: {}, b: {} }))).toEqual(['a', 's', 'b']);
    expect(reihe(reihe5({ o: { keineSchnur: true }, s: { ohneStriker: true }, a: {}, b: {} }))).toEqual([
      'a',
      'o',
      's',
    ]);
  });

  it('changes nothing when such a set is not first', () => {
    expect(reihe(reihe5({ a: {}, o: { keineSchnur: true }, b: {} }))).toEqual(['a', 'o', 'b']);
  });

  it('shows the first one as the result anyway when every set that meets the filters is of that kind', () => {
    const e = reihe5({ o: { keineSchnur: true }, s: { keineSchnur: true, ohneStriker: true } });
    expect(reihe(e)).toEqual(['o', 's']);
    expect([e.passt?.ohneSchnur, e.anzahl]).toEqual([true, 2]);
  });
});

describe('set finder: the gas stove shows the hardness instead of places', () => {
  it('gives each set the line "hard ferro rod (my assessment)" and no places; the other purposes keep their places', () => {
    const sets = [
      set('h1', { ...MITTE, hart: true, gesamt: 30 }),
      set('h2', { ...MITTE, hart: true, gesamt: 8, griff: 1, grifflaenge: 1, durchmesser: 1 }),
      set('w', { ...MITTE, gesamt: 20 }),
    ];
    const camping = finde(sets, auswahl('camping'), 'de', []);
    expect([camping.passt!, ...camping.alternativen].map((t) => [t.id, t.harterFeuerstahl, t.vorteile])).toEqual([
      ['h1', true, []],
      ['h2', true, []],
    ]);
    const handschuhe = finde(sets, auswahl('handschuhe'), 'de', []);
    const treffer = [handschuhe.passt!, ...handschuhe.alternativen];
    expect(treffer.map((t) => t.harterFeuerstahl)).toEqual([false, false, false]);
    // Places as for any other purpose ("h2": last of three everywhere, two of them as an alternative); the best-place
    // fallback: "shows the best place once when no value of the purpose is on place 1 to 3".
    expect(treffer.find((t) => t.id === 'h2')!.vorteile.map((v) => v.platz)).toEqual([3, 3]);
  });
});

// ---------- Another striker from 15, and the sets that are only an alternative (operator, 1 January 2027) ----------

describe('set finder: the Silent Bushcraft XXXL with the Wildo striker from 15 (operator 1 January 2027)', () => {
  const SILENT_ID = ROH.find((s) => s.name.de === ANDERER_STRIKER_AB_15.set)!.id;

  it('set-regeln.json names the set, the striker and the names as the operator decided, written out, under the key of the age from 15; nothing else', () => {
    expect(ANDERER_STRIKER_AB_ALTER).toBe(15);
    // the key names the age of the decision; no key of another age is left
    expect(Object.keys(regeln).filter((k) => k.startsWith('anderer_striker_'))).toEqual([
      `anderer_striker_ab_${ANDERER_STRIKER_AB_ALTER}`,
    ]);
    expect(regeln.anderer_striker_ab_15).toEqual([
      {
        set: ANDERER_STRIKER_AB_15.set,
        striker: ANDERER_STRIKER_AB_15.striker,
        name: ANDERER_STRIKER_AB_15.name.de,
        name_en: ANDERER_STRIKER_AB_15.name.en,
      },
    ]);
    // the striker is a measured product file, not one of the 13 sets: no new set, no new measurements
    expect(ROH).toHaveLength(13);
    expect(ROH.map((s) => s.id)).not.toContain(ANDERER_STRIKER_AB_15.striker);
  });

  it.each(SPRACHEN)(
    '%s: finderSets() gives exactly that set the measured Wildo striker from 15, with its name and the rating for left-handers of its edges; its own striker stays',
    (sprache) => {
      const sets = finderSets(produkteAusDateien(), sprache);
      const mit = sets.filter((s) => s.ab15);
      expect(mit.map((s) => s.id)).toEqual([SILENT_ID]);
      const silent = mit[0];
      const wildo = produkteAusDateien().find((p) => p.id === ANDERER_STRIKER_AB_15.striker)!;
      expect(silent.ab15!.name).toBe(ANDERER_STRIKER_AB_15.name[sprache]);
      expect(silent.ab15!.striker.id).toBe(ANDERER_STRIKER_AB_15.striker);
      // the values of the striker as measured, nothing of its own
      expect(silent.ab15!.striker.m.nutzbarer_griff_cm).toBe(wildo.data.messungen?.nutzbarer_griff_cm);
      expect(silent.ab15!.striker.m.scharfe_kanten).toBe(wildo.data.messungen?.scharfe_kanten);
      expect(silent.ab15!.linkshaender).toBe(
        (wildo.data.messungen?.scharfe_kanten ?? 0) >= LINKSHAENDER_MIN_KANTEN ? 'ja' : 'ungeprueft',
      );
      // under its own name with the Sharpal otherwise: the comparison page keeps it
      expect(silent.name).toBe(ROH.find((s) => s.id === SILENT_ID)!.name[sprache]);
      expect(silent.striker.id).toBe('striker-sharpal-129n');
      // control: the exchange changes a value the finder ranks (the handle of the Sharpal is not that of the Wildo)
      expect(silent.ab15!.striker.m.nutzbarer_griff_cm).not.toBe(silent.striker.m.nutzbarer_griff_cm);
    },
  );

  it.each(SPRACHEN)(
    '%s: in every result the set stands with the Sharpal up to 14 and with the Wildo from 15, as one of the same 13 sets (places "von 13" at most)',
    (sprache) => {
      const ergebnisse = alleErgebnisse(finderSets(produkteAusDateien(), sprache), sprache);
      const namen = ergebnisse.flatMap((e) =>
        [e.passt, ...e.alternativen]
          .filter((t) => t?.id === SILENT_ID)
          .map((t) => [schluesselVon(e), t!.name, t!.andererStriker ?? false]),
      );
      const soll = ergebnisse.flatMap((e) =>
        [e.passt, ...e.alternativen]
          .filter((t) => t?.id === SILENT_ID)
          .map(() => {
            const gross = altersstufe(e.auswahl.alter).von >= ANDERER_STRIKER_AB_ALTER;
            return [
              schluesselVon(e),
              gross ? ANDERER_STRIKER_AB_15.name[sprache] : ROH.find((s) => s.id === SILENT_ID)!.name[sprache],
              gross,
            ];
          }),
      );
      expect(namen).toEqual(soll);
      // control: both names are shown, on both sides of the boundary (12 to 14 with the Sharpal, 15 to 17 with the Wildo)
      expect(new Set(namen.map((n) => n[2])), 'with the Sharpal and with the Wildo').toEqual(new Set([true, false]));
      const gruppe = (alter: Alter) => namen.filter((n) => String(n[0]).startsWith(`${alter}|`)).map((n) => n[2]);
      expect(gruppe('12-14'), '12 to 14').toContain(false);
      expect(gruppe('12-14'), '12 to 14').not.toContain(true);
      expect(gruppe('15-17'), '15 to 17').toContain(true);
      expect(gruppe('15-17'), '15 to 17').not.toContain(false);
      // never more than 13 sets ranked
      const von = ergebnisse.flatMap((e) =>
        [e.passt, ...e.alternativen].flatMap((t) => t?.vorteile ?? []).map((v) => v.von),
      );
      expect(Math.max(...von), 'the largest "von n"').toBe(13);
      // no other set carries a name of another striker
      for (const e of ergebnisse)
        for (const t of [e.passt, ...e.alternativen].filter((x) => x && x.id !== SILENT_ID))
          expect(t!.andererStriker, `${schluesselVon(e)}: ${t!.id}`).toBeUndefined();
    },
  );

  // Synthetic: "tausch" has the best striker handle of its own and the worst with its striker from 15.
  const mitTausch = (angaben: Angaben, tausch: { griff?: number; kanten?: number; links?: boolean }) => {
    const s = set('tausch', { ...MITTE, name: 'Tausch', ...angaben });
    s.ab15 = {
      name: 'Tausch + Anderer',
      striker: {
        id: 'striker-anderer',
        name: 'Anderer',
        m: { nutzbarer_griff_cm: tausch.griff, scharfe_kanten: tausch.kanten },
      },
      linkshaender: tausch.links ? 'ja' : 'ungeprueft',
    } as FinderSet['ab15'];
    return s;
  };
  const andere = () => [
    set('a', { ...MITTE, griff: 5 }),
    set('b', { ...MITTE, griff: 4 }),
    set('c', { ...MITTE, griff: 3 }),
  ];

  it('computes the places with the other striker from 15 only: its handle, the places of the others, "von n" unchanged; the name and the mark of the other striker from 15 only', () => {
    // x, y, z (never offered) are ahead in the other values of gloves, so the handle is the one advantage shown
    const vorn = ['x', 'y', 'z'].map((id) => set(id, { ...MITTE, griff: 0.5, grifflaenge: 20, durchmesser: 20 }));
    const sets = [mitTausch({ griff: 9 }, { griff: 1, kanten: KANTEN_MIN }), ...andere(), ...vorn];
    const aus = ['x', 'y', 'z'];
    const griff = (e: Ergebnis) =>
      Object.fromEntries(
        [e.passt!, ...e.alternativen].map((t) => [
          t.id,
          t.vorteile.filter((v) => v.wert === 'griff').map((v) => [v.platz, v.von]),
        ]),
      );
    // up to 14 (the group 12 to 14, the last one before the boundary): its own striker
    const unter = finde(sets, auswahl('handschuhe', '12-14'), 'de', aus);
    expect(reihe(unter)).toEqual(['tausch', 'a', 'b']);
    expect(unter.passt).toEqual(expect.objectContaining({ name: 'Tausch' }));
    expect(unter.passt!.andererStriker).toBeUndefined();
    expect(griff(unter)).toEqual({ tausch: [[1, 7]], a: [[2, 7]], b: [[3, 7]] });
    // from 15: the group 15 to 17 (the first one from the boundary, still under 18) as the group from 18
    for (const alter of ['15-17', 'ab18'] as const) {
      const ab = finde(sets, auswahl('handschuhe', alter), 'de', aus);
      expect(reihe(ab), alter).toEqual(['a', 'b', 'c']);
      expect(griff(ab), alter).toEqual({ a: [[1, 7]], b: [[2, 7]], c: [[3, 7]] });
    }
    // the four sets offered, the one exchanged last, under the other name and with its mark
    expect(ganzeReihenfolge(sets, auswahl('handschuhe'), 'de').filter((id) => !aus.includes(id))).toEqual([
      'a',
      'b',
      'c',
      'tausch',
    ]);
    const letzte = finde(sets, auswahl('handschuhe'), 'de', [...aus, 'a', 'b', 'c']);
    expect(letzte.passt).toEqual(
      expect.objectContaining({ id: 'tausch', name: 'Tausch + Anderer', andererStriker: true }),
    );
    expect(letzte.passt!.vorteile).toEqual([expect.objectContaining({ wert: 'griff', platz: 4, von: 7 })]);
  });

  it('filters by the edges and the rating for left-handers of the other striker from 15 (15 to 17: the edges rule under 18 with the other striker), by its own up to 14', () => {
    // its own striker: one edge, not for left-handers; the other: two edges, for left-handers
    const sets = [mitTausch({ kanten: 1, links: false }, { griff: 4, kanten: KANTEN_MIN, links: true }), ...andere()];
    const zeigt = (k: Kombination) => ganzeReihenfolge(sets, k, 'de').includes('tausch');
    expect(zeigt(auswahl('anfaenger')), 'from 18, beginners (edges)').toBe(true);
    expect(zeigt(auswahl('handschuhe', 'ab18', 'links')), 'from 18, left-handers').toBe(true);
    expect(zeigt(auswahl('anfaenger', '15-17')), '15 to 17, beginners (edges)').toBe(true);
    expect(zeigt(auswahl('handschuhe', '15-17', 'rechts')), '15 to 17, the edges under 18').toBe(true);
    expect(zeigt(auswahl('handschuhe', '15-17', 'links')), '15 to 17, left-handers').toBe(true);
    expect(zeigt(auswahl('anfaenger', '12-14')), '12 to 14, beginners').toBe(false);
    expect(zeigt(auswahl('handschuhe', '12-14', 'rechts')), '12 to 14, the edges under 18').toBe(false);
    // and the other way round: a worse striker from 15 takes the set out there only
    const umgekehrt = [mitTausch({ kanten: 3, links: true }, { griff: 4, kanten: 1, links: false }), ...andere()];
    const zeigtUmgekehrt = (k: Kombination) => ganzeReihenfolge(umgekehrt, k, 'de').includes('tausch');
    expect(zeigtUmgekehrt(auswahl('anfaenger')), 'from 18').toBe(false);
    expect(zeigtUmgekehrt(auswahl('handschuhe', '15-17')), '15 to 17').toBe(false);
    expect(zeigtUmgekehrt(auswahl('handschuhe', '12-14')), '12 to 14').toBe(true);
    expect(zeigtUmgekehrt(auswahl('handschuhe', '12-14', 'links')), '12 to 14, left-handers').toBe(true);
  });

  it('keeps the notes of the set from 15: without cord and without striker in the delivery it is still never the best set', () => {
    const sets = [
      mitTausch({ griff: 1, keineSchnur: true, ohneStriker: true }, { griff: 9, kanten: KANTEN_MIN }),
      ...andere(),
    ];
    const e = finde(sets, auswahl('handschuhe'), 'de', []);
    expect(reihe(e)).toEqual(['a', 'tausch', 'b']);
    expect(e.alternativen[0]).toEqual(
      expect.objectContaining({ name: 'Tausch + Anderer', ohneSchnur: true, ohneStriker: true, andererStriker: true }),
    );
    expect(e.nurAlternative).toBe(true);
  });

  describe('the build stops on rule data that do not fit', () => {
    const REGELN = '../../src/data/set-regeln.json';
    afterEach(() => {
      vi.doUnmock(REGELN);
      vi.resetModules();
    });
    const mitTauschRegel = async (eintrag: Record<string, string>) => {
      vi.resetModules();
      vi.doMock(REGELN, () => ({ default: { ...regeln, anderer_striker_ab_15: [eintrag] } }));
      return import('../../src/lib/setfinder');
    };

    it('finderSets() on a striker from 15 without measurements, naming the striker', async () => {
      const modul = await mitTauschRegel({ ...regeln.anderer_striker_ab_15[0], striker: 'striker-gibt-es-nicht' });
      expect(() => modul.finderSets(produkteAusDateien(), 'de')).toThrow('"striker-gibt-es-nicht"');
    });

    it('pruefeRegeldaten() on a set from 15 that is not measured, naming it', async () => {
      const modul = await mitTauschRegel({
        ...regeln.anderer_striker_ab_15[0],
        set: 'Silent Bushcraft XXL + Sharpal 129N',
      });
      expect(() => modul.pruefeRegeldaten(produkteAusDateien())).toThrow('Silent Bushcraft XXL + Sharpal 129N');
    });
  });
});

describe('set finder: the sets that are only an alternative, named in the rule where one would be first (operator 1 January 2027)', () => {
  const reihe5 = (angaben: Record<string, Angaben>, alter: Alter = 'ab18') =>
    finde(
      Object.entries(angaben).map(([id, a], i) => set(id, { ...MITTE, gesamt: 30 - i, ...a })),
      auswahl('fluchtrucksack', alter),
      'de',
      [],
    );

  it('is set exactly where such a set is first by the order and another one is the best set', () => {
    expect(reihe5({ o: { keineSchnur: true }, a: {}, b: {} }).nurAlternative, 'no cord first').toBe(true);
    expect(reihe5({ s: { ohneStriker: true }, a: {}, b: {} }).nurAlternative, 'no striker first').toBe(true);
    expect(reihe5({ a: {}, o: { keineSchnur: true }, b: {} }).nurAlternative, 'such a set second').toBe(false);
    expect(reihe5({ a: {}, b: {}, c: {} }).nurAlternative, 'no such set').toBe(false);
    // every set of that kind: the first one is the best set, so it is no alternative
    expect(reihe5({ o: { keineSchnur: true }, s: { ohneStriker: true } }).nurAlternative, 'only such sets').toBe(false);
    // no set at all
    expect(reihe5({ k: { gesamt: 8 } }, '5-8').nurAlternative, 'no set').toBe(false);
  });

  it.each(SPRACHEN)(
    '%s: with the real data in 20 of the 40 combinations (the finding), each time the Silent Bushcraft set first by the order, for the bug-out bag and gloves only',
    (sprache) => {
      const ergebnisse = alleErgebnisse(finderSets(produkteAusDateien(), sprache), sprache);
      const mit = ergebnisse.filter((e) => e.nurAlternative);
      expect(mit.map(schluesselVon)).toEqual(
        KOMBINATIONEN.filter((k) => erwartung(ROH, k, sprache).nurAlternative).map(
          (k) => `${k.alter}|${k.hand}|${k.zweck}`,
        ),
      );
      expect(mit).toHaveLength(20);
      expect(new Set(mit.map((e) => e.auswahl.zweck))).toEqual(new Set(['fluchtrucksack', 'handschuhe']));
      for (const e of mit) {
        const soll = erwartung(ROH, e.auswahl as Kombination, sprache);
        expect(ROH.find((s) => s.id === soll.reihenfolge[0])!.name.de, schluesselVon(e)).toBe(OHNE_STRIKER_SETS[0]);
        // and it is shown, as the first alternative
        expect(e.alternativen[0]?.id, schluesselVon(e)).toBe(soll.reihenfolge[0]);
      }
    },
  );
});
