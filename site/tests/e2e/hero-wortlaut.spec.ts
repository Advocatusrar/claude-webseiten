// The hero of both start pages, as approved by the operator. German (/), top to bottom on a phone: the heading "Feuerstahl
// vergleichen, auswählen, verbessern" (only the last word in the accent), a subheading as a paragraph that says whom the
// site is for and explains the ferro rod (operator's text of 1 January 2027: „Für alle, die draußen Feuer machen, ob neu
// oder erfahren. Ein moderner Feuerstahl ist ein Stab aus der Metallmischung Ferrocerium. Seine Funken können Zunder wie
// lockere Watte entzünden.“; the wording of 28 December 2026 before it, „… aus einer Metallmischung namens Ferrocerium.
// Beim Schaben entstehen Funken, die Zunder wie lockere Baumwollwatte entzünden können.“, gone from the page), since
// 29 December 2026 (operator's decision, the same in both languages) the card „Dein Feuerstahl-Set“ (section.dein-set,
// FunkenSet.astro: its H2, the operator's sentence „Geh raus und sei vorbereitet: mit dem Set, das zu deinem Einsatz
// passt.“, the drawing and its three links), the intro as one paragraph of two sentences („Ich messe Feuerstahl,
// Striker (Schaber) und Schnur selbst. So kannst du Sets vergleichen und dein eigenes verbessern.“; the two questions of
// 23 December 2026 have left the hero for the proof strip, and the sentence on testing myself and keeping manufacturer
// specifications apart is gone from the page) and the three buttons, "Set finden" to the set finder (the primary one),
// "Feuerstahl richtig benutzen" to the how-to article and "Gemessene Sets vergleichen" to the comparison. English
// (/en/), its translation: "Ferro rods: compare, choose, improve" (only "improve" in the accent), the subheading, the
// card "Your ferro rod set", the intro and the buttons of the German hero: the set finder, the how-to article if it has
// a published English translation, leading to that translation, and the comparison (hero-knoepfe.ts). The card is not
// made smaller or shorter, so on a phone the buttons lie below the first screen (the operator's choice); there the
// heading and the subheading, the main message, lie wholly in the first screen (390 × 844, at the top of the page;
// CLAUDE.md, "Übersichtlichkeit bei sichtbaren Änderungen"), and in Inter as the page font the three links of the card
// with their questions too (since 30 December 2026; in other fonts, DejaVu Sans in the CI, where they end goes into the
// annotations), the room between the subheading and the card being that between the heading and the subheading, in
// every font. From a hero of 60rem the card stands centred below the buttons, 40 to 44rem wide (the operator's decision
// of 29 December 2026, from a draft with a card 44rem wide), and
// the hero has no padding above the heading (in browsers with anchor positioning, where the heading has room above
// its letters of its own; it goes exactly where the card moves below the buttons, also with a classic scrollbar or
// larger type; without anchor positioning it stays: hero-ohne-anker.spec.ts), so that at 1280 × 850 every button lies
// wholly in the first screen and the top of the card in it, in the page font of the run (Inter where installed, DejaVu
// Sans in the CI), German in DejaVu Sans too (the exception for it went with that padding, 29 December 2026). In the
// document the card follows the buttons (KINDER), the order of wide screens; below 60rem CSS shows it between the
// subheading and the intro (KINDER_SCHMAL), and the card keeps room from what lies around it. Tab and Shift+Tab follow the order of the
// document at every width, the buttons and then the links of the card, below 60rem too, where the card is shown above
// the buttons (global.css "The card in the hero"; reading-flow, which let Chromium skip the buttons on a page loaded at
// a narrow width, is gone). The line above the heading ("Unabhängig. Ohne Werbung. Mit Quellen.", "Independent. No
// advertising. With sources.") is gone without a trace, and the heading starts where the hero padding ends, from 60rem
// at the top of the hero. The
// subheading reads as one: larger or bolder than the intro, far smaller than the heading, in the page font, and with
// WCAG AA contrast in both colour schemes. The title of each start page is the site name and the wording of its heading
// (decision of the operator, 1 Dec 2026); meta description and JSON-LD stay as they were. Below the hero both start
// pages have their sections in this order: the striker section „Der Striker ist der Hauptakteur“ / "The striker plays
// the leading role" (operator's decision of 30 December 2026; its content: tests/unit/startseite-hauptakteur.test.ts and
// startseite-hauptakteur.spec.ts), the proof strip, the safety note, the overview photo alone over the full
// width (div.set-uebersicht), „Was suchst du?“ / "What are you looking for?" in place of the calculators box (four
// links that can be tapped well, the second to the page after the course since 1 January 2027; since 2 January 2027
// (operator) at most two side by side, so on wide screens 2 + 2 and never 3 + 1, also at a middle width, one per row on
// a phone, and with one link fewer (no Linkshänder link) 2 + 1 with nothing sticking out, WEGE_BREITEN; then the target groups under the H3 „Einstieg nach Zielgruppe“, the old section at the
// end of the page being gone) and the latest articles. The operator's words that left the hero stand on the page again
// since 29 December 2026 (his order), word for word, each once and visible: the two questions as the paragraph right
// below the heading of the proof strip („Selbst gemessen“ / "Measured by me", p.nachweis-fragen; above the numbers on
// phones, beside them from 40rem, above the note), the sentence as the paragraph right below the heading of the card
// (p.funken-set-satz, above the drawing); outside the card the hero has none of them. On both pages the safety note
// says what it says: since 18 December 2026 the operator's fixed supervision sentence (aufsicht.ts) instead of "Kinder
// üben nur mit einem Erwachsenen.", then the question about practising with a child and the link to the page after the
// fire-lighting course; on the German page the target groups and the footer say what they say.
// The heading has four lines at every width, one part per line ("Feuerstahl / vergleichen, / auswählen, / verbessern",
// "Ferro rods: / compare, / choose, / improve"), in the page font and in each installed fallback font, with no word cut
// off or broken. On small screens a float beside the upper lines of the heading keeps them narrow, so that the sparks
// can fan out from the end of the last word into the room beside them; the room left for the text is enough for the
// widest part, German "vergleichen,", English "Ferro rods:" (which must not break): each language has its own --wort
// and its own container query, that holds in every font the heading falls back to, and the subheading, the card and
// the intro run across the full width below the heading and its spark graphic. On wide screens below 48rem the hero is
// laid out as before, moving and as a still picture; from 48rem the frame of the sparks starts at the end of the first
// part and ends above the card.
// The numbers of the proof strip are in the text colour, not the link colour (they are no links), in both schemes.
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { ZIELGRUPPEN, ZIELGRUPPEN_IDS } from '../../src/lib/labels';
import { SITE, SITE_EN } from '../../src/site';
import { AUFSICHTSSATZ } from './aufsicht';
import { DESKTOP, DESKTOP_LAYOUT, DESKTOP_SCHRIFT, KONTRAST, MOBIL_KURZ as MOBIL } from './hero-breiten';
import { AB48, ab48, aufHeroText, aufUeberschrift, WORTLAUT_SCHRIFTEN } from './hero-funken';
import {
  artikelPfad,
  veroeffentlichte,
  zielgruppenMitEnglischerSeite,
  zielgruppenPfad,
  zielgruppenVon,
} from './artikelquellen';
import { heroKnoepfe } from './hero-knoepfe';
import { SEITENNAME, SEITENNAME_EN, STARTSEITEN, type Sprache } from './hilfen';
import { EIN_PROJEKT } from './projekte';
import { laden, SCHRIFTEN as SCHRIFTGROESSEN, VERGROESSERUNGEN } from './schriftgroesse';

/** One start page and what its hero has to say. */
type Fassung = {
  sprache: Sprache;
  /** Name of the language in the test titles. */
  name: string;
  pfad: string;
  /** The lang of the page, which the per-language rules of the heading depend on. */
  lang: RegExp;
  ueberschrift: string;
  akzent: string;
  unterzeile: string;
  fliesstext: string;
  /** Pieces of the old hero text that are gone from the page. */
  alt: RegExp[];
  /**
   * Pieces of the old hero text that the operator wanted back on the page (29 December 2026): the sentence (the first
   * two) in the card, which stands in the hero, the questions below it; outside the card none in the hero. Where they
   * stand now: UNTER_DEM_HERO.
   */
  umgezogen: RegExp[];
  /** The removed line above the heading. */
  kicker: RegExp;
  /**
   * The widest part of the heading that must not break (a word, or English "Ferro rods:"), the one --wort of this
   * language is measured for.
   */
  breitestesWort: string;
  /** The heading of the card „Dein Feuerstahl-Set“ in the hero (its H2). */
  karte: string;
  /** The words of the heading per line, at every width: one part per line. */
  teile: string[][];
  /** Voice of the hero text: no polite or plural address, the operator speaks as I, the reader is addressed. */
  stimme: { fremd: RegExp; ich: RegExp; leser: RegExp };
};

const DEUTSCH: Fassung = {
  sprache: 'de',
  name: 'German',
  pfad: STARTSEITEN.de,
  lang: /^de(?:-|$)/,
  ueberschrift: 'Feuerstahl vergleichen, auswählen, verbessern',
  akzent: 'verbessern',
  unterzeile:
    'Für alle, die draußen Feuer machen, ob neu oder erfahren. Ein moderner Feuerstahl ist ein Stab aus der Metallmischung Ferrocerium. Seine Funken können Zunder wie lockere Watte entzünden.',
  fliesstext:
    'Ich messe Feuerstahl, Striker (Schaber) und Schnur selbst. So kannst du Sets vergleichen und dein eigenes verbessern.',
  // The old intros: until 1 December 2026, until 23 December 2026 and until 28 December 2026 (with the subheading); the
  // subheading until 1 January 2027.
  alt: [
    /unabhängige,\s*deutschsprachige\s+Informationsquelle/i,
    /trenne\s+Herstellerangaben/i,
    /ihre\s+Verbindung\s+selbst/i,
    /Metallmischung\s+namens/i,
    /Beim\s+Schaben\s+entstehen\s+Funken/i,
  ],
  // The old subheading (now the sentence of the card) and the two questions before the intro, until 28 December 2026.
  umgezogen: [
    /Geh\s+raus\s+und\s+sei\s+vorbereitet/i,
    /zu\s+deinem\s+Einsatz\s+passt/i,
    /Wie\s+viel\s+Griff\s+hat\s+der\s+Striker/i,
    /Reicht\s+die\s+Schnur\s+bis\s+zur\s+Stabspitze\?/i,
  ],
  kicker: /Unabhängig\.\s*Ohne\s+Werbung\.\s*Mit\s+Quellen\./i,
  breitestesWort: 'vergleichen,',
  karte: 'Dein Feuerstahl-Set',
  teile: [['Feuerstahl'], ['vergleichen,'], ['auswählen,'], ['verbessern']],
  stimme: {
    fremd: /(?<![\p{L}])(?:Sie|Ihnen|Ihr|Ihre[mnrs]?)(?![\p{L}])/u,
    ich: /(?<![\p{L}])Ich(?![\p{L}])/u,
    leser: /(?<![\p{L}])(?:du|dein|deine[mnrs]?)(?![\p{L}])/u,
  },
};

const ENGLISCH: Fassung = {
  sprache: 'en',
  name: 'English',
  pfad: STARTSEITEN.en,
  lang: /^en(?:-|$)/,
  ueberschrift: 'Ferro rods: compare, choose, improve',
  akzent: 'improve',
  unterzeile:
    'For anyone who lights fires outdoors, whether new to it or experienced. A modern ferro rod is a rod made of the metal alloy ferrocerium. Its sparks can ignite tinder such as loose cotton wool.',
  fliesstext:
    'I measure ferro rods, strikers (scrapers) and cord myself. That way you can compare sets and improve your own.',
  // The old heading ("Ferro rods, strikers and accessories: independently explained") and the old intros (the second
  // until 23 December 2026, the third with the subheading until 28 December 2026; the subheading until 1 January 2027).
  alt: [
    /independently\s+explained/i,
    /independent\s+source\s+of\s+information/i,
    /strikers\s+and\s+accessories/i,
    /keep\s+manufacturer\s+specifications\s+separate/i,
    /the\s+tether\s+between\s+them\s+myself/i,
    /a\s+metal\s+alloy\s+called/i,
    /Scraping\s+it\s+creates\s+sparks/i,
  ],
  umgezogen: [
    /Head\s+outdoors\s+prepared/i,
    /the\s+set\s+that\s+suits\s+your\s+needs/i,
    /How\s+much\s+handle\s+does\s+the\s+striker/i,
    /Does\s+the\s+cord\s+reach\s+the\s+tip\s+of\s+the\s+rod\?/i,
  ],
  kicker: /Independent\.\s*No\s+advertising\.\s*With\s+sources\./i,
  breitestesWort: 'Ferro rods:',
  karte: 'Your ferro rod set',
  teile: [['Ferro', 'rods:'], ['compare,'], ['choose,'], ['improve']],
  stimme: {
    fremd: /(?<![\p{L}])(?:we|us|our|ours|ourselves)(?![\p{L}])/iu,
    ich: /(?<![\p{L}])I(?![\p{L}])/u,
    leser: /(?<![\p{L}])(?:you|your)(?![\p{L}])/u,
  },
};

const FASSUNGEN = [DEUTSCH, ENGLISCH];

/** The children of the hero text block, the same on both pages. */
const TEIL = {
  titel: 'h1.hero-titel',
  unter: 'p.hero-unter',
  lead: 'p.lead.hero-lead',
  knoepfe: 'p.hero-knoepfe',
  karte: 'section.dein-set',
} as const;
/**
 * Their order in the document, which is the order on the screen from a hero of 60rem: since 29 December 2026 the card
 * last, centred below the buttons (so Tab follows what is seen there in every browser).
 */
const KINDER = [TEIL.titel, TEIL.unter, TEIL.lead, TEIL.knoepfe, TEIL.karte];
/** Their order on the screen, top to bottom, in a hero narrower than 60rem: the card between subheading and intro. */
const KINDER_SCHMAL = [TEIL.titel, TEIL.unter, TEIL.karte, TEIL.lead, TEIL.knoepfe];
/**
 * Width of the card from a hero of 60rem, in rem: at least 40 at 1280 px and wherever that layout applies (the operator
 * wanted it larger there), at most 44 (his draft of 29 December 2026, .claude/rules/startseite.md).
 */
const KARTE_BREIT = { min: 40, max: 44 };

/**
 * Where the room above the heading could part from the place of the card. The card moves below the buttons at a hero
 * of 60rem (global.css, "The card in the hero": a container query against the hero, in the rem of the root), and with
 * anchor positioning the padding above the hero goes at the same width ("Wide screens from 48rem": a container query
 * against .startseite, as wide as the hero). A media query on 60rem took the viewport instead, in 16 px per rem unless
 * the browser font size is set, and parted from the card where the hero is narrower than 60rem while the viewport is
 * not: with a classic scrollbar (15 px in Chromium on Linux and Windows, at 960 px), and with a root font size of 150 %
 * (60rem 1440 px for the hero, 960 px for a media query). Per type size of SCHRIFTEN in schriftgroesse.ts
 * (SCHRIFTGROESSEN here) the viewport widths, with the width of the scrollbar added (balken) or not, and whether the
 * hero is 60rem wide or more there (ab60). At each, a media query on 60rem would take the screen as wide.
 */
const RAUM_UND_KARTE: Record<string, { breite: number; balken: boolean; ab60: boolean }[]> = {
  'the default font size': [
    { breite: 960, balken: false, ab60: false },
    { breite: 960, balken: true, ab60: true },
  ],
  'browser font size 24 px': [
    { breite: 1440, balken: false, ab60: false },
    { breite: 1440, balken: true, ab60: true },
  ],
  'root font size 150 %': [
    { breite: 1280, balken: false, ab60: false },
    { breite: 1440, balken: false, ab60: false },
    { breite: 1440, balken: true, ab60: true },
  ],
};

/**
 * Claim and title of the German start page, decided by the operator on 1 Dec 2026: the claim is the wording of the
 * heading, the title the site name and the claim. That title has 62 characters, above the usual 60, which the operator
 * accepted. The description is unchanged by that decision; since 24 December 2026 it says „Schnur“ / "cord" instead of
 * „Shockcord“ / "shock cord" (operator).
 */
const CLAIM = DEUTSCH.ueberschrift;
const TITEL = `${SEITENNAME} | ${CLAIM}`;
const TITEL_HOECHSTENS = 62;
const BESCHREIBUNG =
  'Unabhängige Infos und eigener Vergleichstest zu Feuerstahl, Striker und Schnur. Mit Rechnern zu Lebensdauer und Stabgröße. Ohne Werbung.';
