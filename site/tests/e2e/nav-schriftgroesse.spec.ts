// The main navigation in the site header with larger type on narrow screens (WCAG 1.4.4 and 1.4.10): no word of an
// entry is split across lines without a visible hyphen, and no entry is cut off. Reported bug: at 360 px with
// html { font-size: 150% } "Vergleichstest" showed as "Vergleichst/est" on two lines. Because of body { overflow-wrap:
// break-word } a word can break inside its link without making scrollWidth larger than clientWidth, so the lines of
// every word are read from the boxes of its characters (Range.getClientRects(), umbruch.ts): a word may only go on in
// the next line after a visible hyphen, a hyphen in the text or one the browser draws at the break (soft hyphen,
// hyphens: auto). So a word split after such a hyphen passes; the requirement was that no word is split without one,
// not that no word is ever split. A page lists the entries of the header whose page exists in its language (SEITEN in
// src/lib/sprache.ts, read in seitentabelle.ts, as SiteHeader.astro does): German pages all seven, English pages those
// translated (with the English blog also seven: "Home", "Comparison", "Set finder", "Calculators", "Blog", "About me",
// "Contact"; the set finder since 14 December 2026);
// the pages include an entry marked aria-current="page" (filled, with a ring) and one marked aria-current="true" (an
// article inside the blog). Two ways to get larger type, see schriftgroesse.ts;
// pages and widths are in NAVIGATION there. Below 48rem the navigation is folded behind the menu button
// (kopf-menue.spec.ts), so it is opened first and measured open. At the default font size: on narrow screens two
// entries of equal width per row that fill the row together with the gap, and an odd last entry, if a language has an
// odd number of entries, spans the whole row (global.css, "Small screens"); on wide screens one row.
//
// The tests set their own viewport and measure layout only, so they run in one project (SCHMAL_GROSS in projekte.ts),
// and projekt-gleich.spec.ts checks these pages, widths and type sizes for the same layout in both.
import { expect, test, type Page } from '@playwright/test';
import type { Sprache } from './hilfen';
import { SCHMAL_GROSS } from './projekte';
import { GROSSE_WURZEL, laden, NAVIGATION, NORMALE_WURZEL, SCHRIFTEN, VERGROESSERUNGEN } from './schriftgroesse';
import { seitenTabelle, type SeitenName } from './seitentabelle';
import { reihen, umbrueche } from './umbruch';

/**
 * The entries of the navigation in the order of the header (SiteHeader.astro), each with the page it leads to and its
 * name in each language (written out, not read from src/lib/ui.ts).
 */
const NAV: readonly { seite: SeitenName; text: Record<Sprache, string> }[] = [
  { seite: 'start', text: { de: 'Start', en: 'Home' } },
  { seite: 'vergleichstest', text: { de: 'Vergleichstest', en: 'Comparison' } },
  { seite: 'setFinder', text: { de: 'Set-Finder', en: 'Set finder' } },
  { seite: 'rechner', text: { de: 'Rechner', en: 'Calculators' } },
  { seite: 'blog', text: { de: 'Blog', en: 'Blog' } },
  { seite: 'ueberMich', text: { de: 'Über mich', en: 'About me' } },
  { seite: 'kontakt', text: { de: 'Kontakt', en: 'Contact' } },
];

/** Entries the navigation must have in a language: those whose page exists in it (SEITEN), in the order of NAV. */
async function eintraege(sprache: Sprache): Promise<string[]> {
  const tabelle = await seitenTabelle();
  return NAV.filter((e) => tabelle[e.seite][sprache] !== undefined).map((e) => e.text[sprache]);
}

/** The rows of the grid on narrow screens: two entries per row, an odd last entry in a row of its own. */
function rasterReihen(texte: string[]): string[][] {
  return Array.from({ length: Math.ceil(texte.length / 2) }, (_, i) => texte.slice(2 * i, 2 * i + 2));
}

/**
 * Opens the navigation where it is folded behind the menu button (below 48rem) and waits until it is shown; elsewhere
 * there is no button, and the navigation is shown as it is.
 */
async function aufklappen(page: Page) {
  const knopf = page.locator('.site-header button.menue-knopf');
  if (await knopf.isVisible()) {
    await knopf.click();
    await expect(knopf).toHaveAttribute('aria-expanded', 'true');
  }
  await expect(page.locator('.site-header .site-nav')).toBeVisible();
}

/**
 * Every link of the main navigation: its text, box, scroll and client width, the words broken across lines without a
 * visible hyphen and the characters outside the link or the viewport (umbruch.ts); and the width of the list and the
 * gap between its entries in a row.
 */
