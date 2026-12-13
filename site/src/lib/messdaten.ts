// The operator's own measurements of rods, strikers and sets (block `messungen` of the collection `produkte`,
// docs/spec-daten.md) as the rows of the table of the comparison page (one row per set, its rod and striker under
// "Alle Maße"), in German and English. Measurements of dimensions are no test results: a product with only `messungen`
// has no `eigenerTest` and is not counted as tested.
import type { CollectionEntry } from 'astro:content';
import { zahlSprache } from './format';
import type { Sprache } from './sprache';

type Produkt = CollectionEntry<'produkte'>;
export type Messungen = NonNullable<Produkt['data']['messungen']>;

/** One row of a table: the product, its name in the language of the page and its measurements. */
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
 * measurements. Products with only `messungen` are in the measurement table instead. One filter for the
 * comparison pages and for every page that points to that table, so that they cannot drift apart.
 */
export function produkttabelle(produkte: readonly Produkt[]): Produkt[] {
  return produkte.filter((p) => p.data.eigenerTest || !p.data.messungen);
}

/**
 * Whether the column "Kinderfreundlich" of that product table shows a value other than "ungeprueft" for a measured
 * set, rod or striker: a product that is in the table (own test) and has `messungen`. The pages that speak about "the
 * measured sets" switch on this; a product without measurements does not change what they say.
 */
export function kinderEignungGemessenerInTabelle(produkte: readonly Produkt[]): boolean {
  return produkttabelle(produkte).some((p) => p.data.messungen && p.data.kinderfreundlich !== 'ungeprueft');
}

/**
 * The rods, strikers and sets (the rows of the measurement table are the sets), each sorted by name. Throws, so that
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

/** The distinct dates of one kind of data in the rows, oldest first (the page shows them under the table). */
export function datenstaende(zeilen: readonly Zeile[], art: keyof NonNullable<Messungen['stand']>): Date[] {
  const tage = new Map<number, Date>();
  for (const z of zeilen) {
    const d = z.m.stand?.[art];
    if (d) tage.set(d.getTime(), d);
  }
  return [...tage.values()].sort((a, b) => a.getTime() - b.getTime());
}

/** A value of the table: the number in the language of the page, or `leer` when the file has no value. */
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
