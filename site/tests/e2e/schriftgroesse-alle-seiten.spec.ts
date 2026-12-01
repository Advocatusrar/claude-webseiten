// Every page the site delivers, with larger type on narrow screens (WCAG 1.4.4 and 1.4.10): the page does not scroll
// sideways, no visible element and no character reaches outside the viewport, and no text is cut off by an ancestor
// that clips its overflow. Horizontal scroll areas (.tabelle-scroll) may scroll, but only inside the viewport, and an
// area that really scrolls must take the keyboard focus. The net under the targeted specs for the navigation
// (nav-schriftgroesse.spec.ts) and the calculators (rechner-schriftgroesse.spec.ts): three such faults were found one
// after the other, each by chance, and this spec looks at every page instead. The pages come from the crawler
// (crawl.ts): every sitemap page in both languages, every other page the site links to and the 404 page, so new pages
// and articles are checked without a list to keep. Widths 320 and 360 px, each with the default font size and with
// both ways to get larger type (schriftgroesse.ts). What counts as visible, clipped or a scroll area: ueberlauf.ts.
//
// Not checked on purpose: breaks in the middle of a word. Long compounds in running text, such as
// "Datenverarbeitungsvereinbarung", have to break at 320 px with large type, and hyphenation depends on dictionaries the
// test browser may not have. The controls are checked for that by the targeted specs.
//
// Only in the project mobil-hell: the tests set their own viewport, so the only difference of desktop-dunkel is the
// dark colour scheme, and the dark styles of global.css only change colours, backgrounds and shadows, nothing that
// moves a box. Running both would double the time without checking anything more. If the project is renamed in
// playwright.config.ts, the tests fail instead of being skipped everywhere.
import { expect } from '@playwright/test';
import { htmlSeiten, pfad, test } from './crawl';
import { spracheAusPfad } from './hilfen';
import { SCHRIFTEN } from './schriftgroesse';
import { seitenlage } from './ueberlauf';

const BREITEN = [320, 360];

/** The Playwright project the tests run in (playwright.config.ts). */
const PROJEKT = 'mobil-hell';

test.beforeEach(({}, info) => {
  expect(
    info.config.projects.map((p) => p.name),
    'Playwright projects',
  ).toContain(PROJEKT);
  test.skip(info.project.name !== PROJEKT, `layout only, the same in every colour scheme: runs in ${PROJEKT}`);
});

for (const schrift of SCHRIFTEN) {
  test.describe(`Every page with ${schrift.name}`, () => {
    for (const breite of BREITEN) {
      test(`no sideways scrolling, nothing outside the viewport, no text cut off at ${breite} px width`, async ({
        page,
        crawl,
      }) => {
        test.setTimeout(120_000);
        const seiten = htmlSeiten(crawl);

        // Control: every sitemap page, pages in both languages and the 404 page are among the pages checked.
        const pfade = new Set(seiten.map((s) => pfad(s.url)));
        expect(
          crawl.sitemap.filter((p) => !pfade.has(p)),
          'sitemap pages not checked',
        ).toEqual([]);
        expect(pfade.has(pfad(crawl.unbekannt)), '404 page checked').toBe(true);
        expect([...new Set([...pfade].map((p) => spracheAusPfad(p)))].sort(), 'languages checked').toEqual([
          'de',
          'en',
        ]);

        await page.setViewportSize({ width: breite, height: 800 });
        await schrift.einstellen(page);
        for (const seite of seiten) {
          const wo = `${pfad(seite.url)} at ${breite} px with ${schrift.name}`;
          await test.step(pfad(seite.url), async () => {
            const antwort = await page.goto(seite.url);
            expect(antwort?.status(), `${wo}: status`).toBe(seite.status);
            await schrift.nachLaden?.(page);
            await page.evaluate(async () => {
              await document.fonts.ready;
            });
            const l = await page.evaluate(seitenlage);

            // Control: the viewport has the width and the type the size of this case, and the walk reached the page.
            expect(l.viewport, `${wo}: viewport width`).toBe(breite);
            expect(l.wurzel, `${wo}: root font size`).toBe(schrift.wurzel);
            expect(l.elemente, `${wo}: visible elements measured`).toBeGreaterThan(20);
            expect(l.texte, `${wo}: text nodes measured`).toBeGreaterThan(10);

            expect.soft(l.scrollWidth - l.viewport, `${wo}: horizontal overflow of the page in px`).toBe(0);
            expect.soft(l.ausserhalb, `${wo}: visible elements and characters outside the viewport`).toEqual([]);
            expect.soft(l.abgeschnitten, `${wo}: text cut off by an ancestor with overflow hidden or clip`).toEqual([]);
            expect
              .soft(
                l.scrollbereiche
                  .filter((s) => s.ueberstand > 0 && !s.fokussierbar)
                  .map((s) => `${s.name}: scrolls ${s.ueberstand} px`),
                `${wo}: horizontal scroll areas that scroll but take no keyboard focus`,
              )
              .toEqual([]);
          });
        }
      });
    }
  });
}
