// The set finder (/set-finder/, /en/set-finder/): three choices (age group, hand, purpose) give the set that fits best, up
// to two alternatives and the reason, computed from the product data at build time. Nothing is entered by hand: every
// place and value comes from the measurements in src/content/produkte, through the ranking helpers of
// src/lib/messdaten.ts (`platzeFuerWert`, `mittlerePlatz`). The page embeds the result of each of the 40 combinations;
// the script only switches which one is shown (src/lib/setfinder-client.ts).
//
// The rules are the operator's, approved on 14 December 2026 (including the clarifications after the double check, which
// win over the first outline), the age groups on 18 December 2026, the striker edges for beginners and under 18 and the
// values for beginners on 25 December 2026, the other striker from 15 and the sentence on the sets that are only an
// alternative on 1 January 2027. They are no test results; the page says "my rule" and "my assessment" and shows a note
// that the result is calculated from measurements and rates no quality.
//
// - Places are always computed among ALL measured sets (13), then the filters are applied (so "place 1 of 13" means the
//   same as on the product page, but for the exception from 15 below). A missing value counts as the last place, as for
//   the overall rank.
// - Another striker from 15 (operator, 1 January 2027; `anderer_striker_ab_15` in src/data/set-regeln.json): the Silent
//   Bushcraft XXXL is too soft for the Sharpal 129N, so from 15 it is calculated and named with the Wildo
//   striker, up to 14 with the Sharpal as measured. It stays the same one of the 13 sets: only its striker, with the values
//   measured for that striker, is exchanged before the places are computed. So from 15 the place for the striker handle
//   (and the overall rank that decides a tie) can differ from the comparison page, which keeps the Sharpal.
// - Filters: the age group only sets whose rod is at least as long overall as the minimum length of that group (the
//   operator's rule of 18 December 2026, read from src/data/rechner.json, the one source with the age calculator: 20 cm for
//   5 to 8 years, 15 cm for 9 to 11, 12 cm for 12 to 14, 9.5 cm for 15 to 17, 7.5 cm from 18); left-handers
//   only `linkshaender: ja` (striker with at least two sharp edges); for the purpose "beginners" and for every age group
//   under 18 (whatever the purpose) only sets whose striker has at least two sharp edges (measured `scharfe_kanten`, a
//   missing value does not pass; the number is `anfaenger_und_unter_18_min_kanten` in src/data/set-regeln.json,
//   operator, 25 December 2026); the purpose "gas stove while camping" only sets rated `harter_feuerstahl: ja`. The
//   hardness is the operator's ASSESSMENT of 14 December 2026, no measurement (content.config.ts; the list of the sets
//   is in src/data/set-regeln.json, written into the product files by tools/messdaten-import.py).
// - Order per purpose: the mean of the places of the values named for it, all equally weighted, larger is better.
//   Beginners: USABLE rod length, usable striker handle, cord buffer (operator, 25 December 2026; before, the overall rod
//   length). Bug-out bag: overall rod length plus the values of the gloves. Gloves: usable striker handle, usable handle
//   length on the rod, rod diameter. Camping gas stove: the overall rank (the five values of the product page).
//   Tie-break, in this order: (a) for gloves and bug-out bag only, a rod with a handle of its own (design
//   `separater-griff` or `buchenholzgriff`) wins; (b) the better overall rank; (c) the name,
//   alphabetically in the language of the page.
// - "Bushmen Hardy XL, ab Werk" is not offered (only "optimiert"), but it counts for the places.
// - The set without cord ("keine-schnur", the Silent Bushcraft XXXL with the stand-in striker) stays in and carries the
//   note "no cord, striker not included": "no cord" follows from its cord measurement (`ohneSchnur`), "striker not
//   included" from `striker_nicht_im_lieferumfang` in its data (`ohneStriker`), nothing is read from the note text. Such a
//   set is never "best fit" (operator, 14 December 2026), only an alternative, in its place of the order. If every set that
//   meets the filters is of that kind, the first one is the result anyway (does not happen with today's data). Where such
//   a set would be first by the order, the rule text says so (`nurAlternative`, operator, 1 January 2027).
// - Camping gas stove: the boxes say "hard ferro rod (my assessment)" instead of places (`harterFeuerstahl`).
import type { CollectionEntry } from 'astro:content';
import { messdaten, mittlerePlatz, PLATZ_WERT, platzeFuerWert, type PlatzMesswert, type SetZeile } from './messdaten';
import type { Sprache } from './sprache';
import regeln from '../data/set-regeln.json';
import rechner from '../data/rechner.json';
import { altersgruppeId, type RechnerDaten } from './rechner';

