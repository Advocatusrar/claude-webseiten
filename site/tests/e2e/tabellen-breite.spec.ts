// The measurement table of the striker article (five columns) on wide screens, in German and, since 6 December 2026, in
// its English version (buying-a-striker, other words in the cells and headings). Its frame (.tabelle-scroll) scrolled
// sideways on the desktop: the text column is 70ch, and with a page font of narrow letters (Arial and the like) that is
// narrower than the cells need, whose padding and one-line headings do not shrink with ch. Measured without the rule
// in global.css (article > .prose > .tabelle-scroll with four or more columns may be wider than the text column, up
// to 56rem, centred on it): 24 px of scrolling in Liberation Sans and 18 px in DejaVu Sans at 1024, 1280 and 1920 px
// (4 December 2026). Since 2 January 2027 (operator) the table stands folded in the block „Alle elf Striker als
// Tabelle“ / "All eleven strikers as a table" (details.aufklapp, its content in .aufklapp-inhalt), opened here by a
// click on its summary; the block's border and side padding make the room for the table narrower still. So with a
// narrow fallback font (Liberation Sans, the widths of Arial) and a wide one (DejaVu Sans, BREITE_SCHRIFT, the font of
// the CI) forced as the page font, each checked to be the font drawn and skipped where it is not installed (as
// ersatzschriften-funken.spec.ts and tabellen-schriftgroesse.spec.ts do), at 1024, 1280 and 1920 px: the frame does
// not scroll (scrollWidth <= clientWidth), frame and table lie inside the viewport, the page does not scroll sideways,
// and the frame is centred on the text column (.prose) and at least as wide as the content box of its block. At 375 px
// nothing may be wider than the block: the stacked table spans the block's inner width (it bleeds over the block's
// side padding, global.css) and the page does not scroll sideways. Not checked: from 40rem to about 50rem (MITTEL) the
// table may still scroll inside its frame, which the rule allows (it keeps 2rem from the edges of the window).
// The title of the table (caption, M37 of package 2; the rule for a caption in a collapsible block in global.css of
// 2 January 2027, the block's border and padding taken off its maximum width): at every width measured, 375, MITTEL and
// the wide ones, its text lies wholly inside the inner edges of the frame, at least 1 px from each (tabellen-anzeige.spec
// .ts asks the same at 660 px in the default font), as loaded and, where the frame scrolls, scrolled to its end, so no
// part of the title is cut off by the frame.
//
// One page load per page and font, the viewport resized from width to width and each width measured in one call. The
// test sets width and height itself and measures layout only, so it runs in one project (projekte.ts).
import { expect, test } from '@playwright/test';
import { schriftenDesTexts } from './hero-funken';
import { NUR_DESKTOP_DUNKEL } from './projekte';
import { BREITE_SCHRIFT, HOEHE, seitenschrift } from './schriftgroesse';

/**
 * The article in both languages: the start of the caption of its measurement table („Tabelle:“ or „Table:“) and the
 * summary of the collapsible block it stands in (operator, 2 January 2027).
 */
const SEITEN = [
  {
    pfad: 'blog/striker-worauf-achten/',
    titel: 'Kanten und Griff an elf Strikern',
    klappe: 'Alle elf Striker als Tabelle',
  },
  {
    pfad: 'en/blog/buying-a-striker/',
    titel: 'Edges and handle on eleven strikers',
    klappe: 'All eleven strikers as a table',
  },
];
/** The collapsible blocks of the article text, and the frames of the tables in them. */
const BLOCK = 'article > .prose > details.aufklapp';
const RAHMEN = `${BLOCK} > .aufklapp-inhalt > .tabelle-scroll`;
/** Widths at which the table must not scroll. */
const BREIT = [1024, 1280, 1920];
/** Widths between 40rem and about 50rem, where the table may scroll inside its frame (its title must not be cut off). */
const MITTEL = [660, 720, 800];
/** A small screen, where the rule must not widen anything. */
const SCHMAL = 375;
/** A fallback font with narrow letters (metrics of Arial) and the widest (hero-funken.ts, RUECKFALL). */
const SCHRIFTEN = ['Liberation Sans', BREITE_SCHRIFT];
/** Tolerance for sub-pixel layout, in px. */
const TOLERANZ = 0.5;

