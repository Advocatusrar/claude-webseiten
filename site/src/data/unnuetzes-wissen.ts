// Entries of the page "Unnützes Wissen für Nerds" (src/pages/unnuetzes-wissen.astro). Each entry becomes its own
// H2 section, in this order. To add one, append an object to EINTRAEGE: `id` (anchor, lower case, hyphens), `titel`
// (the H2), `absaetze` (plain text, typographic quotes), optionally `beispiele` (a lead-in sentence and sources,
// each with `begriff`, `titel`, `url`, `abgerufen` as YYYY-MM-DD). Only the operator's text goes in here, and only
// with his approval; the comment above each entry says when it was approved.

export interface Beispiel {
  /** The term as the shop writes it. */
  begriff: string;
  /** Product and shop. */
  titel: string;
  url: string;
  /** Date the page was retrieved (YYYY-MM-DD). */
  abgerufen: string;
}

export interface Eintrag {
  id: string;
  /** H2 of the section. */
  titel: string;
  absaetze: string[];
  beispiele?: { einleitung: string; liste: Beispiel[] };
}

export const EINTRAEGE: Eintrag[] = [
  // TEXT VOM BETREIBER (freigegeben am 2026-12-13, Absatz 1 geändert am 2026-12-14): titel und absaetze.
  // Die Beispiele hat ein Agent ausgewählt und geprüft (abgerufen am 2026-12-13).
  {
    id: 'striker-im-handel',
    titel: 'Wie heißt der Striker im Handel?',
    absaetze: [
      'Wer so ein Set sucht, findet den Striker im Handel meistens unter einem Wort mit „Schaber“, oft als „Multifunktionsschaber“ und seltener als „Multitool-Striker“.',
      'In meiner Stichprobe von 35 Feuerstahl-Sets aus deutschsprachigen Shops (Stand Dezember 2026) hieß das Teil in 11 Sets „Multifunktionsschaber“, in 5 „Multitool-Schaber“ und in 8 schlicht „Schaber“. „Multitool-Striker“ stand nur in 4 Sets, „Multifunktions-Striker“ in 3. Selbst die Schreibweise schwankt, mal mit, mal ohne Bindestrich.',
    ],
    beispiele: {
      einleitung: 'Beispiele aus dem Handel:',
      liste: [
        {
          begriff: 'Schaber',
          titel: 'Light My Fire FireSteel 2.0 Scout bei Nordisches Handwerk',
          url: 'https://www.nordisches-handwerk.de/outdoor-ausruestung/outdoor-ausruestung/light-my-fire/SW11328/light-my-fire-firesteel-2.0-scout-rustyorange-feuerstahl-und-schaber',
          abgerufen: '2026-12-13',
        },
        {
          begriff: 'Multifunktionsschaber',
          titel: 'Ours Furtif, Feuerstahl-XL-Set mit Juteleine',
          url: 'https://oursfurtif.com/de/produkt/feuerstahl-xl-set-firesteel-survival-mit-juteleine/',
          abgerufen: '2026-12-13',
        },
        {
          begriff: 'Multifunktions-Schaber',
          titel: 'Campfrei, Feuerstarter mit Pfeife',
          url: 'https://www.campfrei.de/p/feuerstarter-mit-pfeife-feuerstein-feuerstab-feuerstahl-feuerzeug-campfrei',
          abgerufen: '2026-12-13',
        },
        {
          begriff: 'Multitool-Striker',
          titel: 'Outdoor Ninja, Feuerstahl The Legend Tactical',
          url: 'https://outdoorninja.shop/products/feuerstahl-the-legend-tactical',
          abgerufen: '2026-12-13',
        },
        {
          begriff: 'Multitool Striker',
          titel: 'ATACAMA Feuerstahl Set 7 tlg. bei maxx-world',
          url: 'https://www.maxx-world.de/products/feuerstahl-set-7-tlg-wasserfest',
          abgerufen: '2026-12-13',
        },
      ],
    },
  },
];
