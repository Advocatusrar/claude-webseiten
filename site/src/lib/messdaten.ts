// The operator's own measurements of rods, strikers and sets (block `messungen` of the collection `produkte`,
// docs/spec-daten.md) as the cards of the comparison page (one card per set, its rod and striker under
// "Alle Maße"), in German and English. Measurements of dimensions are no test results: a product with only `messungen`
// has no `eigenerTest` and is not counted as tested.
import type { CollectionEntry } from 'astro:content';
import { zahlSprache } from './format';
import type { Sprache } from './sprache';

type Produkt = CollectionEntry<'produkte'>;
export type Messungen = NonNullable<Produkt['data']['messungen']>;

/** One entry of the measurements: the product, its name in the language of the page and its measurements. */
export interface Zeile {
  id: string;
  name: string;
  m: Messungen;
}

export interface SetZeile extends Zeile {
  stab: Zeile;
  striker: Zeile;
}

export interface Messdaten {
  staebe: Zeile[];
  striker: Zeile[];
  sets: SetZeile[];
}

/**
 * The products of the general product table of the comparison pages: those with a test of their own and those without
 * measurements. Products with only `messungen` are on the set cards instead. One filter for the
 * comparison pages and for every page that points to that table, so that they cannot drift apart.
 */
export function produkttabelle(produkte: readonly Produkt[]): Produkt[] {
  return produkte.filter((p) => p.data.eigenerTest || !p.data.messungen);
}

/**
 * Whether the column "Kinderfreundlich" of that product table shows a value other than "ungeprueft" for a measured
 * set, rod or striker: a product that is in that table (own test) and has `messungen`. The pages that speak about "the
 * measured sets" switch on this; a product without measurements does not change what they say.
 */
export function kinderEignungGemessenerInTabelle(produkte: readonly Produkt[]): boolean {
  return produkttabelle(produkte).some((p) => p.data.messungen && p.data.kinderfreundlich !== 'ungeprueft');
}

/**
 * The rods, strikers and sets (the cards of the comparison page are the sets), each sorted by name. Throws, so that
 * the build stops, if a set names a rod or striker that does not exist or is of another kind, or (English) if a note
 * has no translation or the other way round.
 */
export function messdaten(produkte: readonly Produkt[], sprache: Sprache): Messdaten {
  const name = (p: Produkt) => (sprache === 'en' ? (p.data.name_en ?? p.data.name) : p.data.name);
  const sortiert = (a: Zeile, b: Zeile) => a.name.localeCompare(b.name, sprache === 'en' ? 'en-GB' : 'de');
  const zeilen = (kategorie: Produkt['data']['kategorie']) =>
    produkte
      .filter((p) => p.data.kategorie === kategorie && p.data.messungen)
      .map((p) => ({ id: p.id, name: name(p), m: p.data.messungen! }))
      .sort(sortiert);

  for (const p of produkte) {
    const m = p.data.messungen;
    if (sprache === 'en' && m && Boolean(m.notiz?.trim()) !== Boolean(m.notiz_en?.trim()))
      throw new Error(`Product ${p.id}: notiz and notiz_en must both be present or both absent`);
  }

  const staebe = zeilen('feuerstahl');
  const striker = zeilen('striker');
  const sets = zeilen('set').map((z): SetZeile => {
    const finde = (liste: Zeile[], art: string, ref: { id: string } | undefined) => {
      const gefunden = liste.find((x) => x.id === ref?.id);
      if (!gefunden) throw new Error(`Product ${z.id}: ${art} "${ref?.id}" is not a ${art} with measurements`);
      return gefunden;
    };
    return { ...z, stab: finde(staebe, 'rod', z.m.stab), striker: finde(striker, 'striker', z.m.striker) };
  });
  return { staebe, striker, sets };
}

/** The distinct dates of one kind of data in the rows, oldest first (the page shows them on the cards, under "Alle Maße"). */
export function datenstaende(zeilen: readonly Zeile[], art: keyof NonNullable<Messungen['stand']>): Date[] {
  const tage = new Map<number, Date>();
  for (const z of zeilen) {
    const d = z.m.stand?.[art];
    if (d) tage.set(d.getTime(), d);
  }
  return [...tage.values()].sort((a, b) => a.getTime() - b.getTime());
}

