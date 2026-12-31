// How the tables of every page with stacked tables (TABELLEN_SEITEN in seitenliste.ts, from the source) show their
// cells, as loaded, every collapsible block opened (allesAufklappen in tabellen.ts):
// - empty cells (M36 of package 2, 31 December 2026): on a small screen, where the tables are stacked and every body
//   cell shows its column name before its content (data-label, „Hinweis: …“), no cell without content is shown, so
//   no column name stands there with nothing behind it (at 390 px, the media query of the small screens holding);
//   on the desktop (1280 px), where the tables are tables, every such cell stays in its row as a table cell. The
//   striker article and its translation have such cells (the column „Hinweis“ / "Note" of five strikers): checked to
//   be there, so that the check does not pass on pages without one only.
//
// One page load per page, the viewport resized from width to width and each width measured in one call. The test sets
// its viewport itself and measures layout only, so it runs in one project (projekte.ts).
import { expect, test, type Page } from '@playwright/test';
import { NUR_MOBIL_HELL } from './projekte';
import { STAPEL } from './schriftgroesse';
import { TABELLEN_SEITEN } from './seitenliste';
import { allesAufklappen } from './tabellen';

/** A small screen, where the tables are stacked, and the desktop, where they are tables. */
const SCHMAL = 390;
const BREIT = 1280;
const HOEHE = 800;
/** Pages with empty body cells in a stacked table, and at least how many each has (the striker table: five notes). */
const MIT_LEEREN: Record<string, number> = { 'blog/striker-worauf-achten/': 5, 'en/blog/buying-a-striker/': 5 };

/**
 * The body cells of the stacked tables without content (no text, no element), as laid out: the column name each
 * carries, its display, and whether it has a box. Also whether the media query of the small screens holds.
 */
const leereZellen = (page: Page) =>
  page.evaluate((stapel) => {
    const leer = [...document.querySelectorAll<HTMLElement>(`${stapel} tbody td`)].filter(
      (td) => (td.textContent ?? '').trim() === '' && td.children.length === 0,
    );
    return {
      schmal: matchMedia('(max-width: 40rem)').matches,
      viewport: document.documentElement.clientWidth,
      zellen: leer.map((td) => ({
        spalte: td.dataset.label ?? '',
        zeile: (td.closest('tr')?.querySelector('th, td')?.textContent ?? '').trim().slice(0, 40),
        anzeige: getComputedStyle(td).display,
        sichtbar: td.getClientRects().length > 0,
      })),
    };
  }, STAPEL);

async function breite(page: Page, b: number) {
  await page.setViewportSize({ width: b, height: HOEHE });
  await page.waitForFunction((w) => document.documentElement.clientWidth === w, b);
}

test.describe('Tables: empty cells', { tag: NUR_MOBIL_HELL }, () => {
  for (const pfad of TABELLEN_SEITEN) {
    test(`/${pfad}: no empty cell shown in the stacked tables at ${SCHMAL} px, every empty cell a table cell at ${BREIT} px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: SCHMAL, height: HOEHE });
      const antwort = await page.goto(pfad);
      expect(antwort?.status(), `/${pfad}: status`).toBe(200);
      await allesAufklappen(page);

      const schmal = await leereZellen(page);
      expect([schmal.viewport, schmal.schmal], 'viewport width, media query of the small screens').toEqual([
        SCHMAL,
        true,
      ]);
      expect(schmal.zellen.length, `empty cells (control)`).toBeGreaterThanOrEqual(MIT_LEEREN[pfad] ?? 0);
      expect(
        schmal.zellen.filter((z) => z.sichtbar || z.anzeige !== 'none'),
        `empty cells shown at ${SCHMAL} px: a column name with nothing behind it`,
      ).toEqual([]);

      await breite(page, BREIT);
      const breit = await leereZellen(page);
      expect(breit.schmal, `media query of the small screens at ${BREIT} px`).toBe(false);
      expect(breit.zellen.length, `empty cells at ${BREIT} px, as at ${SCHMAL} px`).toBe(schmal.zellen.length);
      expect(
        breit.zellen.filter((z) => !z.sichtbar || z.anzeige !== 'table-cell'),
        `empty cells not shown as table cells at ${BREIT} px`,
      ).toEqual([]);
    });
  }
});
