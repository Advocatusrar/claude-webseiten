// The expected result of the set finder (/set-finder/, /en/set-finder/) for each of its 40 combinations, computed here
// from the product files themselves (the JSON in src/content/produkte, read raw) by the operator's rules of 14 December
// 2026 as approved (outline of the set finder with the clarifications after the double check, which win over the first
// sections), with his changes of 18 and 25 December 2026. Never through src/lib/messdaten.ts or src/lib/setfinder.ts,
// which are under test: a wrong place, filter or order there must fail the tests, not become their expectation. Shared
// by the unit tests (tests/unit/setfinder*.test.ts) and the browser test (setfinder.spec.ts). Pure functions only.
//
// The rules, as the operator gave them:
// - Places are computed among ALL measured sets (13, "Bushmen Hardy XL, ab Werk" included), the larger value takes the
//   better place, equal values share it (1, 2, 2, 4); a set without the value has no place for it ("von n" counts only
//   the sets with the value, so the free cord length and the buffer are "of 12"). Only then the filters apply.
// - Order per purpose: the mean of the places of the values named for it, all equally weighted; a missing value counts
//   as the last place (the number of measured sets), as for the overall rank. Beginners (operator, 25 December 2026):
//   usable rod length, usable striker handle, cord buffer (before, the overall rod length). Gloves: usable striker
//   handle, usable handle length on the rod, rod diameter. Bug-out bag: overall rod length plus the values of gloves.
//   Gas stove: the overall rank (the five values of the product page: usable rod length, overall rod length, free cord
//   length, rod diameter, usable striker handle).
// - Tie, in this order: (a) for gloves and the bug-out bag only, a rod with a handle of its own (design
//   "separater-griff" or "buchenholzgriff") wins; (b) the better overall rank; (c) the name,
//   alphabetically in the language.
// - Filters (age groups since the operator's decision of 18 December 2026): each age group of the age calculator
//   (src/data/rechner.json: 5 to 8, 9 to 11, 12 to 14, 15 to 17, from 18; read raw through altersrechner.ts) only sets
//   whose rod is at least as long overall as the minimum length of that group (20, 15, 12, 9.5, 7.5 cm; compared in
//   hundredths of a cm, so 19.95 cm is not 20 cm); left-handers only linkshaender "ja" (striker with at least two sharp
//   edges); for the purpose "beginners" and for every age group under 18 (whatever the purpose; under 18 read from the
//   ages of the group, not from its key) only sets whose striker has at least two sharp edges by its own measurement
//   scharfe_kanten, a missing value does not pass (operator, 25 December 2026; the number written out here, KANTEN_MIN,
//   tests/unit/setfinder.test.ts checks src/data/set-regeln.json against it); the gas stove only the sets the operator
//   assessed as hard (14 December 2026: the Wildo Fire-Flash Pro Large and the Light My Fire Army, by name here, not
//   read from the files, whose harter_feuerstahl tests/unit/setfinder.test.ts checks against this list). "Bushmen Hardy
//   XL, ab Werk" is never offered.
// - Shown: the best set and up to two alternatives. A set without cord or without a striker in the delivery is never
//   the best set (operator's decision of 14 December 2026): the first other set in the order is, the rest keep their
//   order as alternatives (such sets included), at most two; only if every set that meets the filters is of that kind,
//   the first one is the best set anyway. Advantages: the values of the purpose on place 1 to 3, best place first, at
//   most three for the best set and two per alternative; a set with none of them on place 1 to 3 shows its best place.
//   For the gas stove no places at all, only the line "hard ferro rod (my assessment)" (decision of 14 December 2026).
//   A set without cord (cord measurement "keine-schnur") carries the note "no cord", a set whose striker is
//   not part of the delivery (operator's decision of 11 December 2026, by name here: the Silent Bushcraft XXXL with the
//   stand-in Sharpal 129N) "striker not included"; the Silent Bushcraft set has both.
// - The addition to the cord buffer (always calculated, never checked in practice): "calculated, not yet checked in
//   practice"; where the buffer of the set rests on an assumed striker extension (`striker_verlaengerung_annahme: true`
//   in the set's measurements, today the Ours Furtif XL with the Wildo striker) instead "calculated, assumption", as on
//   the card of the set (operator, 31 December 2026; read from the flag, not from the name of the set).
// - Link: the product page where the operator has released it in the language (noindex: false), otherwise the row of
//   the set in the comparison table.
// - Another striker from 15 (operator, 1 January 2027; ANDERER_STRIKER_AB_15 and ANDERER_STRIKER_AB_ALTER below,
//   written out): the Silent Bushcraft XXXL set is too soft for the Sharpal 129N, so from 15 (age groups whose youngest
//   age is 15 or more, read from their ages: today 15 to 17 and from 18) it is named
//   „Silent Bushcraft XXXL + Wildo-Striker“ / "Silent Bushcraft XXXL + Wildo striker" and computed with the measured
//   values of the Wildo striker (its usable handle and its sharp edges, read raw from that striker's file; the rating
//   for left-handers then follows those edges by the limit above). It stays the same one of the 13 sets: its id, its
//   link, its rod, its cord (none) and its note "no cord, striker not included" stay; the places of all sets are
//   computed with it exchanged, so "von 13" stays. Up to 14 it stays as measured, with the Sharpal. From 15 to 17 the
//   edges rule of the groups under 18 reads the edges of the Wildo striker.
// - "Only as an alternative" (operator, 1 January 2027): the rule sentence ends with „Sets ohne Schnur oder ohne
//   mitgelieferten Striker zeige ich nur als Alternative.“ exactly where a set without cord or without a striker in the
//   delivery would be first by the order but is not the best set (`nurAlternative`), never elsewhere.
// - The notes on the striker (operator, 1 January 2027, the wording in the tests of the page): the Silent Bushcraft set
//   up to 14 (with the Sharpal) the note that its rod is actually too soft for this striker, still recommended for
//   children and teenagers up to 14; from 15 (with the Wildo) since 2 January 2027 the note that the Wildo striker
//   only comes in the set Wildo Fire-Flash Pro Large (`nurImSet`; before, none); the same note, in every age group, the
//   Ours Furtif XL + Wildo-Striker, a combination with that striker (operator, 2 January 2027; by name here,
//   NUR_IM_SET_SETS); the Outdoor Ninja The Legend XXXL and the Ödland XXL 20 cm the note on their striker with one
//   sharp edge (by name here, STRIKER_HINWEIS_SETS); no other set.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ALTERSGRUPPEN, HOECHSTES_ALTER } from './altersrechner';
import type { Sprache } from './hilfen';
import { produkttexteAusQuellen } from './produktquellen';

