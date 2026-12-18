// The stacked tables of every page that has some (STAPEL in schriftgroesse.ts: the tables marked for small screens; on
// the calculators pages those of the calculators, on the comparison pages the product table, once it has rows,
// elsewhere every Markdown table, which gets the same stacked layout, site/CLAUDE.md, Technik) at twice the normal size (WCAG 1.4.4 asks for 200 %) on narrow screens (WCAG 1.4.10), with both ways to
// double the type (VERDOPPELUNGEN) at 320 and 360 px (TABELLEN in schriftgroesse.ts): the page does not scroll sideways,
// none of the tables scrolls sideways, no character of a caption lies outside its box or the viewport, and a caption
// word is broken without a hyphen only where it is wider than a whole line of the caption (pruefeTabellen in
// tabellen.ts). A table in a collapsible block (the parameters and the age table of the calculators, closed as
// delivered) is laid out only once the block is open, so every block is opened after loading (allesAufklappen in
// tabellen.ts). A collapsible block inside a stacked table, open, would keep every box and line of text in it to its
// edge, nothing in it cut off by a box that hides its overflow, in the viewport (frames of seitenlage in ueberlauf.ts):
// sideways scrolling alone would not show text cut off. Each page has exactly the number of such blocks it should have
// (IM_STAPEL: none since "Alle Maße" of the sets moved from the table into the cards), so a new one is not left
// unchecked. With the page font on every such page
// except the calculators pages, whose stacked tables the calculator checks (rechner-schriftgroesse.spec.ts) check in
// the same way at these widths and type sizes, in every state; and on every such page with a wider page font forced
// (BREITE_SCHRIFT, DejaVu Sans), checked to be the font drawn and skipped where it is not installed, since the test
// would then pass in the font of the page. Reported bug: only in the CI, whose font is wider, the stacked age table on
// /en/comparison/ scrolled sideways by 25 px at 320 px and 200 % ("(assumptions)" in bold), and with DejaVu Sans forced
// also the table of the fixed parameters on /vergleichstest/ by 14 px ("Lebensdauer-"), where the calculators stood
// then. The checks of that fix saw only the comparison pages.
//
// The cards of the sets on the comparison pages (KARTEN in schriftgroesse.ts), which replaced the stacked table of the
// sets on 18 December 2026, in the same way: with VERDOPPELUNGEN at the same widths, in the page font and with
// BREITE_SCHRIFT forced (skipped where it is not installed), every "Alle Maße" opened after loading: the page does not
// scroll sideways, there are exactly KARTEN.anzahl cards, each open, and in each card every box and line of text keeps
// to its inner edge, nothing in it is cut off by a box that hides its overflow, and the card stays in the viewport
// (frames of seitenlage in ueberlauf.ts); the cards stand in one column, each as wide as the list; the marks for
// children and left-handers never past their list or over each other, side by side where they fit and one under the
// other where they do not, each a ribbon whose star and words (wrapped where needed) stay inside it and clear of the
// notch at its end, the words bold at the root font size, here twice the normal (set-marken.ts; band C2, operator's
// release of 18 December 2026).
//
// The pages come from the source (TABELLEN_SEITEN in seitenliste.ts), so a new article with a table is checked without
// a list to keep, and schriftgroesse-alle-seiten.spec.ts checks against the crawler that they are exactly the pages the
// site delivers with stacked tables. A Markdown table has a caption only where the text gives it one, so outside the
// calculators pages none is required. One page load per page, type size and font, the viewport resized from width to
// width.
//
// The tests set their own viewport and measure layout only, so they run in one project (SCHMAL_GROSS in projekte.ts),
// and projekt-gleich.spec.ts checks these pages, widths, type sizes and the forced font for the same layout in both.
import { expect, test, type Page } from '@playwright/test';
import { SCHMAL_GROSS } from './projekte';
import {
  BREITE_SCHRIFT,
  HOEHE,
  KARTEN,
  laden,
  RECHNER,
  STAPEL,
  TABELLEN,
  VERDOPPELUNGEN,
  type Vergroesserung,
} from './schriftgroesse';
import { markenLage, pruefeMarken } from './set-marken';
import { TABELLEN_SEITEN } from './seitenliste';
import { allesAufklappen, breiteSchrift, pruefeTabellen, tabellenLage } from './tabellen';
import { seitenlage } from './ueberlauf';

