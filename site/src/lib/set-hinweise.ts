// The note on the closed card of a set on the comparison page (src/components/Messdaten.astro), directly under its name:
// what differs from the set as sold (approved by the operator, 25 December 2026). Two sources:
// - what a set comes without (no cord, no striker) follows from its data, in the words of the set finder
//   (`lieferumfangText()` in src/lib/setfinder-texte.ts), for every set it applies to;
// - SET_HINWEISE names the other sets by their product id: a fixed text in both languages, or "notiz" for my own note on
//   the set (`notiz` / `notiz_en`), which the block "Schnur" of that card then does not repeat.
// MARKEN_HINWEISE is a second note, under the marks of a card (operator, 30 December 2026): what the mark "Für Kinder
// geeignet" refers to.
// STRIKER_HINWEISE are the notes on the striker of a set (operator, 1 January 2027), for the card (under the marks, or in
// their place on a card without marks) and for the set finder (src/components/SetfinderErgebnis.astro). Where they name
// the Wildo striker, they say that it only comes in its set (operator, 2 January 2027): on the cards and in the set finder,
// also for the Ours Furtif XL with that striker.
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

/** "replace the striker" and "lengthen the cord" with their links, the end of the sentence of the notes below. */
const STRIKER_UND_SCHNUR: Record<Sprache, Textteil[]> = {
  de: [
    {
      text: 'Striker zu ersetzen',
      pfad: `${pfade.artikel('striker-worauf-achten')}#meine-drei-besten-striker-im-vergleich-mit-einem-günstigen-multitool-striker`,
    },
    { text: ' und die ' },
    { text: 'Schnur zu verlängern', pfad: `${pfade.artikel('verbindung-shockcord-worauf-achten')}#rechner-schnur` },
    { text: '.' },
  ],
  en: [
    {
      text: 'replacing the striker',
      pfad: `${pfadeEn.artikel('buying-a-striker')}#my-three-best-strikers-compared-with-a-cheap-multi-tool-striker`,
    },
    { text: ' and ' },
    { text: 'lengthening the cord', pfad: `${pfadeEn.artikel('paracord-or-shock-cord')}#rechner-schnur` },
    { text: '.' },
  ],
};

/** Each note quotes the mark for children as the card shows it, so the wording comes in as `marke`. */
export const MARKEN_HINWEISE: Readonly<Record<string, Record<Sprache, (marke: string) => Textteil[]>>> = {
  'set-oedland-xxl-20-cm': {
    de: (marke) => [
      { text: `„${marke}“ bezieht sich auf die Stablänge. Ich empfehle, den ` },
      ...STRIKER_UND_SCHNUR.de,
    ],
    en: (marke) => [{ text: `‘${marke}’ refers to the rod length. I recommend ` }, ...STRIKER_UND_SCHNUR.en],
  },
};

/** One sharp edge and a short handle: the Outdoor Ninja (card and set finder) and the Ödland (set finder). */
const EINE_KANTE: Record<Sprache, Textteil[]> = {
  de: [
    { text: 'Der Striker hat nur eine scharfe Kante und wenig Griff. Ich empfehle, den ' },
    ...STRIKER_UND_SCHNUR.de,
  ],
  en: [{ text: 'The striker has only one sharp edge and not much handle. I recommend ' }, ...STRIKER_UND_SCHNUR.en],
};
/** The section on soft rods and the Sharpal, with my reason for the recommendation for children. */
const ZU_WEICH: Record<Sprache, string> = {
  de: `${pfade.artikel('striker-worauf-achten')}#passt-jeder-striker-zu-jedem-stab`,
  en: `${pfadeEn.artikel('buying-a-striker')}#does-every-striker-suit-every-rod`,
};

/** Where to get the Wildo striker, wherever a set is recommended with it (operator, 2 January 2027). */
const WILDO_NUR_IM_SET: Record<Sprache, string> = {
  de: 'Den Wildo-Striker gibt es nur im Set Wildo Fire-Flash Pro Large.',
  en: 'The Wildo striker is only sold as part of the Wildo Fire-Flash Pro Large set.',
};
const NUR_IM_SET: Record<Sprache, Textteil[]> = {
  de: [{ text: WILDO_NUR_IM_SET.de }],
  en: [{ text: WILDO_NUR_IM_SET.en }],
};

/**
 * The notes on the striker by product id. `karte`: on the card of the comparison page (the Ödland has its note in
 * MARKEN_HINWEISE there). `finder`: in the result of the set finder, not where it shows the set with another striker
 * (from 15, `andererStriker`); there `finderAndererStriker` stands instead (the striker of `anderer_striker_ab_15` in
 * src/data/set-regeln.json).
 */
export const STRIKER_HINWEISE: Readonly<
  Record<
    string,
    {
      karte?: Record<Sprache, Textteil[]>;
      finder: Record<Sprache, Textteil[]>;
      finderAndererStriker?: Record<Sprache, Textteil[]>;
    }
  >
> = {
  'set-silent-bushcraft-xxxl-sharpal-129n': {
    karte: {
      de: [
        {
          text: 'Der Stab ist für diesen Striker eigentlich zu weich: große Späne, wenige Funken. Für Kinder und Jugendliche bis 14 Jahre empfehle ich das Set ',
        },
        { text: 'trotzdem', pfad: ZU_WEICH.de },
        { text: `, ab 15 Jahren mit dem Wildo-Striker. ${WILDO_NUR_IM_SET.de}` },
      ],
      en: [
        { text: 'The rod is actually too soft for this striker: large shavings, few sparks. I ' },
        { text: 'still', pfad: ZU_WEICH.en },
        {
          text: ` recommend the set for children and teenagers up to age 14; from age 15, I recommend it with the Wildo striker. ${WILDO_NUR_IM_SET.en}`,
        },
      ],
    },
    finder: {
      de: [
        { text: 'Stab eigentlich zu weich für diesen Striker, für Kinder und Jugendliche bis 14 Jahre ' },
        { text: 'trotzdem empfohlen', pfad: ZU_WEICH.de },
        { text: '.' },
      ],
      en: [
        { text: 'Rod actually too soft for this striker, ' },
        { text: 'still recommended', pfad: ZU_WEICH.en },
        { text: ' for children and teenagers up to age 14.' },
      ],
    },
    finderAndererStriker: NUR_IM_SET,
  },
  'set-ours-furtif-xl-wildo-striker': { karte: NUR_IM_SET, finder: NUR_IM_SET },
  'set-outdoor-ninja-the-legend-xxxl': { karte: EINE_KANTE, finder: EINE_KANTE },
  'set-oedland-xxl-20-cm': { finder: EINE_KANTE },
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
 * Build-time guard, as `pruefeSetFotos()`: every key of `SET_HINWEISE`, `MARKEN_HINWEISE` and `STRIKER_HINWEISE`
 * has to be the id of a measured set, otherwise the note would silently show nowhere. Without any measured set there is nothing to check.
 */
export function pruefeSetHinweise(setIds: readonly string[]): void {
  if (setIds.length === 0) return;
  const unbekannt = [
    ...new Set([SET_HINWEISE, MARKEN_HINWEISE, STRIKER_HINWEISE].flatMap((liste) => Object.keys(liste))),
  ].filter((id) => !setIds.includes(id));
  if (unbekannt.length > 0)
    throw new Error(
      `src/lib/set-hinweise.ts: ${unbekannt.map((id) => `"${id}"`).join(', ')} ${unbekannt.length === 1 ? 'is' : 'are'} not (a) measured set id(s); the note would be shown nowhere. Use the product id of a set with measurements.`,
    );
}