/**
 * The three choices of the page. The age groups are those of the age calculator (src/data/rechner.json), the start value
 * is "ab 18 Jahren" (`STARTWAHL`); the first value of the other lists is their start value ("Rechtshänder", "Für Anfänger").
 */
export const ALTERSGRUPPEN = ['5-8', '9-11', '12-14', '15-17', 'ab18'] as const;
export const HAENDE = ['rechts', 'links'] as const;
export const ZWECKE = ['anfaenger', 'fluchtrucksack', 'handschuhe', 'camping'] as const;
export type Altersgruppe = (typeof ALTERSGRUPPEN)[number];
export type Hand = (typeof HAENDE)[number];
export type Zweck = (typeof ZWECKE)[number];

/**
 * The age group of the age calculator behind a choice: its age span and minimum rod length. Read from
 * src/data/rechner.json, so the minimum lengths are kept in one place only. Throws if the data no longer matches the five
 * choices (the build stops instead of showing a wrong filter).
 */
export function altersgruppeDaten(alter: Altersgruppe): { von: number; bis: number; mindestlaengeMm: number } {
  const gruppen = (rechner as unknown as RechnerDaten).stablaenge_nach_alter.altersgruppen;
  const gruppe = gruppen[ALTERSGRUPPEN.indexOf(alter)];
  const id = gruppe && altersgruppeId(gruppe, gruppen);
  if (gruppen.length !== ALTERSGRUPPEN.length || id !== alter || gruppe.laenge_mm.min === undefined)
    throw new Error(
      `Set finder: the age groups of src/data/rechner.json do not match the choices ${ALTERSGRUPPEN.join(', ')}`,
    );
  return { von: gruppe.von, bis: gruppe.bis, mindestlaengeMm: gruppe.laenge_mm.min };
}

export interface Auswahl {
  alter: Altersgruppe;
  hand: Hand;
  zweck: Zweck;
}

/** The start combination the page shows when it loads. */
export const STARTWAHL: Auswahl = { alter: 'ab18', hand: HAENDE[0], zweck: ZWECKE[0] };

/** Key of a combination, as in `data-kombi` of the page and the script: "ab18|rechts|anfaenger". */
export const schluessel = (a: Auswahl): string => `${a.alter}|${a.hand}|${a.zweck}`;

/** Every combination, 5 x 2 x 4 = 40, in the order of the dropdowns. */
export const ALLE_AUSWAHLEN: readonly Auswahl[] = ALTERSGRUPPEN.flatMap((alter) =>
  HAENDE.flatMap((hand) => ZWECKE.map((zweck): Auswahl => ({ alter, hand, zweck }))),
);

/** A value the finder ranks: the five of the product page, and the two the product page does not rank. */
export type FinderWert = PlatzMesswert | 'puffer' | 'grifflaenge';

type Stufe = 'ja' | 'nein' | 'eingeschraenkt' | 'ungeprueft';

/** A measured set with the ratings of the operator the filters read (from the product file of the set). */
export interface FinderSet extends SetZeile {
  linkshaender: Stufe;
  /** The operator's assessment of 14 December 2026 (no measurement): the rod of this set is hard. */
  harterFeuerstahl: Stufe;
  /** What replaces the values of the set from 15 (`anderer_striker_ab_15` in src/data/set-regeln.json). */
  ab15?: Pick<FinderSet, 'name' | 'striker' | 'linkshaender'>;
}

const FINDER_WERT: Record<FinderWert, { einheit: 'cm' | 'mm'; wert: (s: SetZeile) => number | undefined }> = {
  ...PLATZ_WERT,
  // Calculated, not checked in practice: free cord length minus overall rod length minus rod extension (the cord reaches
  // the rod tip when it is not negative).
  puffer: { einheit: 'cm', wert: (s) => s.m.puffer_cm },
  grifflaenge: { einheit: 'cm', wert: (s) => s.stab.m.nutzbare_grifflaenge_cm },
};

/** The values each purpose ranks, in the order of the rule sentence. All count equally. */
export const ZWECK_WERTE: Record<Zweck, readonly FinderWert[]> = {
  anfaenger: ['nutzbar', 'griff', 'puffer'],
  // The overall rod length, plus the values of the gloves.
  fluchtrucksack: ['gesamt', 'griff', 'grifflaenge', 'durchmesser'],
  handschuhe: ['griff', 'grifflaenge', 'durchmesser'],
  // Overall rank: all five values of the product page.
  camping: ['nutzbar', 'gesamt', 'schnur', 'durchmesser', 'griff'],
};

