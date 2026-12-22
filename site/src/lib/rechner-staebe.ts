// The measured rods the lifetime calculator offers under „Welcher Stab?“ / "Which rod?", from the product data
// (collection `produkte`, block `messungen`). Server only: the page carries the values as data attributes of the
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
