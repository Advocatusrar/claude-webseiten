// Guard for the tests that run in one project only (projekte.ts). The two projects differ only in the colour scheme
// (light, dark) and the viewport (360 × 800, 1280 × 900); a test that sets the width itself sees the other project
// only through the colour scheme and the height of the viewport. So this checks, for both start pages at every width,
// type size and motion preference those tests use (and with forced colours, with each forced font and without anchor
// positioning where they use them): the hero laid out light in a viewport 800 px high is the same as dark in one 900 px high. Same boxes, same
// computed styles (colours set aside: they are what the colour scheme is for; so is the choice between the light and the
// dark file of the logo), and the same sparks at the same points
// of their flight. If the colour scheme or the height ever changes the layout, this fails, and the tests in one project
// would have to run in both again. Set aside like the colours: what the script of the card „Dein Feuerstahl-Set“ (in
// the hero since 29 December 2026) draws inside its graphics. Its full run starts once the drawing and the arrows below
// it are in view, lasts 4.5 s, and starts again only after the whole card has left the screen (FunkenSet.astro), so it
// runs by the height of the viewport, and on purpose (funken-set.spec.ts checks it at heights of its own): the
// attributes it sets and the sparks it adds inside the svg elements of the card. Their boxes, and everything else of
// the card, are compared. A run in progress is ended before that, so that no link is lit on one side only: drawing and
// links scrolled out of view for a moment, the lower edge of the card staying in view, stop it at once in its still
// state, and it does not start again when the page scrolls back to where it stood (vermessen).
//
// The specs for larger type on narrow screens (navigation, calculators, stacked tables, every page; their cases in
// schriftgroesse.ts) set the height too (HOEHE), so in both projects they see the same viewport and differ only in the
// colour scheme. For every page, type size and width of theirs, the whole page (body) is compared light and dark at
// that height, with the motion preference of the projects (none set: no-preference). In the project those specs run in
// (SCHMAL_GROSS).
import { expect, test, type Browser, type BrowserContext, type ElementHandle, type Page } from '@playwright/test';
import {
  ALLE_BREITEN,
  DESKTOP,
  DESKTOP_SCHRIFT,
  FARBEN_STILL,
  GROSS_BREITEN,
  KLEIN_BREITEN,
  MOBIL_KURZ,
  ohneAnkerBreiten,
} from './hero-breiten';
import {
  aufHeroText,
  aufUeberschrift,
  ohneAnker,
  RUECKFALL,
  schriftenDesTexts,
  WORTLAUT_SCHRIFTEN,
} from './hero-funken';
import { STARTSEITEN } from './hilfen';
import { EIN_PROJEKT, SCHMAL_GROSS } from './projekte';
import {
  breitesteWerte,
  DEUTSCH,
  einheitenZurueck,
  feldPlatz,
  feldWerte,
  KACHEL_ZUSTAENDE,
  kachelZustand,
  LAENGSTE_TEXTE,
  laengsteTexte,
  langeEinheit,
  LANGE_EINHEIT_UEBERALL,
  MIT_STAB,
  RECHNERSEITEN,
  stabMitLaengsterZeile,
  WIE_GELADEN,
} from './rechner-zustaende';
import {
  ALTERSTABELLE,
  BREITE_SCHRIFT,
  DOPPELT_GEMELDET,
  HOEHE,
  KARTEN,
  messfaelle,
  RECHNER,
  SCHRIFTEN,
  seitenschrift,
  STAPEL,
  TABELLEN,
  VERDOPPELUNGEN,
  VERGROESSERUNGEN,
  VERKLEINERUNGEN,
  type Messfall,
  type Vergroesserung,
} from './schriftgroesse';
import { ALLE_SEITEN, TABELLEN_SEITEN } from './seitenliste';
import { allesAufklappen } from './tabellen';

type Bewegung = 'reduce' | 'no-preference';

/** The two sides of the comparison: what the projects set, the colour scheme and the height of the viewport. */
const SEITEN = [
  { schema: 'light', hoehe: 800 },
  { schema: 'dark', hoehe: 900 },
] as const;

/** Points of every animation (share of its delay plus one iteration) at which the sparks are compared. */
const ZEITPUNKTE = [0, 0.2, 0.4, 0.6, 0.8];

