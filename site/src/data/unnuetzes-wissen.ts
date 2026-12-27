// Entries of the page "Unnützes Wissen für Nerds" (src/pages/unnuetzes-wissen.astro). Each entry becomes its own
// H2 section, in this order. To add one, append an object to EINTRAEGE: `id` (anchor, lower case, hyphens), `titel`
// (the H2), `absaetze` (plain text, typographic quotes), optionally `beispiele` (a lead-in sentence and sources,
// each with `begriff`, `titel`, `url`, `abgerufen` as YYYY-MM-DD), a table after the paragraphs (`tabelle`, its
// scroll region is named after the H2) and a sentence after it (`nachsatz`). Only the operator's text goes in here, and
// only with his approval; the comment above each entry says when it was approved.

export interface Beispiel {
  /** The term as the shop writes it. */
  begriff: string;
  /** Product and shop. */
  titel: string;
  url: string;
  /** Date the page was retrieved (YYYY-MM-DD). */
  abgerufen: string;
}

export interface Tabelle {
  /** Column headings; the first column names the row (row header). */
  kopf: string[];
  zeilen: {
    zellen: string[];
    /** Source of the row: the text of the last cell links there. Proof only, never a shop or affiliate link. */
    url?: string;
  }[];
}

export interface Eintrag {
  id: string;
  /** H2 of the section. */
  titel: string;
  absaetze: string[];
  tabelle?: Tabelle;
  /** Paragraph after the table. */
  nachsatz?: string;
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
  // TEXT VOM BETREIBER (freigegeben am 2026-12-27): titel, absaetze, tabelle und nachsatz. Die Links der Spalte
  // „Quelle“ sind nur Belege (abgerufen am 2026-12-27), keine Kauf- oder Affiliate-Links.
  {
    id: 'firecord-im-feuerstahl-set',
    titel: 'Welches Feuerstahl-Set hat FireCord?',
    absaetze: [
      'Von meinen zwölf Sets wirbt nur eines mit FireCord: der Exotac polySTRIKER XL. In seiner Schnur steckt ein roter Faden, der sich mit einem Funken anzünden lässt und laut Hersteller wie eine Kerze brennt.',
      'Drei weitere Sets haben eine Schnur mit Extras, die aber nicht FireCord heißt. Beim Beast von Forest Fundamentals sind es gewachste Jute, Angelschnur und Kupferdraht, beim Bushmen Hardy XL Zunder, Angelschnur und Draht, beim Ödland XXL ein gewachster Docht, Angelschnur und ein Baumwollfaden.',
    ],
    tabelle: {
      kopf: ['Set', 'Schnur laut Anbieter', 'Quelle, Stand 27.12.2026'],
      zeilen: [
        {
          zellen: ['Exotac polySTRIKER XL', '550 FIRECORD', 'Hersteller'],
          url: 'https://www.exotac.com/products/polystriker-xl',
        },
        {
          zellen: [
            'Forest Fundamentals Beast 8 Zoll',
            '550 „Survival“-Paracord mit gewachster Jute, Angelschnur und Kupferdraht',
            'Hersteller',
          ],
          url: 'https://forestfundamentals.com/products/beast-fire-starter%E2%84%A2',
        },
        {
          zellen: ['Bushmen Hardy XL', 'Paracord mit Zunder, Angelschnur und Draht', 'Hersteller'],
          url: 'https://bushmen.pl/en/product/krzesiwo-xl-hardy/',
        },
        {
          zellen: ['Lebe die Wildnis XXL', 'Paracord mit Reflektorstreifen', 'Hersteller'],
          url: 'https://lebe-die-wildnis.de/xxl_feuerstahl/',
        },
        {
          zellen: ['Outdoor Ninja The Legend XXXL', 'Paracord', 'Hersteller-Shop'],
          url: 'https://outdoorninja.shop/products/feuerstahl-the-legend-xxxl-23cm-323g',
        },
        { zellen: ['Ember Rock XXL', 'Paracord', 'Produkttitel bei Amazon'] },
        { zellen: ['Newaner XXL', 'Paracord', 'Produkttitel bei Amazon'] },
        {
          zellen: ['Wildo Fire-Flash Pro Large', 'Paracord', 'Hersteller, Katalog 2023'],
          url: 'https://www.wildo.se/wp-content/uploads/2023/01/Wildo_Catalog_2023.pdf',
        },
        { zellen: ['Light My Fire Army', 'keine Angabe gefunden', 'Hersteller'] },
        {
          zellen: ['Ours Furtif XL', 'keine Angabe zur Schnur', 'Hersteller'],
          url: 'https://oursfurtif.com/produit/pierre-a-feu-xl/',
        },
        {
          zellen: ['Ödland XXL 20 cm', 'Paracord mit gewachstem Docht, Angelschnur und Baumwollfaden', 'laut Anbieter'],
        },
        { zellen: ['Silent Bushcraft XXXL', 'keine Schnur, weil kein Loch', 'meine eigenen Messdaten'] },
      ],
    },
    nachsatz:
      'Du kannst es an deinen Sets selbst prüfen: Schieb am Schnurende den Mantel zurück. FireCord hat innen einen roten Faden.',
  },
];
