// Ways to get larger type, shared by the browser tests for larger type (hero, navigation, calculators, every page): the
// browser setting for the font size (24 px instead of 16 px; this also changes what rem means in media queries, so 40rem
// is 960 px) and a root font size of 150 % set on the page (media queries keep 16 px per rem). Both give a root font
// size of 24 px. And both again at twice the normal size: a browser font size of 32 px (as with 200 % text zoom) and a
// root font size of 200 %, both a root font size of 32 px. SCHRIFTEN adds the default font size to the first two.
//
// Also shared by the specs for larger type on narrow screens (navigation, calculators, every page): how they load a
// page (laden) and which pages, type sizes and widths they load (the lists at the end). Those specs set the viewport
// themselves and measure layout only, so they run in one project; the lists live here so that projekt-gleich.spec.ts
// compares both projects for every one of these cases (see projekte.ts).
import { expect, type Page } from '@playwright/test';
import { STARTSEITEN, type Sprache } from './hilfen';

export type Vergroesserung = {
  name: string;
  /** The root font size in px it gives. */
  wurzel: number;
  /** Before the page is loaded. */
  einstellen: (page: Page) => Promise<void>;
  /** After the page is loaded. */
  nachLaden?: (page: Page) => Promise<void>;
};

/**
 * The browser setting for the font size (DevTools protocol), set before the page is loaded: the root font size, and
 * what rem means in media queries. Named "browser font size <px> px" and the addition, if any; ab48 in hero-funken.ts
 * reads the name.
 */
export function browserSchrift(wurzel: number, zusatz = ''): Vergroesserung {
  return {
    name: `browser font size ${wurzel} px${zusatz}`,
    wurzel,
    einstellen: async (page) => {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Page.enable');
      await cdp.send('Page.setFontSizes', { fontSizes: { standard: wurzel } });
    },
  };
}

/** Root font size in px with either of the two. */
export const GROSSE_WURZEL = 24;

export const VERGROESSERUNGEN: Vergroesserung[] = [
  browserSchrift(GROSSE_WURZEL),
  {
    name: 'root font size 150 %',
    wurzel: GROSSE_WURZEL,
    einstellen: async () => {},
    nachLaden: async (page) => {
      await page.addStyleTag({ content: 'html { font-size: 150% }' });
    },
  },
];

/** Root font size in px without any enlargement. */
export const NORMALE_WURZEL = 16;

/** The default font size and both ways to get larger type. */
export const SCHRIFTEN: Vergroesserung[] = [
  { name: 'the default font size', wurzel: NORMALE_WURZEL, einstellen: async () => {} },
  ...VERGROESSERUNGEN,
];

/** Root font size in px at twice the normal size. */
export const DOPPELTE_WURZEL = 32;

/** The same two ways at twice the normal size. */
export const VERDOPPELUNGEN: Vergroesserung[] = [
  browserSchrift(DOPPELTE_WURZEL, ' (200 % text zoom)'),
  {
    name: 'root font size 200 %',
    wurzel: DOPPELTE_WURZEL,
    einstellen: async () => {},
    nachLaden: async (page) => {
      await page.addStyleTag({ content: 'html { font-size: 200% }' });
    },
  },
];

/**
 * Smaller type: a browser font size below the default (12, 14 and 15 px). It changes what rem means in media queries
 * too, so 48rem is 576, 672 and 720 px, and the heading of the start page is smaller there than anywhere from 48rem at
 * the default size (hero-klein-de.spec.ts).
 */
export const VERKLEINERUNGEN: Vergroesserung[] = [12, 14, 15].map((wurzel) => browserSchrift(wurzel));

/** Height of the viewport in the specs for larger type on narrow screens: they set it with the width. */
export const HOEHE = 800;

/**
 * Loads a page as the specs for larger type do: the viewport at the width (and HOEHE), the setting before loading,
 * the page (its status checked, 200 unless given), the setting after loading, and the fonts.
 */