/** The sharp edges a striker needs where `kantenFilter` applies (src/data/set-regeln.json, one source with the page). */
export const ANFAENGER_UND_UNTER_18_MIN_KANTEN = regeln.anfaenger_und_unter_18_min_kanten;

/**
 * Whether only sets with a striker of at least `ANFAENGER_UND_UNTER_18_MIN_KANTEN` sharp edges are offered: for
 * beginners and for every age group under 18, whatever the purpose (operator, 25 December 2026).
 */
export const kantenFilter = (a: Auswahl): boolean => a.zweck === 'anfaenger' || a.alter !== 'ab18';

/** Purposes in which a rod with a handle of its own wins a tie (spec, clarification 2a). */
const GRIFF_ENTSCHEIDET: ReadonlySet<Zweck> = new Set(['fluchtrucksack', 'handschuhe']);
const EIGENER_GRIFF: ReadonlySet<string> = new Set(['separater-griff', 'buchenholzgriff']);

/**
 * Sets the finder does not offer (clarification 3): "Bushmen Hardy XL, ab Werk" stays out, only "optimiert" appears.
 * Both are measured sets, so both count for the places.
 */
export const AUSGENOMMEN: readonly string[] = ['set-bushmen-hardy-xl-ab-werk'];

/**
 * Stops the build if the product files do not match the rules in src/data/set-regeln.json (`anderer_striker_ab_15`: the
 * set must exist; `finderSets()` checks its striker). The import writes
 * `harter_feuerstahl: ja` and `striker_nicht_im_lieferumfang: true` only for the sets of those lists and only prints a
 * note if a name is not in its Excel file; a renamed set would silently leave the purpose "camping gas stove" with
 * fewer results (or none), or lose its note. So here exactly the listed sets must carry the fields.
 */
export function pruefeRegeldaten(produkte: readonly CollectionEntry<'produkte'>[]): void {
  const sets = produkte.filter((p) => p.data.kategorie === 'set');
  const pruefen = (feld: string, soll: readonly string[], ist: readonly string[]) => {
    const fehlt = soll.filter((n) => !ist.includes(n));
    const zuviel = ist.filter((n) => !soll.includes(n));
    if (fehlt.length > 0 || zuviel.length > 0)
      throw new Error(
        `Set finder: the sets with ${feld} are not those of src/data/set-regeln.json` +
          (fehlt.length > 0 ? `; missing in the product files: ${fehlt.join(', ')}` : '') +
          (zuviel.length > 0 ? `; not in the list: ${zuviel.join(', ')}` : '') +
          `. Run tools/messdaten-import.py again or fix the list.`,
      );
  };
  pruefen(
    'harter_feuerstahl: ja',
    regeln.harte_feuerstaehle,
    sets.filter((p) => p.data.harter_feuerstahl === 'ja').map((p) => p.data.name),
  );
  pruefen(
    'striker_nicht_im_lieferumfang: true',
    regeln.sets_ohne_striker_im_lieferumfang,
    sets.filter((p) => p.data.messungen?.striker_nicht_im_lieferumfang === true).map((p) => p.data.name),
  );
  for (const { set } of regeln.anderer_striker_ab_15)
    if (!sets.some((p) => p.data.name === set))
      throw new Error(`Set finder: anderer_striker_ab_15 in src/data/set-regeln.json names an unknown set: ${set}`);
}

/** An advantage of a set: a value with its place among all measured sets. */
export interface Vorteil {
  wert: FinderWert;
  /** The value of the set. */
  messwert: number;
  einheit: 'cm' | 'mm';
  platz: number;
  /** Number of sets that have this value (the "n" of "place x of n"). */
  von: number;
  /** Calculated and not checked in practice (the buffer): the page adds that to the advantage. */
  ungeprueft: boolean;
  /** The buffer rests on an assumed striker extension (`striker_verlaengerung_annahme`): the page says that instead. */
  annahme: boolean;
}

/** A set in the result: its advantages, best place first, and the note of the set without cord. */
export interface Treffer {
  id: string;
  name: string;
  vorteile: Vorteil[];
  /** The set comes without a cord (cord measurement "keine-schnur"). */
  ohneSchnur: boolean;
  /** The striker of the set is only a stand-in that is not part of the delivery (`striker_nicht_im_lieferumfang`). */
  ohneStriker: boolean;
  /** The set is shown with another striker than in its product file (from 15, `ab15` of the set). */
  andererStriker?: true;
  /**
   * Purpose "camping gas stove": the box says "hard ferro rod (my assessment)" instead of places (the places are those
   * of the overall rank, which only order the sets and say nothing about hardness). `vorteile` is empty then.
   */
  harterFeuerstahl: boolean;
}