/** The same for the English start page, whose title stays within the usual 60 characters. */
const CLAIM_EN = ENGLISCH.ueberschrift;
const TITEL_EN = `${SEITENNAME_EN} | ${CLAIM_EN}`;
const TITEL_HOECHSTENS_EN = 60;
const BESCHREIBUNG_EN =
  'Independent information and my own comparison of ferro rods, strikers and cord. With calculators for rod life and rod size. No advertising.';

const ALLE = [...MOBIL, ...DESKTOP];
/** Fonts the heading falls back to on other systems (see the font list --font in global.css), measured where installed. */
const SCHRIFTEN = ['DejaVu Sans', 'Liberation Sans', 'Roboto', 'Noto Sans', 'Inter'];
/** The font --wort is measured for: the widest of those measured (see the comment on --wort in global.css). */
const MASS_SCHRIFT = 'DejaVu Sans';

const normal = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();

/** The text of a piece of HTML: tags dropped, the entities Astro writes in text decoded, white space joined. */
const textAusHtml = (html: string | undefined) =>
  normal(
    (html ?? '')
      .replace(/<[^>]*>/g, '')
      .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
      .replace(/&#x([\da-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
      .replace(/&quot;/g, '"')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&'),
  );

async function startseite(page: Page, f: Fassung, breite?: number) {
  if (breite !== undefined) await page.setViewportSize({ width: breite, height: page.viewportSize()?.height ?? 800 });
  await page.goto(f.pfad);
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  // Control: the page is the one of this language (the rules for its heading depend on lang).
  expect(await page.evaluate(() => document.documentElement.lang), 'lang of the page').toMatch(f.lang);
}

/** Waits until a change of style is laid out and painted (the DevTools protocol reports the fonts of the last layout). */
async function ausgelegt(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.body.getBoundingClientRect();
    await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
  });
}

/** The fonts the browser really uses for an element and its descendants (Chromium DevTools protocol). */
async function schriftenVon(page: Page, selektoren: string[]): Promise<Record<string, string[]>> {
  const cdp = await page.context().newCDPSession(page);
  try {
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
    const ergebnis: Record<string, string[]> = {};
    for (const selektor of selektoren) {
      const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: selektor });
      const namen = new Set<string>();
      for (const nodeId of nodeIds) {
        const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
        for (const f of fonts) namen.add(f.familyName);
      }
      ergebnis[selektor] = [...namen];
    }
    return ergebnis;
  } finally {
    await cdp.detach();
  }
}

