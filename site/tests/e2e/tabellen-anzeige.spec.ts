// How the tables of every page with stacked tables (TABELLEN_SEITEN in seitenliste.ts, from the source) show their
// cells, as loaded, every collapsible block opened (allesAufklappen in tabellen.ts):
// - empty cells (M36 of package 2, 31 December 2026): on a small screen, where the tables are stacked and every body
//   cell shows its column name before its content (data-label, „Hinweis: …“), no cell without content is shown, so
//   no column name stands there with nothing behind it (at 390 px, the media query of the small screens holding);
//   on the desktop (1280 px), where the tables are tables, every such cell stays in its row as a table cell. The
//   striker article and its translation have such cells (the column „Hinweis“ / "Note" of five strikers): checked to
//   be there, so that the check does not pass on pages without one only;
// - table titles (M37 of package 2, 31 December 2026): every caption that is shown (not the hidden one of the ranks on
//   the product pages, which have no stacked table), at 390 and at 1280 px, keeps clear of the frame of its table
//   (.tabelle-scroll): its text starts as far from the left inner edge of the frame as the text of the first body cell
//   (to 1 px) and ends no closer to the right inner edge than a cell's padding on that side. Before M37 the caption had
//   no padding at the sides, and a long title touched the frame at 1280 px (the striker table, the tables of the
//   article on the cord). And where a frame scrolls sideways (at 660 px the striker table does, in both languages,
//   checked to), its caption stays readable: wholly inside the frame, clear of both inner edges, as loaded and scrolled
//   to the end.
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
/** A width at which some frames scroll sideways (between 40rem and about 50rem, tabellen-breite.spec.ts). */
const SCROLLBREITE = 660;
/** Pages with a frame that scrolls sideways at SCROLLBREITE (control). */
const SCROLLT = ['blog/striker-worauf-achten/', 'en/blog/buying-a-striker/'];
/** Pages with a caption that is shown (control): every page with stacked tables but these. */
const OHNE_TITEL = [
  'blog/feuerstahl-mit-kindern/',
  'en/blog/ferro-rods-with-children/',
  'en/test-method/',
  'en/useless-knowledge/',
  'testmethode/',
  'unnuetzes-wissen/',
];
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

/**
 * Every caption that is shown (it has a box wider and higher than 1 px), as laid out: the distance of its text (from
 * the left of its leftmost to the right of its rightmost line) to the left and right inner edges of the frame of its
 * table (.tabelle-scroll, else the table), the distance of the text of the first body cell to the left inner edge and
 * the cell's padding on the right; whether the frame scrolls sideways. With ansEnde each frame that scrolls is
 * scrolled to its end before its caption is measured, and back afterwards.
 */
const titelLage = (page: Page, ansEnde = false) =>
  page.evaluate(async (ende) => {
    const titel = [...document.querySelectorAll('caption')].filter((c) => {
      const k = c.getBoundingClientRect();
      return k.width > 1 && k.height > 1 && c.checkVisibility();
    });
    const lagen = [];
    for (const c of titel) {
      const rahmen = (c.closest('.tabelle-scroll') ?? c.closest('table'))!;
      const ueberstand = rahmen.scrollWidth - rahmen.clientWidth;
      if (ende && ueberstand > 0) {
        rahmen.scrollLeft = ueberstand;
        await new Promise(requestAnimationFrame);
      }
      const r = rahmen.getBoundingClientRect();
      const innen = { links: r.left + rahmen.clientLeft, rechts: r.left + rahmen.clientLeft + rahmen.clientWidth };
      const bereich = document.createRange();
      bereich.selectNodeContents(c);
      const zeilen = [...bereich.getClientRects()].filter((z) => z.width > 0);
      const zelle = c.closest('table')!.querySelector<HTMLElement>('tbody th, tbody td');
      const zs = zelle ? getComputedStyle(zelle) : null;
      const zk = zelle?.getBoundingClientRect();
      lagen.push({
        titel: (c.textContent ?? '').trim().slice(0, 40),
        ueberstand,
        links: Math.min(...zeilen.map((z) => z.left)) - innen.links,
        rechts: innen.rechts - Math.max(...zeilen.map((z) => z.right)),
        zelleLinks:
          zk && zs ? zk.left + parseFloat(zs.borderLeftWidth) + parseFloat(zs.paddingLeft) - innen.links : NaN,
        zelleRechts: zs ? parseFloat(zs.paddingRight) : NaN,
      });
      if (ende && ueberstand > 0) rahmen.scrollLeft = 0;
    }
    return lagen;
  }, ansEnde);

