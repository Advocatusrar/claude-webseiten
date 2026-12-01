// The main navigation in the site header with larger type on narrow screens (WCAG 1.4.4 and 1.4.10): no entry is
// broken in the middle of a word and none is cut off. Reported bug: at 360 px with html { font-size: 150% }
// "Vergleichstest" showed as "Vergleichst/est" on two lines. Because of body { overflow-wrap: break-word } a word can
// break inside its link without making scrollWidth larger than clientWidth, so the lines of every word are read from
// the boxes of its characters (Range.getClientRects()): a word may only go on in the next line after a visible hyphen,
// a hyphen in the text or one the browser draws at the break (soft hyphen, hyphens: auto). German pages have four
// entries, English pages (so far) only "Basecamp"; the pages include an entry marked aria-current="page" (filled, with
// a ring) and one marked aria-current="true" (an article inside the blog). Two ways to get larger type, see
// schriftgroesse.ts; with the browser setting 30rem is 720 px, so 640 px still gets the narrow layout. At the default
// font size the navigation looks as before: on narrow screens an even 2 × 2 grid (a lone entry spans the whole row), on
// wide screens one row.
import { expect, test, type Page } from '@playwright/test';
import { STARTSEITEN, type Sprache } from './hilfen';
import { GROSSE_WURZEL, VERGROESSERUNGEN } from './schriftgroesse';

const BREITEN = [320, 360, 390, 640];

/** Entries the navigation must have in each language (written out, not read from src/lib/ui.ts). */
const EINTRAEGE: Record<Sprache, string[]> = {
  de: ['Basecamp', 'Vergleichstest', 'Blog', 'Kontakt'],
  en: ['Basecamp'],
};

/** Pages with their language and the entry marked with aria-current (if any). */
const SEITEN: { pfad: string; sprache: Sprache; aktuell?: { text: string; wert: 'page' | 'true' } }[] = [
  { pfad: STARTSEITEN.de, sprache: 'de', aktuell: { text: 'Basecamp', wert: 'page' } },
  { pfad: 'vergleichstest/', sprache: 'de', aktuell: { text: 'Vergleichstest', wert: 'page' } },
  { pfad: 'blog/feuerstahl-mit-kindern/', sprache: 'de', aktuell: { text: 'Blog', wert: 'true' } },
  { pfad: 'kontakt/', sprache: 'de', aktuell: { text: 'Kontakt', wert: 'page' } },
  { pfad: STARTSEITEN.en, sprache: 'en', aktuell: { text: 'Basecamp', wert: 'page' } },
  { pfad: 'en/privacy/', sprache: 'en' },
];

async function laden(page: Page, pfad: string) {
  const antwort = await page.goto(pfad);
  expect(antwort?.status(), `/${pfad}`).toBe(200);
}

/**
 * Every link of the main navigation: its text, box, scroll and client width, the words broken across lines without a
 * visible hyphen and the characters outside the link or the viewport.
 */