export async function laden(
  page: Page,
  schrift: Vergroesserung,
  ort: { pfad: string; breite: number; status?: number },
): Promise<void> {
  await page.setViewportSize({ width: ort.breite, height: HOEHE });
  await schrift.einstellen(page);
  const antwort = await page.goto(ort.pfad);
  expect(antwort?.status(), `/${ort.pfad}: status`).toBe(ort.status ?? 200);
  await schrift.nachLaden?.(page);
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

/**
 * A page font wider than the one these tests were written with (Inter): DejaVu Sans, the widest of the fonts the page
 * falls back to on other systems (RUECKFALL in hero-funken.ts; on Linux system-ui is often DejaVu Sans). Reported bug:
 * only in the CI, whose font is wider than Inter, the stacked age table on /en/comparison/ scrolled sideways by 25 px at
 * 320 px with twice the normal size, because the bold word "(assumptions)" of its caption was wider than the room the
 * padding left; with DejaVu Sans forced the same happened locally, by the same 25 px, and on /vergleichstest/ the table
 * of the fixed parameters scrolled by 14 px ("Lebensdauer-").
 */
export const BREITE_SCHRIFT = 'DejaVu Sans';

/** The stacked table areas of a page (tables marked for small screens, see .tabelle-stapel in global.css). */
export const STAPEL = '.tabelle-scroll.tabelle-stapel';

/**
 * Forces a font as the page font (--font in global.css), as a system whose system-ui is that font draws the page, and
 * waits until the page is laid out and painted with it (the DevTools protocol reports the fonts of the last layout).
 * Returns the style element; removing it gives the page font back.
 */
export async function seitenschrift(page: Page, schrift: string) {
  const stil = await page.addStyleTag({ content: `:root { --font: '${schrift}' }` });
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.body.getBoundingClientRect();
    await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
  });
  return stil;
}

/** Widths of the check of every page (schriftgroesse-alle-seiten.spec.ts), each with SCHRIFTEN. */
export const BREITEN_ALLE_SEITEN = [320, 360];

/**
 * The navigation checks (nav-schriftgroesse.spec.ts): every page of seiten with VERGROESSERUNGEN at every width of
 * breiten (with the browser setting 30rem is 720 px, so 640 px still gets the narrow layout); at the default font size
 * the rows at the widths of raster on the pages of each language, and one row at breit on one page of each language.
 */
export const NAVIGATION = {
  seiten: [
    { pfad: STARTSEITEN.de, sprache: 'de', aktuell: { text: 'Start', wert: 'page' } },
    { pfad: 'vergleichstest/', sprache: 'de', aktuell: { text: 'Vergleichstest', wert: 'page' } },
    { pfad: 'blog/feuerstahl-mit-kindern/', sprache: 'de', aktuell: { text: 'Blog', wert: 'true' } },
    { pfad: 'ueber-mich/', sprache: 'de', aktuell: { text: 'Über mich', wert: 'page' } },
    // The contact page is in the footer, not in the menu (operator, 14 December 2026): no entry is current there.
    { pfad: 'kontakt/', sprache: 'de' },
    { pfad: STARTSEITEN.en, sprache: 'en', aktuell: { text: 'Home', wert: 'page' } },
    { pfad: 'en/comparison/', sprache: 'en', aktuell: { text: 'Comparison', wert: 'page' } },
    { pfad: 'en/about/', sprache: 'en', aktuell: { text: 'About me', wert: 'page' } },
    { pfad: 'en/contact/', sprache: 'en' },
    { pfad: 'en/privacy/', sprache: 'en' },
  ] as { pfad: string; sprache: Sprache; aktuell?: { text: string; wert: 'page' | 'true' } }[],
  breiten: [320, 360, 390, 640],
  raster: {
    de: [STARTSEITEN.de, 'vergleichstest/'],
    en: [STARTSEITEN.en, 'en/comparison/', 'en/contact/'],
    breiten: [320, 360],
  },
  breit: { breite: 1280, de: STARTSEITEN.de, en: 'en/contact/' },
} as const;

/**
 * The calculator checks (rechner-schriftgroesse.spec.ts): the German calculators page with SCHRIFTEN at every width of
 * breiten, and both calculators pages with VERDOPPELUNGEN at every width of doppelt. The calculators pages have no age
 * table since 18 December 2026 (the age calculator there covers only ages from 18); the mark of the current row in the
 * age table is checked on the pages that have it: MARKIERUNG. The stacked tables of every page: TABELLEN.
 */
