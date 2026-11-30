// The start page heading with larger type on narrow screens: no word of the heading is cut off. The heading does not
// overflow its own box, and every word lies inside the heading, the hero (which clips what sticks out) and the
// viewport. Two ways to get larger type: the browser setting for the font size (24 px instead of 16 px; this also
// changes what rem means in media queries) and a root font size of 150 % set on the page.
import { expect, test, type Page } from '@playwright/test';

const BREITEN = [320, 360, 390];

type Vergroesserung = {
  name: string;
  einstellen: (page: Page) => Promise<void>;
  nachLaden?: (page: Page) => Promise<void>;
};

const VERGROESSERUNGEN: Vergroesserung[] = [
  {
    name: 'browser font size 24 px',
    einstellen: async (page) => {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Page.enable');
      await cdp.send('Page.setFontSizes', { fontSizes: { standard: 24 } });
    },
  },
  {
    name: 'root font size 150 %',
    einstellen: async () => {},
    nachLaden: async (page) => {
      await page.addStyleTag({ content: 'html { font-size: 150% }' });
    },
  },
];

/** Words of the heading (glyph boxes) that reach outside the heading, the hero or the viewport. */
function abgeschnitten(page: Page) {
  return page.locator('.hero h1').evaluate((h1) => {
    const hero = h1.closest('.hero')?.getBoundingClientRect();
    if (!hero) throw new Error('no hero');
    const r = h1.getBoundingClientRect();
    const links = Math.max(r.left, hero.left, 0);
    const rechts = Math.min(r.right, hero.right, document.documentElement.clientWidth);
    const woerter: string[] = [];
    const raus: string[] = [];
    const gang = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    for (let knoten = gang.nextNode() as Text | null; knoten; knoten = gang.nextNode() as Text | null) {
      for (const wort of knoten.data.matchAll(/\S+/g)) {
        woerter.push(wort[0]);
        const bereich = document.createRange();
        bereich.setStart(knoten, wort.index);
        bereich.setEnd(knoten, wort.index + wort[0].length);
        for (const k of bereich.getClientRects()) {
          if (k.width === 0) continue;
          if (k.left < links - 0.5 || k.right > rechts + 0.5) {
            raus.push(
              `"${wort[0]}" ${k.left.toFixed(1)} to ${k.right.toFixed(1)} px, room ${links.toFixed(1)} to ${rechts.toFixed(1)} px`,
            );
          }
        }
      }
    }
    return {
      woerter,
      raus,
      scrollWidth: h1.scrollWidth,
      clientWidth: h1.clientWidth,
      wurzel: parseFloat(getComputedStyle(document.documentElement).fontSize),
      ueberschrift: parseFloat(getComputedStyle(h1).fontSize),
    };
  });
}

for (const v of VERGROESSERUNGEN) {
  test.describe(`Start page heading with ${v.name}`, () => {
    for (const breite of BREITEN) {
      test(`no word of the heading is cut off at ${breite} px width`, async ({ page }) => {
        await page.setViewportSize({ width: breite, height: 800 });
        await v.einstellen(page);
        await page.goto('');
        await v.nachLaden?.(page);
        await page.evaluate(async () => {
          await document.fonts.ready;
        });
        const lage = await abgeschnitten(page);

        // Control: the type really is larger, and the heading has its words.
        expect(lage.wurzel, 'root font size').toBe(24);
        expect(lage.ueberschrift, 'heading font size').toBeGreaterThanOrEqual(2.4 * 24);
        expect(lage.woerter.length, 'words of the heading').toBeGreaterThan(0);

        expect.soft(lage.raus, `words outside the heading, the hero or the viewport`).toEqual([]);
        expect(lage.scrollWidth, 'scrollWidth of the heading').toBeLessThanOrEqual(lage.clientWidth);
      });
    }
  });
}
