// Every page the site delivers, with larger type on narrow screens (WCAG 1.4.4 and 1.4.10): the page does not scroll
// sideways, no visible element and no character reaches outside the viewport, and no text is cut off by an ancestor
// that clips its overflow. Horizontal scroll areas (.tabelle-scroll) may scroll, but only inside the viewport, and an
// area that really scrolls must take the keyboard focus. The net under the targeted specs for the navigation
// (nav-schriftgroesse.spec.ts) and the calculators (rechner-schriftgroesse.spec.ts): three such faults were found one
// after the other, each by chance, and this spec looks at every page instead. Widths BREITEN_ALLE_SEITEN (320 and
// 360 px), each with the default font size and with both ways to get larger type (schriftgroesse.ts). What counts as
// visible, clipped or a scroll area: ueberlauf.ts.
//
// One test per page and type size, so the time grows with the number of pages in small steps that the shards of the
// CI share. The pages come from the source (seitenliste.ts), so new pages and articles are checked without a list to
// keep; the first test checks against the crawler (crawl.ts: every sitemap page in both languages, every other page
// the site links to and the 404 page) that they are exactly the pages the site delivers. The second does the same for
// the pages with stacked tables (TABELLEN_SEITEN) and those with the cards of the sets (KARTEN), which
// tabellen-schriftgroesse.spec.ts checks at twice the size.
//
// Not checked on purpose: breaks in the middle of a word. Long compounds in running text, such as
// "Datenverarbeitungsvereinbarung", have to break at 320 px with large type, and hyphenation depends on dictionaries the
// test browser may not have. The controls are checked for that by the targeted specs.
//
// Both start pages also at twice the normal size (VERDOPPELUNGEN) at STARTSEITEN_DOPPELT.breiten (320 px), with the
// same checks: they set the most short pieces side by side (proof strip numbers, target group chips with "(noch keine
// Artikel)"). Kept as a guard against a reported bug in the target group cards that the redesign of 11 December 2026
// removed: "Noch keine Artikel" did not wrap and the page scrolled sideways.
//
// The tests set their own viewport and measure layout only, so they run in one project (SCHMAL_GROSS in projekte.ts),
// and projekt-gleich.spec.ts checks every page at these widths and type sizes for the same layout in both.
import { expect, type Page } from '@playwright/test';
import { htmlSeiten, test } from './crawl';
import { ohneBasisPfad, spracheAusPfad } from './hilfen';
import { SCHMAL_GROSS } from './projekte';
import {
  BREITEN_ALLE_SEITEN,
  KARTEN,
  laden,
  SCHRIFTEN,
  STARTSEITEN_DOPPELT,
  VERDOPPELUNGEN,
  type Vergroesserung,
} from './schriftgroesse';
import { ALLE_SEITEN, TABELLEN_SEITEN } from './seitenliste';
import { seitenlage } from './ueberlauf';

const nachPfad = <T extends { pfad: string }>(a: T, b: T) => (a.pfad < b.pfad ? -1 : a.pfad > b.pfad ? 1 : 0);

test(
  'the pages checked are exactly the HTML pages the site delivers, with their status',
  SCHMAL_GROSS,
  async ({ crawl, baseURL }) => {
    const ohneBasis = (adresse: string) => ohneBasisPfad(adresse, baseURL!);
    const geliefert = htmlSeiten(crawl)
      .map((a) => ({ pfad: ohneBasis(a.url), status: a.status }))
      .sort(nachPfad);
    expect(
      ALLE_SEITEN.map(({ pfad, status }) => ({ pfad, status })),
      'pages from src/ (seitenliste.ts) and pages from the crawler',
    ).toEqual(geliefert);

    // Control: every sitemap page, pages in both languages and the 404 page are among the pages checked.
    const pfade = new Set(ALLE_SEITEN.map((s) => s.pfad));
    expect(
      crawl.sitemap.map(ohneBasis).filter((p) => !pfade.has(p)),
      'sitemap pages not checked',
    ).toEqual([]);
    expect(crawl.sitemap.length, 'sitemap pages').toBeGreaterThan(5);
    expect(pfade.has(ohneBasis(crawl.unbekannt)), '404 page checked').toBe(true);
    expect([...new Set([...pfade].map((p) => spracheAusPfad(p)))].sort(), 'languages checked').toEqual(['de', 'en']);
  },
);

/** An element with both classes of a stacked table area (STAPEL in schriftgroesse.ts) in delivered HTML. */
function hatStapel(html: string): boolean {
  return [...html.matchAll(/<[a-z][^>]*?\sclass\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].some((m) => {
    const klassen = (m[1] ?? m[2]).split(/\s+/);
    return klassen.includes('tabelle-scroll') && klassen.includes('tabelle-stapel');
  });
}

test(
  'the pages with stacked tables found in src/ are exactly the HTML pages the site delivers with stacked tables; the same for the cards of the sets',
  SCHMAL_GROSS,
  async ({ crawl, baseURL }) => {
    const geliefert = htmlSeiten(crawl)
      .filter((a) => hatStapel(a.text ?? ''))
      .map((a) => ohneBasisPfad(a.url, baseURL!))
      .sort();
    expect([...TABELLEN_SEITEN], 'pages with stacked tables from src/ (seitenliste.ts) and from the crawler').toEqual(
      geliefert,
    );
    // Control: the stacked tables of the calculators (in their closed collapsible blocks) are found in the delivered
    // HTML.
    expect(geliefert, 'pages with stacked tables from the crawler').toContain('rechner/');
    // The cards of the sets (KARTEN in schriftgroesse.ts), which tabellen-schriftgroesse.spec.ts checks the same way:
    // exactly on the pages the site delivers with them.
    const mitKarten = htmlSeiten(crawl)
      .filter((a) => /<ul\b[^>]*\sclass="set-karten"/.test(a.text ?? ''))
      .map((a) => ohneBasisPfad(a.url, baseURL!))
      .sort();
    expect([...KARTEN.seiten].sort(), 'pages with the cards of the sets in KARTEN and from the crawler').toEqual(
      mitKarten,
    );
  },
);

/** One page load per width with the checks of every page: no sideways scrolling, nothing outside, nothing cut off. */
async function pruefen(
  page: Page,
  seite: { pfad: string; status: number },
  schrift: Vergroesserung,
  breiten: readonly number[],
) {
  for (const breite of breiten) {
    const wo = `/${seite.pfad} at ${breite} px with ${schrift.name}`;
    await test.step(`${breite} px width`, async () => {
      await laden(page, schrift, { pfad: seite.pfad, breite, status: seite.status });
      const l = await page.evaluate(seitenlage, {});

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
}

for (const seite of ALLE_SEITEN) {
  test.describe(`/${seite.pfad}`, SCHMAL_GROSS, () => {
    for (const schrift of SCHRIFTEN) {
      test(`with ${schrift.name}: no sideways scrolling, nothing outside the viewport, no text cut off at ${BREITEN_ALLE_SEITEN.join(' and ')} px width`, async ({
        page,
      }) => {
        await pruefen(page, seite, schrift, BREITEN_ALLE_SEITEN);
      });
    }
    if (!(STARTSEITEN_DOPPELT.seiten as readonly string[]).includes(seite.pfad)) return;
    for (const schrift of VERDOPPELUNGEN) {
      test(`with ${schrift.name}: no sideways scrolling, nothing outside the viewport, no text cut off at ${STARTSEITEN_DOPPELT.breiten.join(' and ')} px width`, async ({
        page,
      }) => {
        await pruefen(page, seite, schrift, STARTSEITEN_DOPPELT.breiten);
      });
    }
  });
}