/** Everything measured at one width, in one call: pass it to evaluate() on the frame. */
async function messen(rahmen: Element) {
  const root = document.documentElement;
  const kasten = (el: Element) => {
    const k = el.getBoundingClientRect();
    return { links: k.left, rechts: k.right, breite: k.width };
  };
  /** The inner box of an element (inside its border), and its content box (inside its padding too). */
  const innen = (el: Element) => {
    const k = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    const links = k.left + el.clientLeft;
    return {
      links,
      rechts: links + el.clientWidth,
      breite: el.clientWidth,
      inhalt: el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight),
    };
  };
  /** The text of the caption from its leftmost to its rightmost line, against the inner edges of the frame. */
  const titel = () => {
    const bereich = document.createRange();
    bereich.selectNodeContents(rahmen.querySelector('caption')!);
    const zeilen = [...bereich.getClientRects()].filter((z) => z.width > 0);
    const r = innen(rahmen);
    return {
      links: Math.min(...zeilen.map((z) => z.left)) - r.links,
      rechts: r.rechts - Math.max(...zeilen.map((z) => z.right)),
    };
  };
  const ueberstand = rahmen.scrollWidth - rahmen.clientWidth;
  const vorn = titel();
  let hinten = vorn;
  if (ueberstand > 0) {
    rahmen.scrollLeft = ueberstand;
    await new Promise(requestAnimationFrame);
    hinten = titel();
    rahmen.scrollLeft = 0;
  }
  const block = rahmen.closest('details')!;
  return {
    viewport: root.clientWidth,
    /** How far the page scrolls sideways, in px. */
    seite: root.scrollWidth - root.clientWidth,
    /** How far the frame scrolls sideways, in px. */
    ueberstand,
    spalten: rahmen.querySelectorAll('thead th').length,
    rahmen: kasten(rahmen),
    tabelle: kasten(rahmen.querySelector('table')!),
    /** The text column of the article. */
    spalte: kasten(rahmen.closest('.prose')!),
    /** The inner box of the collapsible block (inside its border), and the content box of the frame's parent. */
    block: innen(block),
    inhalt: innen(rahmen.parentElement!).inhalt,
    /** The title of the table as loaded and scrolled to the end of the frame (the same where it does not scroll). */
    titel: { vorn, hinten },
  };
}

test.describe('Measurement table of the striker article on wide screens', { tag: NUR_DESKTOP_DUNKEL }, () => {
  for (const { pfad, titel, klappe } of SEITEN)
    for (const schrift of SCHRIFTEN) {
      test(`/${pfad} in ${schrift}: in its collapsible block it does not scroll sideways at ${BREIT.join(', ')} px, nor the page, also not at ${MITTEL.join(', ')} and ${SCHMAL} px; its title never cut off`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: BREIT[0], height: HOEHE });
        const antwort = await page.goto(pfad);
        expect(antwort?.status(), `/${pfad}: status`).toBe(200);
        // the block of the table, closed as delivered, opened as a reader does
        const block = page.locator(BLOCK).filter({ has: page.locator('summary', { hasText: klappe }) });
        await expect(block, `the block „${klappe}“`).toHaveCount(1);
        await expect(block, `„${klappe}“ closed as delivered`).not.toHaveAttribute('open');
        await block.locator('summary').click();
        await expect(block, `„${klappe}“ open`).toHaveAttribute('open');
        await seitenschrift(page, schrift);
        const benutzt = await schriftenDesTexts(page, [`${RAHMEN} th`, `${RAHMEN} td`]);
        expect(benutzt.length, 'fonts of the table').toBeGreaterThan(0);
        test.skip(
          !benutzt.every((f) => f.startsWith(`${schrift} (`)),
          `${schrift} is not installed (${benutzt.join(', ')})`,
        );
        const rahmen = block.locator('.tabelle-scroll').filter({ has: page.locator('caption', { hasText: titel }) });
        await expect(rahmen, `frame of the table „${titel}“ in „${klappe}“`).toHaveCount(1);

        for (const breite of [...BREIT, ...MITTEL, SCHMAL]) {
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
            for (const [wann, t] of [
              ['as loaded', m.titel.vorn],
              ['scrolled to the end', m.titel.hinten],
            ] as const)
              expect
                .soft(
                  { links: t.links >= 1, rechts: t.rechts >= 1 },
                  `title of the table wholly inside its frame, ${wann} (${t.links.toFixed(1)} / ${t.rechts.toFixed(1)} px from the left / right inner edge); ${lage}`,
                )
                .toEqual({ links: true, rechts: true });
            if (breite === SCHMAL) {
              // nothing wider than the block: the stacked table spans its inner width
              expect
                .soft(m.rahmen.breite, `width of the frame against the inner width of the block; ${lage}`)
                .toBeCloseTo(m.block.breite, 0);
              return;
            }
            if (MITTEL.includes(breite)) return;
            expect.soft(m.ueberstand, `sideways scrolling of the frame in px; ${lage}`).toBeLessThanOrEqual(0);
            expect.soft(m.tabelle.links, `left edge of the table; ${lage}`).toBeGreaterThanOrEqual(-TOLERANZ);
            expect.soft(m.tabelle.rechts, `right edge of the table; ${lage}`).toBeLessThanOrEqual(breite + TOLERANZ);
            // at least as wide as the room the block gives it, centred on the text column
            expect
              .soft(m.rahmen.breite, `width of the frame against the content box of its block; ${lage}`)
              .toBeGreaterThanOrEqual(m.inhalt - TOLERANZ);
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