/**
 * Boxes of the two sides count as equal when each of their numbers differs by less than this, in px; everything else
 * is compared exactly. Chromium places SVG elements in single precision: far down a long page the same layout gave
 * boxes up to 0.001 px apart, one or two steps of single precision (the graphic of StabUebrig.astro on /rechner/ with
 * 200 % type, 5,500 to 7,400 px down; with six decimals 9 of 10 runs differed, 25 December 2026). Two steps stay below
 * this up to 65,536 px down. Written with two decimals, such a pair now and then fell on both sides of a rounding edge
 * (1 to 4 of 30 runs red). A difference of 0.01 px or more always shows in two decimals, so the comparison finds every
 * such difference as before, and the smaller ones, found before only where they crossed a rounding edge, no longer.
 */
const TOLERANZ_PX = 0.01;

/**
 * The layout of everything in the given roots (every element matching wurzel): per element its box and every computed
 * style with colours replaced by a placeholder, and per element of the spark graphic its box, transform and opacity at each of ZEITPUNKTE (every
 * animation of the page paused there). Kept in the page (window.__lage, the boxes in the lines with two decimals, and
 * unrounded in window.__kaesten by the index of the line); returns the number of lines and a hash.
 */
function vermessen(page: Page, wurzel: string): Promise<{ laenge: number; hash: string }> {
  return page.evaluate(
    async ({ wurzel, zeitpunkte }) => {
      // The layout after the last change of viewport or style, painted.
      await document.fonts.ready;
      document.body.getBoundingClientRect();
      await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
      const FARBE = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\((?:[^()]|\([^()]*\))*\)|#[\da-f]{3,8}\b/gi;
      // The light and the dark file of the logo, which the colour scheme picks as a background (the card on „Über mich“,
      // since 23 December 2026) like a colour: both have the same viewBox (tests/unit/bilddateien.test.ts).
      const LOGO = /\/logo-(?:hell|dunkel)\.[^/"')\s]*\.svg/g;
      const wurzeln = [...document.querySelectorAll(wurzel)];
      if (wurzeln.length === 0) throw new Error(`nothing matches ${wurzel}`);
      // Every image that can move or resize what is compared (inside it or before it in the document) loaded with the
      // source chosen for this viewport, lazy ones too (made eager). A lazy image near the distance from which Chromium
      // loads it (which depends on the connection it estimates) was loaded on one side and not on the other under load:
      // the photo of /en/ at 320 px, 2094 px down, is 0.19 px taller once loaded (the proportions of its file, not quite
      // those of its width and height), and the page heights were 0.21 px apart. Waited for by the load (or error) of each
      // image that is not complete, until none is left. The same after a wider viewport: Chromium picks a larger source
      // from srcset and shows the smaller one until it has loaded, and the files differ in proportion by rounding. On
      // /vergleichstest/ from 390 to 640 px (browser font size 24 px) the photo of the products is 260.92 px high with the
      // 480w file and 260.67 px with the 800w one, and the page heights were 0.25 px apart; in the CI the same on /, /en/
      // and an article at 640 and 767 px (0.25 to 0.5 px). Chromium picks the larger source by the first frame after the
      // resize (30 of 30 times with a delayed network), so this comes after the two frames above: checked before them,
      // such an image is still complete.
      const bilder = () =>
        [...document.images].filter((img) =>
          wurzeln.some((w) => w.contains(img) || img.compareDocumentPosition(w) & Node.DOCUMENT_POSITION_FOLLOWING),
        );
      for (const img of bilder()) img.loading = 'eager';
      for (let offen = bilder().filter((img) => !img.complete); offen.length > 0;) {
        await Promise.all(
          offen.map(
            (img) =>
              new Promise((fertig) => {
                img.addEventListener('load', fertig, { once: true });
                img.addEventListener('error', fertig, { once: true });
              }),
          ),
        );
        await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
        offen = bilder().filter((img) => !img.complete);
      }
      // A run of the card „Dein Feuerstahl-Set“ in progress (its script sets attributes in every frame, for 4.5 s from
      // its start) is ended, not waited out: the set (drawing and links, .fs-funken) scrolled at once to 1 px above the
      // viewport, the lower edge of the card (its padding and border) still in view. Its script stops the run then and
      // draws its still state; as the card has not left the screen, the run is not due again when the page scrolls back
      // to where it stood (FunkenSet.astro since 29 December 2026). Still means: two frames without a change in the card.
      const karte = document.querySelector('.dein-set');
      const ruhig = async () => {
        let geaendert = false;
        const aenderungen = new MutationObserver(() => (geaendert = true));
        aenderungen.observe(karte!, { attributes: true, childList: true, subtree: true });
        await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
        const still = !geaendert && aenderungen.takeRecords().length === 0;
        aenderungen.disconnect();
        return still;
      };
      if (karte && !(await ruhig())) {
        const set = karte.querySelector('.fs-funken')!;
        const [x, y] = [scrollX, scrollY];
        scrollTo({ left: x, top: y + set.getBoundingClientRect().bottom + 1, behavior: 'instant' });
        const lage = `set bottom ${set.getBoundingClientRect().bottom} px, card bottom ${karte.getBoundingClientRect().bottom} px`;
        if (set.getBoundingClientRect().bottom >= 0 || karte.getBoundingClientRect().bottom <= 0)
          throw new Error(
            `a run of the card in progress: set not just above the viewport with the card in view (${lage})`,
          );
        for (let n = 0; !(await ruhig()); n++)
          if (n === 10) throw new Error(`the card does not come to rest with its set out of view (${lage})`);
        scrollTo({ left: x, top: y, behavior: 'instant' });
        if (!(await ruhig()))
          throw new Error(
            'the run of the card started again when the page scrolled back with the card in view all the while',
          );
      }
      // What the script of the card draws inside its graphics is set aside (see the top of this file); the svg
      // elements themselves stay.
      const elemente = wurzeln
        .flatMap((root) => [root, ...root.querySelectorAll('*')])
        .filter((el) => !el.matches('.dein-set svg *'));
      const namen = elemente.map((el, i) => `${i} ${el.localName}.${el.getAttribute('class') ?? ''}`);
      // Boxes in the document, not in the viewport: an action such as a key press scrolls its element into view,
      // smoothly (scroll-behavior), and the browser keeps the focused element in view when the viewport is resized,
      // so the two sides need not stand at the same scroll position. (At the top of the page, as loaded, the same.) An
      // element without a box (display: none and the like) has none.
      const zeilen: string[] = [`viewport ${innerWidth} wide, ${document.documentElement.scrollWidth} scroll width`];
      const kaesten: Record<number, number[]> = {};
      // Adds the line of an element with its box (kasten), keeping the numbers of the box unrounded for TOLERANZ_PX.
      const mitKasten = (el: Element, zeile: (kasten: string) => string) => {
        let kasten = 'no box';
        if (el.getClientRects().length > 0) {
          const r = el.getBoundingClientRect();
          const werte = [r.left + scrollX, r.top + scrollY, r.width, r.height];
          kaesten[zeilen.length] = werte;
          kasten = werte.map((n) => n.toFixed(2)).join(' ');
        }
        zeilen.push(zeile(kasten));
      };
      const animationen = document.getAnimations();
      const setzen = (anteil: number) => {
        for (const a of animationen) {
          const t = a.effect?.getComputedTiming();
          a.currentTime = anteil * (Number(t?.delay ?? 0) + Number(t?.duration ?? 0));
        }
      };
      for (const a of animationen) a.pause();
      setzen(0);
      zeilen.push(
        ...animationen.map((a) => {
          const ziel = (a.effect as KeyframeEffect | null)?.target;
          const name = a instanceof CSSAnimation ? a.animationName : a.constructor.name;
          return `animation ${name} on ${ziel?.localName}.${ziel?.getAttribute('class') ?? ''} ${JSON.stringify(a.effect?.getTiming())}`;
        }),
      );
      elemente.forEach((el, i) => {
        mitKasten(el, (kasten) => `${namen[i]} box ${kasten}`);
        const s = getComputedStyle(el);
        // Sorted: Chromium lists the custom properties in an order that changes from page to page, and equal layouts
        // have to give equal hashes.
        for (const p of Array.from(s).sort())
          zeilen.push(
            `${namen[i]} ${p}: ${s.getPropertyValue(p).replace(FARBE, '<colour>').replace(LOGO, '/logo-<scheme>.svg')}`,
          );
      });
      const funken = elemente.filter((el) => el.closest('.hero-funken'));
      for (const anteil of zeitpunkte) {
        setzen(anteil);
        for (const el of funken) {
          const s = getComputedStyle(el);
          const i = elemente.indexOf(el);
          mitKasten(
            el,
            (kasten) => `${namen[i]} at ${anteil}: box ${kasten}, transform ${s.transform}, opacity ${s.opacity}`,
          );
        }
      }
      setzen(0);
      (window as unknown as { __lage: string[] }).__lage = zeilen;
      (window as unknown as { __kaesten: Record<number, number[]> }).__kaesten = kaesten;
      // Equal layouts give equal hashes; only on a mismatch the lines themselves are fetched. SHA-256 where the page is
      // a secure context (localhost), else FNV-1a.
      const text = zeilen.join('\n');
      if (crypto.subtle) {
        const summe = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
        return {
          laenge: zeilen.length,
          hash: [...new Uint8Array(summe)].map((b) => b.toString(16).padStart(2, '0')).join(''),
        };
      }
      let h = 0x811c9dc5;
      for (let k = 0; k < text.length; k++) h = Math.imul(h ^ text.charCodeAt(k), 0x01000193) >>> 0;
      return { laenge: zeilen.length, hash: h.toString(16) };
    },
    { wurzel, zeitpunkte: ZEITPUNKTE },
  );
}

/** The lines kept by vermessen. */
const gemerkt = (page: Page) => page.evaluate(() => (window as unknown as { __lage: string[] }).__lage);

/** The numbers of a box in a line of vermessen, two decimals each. */
const KASTEN = /\bbox (?:-?\d+\.\d\d ){3}-?\d+\.\d\d\b/;

/**
 * The lines only one side has, by side, after setting aside each pair of lines that differ in nothing but the numbers
 * of a box, by less than TOLERANZ_PX each (unrounded, as kept by vermessen): the same element at the same moment, the
 * same everything else.
 */
async function abweichungen(seiten: Page[], hell: string[], dunkel: string[]): Promise<[string[], string[]]> {
  const [inHell, inDunkel] = [new Set(hell), new Set(dunkel)];
  const nur = [
    hell.flatMap((z, i) => (inDunkel.has(z) ? [] : [i])),
    dunkel.flatMap((z, i) => (inHell.has(z) ? [] : [i])),
  ];
  const kaesten = await Promise.all(
    seiten.map((page, s) =>
      page.evaluate(
        (indizes) => indizes.map((i) => (window as unknown as { __kaesten: Record<number, number[]> }).__kaesten[i]),
        nur[s],
      ),
    ),
  );
  const ohneZahlen = (z: string) => z.replace(KASTEN, 'box <box>');
  // The lines of the dark side with a box, by the line without its numbers (unique: it starts with the element).
  const imDunkel = new Map(
    nur[1].flatMap((i, k) => (KASTEN.test(dunkel[i]) && kaesten[1][k] ? [[ohneZahlen(dunkel[i]), k] as const] : [])),
  );
  const gleich = [new Set<number>(), new Set<number>()];
  nur[0].forEach((i, k) => {
    if (!KASTEN.test(hell[i]) || !kaesten[0][k]) return;
    const d = imDunkel.get(ohneZahlen(hell[i]));
    if (d === undefined) return;
    const [a, b] = [kaesten[0][k], kaesten[1][d]];
    if (a.length === b.length && a.every((n, j) => Math.abs(n - b[j]) < TOLERANZ_PX)) {
      gleich[0].add(k);
      gleich[1].add(d);
    }
  });
  return [
    nur[0].filter((_, k) => !gleich[0].has(k)).map((i) => hell[i]),
    nur[1].filter((_, k) => !gleich[1].has(k)).map((i) => dunkel[i]),
  ];
}

/** Waits until a change of viewport or style is laid out and painted. */
async function ausgelegt(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.body.getBoundingClientRect();
    await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
  });
}