export interface Ergebnis {
  auswahl: Auswahl;
  /** Number of sets that meet the filters. */
  anzahl: number;
  /** The set that fits best; undefined if no set meets the filters. */
  passt: Treffer | undefined;
  /** Up to two further sets, in order. */
  alternativen: Treffer[];
  /** A set without cord or striker would be first by the order, but is only an alternative: the rule text says so. */
  nurAlternative: boolean;
}

/** At most this many advantages in the result box and in an alternative. */
export const MAX_VORTEILE = { passt: 3, alternative: 2 } as const;
/** Values on these places count as an advantage. */
export const VORNE_BIS_PLATZ = 3;
/** Number of sets shown: the best and two alternatives. */
export const MAX_TREFFER = 3;

/** A set without a cord (cord measurement "keine-schnur") or whose striker is not part of the delivery. */
const ohneLieferumfang = (s: SetZeile): boolean =>
  s.m.schnurmessung === 'keine-schnur' || s.m.striker_nicht_im_lieferumfang === true;

/** Whether the set meets the filters of the choice. */
function erfuellt(s: FinderSet, a: Auswahl): boolean {
  // The overall length of the rod (cm, at most two decimals, compared in hundredths of a cm without rounding to mm, so 19.95 cm
  // is not 20 cm, as in eignung_set()) against the minimum length of the age group (mm).
  const gesamt = FINDER_WERT.gesamt.wert(s);
  if (gesamt === undefined || Math.round(gesamt * 100) < altersgruppeDaten(a.alter).mindestlaengeMm * 10) return false;
  if (a.hand === 'links' && s.linkshaender !== 'ja') return false;
  // A striker without the measured number of edges does not pass.
  if (kantenFilter(a) && !((s.striker.m.scharfe_kanten ?? 0) >= ANFAENGER_UND_UNTER_18_MIN_KANTEN)) return false;
  if (a.zweck === 'camping' && s.harterFeuerstahl !== 'ja') return false;
  return true;
}

/**
 * The result for one choice. `gemessen` are ALL measured sets (the places are computed among them, then the filters apply);
 * `ausgenommen` are the ids that are not offered (they still count for the places). `sprache` only decides how names
 * are sorted in the last tie-break.
 */
export function finde(
  gemessen: readonly FinderSet[],
  auswahl: Auswahl,
  sprache: Sprache = 'de',
  ausgenommen: readonly string[] = AUSGENOMMEN,
): Ergebnis {
  // From 15 a set can have another striker; it stays the same row of the sets.
  const ab15 = altersgruppeDaten(auswahl.alter).von >= 15;
  const sets = ab15 ? gemessen.map((s) => ({ ...s, ...s.ab15 })) : gemessen;
  const werte = ZWECK_WERTE[auswahl.zweck];
  const plaetze = Object.fromEntries(werte.map((w) => [w, platzeFuerWert(sets, FINDER_WERT[w].wert)])) as Record<
    FinderWert,
    ReturnType<typeof platzeFuerWert>
  >;
  const letzter = sets.length;

  // Sum of the places (a missing value counts as the last place). The number of values is the same for all sets, so the
  // sum orders like the mean, without fractions.
  const summe = (s: SetZeile) => werte.reduce((acc, w) => acc + (plaetze[w].get(s.id)?.platz ?? letzter), 0);
  const ort = sprache === 'en' ? 'en-GB' : 'de';

  const geeignet = sets.filter((s) => !ausgenommen.includes(s.id) && erfuellt(s, auswahl));
  const geordnet = geeignet
    .map((s) => ({
      s,
      summe: summe(s),
      eigenerGriff: GRIFF_ENTSCHEIDET.has(auswahl.zweck) && EIGENER_GRIFF.has(s.stab.m.bauart ?? '') ? 1 : 0,
      gesamtplatz: mittlerePlatz(sets, s.id).platz,
    }))
    .sort(
      (a, b) =>
        a.summe - b.summe ||
        b.eigenerGriff - a.eigenerGriff ||
        a.gesamtplatz - b.gesamtplatz ||
        a.s.name.localeCompare(b.s.name, ort),
    )
    .map((x) => x.s);

  const treffer = (s: FinderSet, maxVorteile: number): Treffer => ({
    id: s.id,
    name: s.name,
    vorteile: auswahl.zweck === 'camping' ? [] : vorteile(s, werte, plaetze, maxVorteile),
    harterFeuerstahl: auswahl.zweck === 'camping' && s.harterFeuerstahl === 'ja',
    ohneSchnur: s.m.schnurmessung === 'keine-schnur',
    ohneStriker: s.m.striker_nicht_im_lieferumfang === true,
    ...(ab15 && s.ab15 && { andererStriker: true }),
  });
  // A set without cord or without a striker of its own is never the best fit, only an alternative (operator, 14 December
  // 2026). The best-ranked of the others is the result; the sets that cannot be the result keep their place in the order
  // among the alternatives. Only if every set that meets the filters is of that kind, the first one is the result (with its note).
  const erster = geordnet.find((s) => !ohneLieferumfang(s)) ?? geordnet[0];
  const weitere = geordnet.filter((s) => s !== erster).slice(0, MAX_TREFFER - 1);
  return {
    auswahl,
    anzahl: geordnet.length,
    passt: erster && treffer(erster, MAX_VORTEILE.passt),
    alternativen: weitere.map((s) => treffer(s, MAX_VORTEILE.alternative)),
    nurAlternative: erster !== geordnet[0],
  };
}