for (const f of FASSUNGEN) {
  test.describe(`${f.name} start page hero: wording and order`, () => {
    test('the heading reads exactly the approved wording and is the only h1, labelling the hero', async ({ page }) => {
      await startseite(page, f);
      await expect(page.locator('h1')).toHaveCount(1);
      const h1 = page.locator('section.hero > .hero-inhalt > h1#titel.hero-titel');
      await expect(h1).toHaveCount(1);
      expect(normal(await h1.textContent())).toBe(f.ueberschrift);
      expect(normal(await h1.innerText())).toBe(f.ueberschrift);
      await expect(h1).toHaveAccessibleName(f.ueberschrift);
      await expect(page.getByRole('heading', { level: 1, name: f.ueberschrift, exact: true })).toBeVisible();
      await expect(page.locator('section.hero')).toHaveAttribute('aria-labelledby', 'titel');
      await expect(page.getByRole('region', { name: f.ueberschrift, exact: true })).toHaveCount(1);
    });

    for (const schema of ['light', 'dark'] as const) {
      test(`only the last word "${f.akzent}" is in the accent colour (${schema})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: schema });
        await startseite(page, f);
        await expect(page.locator('.hero h1 .hero-akzent')).toHaveCount(1);
        await expect(page.locator('.hero h1 .hero-akzent')).toHaveText(f.akzent);
        const woerter = await page.locator('.hero h1').evaluate((h1) => {
          const probe = document.createElement('span');
          probe.style.color = 'var(--spark)';
          document.body.append(probe);
          const funke = getComputedStyle(probe).color;
          probe.remove();
          const liste: { wort: string; farbe: string; akzent: boolean }[] = [];
          const gang = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
          for (let knoten = gang.nextNode() as Text | null; knoten; knoten = gang.nextNode() as Text | null) {
            const el = knoten.parentElement!;
            for (const wort of knoten.data.matchAll(/\S+/g)) {
              liste.push({
                wort: wort[0],
                farbe: getComputedStyle(el).color,
                akzent: el.closest('.hero-akzent') !== null,
              });
            }
          }
          return { funke, liste, ueberschrift: getComputedStyle(h1).color };
        });
        expect(woerter.liste.map((w) => w.wort).join(' ')).toBe(f.ueberschrift);
        expect(woerter.liste.filter((w) => w.akzent).map((w) => w.wort)).toEqual([f.akzent]);
        expect(woerter.liste.at(-1)?.akzent, 'the accent is the last word').toBe(true);
        // The accent word is in --spark, every word before it in the colour of the heading, which is not --spark.
        expect(woerter.liste.filter((w) => w.farbe === woerter.funke).map((w) => w.wort)).toEqual([f.akzent]);
        expect(woerter.ueberschrift).not.toBe(woerter.funke);
        expect(
          woerter.liste.filter((w) => !w.akzent && w.farbe !== woerter.ueberschrift).map((w) => w.wort),
          'words before the accent in another colour than the heading',
        ).toEqual([]);
      });
    }

    // Where in the heading the graphic sits is up to the layout. Until 30.11.2026 it was the first child of the heading;
    // since the approval of that day it follows the last word, so that the sparks start at its end (where they start is
    // checked in hero-funken-faecher.spec.ts). What counts is that there is exactly one, that it is hidden from
    // assistive technology, cannot be focused and adds no text, and that the heading reads and is named exactly as
    // approved.
    test('the spark graphic is decoration wherever it sits in the heading: no text, no focus, the heading named as approved', async ({
      page,
    }) => {
      await startseite(page, f);
      await expect(page.locator('svg.hero-funken')).toHaveCount(1);
      const grafik = page.locator('.hero h1 svg.hero-funken');
      await expect(grafik).toHaveCount(1);
      await expect(grafik).toHaveAttribute('aria-hidden', 'true');
      await expect(grafik).toHaveAttribute('focusable', 'false');
      const inhalt = await grafik.evaluate((svg) => ({
        text: svg.textContent ?? '',
        textElemente: [...svg.querySelectorAll('text, tspan, title, desc, foreignObject')].map((e) => e.localName),
        tabindex: [svg, ...svg.querySelectorAll('*')].filter((e) => e.hasAttribute('tabindex')).map((e) => e.localName),
        fokussierbar: [...svg.querySelectorAll('a, [href], [contenteditable]')].map((e) => e.localName),
      }));
      expect(inhalt.text.trim(), 'text inside the graphic').toBe('');
      expect(inhalt.textElemente).toEqual([]);
      expect(inhalt.tabindex, 'elements of the graphic with a tabindex').toEqual([]);
      expect(inhalt.fokussierbar, 'links or editable elements in the graphic').toEqual([]);
      // Nothing in the graphic can take the focus from the keyboard either.
      const fokus = await grafik.evaluate((svg) => {
        const ziele = [svg, ...svg.querySelectorAll('*')] as (SVGElement & { focus(): void })[];
        return ziele.filter((el) => (el.focus(), document.activeElement === el)).map((el) => el.localName);
      });
      expect(fokus, 'elements of the graphic that take the focus').toEqual([]);
      const h1 = page.locator('.hero h1');
      expect(normal(await h1.textContent())).toBe(f.ueberschrift);
      expect(normal(await h1.innerText())).toBe(f.ueberschrift);
      await expect(h1).toHaveAccessibleName(f.ueberschrift);
      expect(normal(await page.locator('.hero h1 .hero-wortlaut').textContent())).toBe(f.ueberschrift);
    });

    test('the hero holds the heading, the subheading, the intro, the buttons and the card, in this order in the document and nothing else; on the screen one below the other, below a hero of 60rem the card between the subheading and the intro, from 60rem centred below the buttons and 40 to 44rem wide, with room around it', async ({
      page,
    }) => {
      await startseite(page, f);
      const kinder = await page
        .locator('.hero > .hero-inhalt')
        .evaluate((inhalt) =>
          [...inhalt.children].map((el) => `${el.localName}${[...el.classList].map((c) => `.${c}`).join('')}`),
        );
      expect(kinder, 'children of the text block in the document').toEqual(KINDER);
      // Also on the screen, without overlap: below 60rem top to bottom in the order of KINDER_SCHMAL, each at the left
      // edge of the text block; from 60rem in the order of the document, the card centred in the text block.
      const lage = await page.locator('.hero').evaluate((hero, kinder) => {
        const s = getComputedStyle(hero);
        const breite = hero.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
        const inhalt = hero.querySelector('.hero-inhalt')!;
        const is = getComputedStyle(inhalt);
        const ib = inhalt.getBoundingClientRect();
        return {
          ab60rem: breite >= 60 * rem,
          rem,
          // the content box of the text block, in which the card is centred
          block: { links: ib.left + parseFloat(is.paddingLeft), rechts: ib.right - parseFloat(is.paddingRight) },
          kaesten: Object.fromEntries(
            kinder.map((sel) => {
              const r = inhalt.querySelector(`:scope > ${sel}`)!.getBoundingClientRect();
              return [sel, { oben: r.top, unten: r.bottom, links: r.left, rechts: r.right }];
            }),
          ),
        };
      }, KINDER);
      const k = lage.kaesten;
      const [titel, unter, lead, knoepfe, karte] = KINDER.map((sel) => k[sel]);
      const text = JSON.stringify(lage);
      // the project widths: 360 px below, 1280 px from 60rem
      expect(lage.ab60rem, `hero of 60rem or more; ${text}`).toBe((page.viewportSize()?.width ?? 0) >= 960);
      const reihe = lage.ab60rem ? KINDER : KINDER_SCHMAL;
      for (const [i, sel] of reihe.entries())
        if (i > 0)
          expect(k[sel].oben, `${sel} below ${reihe[i - 1]} on the screen; ${text}`).toBeGreaterThanOrEqual(
            k[reihe[i - 1]].unten,
          );
      // Room between the card and what lies around it (in the preview the paragraph below it touched it).
      const luft = lage.rem;
      if (lage.ab60rem) {
        expect(lead.oben - unter.unten, `room between the subheading and the intro; ${text}`).toBeGreaterThanOrEqual(
          luft,
        );
        expect(karte.oben - knoepfe.unten, `room between the buttons and the card; ${text}`).toBeGreaterThanOrEqual(
          luft,
        );
        for (const sel of [TEIL.unter, TEIL.lead, TEIL.knoepfe])
          expect(k[sel].links, `${sel} at the left edge; ${text}`).toBeCloseTo(titel.links, 0);
        expect(
          (karte.links + karte.rechts) / 2 - (lage.block.links + lage.block.rechts) / 2,
          `middle of the card off the middle of the text block; ${text}`,
        ).toBeCloseTo(0, 0);
        const breiteRem = (karte.rechts - karte.links) / lage.rem;
        expect(breiteRem, `width of the card in rem; ${text}`).toBeGreaterThanOrEqual(KARTE_BREIT.min);
        expect(breiteRem, `width of the card in rem; ${text}`).toBeLessThanOrEqual(KARTE_BREIT.max);
      } else {
        expect(karte.oben - unter.unten, `room between the subheading and the card; ${text}`).toBeGreaterThanOrEqual(
          luft,
        );
        expect(lead.oben - karte.unten, `room between the card and the intro; ${text}`).toBeGreaterThanOrEqual(luft);
        for (const sel of KINDER) expect(k[sel].links, `${sel} at the left edge; ${text}`).toBeCloseTo(titel.links, 0);
      }
    });

    test('the subheading is a paragraph, not a heading, with exactly the approved wording; the headings of the hero are the h1 and the H2 of the card', async ({
      page,
    }) => {
      await startseite(page, f);
      const unter = page.locator('.hero h1 + p.hero-unter');
      await expect(unter).toHaveCount(1);
      await expect(unter).toBeVisible();
      expect(normal(await unter.textContent())).toBe(f.unterzeile);
      expect(await unter.evaluate((p) => [p.getAttribute('role'), p.getAttribute('aria-level')])).toEqual([null, null]);
      expect(await unter.evaluate((p) => p.querySelector('*')?.localName ?? null), 'no markup inside').toBeNull();
      // The heading of the page and that of the card are the only headings of the hero.
      const ueberschriften = await page
        .locator('section.hero')
        .getByRole('heading')
        .evaluateAll((hs) =>
          hs.map((h) => [
            h.localName,
            h.closest('section.dein-set') !== null,
            (h.textContent ?? '').replace(/\s+/g, ' ').trim(),
          ]),
        );
      expect(ueberschriften, 'headings of the hero: element, in the card, text').toEqual([
        ['h1', false, f.ueberschrift],
        ['h2', true, f.karte],
      ]);
      await expect(
        page.locator('section.hero').getByRole('heading', { level: 2, name: f.karte, exact: true }),
      ).toBeVisible();
    });

    test('the intro is exactly the approved text, in one paragraph without markup right after the subheading in the document, and the old hero text is gone from the hero but for the sentence of the card', async ({
      page,
    }) => {
      await startseite(page, f);
      // In the document right after the subheading since 29 December 2026 (the card follows the buttons); on narrow
      // screens it is shown below the card (KINDER_SCHMAL).
      const lead = page.locator('.hero .hero-unter + p.lead.hero-lead');
      await expect(lead).toHaveCount(1);
      expect(normal(await lead.textContent())).toBe(f.fliesstext);
      expect(await lead.evaluate((p) => p.querySelector('*')?.localName ?? null), 'no markup inside').toBeNull();
      await expect(page.locator('.hero p.lead'), 'one paragraph of the intro').toHaveCount(1);
      const text = await page.locator('body').textContent();
      for (const alt of f.alt) expect(text).not.toMatch(alt);
      // The operator's sentence and questions of the old hero stand elsewhere since 29 December 2026: the sentence in
      // the card (in the hero), the questions in the proof strip; outside the card the hero has none of them.
      const { ohneKarte, karte } = await page.locator('section.hero').evaluate((hero) => {
        const kopie = hero.cloneNode(true) as Element;
        kopie.querySelector('section.dein-set')?.remove();
        return { ohneKarte: kopie.textContent ?? '', karte: hero.querySelector('section.dein-set')?.textContent ?? '' };
      });
      for (const weg of f.umgezogen) expect(ohneKarte, 'the hero outside the card').not.toMatch(weg);
      expect(
        f.umgezogen.map((weg) => weg.test(karte)),
        'in the card: the sentence (its two pieces), not the questions',
      ).toEqual([true, true, false, false]);
    });

    test('the line above the heading is gone: no element, no text, no style rule', async ({ page, request }) => {
      await startseite(page, f);
      await expect(page.locator('.hero-kicker')).toHaveCount(0);
      expect(await page.locator('html').textContent()).not.toMatch(f.kicker);
      const html = await (await request.get(f.pfad)).text();
      expect(html).not.toMatch(f.kicker);
      expect(html).not.toMatch(/hero-kicker/);
      // Neither in the CSSOM (all rules, also inside media and container rules) nor in the delivered stylesheets.
      const css = await page.evaluate(async () => {
        const selektoren: string[] = [];
        const gehe = (regeln: CSSRuleList) => {
          for (const r of regeln) {
            if (r instanceof CSSStyleRule) selektoren.push(r.selectorText);
            if ('cssRules' in r) gehe((r as CSSGroupingRule).cssRules);
          }
        };
        const dateien: string[] = [];
        for (const blatt of document.styleSheets) {
          gehe(blatt.cssRules);
          if (blatt.href) dateien.push(await (await fetch(blatt.href)).text());
        }
        return { selektoren, dateien };
      });
      expect(css.selektoren.length, 'style rules found').toBeGreaterThan(0);
      expect(css.selektoren.filter((s) => s.includes('hero-kicker'))).toEqual([]);
      expect(css.dateien.length, 'stylesheets delivered').toBeGreaterThan(0);
      expect(css.dateien.filter((t) => t.includes('hero-kicker'))).toEqual([]);
    });

    test('the hero text addresses the reader, speaks as the operator and has no dashes', async ({ page }) => {
      await startseite(page, f);
      const text = normal(await page.locator('.hero').innerText());
      expect(text).not.toMatch(/[–—]/);
      expect(text).not.toMatch(f.stimme.fremd);
      expect(text).toMatch(f.stimme.ich);
      expect(text).toMatch(f.stimme.leser);
    });

    test('the start page loads nothing from other servers', async ({ page, baseURL }) => {
      const fremd: string[] = [];
      const eigen = new URL(baseURL ?? 'http://127.0.0.1/').origin;
      page.on('request', (r) => {
        const u = new URL(r.url());
        if (!['data:', 'blob:'].includes(u.protocol) && u.origin !== eigen) fremd.push(r.url());
      });
      await startseite(page, f);
      await page.waitForLoadState('networkidle');
      expect(fremd).toEqual([]);
    });
  });
}

// Both heroes: the buttons of hero-knoepfe.ts, in their order, with their text, class and target, and nothing else in
// the paragraph of the buttons. German: all three, the second to the German article. English: one for each article
// with a published English translation, to that translation, and none for the others (no button with their text and no
// link to their German article in the hero); the set finder button first (the primary one) and the comparison button
// last in both. Which articles are translated is read from the source files, so the expectation follows when a
// translation is published or withdrawn; tests/unit/startseite-knoepfe.test.ts covers the cases the real articles do
// not show. Each target answers with its page, and its heading is the title of that article (for the comparison and the
// set finder the h1 in hero-knoepfe.ts, that of the comparison from seitenkoepfe.ts). One page load with normal motion,
// opened at 959 × 850 (TAB_GELADEN, the card shown above intro and buttons): at once, nothing resized before, the
// keyboard (heroTabfolge): Tab goes through the controls of the hero in the order of the document, the buttons and then
// the three links of the card, and on out of the hero; Shift+Tab from there goes back the same way. A page freshly
// loaded below 60rem is where reading-flow (in the text block there until 29 December 2026) had Chromium skip the
// buttons. Then on a phone (390 × 844, CLAUDE.md, "Übersichtlichkeit bei sichtbaren Änderungen"), at the top of the
// page, the heading and the subheading, the main message, lie wholly in the first screen (the buttons below it there,
// the operator's choice: where they end goes into the annotations), with as much room between the subheading and the
// card as between the heading and the subheading (in every font), and in Inter as the page font the three links of the
// card with their questions end in it (30 December 2026; in other fonts that goes into the annotations only); the
// keyboard goes the same way. Then at 1280 × 850 (the card centred below the buttons, operator's decision of
// 29 December 2026), at the top of the page,
// every button lies wholly in the first screen and the top of the card in it, in the page font of the run, which goes
// into the annotations, German in DejaVu Sans too (since 29 December 2026 the hero has no padding above the heading
// from 60rem: in German in DejaVu Sans the buttons end at about 824 px there, before at 872 px, an exception that is
// gone); last the keyboard there, the same order.
/**
 * The first screen of a desktop, in which the buttons of the hero and the top of the card have to be (operator, 29
 * December 2026).
 */
const DESKTOP_SCHIRM = { width: 1280, height: 850 };
/** The first screen of a phone (CLAUDE.md), in which the main message of the hero has to be. */
const HANDY = { width: 390, height: 844 };
/**
 * The width the keyboard check loads the page at: the widest hero below 60rem at the default type size (the card shown
 * above intro and buttons, the buttons in a row). Freshly loaded at 768 or 959 px reading-flow had Chromium skip the
 * buttons with Tab every time, at 390 px only a second or more after loading (measured on 29 December 2026). Then the
 * keyboard on the phone of HANDY and on the desktop of DESKTOP_SCHIRM, resized (960 px, the other side of 60rem, is
 * left out for speed).
 */
const TAB_GELADEN = 959;

/** The control of the hero that has the focus (a button by its text, a link of the card by its word), '' outside. */
const heroFokus = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    if (!el?.closest('section.hero')) return '';
    const text = (el.matches('a.knopf') ? el : (el.querySelector('strong') ?? el)).textContent ?? '';
    return text.replace(/\s+/g, ' ').trim();
  });

/**
 * The keyboard in the hero as laid out now: the controls of the hero by their names (a.knopf by its text, a link of the
 * card by its word; everything focusable in the hero has to be one of them), the names Tab reaches in the hero coming
 * from above (from the last control shown before the hero, the language switch of the header, focused by script:
 * outside the hero, as for a reader coming from the top), up to the first control after the hero, and those Shift+Tab
 * reaches from there back out of the hero.
 */
async function heroTabfolge(page: Page) {
  const kontrolle = await page.evaluate(() => {
    const hero = document.querySelector('section.hero')!;
    const name = (el: Element | null) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const fokussierbar = [
      ...hero.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])'),
    ];
    const davor = [
      ...document.querySelectorAll<HTMLElement>(
        'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])',
      ),
    ].filter(
      (el) =>
        hero.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING &&
        el.checkVisibility({ visibilityProperty: true }),
    );
    const start = davor.at(-1)!;
    start.focus();
    return {
      knoepfe: [...hero.querySelectorAll('a.knopf')].map(name),
      set: [...hero.querySelectorAll('.fs-funken a strong')].map(name),
      andere: fokussierbar.filter((el) => !el.matches('a.knopf, .fs-funken a')).map((el) => el.outerHTML.slice(0, 80)),
      start: { imHero: hero.contains(start), fokus: document.activeElement === start },
    };
  });
  const vor: string[] = [];
  for (let n = 0; n < 60; n++) {
    await page.keyboard.press('Tab');
    const name = await heroFokus(page);
    if (name) vor.push(name);
    else if (vor.length > 0) break;
  }
  const zurueck: string[] = [];
  for (let n = 0; n < 20; n++) {
    await page.keyboard.press('Shift+Tab');
    const name = await heroFokus(page);
    if (!name) break;
    zurueck.push(name);
  }
  return { ...kontrolle, vor, zurueck };
}

for (const f of FASSUNGEN) {
  // The buttons do not depend on the colour scheme, and the viewport is set: each page in one project (projekte.ts).
  test.describe(`${f.name} start page hero: buttons`, EIN_PROJEKT[f.sprache], () => {
    test(
      f.sprache === 'de'
        ? 'three buttons, to the set finder (primary), to "Feuerstahl richtig benutzen" and to the comparison, in this order, all and the top of the card in the first screen at 1280 × 850; the heading and the subheading in the first screen of a phone, the subheading as far from the card as from the heading, and in Inter the links of the card in it too; Tab and Shift+Tab go through the buttons and then the card in the order of the document, also on a page loaded below 60rem'
        : 'the set finder button (primary), then the button to the how-to article if it has a published translation (to that translation), and none otherwise, then the comparison button, all and the top of the card in the first screen at 1280 × 850; the heading and the subheading in the first screen of a phone, the subheading as far from the card as from the heading, and in Inter the links of the card in it too; Tab and Shift+Tab go through the buttons and then the card in the order of the document, also on a page loaded below 60rem',
      async ({ page, request, baseURL }) => {
        // For German every target is a published German article, or heroKnoepfe throws.
        const { da, fehlen } = heroKnoepfe(f.sprache);
        const basis = new URL((baseURL ?? 'http://127.0.0.1/').replace(/\/?$/, '/')).pathname;
        // Loaded at TAB_GELADEN × 850 with normal motion (the sparks of the heading and of the card may play): the
        // widest hero below 60rem, the card shown above intro and buttons.
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await page.setViewportSize({ width: TAB_GELADEN, height: DESKTOP_SCHIRM.height });
        await startseite(page, f);
        expect(
          await page.evaluate(() => matchMedia('(prefers-reduced-motion: no-preference)').matches),
          'normal motion',
        ).toBe(true);
        const unten = (liste: { unten: number }[]) => Math.max(...liste.map((k) => k.unten)).toFixed(1);
        // The buttons and the top of the card as they lie in the viewport.
        const knoepfeMessen = () =>
          page.locator('.hero').evaluate((hero) => ({
            fenster: [innerWidth, innerHeight, scrollY],
            knoepfe: [...hero.querySelectorAll('a.knopf')].map((k) => {
              const r = k.getBoundingClientRect();
              return { text: (k.textContent ?? '').replace(/\s+/g, ' ').trim(), oben: r.top, unten: r.bottom };
            }),
            karte: hero.querySelector('section.dein-set')!.getBoundingClientRect().top,
          }));
        // Resized, back at the top of the page, laid out. Tab scrolls the page, smoothly with normal motion: first that
        // scroll has ended (the page still for three frames), or it would go on after the scroll to the top.
        const neuesFenster = async (groesse: { width: number; height: number }) => {
          await page.evaluate(
            () =>
              new Promise<void>((fertig) => {
                let y = scrollY;
                let still = 0;
                let frames = 0;
                const schritt = () => {
                  still = scrollY === y ? still + 1 : 0;
                  y = scrollY;
                  if (still >= 3 || ++frames > 600) fertig();
                  else requestAnimationFrame(schritt);
                };
                requestAnimationFrame(schritt);
              }),
          );
          await page.setViewportSize(groesse);
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
          await ausgelegt(page);
        };

        // The keyboard (heroTabfolge): in the order of the document, both ways, the buttons and then the links of the
        // card, at every width. First on the page as loaded, nothing resized before (where reading-flow had Chromium
        // skip the buttons), then on a phone and on the desktop, resized.
        const tasten: Record<number, unknown> = {};
        const soll: Record<number, unknown> = {};
        const tastatur = async (breite: number) => {
          const ab60rem = await page
            .locator('.hero')
            .evaluate(
              (hero, rem60) =>
                hero.clientWidth -
                  parseFloat(getComputedStyle(hero).paddingLeft) -
                  parseFloat(getComputedStyle(hero).paddingRight) >=
                rem60 * parseFloat(getComputedStyle(document.documentElement).fontSize),
              60,
            );
          const { knoepfe, set, andere, start, vor, zurueck } = await heroTabfolge(page);
          const reihe = [...knoepfe, ...set];
          tasten[breite] = { ab60rem, andere, start, knoepfe: knoepfe.length, set: set.length, vor, zurueck };
          soll[breite] = {
            ab60rem: breite >= 960,
            andere: [],
            start: { imHero: false, fokus: true },
            knoepfe: da.length,
            set: 3,
            vor: reihe,
            zurueck: [...reihe].reverse(),
          };
        };
        await tastatur(TAB_GELADEN);

        // On a phone, at the top of the page: the heading and the subheading wholly in the first screen. The room
        // between the subheading and the card is that between the heading and the subheading, in every font. In Inter
        // as the font of the page the three links of the card with their questions end in the first screen
        // (30 December 2026: with the room of --space-5 above the card the German links ended at 848.7 px); in other
        // fonts (DejaVu Sans in the CI) where they end goes into the annotations only.
        await neuesFenster(HANDY);
        const handy = await page.locator('.hero').evaluate((hero) => {
          const kasten = (el: Element) => {
            const r = el.getBoundingClientRect();
            return { oben: r.top, unten: r.bottom };
          };
          const [titel, unter, karte] = ['h1', '.hero-unter', 'section.dein-set'].map((sel) =>
            kasten(hero.querySelector(sel)!),
          );
          return {
            fenster: [innerWidth, innerHeight, scrollY],
            botschaft: ['h1', '.hero-unter'].map((sel) => ({ sel, ...kasten(hero.querySelector(sel)!) })),
            abstand: { ueberschriftErklaerung: unter.oben - titel.unten, erklaerungKarte: karte.oben - unter.unten },
            links: [...hero.querySelectorAll('section.dein-set .fs-funken a')].map((a) => ({
              text: (a.textContent ?? '').replace(/\s+/g, ' ').trim(),
              ...kasten(a),
            })),
          };
        });
        const knoepfeHandy = await knoepfeMessen();
        const linkSchriften = await schriftenVon(page, ['.hero .fs-funken a > strong', '.hero .fs-funken a > span']);
        const schriftenDerLinks = [...new Set(Object.values(linkSchriften).flat())];
        const inInter =
          Object.values(linkSchriften).every((namen) => namen.length > 0) &&
          schriftenDerLinks.every((name) => name === 'Inter');
        test.info().annotations.push({
          type: `hero on a phone (${HANDY.width} × ${HANDY.height})`,
          description: `/${f.pfad}: subheading ends at ${unten(handy.botschaft)} px, the links of the card at ${unten(handy.links)} px in ${schriftenDerLinks.join(', ')}${inInter ? '' : ' (checked in Inter only)'}, lowest button at ${unten(knoepfeHandy.knoepfe)} px (below the first screen by the operator's choice); room heading to subheading ${handy.abstand.ueberschriftErklaerung.toFixed(1)} px, subheading to card ${handy.abstand.erklaerungKarte.toFixed(1)} px`,
        });
        expect(handy.fenster, 'viewport of a phone, not scrolled').toEqual([HANDY.width, HANDY.height, 0]);
        expect(
          handy.botschaft.filter((k) => k.oben < 0 || k.unten > HANDY.height),
          `heading and subheading not wholly in the first screen (${HANDY.width} × ${HANDY.height})`,
        ).toEqual([]);
        expect(
          handy.abstand.erklaerungKarte,
          `room between the subheading and the card as between the heading and the subheading; ${JSON.stringify(handy.abstand)}`,
        ).toBeCloseTo(handy.abstand.ueberschriftErklaerung, 1);
        expect(handy.links.length, 'links of the card measured').toBe(3);
        if (inInter)
          expect(
            handy.links.filter((k) => k.oben < 0 || k.unten > HANDY.height),
            `links of the card not wholly in the first screen (${HANDY.width} × ${HANDY.height}) in Inter`,
          ).toEqual([]);
        await tastatur(HANDY.width);

        // The first screen at 1280 × 850, at the top of the page: every button wholly inside it and the top of the card
        // in it, whatever the font.
        await neuesFenster(DESKTOP_SCHIRM);
        const schirm = await knoepfeMessen();
        expect(schirm.fenster, 'viewport of 1280 × 850, not scrolled').toEqual([
          DESKTOP_SCHIRM.width,
          DESKTOP_SCHIRM.height,
          0,
        ]);
        expect(
          schirm.knoepfe.map((k) => k.text),
          'buttons measured',
        ).toEqual(da.map((k) => k.text));
        const schriften = await schriftenVon(page, ['.hero-lead', '.hero a.knopf', '.dein-set h2']);
        test.info().annotations.push({
          type: `hero buttons and card in the first screen (${DESKTOP_SCHIRM.width} × ${DESKTOP_SCHIRM.height})`,
          description: `/${f.pfad}: lowest button ends at ${unten(schirm.knoepfe)} px, the card starts at ${schirm.karte.toFixed(1)} px; intro in ${schriften['.hero-lead'].join(', ')}, buttons in ${schriften['.hero a.knopf'].join(', ')}, heading of the card in ${schriften['.dein-set h2'].join(', ')}`,
        });
        expect(
          {
            knoepfe: schirm.knoepfe.filter((k) => k.oben < 0 || k.unten > DESKTOP_SCHIRM.height),
            karte: schirm.karte >= 0 && schirm.karte < DESKTOP_SCHIRM.height,
          },
          `buttons not wholly in the first screen (${DESKTOP_SCHIRM.width} × ${DESKTOP_SCHIRM.height}), the top of the card in it (at ${schirm.karte.toFixed(1)} px); fonts ${schriften['.hero a.knopf'].join(', ')}`,
        ).toEqual({ knoepfe: [], karte: true });
        const buttons = page.locator('.hero .hero-lead + p.hero-knoepfe > *');
        await expect(buttons, 'texts of the buttons in order').toHaveText(da.map((k) => k.text));
        for (const [i, k] of da.entries()) {
          await expect(buttons.nth(i), `${k.artikel}: element`).toHaveJSProperty('localName', 'a');
          await expect(buttons.nth(i), `${k.artikel}: class`).toHaveAttribute('class', k.klasse);
          await expect(buttons.nth(i), `${k.artikel}: link`).toHaveAttribute('href', `${basis}${k.pfad}`);
          const ziel = await request.get(`${basis}${k.pfad}`);
          expect(ziel.status(), `${k.artikel}: ${basis}${k.pfad} answers`).toBe(200);
          // The page of that article in this language: its lang, and its heading is the title of the article whose page
          // that path is (front matter of the source file).
          const html = await ziel.text();
          const artikel = veroeffentlichte(f.sprache).find((a) => artikelPfad(a) === k.pfad);
          // The comparison and the set finder buttons lead to their pages (their h1 is written out); the other to an article.
          if (k.artikel !== undefined) expect(artikel, `${k.artikel}: published article of ${k.pfad}`).toBeDefined();
          expect(/<html[^>]*\blang="([^"]+)"/.exec(html)?.[1], `${k.artikel}: lang of the target`).toMatch(f.lang);
          expect(textAusHtml(/<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1]), `${k.artikel}: h1 of the target`).toBe(
            k.artikel === undefined ? k.h1 : artikel!.daten.title,
          );
        }
        // Targets without a page in this language: no button with their text and no link to their German page in the hero.
        for (const k of fehlen) {
          await expect(page.locator('.hero a').filter({ hasText: k.text }), `${k.artikel}: button`).toHaveCount(0);
          await expect(page.locator(`.hero a[href="${basis}${k.pfad}"]`), `${k.artikel}: link`).toHaveCount(0);
        }

        // The keyboard on the desktop, last.
        await tastatur(DESKTOP_SCHIRM.width);
        expect(
          tasten,
          `per width (${TAB_GELADEN} px as loaded): hero of 60rem or more, other controls in the hero, the start of Tab (outside the hero, focused), the buttons and the links of the card, what Tab reaches in the hero from the top and Shift+Tab from after it`,
        ).toEqual(soll);
      },
    );
  });
}

