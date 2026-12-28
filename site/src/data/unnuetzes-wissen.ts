// Entries of the page "Unnützes Wissen für Nerds" (src/pages/unnuetzes-wissen.astro) and of its translation
// "Useless knowledge for nerds" (src/pages/en/useless-knowledge.astro), both rendered by
// src/components/UnnuetzesWissen.astro. Each entry becomes its own H2 section, in this order, with the same `id`
// (anchor) in both languages. To add one, append an object to EINTRAEGE and its translation at the same place in
// EINTRAEGE_EN: `id` (anchor, lower case, hyphens), `titel` (the H2), `absaetze` (plain text, typographic quotes),
// optionally `beispiele` (a lead-in sentence and sources), a table after the paragraphs (`tabelle`, its scroll region
// is named after the H2) and a sentence after it (`nachsatz`). Addresses and access dates of the sources are written
// once (BEISPIELE, BELEGE, STAND_FIRECORD) and used by both languages. Only the operator's text goes in here, and only with his
// approval; the comment above each entry says when it was approved. The English text is a translation
// (docs/glossar.md), checked by a second agent.

import { datumEnglisch } from '../lib/format';

export interface Beispiel {
  /** The term as the shop writes it. */
  begriff: string;
  /** The product. */
  produkt: string;
  /** The shop, if the German title names it after the product ("bei …", on the English page "at …"). */
  shop?: string;
  /** The product title is German: the English page marks it as such (<cite lang="de">). */
  deutsch?: boolean;
  /** German title: product and shop. */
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
  /**
   * German trade names that the paragraphs quote in ‘…’ (English only): the page marks each as <q lang="de">, so that
   * screen readers pronounce it as German.
   */
  deutscheBegriffe?: string[];
  tabelle?: Tabelle;
  /** Paragraph after the table. */
  nachsatz?: string;
  beispiele?: { einleitung: string; liste: Beispiel[] };
}

/** A source with its German title: product and, if named, "bei" and the shop. */
const beispiel = (b: Omit<Beispiel, 'titel'>): Beispiel => ({
  ...b,
  titel: b.shop ? `${b.produkt} bei ${b.shop}` : b.produkt,
});

/** The examples of the trade names (chosen and checked by an agent). Both languages. */
const BEISPIELE: Beispiel[] = [
  beispiel({
    begriff: 'Schaber',
    produkt: 'Light My Fire FireSteel 2.0 Scout',
    shop: 'Nordisches Handwerk',
    url: 'https://www.nordisches-handwerk.de/outdoor-ausruestung/outdoor-ausruestung/light-my-fire/SW11328/light-my-fire-firesteel-2.0-scout-rustyorange-feuerstahl-und-schaber',
    abgerufen: '2026-12-13',
  }),
  beispiel({
    begriff: 'Multifunktionsschaber',
    produkt: 'Ours Furtif, Feuerstahl-XL-Set mit Juteleine',
    deutsch: true,
    url: 'https://oursfurtif.com/de/produkt/feuerstahl-xl-set-firesteel-survival-mit-juteleine/',
    abgerufen: '2026-12-13',
  }),
  beispiel({
    begriff: 'Multifunktions-Schaber',
    produkt: 'Campfrei, Feuerstarter mit Pfeife',
    deutsch: true,
    url: 'https://www.campfrei.de/p/feuerstarter-mit-pfeife-feuerstein-feuerstab-feuerstahl-feuerzeug-campfrei',
    abgerufen: '2026-12-13',
  }),
  beispiel({
    begriff: 'Multitool-Striker',
    produkt: 'Outdoor Ninja, Feuerstahl The Legend Tactical',
    deutsch: true,
    url: 'https://outdoorninja.shop/products/feuerstahl-the-legend-tactical',
    abgerufen: '2026-12-13',
  }),
  beispiel({
    begriff: 'Multitool Striker',
    produkt: 'ATACAMA Feuerstahl Set 7 tlg.',
    shop: 'maxx-world',
    deutsch: true,
    url: 'https://www.maxx-world.de/products/feuerstahl-set-7-tlg-wasserfest',
    abgerufen: '2026-12-13',
  }),
];