type Fall = {
  pfad: string;
  bewegung: Bewegung;
  breiten: number[];
  groesser?: Vergroesserung;
  farben?: 'active';
  /** Height of the viewport on both sides, for tests that set it themselves; else that of each side (SEITEN). */
  hoehe?: number;
  /** Status of the page, 200 unless given. */
  status?: number;
  /** Run on both sides after loading (and the larger type), before any comparison, such as forcing a font. */
  nachLaden?: (page: Page) => Promise<unknown>;
  /**
   * States of the page, made one after the other on both sides after the comparison as loaded; in each the elements of
   * zustandWurzel are compared at every width of zustandBreiten (all of breiten unless given). zurueck, if given,
   * undoes the state before the next one, with what herstellen returned.
   */
  zustaende?: Zustand[];
  zustandWurzel?: string;
  zustandBreiten?: readonly number[];
};

type Zustand = {
  name: string;
  herstellen: (page: Page) => Promise<unknown>;
  zurueck?: (page: Page, ergebnis: unknown) => Promise<void>;
  /** The elements compared in this state, if not those of the case (zustandWurzel). */
  wurzel?: string;
  /** The widths this state is compared at, if not those of the case (zustandBreiten, else breiten). */
  breiten?: readonly number[];
};

/**
 * Opens the page once per side of the comparison and compares the layout of the root at every width, the viewport
 * resized in both alike; then the same in every state of the case. Reports the first differences per width.
 */