/**
 * The pages the calculator checks load with VERDOPPELUNGEN at the widths of TABELLEN, checking their stacked tables.
 */
const RECHNER_SEITEN: string[] = Object.values(RECHNER.seiten);

/**
 * The collapsible blocks inside the stacked tables of a page, by page: none on any page since "Alle Maße" of the sets
 * moved from the stacked table into the cards (18 December 2026, checked below with the cards).
 */
const IM_STAPEL: Record<string, number> = {};

/**
 * Loads the page at the first width of TABELLEN, opens its collapsible blocks, then bereit (such as forcing a font), and
 * checks its stacked tables at every width, the viewport resized from one to the next: control of width, type size and
 * the layout of the small screens, then pruefeTabellen (captions required on the calculators pages only) and no
 * sideways scrolling of the page. inSchrift names the font in messages.
 */
async function jeBreite(
  page: Page,
  pfad: string,
  schrift: Vergroesserung,
  inSchrift: string,
  bereit: () => Promise<void> = async () => {},
) {
  for (const [i, breite] of TABELLEN.breiten.entries()) {
    await test.step(`${breite} px width`, async () => {
      if (i === 0) {
        await laden(page, schrift, { pfad, breite });
        await allesAufklappen(page);
        await bereit();
      } else {
        await page.setViewportSize({ width: breite, height: HOEHE });
      }
      const t = await tabellenLage(page);
      // Control: the viewport has the width and the type the size of this case.
      expect(t.viewport, 'viewport width').toBe(breite);
      expect(t.wurzel, 'root font size').toBe(schrift.wurzel);
      const wann = `at ${breite} px width in ${inSchrift}`;
      expect(t.schmal, `media query of the small screens ${wann}`).toBe(true);
      pruefeTabellen(t, wann, { mitTitel: RECHNER_SEITEN.includes(pfad) });
      expect.soft(t.seite, `horizontal overflow of the page in px ${wann}`).toBe(0);
      // An open collapsible block inside a stacked table: every box and line of text in it keeps to its edge, nothing
      // in it is cut off, and the block stays in the viewport (frames in ueberlauf.ts). The checks above see sideways
      // scrolling only, not text cut off by a box that hides its overflow.
      const imStapel = `${STAPEL} details[open]`;
      const offen = await page.locator(imStapel).count();
      expect(offen, `open blocks in stacked tables ${wann}`).toBe(IM_STAPEL[pfad] ?? 0);
      if (offen > 0) {
        const l = await page.evaluate(seitenlage, { rahmen: imStapel });
        expect(l.rahmen.length, `open blocks in stacked tables measured ${wann}`).toBe(offen);
        expect
          .soft(
            l.rahmen.flatMap((r) => [...r.ueberRand, ...r.abgeschnitten].map((f) => `${r.name}: ${f}`)),
            `open blocks in stacked tables with something past their edge or cut off ${wann}`,
          )
          .toEqual([]);
      }
    });
  }
}

for (const pfad of TABELLEN_SEITEN) {
  for (const schrift of VERDOPPELUNGEN) {
    test.describe(`Stacked tables on /${pfad} with ${schrift.name}`, SCHMAL_GROSS, () => {
      const pruefung =
        'none scrolls sideways, nor the page, and no caption word that fits is broken' +
        ` at ${TABELLEN.breiten.join(', ')} px width`;
      if (!RECHNER_SEITEN.includes(pfad)) {
        test(`in the page font ${pruefung}`, async ({ page }) => {
          await jeBreite(page, pfad, schrift, 'the page font');
        });
      }
      test(`in ${BREITE_SCHRIFT} ${pruefung}`, async ({ page }) => {
        await jeBreite(page, pfad, schrift, BREITE_SCHRIFT, async () => {
          const { installiert, probe } = await breiteSchrift(page);
          test.skip(
            !installiert,
            `${BREITE_SCHRIFT} is not installed: a text set in it is drawn with ${probe.join(', ') || 'nothing'}`,
          );
        });
      });
    });
  }
}