/** The values the set finder ranks. */
export type Wert = 'gesamt' | 'nutzbar' | 'schnur' | 'durchmesser' | 'griff' | 'puffer' | 'grifflaenge';
/**
 * The values of the age dropdown, written out (operator's decision of 18 December 2026: the age groups of the age
 * calculator, the start value from 18); ALTERSSTUFEN reads the ages and minimum lengths behind them from the data.
 */
export const ALTER_WERTE = ['5-8', '9-11', '12-14', '15-17', 'ab18'] as const;
export type Alter = (typeof ALTER_WERTE)[number];
export type Hand = 'rechts' | 'links';
export type Zweck = 'anfaenger' | 'fluchtrucksack' | 'handschuhe' | 'camping';

/** The five values of the overall rank (the table "Plätze je Messwert" of the product page). */
export const GESAMTPLATZ_WERTE: readonly Wert[] = ['nutzbar', 'gesamt', 'schnur', 'durchmesser', 'griff'];

/** The values of each purpose, written out from the approved outline. */
export const ZWECK_WERTE: Record<Zweck, readonly Wert[]> = {
  // operator, 25 December 2026: the usable rod length instead of the overall rod length
  anfaenger: ['nutzbar', 'griff', 'puffer'],
  fluchtrucksack: ['gesamt', 'griff', 'grifflaenge', 'durchmesser'],
  handschuhe: ['griff', 'grifflaenge', 'durchmesser'],
  camping: GESAMTPLATZ_WERTE,
};

/** The purposes where a rod with a handle of its own wins a tie first (clarification 2a). */
export const GRIFF_ZWECKE: readonly Zweck[] = ['fluchtrucksack', 'handschuhe'];
export const EIGENER_GRIFF = ['separater-griff', 'buchenholzgriff'];