async function vergleichen(browser: Browser, baseURL: string | undefined, fall: Fall, wurzel: string) {
  const kontexte: BrowserContext[] = [];
  try {
    const seiten: Page[] = [];
    const hoehen = SEITEN.map((s) => fall.hoehe ?? s.hoehe);
    for (const [i, { schema }] of SEITEN.entries()) {
      const hoehe = hoehen[i];
      const kontext = await browser.newContext({
        baseURL,
        viewport: { width: fall.breiten[0], height: hoehe },
        colorScheme: schema,
        reducedMotion: fall.bewegung,
        forcedColors: fall.farben ?? 'none',
      });
      kontexte.push(kontext);
      const page = await kontext.newPage();
      await fall.groesser?.einstellen(page);
      const antwort = await page.goto(fall.pfad);
      expect(antwort?.status(), `/${fall.pfad}`).toBe(fall.status ?? 200);
      await fall.groesser?.nachLaden?.(page);
      await fall.nachLaden?.(page);
      await ausgelegt(page);
      // Control: the side is set up as intended.
      expect(
        await page.evaluate(() => ({
          dunkel: matchMedia('(prefers-color-scheme: dark)').matches,
          still: matchMedia('(prefers-reduced-motion: reduce)').matches,
          farben: matchMedia('(forced-colors: active)').matches,
          hoehe: innerHeight,
          wurzel: parseFloat(getComputedStyle(document.documentElement).fontSize),
        })),
        `${schema}, ${hoehe} px high`,
      ).toEqual({
        dunkel: schema === 'dark',
        still: fall.bewegung === 'reduce',
        farben: fall.farben === 'active',
        hoehe,
        wurzel: fall.groesser?.wurzel ?? 16,
      });
      seiten.push(page);
    }
    const breitenVergleichen = async (wann: string, wo: string, breiten: readonly number[]) => {
      for (const breite of breiten) {
        await test.step(`${wann}${breite} px width`, async () => {
          // Both sides at once: they are separate pages.
          const messung = await Promise.all(
            seiten.map(async (page, i) => {
              await page.setViewportSize({ width: breite, height: hoehen[i] });
              return vermessen(page, wo);
            }),
          );
          expect(messung[0].laenge, `${wann}${breite} px: something measured`).toBeGreaterThan(100);
          if (messung[0].hash === messung[1].hash) return;
          const [hell, dunkel] = await Promise.all(seiten.map(gemerkt));
          const [nurHell, nurDunkel] = await abweichungen(seiten, hell, dunkel);
          expect
            .soft(
              { hell: nurHell.slice(0, 10), dunkel: nurDunkel.slice(0, 10) },
              `${wann}${breite} px width: light at ${hoehen[0]} px height and dark at ${hoehen[1]} px height ` +
                `differ in ${nurHell.length} of ${hell.length} lines`,
            )
            .toEqual({ hell: [], dunkel: [] });
        });
      }
    };
    await breitenVergleichen('', wurzel, fall.breiten);
    for (const zustand of fall.zustaende ?? []) {
      // Both sides at once, as above.
      const ergebnisse = await Promise.all(seiten.map((page) => zustand.herstellen(page)));
      await breitenVergleichen(
        `${zustand.name}, `,
        zustand.wurzel ?? fall.zustandWurzel ?? wurzel,
        zustand.breiten ?? fall.zustandBreiten ?? fall.breiten,
      );
      const zurueck = zustand.zurueck;
      if (zurueck) await Promise.all(seiten.map((page, i) => zurueck(page, ergebnisse[i])));
    }
  } finally {
    for (const k of kontexte) await k.close();
  }
}

