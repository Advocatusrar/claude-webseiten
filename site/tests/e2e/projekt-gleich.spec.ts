// Guard for the tests that run in one project only (projekte.ts). The two projects differ only in the colour scheme
// (light, dark) and the viewport (360 × 800, 1280 × 900); a test that sets the width itself sees the other project
// only through the colour scheme and the height of the viewport. So this checks, for both start pages at every width,
// type size and motion preference those tests use (and with forced colours where they use them): the hero laid out
// light in a viewport 800 px high is the same as dark in one 900 px high. Same boxes, same computed styles (colours
// set aside: they are what the colour scheme is for), and the same sparks at the same points of their flight. If the
// colour scheme or the height ever changes the layout, this fails, and the tests in one project would have to run in
// both again.
//
// The specs for larger type on narrow screens (navigation, calculators, every page; their cases in schriftgroesse.ts)
// set the height too (HOEHE), so in both projects they see the same viewport and differ only in the colour scheme. For
// every page, type size and width of theirs, the whole page (body) is compared light and dark at that height, with
// the motion preference of the projects (none set: no-preference). In the project those specs run in (SCHMAL_GROSS).
import { expect, test, type Browser, type BrowserContext, type ElementHandle, type Page } from '@playwright/test';
import { ALLE_BREITEN, DESKTOP, FARBEN_STILL, GROSS_BREITEN } from './hero-breiten';
import { STARTSEITEN } from './hilfen';
import { EIN_PROJEKT, SCHMAL_GROSS } from './projekte';
import {
  breitesteWerte,
  DEUTSCH,
  einheitenZurueck,
  feldPlatz,
  feldWerte,
  KUERZESTE_ERGEBNISSE,
  LAENGSTE_ERGEBNISSE,
  LAENGSTE_TEXTE,
  laengsteTexte,
  langeEinheit,
  LANGE_EINHEIT_UEBERALL,
  reglerAnsEnde,
  VERGLEICHSSEITEN,
} from './rechner-zustaende';
import {
  BREITE_SCHRIFT,
  HOEHE,
  messfaelle,
  RECHNER,
  SCHRIFTEN,
  seitenschrift,
  STAPEL,
  VERDOPPELUNGEN,
  VERGROESSERUNGEN,
  type Messfall,
  type Vergroesserung,
} from './schriftgroesse';
import { ALLE_SEITEN } from './seitenliste';

type Bewegung = 'reduce' | 'no-preference';

/** The two sides of the comparison: what the projects set, the colour scheme and the height of the viewport. */
const SEITEN = [
  { schema: 'light', hoehe: 800 },
  { schema: 'dark', hoehe: 900 },
] as const;

/** Points of every animation (share of its delay plus one iteration) at which the sparks are compared. */
const ZEITPUNKTE = [0, 0.2, 0.4, 0.6, 0.8];

/**
 * The layout of everything in the given roots (every element matching wurzel): per element its box and every computed
 * style with colours replaced by a placeholder, and per element of the spark graphic its box, transform and opacity at each of ZEITPUNKTE (every
 * animation of the page paused there). Kept in the page (window.__lage); returns its length and a hash.
 */
