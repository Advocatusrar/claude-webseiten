// The result row "Herkunft der Werte" / "Origin of values" of the age calculator is not in the page while the box above
// it states the rule and that all other values are assumptions (operator's decision of 16 December 2026; the server
// render in every variant: tests/unit/rechner-herkunft.test.ts). Here the script of each language: after the slider
// moves, the result follows (sentence, marked row), the row stays out of the page and no script error occurs, because
// the script still sets the row by name and must cope with its absence. In the same visit the announcement for screen
// readers: since 18 December 2026 (operator's decision) it repeats the sentence of the result and nothing else, no
// supervision. The calculator component and its script are the same on /nach-dem-feuerkurs/ and its English page.
// Layout plays no part: one project only.
import { expect, test } from '@playwright/test';
import { ALLE_ALTER, ALTERSGRUPPEN } from './aufsicht';
import { EIN_PROJEKT } from './projekte';

/** The box states the rule exactly when every group is an assumption and at least one has the rule (the real data). */
const IM_HINWEIS =
  ALTERSGRUPPEN.every((g) => g.status === 'annahme') && ALTERSGRUPPEN.some((g) => g.laenge_status === 'regel');

const SEITEN = [
  { pfad: 'rechner/', zeile: 'Herkunft der Werte', alter: (a: number) => `${a} Jahre` },
  { pfad: 'en/calculators/', zeile: 'Origin of values', alter: (a: number) => `${a} years` },
] as const;

test.describe('age calculator: the origin row after the slider moves', EIN_PROJEKT.de, () => {
  for (const { pfad, zeile, alter } of SEITEN)
    test(`/${pfad}`, async ({ page }) => {
      const fehler: string[] = [];
      page.on('pageerror', (e) => fehler.push(e.message));
      await page.goto(pfad);
      const rechner = page.locator('[data-rechner="alter"]');
      await rechner.locator('#alt-alter').focus();
      await page.keyboard.press('End');
      const hoechstes = ALLE_ALTER.at(-1)!;
      // the script has run: the sentence names the highest age and the last row of the table is marked
      await expect(rechner.locator('[data-feld="satz"]')).toContainText(alter(hoechstes));
      await expect(rechner.locator('tr.aktiv')).toHaveAttribute('data-gruppe', String(ALTERSGRUPPEN.length - 1));
      await expect(rechner.locator('[data-zeile="status"]')).toHaveCount(IM_HINWEIS ? 0 : 1);
      if (IM_HINWEIS) await expect(rechner).not.toContainText(zeile);
      else await expect(rechner.locator('[data-zeile="status"]')).toBeVisible();
      // the announcement (set shortly after the move, emptied seven seconds later) is the sentence, word for word
      const satz = ((await rechner.locator('[data-feld="satz"]').textContent()) ?? '').trim();
      expect(satz, 'sentence of the result').not.toBe('');
      await expect(rechner.locator('[data-ansage]')).toHaveText(satz);
      expect(fehler).toEqual([]);
    });
});