/**
 * What follows the hero, in this order on both start pages: the striker section (since 30 December 2026, the
 * operator's decision), the proof strip (counts of the own measurements), the safety note, the overview photo alone over
 * the full width (block div.set-uebersicht, no section itself; since 29 December 2026 the card „Dein Feuerstahl-Set“
 * stands in the hero), „Was suchst du?“ / "What are you looking for?"
 * in place of the calculators box (operator's decision of 29 December 2026) and the latest articles (the section
 * "Themen" / "Topics" with its cards is gone with the redesign of 11 December 2026, the section of the target groups at
 * the end with that of 29 December 2026). Per language the element (aside, section or picture) and its heading, in the
 * order of the children of the container right after the hero; the section „Was suchst du?“ (WEGE); and the first two
 * paragraphs of the safety note: the rules before striking sparks ending with the fixed supervision sentence, then the
 * question about practising with a child after the fire-lighting course, the whole question the link to that page
 * (decision of 18 December 2026; the whole sentence as the link since the operator's decision of 29 December 2026; a
 * third paragraph, the safety article, follows when it is published).
 */
const UNTER_DEM_HERO: Record<
  Sprache,
  {
    abschnitte: [string, string][];
    /** The children of the block of the photo (div.set-uebersicht), as abschnitte. */
    set: [string, string][];
    sicherheit: { text: string; links: [string, string][] }[];
    /**
     * The operator's words from the old hero, back on the page since 29 December 2026 (his order), word for word: his two
     * questions below the heading of the proof strip, his sentence below the heading of the card in the hero.
     */
    betreiber: { fragen: string; satz: string };
  }
> = {
  de: {
    abschnitte: [
      ['section#striker-hauptakteur', 'Der Striker ist der Hauptakteur'],
      ['section#nachweis-titel', 'Selbst gemessen'],
      ['aside#sicherheit-zuerst', 'Sicherheit zuerst'],
      ['div.set-uebersicht#', ''],
      ['section#was-suchst-du', 'Was suchst du?'],
      ['section#neueste', 'Neueste Artikel'],
    ],
    set: [['picture#', '']],
    sicherheit: [
      {
        text: `Bevor du Funken schlägst: Kläre, ob Feuer an diesem Ort erlaubt ist, achte auf die aktuelle Waldbrandgefahr und halte Wasser zum Löschen bereit. ${AUFSICHTSSATZ.de}`,
        links: [],
      },
      {
        text: 'Nach dem Feuerkurs mit deinem Kind weiter üben?',
        links: [['Nach dem Feuerkurs mit deinem Kind weiter üben?', 'nach-dem-feuerkurs/']],
      },
    ],
    betreiber: {
      fragen: 'Wie viel Griff hat der Striker (Schaber)? Reicht die Schnur bis zur Stabspitze?',
      satz: 'Geh raus und sei vorbereitet: mit dem Set, das zu deinem Einsatz passt.',
    },
  },
  en: {
    abschnitte: [
      ['section#striker-leading-role', 'The striker plays the leading role'],
      ['section#nachweis-titel', 'Measured by me'],
      ['aside#sicherheit-zuerst', 'Safety first'],
      ['div.set-uebersicht#', ''],
      ['section#what-are-you-looking-for', 'What are you looking for?'],
      ['section#neueste', 'Latest articles'],
    ],
    set: [['picture#', '']],
    sicherheit: [
      {
        text: `Before you strike sparks: check whether fires are allowed at that spot, keep an eye on the current wildfire risk and have water ready to put the fire out. ${AUFSICHTSSATZ.en}`,
        links: [],
      },
      {
        text: 'Want to keep practising with your child after the fire-lighting course?',
        links: [
          [
            'Want to keep practising with your child after the fire-lighting course?',
            'en/after-the-fire-lighting-course/',
          ],
        ],
      },
    ],
    betreiber: {
      fragen: 'How much handle does the striker (scraper) give you? Does the cord reach the tip of the rod?',
      satz: 'Head outdoors prepared, with the set that suits your needs.',
    },
  },
};

/**
 * „Was suchst du?“ / "What are you looking for?" (operator's decision of 29 December 2026, the course entry since
 * 1 January 2027): the id of its H2, the texts of its four links, the article the one on children and the one for
 * left-handers stand for (German slug; English: its translation, found by `original`), the target group the one for
 * left-handers leads to while its article has no published page in the language, the text and path of the one to the
 * page after the course (always there, second) and of the last one (the lifetime calculator), and the heading of the
 * chips (an H3, id zielgruppen). Written out here; which articles are published is read from the source files.
 */
const WEGE: Record<
  Sprache,
  {
    id: string;
    kinder: string;
    kurs: [string, string];
    linkshaender: string;
    rechner: [string, string];
    zielgruppen: string;
  }
> = {
  de: {
    id: 'was-suchst-du',
    kinder: 'Ich will mit meinem Kind üben',
    kurs: ['Ich war bei dir im Feuerkurs', 'nach-dem-feuerkurs/'],
    linkshaender: 'Ich bin Linkshänder',
    rechner: ['Wie lange hält mein Stab?', 'rechner/#rechner-lebensdauer'],
    zielgruppen: 'Einstieg nach Zielgruppe',
  },
  en: {
    id: 'what-are-you-looking-for',
    kinder: 'I want to practise with my child',
    kurs: ['I was on your fire-lighting course', 'en/after-the-fire-lighting-course/'],
    linkshaender: 'I’m left-handed',
    rechner: ['How long will my rod last?', 'en/calculators/#rechner-lebensdauer'],
    zielgruppen: 'Start by audience',
  },
};
const WEGE_ARTIKEL = { kinder: 'feuerstahl-mit-kindern', linkshaender: 'feuerstahl-fuer-linkshaender' } as const;
/**
 * The widths at which the rows of „Was suchst du?“ are measured, in the page load of each start page, the first the width
 * of its project (projekte.ts: German 360 px, English 1280 px): a phone and two wide widths, one a middle one (960 px,
 * where 18rem columns alone would give 3 + 1, as at 1280 px). The phone widths lie below WEGE_NEBENEINANDER_AB, the wide
 * ones above it.
 */
const WEGE_BREITEN: Record<Sprache, number[]> = { de: [360, 960, 1280], en: [1280, 960, 390] };
/**
 * The widths of WEGE_BREITEN from this one (px) are wide ones, with two links side by side; those below it phones, one
 * link per row. Where exactly it switches (where two columns of 18rem and the gap fit) is not pinned.
 */
const WEGE_NEBENEINANDER_AB = 768;

/**
 * The rows of the links of „Was suchst du?“ at a width (the page resized to it), as delivered and with the item of the
 * link `ohne` taken out (put back after; null where it is missing): how many items, how many side by side in each row
 * (top to bottom), how many columns (left edges), the narrowest and widest item, and whether anything sticks out: an
 * item past the list, the list past the page or its section, the text of a link past the link.
 */
async function wegeReihen(page: Page, breite: number, ohne: string) {
  // reading the boxes lays the page out at the new width
  await page.setViewportSize({ width: breite, height: page.viewportSize()?.height ?? 800 });
  return page.locator('ul.wege').evaluate((ul, ohne) => {
    const messen = () => {
      const li = [...ul.querySelectorAll(':scope > li')];
      const k = li.map((x) => x.getBoundingClientRect());
      const oben = [...new Set(k.map((r) => Math.round(r.top)))].sort((a, b) => a - b);
      const liste = ul.getBoundingClientRect();
      const abschnitt = ul.parentElement!;
      const st = getComputedStyle(abschnitt);
      const innen = abschnitt.getBoundingClientRect();
      const seite = document.documentElement.clientWidth;
      return {
        eintraege: li.length,
        reihen: oben.map((t) => k.filter((r) => Math.round(r.top) === t).length),
        spalten: new Set(k.map((r) => Math.round(r.left))).size,
        breiten: { min: Math.min(...k.map((r) => r.width)), max: Math.max(...k.map((r) => r.width)) },
        ueberstand: {
          liste:
            k.some((r) => r.left < liste.left - 0.5 || r.right > liste.right + 0.5) || ul.scrollWidth > ul.clientWidth,
          seite:
            liste.left < Math.max(0, innen.left + parseFloat(st.paddingLeft)) - 0.5 ||
            liste.right > Math.min(seite, innen.right - parseFloat(st.paddingRight)) + 0.5,
          link: li.some((x) => {
            const a = x.querySelector('a');
            return !a || a.scrollWidth > a.clientWidth;
          }),
        },
      };
    };
    const alle = messen();
    const weg = [...ul.children].find((x) => (x.textContent ?? '').trim() === ohne);
    if (!weg) return { alle, ohneEinen: null };
    const danach = weg.nextSibling;
    weg.remove();
    const ohneEinen = messen();
    ul.insertBefore(weg, danach);
    return { alle, ohneEinen };
  }, ohne);
}

