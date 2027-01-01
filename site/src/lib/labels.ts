// Display names for schema values. Typed against the content schema, so a new
// value in src/content.config.ts without a label shows up as a type error.
import type { CollectionEntry } from 'astro:content';
import type { Sprache } from './sprache';

export type Zielgruppe = CollectionEntry<'blog'>['data']['zielgruppen'][number];
export type Thema = CollectionEntry<'blog'>['data']['themen'][number];
type Produkt = CollectionEntry<'produkte'>['data'];

// The order of the keys is the display order (home page cards, blog filter, tags on
// the target group pages). Beginners come first as the widest entry point; manufacturers
// come last because they are not looking for buying advice.
// `leer` replaces the first sentence(s) of the generic hint on a target group page
// without a published article.
// `inSuche` marks the target groups whose page has content of its own and stays in search engines: its heading is the
// page title. Every other target group page is noindex in both languages (and so out of the sitemap and llms.txt);
// it stays reachable, and its links and the language switcher stay, only hreflang is dropped.
// `zuerst` lists the German articles that stand first on the page of the target group, in this order, each with
// the sentence its card shows there (between title and description, per language). The English page shows their
// translations, found via `original`. The other articles keep their order (newest first) and have no sentence.
// Without `zuerst` the page is sorted by date only (zielgruppenArtikel in blog.ts).
export interface Zuerst {
  /** Slug of the German article. */
  slug: string;
  satz: Record<Sprache, string>;
}

export const ZIELGRUPPEN: Record<
  Zielgruppe,
  { name: string; text: string; leer?: string; inSuche?: boolean; zuerst?: Zuerst[] }
> = {
  einsteiger: {
    name: 'Einsteiger',
    inSuche: true,
    text: 'Dein erster Feuerstahl: was du außer dem Stab brauchst und worauf du beim Kauf achtest.',
    zuerst: [
      {
        slug: 'feuerstahl-benutzen',
        satz: { de: 'Fang hier an, wenn du schon ein Set hast.', en: 'Start here if you already have a set.' },
      },
      {
        slug: 'feuerstahl-worauf-achten',
        satz: { de: 'Bevor du einen Stab kaufst.', en: 'Before you buy a rod.' },
      },
      {
        slug: 'striker-worauf-achten',
        satz: {
          de: 'Wenn du den passenden Schaber (Striker) suchst.',
          en: 'If you are looking for the right scraper (striker).',
        },
      },
      {
        slug: 'verbindung-shockcord-worauf-achten',
        satz: {
          de: 'Wenn du Stab und Schaber verbinden willst.',
          en: 'If you want to join the rod and scraper with a cord.',
        },
      },
    ],
  },
  outdoor: {
    name: 'Outdoor',
    text: 'Wandern, Paddeln, Zelten: Feuer machen unterwegs.',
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
    inSuche: true,
    text: 'Striker und Griffe, die auch in der linken Hand gut funktionieren.',
  },
  hersteller: {
    name: 'Hersteller',
    text: 'Was sich aus den Tests für die Verbesserung von Produkten ableiten lässt.',
    leer: 'Inhalte für Hersteller folgen.',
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
export function zielgruppenBeschreibung(zielgruppe: Zielgruppe, sprache: 'de' | 'en' = 'de'): string {
  const info = sprache === 'en' ? ZIELGRUPPEN_EN[zielgruppe] : ZIELGRUPPEN[zielgruppe];
  let beschreibung =
    sprache === 'en'
      ? `Audience ${info.name}: articles on ferro rods, strikers and tethers.`
      : `Zielgruppe ${info.name}: Artikel zu Feuerstahl, Striker und Verbindung.`;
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

/**
 * English names and short texts (docs/glossar.md), same keys and order as ZIELGRUPPEN. `id` is the
 * English URL segment of the target group page, /en/blog/audience/<id>/ (src/pages/en/blog/audience).
 */
export const ZIELGRUPPEN_EN: Record<Zielgruppe, { id: string; name: string; text: string; leer?: string }> = {
  einsteiger: {
    id: 'beginners',
    name: 'Beginners',
    text: 'Your first ferro rod: what you need besides the rod and what to look for when buying one.',
  },
  outdoor: {
    id: 'outdoor',
    name: 'Outdoor',
    text: 'Hiking, paddling, camping: lighting a fire on the move.',
  },
  bushcraft: {
    id: 'bushcraft',
    name: 'Bushcraft',
    text: 'Tinder from nature, practising technique, fire from whatever the woods provide.',
  },
  selbstversorger: {
    id: 'smallholders',
    name: 'Smallholders',
    text: 'Gear for home, smallholding and garden that is meant to last.',
  },
  survival: {
    id: 'survival',
    name: 'Survival',
    text: 'Emergency gear you want to rely on even when it is wet and cold.',
  },
  'eltern-kinder': {
    id: 'parents-and-children',
    name: 'Parents and children',
    text: 'The right sizes, clear rules and supervision when a child strikes their first spark.',
  },
  linkshaender: {
    id: 'left-handers',
    name: 'Left-handers',
    text: 'Strikers and handles that also work well in the left hand.',
  },
  hersteller: {
    id: 'manufacturers',
    name: 'Manufacturers',
    text: 'What the tests suggest for improving products.',
    leer: 'Content for manufacturers will follow.',
  },
};

export const ZIELGRUPPEN_IDS = Object.keys(ZIELGRUPPEN) as Zielgruppe[];

/** The (German) target group id for an English URL segment of /en/blog/audience/<id>/, if there is one. */
export function zielgruppeVonEnId(idEn: string): Zielgruppe | undefined {
  return ZIELGRUPPEN_IDS.find((z) => ZIELGRUPPEN_EN[z].id === idEn);
}

/** English names and short texts of the topics (docs/glossar.md), same keys as THEMEN. */
export const THEMEN_EN: Record<Thema, { name: string; text: string }> = {
  feuerstahl: {
    name: 'Ferro rod',
    text: 'The ferrocerium rod: sizes, alloys, care and how long it lasts.',
  },
  striker: {
    name: 'Striker',
    text: 'The scraper: edge, material, handle and technique for striking.',
  },
  verbindung: {
    name: 'Tether',
    text: 'Shock cord, cord or chain: how rod and striker stay together.',
  },
  sicherheit: {
    name: 'Safety',
    text: 'Lighting a fire safely, keeping watch over it and putting it out.',
  },
  recht: {
    name: 'Law',
    text: 'Where fires are allowed and what you need to bear in mind.',
  },
};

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
