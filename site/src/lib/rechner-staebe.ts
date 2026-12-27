// The measured rods the lifetime calculator offers under „Welcher Stab?“ / "Which rod?", and the measured rods and
// strikers of the cord calculator, from the product data (collection `produkte`, block `messungen`). Server only: the page carries the values as data attributes of the
// options, so the script holds no product data of its own.
import type { CollectionEntry } from 'astro:content';
import { zahlSprache } from './format';
import { bereich, messdaten } from './messdaten';
import type { Sprache } from './sprache';

export interface RechnerStab {
  id: string;
  name: string;
  nutzbare_laenge_cm: number;
  durchmesser_mm: number;
  /** Handle and paracord extension of the rod, in the language of the page; "" without any of the two. */
  zeile: string;
}

const TEXTE = {
  de: { griff: 'Nutzbare Grifflänge', verlaengerung: 'Paracordverlängerung am Stab', keinLoch: 'kein Schnurloch' },
  en: { griff: 'Usable handle length', verlaengerung: 'paracord extension at the rod', keinLoch: 'no cord hole' },
} as const;

/** Rods with a measured usable rod length and diameter, sorted by name. */
export function rechnerStaebe(produkte: readonly CollectionEntry<'produkte'>[], sprache: Sprache): RechnerStab[] {
  const t = TEXTE[sprache];
  return messdaten(produkte, sprache).staebe.flatMap(({ id, name, m }) => {
    const { nutzbare_stablaenge_cm: laenge, durchmesser_mm: durchmesser } = m;
    if (laenge === undefined || durchmesser === undefined) return [];
    const teile: string[] = [];
    if (m.nutzbare_grifflaenge_cm !== undefined)
      teile.push(`${t.griff} ${zahlSprache(m.nutzbare_grifflaenge_cm, sprache)} cm`);
    // A rod without a hole has no extension: "0 cm" would read like a measured length.
    if (m.paracord_max_cm === 0 && m.loch_mm === undefined) teile.push(t.keinLoch);
    else if (m.paracord_min_cm !== undefined || m.paracord_max_cm !== undefined)
      teile.push(`${t.verlaengerung} ${bereich(m.paracord_min_cm, m.paracord_max_cm, sprache, '')} cm`);
    const zeile = teile.join(', ');
    return [
      {
        id,
        name,
        nutzbare_laenge_cm: laenge,
        durchmesser_mm: durchmesser,
        zeile: zeile.charAt(0).toUpperCase() + zeile.slice(1),
      },
    ];
  });
}

export interface SchnurStab {
  id: string;
  name: string;
  gesamtlaenge_cm: number;
  /** Longest measured extension at the rod. */
  stab_cm: number;
  /** Id of the striker of the rod's set, preset when the reader chooses the rod; "" without a set. */
  striker: string;
}

export interface SchnurStriker {
  id: string;
  name: string;
  striker_cm: number;
}

/**
 * The parts the cord calculator offers: rods with a cord hole and measured overall length and extension, strikers with
 * a measured extension, both sorted by name, and the names of the rods left out because they have no hole. The striker
 * of a rod comes from the sets; sets that give one rod different strikers stop the build. `loecher` holds the measured
 * diameter of the cord hole by the id of the rod or striker.
 */
export function schnurTeile(
  produkte: readonly CollectionEntry<'produkte'>[],
  sprache: Sprache,
): { staebe: SchnurStab[]; striker: SchnurStriker[]; ohneLoch: string[]; loecher: Record<string, number> } {
  const daten = messdaten(produkte, sprache);
  const loecher = Object.fromEntries(
    [...daten.staebe, ...daten.striker].flatMap(({ id, m }) => (m.loch_mm === undefined ? [] : [[id, m.loch_mm]])),
  );
  const striker = daten.striker.flatMap(({ id, name, m }) =>
    m.paracord_cm === undefined ? [] : [{ id, name, striker_cm: m.paracord_cm }],
  );
  const ohneLoch: string[] = [];
  const staebe = daten.staebe.flatMap(({ id, name, m }) => {
    if (m.paracord_max_cm === 0 && m.loch_mm === undefined) {
      ohneLoch.push(name);
      return [];
    }
    if (m.gesamtlaenge_cm === undefined || m.paracord_max_cm === undefined) return [];
    const ids = [...new Set(daten.sets.filter((s) => s.stab.id === id).map((s) => s.striker.id))];
    if (ids.length > 1) throw new Error(`Cord calculator: rod "${id}" has sets with different strikers`);
    const passend = striker.some((s) => s.id === ids[0]) ? ids[0] : '';
    return [{ id, name, gesamtlaenge_cm: m.gesamtlaenge_cm, stab_cm: m.paracord_max_cm, striker: passend }];
  });
  return { staebe, striker, ohneLoch, loecher };
}