/** The captions as titelLage gives them, checked at a width where nothing scrolls: clear of the frame like the cells. */
function pruefeTitel(lagen: Awaited<ReturnType<typeof titelLage>>, pfad: string, wo: string) {
  const zeigen = (l: (typeof lagen)[number]) =>
    `${l.titel}: ${[l.links, l.rechts, l.zelleLinks, l.zelleRechts].map((x) => x.toFixed(1)).join(' / ')} px`;
  expect(lagen.length > 0, `captions shown on /${pfad} ${wo} (control)`).toBe(!OHNE_TITEL.includes(pfad));
  expect(
    lagen.filter((l) => !(Math.abs(l.links - l.zelleLinks) <= 1)).map(zeigen),
    `captions whose text does not start like the cells' ${wo} (caption left / right, cell left / right padding)`,
  ).toEqual([]);
  expect(
    lagen.filter((l) => !(l.rechts >= l.zelleRechts - 1)).map(zeigen),
    `captions closer to the right edge of the frame than a cell's padding ${wo} (caption left / right, cell left / right padding)`,
  ).toEqual([]);
}

async function breite(page: Page, b: number) {
  await page.setViewportSize({ width: b, height: HOEHE });
  await page.waitForFunction((w) => document.documentElement.clientWidth === w, b);
}

test.describe('Tables: empty cells and captions', { tag: NUR_MOBIL_HELL }, () => {
  for (const pfad of TABELLEN_SEITEN) {
    test(`/${pfad}: no empty cell shown in the stacked tables at ${SCHMAL} px, every empty cell a table cell at ${BREIT} px; captions clear of the frame at both, readable in a frame that scrolls at ${SCROLLBREITE} px`, async ({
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
      pruefeTitel(await titelLage(page), pfad, `at ${SCHMAL} px`);

      await breite(page, BREIT);
      const breit = await leereZellen(page);
      expect(breit.schmal, `media query of the small screens at ${BREIT} px`).toBe(false);
      expect(breit.zellen.length, `empty cells at ${BREIT} px, as at ${SCHMAL} px`).toBe(schmal.zellen.length);
      expect(
        breit.zellen.filter((z) => !z.sichtbar || z.anzeige !== 'table-cell'),
        `empty cells not shown as table cells at ${BREIT} px`,
      ).toEqual([]);
      pruefeTitel(await titelLage(page), pfad, `at ${BREIT} px`);

      // Where a frame scrolls sideways: its caption wholly inside it and clear of its edges, as loaded and at the end.
      await breite(page, SCROLLBREITE);
      const [vorn, hinten] = [await titelLage(page), await titelLage(page, true)].map((l) =>
        l.filter((x) => x.ueberstand > 0),
      );
      expect(vorn!.length > 0, `frames with a caption that scroll at ${SCROLLBREITE} px (control)`).toBe(
        SCROLLT.includes(pfad),
      );
      expect(hinten!.length, `the same frames, scrolled to the end`).toBe(vorn!.length);
      for (const [wann, lagen] of [
        ['as loaded', vorn!],
        ['scrolled to the end', hinten!],
      ] as const)
        expect(
          lagen.filter((l) => !(l.links >= 1 && l.rechts >= 1)).map((l) => `${l.titel}: ${l.links} / ${l.rechts} px`),
          `captions not wholly inside their frame that scrolls at ${SCROLLBREITE} px, ${wann} (left / right)`,
        ).toEqual([]);
    });
  }
});
