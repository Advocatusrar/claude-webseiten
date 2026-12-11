// The stacked tables of every page that has some (STAPEL in schriftgroesse.ts: the tables marked for small screens; on
// the calculators pages those of the calculators, on the comparison pages the table of the method (and the product
// table, once there are products), elsewhere every Markdown table, which gets the same stacked layout, site/CLAUDE.md,
// Technik) at twice the normal size (WCAG 1.4.4 asks for 200 %) on narrow screens (WCAG 1.4.10), with both ways to
// double the type (VERDOPPELUNGEN) at 320 and 360 px (TABELLEN in schriftgroesse.ts): the page does not scroll sideways,
// none of the tables scrolls sideways, no character of a caption lies outside its box or the viewport, and a caption
// word is broken without a hyphen only where it is wider than a whole line of the caption (pruefeTabellen in
// tabellen.ts). A table in a collapsible block (the parameters and the age table of the calculators, closed as
// delivered) is laid out only once the block is open, so every block is opened after loading (allesAufklappen in
// tabellen.ts). A collapsible block inside a stacked table ("Alle Maße" under each set of the measurement table on the
// comparison pages), open, keeps every box and line of text in it to its edge, nothing in it is cut off by a box that
// hides its overflow, and it stays in the viewport (frames of seitenlage in ueberlauf.ts): sideways scrolling alone
// would not show text cut off. Each page has exactly the number of such blocks it should have (IM_STAPEL: 13 on each
// comparison page, none elsewhere), so the check cannot pass by finding none. With the page font on every such page
// except the calculators pages, whose stacked tables the calculator checks (rechner-schriftgroesse.spec.ts) check in
// the same way at these widths and type sizes, in every state; and on every such page with a wider page font forced
// (BREITE_SCHRIFT, DejaVu Sans), checked to be the font drawn and skipped where it is not installed, since the test
// would then pass in the font of the page. Reported bug: only in the CI, whose font is wider, the stacked age table on
// /en/comparison/ scrolled sideways by 25 px at 320 px and 200 % ("(assumptions)" in bold), and with DejaVu Sans forced
// also the table of the fixed parameters on /vergleichstest/ by 14 px ("Lebensdauer-"), where the calculators stood
// then. The checks of that fix saw only the comparison pages.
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
  laden,
  RECHNER,
  STAPEL,
  TABELLEN,
  VERDOPPELUNGEN,
  type Vergroesserung,
} from './schriftgroesse';
import { TABELLEN_SEITEN } from './seitenliste';
import { allesAufklappen, breiteSchrift, pruefeTabellen, tabellenLage } from './tabellen';
import { seitenlage } from './ueberlauf';

/**
 * The pages the calculator checks load with VERDOPPELUNGEN at the widths of TABELLEN, checking their stacked tables.
 */
const RECHNER_SEITEN: string[] = Object.values(RECHNER.seiten);

/**
 * The collapsible blocks inside the stacked tables of a page: "Alle Maße" under each of the 13 sets of the measurement
 * table on the comparison pages; none on any other page.
 */
const IM_STAPEL: Record<string, number> = { 'vergleichstest/': 13, 'en/comparison/': 13 };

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
      // An open collapsible block inside a stacked table ("Alle Maße" under each set of the measurement table on the
      // comparison pages): every box and line of text in it keeps to its edge, nothing in it is cut off, and the block
      // stays in the viewport (frames in ueberlauf.ts). The checks above see sideways scrolling only, not text cut off
      // by a box that hides its overflow.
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