/** A value on the page: the number in the language of the page, or `leer` when the file has no value. */
export const zahlOder = (wert: number | undefined, sprache: Sprache, leer: string) =>
  wert === undefined ? leer : zahlSprache(wert, sprache);

/** A range "6 to 7" ("6 bis 7"), or the one value when both ends are equal. */
export function bereich(von: number | undefined, bis: number | undefined, sprache: Sprache, leer: string): string {
  if (von === undefined && bis === undefined) return leer;
  if (von === undefined || bis === undefined || von === bis) return zahlSprache((von ?? bis)!, sprache);
  return `${zahlSprache(von, sprache)} ${sprache === 'en' ? 'to' : 'bis'} ${zahlSprache(bis, sprache)}`;
}

/**
 * Usable share of a rod in whole percent: usable rod length divided by overall length (calculated on the page, not
 * stored).
 */
export function anteilNutzbar(m: Pick<Messungen, 'nutzbare_stablaenge_cm' | 'gesamtlaenge_cm'>): number | undefined {
  const { nutzbare_stablaenge_cm: nutzbar, gesamtlaenge_cm: gesamt } = m;
  if (nutzbar === undefined || gesamt === undefined || gesamt <= 0 || nutzbar > gesamt) return undefined;
  // toFixed(9) removes floating point residue (100 * 2.3 / 4 = 57.49999999999999) so that exact halves round up.
  return Math.round(Number(((100 * nutzbar) / gesamt).toFixed(9)));
}

/** The numbers of the proof strip on the start page: products with own measurements per kind, and the newest date. */
export interface Nachweis {
  staebe: number;
  striker: number;
  sets: number;
  /** The newest date of any group of values (`stand` of the measurements); undefined if no product has a date. */
  stand: Date | undefined;
}

/**
 * Counts the products with own measurements (block `messungen`) and finds the newest date of their data, for the start
 * pages. Returns undefined if no product has measurements, so the page shows no strip. Dimensions only: this is no
 * count of tested products (that needs `eigenerTest`).
 */
export function nachweis(produkte: readonly Produkt[]): Nachweis | undefined {
  const { staebe, striker, sets } = messdaten(produkte, 'de');
  if (staebe.length + striker.length + sets.length === 0) return undefined;
  const alle = [...staebe, ...striker, ...sets];
  const tage = (['laengen', 'durchmesser', 'griffe', 'kanten'] as const).flatMap((art) => datenstaende(alle, art));
  const stand = tage.length > 0 ? new Date(Math.max(...tage.map((d) => d.getTime()))) : undefined;
  return { staebe: staebe.length, striker: striker.length, sets: sets.length, stand };
}

/** The five values of a set that its product page ranks (all of them values on the set cards of the comparison page). */
export const PLATZ_MESSWERTE = ['nutzbar', 'gesamt', 'schnur', 'durchmesser', 'griff'] as const;
export type PlatzMesswert = (typeof PLATZ_MESSWERTE)[number];

/** One line of "Plätze je Messwert": the value of the set, its place among the sets that have this value, and who shares it. */
export interface PlatzZeile {
  messwert: PlatzMesswert;
  wert: number;
  einheit: 'cm' | 'mm';
  /** Place by standard competition ranking ("1224"): 1 plus the number of sets with a larger value. */
  platz: number;
  /** Number of sets that have a value for this measurement (the "n" of "place x of n"). */
  von: number;
  /** Names of the other sets with exactly the same value (language of the rows), in the order of the rows. */
  gleichauf: string[];
}