/**
 * The advantages of a set: the values of the purpose on place 1 to 3 among all sets, best place first (equal places in
 * the order of the rule), at most `max`. A set with no value on place 1 to 3 shows its best place instead (clarification 7).
 */
function vorteile(
  s: FinderSet,
  werte: readonly FinderWert[],
  plaetze: Record<FinderWert, ReturnType<typeof platzeFuerWert>>,
  max: number,
): Vorteil[] {
  const alle = werte.flatMap((w): Vorteil[] => {
    const platz = plaetze[w].get(s.id);
    const messwert = FINDER_WERT[w].wert(s);
    if (!platz || messwert === undefined) return [];
    return [
      {
        wert: w,
        messwert,
        einheit: FINDER_WERT[w].einheit,
        platz: platz.platz,
        von: platz.von,
        ungeprueft: w === 'puffer',
        annahme: w === 'puffer' && s.m.striker_verlaengerung_annahme === true,
      },
    ];
  });
  // Array.prototype.sort is stable: equal places stay in the order of the rule.
  const nachPlatz = [...alle].sort((a, b) => a.platz - b.platz);
  const vorn = nachPlatz.filter((v) => v.platz <= VORNE_BIS_PLATZ);
  return (vorn.length > 0 ? vorn : nachPlatz.slice(0, 1)).slice(0, max);
}

/** The result of every combination, in the order of `ALLE_AUSWAHLEN`. */
export function alleErgebnisse(
  sets: readonly FinderSet[],
  sprache: Sprache = 'de',
  ausgenommen: readonly string[] = AUSGENOMMEN,
): Ergebnis[] {
  return ALLE_AUSWAHLEN.map((a) => finde(sets, a, sprache, ausgenommen));
}

/**
 * The measured sets (names in the language) with the ratings of their product files, for the filters. Throws, so that
 * the build stops, if a set is missing a product file or the ratings, or if the striker it gets from 15 has no
 * measurements.
 */
export function finderSets(produkte: readonly CollectionEntry<'produkte'>[], sprache: Sprache): FinderSet[] {
  const { sets, striker } = messdaten(produkte, sprache);
  return sets.map((s) => {
    const d = produkte.find((p) => p.id === s.id)?.data;
    if (!d) throw new Error(`Set ${s.id} has no product file for the set finder`);
    const set: FinderSet = { ...s, linkshaender: d.linkshaender, harterFeuerstahl: d.harter_feuerstahl };
    const tausch = regeln.anderer_striker_ab_15.find((t) => t.set === d.name);
    if (!tausch) return set;
    const neu = striker.find((x) => x.id === tausch.striker);
    if (!neu) throw new Error(`Set ${s.id}: striker "${tausch.striker}" from 15 has no measurements`);
    // The rating for left-handers follows from the striker, by the rule of the import (eignung_set()).
    const links = (neu.m.scharfe_kanten ?? 0) >= regeln.linkshaender_min_kanten ? 'ja' : 'ungeprueft';
    set.ab15 = { name: sprache === 'en' ? tausch.name_en : tausch.name, striker: neu, linkshaender: links };
    return set;
  });
}
