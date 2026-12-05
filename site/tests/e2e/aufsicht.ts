// The supervision note of the age calculator (`aufsicht` in src/data/rechner.json, English from aufsichtEn in
// src/lib/rechner-en.ts), for tests/unit/rechner-aufsicht.test.ts and comparison-rechner.spec.ts. No age says that no
// supervision is needed ("Keine." / "None." until 5 December 2026); from 16 on the note names the article for parents
// (minors: their parents decide). The tests check that structure, not the wording, which the operator may still change:
// the article is named by its title up to the colon, read from its front matter, whatever quotation marks surround it.
// No browser APIs: vitest imports this file as well. It reads src/data/rechner.json once at import.
import { readFileSync } from 'node:fs';
import type { Altersgruppe, RechnerDaten } from '../../src/lib/rechner';
import { quellartikel, type Quellartikel } from './artikelquellen';
import type { Sprache } from './hilfen';

const DATEN = JSON.parse(readFileSync(new URL('../../src/data/rechner.json', import.meta.url), 'utf8')) as RechnerDaten;

/** The age groups in the order of the data file, which is the order of the rows of the table "Alle Altersgruppen". */
export const ALTERSGRUPPEN: Altersgruppe[] = DATEN.stablaenge_nach_alter.altersgruppen;

/** Every age the slider can take. */
export const ALLE_ALTER: number[] = (() => {
  const { min, max, step } = DATEN.stablaenge_nach_alter.regler.alter;
  return Array.from({ length: Math.floor((max - min) / step + 1e-9) + 1 }, (_, i) => min + i * step);
})();

/** From this age on the note names the article for parents (ages 16 to 80 said "Keine." before). */
export const AB_ALTER_ELTERNARTIKEL = 16;

/**
 * A note that says no supervision is needed, or gives none at all: "Keine." / "None." and the fallbacks "keine Angabe"
 * (src/lib/rechner.ts, RechnerAlter.astro) and "not specified" (src/lib/rechner-en.ts).
 */
export const KEINE_AUFSICHT = /^\s*(keine|none|not specified)\b/i;

/** Slug of the German article for parents. */
const ELTERNARTIKEL = 'feuerstahl-mit-kindern';

/** The article for parents in a language (the English one translates the German one), drafts included. */
export const elternartikel = (sprache: Sprache): Quellartikel | undefined =>
  quellartikel(sprache).find((a) =>
    sprache === 'de'
      ? a.id === ELTERNARTIKEL
      : typeof a.daten.original === 'string' && a.daten.original.trim() === ELTERNARTIKEL,
  );

/** The name under which the note cites an article: its title up to the colon ("Feuerstahl mit Kindern"). */
export const artikelName = (a: Quellartikel): string => String(a.daten.title).split(':')[0].trim();

/** The name of the article for parents in a language; throws if there is none (the unit test reports that). */
export function elternartikelName(sprache: Sprache): string {
  const artikel = elternartikel(sprache);
  if (!artikel) throw new Error(`no article for parents in ${sprache}`);
  return artikelName(artikel);
}