export const RECHNER = {
  seiten: { de: 'rechner/', en: 'en/calculators/' },
  breiten: [320, 360, 390, 640, 1280],
  doppelt: [320, 360],
  breit: 1280,
} as const;

/**
 * The checks of the stacked tables (STAPEL) of every page that has some (tabellen-schriftgroesse.spec.ts; the pages
 * come from seitenliste.ts), with VERDOPPELUNGEN at every width of breiten (those of the calculator checks at twice the
 * size): with BREITE_SCHRIFT as the page font on every such page, and with the page font on every such page but the
 * calculators pages (RECHNER.seiten), whose stacked tables the calculator checks check with VERDOPPELUNGEN at these
 * widths. One page load per page, type size and font.
 */
export const TABELLEN = { breiten: RECHNER.doppelt } as const;

/**
 * The cards of the sets on the comparison pages (ul.set-karten, Messdaten.astro), which replaced the stacked table of
 * the sets on 18 December 2026, each with its "Alle Maße" open: checked in tabellen-schriftgroesse.spec.ts like the
 * stacked tables and at their widths, with VERDOPPELUNGEN, in the page font and with BREITE_SCHRIFT forced (rahmen:
 * every card a frame of seitenlage in ueberlauf.ts; anzahl: the cards of each page). schriftgroesse-alle-seiten.spec.ts
 * checks against the crawler that these are exactly the pages the site delivers with such cards.
 */
export const KARTEN = {
  seiten: ['vergleichstest/', 'en/comparison/'],
  liste: 'ul.set-karten',
  rahmen: 'ul.set-karten > li.set-karte',
  anzahl: 13,
  breiten: TABELLEN.breiten,
} as const;

/**
 * The cord calculator in its article (rechner-schnur.spec.ts, layout on narrow screens): at 320 and 390 px with the
 * default font size and twice the normal size (browser font size 32 px), in the page font and with BREITE_SCHRIFT. In
 * the English article (since 28 December 2026) at 320 px with twice the normal size, and at 390 px with the default
 * size, where its labels of the two extensions take different numbers of lines.
 */
export const SCHNUR_RECHNER = {
  seite: 'blog/verbindung-shockcord-worauf-achten/',
  schriften: [SCHRIFTEN[0], VERDOPPELUNGEN[0]],
  breiten: [320, 390],
  en: {
    seite: 'en/blog/paracord-or-shock-cord/',
    faelle: [
      { schrift: VERDOPPELUNGEN[0], breite: 320 },
      { schrift: SCHRIFTEN[0], breite: 390 },
    ],
  },
} as const;

/** A page loaded with one type size at some widths by the specs above. */
export type Messfall = { pfad: string; schrift: Vergroesserung; breiten: number[] };

/**
 * The pages with the age table "Alle Altersgruppen" / "All age groups" and its mark of the current row: since
 * 18 December 2026 only "Nach dem Feuerkurs" and its English page (ages 5 to 17, several groups); the calculators pages
 * cover only ages from 18, one group, and have no table.
 */
export const ALTERSTABELLE = {
  seiten: { de: 'nach-dem-feuerkurs/', en: 'en/after-the-fire-lighting-course/' },
} as const;

/**
 * The checks of the mark of the current row alone (rechner-schriftgroesse.spec.ts), one per page and type size, on both
 * pages with the age table (ALTERSTABELLE): with SCHRIFTEN at every width of RECHNER.breiten, and with VERDOPPELUNGEN
 * at the widths of RECHNER.doppelt and on a wide screen (RECHNER.breit), where the mark keeps to one line. These are
 * the type sizes and widths at which the calculator checks looked at the mark while the table stood on the calculators
 * pages.
 */
export const MARKIERUNG: Messfall[] = Object.values(ALTERSTABELLE.seiten).flatMap((pfad) => [
  ...SCHRIFTEN.map((schrift) => ({ pfad, schrift, breiten: [...RECHNER.breiten] })),
  ...VERDOPPELUNGEN.map((schrift) => ({ pfad, schrift, breiten: [...RECHNER.doppelt, RECHNER.breit] })),
]);

