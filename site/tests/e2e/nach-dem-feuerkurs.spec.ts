// The age calculator on the page for parents after the fire-lighting course (/nach-dem-feuerkurs/,
// /en/after-the-fire-lighting-course/) works there as on the calculators page: the script of the calculator is
// delivered with the page and answers the slider. The page itself (H1, trail, JSON-LD, links, wording, the calculator
// once with unique ids) is checked in tests/unit/nach-dem-feuerkurs.test.ts; hreflang, switcher, sitemap, axe and "no
// horizontal scrolling" for every page in sprachen.spec.ts and seiten.spec.ts. Behaviour only, no layout: one project.
import { expect, test } from '@playwright/test';
import { NUR_MOBIL_HELL } from './projekte';

const SEITEN = ['nach-dem-feuerkurs/', 'en/after-the-fire-lighting-course/'];

test(
  'the age calculator on the page after the fire-lighting course answers the slider, German and English',
  { tag: NUR_MOBIL_HELL },
  async ({ page }) => {
    for (const pfad of SEITEN) {
      await test.step(pfad, async () => {
        const fehler: string[] = [];
        page.removeAllListeners('pageerror');
        page.on('pageerror', (e) => fehler.push(e.message));
        await page.goto(pfad);
        const rechner = page.locator('[data-rechner="alter"]');
        await expect(rechner).toHaveCount(1);
        const satz = rechner.locator('[data-feld="satz"]');
        const vorher = ((await satz.textContent()) ?? '').trim();
        expect(vorher, 'result shown without moving the slider').not.toBe('');
        // to the oldest age group: the result changes and the last row of the age table is marked
        await rechner.locator('#alt-alter').focus();
        await page.keyboard.press('End');
        await expect(satz).not.toHaveText(vorher);
        await expect(rechner.locator('tbody tr.aktiv')).toHaveCount(1);
        await expect(rechner.locator('tbody tr').last()).toHaveClass(/(?:^|\s)aktiv(?:\s|$)/);
        await expect(rechner).not.toContainText(/NaN|undefined|Infinity/);
        expect(fehler).toEqual([]);
      });
    }
  },
);