function vermessen(page: Page, wurzel: string): Promise<{ laenge: number; hash: string }> {
  return page.evaluate(
    async ({ wurzel, zeitpunkte }) => {
      // The layout after the last change of viewport or style, painted.
      await document.fonts.ready;
      document.body.getBoundingClientRect();
      await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
      const FARBE = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\((?:[^()]|\([^()]*\))*\)|#[\da-f]{3,8}\b/gi;
      const wurzeln = [...document.querySelectorAll(wurzel)];
      if (wurzeln.length === 0) throw new Error(`nothing matches ${wurzel}`);
      const elemente = wurzeln.flatMap((root) => [root, ...root.querySelectorAll('*')]);
      const namen = elemente.map((el, i) => `${i} ${el.localName}.${el.getAttribute('class') ?? ''}`);
      // Boxes in the document, not in the viewport: an action such as a key press scrolls its element into view,
      // smoothly (scroll-behavior), and the browser keeps the focused element in view when the viewport is resized,
      // so the two sides need not stand at the same scroll position. (At the top of the page, as loaded, the same.) An
      // element without a box (display: none and the like) has none.
      const kasten = (el: Element) => {
        if (el.getClientRects().length === 0) return 'no box';
        const r = el.getBoundingClientRect();
        return [r.left + scrollX, r.top + scrollY, r.width, r.height].map((n) => n.toFixed(2)).join(' ');
      };
      const zeilen: string[] = [`viewport ${innerWidth} wide, ${document.documentElement.scrollWidth} scroll width`];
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
        zeilen.push(`${namen[i]} box ${kasten(el)}`);
        const s = getComputedStyle(el);
        // Sorted: Chromium lists the custom properties in an order that changes from page to page, and equal layouts
        // have to give equal hashes.
        for (const p of Array.from(s).sort())
          zeilen.push(`${namen[i]} ${p}: ${s.getPropertyValue(p).replace(FARBE, '<colour>')}`);
      });
      const funken = elemente.filter((el) => el.closest('.hero-funken'));
      for (const anteil of zeitpunkte) {
        setzen(anteil);
        for (const el of funken) {
          const s = getComputedStyle(el);
          const i = elemente.indexOf(el);
          zeilen.push(`${namen[i]} at ${anteil}: box ${kasten(el)}, transform ${s.transform}, opacity ${s.opacity}`);
        }
      }
      setzen(0);
      (window as unknown as { __lage: string[] }).__lage = zeilen;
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
          const [inHell, inDunkel] = [new Set(hell), new Set(dunkel)];
          const nurHell = hell.filter((z) => !inDunkel.has(z));
          const nurDunkel = dunkel.filter((z) => !inHell.has(z));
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
        fall.zustandBreiten ?? fall.breiten,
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

// Each start page in the project its own checks run in (projekte.ts); the comparison itself sets both sides.
for (const f of FASSUNGEN) {
  test.describe(
    `${f.name} start page hero: the colour scheme and the height of the viewport change nothing but colours`,
    EIN_PROJEKT[f.sprache],
    () => {
      for (const bewegung of ['no-preference', 'reduce'] as const) {
        test(`at every width of the hero tests (${bewegung})`, async ({ browser, baseURL }) => {
          await vergleichen(browser, baseURL, { pfad: f.pfad, bewegung, breiten: ALLE_BREITEN }, '.hero');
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

        test(`with forced colours (${bewegung})`, async ({ browser, baseURL }) => {
          const breiten = [...new Set([...DESKTOP, ...FARBEN_STILL])].sort((a, b) => a - b);
          await vergleichen(browser, baseURL, { pfad: f.pfad, bewegung, breiten, farben: 'active' }, '.hero');
        });
      }
    },
  );
}

/**
 * The states rechner-schriftgroesse.spec.ts checks the calculators in, in its order, and the widths it checks them at:
 * with SCHRIFTEN on the German comparison page the long unit (then the units as they were), the sliders at the ends for
 * the longest and for the shortest results, and the longest texts, at RECHNER.breiten; with VERDOPPELUNGEN on both
 * comparison pages the widest values, the longest texts and the long unit, at RECHNER.doppelt, and before them the page
 * as loaded with BREITE_SCHRIFT as the page font (checked there on page loads of their own), in which the stacked tables
 * (STAPEL) are compared, then the page font as it was. None on other pages and in the checks of the mark alone
 * (MARKIERUNG), which look at the page as loaded only.
 */
function rechnerZustaende(fall: Messfall): Pick<Fall, 'zustaende' | 'zustandBreiten'> {
  const seite = VERGLEICHSSEITEN.find((s) => s.pfad === fall.pfad);
  if (!seite) return {};
  if (VERDOPPELUNGEN.includes(fall.schrift)) {
    return {
      zustaende: [
        {
          name: `the stacked tables with ${BREITE_SCHRIFT} as the page font`,
          herstellen: (page) => seitenschrift(page, BREITE_SCHRIFT),
          zurueck: async (_page, stil) => {
            await (stil as ElementHandle<HTMLStyleElement>).evaluate((el) => el.remove());
          },
          wurzel: STAPEL,
        },
        {
          name: 'with the widest value of its slider in every number field',
          herstellen: async (page) => breitesteWerte(page, await feldPlatz(page, feldWerte(seite.sprache))),
        },
        { name: LAENGSTE_TEXTE, herstellen: (page) => laengsteTexte(page, seite) },
        { name: LANGE_EINHEIT_UEBERALL, herstellen: langeEinheit },
      ],
      zustandBreiten: RECHNER.doppelt,
    };
  }
  if (seite !== DEUTSCH || !SCHRIFTEN.includes(fall.schrift)) return {};
  return {
    zustaende: [
      {
        name: LANGE_EINHEIT_UEBERALL,
        herstellen: langeEinheit,
        zurueck: (page, vorher) => einheitenZurueck(page, vorher as string[]),
      },
      { name: 'with the longest results', herstellen: (page) => reglerAnsEnde(page, LAENGSTE_ERGEBNISSE) },
      { name: 'with the shortest results', herstellen: (page) => reglerAnsEnde(page, KUERZESTE_ERGEBNISSE) },
      { name: LAENGSTE_TEXTE, herstellen: (page) => laengsteTexte(page, seite) },
    ],
    zustandBreiten: RECHNER.breiten,
  };
}

// The specs for larger type on narrow screens: every page they load, with each type size at all its widths; on the
// comparison pages also the calculators (both boxes, [data-rechner]) in every state the calculator checks use, at the
// widths they use it, and the stacked tables with a forced font (rechnerZustaende). Where that font is not installed,
// both sides fall back to the same font, so the comparison still holds and is not skipped.
for (const fall of messfaelle(ALLE_SEITEN.map((s) => s.pfad))) {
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
          ...rechnerZustaende(fall),
          zustandWurzel: '[data-rechner]',
        },
        'body',
      );
    });
  });
}
