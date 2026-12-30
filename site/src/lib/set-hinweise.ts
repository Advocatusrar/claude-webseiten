// The note on the closed card of a set on the comparison page (src/components/Messdaten.astro), directly under its name:
// what differs from the set as sold (approved by the operator, 25 December 2026). Two sources:
// - what a set comes without (no cord, no striker) follows from its data, in the words of the set finder
//   (`lieferumfangText()` in src/lib/setfinder-texte.ts), for every set it applies to;
// - SET_HINWEISE names the other sets by their product id: a fixed text in both languages, or "notiz" for my own note on
//   the set (`notiz` / `notiz_en`), which the block "Schnur" of that card then does not repeat.
// MARKEN_HINWEISE is a second note, under the marks of a card (operator, 30 December 2026): what the mark "Für Kinder
// geeignet" refers to.
// An id that is no measured set stops the build (`pruefeSetHinweise`, called by the two comparison pages with the sets
// of the whole collection).
import type { Messungen } from './messdaten';
import { lieferumfangText } from './setfinder-texte';
import type { Sprache } from './sprache';
import { pfade, pfadeEn } from './url';

export const SET_HINWEISE: Readonly<Record<string, Record<Sprache, string> | 'notiz'>> = {
  'set-bushmen-hardy-xl-optimiert': 'notiz',
  'set-ours-furtif-xl-wildo-striker': {
    de: 'Mit dem Wildo-Striker statt des Originalstrikers.',
    en: 'With the Wildo striker instead of the original striker.',
  },
};

/** A piece of a note with links: plain text, or a link to a path of `pfade` / `pfadeEn` without the base. */
export interface Textteil {
  text: string;
  pfad?: string;
}

/** Each note quotes the mark for children as the card shows it, so the wording comes in as `marke`. */
export const MARKEN_HINWEISE: Readonly<Record<string, Record<Sprache, (marke: string) => Textteil[]>>> = {
  'set-oedland-xxl-20-cm': {
    de: (marke) => [
      { text: `„${marke}“ bezieht sich auf die Stablänge. Ich empfehle, den ` },
      {
        text: 'Striker zu ersetzen',
        pfad: `${pfade.artikel('striker-worauf-achten')}#meine-drei-besten-striker-im-vergleich-mit-einem-günstigen-multitool-striker`,
      },
      { text: ' und die ' },
      {
        text: 'Schnur zu verlängern',
        pfad: `${pfade.artikel('verbindung-shockcord-worauf-achten')}#rechner-schnur`,
      },
      { text: '.' },
    ],
    en: (marke) => [
      { text: `‘${marke}’ refers to the rod length. I recommend ` },
      {
        text: 'replacing the striker',
        pfad: `${pfadeEn.artikel('buying-a-striker')}#my-three-best-strikers-compared-with-a-cheap-multi-tool-striker`,
      },
      { text: ' and ' },
      { text: 'lengthening the cord', pfad: `${pfadeEn.artikel('paracord-or-shock-cord')}#rechner-schnur` },
      { text: '.' },
    ],
  },
};

export interface SetHinweis {
  text: string;
  /** The text is the note of the set itself, so the card must not show the note a second time. */
  ausNotiz: boolean;
}

/** The note of one set, from its id and its measurements; undefined if its card has none. */
export function setHinweis(id: string, m: Messungen, sprache: Sprache): SetHinweis | undefined {
  const eintrag = SET_HINWEISE[id];
  const eigener = eintrag === 'notiz' ? (sprache === 'de' ? m.notiz : m.notiz_en) : eintrag?.[sprache];
  const lieferumfang = lieferumfangText(
    { ohneSchnur: m.schnurmessung === 'keine-schnur', ohneStriker: m.striker_nicht_im_lieferumfang === true },
    sprache,
  );
  const text = [lieferumfang, eigener].filter(Boolean).join(' ');
  return text ? { text, ausNotiz: eintrag === 'notiz' && Boolean(eigener) } : undefined;
}

/**
 * Build-time guard, as `pruefeSetFotos()`: every key of `SET_HINWEISE` and `MARKEN_HINWEISE` has to be the id of a
 * measured set, otherwise the note would silently show nowhere. Without any measured set there is nothing to check.
 */
export function pruefeSetHinweise(setIds: readonly string[]): void {
  if (setIds.length === 0) return;
  const unbekannt = [...Object.keys(SET_HINWEISE), ...Object.keys(MARKEN_HINWEISE)].filter(
    (id) => !setIds.includes(id),
  );
  if (unbekannt.length > 0)
    throw new Error(
      `src/lib/set-hinweise.ts: ${unbekannt.map((id) => `"${id}"`).join(', ')} ${unbekannt.length === 1 ? 'is' : 'are'} not (a) measured set id(s); the note would be shown nowhere. Use the product id of a set with measurements.`,
    );
}