/**
 * The head of a target group page with photo at twice the normal root size and 640 px (zielgruppen.spec.ts): the
 * longest title (Selbstversorger); with the root font size the media query 40rem still counts 16 px, so the photo
 * column stands beside the title (with the browser setting 40rem is 1280 px and the photo follows the lead).
 */
export const ZIELGRUPPE_KOPF = {
  pfad: 'blog/zielgruppe/selbstversorger/',
  schrift: VERDOPPELUNGEN[1],
  breite: 640,
} as const;

/**
 * Both start pages at twice the normal size (schriftgroesse-alle-seiten.spec.ts), with VERDOPPELUNGEN at the narrowest
 * width: the start pages pack the most short pieces side by side (the numbers of the proof strip, the target group
 * chips, the German ones with "(noch keine Artikel)" for a group without articles), the kind of content that has
 * pushed a page sideways before. Kept as a guard against that bug since the redesign of 11 December 2026 removed the
 * cards it was found in: the article count of the target group cards ("Noch keine Artikel") kept to one line at
 * 320 px and 200 %, stuck out of its card, and the page scrolled sideways (scrollWidth 352).
 */
export const STARTSEITEN_DOPPELT = { seiten: [STARTSEITEN.de, STARTSEITEN.en], breiten: [320] } as const;

/**
 * The cards of strengths and weaknesses of the product pages (Produktseite.astro), one point beside its icon each: the
 * pages the site delivers with them (schriftgroesse-alle-seiten.spec.ts checks the list against the crawler).
 */
export const EIGENSCHAFTEN = {
  seiten: ['vergleichstest/forest-fundamentals-beast-8-zoll/', 'en/comparison/forest-fundamentals-beast-8/'],
  punkte: '.karte-eig li > span',
} as const;

/**
 * More pages at twice the normal size (schriftgroesse-alle-seiten.spec.ts), with VERDOPPELUNGEN at the narrowest width,
 * each in one page load as loaded, with every collapsible block open, and then with BREITE_SCHRIFT forced as the page
 * font: the pages with the cards of strengths and weaknesses (EIGENSCHAFTEN) and the article on using a rod. Reported
 * bug (31 December 2026): at 320 px and 200 % the German page of the Beast 8 scrolled sideways, by 5 px in Inter and by
 * 21 px in DejaVu Sans, the points „Auch mit Handschuhen gut zu bedienen“ and „Stabiler Striker mit zwei scharfen, gut
 * ausgeprägten Kanten“ wider than the room beside their icons; an external check reported the same for the article,
 * which neither font showed then.
 */
export const DOPPELT_GEMELDET = {
  seiten: [...EIGENSCHAFTEN.seiten, 'blog/feuerstahl-benutzen/'],
  breiten: [320],
} as const;

/**
 * The checks of the site header (kopf-menue.spec.ts), at the default font size: the German start page at a narrow width
 * (schmal), on both sides of 48rem (grenze - 1 and grenze) and at widths from there to a wide screen (breit: where the
 * navigation with its seven German entries wraps between name and switcher, at 768 to 1024 px in two rows, and where
 * it takes one row), and the German comparison page (from where the menu leads to the calculators page) at the narrow
 * width.
 */
export const KOPF = {
  seite: STARTSEITEN.de,
  vergleich: 'vergleichstest/',
  schmal: 360,
  grenze: 768,
  breit: [768, 800, 900, 1024, 1280],
} as const;

/**
 * The check of the dates the site shows as <time> (datum-zeile.spec.ts; operator, 1 January 2027: such a date never
 * breaks within itself): one page per kind of place, the languages taking turns where both share the markup: an article
 * of each language (date line, sources, footer; the page of the test method has no other date than that footer), each
 * start page (lists of articles, data line), the calculators, the set finder, a product page and the page of useless
 * knowledge (the dates of its examples of shops). Each at breiten with the default font size, and at doppelt.breiten
 * with root font size 200 % (set after loading, so in the same page load) on doppelt.seiten: the pages
 * projekt-gleich.spec.ts compares at that size anyway (messfaelle), to add no case there.
 */