/** The value of a set for each ranked measurement; undefined where the file has none (for example no cord). */
export const PLATZ_WERT: Record<PlatzMesswert, { einheit: 'cm' | 'mm'; wert: (s: SetZeile) => number | undefined }> = {
  nutzbar: { einheit: 'cm', wert: (s) => s.stab.m.nutzbare_stablaenge_cm },
  gesamt: { einheit: 'cm', wert: (s) => s.stab.m.gesamtlaenge_cm },
  schnur: { einheit: 'cm', wert: (s) => s.m.freie_laenge_cm },
  durchmesser: { einheit: 'mm', wert: (s) => s.stab.m.durchmesser_mm },
  griff: { einheit: 'cm', wert: (s) => s.striker.m.nutzbarer_griff_cm },
};

/**
 * Places of all sets for one value given by a function: set id -> place and number of sets with a value (sets without a
 * value are absent). The larger value takes the better place; standard competition ranking (1, 2, 2, 4). The one
 * implementation behind `plaetzeJeMesswert`, `mittlerePlatz` and the set finder (src/lib/setfinder.ts), which ranks two
 * values more than the five of the product page (the buffer of the cord and the usable handle length of the rod).
 */
export function platzeFuerWert(
  sets: readonly SetZeile[],
  wert: (s: SetZeile) => number | undefined,
): Map<string, { platz: number; von: number }> {
  // "Same" is the value rounded to 0.01 (the data has at most two decimals), so no floating point residue splits a tie.
  const hundertstel = (w: number) => Math.round(w * 100);
  const mitWert = sets.flatMap((s) => {
    const w = wert(s);
    return w === undefined ? [] : [{ id: s.id, w: hundertstel(w) }];
  });
  return new Map(
    mitWert.map(({ id, w }) => [id, { platz: mitWert.filter((x) => x.w > w).length + 1, von: mitWert.length }]),
  );
}

/** Places of all sets for one of the five values of the product page (see `platzeFuerWert`). */
function platzJeSet(sets: readonly SetZeile[], messwert: PlatzMesswert): Map<string, { platz: number; von: number }> {
  return platzeFuerWert(sets, PLATZ_WERT[messwert].wert);
}

/**
 * The place of one set among all sets for each of five measured values (usable rod length, overall rod length, free cord
 * length, rod diameter, usable striker handle), computed from the data, never entered by hand. The larger value takes
 * the better place for all five. Standard competition ranking: sets with the same value share a place and the next place
 * is skipped (1, 2, 2, 4). Only sets that have the value count (`von`), so the free cord length of 13 sets with 12 cords
 * is "of 12". A measurement the set itself has no value for gives no line. Throws if `id` is not one of `sets`, so a
 * wrong id stops the build.
 */
export function plaetzeJeMesswert(sets: readonly SetZeile[], id: string): PlatzZeile[] {
  const dieses = sets.find((s) => s.id === id);
  if (!dieses) throw new Error(`Set ${id} is not one of the measured sets`);
  return PLATZ_MESSWERTE.flatMap((messwert) => {
    const { einheit, wert } = PLATZ_WERT[messwert];
    const eigener = wert(dieses);
    const platz = platzJeSet(sets, messwert).get(id);
    if (eigener === undefined || !platz) return [];
    const gleichauf = sets
      .filter((s) => s.id !== id && wert(s) !== undefined && Math.round(wert(s)! * 100) === Math.round(eigener * 100))
      .map((s) => s.name);
    return [{ messwert, wert: eigener, einheit, platz: platz.platz, von: platz.von, gleichauf }];
  });
}

/**
 * The sentence that says how the overall rank is calculated, word for word the same under "Sets" on the
 * comparison page (Messdaten.astro) and under "Ranks by measurement" on the product page (Produktseite.astro): one source,
 * so the two cannot drift apart.
 */
export const PLATZ_HINWEIS: Record<Sprache, string> = {
  de: 'Die Gesamtplatzierung ergibt sich aus dem Durchschnitt der Plätze bei fünf Werten: nutzbare Stablänge, Gesamtlänge des Stabs, freie Schnur, Durchmesser des Stabs und Griff des Strikers. Bei jedem Wert bekommt der größte Wert Platz 1, alle fünf zählen gleich. Fehlt ein Wert, zählt er als letzter Platz.',
  en: 'The overall rank is based on the average of the ranks for five values: usable rod length, overall rod length, free cord, rod diameter and striker handle. For each value the largest value gets rank 1; all five count equally. If a value is missing, it counts as the last rank.',
};