function vermessen(page: Page) {
  return page.locator('.site-header .site-nav').evaluate((nav) => {
    const viewport = document.documentElement.clientWidth;
    // A hyphen in the text: hyphen-minus, hyphen, soft hyphen.
    const BINDESTRICHE = /[\u002d\u2010\u00ad]/;
    const mitte = (k: DOMRect) => k.top + k.height / 2;
    const eintraege = [...nav.querySelectorAll('a')].map((a) => {
      const r = a.getBoundingClientRect();
      const stil = getComputedStyle(a);
      // Characters of the link in reading order, across text nodes, with their boxes of non-zero width (an unbroken
      // soft hyphen has none). Chromium reports the hyphen it draws at a break (soft hyphen or hyphens: auto) as an
      // extra box of the characters on either side, so the character that starts the next line then also has a box on
      // the line before; a break by overflow-wrap draws no hyphen and gives no such box. The last box of a character
      // is the one on the line it belongs to (or the drawn hyphen right after it on the same line).
      const zeichen: { z: string; k: DOMRect[] }[] = [];
      const gang = document.createTreeWalker(a, NodeFilter.SHOW_TEXT);
      for (let knoten = gang.nextNode() as Text | null; knoten; knoten = gang.nextNode() as Text | null) {
        let i = 0;
        for (const z of knoten.data) {
          const bereich = document.createRange();
          bereich.setStart(knoten, i);
          bereich.setEnd(knoten, i + z.length);
          zeichen.push({ z, k: [...bereich.getClientRects()].filter((b) => b.width > 0) });
          i += z.length;
        }
      }
      // Line of each visible character: a new line starts when a character sits more than half a box lower.
      const zeilen: (number | undefined)[] = [];
      let zeile = 0;
      let vorher: DOMRect | undefined;
      for (const { k } of zeichen) {
        const eigen = k.at(-1);
        if (!eigen) {
          zeilen.push(undefined);
          continue;
        }
        if (vorher && mitte(eigen) - mitte(vorher) > vorher.height / 2) zeile++;
        zeilen.push(zeile);
        vorher = eigen;
      }
      const gebrochen: string[] = [];
      const raus: string[] = [];
      let wortAnfang = 0;
      for (let i = 0; i <= zeichen.length; i++) {
        if (i < zeichen.length && !/\s/.test(zeichen[i].z)) continue;
        const wort = zeichen.slice(wortAnfang, i);
        const wortZeilen = zeilen.slice(wortAnfang, i);
        const text = wort.map((w) => w.z).join('');
        let letztes = -1;
        for (let j = 0; j < wort.length; j++) {
          if (wortZeilen[j] === undefined) continue;
          if (letztes >= 0 && wortZeilen[j]! > wortZeilen[letztes]!) {
            const imText = BINDESTRICHE.test(
              wort
                .slice(letztes, j)
                .map((w) => w.z)
                .join(''),
            );
            const eigen = wort[j].k.at(-1)!;
            const gezeichnet = wort[j].k.some((b) => mitte(eigen) - mitte(b) > eigen.height / 2);
            if (!imText && !gezeichnet) {
              const vorn = wort
                .slice(0, letztes + 1)
                .map((w) => w.z)
                .join('');
              gebrochen.push(`"${text}" broken after "${vorn}" without a hyphen (hyphens: ${stil.hyphens})`);
            }
          }
          letztes = j;
        }
        for (const { z, k } of wort) {
          for (const b of k) {
            if (b.left < Math.max(r.left, 0) - 0.5 || b.right > Math.min(r.right, viewport) + 0.5) {
              raus.push(
                `"${z}" of "${text}" ${b.left.toFixed(1)} to ${b.right.toFixed(1)} px, link ${r.left.toFixed(1)} to ${r.right.toFixed(1)} px, viewport ${viewport} px`,
              );
            }
          }
        }
        wortAnfang = i + 1;
      }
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
        gebrochen,
        raus,
      };
    });
    const liste = nav.querySelector('ul')!.getBoundingClientRect();
    return {
      viewport,
      wurzel: parseFloat(getComputedStyle(document.documentElement).fontSize),
      lang: document.documentElement.lang,
      navScrollWidth: nav.scrollWidth,
      navClientWidth: nav.clientWidth,
      listenBreite: liste.width,
      eintraege,
    };
  });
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

/** Entries of the navigation grouped into rows by the top edge of their link. */
function reihen(eintraege: { text: string; oben: number }[]): string[][] {
  const nachOben = new Map<number, string[]>();
  for (const e of eintraege) {
    const oben = [...nachOben.keys()].find((o) => Math.abs(o - e.oben) < 2) ?? e.oben;
    nachOben.set(oben, [...(nachOben.get(oben) ?? []), e.text]);
  }
  return [...nachOben.entries()].sort(([a], [b]) => a - b).map(([, texte]) => texte);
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

    test(`English pages: the lone entry spans the whole row at ${breite} px width`, async ({ page }) => {
      await page.setViewportSize({ width: breite, height: 800 });
      await laden(page, STARTSEITEN.en);
      const lage = await vermessen(page);
      expect(lage.wurzel, 'root font size').toBe(16);
      expect(lage.eintraege.map((e) => e.text)).toEqual(EINTRAEGE.en);
      expect(lage.eintraege[0].breite, 'width of the entry').toBeCloseTo(lage.listenBreite, 0);
    });
  }

  test('German pages: one row at 1280 px width', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await laden(page, STARTSEITEN.de);
    const lage = await vermessen(page);
    expect(reihen(lage.eintraege), 'rows').toEqual([EINTRAEGE.de]);
  });
});