const FASSUNGEN = [
  { name: 'German', sprache: 'de', pfad: STARTSEITEN.de },
  { name: 'English', sprache: 'en', pfad: STARTSEITEN.en },
] as const;

/** A way the hero tests force a font: where, and the style they add after loading. */
type Erzwungen = { wo: string; stil: (schrift: string) => string };

const AUF_UEBERSCHRIFT: Erzwungen = { wo: 'on the heading', stil: aufUeberschrift };
const AUF_HERO_TEXT: Erzwungen = { wo: 'on all text of the hero', stil: aufHeroText };

/**
 * Every font the hero tests force, with the widths and motion preferences they force it at, the same on both start
 * pages: on the heading at MOBIL_KURZ, moving (each of RUECKFALL in hero-funken.spec.ts and
 * ersatzschriften-funken.spec.ts, each of WORTLAUT_SCHRIFTEN in hero-wortlaut.spec.ts, which imports MOBIL_KURZ as
 * MOBIL; the widths of its words in each font of RUECKFALL, measured there on hidden probes in the heading at 360 px,
 * depend on nothing but the font and the styles of the heading, compared here at that width), and on all text of the
 * hero at DESKTOP_SCHRIFT, moving and still (each of RUECKFALL in ersatzschriften-funken.spec.ts).
 */