/** The sets the operator assessed as hard (14 December 2026), by name, and the set never offered. */
export const HARTE_SETS = ['Wildo Fire-Flash Pro Large', 'Light My Fire Army'];
export const NICHT_ANGEBOTEN = 'Bushmen Hardy XL, ab Werk';
/** The sets whose striker is only a stand-in, not part of the delivery (operator's decision of 11 December 2026). */
export const OHNE_STRIKER_SETS = ['Silent Bushcraft XXXL + Sharpal 129N'];
/**
 * The limits of the two ratings of the operator (decision of 13 December 2026): the label "for children" of a set (from
 * 20 cm, from 5 years; no filter of the set finder since 18 December 2026), left-handers.
 */
export const KINDER_MIN_CM = 20;
export const LINKSHAENDER_MIN_KANTEN = 2;
/**
 * The sharp edges the striker needs for beginners and for every age group under 18, whatever the purpose (operator,
 * 25 December 2026), written out.
 */
export const KANTEN_MIN = 2;

/**
 * The operator's decision of 1 January 2027, written out (tests/unit/setfinder.test.ts checks
 * `anderer_striker_ab_15` of src/data/set-regeln.json against it): from 15 (ANDERER_STRIKER_AB_ALTER) this set (by its
 * name in the product file) gets the striker of this product file, and this name.
 */
export const ANDERER_STRIKER_AB_15 = {
  set: 'Silent Bushcraft XXXL + Sharpal 129N',
  striker: 'striker-wildo-fire-flash-pro-large',
  name: { de: 'Silent Bushcraft XXXL + Wildo-Striker', en: 'Silent Bushcraft XXXL + Wildo striker' },
} as const;

/**
 * The kinds of note on the striker of a set in the set finder (operator, 1 January 2027; `nurImSet`, where to get the
 * other striker from 15, of 2 January 2027).
 */
export type StrikerHinweis = 'zuWeich' | 'eineKante' | 'nurImSet';
/** The sets with the note on their striker with one sharp edge in the set finder, by name (operator, 1 January 2027). */
export const STRIKER_HINWEIS_SETS = ['Outdoor Ninja The Legend XXXL', 'Ödland XXL 20 cm'];
/**
 * The sets measured with the Wildo striker that do not come with it, by name: the note `nurImSet` in every result that
 * shows them, whatever the age (operator, 2 January 2027).
 */
export const NUR_IM_SET_SETS = ['Ours Furtif XL + Wildo-Striker'];

/**
 * The youngest age with the other striker (operator, 1 January 2027: the Wildo striker from 15, the Sharpal 129N up to
 * 14), written out.
 */
export const ANDERER_STRIKER_AB_ALTER = 15;
/** Whether an age group gets the other striker: its youngest age (src/data/rechner.json, not its key) from 15. */
export const ab15 = (alter: Alter): boolean => altersstufe(alter).von >= ANDERER_STRIKER_AB_ALTER;

export interface Altersstufe {
  alter: Alter;
  von: number;
  bis: number;
  /** Minimum overall length of the rod in mm (`laenge_mm.min` of the group in src/data/rechner.json). */
  mindestMm: number;
}

/**
 * The age stages of the set finder: the groups of the age calculator in the order of the data, each keyed like the page
 * ("5-8"; the group reaching the highest age "ab18"). The keys come from the ages of the data; setfinder.test.ts checks
 * that they are ALTER_WERTE.
 */
export const ALTERSSTUFEN: Altersstufe[] = ALTERSGRUPPEN.map((g) => ({
  alter: (g.bis >= HOECHSTES_ALTER ? `ab${g.von}` : `${g.von}-${g.bis}`) as Alter,
  von: g.von,
  bis: g.bis,
  mindestMm: g.laenge_mm.min,
}));

/** The stage of a value of the dropdown; throws for a value the data do not have. */
export function altersstufe(alter: Alter): Altersstufe {
  const stufe = ALTERSSTUFEN.find((x) => x.alter === alter);
  if (!stufe) throw new Error(`no age group ${alter} in src/data/rechner.json`);
  return stufe;
}

/** Whether the rod of a set is long enough for an age stage: overall length in hundredths of a cm against the mm. */
export const langGenug = (gesamtlaengeCm: number | undefined, alter: Alter): boolean =>
  gesamtlaengeCm !== undefined && Math.round(gesamtlaengeCm * 100) >= altersstufe(alter).mindestMm * 10;