/** The kind of sentence the operator rejected for „Was suchst du?“ („Ich suche nach meiner Zielgruppe“), either language. */
const ABGELEHNT = /Ich\s+suche\s+nach\s+meiner\s+Zielgruppe|I(?:’|')m\s+looking\s+for\s+my\s+audience/i;

/** The published page of a German article in a language (English: its translation), path without base, if any. */
function seiteVon(sprache: Sprache, original: string): string | undefined {
  const a = veroeffentlichte(sprache).find((x) => (sprache === 'de' ? x.id : x.daten.original) === original);
  return a ? artikelPfad(a) : undefined;
}

/** The links „Was suchst du?“ has to show with the real articles, in order: text and path without base. */
function wegeSoll(sprache: Sprache): [string, string][] {
  const w = WEGE[sprache];
  // The German page links the article on children by its slug (the site check after the build makes sure it exists).
  const kinder = sprache === 'de' ? `blog/${WEGE_ARTIKEL.kinder}/` : seiteVon('en', WEGE_ARTIKEL.kinder);
  const gruppe =
    sprache === 'de'
      ? veroeffentlichte('de').some((a) => zielgruppenVon(a).includes('linkshaender'))
      : zielgruppenMitEnglischerSeite().includes('linkshaender');
  const linkshaender =
    seiteVon(sprache, WEGE_ARTIKEL.linkshaender) ?? (gruppe ? zielgruppenPfad('linkshaender', sprache) : undefined);
  return [
    ...(kinder ? [[w.kinder, kinder] as [string, string]] : []),
    w.kurs,
    ...(linkshaender ? [[w.linkshaender, linkshaender] as [string, string]] : []),
    w.rechner,
  ];
}

/**
 * The overview photo of each start page: the file, and its block follows the safety note directly (no heading in
 * between); in the block the photo stands alone, as wide as the column of the page.
 */
const FOTO_UNTER_DEM_HERO = 'modelle-uebersicht';

/**
 * The texts of the German target group chips, in order: the name for a group with a published German article (a link),
 * otherwise the name and "(noch keine Artikel)" (plain text, but since 1 January 2027 a link for the manufacturers: the
 * links of the chips in zielgruppen.spec.ts). Which groups have articles is read from the sources.
 */
const MIT_DEUTSCHEM_ARTIKEL = new Set(veroeffentlichte('de').flatMap((a) => zielgruppenVon(a)));
const CHIPS_DE = ZIELGRUPPEN_IDS.map((z) =>
  MIT_DEUTSCHEM_ARTIKEL.has(z) ? ZIELGRUPPEN[z].name : `${ZIELGRUPPEN[z].name} (noch keine Artikel)`,
);

/** What the German start page also says below the hero: the footer. */
const UNTER_DEM_HERO_DE = {
  fussnote: 'Keine Werbung. Keine Tracker. Keine Cookies.',
  fusslinks: ['Rechner', 'Über mich', 'Impressum', 'Datenschutz'],
};

/**
 * The page below the hero as rendered: its sections in order, the photo after the safety note, „Was suchst du?“, the
 * safety note, the colours of the proof strip, the target group chips, the footer.
 */
function unterDemHero(page: Page, betreiber: { fragen: string; satz: string }, wegeId: string) {
  return page.locator('section.hero').evaluate(
    (hero, [betreiber, wegeId]) => {
      const text = (el: Element | null | undefined) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
      const kinder = [...(hero.nextElementSibling?.children ?? [])];
      const box = document.getElementById('sicherheit-zuerst')?.closest('aside');
      const block = box?.nextElementSibling?.matches('div.set-uebersicht') ? box.nextElementSibling : null;
      const bild =
        block?.firstElementChild?.localName === 'picture' ? block.firstElementChild.querySelector('img') : null;
      const set = hero.querySelector('section.dein-set');
      /** Element (with the class of a div), its label and its own H2, for the lists below. */
      const eintrag = (el: Element) => [
        `${el.localName}${el.matches('div') ? `.${el.classList[0]}` : ''}#${el.getAttribute('aria-labelledby') ?? ''}`,
        text(el.querySelector(':scope > h2')),
      ];
      const fuss = document.querySelector('footer');
      /** Where an element lies, in px of the page. */
      const kasten = (el: Element | null | undefined) => {
        const r = el?.getBoundingClientRect();
        return r ? { oben: r.top, unten: r.bottom, links: r.left, rechts: r.right } : null;
      };
      /** The tag and first class of each child of an element, in order. */
      const kinderVon = (el: Element | null | undefined) =>
        [...(el?.children ?? [])].map((k) => `${k.localName}${k.classList[0] ? `.${k.classList[0]}` : ''}`);
      /** How often a text stands in the page (body), white space joined. */
      const mal = (t: string) => text(document.body).split(t).length - 1;
      /** A paragraph of the operator's words: its text, whether it has markup inside, whether it shows, where it lies. */
      const absatz = (p: Element | null | undefined) => ({
        text: text(p),
        markup: p?.querySelector('*')?.localName ?? null,
        sichtbar: p?.checkVisibility() ?? false,
        lage: kasten(p),
      });
      /** The width a `sizes` attribute gives at this viewport: the length of its first matching entry, in px. */
      const sizesBreite = (sizes: string) => {
        for (const teil of sizes.split(',').map((t) => t.trim())) {
          const m = /^(\(.*\))\s+(.+)$/.exec(teil);
          if (m && !matchMedia(m[1]).matches) continue;
          const probe = document.createElement('div');
          probe.style.cssText = `position: absolute; visibility: hidden; height: 0; width: ${m ? m[2] : teil}`;
          document.body.append(probe);
          const breite = probe.getBoundingClientRect().width;
          probe.remove();
          return breite;
        }
        return Number.NaN;
      };
      const streifen = document.querySelector('section.nachweis');
      const wege = document.getElementById(wegeId)?.closest('section');
      const spalte = block?.parentElement;
      const spalteStil = spalte ? getComputedStyle(spalte) : null;
      return {
        // Every child of the container right after the hero: element, the id of its heading, and that heading.
        abschnitte: kinder.map(eintrag),
        // The children of the block of the photo, as above.
        set: [...(block?.children ?? [])].map(eintrag),
        // Every h2 after the hero in document order (not those in it, as the one of the card): none outside those
        // children.
        h2: [...document.querySelectorAll('main h2')]
          .filter((h) => !hero.contains(h) && hero.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING)
          .map(text),
        // The calculators box and its heading: gone.
        rechnerKasten: document.querySelectorAll('#rechner-hinweis, .rechner-hinweis').length,
        // „Was suchst du?“: its children, its heading, its links (text, href, box, the box of their item), the heading of
        // the chips and the whole text.
        wege: {
          kinder: kinderVon(wege),
          titel: text(wege?.querySelector(':scope > h2')),
          links: [...(wege?.querySelectorAll(':scope > ul.wege > li') ?? [])].map((li) => ({
            anzahl: li.querySelectorAll('a').length,
            text: text(li.querySelector('a')),
            rest: text(li)
              .replace(text(li.querySelector('a')), '')
              .trim(),
            href: li.querySelector('a')?.getAttribute('href') ?? null,
            kasten: kasten(li.querySelector('a')),
            eintrag: kasten(li),
          })),
          unter: { text: text(wege?.querySelector(':scope > h3')), id: wege?.querySelector(':scope > h3')?.id ?? null },
          chipsNachH3: wege?.querySelector(':scope > h3 + ul.tags-start') !== null,
          // as rendered: the parts on lines of their own, white space joined
          text: ((wege as HTMLElement | null | undefined)?.innerText ?? '').replace(/\s+/g, ' ').trim(),
        },
        // The file of the photo first in the block right after the safety note, the gap from the bottom of the note to
        // the top of the block, the width of the photo against the block and the inner width of the column, and the
        // width its `sizes` gives at this viewport (px, laid out from width and height, loaded or not).
        foto: {
          datei: bild?.getAttribute('src')?.split('/').at(-1)?.split('.')[0] ?? null,
          luecke: box && block ? block.getBoundingClientRect().top - box.getBoundingClientRect().bottom : Number.NaN,
          em: parseFloat(getComputedStyle(box ?? document.body).fontSize),
          breite: bild?.getBoundingClientRect().width ?? Number.NaN,
          block: block?.getBoundingClientRect().width ?? Number.NaN,
          spalte:
            spalte && spalteStil
              ? spalte.clientWidth - parseFloat(spalteStil.paddingLeft) - parseFloat(spalteStil.paddingRight)
              : Number.NaN,
          sizes: bild ? sizesBreite(bild.sizes) : Number.NaN,
          sizesText: bild?.sizes ?? '',
        },
        // Each paragraph of the safety note: its text and its links (text, href).
        sicherheit: [...(box?.querySelectorAll(':scope > p') ?? [])].map((p) => ({
          text: text(p),
          links: [...p.querySelectorAll('a')].map((a) => [text(a), a.getAttribute('href') ?? '']),
        })),
        // Computed colours: each number of the proof strip, the text of the page and a link of the strip.
        nachweis: {
          zahlen: [...document.querySelectorAll('section.nachweis dd')].map((dd) => getComputedStyle(dd).color),
          text: getComputedStyle(document.body).color,
          link: [...document.querySelectorAll('section.nachweis a')].map((a) => getComputedStyle(a).color),
        },
        zielgruppen: [
          ...(document.getElementById('zielgruppen')?.closest('section')?.querySelectorAll('.tag') ?? []),
        ].map(text),
        fuss: text(fuss),
        fusslinks: [...(fuss?.querySelectorAll('a') ?? [])].map(text),
        // The operator's words from the old hero: the children of the proof strip and of the card in order, his
        // questions and his sentence with the boxes of what lies around them, how often each stands on the page.
        betreiber: {
          streifen: kinderVon(streifen),
          fragen: absatz(streifen?.querySelector(':scope > h2 + p.nachweis-fragen')),
          titel: kasten(streifen?.querySelector(':scope > h2')),
          zahlen: kasten(streifen?.querySelector(':scope > dl')),
          notiz: kasten(streifen?.querySelector(':scope > p.nachweis-text')),
          set: kinderVon(set).slice(0, 3),
          satz: absatz(set?.querySelector(':scope > h2 + p.funken-set-satz')),
          setTitel: kasten(set?.querySelector(':scope > h2')),
          zeichnung: kasten(set?.querySelector(':scope > .fs-funken')),
          mal: { fragen: mal(betreiber.fragen), satz: mal(betreiber.satz) },
          // whether the strip is laid out for wide screens (from 40rem of the viewport, global.css)
          breit: matchMedia('(min-width: 40rem)').matches,
        },
      };
    },
    [betreiber, wegeId] as const,
  );
}

test.describe('Start page: around the hero', () => {
  // The order and content below the hero do not depend on the viewport or the colour scheme: each page in one project.
  for (const f of FASSUNGEN) {
    test(
      `${f.name}: below the hero the striker section comes first, then the proof strip, the safety note with the overview photo alone right below it, "Was suchst du?" with its four links (at most two side by side, 2 + 2 and never 3 + 1, one per row on a phone, nothing sticking out, with one link fewer too) and the target groups in place of the calculators box, the latest articles last, the numbers of the proof strip in the text colour, and the operator's questions and sentence from the old hero stand below the headings of the proof strip and of the card`,
      EIN_PROJEKT[f.sprache],
      async ({ page, baseURL, request }) => {
        await startseite(page, f);
        const soll = UNTER_DEM_HERO[f.sprache];
        const w = WEGE[f.sprache];
        const unten = await unterDemHero(page, soll.betreiber, w.id);
        expect(unten.abschnitte, 'children of the container after the hero, in order').toEqual(soll.abschnitte);
        expect(unten.set, 'children of the block of the photo, in order').toEqual(soll.set);
        expect(unten.h2, 'every h2 after the hero').toEqual(
          soll.abschnitte
            .flatMap(([el, h]) => (el.startsWith('div.set-uebersicht') ? soll.set.map(([, s]) => s) : [h]))
            .filter(Boolean),
        );
        expect(unten.rechnerKasten, 'the calculators box').toBe(0);
        const basis = new URL((baseURL ?? 'http://127.0.0.1/').replace(/\/?$/, '/')).pathname;

        // „Was suchst du?“: H2, the list of links, the H3 of the chips and the chips, nothing else; each item one link
        // and nothing beside it, in order, each to its target; the links can be tapped well (at least 44 px high, as
        // wide as their item, none on another).
        const wege = unten.wege;
        const lage = JSON.stringify(wege);
        expect(wege.kinder, 'children of "Was suchst du?"').toEqual(['h2', 'ul.wege', 'h3', 'ul.tags']);
        const wegeTitel = soll.abschnitte.find(([el]) => el === `section#${w.id}`)?.[1];
        expect(wegeTitel, 'the heading of "Was suchst du?" in the list').toBeDefined();
        expect(wege.titel).toBe(wegeTitel);
        const links = wegeSoll(f.sprache);
        expect(
          wege.links.map((l) => [l.anzahl, l.text, l.rest, l.href]),
          'the items: one link, its text, nothing beside it, its target',
        ).toEqual(links.map(([text, ziel]) => [1, text, '', `${basis}${ziel}`]));
        expect(wege.unter, 'the heading of the chips').toEqual({ text: w.zielgruppen, id: 'zielgruppen' });
        expect(wege.chipsNachH3, 'the chips right after it').toBe(true);
        expect(wege.text, 'the whole text of "Was suchst du?"').toBe(
          [wegeTitel, ...links.map(([t]) => t), w.zielgruppen, ...unten.zielgruppen].join(' '),
        );
        expect(wege.text).not.toMatch(ABGELEHNT);
        for (const [i, l] of wege.links.entries()) {
          const k = l.kasten!;
          expect(k.unten - k.oben, `height of link ${i + 1} (px); ${lage}`).toBeGreaterThanOrEqual(44);
          for (const seite of ['links', 'rechts', 'oben', 'unten'] as const)
            expect(
              Math.abs(k[seite] - l.eintrag![seite]),
              `link ${i + 1} fills its item (${seite}); ${lage}`,
            ).toBeLessThanOrEqual(0.5);
          for (const anderer of wege.links.slice(i + 1)) {
            const a = anderer.kasten!;
            const ueber =
              Math.min(k.rechts, a.rechts) > Math.max(k.links, a.links) &&
              Math.min(k.unten, a.unten) > Math.max(k.oben, a.oben);
            expect(ueber, `link ${i + 1} on another; ${lage}`).toBe(false);
          }
        }
        // Each target answers in this language, the calculator with its anchor on the page.
        for (const [text, ziel] of links) {
          const antwort = await request.get(`${basis}${ziel}`);
          expect(antwort.status(), `${text}: ${basis}${ziel}`).toBe(200);
          const html = await antwort.text();
          expect(/<html[^>]*\blang="([^"]+)"/.exec(html)?.[1], `${text}: lang of the target`).toMatch(f.lang);
          const anker = ziel.split('#')[1];
          if (anker) expect(html, `${text}: #${anker} on the target`).toMatch(new RegExp(`\\bid="${anker}"`));
        }

        // The block of the photo follows the safety note directly (at most 3em below its bottom edge), the photo alone in
        // it, as wide as the column of the page, and its `sizes` gives that width (at most 32 px more, never less).
        const { datei, luecke, em, breite, block, spalte, sizes, sizesText } = unten.foto;
        expect(datei, 'the photo after the safety note').toBe(FOTO_UNTER_DEM_HERO);
        expect(luecke, `gap from the safety note to the photo block (px, em ${em} px)`).toBeGreaterThanOrEqual(0);
        expect(luecke, `gap from the safety note to the photo block (px, em ${em} px)`).toBeLessThanOrEqual(3 * em);
        const foto = JSON.stringify(unten.foto);
        expect(Math.abs(breite - spalte), `the photo as wide as the column; ${foto}`).toBeLessThanOrEqual(0.5);
        expect(Math.abs(block - spalte), `its block as wide as the column; ${foto}`).toBeLessThanOrEqual(0.5);
        expect(sizes, `width by sizes="${sizesText}" against the photo; ${foto}`).toBeGreaterThanOrEqual(breite - 0.5);
        expect(sizes, `width by sizes="${sizesText}" against the photo; ${foto}`).toBeLessThanOrEqual(breite + 32);
        // The numbers of the proof strip in the text colour; its links (to the comparison, to the test method) differ.
        const { zahlen, text: textfarbe, link } = unten.nachweis;
        expect(zahlen, 'colours of the numbers in the proof strip').toEqual([textfarbe, textfarbe, textfarbe]);
        expect(link, 'colours of the links in the proof strip').toHaveLength(2);
        for (const farbe of link) expect(farbe, 'link colour against the numbers').not.toBe(textfarbe);
        // The safety note: its first two paragraphs, the links with the base path of the site.
        expect(unten.sicherheit.slice(0, 2), 'paragraphs of the safety note').toEqual(
          soll.sicherheit.map((a) => ({ ...a, links: a.links.map(([t, ziel]) => [t, `${basis}${ziel}`]) })),
        );
        // The operator's words from the old hero (29 December 2026): word for word, without markup, visible, once each
        // on the page; the questions right below the heading of the proof strip and before its note, above the numbers
        // in one column (the German page, 360 px), beside them from 40rem (the English page, 1280 px); the sentence right
        // below the heading of the card and above its drawing.
        const b = unten.betreiber;
        expect(b.streifen, 'children of the proof strip').toEqual([
          'h2.nachweis-titel',
          'p.nachweis-fragen',
          'p.nachweis-text',
          'dl.nachweis-zahlen',
        ]);
        expect(b.set, 'first children of the card').toEqual(['h2', 'p.funken-set-satz', 'div.fs-funken']);
        expect(
          [b.fragen, b.satz].map(({ text, markup, sichtbar }) => ({ text, markup, sichtbar })),
          'the questions and the sentence',
        ).toEqual([
          { text: soll.betreiber.fragen, markup: null, sichtbar: true },
          { text: soll.betreiber.satz, markup: null, sichtbar: true },
        ]);
        expect(b.mal, 'how often each stands on the page').toEqual({ fragen: 1, satz: 1 });
        const { fragen, titel, notiz, satz, setTitel, zeichnung } = b;
        const betreiberLage = JSON.stringify(b);
        expect(fragen.lage!.oben, `questions below the heading of the strip; ${betreiberLage}`).toBeGreaterThanOrEqual(
          titel!.unten - 0.5,
        );
        expect(fragen.lage!.unten, `questions above the note; ${betreiberLage}`).toBeLessThanOrEqual(notiz!.oben + 0.5);
        expect(b.breit, 'the strip for wide screens on the English page (1280 px) only').toBe(f.sprache === 'en');
        if (b.breit)
          expect(fragen.lage!.rechts, `questions beside the numbers; ${betreiberLage}`).toBeLessThanOrEqual(
            b.zahlen!.links + 0.5,
          );
        else
          expect(fragen.lage!.unten, `questions above the numbers; ${betreiberLage}`).toBeLessThanOrEqual(
            b.zahlen!.oben + 0.5,
          );
        expect(satz.lage!.oben, `sentence below the heading of the card; ${betreiberLage}`).toBeGreaterThanOrEqual(
          setTitel!.unten - 0.5,
        );
        expect(satz.lage!.unten, `sentence above the drawing; ${betreiberLage}`).toBeLessThanOrEqual(
          zeichnung!.oben + 0.5,
        );
        if (f.sprache === 'de') {
          expect(unten.zielgruppen).toEqual(CHIPS_DE);
          expect(unten.fuss).toContain(UNTER_DEM_HERO_DE.fussnote);
          expect(unten.fusslinks).toEqual(expect.arrayContaining(UNTER_DEM_HERO_DE.fusslinks));
        }

        // The rows of „Was suchst du?“ (operator, 2 January 2027), in this page load, last, as it resizes the page: at
        // each width of WEGE_BREITEN with the links as delivered and with one link fewer (the Linkshänder link, which
        // the page leaves out while there is neither article nor target group page for it).
        const gesamt = wege.links.length;
        expect(gesamt, 'links of "Was suchst du?" (control: four today, so 2 × 2 is measured)').toBe(4);
        for (const breite of WEGE_BREITEN[f.sprache]) {
          const { alle, ohneEinen } = await wegeReihen(page, breite, w.linkshaender);
          expect(ohneEinen, `${breite} px: the item "${w.linkshaender}" taken out`).not.toBeNull();
          for (const [anzahl, r] of [
            [gesamt, alle],
            [gesamt - 1, ohneEinen!],
          ] as const) {
            const wo = `${breite} px, ${anzahl} links; ${JSON.stringify(r)}`;
            expect(r.eintraege, `links (${wo})`).toBe(anzahl);
            // at most two side by side, filled from the first row: 2 + 2 (never 3 + 1) or 2 + 1; one per row on a phone
            const zwei = Array.from({ length: Math.ceil(anzahl / 2) }, (_, i) => Math.min(2, anzahl - 2 * i));
            expect(r.reihen, `links per row (${wo})`).toEqual(
              breite >= WEGE_NEBENEINANDER_AB ? zwei : Array(anzahl).fill(1),
            );
            // the rows in the same columns: as many left edges as links in the first row, with all links each item as
            // wide as one column (2 × 2); nothing past the list, the page or its link (the longest text wraps)
            expect(r.spalten, `left edges of the links (${wo})`).toBe(r.reihen[0]);
            if (anzahl === gesamt)
              expect(r.breiten.max - r.breiten.min, `widths of the items (${wo})`).toBeLessThanOrEqual(1);
            expect(r.ueberstand, `past the list, the page or a link (${wo})`).toEqual({
              liste: false,
              seite: false,
              link: false,
            });
          }
        }
      },
    );
  }

  for (const [f, claim, titel, hoechstens, beschreibung, name] of [
    [DEUTSCH, CLAIM, TITEL, TITEL_HOECHSTENS, BESCHREIBUNG, SEITENNAME],
    [ENGLISCH, CLAIM_EN, TITEL_EN, TITEL_HOECHSTENS_EN, BESCHREIBUNG_EN, SEITENNAME_EN],
  ] as const) {
    test(`claim and title of the ${f.name} start page are the wording of its heading; meta description and JSON-LD stay as they were`, async ({
      page,
    }) => {
      expect((f.sprache === 'de' ? SITE : SITE_EN).claim, 'claim in site.ts').toBe(claim);
      await startseite(page, f);
      // The title is the site name and the heading as rendered on this page.
      const ueberschrift = normal(await page.locator('h1').innerText());
      expect(ueberschrift, 'rendered heading').toBe(f.ueberschrift);
      const seitentitel = await page.title();
      expect(seitentitel).toBe(`${name} | ${ueberschrift}`);
      expect(seitentitel).toBe(titel);
      expect([...seitentitel].length, `characters of the title "${seitentitel}"`).toBeLessThanOrEqual(hoechstens);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', beschreibung);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', titel);
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', beschreibung);
      const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((t) => JSON.parse(t));
      const seite = ld.find((d) => d['@type'] === 'WebSite');
      expect(seite?.name).toBe(name);
      expect(seite?.description).toBe(beschreibung);
    });
  }
});