/**
 * Loads a comparison page at the first width of KARTEN, opens every "Alle Maße", then bereit (such as forcing a font),
 * and checks its cards at every width, the viewport resized from one to the next: control of width and type size, the
 * page not scrolling sideways, every card open, in one column as wide as the list, and in each card nothing past its
 * inner edge or cut off, the card inside the viewport (frames of seitenlage). inSchrift names the font in messages.
 */
async function kartenJeBreite(
  page: Page,
  pfad: string,
  schrift: Vergroesserung,
  inSchrift: string,
  bereit: () => Promise<void> = async () => {},
) {
  for (const [i, breite] of KARTEN.breiten.entries()) {
    await test.step(`${breite} px width`, async () => {
      if (i === 0) {
        await laden(page, schrift, { pfad, breite });
        await allesAufklappen(page);
        await bereit();
      } else {
        await page.setViewportSize({ width: breite, height: HOEHE });
      }
      const wann = `at ${breite} px width in ${inSchrift}`;
      const l = await page.evaluate(seitenlage, { rahmen: KARTEN.rahmen });
      const spalten = await page.locator(KARTEN.liste).evaluate((liste) => {
        const r = liste.getBoundingClientRect();
        return [...liste.children].map((k) => {
          const b = k.getBoundingClientRect();
          return {
            offen: k.querySelector('details')?.open ?? false,
            links: Math.round(b.left - r.left),
            breite: Math.round(b.width - r.width),
          };
        });
      });
      // Control: the viewport has the width and the type the size of this case.
      expect(l.viewport, 'viewport width').toBe(breite);
      expect(l.wurzel, 'root font size').toBe(schrift.wurzel);
      expect(l.rahmen.length, `cards measured ${wann}`).toBe(KARTEN.anzahl);
      expect(spalten, `cards open, in one column, as wide as the list ${wann}`).toEqual(
        spalten.map(() => ({ offen: true, links: 0, breite: 0 })),
      );
      expect.soft(l.scrollWidth - l.viewport, `horizontal overflow of the page in px ${wann}`).toBe(0);
      expect
        .soft(
          l.rahmen.flatMap((r) => [...r.ueberRand, ...r.abgeschnitten].map((f) => `${r.name}: ${f}`)),
          `open cards with something past their edge or cut off ${wann}`,
        )
        .toEqual([]);
      // The marks for children and left-handers: never past their list or over each other, side by side where they
      // fit and one under the other only where they do not, star and words inside the ribbon, the words bold at the
      // root font size (set-marken.ts; operator's decision 1 and the release of band C2, 18 December 2026).
      const marken = await page.evaluate(markenLage);
      expect(
        marken.filter((k) => k.marken.length > 1).length,
        `cards with both marks (control) ${wann}`,
      ).toBeGreaterThan(0);
      pruefeMarken(marken, wann);
    });
  }
}

for (const pfad of KARTEN.seiten) {
  for (const schrift of VERDOPPELUNGEN) {
    test.describe(`The cards of the sets on /${pfad} with ${schrift.name}`, SCHMAL_GROSS, () => {
      const pruefung =
        'every "Alle Maße" open, nothing in a card past its edge or cut off, the page not scrolling sideways' +
        ` at ${KARTEN.breiten.join(', ')} px width`;
      test(`in the page font ${pruefung}`, async ({ page }) => {
        await kartenJeBreite(page, pfad, schrift, 'the page font');
      });
      test(`in ${BREITE_SCHRIFT} ${pruefung}`, async ({ page }) => {
        await kartenJeBreite(page, pfad, schrift, BREITE_SCHRIFT, async () => {
          // The font checked in the names and values of every card and in the lines of the blocks of the first one
          // (all texts of the cards would take seconds).
          const { installiert, probe } = await breiteSchrift(page, [
            `${KARTEN.rahmen} .set-karte-name`,
            `${KARTEN.rahmen} .set-karte-werte :is(dt, dd)`,
            `${KARTEN.rahmen}:first-child .mess-reihe :is(dt, dd)`,
          ]);
          test.skip(
            !installiert,
            `${BREITE_SCHRIFT} is not installed: a text set in it is drawn with ${probe.join(', ') || 'nothing'}`,
          );
        });
      });
    });
  }
}