/**
 * Whether the edge rule of 25 December 2026 applies to a combination: the purpose "beginners", or an age group under 18
 * (by its ages in src/data/rechner.json).
 */
export const kantenRegel = (k: Kombination): boolean => k.zweck === 'anfaenger' || altersstufe(k.alter).von < 18;

/** Whether a striker passes the edge rule: its measured number of sharp edges, a missing one does not pass. */
export const scharfGenug = (scharfeKanten: number | undefined): boolean =>
  scharfeKanten !== undefined && scharfeKanten >= KANTEN_MIN;

/** The choices as the page names them (approved outline, "Dropdowns", and clarification 9), German and English. */
export const AUSWAHL_TEXTE: Record<
  Sprache,
  { alter: Record<Alter, string>; hand: Record<Hand, string>; zweck: Record<Zweck, string> }
> = {
  de: {
    // "5 bis 8 Jahre" … "15 bis 17 Jahre", "ab 18 Jahren": the ages from the data, as the age calculator names them
    alter: Object.fromEntries(
      ALTER_WERTE.map((a) => {
        const { von, bis } = altersstufe(a);
        return [a, a.startsWith('ab') ? `ab ${von} Jahren` : `${von} bis ${bis} Jahre`];
      }),
    ) as Record<Alter, string>,
    hand: { rechts: 'Rechtshänder', links: 'Linkshänder' },
    zweck: {
      anfaenger: 'Für Anfänger',
      fluchtrucksack: 'Für den Fluchtrucksack (Bug-out-Bag)',
      handschuhe: 'Für Nutzung mit Handschuhen',
      camping: 'Für den Gaskocher beim Camping',
    },
  },
  // docs/glossar.md, "Set-Finder" ("age" before the number, as in "from age 5"; translation check of 14 December 2026).
  en: {
    alter: Object.fromEntries(
      ALTER_WERTE.map((a) => {
        const { von, bis } = altersstufe(a);
        return [a, a.startsWith('ab') ? `Age ${von} and over` : `Age ${von} to ${bis}`];
      }),
    ) as Record<Alter, string>,
    hand: { rechts: 'Right-hander', links: 'Left-hander' },
    zweck: {
      anfaenger: 'For beginners',
      fluchtrucksack: 'For the bug-out bag',
      handschuhe: 'For use with gloves',
      camping: 'For the camping gas stove',
    },
  },
};

/** The labels of the three dropdowns (outline "Aufbau der Seite", item 2; docs/glossar.md). */
export const FELD_TEXTE: Record<Sprache, { alter: string; hand: string; zweck: string }> = {
  de: { alter: 'Altersgruppe', hand: 'Hand', zweck: 'Anwendungszweck' },
  en: { alter: 'Age group', hand: 'Hand', zweck: 'Purpose' },
};

/** The start values (clarification 8; the age group from 18 since 18 December 2026). */
export const START = { alter: 'ab18', hand: 'rechts', zweck: 'anfaenger' } as const satisfies {
  alter: Alter;
  hand: Hand;
  zweck: Zweck;
};

export interface Kombination {
  alter: Alter;
  hand: Hand;
  zweck: Zweck;
}

/** All 40 combinations (5 age groups x 2 hands x 4 purposes). */
export const KOMBINATIONEN: readonly Kombination[] = ALTER_WERTE.flatMap((alter) =>
  (['rechts', 'links'] as const).flatMap((hand) =>
    (['anfaenger', 'fluchtrucksack', 'handschuhe', 'camping'] as const).map((zweck) => ({ alter, hand, zweck })),
  ),
);

/** A measured set as the files hold it. */
export interface RohSet {
  id: string;
  name: Record<Sprache, string>;
  werte: Record<Wert, number | undefined>;
  bauart: string | undefined;
  kinderfreundlich: string;
  linkshaender: string;
  harterFeuerstahl: string;
  /** Overall rod length and sharp edges of the striker, the measurements behind the two ratings. */
  gesamtlaengeCm: number | undefined;
  scharfeKanten: number | undefined;
  /** No cord (cord measurement "keine-schnur"). */
  ohneSchnur: boolean;
  /** The striker is not part of the delivery (by name, OHNE_STRIKER_SETS). */
  ohneStriker: boolean;
  /** The buffer rests on an assumed striker extension (`striker_verlaengerung_annahme: true` in the measurements). */
  pufferAnnahme: boolean;
  /**
   * What replaces its values from 15 (ANDERER_STRIKER_AB_15, only that set): the name, the usable handle and the sharp
   * edges of the other striker (read raw from its file), the rating for left-handers they give.
   */
  ab15?: {
    name: Record<Sprache, string>;
    griff: number | undefined;
    scharfeKanten: number | undefined;
    linkshaender: string;
  };
}

