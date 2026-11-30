// Display names for schema values. Typed against the content schema, so a new
// value in src/content.config.ts without a label shows up as a type error.
import type { CollectionEntry } from 'astro:content';

export type Zielgruppe = CollectionEntry<'blog'>['data']['zielgruppen'][number];
export type Thema = CollectionEntry<'blog'>['data']['themen'][number];
type Produkt = CollectionEntry<'produkte'>['data'];

// The order of the keys is the display order (home page cards, blog filter, tags on
// the target group pages). Beginners come first as the widest entry point; manufacturers
// come last because they are not looking for buying advice.
// `leer` replaces the first sentence(s) of the generic hint on a target group page
// without a published article.
export const ZIELGRUPPEN: Record<Zielgruppe, { name: string; text: string; leer?: string }> = {
  einsteiger: {
    name: 'Einsteiger',
    text: 'Dein erster Feuerstahl: was du außer dem Stab brauchst und worauf du beim Kauf achtest.',
  },
  outdoor: {
    name: 'Outdoor',
    text: 'Wandern, Paddeln, Zelten: Feuer machen unterwegs mit wenig Gewicht.',
  },
  bushcraft: {
    name: 'Bushcraft',
    text: 'Zunder aus der Natur, Technik üben, Feuer mit dem, was der Wald hergibt.',
  },
  selbstversorger: {
    name: 'Selbstversorger',
    text: 'Ausrüstung für Haus, Hof und Garten, die lange halten soll.',
  },
  survival: {
    name: 'Survival',
    text: 'Notfallausrüstung, auf die du dich auch bei Nässe und Kälte verlassen willst.',
  },
  'eltern-kinder': {
    name: 'Eltern und Kinder',
    text: 'Passende Größen, klare Regeln und Aufsicht beim ersten eigenen Funken.',
  },
  linkshaender: {
    name: 'Linkshänder',
    text: 'Striker und Griffe, die auch in der linken Hand gut funktionieren.',
  },
  hersteller: {
    name: 'Hersteller',
    text: 'Was sich aus den Tests für die Verbesserung von Produkten ableiten lässt.',
    leer: 'Inhalte für Hersteller folgen mit den ersten Testergebnissen.',
  },
};

const BESCHREIBUNG_MAX = 160;

/**
 * Meta description of a target group page: at most 160 characters, ends with a complete sentence.
 * A lead sentence names the group; the sentences of `info.text` are added whole and in order for
 * as long as they fit. A sentence that does not fit is left out instead of being cut off, so a
 * longer text later never produces a description that ends mid-word.
 *
 * Sentences are split at `.`, `!` or `?`, and a directly following closing quotation mark or
 * parenthesis belongs to its sentence. Abbreviations with a period (e.g. "z. B.", "ca.") are not
 * handled: every period counts as a sentence end, so short texts must not contain them.
 */
export function zielgruppenBeschreibung(zielgruppe: Zielgruppe): string {
  const info = ZIELGRUPPEN[zielgruppe];
  let beschreibung = `Zielgruppe ${info.name}: Artikel zu Feuerstahl, Striker und Verbindung.`;
  for (const satz of info.text.match(/[^.!?]+[.!?]+[“”‘’»«"')]*/gu) ?? []) {
    const kandidat = `${beschreibung} ${satz.trim()}`;
    if ([...kandidat].length > BESCHREIBUNG_MAX) break;
    beschreibung = kandidat;
  }
  return beschreibung;
}

export const THEMEN: Record<Thema, { name: string; text: string }> = {
  feuerstahl: {
    name: 'Feuerstahl',
    text: 'Der Ferrocerium-Stab: Größen, Mischungen, Pflege und wie lange er hält.',
  },
  striker: {
    name: 'Striker',
    text: 'Der Schaber: Kante, Material, Griff und Technik beim Abziehen.',
  },
  verbindung: {
    name: 'Verbindung',
    text: 'Shockcord, Schnur oder Kette: wie Stab und Striker zusammenbleiben.',
  },
  sicherheit: {
    name: 'Sicherheit',
    text: 'Feuer sicher machen, beaufsichtigen und löschen.',
  },
  recht: {
    name: 'Recht',
    text: 'Wo Feuer erlaubt ist und was du beachten musst.',
  },
};

export const ZIELGRUPPEN_IDS = Object.keys(ZIELGRUPPEN) as Zielgruppe[];

export const KATEGORIEN: Record<Produkt['kategorie'], string> = {
  feuerstahl: 'Feuerstahl',
  striker: 'Striker',
  set: 'Set',
};

export const EIGNUNG: Record<Produkt['linkshaender'], string> = {
  ja: 'Ja',
  nein: 'Nein',
  eingeschraenkt: 'Eingeschränkt',
  ungeprueft: 'Noch nicht geprüft',
};
