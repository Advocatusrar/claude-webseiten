// The measurement table of the striker article (five columns) on wide screens, in German and, since 6 December 2026, in
// its English version (buying-a-striker, other words in the cells and headings). Its frame (.tabelle-scroll) scrolled
// sideways on the desktop: the text column is 70ch, and with a page font of narrow letters (Arial and the like) that is
// narrower than the cells need, whose padding and one-line headings do not shrink with ch. Measured without the rule
// in global.css (article > .prose > .tabelle-scroll with four or more columns may be wider than the text column, up
// to 56rem, centred on it): 24 px of scrolling in Liberation Sans and 18 px in DejaVu Sans at 1024, 1280 and 1920 px
// (4 December 2026). So with a narrow fallback font (Liberation Sans, the widths of Arial) and a wide one (DejaVu
// Sans, BREITE_SCHRIFT) forced as the page font, each checked to be the font drawn and skipped where it is not
// installed (as ersatzschriften-funken.spec.ts and tabellen-schriftgroesse.spec.ts do), at 1024, 1280 and 1920 px:
// the frame does not scroll (scrollWidth <= clientWidth), frame and table lie inside the viewport, the page does not
// scroll sideways, and the frame is centred on the text column and at least as wide. At 375 px the rule must change
// nothing: the frame is as wide as the column and the page does not scroll sideways (the table may scroll inside its
// frame there, or stack). Not checked: from 40rem to about 50rem the table may still scroll inside its frame, which
// the rule allows (it keeps 2rem from the edges of the window).
//
// One page load per page and font, the viewport resized from width to width and each width measured in one call. The
// test sets width and height itself and measures layout only, so it runs in one project (projekte.ts).
import { expect, test } from '@playwright/test';
import { schriftenDesTexts } from './hero-funken';
import { NUR_DESKTOP_DUNKEL } from './projekte';
import { BREITE_SCHRIFT, HOEHE, seitenschrift } from './schriftgroesse';

/** The article in both languages, with the start of the caption of its measurement table („Tabelle:“ or „Table:“). */
const SEITEN = [
  { pfad: 'blog/striker-worauf-achten/', titel: 'Kanten und Griff an elf Strikern' },
  { pfad: 'en/blog/buying-a-striker/', titel: 'Edges and handle on eleven strikers' },
];
/** The frames of the article's tables. */
const RAHMEN = 'article > .prose > .tabelle-scroll';
/** Widths at which the table must not scroll. */
const BREIT = [1024, 1280, 1920];
/** A small screen, where the rule must not widen anything. */
const SCHMAL = 375;
/** A fallback font with narrow letters (metrics of Arial) and the widest (hero-funken.ts, RUECKFALL). */
const SCHRIFTEN = ['Liberation Sans', BREITE_SCHRIFT];
/** Tolerance for sub-pixel layout, in px. */
const TOLERANZ = 0.5;

/** Everything measured at one width, in one call: pass it to evaluate() on the frame. */
function messen(rahmen: Element) {
  const root = document.documentElement;
  const kasten = (el: Element) => {
    const k = el.getBoundingClientRect();
    return { links: k.left, rechts: k.right, breite: k.width };
  };
  return {
    viewport: root.clientWidth,
    /** How far the page scrolls sideways, in px. */
    seite: root.scrollWidth - root.clientWidth,
    /** How far the frame scrolls sideways, in px. */
    ueberstand: rahmen.scrollWidth - rahmen.clientWidth,
    spalten: rahmen.querySelectorAll('thead th').length,
    rahmen: kasten(rahmen),
    tabelle: kasten(rahmen.querySelector('table')!),
    spalte: kasten(rahmen.parentElement!),
  };
}

test.describe('Measurement table of the striker article on wide screens', { tag: NUR_DESKTOP_DUNKEL }, () => {
  for (const { pfad, titel } of SEITEN)
    for (const schrift of SCHRIFTEN) {
      test(`/${pfad} in ${schrift}: it does not scroll sideways at ${BREIT.join(', ')} px, nor the page, also not at ${SCHMAL} px`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: BREIT[0], height: HOEHE });
        const antwort = await page.goto(pfad);
        expect(antwort?.status(), `/${pfad}: status`).toBe(200);
        await seitenschrift(page, schrift);
        const benutzt = await schriftenDesTexts(page, [`${RAHMEN} th`, `${RAHMEN} td`]);
        expect(benutzt.length, 'fonts of the table').toBeGreaterThan(0);
        test.skip(
          !benutzt.every((f) => f.startsWith(`${schrift} (`)),
          `${schrift} is not installed (${benutzt.join(', ')})`,
        );
        const rahmen = page.locator(RAHMEN).filter({ has: page.locator('caption', { hasText: titel }) });
        await expect(rahmen, `frame of the table „${titel}“`).toHaveCount(1);

        for (const breite of [...BREIT, SCHMAL]) {
          await test.step(`${breite} px width`, async () => {
            await page.setViewportSize({ width: breite, height: HOEHE });
            await page.waitForFunction((b) => document.documentElement.clientWidth === b, breite);
            const m = await rahmen.evaluate(messen);
            const lage = `${breite} px in ${schrift}: ${JSON.stringify(m)}`;
            expect(m.viewport, 'viewport width').toBe(breite);
            expect(m.spalten, `columns; ${lage}`).toBe(5);
            expect.soft(m.seite, `horizontal overflow of the page in px; ${lage}`).toBeLessThanOrEqual(0);
            expect.soft(m.rahmen.links, `left edge of the frame; ${lage}`).toBeGreaterThanOrEqual(-TOLERANZ);
            expect.soft(m.rahmen.rechts, `right edge of the frame; ${lage}`).toBeLessThanOrEqual(breite + TOLERANZ);
            if (breite === SCHMAL) {
              // the rule widens nothing here: the frame is the text column
              expect
                .soft(m.rahmen.breite, `width of the frame against the column; ${lage}`)
                .toBeCloseTo(m.spalte.breite, 0);
              return;
            }
            expect.soft(m.ueberstand, `sideways scrolling of the frame in px; ${lage}`).toBeLessThanOrEqual(0);
            expect.soft(m.tabelle.links, `left edge of the table; ${lage}`).toBeGreaterThanOrEqual(-TOLERANZ);
            expect.soft(m.tabelle.rechts, `right edge of the table; ${lage}`).toBeLessThanOrEqual(breite + TOLERANZ);
            // wider than the column only, centred on it
            expect
              .soft(m.rahmen.breite, `width of the frame against the column; ${lage}`)
              .toBeGreaterThanOrEqual(m.spalte.breite - TOLERANZ);
            expect
              .soft(
                Math.abs(m.rahmen.links + m.rahmen.rechts - m.spalte.links - m.spalte.rechts) / 2,
                `centre of the frame off the column's in px; ${lage}`,
              )
              .toBeLessThanOrEqual(TOLERANZ);
          });
        }
      });
    }
});