type Json = Record<string, unknown>;
const ORDNER = new URL('../../src/content/produkte/', import.meta.url);
const zahl = (x: unknown) => (typeof x === 'number' ? x : undefined);

/** The measured sets of the product files, with their rod and striker, sorted by id. */
export function rohSets(ordner: URL = ORDNER): RohSet[] {
  const dateien = readdirSync(fileURLToPath(ordner)).filter((d) => d.endsWith('.json') && !d.startsWith('_'));
  const lies = (id: string) => JSON.parse(readFileSync(new URL(`${id}.json`, ordner), 'utf8')) as Json;
  return dateien
    .map((d) => ({ id: d.replace(/\.json$/, ''), p: lies(d.replace(/\.json$/, '')) }))
    .filter(({ p }) => p.kategorie === 'set' && p.messungen)
    .sort((a, b) => (a.id < b.id ? -1 : 1))
    .map(({ id, p }) => {
      const m = p.messungen as Json;
      const stab = lies(String(m.stab)).messungen as Json;
      const striker = lies(String(m.striker)).messungen as Json;
      const anderer =
        p.name === ANDERER_STRIKER_AB_15.set
          ? (lies(ANDERER_STRIKER_AB_15.striker).messungen as Json | undefined)
          : undefined;
      if (p.name === ANDERER_STRIKER_AB_15.set && !anderer)
        throw new Error(`${ANDERER_STRIKER_AB_15.striker}: no measurements for the striker from 15`);
      return {
        ...(anderer && {
          ab15: {
            name: { ...ANDERER_STRIKER_AB_15.name },
            griff: zahl(anderer.nutzbarer_griff_cm),
            scharfeKanten: zahl(anderer.scharfe_kanten),
            linkshaender: (zahl(anderer.scharfe_kanten) ?? 0) >= LINKSHAENDER_MIN_KANTEN ? 'ja' : 'ungeprueft',
          },
        }),
        id,
        name: { de: String(p.name), en: String(p.name_en ?? p.name) },
        werte: {
          gesamt: zahl(stab.gesamtlaenge_cm),
          nutzbar: zahl(stab.nutzbare_stablaenge_cm),
          schnur: zahl(m.freie_laenge_cm),
          durchmesser: zahl(stab.durchmesser_mm),
          griff: zahl(striker.nutzbarer_griff_cm),
          puffer: zahl(m.puffer_cm),
          grifflaenge: zahl(stab.nutzbare_grifflaenge_cm),
        },
        bauart: typeof stab.bauart === 'string' ? stab.bauart : undefined,
        kinderfreundlich: String(p.kinderfreundlich ?? 'ungeprueft'),
        linkshaender: String(p.linkshaender ?? 'ungeprueft'),
        harterFeuerstahl: String(p.harter_feuerstahl ?? 'ungeprueft'),
        gesamtlaengeCm: zahl(stab.gesamtlaenge_cm),
        scharfeKanten: zahl(striker.scharfe_kanten),
        ohneSchnur: m.schnurmessung === 'keine-schnur',
        ohneStriker: OHNE_STRIKER_SETS.includes(String(p.name)),
        pufferAnnahme: m.striker_verlaengerung_annahme === true,
      };
    });
}

/**
 * The sets as the set finder computes them for an age group: from 15 a set with `ab15` carries the name, handle, edges
 * and rating for left-handers of its other striker (the same row: id, rod, cord and notes stay); up to 14 as measured.
 */
export function fuerAlter(sets: readonly RohSet[], alter: Alter): RohSet[] {
  if (!ab15(alter)) return [...sets];
  return sets.map((s) =>
    s.ab15
      ? {
          ...s,
          name: s.ab15.name,
          werte: { ...s.werte, griff: s.ab15.griff },
          scharfeKanten: s.ab15.scharfeKanten,
          linkshaender: s.ab15.linkshaender,
        }
      : s,
  );
}