const ERZWUNGENE_SCHRIFTEN = [...new Set([...RUECKFALL, ...WORTLAUT_SCHRIFTEN])].map((schrift) => ({
  schrift,
  teile: (bewegung: Bewegung) =>
    [
      { art: AUF_UEBERSCHRIFT, breiten: bewegung === 'no-preference' ? MOBIL_KURZ : [] },
      { art: AUF_HERO_TEXT, breiten: RUECKFALL.includes(schrift) ? DESKTOP_SCHRIFT : [] },
    ].filter((t) => t.breiten.length > 0),
}));

/** Forces the font in the way given and waits for the layout. */
async function erzwingen(page: Page, art: Erzwungen, schrift: string): Promise<void> {
  await page.addStyleTag({ content: art.stil(schrift) });
  await ausgelegt(page);
}

/**
 * The fonts a hidden probe with all text of the hero is drawn with when set in the font alone (DevTools protocol); the
 * font is installed if they are all faces of it, such as "DejaVu Sans (DejaVuSans-Bold)". The hero tests skip where
 * the text they force the font on is drawn in another one. The probe is set with an inline !important style, so no
 * style of the page reaches it: a style that kept one side from the font would show in the comparison, not hide
 * behind a skip. The fonts are read once the probe is laid out and painted: read right after it was added, the first
 * probe of a font in a page reported no font at all, so the font counted as not installed (DejaVu Sans with a browser
 * font size of 14 and 15 px at 672 and 720 px, every time; with 12 px at 576 px not).
 */
async function installiert(page: Page, schrift: string): Promise<{ ja: boolean; namen: string[] }> {
  await page.evaluate(async (schrift) => {
    const probe = document.createElement('span');
    probe.id = 'schriftprobe';
    const hero = document.querySelector('.hero-inhalt');
    if (!hero) throw new Error('no .hero-inhalt on the page');
    probe.textContent = hero.textContent;
    probe.style.cssText = 'position: absolute; top: 0; left: 0; visibility: hidden';
    probe.style.setProperty('font-family', `'${schrift}'`, 'important');
    document.body.append(probe);
    await document.fonts.ready;
    document.body.getBoundingClientRect();
    await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
  }, schrift);
  try {
    const namen = await schriftenDesTexts(page, ['#schriftprobe']);
    return { ja: namen.length > 0 && namen.every((n) => n.startsWith(`${schrift} (`)), namen };
  } finally {
    await page.locator('#schriftprobe').evaluate((el) => el.remove());
  }
}