export const DATUMSZEILEN = {
  seiten: [
    'blog/feuerstahl-benutzen/',
    'en/blog/how-to-use-a-ferro-rod/',
    STARTSEITEN.de,
    STARTSEITEN.en,
    'rechner/',
    'en/set-finder/',
    'vergleichstest/forest-fundamentals-beast-8-zoll/',
    'en/useless-knowledge/',
  ],
  breiten: BREITEN_ALLE_SEITEN,
  doppelt: {
    schrift: VERDOPPELUNGEN[1],
    breiten: [320],
    seiten: [
      'blog/feuerstahl-benutzen/',
      STARTSEITEN.de,
      STARTSEITEN.en,
      'rechner/',
      'vergleichstest/forest-fundamentals-beast-8-zoll/',
      'en/useless-knowledge/',
    ],
  },
} as const;

/**
 * Every page, type size and width the specs above load, one entry per page and type size with all its widths in
 * ascending order. alleSeiten are the pages of the check of every page, tabellenSeiten those with stacked tables
 * (both from seitenliste.ts).
 */
export function messfaelle(alleSeiten: readonly string[], tabellenSeiten: readonly string[]): Messfall[] {
  const faelle = new Map<string, Messfall>();
  const dazu = (pfad: string, schrift: Vergroesserung, breiten: readonly number[]) => {
    const schluessel = `${pfad} ${schrift.name}`;
    const fall = faelle.get(schluessel) ?? { pfad, schrift, breiten: [] };
    fall.breiten = [...new Set([...fall.breiten, ...breiten])].sort((a, b) => a - b);
    faelle.set(schluessel, fall);
  };
  for (const pfad of alleSeiten) for (const s of SCHRIFTEN) dazu(pfad, s, BREITEN_ALLE_SEITEN);
  for (const { pfad } of NAVIGATION.seiten) for (const v of VERGROESSERUNGEN) dazu(pfad, v, NAVIGATION.breiten);
  for (const pfad of [...NAVIGATION.raster.de, ...NAVIGATION.raster.en]) {
    dazu(pfad, SCHRIFTEN[0], NAVIGATION.raster.breiten);
  }
  for (const pfad of [NAVIGATION.breit.de, NAVIGATION.breit.en]) dazu(pfad, SCHRIFTEN[0], [NAVIGATION.breit.breite]);
  for (const s of SCHRIFTEN) dazu(RECHNER.seiten.de, s, RECHNER.breiten);
  for (const s of SCHNUR_RECHNER.schriften) dazu(SCHNUR_RECHNER.seite, s, SCHNUR_RECHNER.breiten);
  for (const f of SCHNUR_RECHNER.en.faelle) dazu(SCHNUR_RECHNER.en.seite, f.schrift, [f.breite]);
  for (const pfad of Object.values(RECHNER.seiten)) for (const v of VERDOPPELUNGEN) dazu(pfad, v, RECHNER.doppelt);
  for (const f of MARKIERUNG) dazu(f.pfad, f.schrift, f.breiten);
  for (const pfad of tabellenSeiten) for (const v of VERDOPPELUNGEN) dazu(pfad, v, TABELLEN.breiten);
  for (const pfad of KARTEN.seiten) for (const v of VERDOPPELUNGEN) dazu(pfad, v, KARTEN.breiten);
  for (const pfad of STARTSEITEN_DOPPELT.seiten)
    for (const v of VERDOPPELUNGEN) dazu(pfad, v, STARTSEITEN_DOPPELT.breiten);
  for (const pfad of DOPPELT_GEMELDET.seiten) for (const v of VERDOPPELUNGEN) dazu(pfad, v, DOPPELT_GEMELDET.breiten);
  dazu(ZIELGRUPPE_KOPF.pfad, ZIELGRUPPE_KOPF.schrift, [ZIELGRUPPE_KOPF.breite]);
  for (const pfad of DATUMSZEILEN.seiten) dazu(pfad, SCHRIFTEN[0], DATUMSZEILEN.breiten);
  for (const pfad of DATUMSZEILEN.doppelt.seiten)
    dazu(pfad, DATUMSZEILEN.doppelt.schrift, DATUMSZEILEN.doppelt.breiten);
  dazu(KOPF.seite, SCHRIFTEN[0], [KOPF.schmal, KOPF.grenze - 1, ...KOPF.breit]);
  dazu(KOPF.vergleich, SCHRIFTEN[0], [KOPF.schmal]);
  return [...faelle.values()];
}
