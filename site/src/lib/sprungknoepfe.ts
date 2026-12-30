// The two buttons under the title of an article (operator, 30 December 2026), German and English, by the id of the German
// article (the English page looks it up by `original`). A target is an anchor on the article itself or a path of `pfade`
// / `pfadeEn` without the base. A wrong anchor is reported by scripts/check-site.mjs; an id that is no published article
// stops the build (`pruefeSprungknoepfe`, called by the German article page).
import type { Sprache } from './sprache';
import { pfade, pfadeEn } from './url';

export interface Sprungknopf {
  text: string;
  ziel: string;
}

export interface Sprungknoepfe extends Record<Sprache, readonly [Sprungknopf, Sprungknopf]> {
  /** The tight spacing between the title and the text, so that "Kurz gesagt" still ends on the first phone screen. */
  eng?: boolean;
}

export const SPRUNGKNOEPFE: Readonly<Record<string, Sprungknoepfe>> = {
  'feuerstahl-benutzen': {
    eng: true,
    de: [
      { text: 'Zur Checkliste', ziel: '#checkliste-die-wichtigsten-grundlagen-für-erfolgreiche-zündversuche' },
      { text: 'Zur Fehlersuche', ziel: '#fehlersuche' },
    ],
    en: [
      { text: 'To the checklist', ziel: '#checklist-the-key-basics-for-successful-ignition-attempts' },
      { text: 'To troubleshooting', ziel: '#troubleshooting' },
    ],
  },
  'feuerstahl-worauf-achten': {
    de: [
      { text: 'Zum Set-Finder', ziel: pfade.setFinder },
      { text: 'Zur Lebensdauer', ziel: '#wie-lange-hält-ein-feuerstahl' },
    ],
    en: [
      { text: 'To the set finder', ziel: pfadeEn.setFinder },
      { text: 'How long a rod lasts', ziel: '#how-long-does-a-ferro-rod-last' },
    ],
  },
  'striker-worauf-achten': {
    de: [
      { text: 'Zu den Messwerten', ziel: '#was-zeigen-meine-messungen-an-elf-strikern' },
      {
        text: 'Zu meinen drei besten Strikern',
        ziel: '#meine-drei-besten-striker-im-vergleich-mit-einem-günstigen-multitool-striker',
      },
    ],
    en: [
      { text: 'To the measurements', ziel: '#what-do-my-measurements-of-eleven-strikers-show' },
      { text: 'To my three best strikers', ziel: '#my-three-best-strikers-compared-with-a-cheap-multi-tool-striker' },
    ],
  },
  'verbindung-shockcord-worauf-achten': {
    de: [
      { text: 'Zum Schnur-Rechner', ziel: '#rechner-schnur' },
      { text: 'Zu den Messwerten', ziel: '#messwerte-im-detail' },
    ],
    en: [
      { text: 'To the cord calculator', ziel: '#rechner-schnur' },
      { text: 'To the measurements', ziel: '#the-measurements-in-detail' },
    ],
  },
};

/**
 * Build-time guard, as `pruefeSetHinweise()`: every key of `SPRUNGKNOEPFE` has to be the id of a published German
 * article, otherwise the buttons would silently show nowhere. Without any article there is nothing to check.
 */
export function pruefeSprungknoepfe(artikelIds: readonly string[]): void {
  if (artikelIds.length === 0) return;
  const unbekannt = Object.keys(SPRUNGKNOEPFE).filter((id) => !artikelIds.includes(id));
  if (unbekannt.length > 0)
    throw new Error(
      `src/lib/sprungknoepfe.ts: ${unbekannt.map((id) => `"${id}"`).join(', ')} ${unbekannt.length === 1 ? 'is' : 'are'} not (a) published article id(s); the buttons would be shown nowhere. Use the file name of a published German article.`,
    );
}
