// The main navigation in the site header with larger type on narrow screens (WCAG 1.4.4 and 1.4.10): no entry is
// broken in the middle of a word and none is cut off. Reported bug: at 360 px with html { font-size: 150% }
// "Vergleichstest" showed as "Vergleichst/est" on two lines. Because of body { overflow-wrap: break-word } a word can
// break inside its link without making scrollWidth larger than clientWidth, so the lines of every word are read from
// the boxes of its characters (Range.getClientRects(), umbruch.ts): a word may only go on in the next line after a
// visible hyphen, a hyphen in the text or one the browser draws at the break (soft hyphen, hyphens: auto). German pages
// have four entries, English pages three entries, "Basecamp", "Comparison" and "Contact"; the pages include an entry marked aria-current="page"
// (filled, with a ring) and one marked aria-current="true" (an article inside the blog). Two ways to get larger type,
// see schriftgroesse.ts; with the browser setting 30rem is 720 px, so 640 px still gets the narrow layout. At the
// default font size the navigation looks as before: on narrow screens an even 2 × 2 grid (a lone entry spans the whole
// row), on wide screens one row.
import { expect, test, type Page } from '@playwright/test';
import { STARTSEITEN, type Sprache } from './hilfen';
import { GROSSE_WURZEL, VERGROESSERUNGEN } from './schriftgroesse';
import { reihen, umbrueche } from './umbruch';

const BREITEN = [320, 360, 390, 640];

/** Entries the navigation must have in each language (written out, not read from src/lib/ui.ts). */
const EINTRAEGE: Record<Sprache, string[]> = {
  de: ['Basecamp', 'Vergleichstest', 'Blog', 'Kontakt'],
  en: ['Basecamp', 'Comparison', 'Contact'],
};

/** Pages with their language and the entry marked with aria-current (if any). */
const SEITEN: { pfad: string; sprache: Sprache; aktuell?: { text: string; wert: 'page' | 'true' } }[] = [
  { pfad: STARTSEITEN.de, sprache: 'de', aktuell: { text: 'Basecamp', wert: 'page' } },
  { pfad: 'vergleichstest/', sprache: 'de', aktuell: { text: 'Vergleichstest', wert: 'page' } },
  { pfad: 'blog/feuerstahl-mit-kindern/', sprache: 'de', aktuell: { text: 'Blog', wert: 'true' } },
  { pfad: 'kontakt/', sprache: 'de', aktuell: { text: 'Kontakt', wert: 'page' } },
  { pfad: STARTSEITEN.en, sprache: 'en', aktuell: { text: 'Basecamp', wert: 'page' } },
  { pfad: 'en/comparison/', sprache: 'en', aktuell: { text: 'Comparison', wert: 'page' } },
  { pfad: 'en/contact/', sprache: 'en', aktuell: { text: 'Contact', wert: 'page' } },
  { pfad: 'en/privacy/', sprache: 'en' },
];

async function laden(page: Page, pfad: string) {
  const antwort = await page.goto(pfad);
  expect(antwort?.status(), `/${pfad}`).toBe(200);
}

/**
 * Every link of the main navigation: its text, box, scroll and client width, the words broken across lines without a
 * visible hyphen and the characters outside the link or the viewport (umbruch.ts).
 */
async function vermessen(page: Page) {
  const navigation = page.locator('.site-header .site-nav');
  const lage = await navigation.evaluate((nav) => {
    const eintraege = [...nav.querySelectorAll('a')].map((a) => {
      const r = a.getBoundingClientRect();
      const stil = getComputedStyle(a);
      return {
        // Soft hyphens are break points, not part of the name of the entry.
        text: (a.textContent ?? '').replace(/\u00ad/g, '').trim(),
        aktuell: a.getAttribute('aria-current'),
        links: r.left,
        rechts: r.right,
        oben: r.top,
        breite: r.width,
        scrollWidth: a.scrollWidth,
        clientWidth: a.clientWidth,
        schrift: parseFloat(stil.fontSize),
      };
    });
    const liste = nav.querySelector('ul')!.getBoundingClientRect();
    return {
      viewport: document.documentElement.clientWidth,
      wurzel: parseFloat(getComputedStyle(document.documentElement).fontSize),
      lang: document.documentElement.lang,
      navScrollWidth: nav.scrollWidth,
      navClientWidth: nav.clientWidth,
      listenBreite: liste.width,
      eintraege,
    };
  });
  const umbruch = await navigation.locator('a').evaluateAll(umbrueche);
  expect(umbruch.length, 'links measured for breaks').toBe(lage.eintraege.length);
  return {
    ...lage,
    eintraege: lage.eintraege.map((e, i) => ({
      ...e,
      gebrochen: umbruch[i].brueche
        .filter((b) => !b.bindestrich)
        .map((b) => `"${b.wort}" broken after "${b.vorn}" without a hyphen (hyphens: ${umbruch[i].hyphens})`),
      raus: umbruch[i].raus,
    })),
  };
}