// Each start page in the project its own checks run in (projekte.ts); the comparison itself sets both sides.
for (const f of FASSUNGEN) {
  test.describe(
    `${f.name} start page hero: the colour scheme and the height of the viewport change nothing but colours`,
    EIN_PROJEKT[f.sprache],
    () => {
      for (const bewegung of ['no-preference', 'reduce'] as const) {
        // Then laid out without anchor positioning (ohneAnker, checked as there), at the widths hero-ohne-anker.spec.ts
        // checks it at (OHNE_ANKER). Both load the page with the motion preference and then edit its style sheets;
        // the edits do not depend on the width, so making them here at the last width of ALLE_BREITEN and resizing
        // gives the same page as making them at each width.
        test(`at every width of the hero tests (${bewegung})`, async ({ browser, baseURL }) => {
          const breiten = ohneAnkerBreiten(f.sprache, bewegung);
          await vergleichen(
            browser,
            baseURL,
            {
              pfad: f.pfad,
              bewegung,
              breiten: ALLE_BREITEN,
              zustaende: breiten.length ? [{ name: 'without anchor positioning', herstellen: ohneAnker, breiten }] : [],
            },
            '.hero',
          );
        });

        for (const v of [...VERGROESSERUNGEN, ...VERDOPPELUNGEN]) {
          test(`with ${v.name} (${bewegung})`, async ({ browser, baseURL }) => {
            await vergleichen(
              browser,
              baseURL,
              { pfad: f.pfad, bewegung, breiten: GROSS_BREITEN[v.name], groesser: v },
              '.hero',
            );
          });
        }

        // Smaller type on wide screens, with the widest fallback font forced on all text of the hero, where
        // hero-klein-de.spec.ts checks it (KLEIN_BREITEN: both start pages, moving). Not skipped where the font is not
        // installed: that spec still compares the sparks there, in the font both sides fall back to.
        if (bewegung === 'no-preference') {
          for (const v of VERKLEINERUNGEN.filter((v) => KLEIN_BREITEN[f.sprache][v.name])) {
            test(`with ${v.name} and ${BREITE_SCHRIFT} forced ${AUF_HERO_TEXT.wo} (${bewegung})`, async ({
              browser,
              baseURL,
            }) => {
              await vergleichen(
                browser,
                baseURL,
                {
                  pfad: f.pfad,
                  bewegung,
                  breiten: KLEIN_BREITEN[f.sprache][v.name],
                  groesser: v,
                  nachLaden: (page) => erzwingen(page, AUF_HERO_TEXT, BREITE_SCHRIFT),
                },
                '.hero',
              );
            });
          }
        }

        test(`with forced colours (${bewegung})`, async ({ browser, baseURL }) => {
          const breiten = [...new Set([...DESKTOP, ...FARBEN_STILL])].sort((a, b) => a - b);
          await vergleichen(browser, baseURL, { pfad: f.pfad, bewegung, breiten, farben: 'active' }, '.hero');
        });

        // Each font where the hero tests force it, in their order: first on the heading, then on all text of the hero
        // (forcing the same font on the heading again changes nothing). Skipped where the font is not installed, as the
        // hero tests are (installiert): there both sides draw the font of the page, which the comparisons above cover.
        for (const { schrift, teile } of ERZWUNGENE_SCHRIFTEN) {
          const [zuerst, ...danach] = teile(bewegung);
          if (!zuerst) continue;
          const wo = [zuerst, ...danach].map((t) => t.art.wo).join(', then ');
          test(`with ${schrift} forced ${wo} (${bewegung})`, async ({ browser, baseURL }) => {
            await vergleichen(
              browser,
              baseURL,
              {
                pfad: f.pfad,
                bewegung,
                breiten: [...zuerst.breiten],
                nachLaden: async (page) => {
                  const { ja, namen } = await installiert(page, schrift);
                  test.skip(!ja, `${schrift} is not installed (drawn with ${namen.join(', ') || 'nothing'})`);
                  await erzwingen(page, zuerst.art, schrift);
                },
                zustaende: danach.map((t) => ({
                  name: `${schrift} ${t.art.wo}`,
                  herstellen: (page) => erzwingen(page, t.art, schrift),
                  breiten: t.breiten,
                })),
              },
              '.hero',
            );
          });
        }
      }
    },
  );
}

/**
 * The states the specs for larger type check a page in after loading, in their order, and the widths they check them
 * at. Both specs open the collapsible blocks (details, closed as delivered: formula and parameters of the calculators,
 * the age table on "Nach dem Feuerkurs" and its English page) right after loading and keep them open (allesAufklappen
 * in tabellen.ts); on the calculators pages that is a state of its own (WIE_GELADEN), compared in the calculators, and
 * on the pages with the age table (MARKIERUNG) the only one, compared in the age calculator. On every page with stacked tables
 * (TABELLEN_SEITEN) with VERDOPPELUNGEN, the page as loaded, its blocks open, with BREITE_SCHRIFT as the page font
 * (tabellen-schriftgroesse.spec.ts, on page loads of its own), in which the stacked tables (STAPEL) are compared at
 * TABELLEN.breiten, then the page font as it was; the same for the cards of the sets on the comparison pages (KARTEN,
 * the list of cards compared at KARTEN.breiten) and for the main content of the pages of DOPPELT_GEMELDET
 * (schriftgroesse-alle-seiten.spec.ts, compared at DOPPELT_GEMELDET.breiten). The states rechner-schriftgroesse.spec.ts checks the calculators in:
 * with SCHRIFTEN on the German calculators page the long unit (then the units as they were), the states of the result
 * tiles (KACHEL_ZUSTAENDE: the sliders at the ends for the longest and for the shortest results, then each with a value
 * typed for the longest texts), the measured rod with the longest line and the longest texts, at RECHNER.breiten; with
 * VERDOPPELUNGEN on both calculators pages, after the forced font, the widest values, the measured rod with the longest
 * line, the longest texts and the long unit, at RECHNER.doppelt. None on other pages; in the checks of the mark alone (MARKIERUNG, the pages with the age table)
 * only the blocks opened.
 */