export interface Platz {
  platz: number;
  von: number;
}

/** Places of every set for one value among all `sets`: 1 plus the number of sets with a larger value (to 0.01). */
export function plaetze(sets: readonly RohSet[], wert: Wert): Map<string, Platz> {
  const mit = sets.flatMap((s) => {
    const w = s.werte[wert];
    return w === undefined ? [] : [{ id: s.id, w: Math.round(w * 100) }];
  });
  return new Map(mit.map(({ id, w }) => [id, { platz: 1 + mit.filter((x) => x.w > w).length, von: mit.length }]));
}

export interface ErwarteterVorteil extends Platz {
  wert: Wert;
}

export interface ErwarteterTreffer {
  id: string;
  name: Record<Sprache, string>;
  /** The values of the purpose on place 1 to 3, best place first; or the best place if there is none. */
  kandidaten: ErwarteterVorteil[];
  /** How many advantages the box shows: at most three for the best set, two per alternative. */
  anzahlVorteile: number;
  /** The places the advantages shown have, in order. */
  vorteilPlaetze: number[];
  /** Gas stove: the line "hard ferro rod (my assessment)" instead of places. */
  haerte: boolean;
  ohneSchnur: boolean;
  ohneStriker: boolean;
  /** Its buffer rests on an assumed striker extension: "calculated, assumption" instead of the usual addition. */
  pufferAnnahme: boolean;
  /** Shown with another striker than in its product file (from 15, ANDERER_STRIKER_AB_15). */
  andererStriker: boolean;
  /** The note on its striker, if it has one here (operator, 1 January 2027). */
  strikerHinweis: StrikerHinweis | undefined;
}

export interface Erwartung extends Kombination {
  /** Sets that meet the filters (and are offered). */
  anzahl: number;
  /** Every such set in order. */
  reihenfolge: string[];
  /**
   * What the finder shows when the sets already shown are left out again and again (best set and alternatives of each
   * round, one after the other): every set that meets the filters, in the order of the rounds.
   */
  runden: string[];
  /** The best set and up to two alternatives. */
  treffer: ErwarteterTreffer[];
  /**
   * A set without cord or without a striker in the delivery is first in the order but not the best set: the rule
   * sentence ends with the sentence on such sets (operator, 1 January 2027).
   */
  nurAlternative: boolean;
}