for (const f of FASSUNGEN) {
  // These checks set the width themselves and run in one project (projekte.ts).
  const ein = EIN_PROJEKT[f.sprache];
  test.describe(`${f.name} start page hero: spacing above the heading`, ein, () => {
    for (const breite of ALLE) {
      test(`the heading starts where the hero padding ends, ${breite >= 960 ? 'at the top of the hero (no padding above it from a hero of 60rem)' : 'with room above it'}, at ${breite} px width`, async ({
        page,
      }) => {
        await startseite(page, f, breite);
        const lage = await page.locator('.hero').evaluate((hero) => {
          const h1 = hero.querySelector('h1')!;
          const s = getComputedStyle(hero);
          const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
          return {
            abstand: h1.getBoundingClientRect().top - hero.getBoundingClientRect().top,
            polster: parseFloat(s.paddingTop),
            rem,
            ab60rem: hero.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) >= 60 * rem,
          };
        });
        // Nothing left over from the removed line (no margin, no empty element).
        expect(lage.abstand, `gap above the heading; hero padding ${lage.polster} px`).toBeCloseTo(lage.polster, 0);
        // the widths of the projects: from 960 px a hero of 60rem
        expect(lage.ab60rem, 'hero of 60rem or more').toBe(breite >= 960);
        // Below 60rem not glued to the top edge. From 60rem no padding above the heading (operator, 29 December 2026;
        // with anchor positioning, which Chromium has), so that the buttons and the top of the card lie in the first
        // screen at 1280 × 850; the padding of the heading there leaves room above its letters (no word cut off at the
        // top: hero-funken.spec.ts).
        if (lage.ab60rem) expect(lage.polster, 'hero padding above the heading').toBe(0);
        else expect(lage.abstand, 'gap above the heading').toBeGreaterThanOrEqual(2 * lage.rem);
      });
    }
  });

  // With a classic scrollbar (Chromium in Playwright hides it unless told otherwise, so these checks start a browser of
  // their own that shows it) and at each type size of SCHRIFTGROESSEN, one page load each, resized to the widths of
  // RAUM_UND_KARTE. They take their own browser and context, so the project does not enter.
  test.describe(`${f.name} start page hero: the room above the heading goes with the place of the card`, ein, () => {
    test('with a classic scrollbar and with larger type: no padding above the hero exactly where the card stands below the buttons, and above the intro the heading keeps its room', async ({
      playwright,
      browserName,
      launchOptions,
      baseURL,
    }) => {
      const browser = await playwright[browserName].launch({
        ...launchOptions,
        ignoreDefaultArgs: ['--hide-scrollbars'],
      });
      try {
        const faelle: { fall: string; lage: Record<string, unknown> }[] = [];
        const soll: { fall: string; lage: Record<string, unknown> }[] = [];
        for (const schrift of SCHRIFTGROESSEN) {
          const breiten = RAUM_UND_KARTE[schrift.name];
          expect(breiten, `widths for ${schrift.name}`).toBeDefined();
          const page = await (await browser.newContext({ baseURL })).newPage();
          await laden(page, schrift, { pfad: f.pfad, breite: breiten[0].breite });
          const balken = await page.evaluate(() => innerWidth - document.documentElement.clientWidth);
          // Control: the scrollbar takes room.
          expect(balken, `${schrift.name}: width of the scrollbar, px`).toBeGreaterThan(0);
          for (const { breite, balken: mit, ab60 } of breiten) {
            const viewport = breite + (mit ? balken : 0);
            await page.setViewportSize({ width: viewport, height: page.viewportSize()!.height });
            await ausgelegt(page);
            const lage = await page.locator('.hero').evaluate((hero) => {
              const s = getComputedStyle(hero);
              const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
              const kasten = (sel: string) => hero.querySelector(sel)!.getBoundingClientRect();
              const [karte, knoepfe, lead, h1] = ['section.dein-set', '.hero-knoepfe', '.hero-lead', 'h1'].map(kasten);
              const polster = parseFloat(s.paddingTop);
              const oben = h1.top - hero.getBoundingClientRect().top;
              return {
                media60: matchMedia('(width >= 60rem)').matches,
                ab60: hero.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) >= 60 * rem,
                karte:
                  karte.top >= knoepfe.bottom
                    ? 'below the buttons'
                    : karte.bottom <= lead.top
                      ? 'above the intro'
                      : `elsewhere (top ${karte.top})`,
                ohnePolster: polster === 0,
                // As below 60rem (the spacing above): 2rem or more, all of it padding of the hero.
                raumOben: oben >= 2 * rem && Math.abs(oben - polster) < 0.5,
                text: `hero ${hero.clientWidth} px in a viewport of ${innerWidth} px, ${rem} px per rem; padding ${polster} px, heading ${oben.toFixed(1)} px below the top of the hero`,
              };
            });
            const fall = `${schrift.name}, ${breite} px${mit ? ` and the scrollbar (${viewport} px)` : ` (scrollbar ${balken} px)`}`;
            faelle.push({ fall, lage });
            soll.push({
              fall,
              lage: {
                media60: true,
                ab60,
                karte: ab60 ? 'below the buttons' : 'above the intro',
                ohnePolster: ab60,
                raumOben: !ab60,
                text: expect.any(String),
              },
            });
          }
          await page.context().close();
        }
        expect(
          faelle,
          `per case: a media query on 60rem would take it as wide, the hero 60rem wide or more, where the card stands, no padding above the hero, room above the heading; ${faelle.map(({ fall, lage }) => `${fall}: ${lage.text}`).join('; ')}`,
        ).toEqual(soll);
      } finally {
        await browser.close();
      }
    });
  });

  test.describe(`${f.name} start page hero: the subheading reads as one`, ein, () => {
    for (const breite of ALLE) {
      test(`it is larger or bolder than the intro and far smaller than the heading, in the page font, at ${breite} px width`, async ({
        page,
      }) => {
        await startseite(page, f, breite);
        const m = await page.locator('.hero').evaluate((hero) => {
          const werte = (sel: string) => {
            const s = getComputedStyle(hero.querySelector(sel)!);
            return { groesse: parseFloat(s.fontSize), gewicht: Number(s.fontWeight), familie: s.fontFamily };
          };
          return {
            h1: werte('h1'),
            unter: werte('.hero-unter'),
            lead: werte('.hero-lead'),
            body: getComputedStyle(document.body).fontFamily,
          };
        });
        const lage = JSON.stringify(m);
        expect(m.unter.groesse > m.lead.groesse || m.unter.gewicht > m.lead.gewicht, `larger or bolder; ${lage}`).toBe(
          true,
        );
        expect(m.unter.groesse, `not smaller than the intro; ${lage}`).toBeGreaterThanOrEqual(m.lead.groesse);
        expect(m.unter.groesse, `far smaller than the heading (at most 60 %); ${lage}`).toBeLessThanOrEqual(
          0.6 * m.h1.groesse,
        );
        expect(m.unter.familie, 'font list of the page').toBe(m.body);
        // The font really drawn is the family of the intro (a bold face may carry its style in the family name, such
        // as "Inter Bold"): no font of its own.
        const schriften = await schriftenVon(page, ['.hero-unter', '.hero-lead']);
        expect(schriften['.hero-unter'].length).toBeGreaterThan(0);
        expect(
          schriften['.hero-unter'].filter((u) => !schriften['.hero-lead'].some((l) => u.startsWith(l))),
          `fonts of the subheading not of the family of the intro (${schriften['.hero-lead'].join(', ')})`,
        ).toEqual([]);
      });
    }
  });

  // At the width of the project: in both.
  test.describe(`${f.name} start page hero: the subheading reads as one`, () => {
    for (const schema of ['light', 'dark'] as const) {
      test(`its colour is a design token of the page (${schema})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: schema });
        await startseite(page, f);
        const farben = await page.locator('.hero-unter').evaluate((p) => {
          const wurzel = getComputedStyle(document.documentElement);
          const probe = document.createElement('span');
          document.body.append(probe);
          const tokens: Record<string, string> = {};
          for (const name of Array.from(wurzel)) {
            if (!name.startsWith('--')) continue;
            probe.style.color = '';
            probe.style.color = `var(${name})`;
            tokens[name] = getComputedStyle(probe).color;
          }
          probe.remove();
          return { farbe: getComputedStyle(p).color, tokens };
        });
        const passend = Object.entries(farben.tokens)
          .filter(([, f]) => f === farben.farbe)
          .map(([n]) => n);
        expect(passend, `colour ${farben.farbe}`).not.toEqual([]);
      });
    }
  });
}

/** Relative luminance (WCAG 2) of an sRGB colour. */
const luminanz = ([r, g, b]: number[]) => {
  const k = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * k(r) + 0.7152 * k(g) + 0.0722 * k(b);
};
const kontrast = (a: number[], b: number[]) => {
  const [hell, dunkel] = [luminanz(a), luminanz(b)].sort((x, y) => y - x);
  return (hell + 0.05) / (dunkel + 0.05);
};

/** Hero text whose contrast is measured: the subheading (required by its acceptance), the intro and the heading. */
const KONTRAST_TEXTE = [
  { name: 'subheading', selektor: '.hero-unter' },
  { name: 'intro', selektor: '.hero-lead' },
  { name: 'heading', selektor: '.hero-wortlaut' },
  { name: 'accent', selektor: '.hero-akzent' },
];

for (const f of FASSUNGEN) {
  // These checks set the width and both colour schemes themselves and run in one project (projekte.ts), in a viewport
  // as high as the taller one of the two projects (900 px), so the screenshot covers at least what either covered, or as
  // high as the texts measured where they end lower (since the card stands above the intro, on narrow screens; nothing
  // of the hero depends on the height of the viewport, projekt-gleich.spec.ts).
  const ein = EIN_PROJEKT[f.sprache];
  test.describe(`${f.name} start page hero: contrast of the text against the painted background`, ein, () => {
    for (const schema of ['light', 'dark'] as const) {
      for (const breite of KONTRAST) {
        test(`the subheading, the intro and the heading reach WCAG AA (${schema}, ${breite} px width)`, async ({
          page,
        }, info) => {
          // The background behind the text is the hero surface with the faint mesh, which drifts (24 s, alternating).
          // It is measured with the text made transparent and the sparks hidden, at the start, the middle and the end
          // of the drift, under every glyph box; the text colour is the computed one. Large text (24 px, or 18.66 px
          // and bold) needs 3:1, other text 4.5:1.
          await page.emulateMedia({ colorScheme: schema, reducedMotion: 'no-preference' });
          await page.setViewportSize({ width: breite, height: 900 });
          await startseite(page, f, breite);
          const textUnten = await page
            .locator('.hero')
            .evaluate(
              (hero, liste) =>
                Math.max(...liste.map(({ selektor }) => hero.querySelector(selektor)!.getBoundingClientRect().bottom)),
              KONTRAST_TEXTE,
            );
          if (textUnten > 900) {
            await page.setViewportSize({ width: breite, height: Math.ceil(textUnten) });
            await ausgelegt(page);
          }
          const texte = await page.locator('.hero').evaluate((hero, liste) => {
            return liste.map(({ name, selektor }) => {
              const el = hero.querySelector(selektor)!;
              const s = getComputedStyle(el);
              const kaesten: [number, number, number, number][] = [];
              // Only the text nodes that belong to this element itself (the heading without its accent).
              for (const knoten of el.childNodes) {
                if (knoten.nodeType !== Node.TEXT_NODE) continue;
                const t = knoten as Text;
                for (const wort of t.data.matchAll(/\S+/g)) {
                  const bereich = document.createRange();
                  bereich.setStart(t, wort.index);
                  bereich.setEnd(t, wort.index + wort[0].length);
                  for (const r of bereich.getClientRects()) {
                    if (r.width > 0 && r.height > 0) kaesten.push([r.left, r.top, r.right, r.bottom]);
                  }
                }
              }
              return {
                name,
                farbe: s.color,
                groesse: parseFloat(s.fontSize),
                gewicht: Number(s.fontWeight),
                kaesten,
              };
            });
          }, KONTRAST_TEXTE);
          for (const t of texte) expect(t.kaesten.length, `glyph boxes of the ${t.name}`).toBeGreaterThan(0);

          await page.addStyleTag({
            content:
              '.hero-inhalt, .hero-inhalt * { color: transparent !important; text-shadow: none !important; } ' +
              '.hero-funken { visibility: hidden !important; }',
          });
          const hero = (await page.locator('.hero').boundingBox())!;
          const clip = {
            x: Math.max(0, Math.floor(hero.x)),
            y: Math.max(0, Math.floor(hero.y)),
            width: Math.floor(Math.min(hero.width, breite)),
            height: Math.floor(Math.min(hero.height, (page.viewportSize()?.height ?? 800) - Math.max(0, hero.y))),
          };
          const dekoder = await page.context().newPage();
          try {
            for (const anteil of [0, 0.5, 1]) {
              await page.locator('.hero-flaeche').evaluate((fl, a) => {
                for (const anim of fl.getAnimations({ subtree: true })) {
                  anim.pause();
                  const dauer = Number(anim.effect?.getComputedTiming().duration ?? 0);
                  anim.currentTime = Math.min(a * dauer, dauer - 1);
                }
              }, anteil);
              const bild = await page.screenshot({ clip });
              const ergebnis = await dekoder.evaluate(
                async ([b64, clip, texte]) => {
                  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
                  const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
                  const leinwand = new OffscreenCanvas(bitmap.width, bitmap.height);
                  const kontext = leinwand.getContext('2d')!;
                  kontext.drawImage(bitmap, 0, 0);
                  const daten = kontext.getImageData(0, 0, bitmap.width, bitmap.height);
                  const massstab = bitmap.width / clip.width;
                  return texte.map((t) => {
                    const pixel: number[][] = [];
                    for (const [l, o, r, u] of t.kaesten) {
                      for (let y = Math.ceil((o - clip.y) * massstab); y < Math.floor((u - clip.y) * massstab); y++) {
                        for (let x = Math.ceil((l - clip.x) * massstab); x < Math.floor((r - clip.x) * massstab); x++) {
                          if (x < 0 || y < 0 || x >= bitmap.width || y >= bitmap.height) continue;
                          const i = (y * bitmap.width + x) * 4;
                          pixel.push([daten.data[i], daten.data[i + 1], daten.data[i + 2]]);
                        }
                      }
                    }
                    return pixel;
                  });
                },
                [bild.toString('base64'), clip, texte] as const,
              );
              for (const [i, t] of texte.entries()) {
                const rgb = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(t.farbe);
                expect(rgb, `colour of the ${t.name}: ${t.farbe}`).not.toBeNull();
                expect(Number(rgb![4] ?? 1), `the ${t.name} is opaque`).toBe(1);
                const text = [1, 2, 3].map((k) => Number(rgb![k]));
                const pixel = ergebnis[i];
                expect(pixel.length, `background pixels of the ${t.name}`).toBeGreaterThan(0);
                let schlechtester = Infinity;
                let wo: number[] = [];
                for (const p of pixel) {
                  const k = kontrast(text, p);
                  if (k < schlechtester) [schlechtester, wo] = [k, p];
                }
                const gross = t.groesse >= 24 || (t.groesse >= 18.66 && t.gewicht >= 700);
                const soll = gross ? 3 : 4.5;
                info.annotations.push({
                  type: `lowest contrast of the ${t.name}`,
                  description: `${schlechtester.toFixed(2)}:1 (needs ${soll}:1), ${t.farbe} on rgb(${wo.join(', ')}) at ${anteil} of the drift`,
                });
                expect(
                  schlechtester,
                  `${t.name} ${t.farbe} on rgb(${wo.join(', ')}) at ${anteil} of the drift, ${t.groesse} px, weight ${t.gewicht}`,
                ).toBeGreaterThanOrEqual(soll);
              }
            }
          } finally {
            await dekoder.close();
          }
        });
      }
    }
  });
}

/**
 * Words of the heading as laid out: their glyph boxes, whether they lie inside the heading, hero and viewport, and the
 * words per text line (grouped by the vertical overlap of their glyph boxes, top to bottom).
 */
function woerterDerUeberschrift(page: Page) {
  return page.locator('.hero h1').evaluate((h1) => {
    const hero = h1.closest('.hero')!.getBoundingClientRect();
    const r = h1.getBoundingClientRect();
    const links = Math.max(r.left, hero.left, 0);
    const rechts = Math.min(r.right, hero.right, document.documentElement.clientWidth);
    const woerter: { wort: string; stuecke: number }[] = [];
    const raus: string[] = [];
    const zeilen: { oben: number; unten: number; woerter: string[] }[] = [];
    const gang = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    for (let knoten = gang.nextNode() as Text | null; knoten; knoten = gang.nextNode() as Text | null) {
      for (const wort of knoten.data.matchAll(/\S+/g)) {
        const bereich = document.createRange();
        bereich.setStart(knoten, wort.index);
        bereich.setEnd(knoten, wort.index + wort[0].length);
        const kaesten = [...bereich.getClientRects()].filter((k) => k.width > 0);
        woerter.push({ wort: wort[0], stuecke: kaesten.length });
        for (const k of kaesten) {
          const zeile = zeilen.find(
            (z) => Math.min(z.unten, k.bottom) - Math.max(z.oben, k.top) > 0.5 * Math.min(z.unten - z.oben, k.height),
          );
          if (zeile) zeile.woerter.push(wort[0]);
          else zeilen.push({ oben: k.top, unten: k.bottom, woerter: [wort[0]] });
          // Across: the heading, the hero and the viewport. Up and down only the hero clips (the glyph boxes of a tight
          // line height reach a little above and below the heading box, which cuts nothing).
          if (
            k.left < links - 0.5 ||
            k.right > rechts + 0.5 ||
            k.top < hero.top - 0.5 ||
            k.bottom > hero.bottom + 0.5
          ) {
            raus.push(`"${wort[0]}" ${[k.left, k.top, k.right, k.bottom].map((n) => n.toFixed(1)).join(' ')}`);
          }
        }
      }
    }
    return {
      woerter,
      raus,
      zeilen: zeilen.sort((a, b) => a.oben - b.oben).map((z) => z.woerter),
      ueberschrift: [r.left, r.top, r.right, r.bottom].map((n) => n.toFixed(1)).join(' '),
      scrollWidth: h1.scrollWidth,
      clientWidth: h1.clientWidth,
    };
  });
}

for (const f of FASSUNGEN) {
  // These checks set the width themselves and run in one project (projekte.ts).
  const ein = EIN_PROJEKT[f.sprache];
  test.describe(`${f.name} start page heading: no word cut off or broken`, ein, () => {
    for (const breite of ALLE) {
      test(`at ${breite} px width every word is whole, on one line, inside the heading, the hero and the viewport, and the heading has one part per line`, async ({
        page,
      }) => {
        await startseite(page, f, breite);
        const lage = await woerterDerUeberschrift(page);
        expect(lage.woerter.map((w) => w.wort).join(' ')).toBe(f.ueberschrift);
        expect(lage.zeilen, 'lines of the heading').toEqual(f.teile);
        expect(lage.raus, `heading ${lage.ueberschrift}`).toEqual([]);
        expect(
          lage.woerter.filter((w) => w.stuecke !== 1).map((w) => `${w.wort}: ${w.stuecke} pieces`),
          'words broken across lines',
        ).toEqual([]);
        expect(lage.scrollWidth).toBeLessThanOrEqual(lage.clientWidth);
      });
    }

    // Each font forced as the tests of the sparks force it (projekt-gleich.spec.ts compares both projects for these
    // cases): on the heading at the mobile widths, on all text of the hero at the wide ones. The heading keeps one part
    // per line in every one, English "Ferro rods:" on one line, also both sides of 48rem.
    for (const schrift of WORTLAUT_SCHRIFTEN) {
      test(`in ${schrift} forced every word is whole and inside at mobile widths, and the heading has one part per line at every width`, async ({
        page,
      }) => {
        const faelle = [
          ...MOBIL.map((breite) => ({ breite, stil: aufUeberschrift(schrift) })),
          ...DESKTOP_SCHRIFT.map((breite) => ({ breite, stil: aufHeroText(schrift) })),
        ];
        for (const { breite, stil } of faelle) {
          await test.step(`${breite} px width`, async () => {
            await startseite(page, f, breite);
            await page.addStyleTag({ content: stil });
            await ausgelegt(page);
            const benutzt = (await schriftenVon(page, ['.hero h1 .hero-wortlaut']))['.hero h1 .hero-wortlaut'];
            test.skip(
              !benutzt.every((s) => s.startsWith(schrift)),
              `${schrift} is not installed (${benutzt.join(', ')})`,
            );
            const lage = await woerterDerUeberschrift(page);
            expect.soft(lage.woerter.map((w) => w.wort).join(' '), `${breite} px: words`).toBe(f.ueberschrift);
            expect.soft(lage.zeilen, `${breite} px: lines of the heading`).toEqual(f.teile);
            expect.soft(lage.raus, `${breite} px, heading ${lage.ueberschrift}`).toEqual([]);
            expect
              .soft(
                lage.woerter.filter((w) => w.stuecke !== 1).map((w) => `${w.wort}: ${w.stuecke} pieces`),
                `${breite} px: words broken across lines`,
              )
              .toEqual([]);
            expect.soft(lage.scrollWidth, `${breite} px`).toBeLessThanOrEqual(lage.clientWidth);
          });
        }
      });
    }
  });
}

/** The hero part of the source styles, with its comments (the built stylesheet has none). */
const HERO_QUELLE = (() => {
  const css = readFileSync(new URL('../../src/styles/global.css', import.meta.url), 'utf8');
  const marke = '/* ---------- Start page: hero and motion ---------- */';
  const anfang = css.indexOf(marke);
  if (anfang < 0) throw new Error('section marker of the hero not found in global.css');
  const ende = css.indexOf('/* ----------', anfang + marke.length);
  return css.slice(anfang, ende < 0 ? undefined : ende);
})();

/**
 * The widths the comment on --wort names for the widest part of a language, by font ("6.56em in DejaVu Sans Bold,
 * 5.80em in Inter, ..."): the first mention of the part that is followed by "with the comma" (German "vergleichen,")
 * or by "which has to stay on one line" (English "Ferro rods:"), and a colon.
 */
function breitenImKommentar(wort: string): Record<string, number> {
  const stelle = new RegExp(
    `"${wort.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^"]{0,30}?(?:with the comma\\)?|which has to stay on one line):`,
  ).exec(HERO_QUELLE);
  if (!stelle) return {};
  const danach = HERO_QUELLE.slice(stelle.index, stelle.index + 300).replace(/\s+/g, ' ');
  const liste: Record<string, number> = {};
  for (const m of danach.matchAll(/([\d.]+)em in (DejaVu Sans|Liberation Sans|Roboto|Noto Sans|Inter)\b/g)) {
    liste[m[2]] ??= Number(m[1]);
  }
  return liste;
}

/**
 * Every part of the heading (a word, or English "Ferro rods:", which must not break: the lines of f.teile), set like
 * the heading in each font (size, weight, letter-spacing of the heading) on one line, in em of the heading, at 360 px
 * width. A font counts only if the browser really draws every probe with it; the font of the page itself is measured
 * as well.
 */
async function wortbreiten(page: Page, f: Fassung) {
  await startseite(page, f, 360);
  const kandidaten = [...SCHRIFTEN, null];
  const woerter = f.teile.map((t) => t.join(' '));
  // Control: the parts are the whole heading.
  expect(woerter.join(' '), 'parts of the heading').toBe(f.ueberschrift);
  await page.locator('.hero h1').evaluate(
    (h1, [kandidaten, woerter]) => {
      kandidaten.forEach((schrift, i) => {
        woerter.forEach((w, j) => {
          const probe = document.createElement('span');
          probe.className = 'wortprobe';
          probe.id = `wortprobe-${i}-${j}`;
          probe.textContent = w;
          probe.style.cssText =
            'position: absolute; left: 0; top: 0; white-space: nowrap; visibility: hidden; text-transform: none;' +
            (schrift === null ? '' : `font-family: '${schrift}';`);
          h1.append(probe);
        });
      });
    },
    [kandidaten, woerter] as const,
  );
  const selektoren = kandidaten.flatMap((_, i) => woerter.map((__, j) => `#wortprobe-${i}-${j}`));
  const breiten = await page.locator('.hero h1').evaluate((h1) => {
    const em = parseFloat(getComputedStyle(h1).fontSize);
    const m: Record<string, number> = {};
    for (const p of h1.querySelectorAll<HTMLElement>('.wortprobe')) m[p.id] = p.getBoundingClientRect().width / em;
    return m;
  });
  const css = await page.locator('.hero h1').evaluate((h1) => {
    const s = getComputedStyle(h1);
    return {
      wort: s.getPropertyValue('--wort').trim(),
      rand: parseFloat(getComputedStyle(h1.querySelector('.hero-funken')!).shapeMargin) / parseFloat(s.fontSize),
    };
  });
  await ausgelegt(page);
  const schriften = await schriftenVon(page, selektoren);
  /** Font -> word -> width in em; the font of the page as "used by the page: <its name>". */
  const gemessen: Record<string, Record<string, number>> = {};
  const fehlt: string[] = [];
  kandidaten.forEach((schrift, i) => {
    const benutzt = new Set(woerter.flatMap((_, j) => schriften[`#wortprobe-${i}-${j}`]));
    const name = schrift ?? `used by the page: ${[...benutzt].join(', ')}`;
    if (benutzt.size !== 1 || (schrift !== null && ![...benutzt][0].startsWith(schrift))) {
      fehlt.push(`${name} (drawn with ${[...benutzt].join(', ') || 'nothing'})`);
      return;
    }
    gemessen[name] = Object.fromEntries(woerter.map((w, j) => [w, breiten[`wortprobe-${i}-${j}`]]));
  });
  const wort = /^([\d.]+)em$/.exec(css.wort);
  expect(wort, `--wort on the heading: "${css.wort}"`).not.toBeNull();
  return { wortEm: Number(wort![1]), rand: css.rand, gemessen, fehlt };
}

/**
 * The room the upper lines of the heading really get beside the float, as laid out, in em of the heading, and the inner
 * width of the heading: a box that starts a block formatting context next to a float is narrowed to the room beside it
 * (CSS 2.1, 9.5), so a probe of that kind at the top of the heading is as wide as that room, whatever the float is made
 * of.
 */
function raumNebenDemFloat(page: Page) {
  return page.locator('.hero h1').evaluate((h1) => {
    const s = getComputedStyle(h1);
    const em = parseFloat(s.fontSize);
    const probe = document.createElement('span');
    probe.style.cssText = 'display: flow-root; height: 0; margin: 0; padding: 0; border: 0';
    h1.prepend(probe);
    const frei = probe.getBoundingClientRect().width;
    probe.remove();
    const innen = h1.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
    return { frei: frei / em, innen: innen / em };
  });
}

for (const f of FASSUNGEN) {
  // These checks set the width themselves and run in one project (projekte.ts).
  const ein = EIN_PROJEKT[f.sprache];
  test.describe(
    `${f.name} start page heading on small screens: the float beside the upper lines leaves room for the widest word`,
    ein,
    () => {
      test('--wort of this language and its own container query agree, and the query switches at --wort', async ({
        page,
      }, info) => {
        await startseite(page, f, 360);
        const css = await page.locator('.hero h1').evaluate((h1) => {
          const s = getComputedStyle(h1);
          const abfragen: { bedingung: string; selektoren: string[] }[] = [];
          const gehe = (regeln: CSSRuleList) => {
            for (const r of regeln) {
              if (r instanceof CSSContainerRule) {
                const selektoren = [...r.cssRules].map((x) => (x instanceof CSSStyleRule ? x.selectorText : x.cssText));
                if (selektoren.some((x) => x.includes('hero-wortlaut'))) {
                  abfragen.push({ bedingung: r.conditionText, selektoren });
                }
              }
              if ('cssRules' in r) gehe((r as CSSGroupingRule).cssRules);
            }
          };
          for (const blatt of document.styleSheets) gehe(blatt.cssRules);
          return { wort: s.getPropertyValue('--wort').trim(), abfragen };
        });
        info.annotations.push({ type: 'css', description: JSON.stringify(css) });
        const wort = /^([\d.]+)em$/.exec(css.wort);
        expect(wort, `--wort on the heading: "${css.wort}"`).not.toBeNull();
        const wortEm = Number(wort![1]);
        // One query per language, each holding only the rule of its language; none for the wording of all languages.
        expect(
          css.abfragen.map((a) => a.selektoren),
          'container queries for the wording',
        ).toEqual(FASSUNGEN.map((x) => [`:lang(${x.sprache}) .hero-wortlaut`]).sort());
        const eigene = css.abfragen.filter((a) => a.selektoren[0] === `:lang(${f.sprache}) .hero-wortlaut`);
        expect(eigene, `container query for ${f.name}`).toHaveLength(1);
        const abfrage = /^\(width >= ([\d.]+)em\)$/.exec(eigene[0].bedingung);
        expect(abfrage, `container query "${eigene[0].bedingung}"`).not.toBeNull();
        expect(Number(abfrage![1]), 'number of the container query').toBe(wortEm);

        // And on this page it is the one that applies: the heading as wide as --wort less or more than a pixel.
        const umbruch = await page.locator('.hero h1').evaluate((h1) => {
          const el = h1 as HTMLElement;
          const probe = document.createElement('span');
          probe.style.cssText = 'display: block; width: var(--wort); height: 0';
          h1.append(probe);
          const wort = probe.getBoundingClientRect().width;
          probe.remove();
          const wortlaut = h1.querySelector('.hero-wortlaut')!;
          const bei = (px: number) => {
            el.style.maxWidth = 'none';
            el.style.width = `${px}px`;
            h1.getBoundingClientRect();
            const s = getComputedStyle(wortlaut);
            return `${s.overflowWrap} ${s.hyphens}`;
          };
          const ergebnis = { wort, schmaler: bei(wort - 1), breiter: bei(wort + 1) };
          el.style.removeProperty('width');
          el.style.removeProperty('max-width');
          return ergebnis;
        });
        expect(umbruch.wort, '--wort in px').toBeGreaterThan(0);
        expect(umbruch, 'wrapping of the wording around --wort').toEqual({
          wort: umbruch.wort,
          schmaler: 'break-word auto',
          breiter: 'normal manual',
        });
      });

      test(`"${f.breitestesWort}" is its widest part and fits beside the float in every installed fallback font`, async ({
        page,
      }, info) => {
        const m = await wortbreiten(page, f);
        info.annotations.push(
          { type: 'widths in em', description: JSON.stringify(m.gemessen) },
          { type: 'fonts not installed', description: m.fehlt.join('; ') || 'none' },
        );
        expect(
          Object.keys(m.gemessen).some((n) => n.startsWith('used by the page')),
          'the font of the page itself',
        ).toBe(true);
        expect(Object.keys(m.gemessen).length, `fonts measured; not installed: ${m.fehlt.join('; ')}`).toBeGreaterThan(
          1,
        );

        let breitestes = 0;
        for (const [schrift, w] of Object.entries(m.gemessen)) {
          const sortiert = Object.entries(w).sort((a, b) => b[1] - a[1]);
          expect(sortiert[0][0], `widest part in ${schrift}: ${JSON.stringify(w)}`).toBe(f.breitestesWort);
          breitestes = Math.max(breitestes, sortiert[0][1]);
        }
        // Beside the float the text has --wort minus the shape margin: the widest part fits in every font.
        expect(
          m.wortEm - m.rand,
          `room beside the float in em; widest "${f.breitestesWort}" ${breitestes.toFixed(3)} em`,
        ).toBeGreaterThanOrEqual(breitestes);
      });

      test(`--wort is measured for "${f.breitestesWort}" in ${MASS_SCHRIFT}, as its comment says, and not left over`, async ({
        page,
      }, info) => {
        const m = await wortbreiten(page, f);
        const kommentar = breitenImKommentar(f.breitestesWort);
        info.annotations.push(
          { type: 'widths in em', description: JSON.stringify(m.gemessen) },
          { type: 'widths in the comment', description: JSON.stringify(kommentar) },
          { type: 'fonts not installed', description: m.fehlt.join('; ') || 'none' },
        );
        // The number is measured in the widest of the fonts the comment names; without it, there is nothing to compare.
        test.skip(!(MASS_SCHRIFT in m.gemessen), `${MASS_SCHRIFT} is not installed (${m.fehlt.join('; ')})`);
        expect(
          Object.keys(m.gemessen).length,
          `fonts measured; not installed: ${m.fehlt.join('; ')}`,
        ).toBeGreaterThanOrEqual(3);
        // The comment on --wort names the widths of this word, and they are the ones measured here (the comment gives
        // two decimals, so they agree to 0.01em).
        expect(Object.keys(kommentar), `fonts named in the comment on --wort for "${f.breitestesWort}"`).toContain(
          MASS_SCHRIFT,
        );
        for (const [schrift, breite] of Object.entries(kommentar)) {
          if (!(schrift in m.gemessen)) continue;
          const gemessen = m.gemessen[schrift][f.breitestesWort];
          expect
            .soft(
              Math.abs(gemessen - breite),
              `"${f.breitestesWort}" in ${schrift}: ${gemessen.toFixed(3)}em measured, ${breite}em in the comment`,
            )
            .toBeLessThanOrEqual(0.01);
        }
        // --wort was measured for this part, not left over from another wording: at most 0.41em more than needed. The
        // comment on --wort adds 0.36em (float margin and slack) to the width in DejaVu Sans and rounds up to the next
        // 0.05em, so up to 0.41em: German 6.56em + 0.36em = 6.92em to 6.95em (0.39em more), English 5.85em + 0.36em =
        // 6.21em to 6.25em (0.40em more; measured 5.849em, so 0.401em). A --wort left over from the other language or
        // the former English wording ("compare,", 5.35em) is far outside either bound.
        const breite = m.gemessen[MASS_SCHRIFT][f.breitestesWort];
        expect(
          m.wortEm - m.rand,
          `room beside the float in em; "${f.breitestesWort}" ${breite.toFixed(3)} em`,
        ).toBeGreaterThanOrEqual(breite);
        expect(m.wortEm - m.rand - breite, 'spare room beside the float in em').toBeLessThanOrEqual(0.41);
      });

      test(`the room the upper lines get beside the float fits "${f.breitestesWort}" in every installed fallback font`, async ({
        page,
      }, info) => {
        const m = await wortbreiten(page, f);
        const raum = await raumNebenDemFloat(page);
        info.annotations.push(
          { type: 'widths in em', description: JSON.stringify(m.gemessen) },
          { type: 'room beside the float in em', description: JSON.stringify(raum) },
          { type: 'fonts not installed', description: m.fehlt.join('; ') || 'none' },
        );
        expect(Object.keys(m.gemessen).length, `fonts measured; not installed: ${m.fehlt.join('; ')}`).toBeGreaterThan(
          1,
        );
        const breitestes = Math.max(...Object.values(m.gemessen).map((w) => w[f.breitestesWort]));
        // Control: at 360 px the float is there, so the upper lines are narrower than the heading.
        expect(raum.frei, `room beside the float in em; heading ${raum.innen.toFixed(3)} em wide`).toBeLessThan(
          raum.innen - 0.01,
        );
        // Beside the float the upper lines have the room measured above: the widest word fits in every font.
        expect(
          raum.frei,
          `room beside the float in em; widest "${f.breitestesWort}" ${breitestes.toFixed(3)} em`,
        ).toBeGreaterThanOrEqual(breitestes);
      });

      // Not much more room than needed, so --wort was measured for this word and is not left over from another wording.
      // "Needed" is the width in the font --wort is measured for (the widest the comment names); without it the widest
      // installed font is narrower, and the spare room would be the margin for the missing font, not a leftover. So this
      // is skipped where that font is missing, as is the check of --wort against its comment above; the test before
      // checks the room against the widest installed font in any case.
      test(`the room the upper lines get beside the float is not much more than "${f.breitestesWort}" needs in ${MASS_SCHRIFT}`, async ({
        page,
      }, info) => {
        const m = await wortbreiten(page, f);
        const raum = await raumNebenDemFloat(page);
        info.annotations.push(
          { type: 'widths in em', description: JSON.stringify(m.gemessen) },
          { type: 'room beside the float in em', description: JSON.stringify(raum) },
          { type: 'fonts not installed', description: m.fehlt.join('; ') || 'none' },
        );
        test.skip(!(MASS_SCHRIFT in m.gemessen), `${MASS_SCHRIFT} is not installed (${m.fehlt.join('; ')})`);
        const breitestes = Math.max(...Object.values(m.gemessen).map((w) => w[f.breitestesWort]));
        expect(
          raum.frei,
          `room beside the float in em; widest "${f.breitestesWort}" ${breitestes.toFixed(3)} em`,
        ).toBeGreaterThanOrEqual(breitestes);
        // At most 0.4em more room than the widest word needs.
        expect(raum.frei - breitestes, 'spare room beside the float in em').toBeLessThanOrEqual(0.4);
      });

      for (const breite of MOBIL) {
        test(`the subheading, the card and the intro run across the full width below the spark graphic at ${breite} px width`, async ({
          page,
        }) => {
          await startseite(page, f, breite);
          const lage = await page.locator('.hero-inhalt').evaluate((inhalt) => {
            const s = getComputedStyle(inhalt);
            const innen = inhalt.getBoundingClientRect();
            const links = innen.left + parseFloat(s.paddingLeft);
            const rechts = innen.right - parseFloat(s.paddingRight);
            const svg = inhalt.querySelector('h1 .hero-funken')!.getBoundingClientRect();
            const h1 = inhalt.querySelector('h1')!.getBoundingClientRect();
            const kasten = (sel: string) => {
              const r = inhalt.querySelector(sel)!.getBoundingClientRect();
              return { links: r.left, rechts: r.right, oben: r.top };
            };
            return {
              links,
              rechts,
              svg: { unten: svg.bottom, breite: svg.width },
              h1unten: h1.bottom,
              unter: kasten('.hero-unter'),
              karte: kasten('.dein-set'),
              lead: kasten('.hero-lead'),
            };
          });
          const text = JSON.stringify(lage);
          expect(lage.svg.breite, `the spark graphic is there; ${text}`).toBeGreaterThan(0);
          expect(lage.h1unten, `the heading holds the spark graphic; ${text}`).toBeGreaterThanOrEqual(
            lage.svg.unten - 0.5,
          );
          for (const [name, k] of [
            ['subheading', lage.unter],
            ['card', lage.karte],
            ['intro', lage.lead],
          ] as const) {
            expect(k.oben, `${name} starts below the spark graphic; ${text}`).toBeGreaterThanOrEqual(
              lage.svg.unten - 0.5,
            );
            expect(k.links, `${name} starts at the left edge; ${text}`).toBeCloseTo(lage.links, 0);
            expect(k.rechts, `${name} reaches the right edge; ${text}`).toBeCloseTo(lage.rechts, 0);
          }
        });
      }

      for (const v of VERGROESSERUNGEN) {
        test(`the subheading and the intro run below the spark graphic at 640 px width with ${v.name}`, async ({
          page,
        }) => {
          await page.setViewportSize({ width: 640, height: 800 });
          await v.einstellen(page);
          await page.goto(f.pfad);
          await v.nachLaden?.(page);
          const lage = await page.locator('.hero-inhalt').evaluate((inhalt) => ({
            svg: inhalt.querySelector('h1 .hero-funken')!.getBoundingClientRect().toJSON() as DOMRect,
            unter: inhalt.querySelector('.hero-unter')!.getBoundingClientRect().toJSON() as DOMRect,
            lead: inhalt.querySelector('.hero-lead')!.getBoundingClientRect().toJSON() as DOMRect,
            rechts: inhalt.getBoundingClientRect().right - parseFloat(getComputedStyle(inhalt).paddingRight),
            wurzel: parseFloat(getComputedStyle(document.documentElement).fontSize),
          }));
          const text = JSON.stringify(lage);
          expect(lage.wurzel, 'root font size').toBe(24);
          expect(lage.svg.width, `the spark graphic is there; ${text}`).toBeGreaterThan(0);
          expect(lage.unter.top, text).toBeGreaterThanOrEqual(lage.svg.bottom - 0.5);
          expect(lage.lead.top, text).toBeGreaterThanOrEqual(lage.svg.bottom - 0.5);
          expect(lage.unter.right, text).toBeCloseTo(lage.rechts, 0);
          expect(lage.lead.right, text).toBeCloseTo(lage.rechts, 0);
        });
      }
    },
  );
}

// Wide screens for the layout check: DESKTOP_LAYOUT (hero-breiten.ts), also as a still picture: with reduced motion a
// hero below 60rem moves the graphic right of the buttons, so far that it reaches out of the hero at 641 px, which must
// not let the page scroll. From a hero of 60rem (959 and 960 px are the two sides at the default type size) the card
// stands centred below the buttons, 40 to 44rem wide (KARTE_BREIT); below, it stands between the subheading and the
// intro over the full width (KINDER_SCHMAL). The frame of the sparks (from 48rem) ends above the card and the intro.

for (const f of FASSUNGEN) {
  // These checks set the width themselves and run in one project (projekte.ts).
  const ein = EIN_PROJEKT[f.sprache];
  test.describe(`${f.name} start page hero on wide screens: layout intact`, ein, () => {
    for (const [breite, bewegung] of DESKTOP_LAYOUT.flatMap((b) =>
      (['no-preference', 'reduce'] as const).map((m) => [b, m] as const),
    )) {
      const name =
        bewegung === 'no-preference' ? `${breite} px width` : `${breite} px width with prefers-reduced-motion: reduce`;
      // From 48rem (768 px) the sparks start at the end of the first part of the heading; the heading stands one part
      // per line at every width.
      const neu = ab48(breite);
      test(`the heading stands one part per line, ${neu ? 'at its usual size, the frame of the sparks starts at the end of the first part and reaches the subheading, not the card or the intro, and the text block sits as before' : 'text block and graphic sit as before'}, the card ${breite >= 960 ? 'centred below the buttons' : 'below the subheading'} at ${name}`, async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion: bewegung });
        await startseite(page, f, breite);
        expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(
          bewegung === 'reduce',
        );
        const lage = await page.locator('.hero').evaluate(
          (hero, [ab48Abfrage, kinder]) => {
            const h = hero.getBoundingClientRect();
            // The slant of the lower edge (--hero-schraege) as laid out, measured by a probe of that height in the hero
            // (from 60rem the hero has no padding above the heading, so the paddings no longer give it).
            const probe = document.createElement('div');
            probe.style.position = 'absolute';
            probe.style.height = 'var(--hero-schraege)';
            hero.append(probe);
            const schraege = probe.getBoundingClientRect().height;
            probe.remove();
            const svg = hero.querySelector('.hero-funken')!;
            const sv = getComputedStyle(svg);
            const block = hero.querySelector('.hero-inhalt')!;
            const bs = getComputedStyle(block);
            const bk = block.getBoundingClientRect();
            // The children of the text block by their selectors (KINDER), and the content box of the block.
            const inhalt = Object.fromEntries(
              kinder.map((sel) => [
                sel,
                block.querySelector(`:scope > ${sel}`)!.getBoundingClientRect().toJSON() as DOMRect,
              ]),
            );
            const kinderZahl = block.children.length;
            // Words of the heading per line (glyph boxes, grouped by their top).
            const h1 = hero.querySelector('h1')!;
            const woerter: { wort: string; oben: number }[] = [];
            const gang = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
            for (let knoten = gang.nextNode() as Text | null; knoten; knoten = gang.nextNode() as Text | null) {
              for (const wort of knoten.data.matchAll(/\S+/g)) {
                const bereich = document.createRange();
                bereich.setStart(knoten, wort.index);
                bereich.setEnd(knoten, wort.index + wort[0].length);
                const r = bereich.getBoundingClientRect();
                if (r.width > 0) woerter.push({ wort: wort[0], oben: r.top });
              }
            }
            const zeilen: { oben: number; woerter: string[] }[] = [];
            for (const w of woerter) {
              const z = zeilen.find((z) => Math.abs(z.oben - w.oben) < 2);
              if (z) z.woerter.push(w.wort);
              else zeilen.push({ oben: w.oben, woerter: [w.wort] });
            }
            const rahmen = svg.closest('.hero-funken-rahmen') ?? svg;
            const hs = getComputedStyle(hero);
            const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
            return {
              ab60rem: hero.clientWidth - parseFloat(hs.paddingLeft) - parseFloat(hs.paddingRight) >= 60 * rem,
              rem,
              ab48: matchMedia(ab48Abfrage).matches,
              viewport: window.innerWidth,
              schrift: parseFloat(getComputedStyle(h1).fontSize),
              zeilen: zeilen.sort((a, b) => a.oben - b.oben).map((z) => z.woerter),
              quelle: (h1.querySelector('.hero-funken-quelle')?.getBoundingClientRect().toJSON() ?? null) as DOMRect,
              rahmen: rahmen.getBoundingClientRect().toJSON() as DOMRect,
              rahmenPosition: getComputedStyle(rahmen).position,
              hero: h.toJSON() as DOMRect,
              schraege,
              grafik: {
                box: svg.getBoundingClientRect().toJSON() as DOMRect,
                position: sv.position,
                z: sv.zIndex,
                float: sv.float,
              },
              inhalt,
              kinderZahl,
              block: { links: bk.left + parseFloat(bs.paddingLeft), rechts: bk.right - parseFloat(bs.paddingRight) },
              ueberlauf: document.documentElement.scrollWidth - window.innerWidth,
            };
          },
          [AB48, KINDER] as const,
        );
        const text = JSON.stringify(lage);
        expect(lage.ueberlauf, 'horizontal scrolling').toBeLessThanOrEqual(0);
        // The graphic is a picture behind the text, not in the text flow (on small screens it sits beside the last word).
        expect([lage.grafik.position, lage.grafik.z, lage.grafik.float]).toEqual(['absolute', '-1', 'none']);
        expect(lage.grafik.box.width, text).toBeGreaterThan(0);
        expect(lage.ab48, 'layout from 48rem').toBe(neu);
        // One part per line at every width.
        expect(lage.zeilen, `lines of the heading; ${text}`).toEqual(f.teile);
        if (neu) {
          // At the size of the heading as before (clamp(2.4rem, 1.2rem + 5.5vw, 5.25rem)).
          const rem = 16;
          const soll = Math.min(Math.max(2.4 * rem, 1.2 * rem + 0.055 * lage.viewport), 5.25 * rem);
          expect(lage.schrift, `font size of the heading; ${text}`).toBeCloseTo(soll, 1);
          // The frame of the sparks starts at the end of the first part (at most half an em before it) and ends inside
          // the hero.
          expect(lage.quelle, 'first part of the heading (.hero-funken-quelle)').not.toBeNull();
          const r = lage.rahmen;
          expect(lage.rahmenPosition, 'frame of the sparks').toBe('absolute');
          expect(r.left, `frame starts at the end of the first part; ${text}`).toBeGreaterThanOrEqual(
            lage.quelle.right - 0.5 * lage.schrift,
          );
          expect(r.left, `frame starts at the end of the first part; ${text}`).toBeLessThanOrEqual(lage.quelle.right);
          // 5.35em tall: it reaches down to the height of the subheading (the deep sparks fall there, right of its
          // text), and ends above the card and the intro.
          expect(r.height, `frame 5.35em tall; ${text}`).toBeCloseTo(5.35 * lage.schrift, 0);
          expect(r.bottom, `frame reaches the subheading; ${text}`).toBeGreaterThan(lage.inhalt[TEIL.unter].top);
          expect(r.bottom, `frame above the card; ${text}`).toBeLessThanOrEqual(lage.inhalt[TEIL.karte].top);
          expect(r.bottom, `frame above the intro; ${text}`).toBeLessThanOrEqual(lage.inhalt[TEIL.lead].top);
          expect(r.right, `frame inside the hero; ${text}`).toBeLessThanOrEqual(lage.hero.right);
          expect(r.width, `frame of the sparks; ${text}`).toBeGreaterThan(0);
        } else {
          // Its bottom sits on the slanted edge of the hero.
          expect(lage.grafik.box.bottom, text).toBeCloseTo(lage.hero.bottom - lage.schraege, 0);
        }
        // The text block stays inside the hero, above the slant, one below the other in the order seen (KINDER_SCHMAL
        // below a hero of 60rem, KINDER from 60rem), from the same left edge; from 60rem the card centred in the text
        // block below the buttons instead, KARTE_BREIT wide.
        expect(lage.kinderZahl, `children of the text block; ${text}`).toBe(KINDER.length);
        expect(lage.ab60rem, `hero of 60rem or more; ${text}`).toBe(breite >= 960);
        const { [TEIL.titel]: titel, [TEIL.unter]: unter, [TEIL.knoepfe]: knoepfe, [TEIL.karte]: karte } = lage.inhalt;
        const reihe = lage.ab60rem ? KINDER : KINDER_SCHMAL;
        for (const [i, sel] of reihe.entries()) {
          const k = lage.inhalt[sel];
          if (!(lage.ab60rem && sel === TEIL.karte)) expect(k.left, `${sel}; ${text}`).toBeCloseTo(titel.left, 0);
          expect(k.right, `${sel}; ${text}`).toBeLessThanOrEqual(lage.hero.right);
          expect(k.bottom, `${sel}; ${text}`).toBeLessThanOrEqual(lage.hero.bottom - lage.schraege);
          if (i > 0)
            expect(k.top, `${sel} below ${reihe[i - 1]}; ${text}`).toBeGreaterThanOrEqual(
              lage.inhalt[reihe[i - 1]].bottom,
            );
        }
        if (lage.ab60rem) {
          expect(karte.top - knoepfe.bottom, `room between the buttons and the card; ${text}`).toBeGreaterThanOrEqual(
            lage.rem,
          );
          expect(
            (karte.left + karte.right) / 2 - (lage.block.links + lage.block.rechts) / 2,
            `middle of the card off the middle of the text block; ${text}`,
          ).toBeCloseTo(0, 0);
          expect(karte.width / lage.rem, `width of the card in rem; ${text}`).toBeGreaterThanOrEqual(KARTE_BREIT.min);
          expect(karte.width / lage.rem, `width of the card in rem; ${text}`).toBeLessThanOrEqual(KARTE_BREIT.max);
        } else {
          expect(karte.right, `the card over the full width; ${text}`).toBeCloseTo(unter.right, 0);
        }
        // The heading inside the hero, from 60rem at its top (no padding above it there).
        expect(titel.top, `top of the heading inside the hero; ${text}`).toBeGreaterThanOrEqual(lage.hero.top - 0.5);
        expect(lage.schraege, `slant of the hero; ${text}`).toBeGreaterThan(0);
      });
    }
  });
}