/** Sources of the FireCord table (proof only, never a shop or affiliate link). Both languages. */
const BELEGE = {
  exotac: 'https://www.exotac.com/products/polystriker-xl',
  beast: 'https://forestfundamentals.com/products/beast-fire-starter%E2%84%A2',
  bushmen: 'https://bushmen.pl/en/product/krzesiwo-xl-hardy/',
  lebeDieWildnis: 'https://lebe-die-wildnis.de/xxl_feuerstahl/',
  outdoorNinja: 'https://outdoorninja.shop/products/feuerstahl-the-legend-xxxl-23cm-323g',
  wildo: 'https://www.wildo.se/wp-content/uploads/2023/01/Wildo_Catalog_2023.pdf',
  oursFurtif: 'https://oursfurtif.com/produit/pierre-a-feu-xl/',
};

/** Date the sources of the FireCord table were checked (YYYY-MM-DD), named in its last column heading. */
const STAND_FIRECORD = '2026-12-27';

export const EINTRAEGE: Eintrag[] = [
  // TEXT VOM BETREIBER (freigegeben am 2026-12-13, Absatz 1 geändert am 2026-12-14, Absatz 1 geändert am 2026-12-28): titel und absaetze.
  // Die Beispiele hat ein Agent ausgewählt und geprüft (abgerufen am 2026-12-13).
  {
    id: 'striker-im-handel',
    titel: 'Wie heißt der Striker im Handel?',
    absaetze: [
      'Wer ein Feuerstahl-Set sucht, findet den Striker im Handel meistens unter einem Wort mit „Schaber“, oft als „Multifunktionsschaber“ und seltener als „Multitool-Striker“.',
      'In meiner Stichprobe von 35 Feuerstahl-Sets aus deutschsprachigen Shops (Stand Dezember 2026) hieß das Teil in 11 Sets „Multifunktionsschaber“, in 5 „Multitool-Schaber“ und in 8 schlicht „Schaber“. „Multitool-Striker“ stand nur in 4 Sets, „Multifunktions-Striker“ in 3. Selbst die Schreibweise schwankt, mal mit, mal ohne Bindestrich.',
    ],
    beispiele: {
      einleitung: 'Beispiele aus dem Handel:',
      liste: BEISPIELE,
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
      kopf: ['Set', 'Schnur laut Anbieter', `Quelle, Stand ${STAND_FIRECORD.split('-').reverse().join('.')}`],
      zeilen: [
        {
          zellen: ['Exotac polySTRIKER XL', '550 FIRECORD', 'Hersteller'],
          url: BELEGE.exotac,
        },
        {
          zellen: [
            'Forest Fundamentals Beast 8 Zoll',
            '550 „Survival“-Paracord mit gewachster Jute, Angelschnur und Kupferdraht',
            'Hersteller',
          ],
          url: BELEGE.beast,
        },
        {
          zellen: ['Bushmen Hardy XL', 'Paracord mit Zunder, Angelschnur und Draht', 'Hersteller'],
          url: BELEGE.bushmen,
        },
        {
          zellen: ['Lebe die Wildnis XXL', 'Paracord mit Reflektorstreifen', 'Hersteller'],
          url: BELEGE.lebeDieWildnis,
        },
        {
          zellen: ['Outdoor Ninja The Legend XXXL', 'Paracord', 'Hersteller-Shop'],
          url: BELEGE.outdoorNinja,
        },
        { zellen: ['Ember Rock XXL', 'Paracord', 'Produkttitel bei Amazon'] },
        { zellen: ['Newaner XXL', 'Paracord', 'Produkttitel bei Amazon'] },
        {
          zellen: ['Wildo Fire-Flash Pro Large', 'Paracord', 'Hersteller, Katalog 2023'],
          url: BELEGE.wildo,
        },
        { zellen: ['Light My Fire Army', 'Paracord', 'mein eigenes Set'] },
        {
          zellen: ['Ours Furtif XL', 'keine Angabe zur Schnur', 'Hersteller'],
          url: BELEGE.oursFurtif,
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

// Translation of EINTRAEGE (British English, docs/glossar.md), same ids, order, sources and access dates.
export const EINTRAEGE_EN: Eintrag[] = [
  {
    id: 'striker-im-handel',
    titel: 'What do German-language shops call the striker?',
    absaetze: [
      'If you are looking for a ferro rod set, you will usually find the striker in German-language shops under a word containing ‘Schaber’ (scraper), often as ‘Multifunktionsschaber’ (multifunction scraper) and less often as ‘Multitool-Striker’ (multi-tool striker).',
      'In my sample of 35 ferro rod sets from German-language shops (as of December 2026), the part was called ‘Multifunktionsschaber’ in 11 sets, ‘Multitool-Schaber’ (multi-tool scraper) in 5 and simply ‘Schaber’ in 8. ‘Multitool-Striker’ appeared in only 4 sets, ‘Multifunktions-Striker’ (multifunction striker) in 3. Even the spelling varies, sometimes with a hyphen, sometimes without.',
    ],
    deutscheBegriffe: [
      'Schaber',
      'Multifunktionsschaber',
      'Multitool-Schaber',
      'Multitool-Striker',
      'Multifunktions-Striker',
    ],
    beispiele: { einleitung: 'Examples from German-language shops:', liste: BEISPIELE },
  },
  {
    id: 'firecord-im-feuerstahl-set',
    titel: 'Which ferro rod set has FireCord?',
    absaetze: [
      'Of my twelve sets, only one is advertised with FireCord: the Exotac polySTRIKER XL. Inside its cord is a red strand that can be lit with a spark and, according to the manufacturer, burns like a candle.',
      'Three other sets have a cord with extras, but none of these cords is called FireCord. On the Beast from Forest Fundamentals, the extras are waxed jute, fishing line and copper wire; on the Bushmen Hardy XL, tinder, fishing line and wire; on the Ödland XXL, a waxed wick, fishing line and a cotton thread.',
    ],
    tabelle: {
      kopf: ['Set', 'Cord according to the seller', `Source, as of ${datumEnglisch(STAND_FIRECORD)}`],
      zeilen: [
        { zellen: ['Exotac polySTRIKER XL', '550 FIRECORD', 'Manufacturer'], url: BELEGE.exotac },
        {
          zellen: [
            'Forest Fundamentals Beast 8 (8 inch)',
            '550 ‘Survival’ paracord with waxed jute, fishing line and copper wire',
            'Manufacturer',
          ],
          url: BELEGE.beast,
        },
        {
          zellen: ['Bushmen Hardy XL', 'Paracord with tinder, fishing line and wire', 'Manufacturer'],
          url: BELEGE.bushmen,
        },
        {
          zellen: ['Lebe die Wildnis XXL', 'Paracord with reflective strips', 'Manufacturer'],
          url: BELEGE.lebeDieWildnis,
        },
        { zellen: ['Outdoor Ninja The Legend XXXL', 'Paracord', 'Manufacturer’s shop'], url: BELEGE.outdoorNinja },
        { zellen: ['Ember Rock XXL', 'Paracord', 'Product title on Amazon'] },
        { zellen: ['Newaner XXL', 'Paracord', 'Product title on Amazon'] },
        { zellen: ['Wildo Fire-Flash Pro Large', 'Paracord', 'Manufacturer, 2023 catalogue'], url: BELEGE.wildo },
        { zellen: ['Light My Fire Army', 'Paracord', 'my own set'] },
        { zellen: ['Ours Furtif XL', 'no data on the cord', 'Manufacturer'], url: BELEGE.oursFurtif },
        {
          zellen: [
            'Ödland XXL 20 cm',
            'Paracord with waxed wick, fishing line and cotton thread',
            'according to the seller',
          ],
        },
        { zellen: ['Silent Bushcraft XXXL', 'no cord, because there is no hole', 'my own measurements'] },
      ],
    },
    nachsatz:
      'You can check this on your own sets: push back the sheath at the end of the cord. FireCord has a red strand inside.',
  },
];