/** The expected result of one combination in a language (the language only matters for the last tie-break). */
export function erwartung(gemessen: readonly RohSet[], k: Kombination, sprache: Sprache): Erwartung {
  // from 15 the other striker of a set, before the places (the same 13 rows)
  const sets = fuerAlter(gemessen, k.alter);
  const letzter = sets.length;
  const alleWerte: Wert[] = ['gesamt', 'nutzbar', 'schnur', 'durchmesser', 'griff', 'puffer', 'grifflaenge'];
  const p = Object.fromEntries(alleWerte.map((w) => [w, plaetze(sets, w)])) as Record<Wert, Map<string, Platz>>;
  const summe = (s: RohSet, werte: readonly Wert[]) =>
    werte.reduce((a, w) => a + (p[w].get(s.id)?.platz ?? letzter), 0);
  // Overall rank: place of the mean of the five places among all sets (the same count for all: compare the sums).
  const gesamtSumme = new Map(sets.map((s) => [s.id, summe(s, GESAMTPLATZ_WERTE)]));
  const gesamtplatz = (s: RohSet) => 1 + sets.filter((x) => gesamtSumme.get(x.id)! < gesamtSumme.get(s.id)!).length;
  const eigenerGriff = (s: RohSet) =>
    GRIFF_ZWECKE.includes(k.zweck) && EIGENER_GRIFF.includes(s.bauart ?? '') ? 0 : 1;
  const werte = ZWECK_WERTE[k.zweck];

  const geeignet = sets.filter(
    (s) =>
      s.name.de !== NICHT_ANGEBOTEN &&
      langGenug(s.gesamtlaengeCm, k.alter) &&
      (k.hand !== 'links' || s.linkshaender === 'ja') &&
      (!kantenRegel(k) || scharfGenug(s.scharfeKanten)) &&
      (k.zweck !== 'camping' || HARTE_SETS.includes(s.name.de)),
  );
  const geordnet = [...geeignet].sort(
    (a, b) =>
      summe(a, werte) - summe(b, werte) ||
      eigenerGriff(a) - eigenerGriff(b) ||
      gesamtplatz(a) - gesamtplatz(b) ||
      a.name[sprache].localeCompare(b.name[sprache], sprache === 'en' ? 'en-GB' : 'de'),
  );
  const treffer = gezeigt(geordnet).map((s, i): ErwarteterTreffer => {
    const alle = werte.flatMap((w): ErwarteterVorteil[] => {
      const x = p[w].get(s.id);
      return x ? [{ wert: w, ...x }] : [];
    });
    const sortiert = [...alle].sort((a, b) => a.platz - b.platz);
    const vorn = sortiert.filter((v) => v.platz <= 3);
    // No value on place 1 to 3: the best place, once (any of the values that share it).
    const kandidaten = vorn.length > 0 ? vorn : sortiert.filter((v) => v.platz === sortiert[0]?.platz);
    const anzahlVorteile =
      k.zweck === 'camping'
        ? 0
        : vorn.length > 0
          ? Math.min(vorn.length, i === 0 ? 3 : 2)
          : Math.min(sortiert.length, 1);
    return {
      id: s.id,
      name: s.name,
      kandidaten: k.zweck === 'camping' ? [] : kandidaten,
      anzahlVorteile,
      vorteilPlaetze: kandidaten.slice(0, anzahlVorteile).map((v) => v.platz),
      haerte: k.zweck === 'camping' && HARTE_SETS.includes(s.name.de),
      ohneSchnur: s.ohneSchnur,
      ohneStriker: s.ohneStriker,
      pufferAnnahme: s.pufferAnnahme,
      andererStriker: ab15(k.alter) && s.ab15 !== undefined,
      strikerHinweis:
        ab15(k.alter) && s.ab15 !== undefined
          ? 'nurImSet'
          : s.name.de === ANDERER_STRIKER_AB_15.set
            ? 'zuWeich'
            : STRIKER_HINWEIS_SETS.includes(s.name.de)
              ? 'eineKante'
              : NUR_IM_SET_SETS.includes(s.name.de)
                ? 'nurImSet'
                : undefined,
    };
  });
  const runden: string[] = [];
  for (let rest = geordnet; rest.length > 0;) {
    const runde = gezeigt(rest);
    runden.push(...runde.map((s) => s.id));
    rest = rest.filter((s) => !runde.includes(s));
  }
  return {
    ...k,
    anzahl: geordnet.length,
    reihenfolge: geordnet.map((s) => s.id),
    runden,
    treffer,
    nurAlternative: treffer.length > 0 && treffer[0].id !== geordnet[0].id,
  };
}

/**
 * The sets shown for sets in order: the best set, then up to two alternatives. A set without cord or without a striker
 * in the delivery is never the best set; the first other one is, unless there is none.
 */
function gezeigt(geordnet: readonly RohSet[]): RohSet[] {
  const nurAlternative = (s: RohSet) => s.ohneSchnur || s.ohneStriker;
  const erster = geordnet.find((s) => !nurAlternative(s)) ?? geordnet[0];
  if (!erster) return [];
  return [erster, ...geordnet.filter((s) => s !== erster).slice(0, 2)];
}

/** The key the page and the script use for a combination ("ab18|rechts|anfaenger"). */
export const kombiSchluessel = (k: Kombination) => `${k.alter}|${k.hand}|${k.zweck}`;

/**
 * Where the name of a set links in a language, path without base: its product page if the operator has released it in
 * that language (noindex: false in its product text), otherwise its row in the comparison table (id = product id).
 */
export function setLinks(sprache: Sprache, sets: readonly RohSet[] = rohSets()): Record<string, string> {
  const frei = new Map(
    produkttexteAusQuellen(sprache)
      .filter((t) => !t.noindex && typeof t.daten.produkt === 'string')
      .map((t) => [t.daten.produkt as string, t.pfad]),
  );
  const tabelle = sprache === 'en' ? 'en/comparison/' : 'vergleichstest/';
  return Object.fromEntries(sets.map((s) => [s.id, frei.get(s.id) ?? `${tabelle}#${s.id}`]));
}