function zustaendeDerSeite(fall: Messfall): Pick<Fall, 'zustaende' | 'zustandBreiten'> {
  const seite = RECHNERSEITEN.find((s) => s.pfad === fall.pfad);
  // A page with the age table, where the checks of the mark alone (MARKIERUNG) look at it with the blocks opened.
  const alterstabelle = (Object.values(ALTERSTABELLE.seiten) as string[]).includes(fall.pfad);
  // At every width of the case: the checks of the mark alone (MARKIERUNG) look at it on a wide screen as well.
  const aufgeklappt: Zustand = { name: WIE_GELADEN, herstellen: allesAufklappen, breiten: fall.breiten };
  if (VERDOPPELUNGEN.includes(fall.schrift)) {
    const zustaende: Zustand[] = seite || alterstabelle ? [aufgeklappt] : [];
    // The stacked tables (STAPEL) and the cards of the sets on the comparison pages (KARTEN), each where the page has
    // them, opened and with the forced font, as tabellen-schriftgroesse.spec.ts checks them.
    const mitSchrift: [boolean, string, string, readonly number[]][] = [
      [TABELLEN_SEITEN.includes(fall.pfad), STAPEL, 'the stacked tables', TABELLEN.breiten],
      [(KARTEN.seiten as readonly string[]).includes(fall.pfad), KARTEN.liste, 'the cards of the sets', KARTEN.breiten],
      // the pages of DOPPELT_GEMELDET, as schriftgroesse-alle-seiten.spec.ts checks them: the main content
      [
        (DOPPELT_GEMELDET.seiten as readonly string[]).includes(fall.pfad),
        'main',
        'the main content',
        DOPPELT_GEMELDET.breiten,
      ],
    ];
    for (const [dabei, wurzel, was, breiten] of mitSchrift) {
      if (!dabei) continue;
      zustaende.push({
        name: `${was} with ${BREITE_SCHRIFT} as the page font`,
        herstellen: async (page) => {
          await allesAufklappen(page);
          return seitenschrift(page, BREITE_SCHRIFT);
        },
        zurueck: async (_page, stil) => {
          await (stil as ElementHandle<HTMLStyleElement>).evaluate((el) => el.remove());
        },
        wurzel,
        breiten: [...breiten],
      });
    }
    if (seite) {
      zustaende.push(
        {
          name: 'with the widest value of its slider in every number field',
          herstellen: async (page) => breitesteWerte(page, await feldPlatz(page, feldWerte(seite.sprache))),
        },
        { name: MIT_STAB, herstellen: stabMitLaengsterZeile },
        { name: LAENGSTE_TEXTE, herstellen: (page) => laengsteTexte(page, seite) },
        { name: LANGE_EINHEIT_UEBERALL, herstellen: langeEinheit },
      );
    }
    return zustaende.length > 0 ? { zustaende, zustandBreiten: RECHNER.doppelt } : {};
  }
  if (!seite) return alterstabelle ? { zustaende: [aufgeklappt] } : {};
  if (seite !== DEUTSCH || !SCHRIFTEN.includes(fall.schrift)) return { zustaende: [aufgeklappt] };
  return {
    zustaende: [
      aufgeklappt,
      {
        name: LANGE_EINHEIT_UEBERALL,
        herstellen: langeEinheit,
        zurueck: (page, vorher) => einheitenZurueck(page, vorher as string[]),
      },
      ...KACHEL_ZUSTAENDE.slice(1).map((z): Zustand => ({
        name: `result tiles ${z.name}`,
        herstellen: (page) => kachelZustand(page, z),
      })),
      { name: MIT_STAB, herstellen: stabMitLaengsterZeile },
      { name: LAENGSTE_TEXTE, herstellen: (page) => laengsteTexte(page, seite) },
    ],
    zustandBreiten: RECHNER.breiten,
  };
}

// The specs for larger type on narrow screens: every page they load, with each type size at all its widths; on the
// calculators pages also the calculators (both boxes, [data-rechner]) in every state the calculator checks use, at the
// widths they use it, and on every page with stacked tables those tables with a forced font (zustaendeDerSeite). Where
// that font is not installed, both sides fall back to the same font, so the comparison still holds and is not skipped.
for (const fall of messfaelle(
  ALLE_SEITEN.map((s) => s.pfad),
  TABELLEN_SEITEN,
)) {
  const seite = ALLE_SEITEN.find((s) => s.pfad === fall.pfad);
  if (!seite) throw new Error(`/${fall.pfad}: a page of the specs for larger type that seitenliste.ts does not list`);
  test.describe(`/${fall.pfad}: the colour scheme changes nothing but colours`, SCHMAL_GROSS, () => {
    test(`with ${fall.schrift.name} at ${fall.breiten.join(', ')} px width, ${HOEHE} px high`, async ({
      browser,
      baseURL,
    }) => {
      await vergleichen(
        browser,
        baseURL,
        {
          pfad: fall.pfad,
          bewegung: 'no-preference',
          breiten: fall.breiten,
          groesser: fall.schrift,
          hoehe: HOEHE,
          status: seite.status,
          ...zustaendeDerSeite(fall),
          zustandWurzel: '[data-rechner]',
        },
        'body',
      );
    });
  });
}
