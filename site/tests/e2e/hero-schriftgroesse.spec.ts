// The start page headings with larger type on narrow screens: no word of the heading is cut off, on the German start
// page (/) and on the English one (/en/). The heading does not overflow its own box, and every word lies inside the
// heading, the hero (which clips what sticks out) and the viewport, across and up and down. Two ways to get larger
// type: the browser setting for the font size (24 px instead of 16 px; this also changes what rem means in media
// queries) and a root font size of 150 % set on the page, and both again at twice the normal size (a browser font size
// of 32 px, as with 200 % text zoom, and a root font size of 200 %; see schriftgroesse.ts). Checked down to 280 px, a
// small phone below the 320 px from which sparks are shown. 640 px is the upper end of the mobile layout; there the
// heading is wide enough to keep the float beside its upper lines that makes room for the sparks, so the widest word
// (German "vergleichen,"; English "Ferro rods:", which stays on one line) has to fit beside that float. A word may be hyphenated where it cannot
// fit on a line at all; each of its pieces has to lie inside.
import { expect, test, type Page } from '@playwright/test';
import { MOBIL_GROSS as BREITEN } from './hero-breiten';
import { STARTSEITEN } from './hilfen';
import { EIN_PROJEKT } from './projekte';
import { VERDOPPELUNGEN, VERGROESSERUNGEN } from './schriftgroesse';

/** Larger type: 150 % and twice the normal size, each in both ways. */
const GROESSER = [...VERGROESSERUNGEN, ...VERDOPPELUNGEN];

/** Both start pages and the wording of their heading. */
const FASSUNGEN = [
  {
    name: 'German',
    sprache: 'de',
    pfad: STARTSEITEN.de,
    lang: /^de(?:-|$)/,
    ueberschrift: 'Feuerstahl vergleichen, auswählen, verbessern',
  },
  {
    name: 'English',
    sprache: 'en',
    pfad: STARTSEITEN.en,
    lang: /^en(?:-|$)/,
    ueberschrift: 'Ferro rods: compare, choose, improve',
  },
] as const;

/** Words of the heading (glyph boxes) that reach outside the heading, the hero or the viewport (across), or the hero (up and down). */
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
          // Up and down only the hero clips (glyph boxes of a tight line height reach a little beyond the heading box).
          if (k.top < hero.top - 0.5 || k.bottom > hero.bottom + 0.5) {
            raus.push(
              `"${wort[0]}" ${k.top.toFixed(1)} to ${k.bottom.toFixed(1)} px down, hero ${hero.top.toFixed(1)} to ${hero.bottom.toFixed(1)} px`,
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

for (const f of FASSUNGEN) {
  for (const v of GROESSER) {
    // These checks set the width and the type size themselves and run in one project (projekte.ts).
    test.describe(`${f.name} start page heading with ${v.name}`, EIN_PROJEKT[f.sprache], () => {
      for (const breite of BREITEN) {
        test(`no word of the heading is cut off at ${breite} px width`, async ({ page }) => {
          await page.setViewportSize({ width: breite, height: 800 });
          await v.einstellen(page);
          await page.goto(f.pfad);
          await v.nachLaden?.(page);
          await page.evaluate(async () => {
            await document.fonts.ready;
          });
          const lage = await abgeschnitten(page);

          // Control: the page of this language, the type really is larger, and the heading has all its words.
          expect(await page.evaluate(() => document.documentElement.lang), 'lang of the page').toMatch(f.lang);
          expect(lage.wurzel, 'root font size').toBe(v.wurzel);
          expect(lage.ueberschrift, 'heading font size').toBeGreaterThanOrEqual(2.4 * v.wurzel);
          expect(lage.woerter.join(' '), 'words of the heading').toBe(f.ueberschrift);

          expect.soft(lage.raus, `words outside the heading, the hero or the viewport`).toEqual([]);
          expect(lage.scrollWidth, 'scrollWidth of the heading').toBeLessThanOrEqual(lage.clientWidth);
        });
      }
    });
  }
}