async function vermessen(page: Page) {
  await aufklappen(page);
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
    return {
      viewport: document.documentElement.clientWidth,
      wurzel: parseFloat(getComputedStyle(document.documentElement).fontSize),
      lang: document.documentElement.lang,
      navScrollWidth: nav.scrollWidth,
      navClientWidth: nav.clientWidth,
      listenBreite: nav.querySelector('ul')!.getBoundingClientRect().width,
      spalte: parseFloat(getComputedStyle(nav.querySelector('ul')!).columnGap),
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

/**
 * Each pair of entries fills its row: the two, equally wide within 1 px, and the gap between them make the width of the
 * list within 1 px.
 */
function pruefePaare(lage: Awaited<ReturnType<typeof vermessen>>, paare: number[][], wo: string) {
  const breiten = lage.eintraege.map((e) => e.breite);
  for (const [a, b] of paare) {
    const [x, y] = [lage.eintraege[a].text, lage.eintraege[b].text];
    expect(Math.abs(breiten[a] - breiten[b]), `${wo}: widths of "${x}" and "${y}"`).toBeLessThan(1);
    expect(
      Math.abs(breiten[a] + lage.spalte + breiten[b] - lage.listenBreite),
      `${wo}: "${x}" ${breiten[a]} px, the gap ${lage.spalte} px and "${y}" ${breiten[b]} px against the list ${lage.listenBreite} px`,
    ).toBeLessThan(1);
  }
}

for (const s of NAVIGATION.seiten) {
  for (const v of VERGROESSERUNGEN) {
    test.describe(`main navigation on /${s.pfad} with ${v.name}`, SCHMAL_GROSS, () => {
      for (const breite of NAVIGATION.breiten) {
        test(`no word broken across lines without a hyphen, no entry cut off at ${breite} px width`, async ({
          page,
        }) => {
          await laden(page, v, { pfad: s.pfad, breite });
          const lage = await vermessen(page);
          const texte = lage.eintraege.map((e) => e.text);

          // Control: the page of this language, the type really is larger, the navigation has its entries and marks
          // the right one as current.
          expect(lage.lang, 'lang of the page').toMatch(new RegExp(`^${s.sprache}(?:-|$)`));
          expect(lage.viewport, 'viewport width').toBe(breite);
          expect(lage.wurzel, 'root font size').toBe(GROSSE_WURZEL);
          expect(texte, 'entries of the navigation').toEqual(await eintraege(s.sprache));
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

const STANDARD = SCHRIFTEN[0];

test.describe('main navigation at the default font size', () => {
  for (const breite of NAVIGATION.raster.breiten) {
    test(
      `German pages: three rows of two of equal width that fill them, and the last entry across the whole row, at ${breite} px width`,
      SCHMAL_GROSS,
      async ({ page }) => {
        for (const pfad of NAVIGATION.raster.de) {
          await laden(page, STANDARD, { pfad, breite });
          const lage = await vermessen(page);
          expect(lage.wurzel, 'root font size').toBe(NORMALE_WURZEL);
          expect(reihen(lage.eintraege), `/${pfad}: rows`).toEqual([
            ['Start', 'Vergleichstest'],
            ['Set-Finder', 'Rechner'],
            ['Blog', 'Über mich'],
            ['Kontakt'],
          ]);
          const breiten = lage.eintraege.slice(0, -1).map((e) => e.breite);
          expect(Math.max(...breiten) - Math.min(...breiten), `/${pfad}: widths ${breiten.join(', ')} px`).toBeLessThan(
            1,
          );
          pruefePaare(
            lage,
            [
              [0, 1],
              [2, 3],
              [4, 5],
            ],
            `/${pfad}`,
          );
          expect(lage.eintraege.at(-1)!.breite, `/${pfad}: final entry width`).toBeCloseTo(lage.listenBreite, 0);
        }
      },
    );

    test(
      `English pages: two entries per row that fill it, and an odd last entry across the whole row, at ${breite} px width`,
      SCHMAL_GROSS,
      async ({ page }) => {
        // As many rows as the translated entries need (eintraege): with six, three rows of two as on German pages; the
        // full-width final row exists only while English has an odd number of entries.
        const soll = rasterReihen(await eintraege('en'));
        const paare = soll.flatMap((reihe, i) => (reihe.length === 2 ? [[2 * i, 2 * i + 1]] : []));
        const ungerade = soll.at(-1)?.length === 1;
        for (const pfad of NAVIGATION.raster.en) {
          await laden(page, STANDARD, { pfad, breite });
          const lage = await vermessen(page);
          expect(lage.wurzel, 'root font size').toBe(NORMALE_WURZEL);
          expect(reihen(lage.eintraege), `/${pfad}: rows`).toEqual(soll);
          pruefePaare(lage, paare, `/${pfad}`);
          if (ungerade) {
            expect(lage.eintraege.at(-1)!.breite, `/${pfad}: final entry width`).toBeCloseTo(lage.listenBreite, 0);
          }
        }
      },
    );
  }

  for (const sprache of ['de', 'en'] as const) {
    const pfad = NAVIGATION.breit[sprache];
    const breite = NAVIGATION.breit.breite;
    test(
      `${sprache === 'de' ? 'German' : 'English'} pages: one row at ${breite} px width`,
      SCHMAL_GROSS,
      async ({ page }) => {
        await laden(page, STANDARD, { pfad, breite });
        const lage = await vermessen(page);
        expect(lage.wurzel, 'root font size').toBe(NORMALE_WURZEL);
        expect(reihen(lage.eintraege), `/${pfad}: rows`).toEqual([await eintraege(sprache)]);
      },
    );
  }
});