/** The mean of the places of one set and the place that mean takes among all sets. */
export interface MittelPlatz {
  /** Mean of the five places, a missing value counting as the last place (unrounded; show one decimal). */
  mittel: number;
  /** Number of values the mean is taken over (always five). */
  werte: number;
  /** Place by standard competition ranking of the means: the lower mean takes the better place, equal means share it. */
  platz: number;
  /** Number of sets that have a mean (every set). */
  von: number;
}

/**
 * The mean of the per-value places (`plaetzeJeMesswert`: five values, larger is better for all, all count equally) of a
 * set, and the place of that mean among all sets (lower mean is better, equal means share the place: 1, 2, 2, 4).
 * A value the set does not have counts as the last place, that is the number of sets in the comparison, and is part of
 * the mean (operator decision of 13 December 2026); the list of the places per value shows no line for it. Computed from
 * the data at build time, never entered by hand. It is a calculated value and no assessment: the operator's own rating of
 * a set stands apart from it. Throws if `id` is not one of `sets`.
 */
export function mittlerePlatz(sets: readonly SetZeile[], id: string): MittelPlatz {
  if (!sets.some((s) => s.id === id)) throw new Error(`Set ${id} is not one of the measured sets`);
  const jeMesswert = PLATZ_MESSWERTE.map((m) => platzJeSet(sets, m));
  // Means as a fraction of whole numbers (sum / count), compared by cross-multiplying: no floating point error splits a tie.
  const brueche = sets.flatMap((s) => {
    const plaetze = jeMesswert.map((j) => j.get(s.id)?.platz ?? sets.length);
    return [{ id: s.id, summe: plaetze.reduce((a, b) => a + b, 0), n: plaetze.length }];
  });
  const eigener = brueche.find((b) => b.id === id)!;
  const besser = brueche.filter((b) => b.summe * eigener.n < eigener.summe * b.n).length;
  return { mittel: eigener.summe / eigener.n, werte: eigener.n, platz: besser + 1, von: brueche.length };
}

/**
 * Whether the rod of every set of `ids` is shorter than `cm` overall (compared in hundredths of a cm, as in
 * eignung_set() of the import script). False if a length is missing or an id is no measured set, so that a page never
 * claims it without data.
 */
export function alleStaebeKuerzer(produkte: readonly Produkt[], ids: readonly string[], cm: number): boolean {
  const { sets } = messdaten(produkte, 'de');
  return ids.every((id) => {
    const gesamt = sets.find((s) => s.id === id)?.stab.m.gesamtlaenge_cm;
    return gesamt !== undefined && Math.round(gesamt * 100) < Math.round(cm * 100);
  });
}

/**
 * The measured sets grouped by their rating for children (`kinderfreundlich`), each group sorted by name in the language.
 * Pages that speak about "the measured sets" name every group that is not empty and call only the sets of `ungeprueft`
 * "not checked yet". `namen` holds the names a page shows instead of the product name (the name of a product page); the
 * names of a group are sorted by the name that is shown.
 */
export function kinderEignungGemessenerSets(
  produkte: readonly Produkt[],
  sprache: Sprache,
  namen: Readonly<Record<string, string>> = {},
): Record<Produkt['data']['kinderfreundlich'], { id: string; name: string }[]> {
  const gruppen: Record<Produkt['data']['kinderfreundlich'], { id: string; name: string }[]> = {
    ja: [],
    eingeschraenkt: [],
    nein: [],
    ungeprueft: [],
  };
  for (const p of produkte)
    if (p.data.kategorie === 'set' && p.data.messungen)
      gruppen[p.data.kinderfreundlich].push({
        id: p.id,
        name: namen[p.id] ?? (sprache === 'en' ? (p.data.name_en ?? p.data.name) : p.data.name),
      });
  const ort = sprache === 'en' ? 'en-GB' : 'de';
  for (const liste of Object.values(gruppen)) liste.sort((a, b) => a.name.localeCompare(b.name, ort));
  return gruppen;
}
