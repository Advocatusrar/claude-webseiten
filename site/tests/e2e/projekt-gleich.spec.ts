// Guard for the tests that run in one project only (projekte.ts). The two projects differ only in the colour scheme
// (light, dark) and the viewport (360 × 800, 1280 × 900); a test that sets the width itself sees the other project
// only through the colour scheme and the height of the viewport. So this checks, for both start pages at every width,
// type size and motion preference those tests use (and with forced colours where they use them): the hero laid out
// light in a viewport 800 px high is the same as dark in one 900 px high. Same boxes, same computed styles (colours
// set aside: they are what the colour scheme is for), and the same sparks at the same points of their flight. If the
// colour scheme or the height ever changes the layout, this fails, and the tests in one project would have to run in
// both again.
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { ALLE_BREITEN, DESKTOP, FARBEN_STILL, GROSS_BREITEN } from './hero-breiten';
import { STARTSEITEN } from './hilfen';
import { EIN_PROJEKT } from './projekte';
import { VERDOPPELUNGEN, VERGROESSERUNGEN, type Vergroesserung } from './schriftgroesse';

type Bewegung = 'reduce' | 'no-preference';

/** The two sides of the comparison: what the projects set, the colour scheme and the height of the viewport. */
const SEITEN = [
  { schema: 'light', hoehe: 800 },
  { schema: 'dark', hoehe: 900 },
] as const;

/** Points of every animation (share of its delay plus one iteration) at which the sparks are compared. */
const ZEITPUNKTE = [0, 0.2, 0.4, 0.6, 0.8];

/**
 * The layout of everything in the given root: per element its box and every computed style with colours replaced by
 * a placeholder, and per element of the spark graphic its box, transform and opacity at each of ZEITPUNKTE (every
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
      const root = document.querySelector(wurzel);
      if (!root) throw new Error(`nothing matches ${wurzel}`);
      const elemente = [root, ...root.querySelectorAll('*')];
      const namen = elemente.map((el, i) => `${i} ${el.localName}.${el.getAttribute('class') ?? ''}`);
      const kasten = (el: Element) => {
        const r = el.getBoundingClientRect();
        return [r.left, r.top, r.width, r.height].map((n) => n.toFixed(2)).join(' ');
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
        for (const p of Array.from(s))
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
};

/**
 * Opens the page once per side of the comparison and compares the layout of the root at every width, the viewport
 * resized in both alike. Reports the first differences per width.
 */
async function vergleichen(browser: Browser, baseURL: string | undefined, fall: Fall, wurzel: string) {
  const kontexte: BrowserContext[] = [];
  try {
    const seiten: Page[] = [];
    for (const { schema, hoehe } of SEITEN) {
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
      expect(antwort?.status(), `/${fall.pfad}`).toBe(200);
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
    for (const breite of fall.breiten) {
      await test.step(`${breite} px width`, async () => {
        // Both sides at once: they are separate pages.
        const messung = await Promise.all(
          seiten.map(async (page, i) => {
            await page.setViewportSize({ width: breite, height: SEITEN[i].hoehe });
            return vermessen(page, wurzel);
          }),
        );
        expect(messung[0].laenge, `${breite} px: something measured`).toBeGreaterThan(100);
        if (messung[0].hash === messung[1].hash) return;
        const [hell, dunkel] = await Promise.all(seiten.map(gemerkt));
        const [inHell, inDunkel] = [new Set(hell), new Set(dunkel)];
        const nurHell = hell.filter((z) => !inDunkel.has(z));
        const nurDunkel = dunkel.filter((z) => !inHell.has(z));
        expect
          .soft(
            { hell: nurHell.slice(0, 10), dunkel: nurDunkel.slice(0, 10) },
            `${breite} px width: light at 800 px height and dark at 900 px height differ in ` +
              `${nurHell.length} of ${hell.length} lines`,
          )
          .toEqual({ hell: [], dunkel: [] });
      });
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