for (const s of SEITEN) {
  for (const v of VERGROESSERUNGEN) {
    test.describe(`main navigation on /${s.pfad} with ${v.name}`, () => {
      for (const breite of BREITEN) {
        test(`no entry is broken mid-word or cut off at ${breite} px width`, async ({ page }) => {
          await page.setViewportSize({ width: breite, height: 800 });
          await v.einstellen(page);
          await laden(page, s.pfad);
          await v.nachLaden?.(page);
          await page.evaluate(async () => {
            await document.fonts.ready;
          });
          const lage = await vermessen(page);
          const texte = lage.eintraege.map((e) => e.text);

          // Control: the page of this language, the type really is larger, the navigation has its entries and marks
          // the right one as current.
          expect(lage.lang, 'lang of the page').toMatch(new RegExp(`^${s.sprache}(?:-|$)`));
          expect(lage.viewport, 'viewport width').toBe(breite);
          expect(lage.wurzel, 'root font size').toBe(GROSSE_WURZEL);
          expect(texte, 'entries of the navigation').toEqual(expect.arrayContaining(EINTRAEGE[s.sprache]));
          for (const e of lage.eintraege) {
            expect(e.schrift, `font size of "${e.text}"`).toBeGreaterThanOrEqual(GROSSE_WURZEL);
          }
          expect(
            lage.eintraege.filter((e) => e.aktuell !== null).map((e) => [e.text, e.aktuell]),
            'entries with aria-current',
          ).toEqual(s.aktuell ? [[s.aktuell.text, s.aktuell.wert]] : []);

          for (const e of lage.eintraege) {
            expect.soft(e.gebrochen, `words of "${e.text}" broken across lines`).toEqual([]);
            expect.soft(e.scrollWidth, `scrollWidth of "${e.text}"`).toBeLessThanOrEqual(e.clientWidth);
            expect.soft(e.raus, `characters of "${e.text}" outside the link or the viewport`).toEqual([]);
            expect.soft(e.links, `left edge of "${e.text}"`).toBeGreaterThanOrEqual(-0.5);
            expect.soft(e.rechts, `right edge of "${e.text}"`).toBeLessThanOrEqual(lage.viewport + 0.5);
          }
          expect(lage.navScrollWidth, 'scrollWidth of the navigation').toBeLessThanOrEqual(lage.navClientWidth);
        });
      }
    });
  }
}

test.describe('main navigation at the default font size', () => {
  for (const breite of [320, 360]) {
    test(`German pages: an even 2 × 2 grid at ${breite} px width`, async ({ page }) => {
      await page.setViewportSize({ width: breite, height: 800 });
      for (const pfad of [STARTSEITEN.de, 'vergleichstest/']) {
        await laden(page, pfad);
        const lage = await vermessen(page);
        expect(lage.wurzel, 'root font size').toBe(16);
        expect(reihen(lage.eintraege), `/${pfad}: rows`).toEqual([
          ['Basecamp', 'Vergleichstest'],
          ['Blog', 'Kontakt'],
        ]);
        const breiten = lage.eintraege.map((e) => e.breite);
        expect(Math.max(...breiten) - Math.min(...breiten), `/${pfad}: widths ${breiten.join(', ')} px`).toBeLessThan(
          1,
        );
        // Each pair fills the row: two halves plus the gap make the width of the list.
        expect(breiten[0] * 2, `/${pfad}: two entries and the gap`).toBeGreaterThan(lage.listenBreite - 16);
      }
    });

    test(`English pages: two entries and a full-width final row at ${breite} px width`, async ({ page }) => {
      await page.setViewportSize({ width: breite, height: 800 });
      for (const pfad of [STARTSEITEN.en, 'en/comparison/', 'en/contact/']) {
        await laden(page, pfad);
        const lage = await vermessen(page);
        expect(lage.wurzel, 'root font size').toBe(16);
        expect(reihen(lage.eintraege), `/${pfad}: rows`).toEqual([['Basecamp', 'Comparison'], ['Contact']]);
        const breiten = lage.eintraege.map((e) => e.breite);
        expect(Math.abs(breiten[0] - breiten[1]), `/${pfad}: equal widths`).toBeLessThan(1);
        expect(breiten[0] * 2, `/${pfad}: two entries and the gap`).toBeGreaterThan(lage.listenBreite - 16);
        expect(breiten[2], `/${pfad}: final entry width`).toBeCloseTo(lage.listenBreite, 0);
      }
    });
  }

  test('English pages: one row at 1280 px width', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await laden(page, 'en/contact/');
    const lage = await vermessen(page);
    expect(reihen(lage.eintraege), 'rows').toEqual([EINTRAEGE.en]);
  });

  test('German pages: one row at 1280 px width', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await laden(page, STARTSEITEN.de);
    const lage = await vermessen(page);
    expect(reihen(lage.eintraege), 'rows').toEqual([EINTRAEGE.de]);
  });
});
