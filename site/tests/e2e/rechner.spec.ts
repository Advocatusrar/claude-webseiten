// The calculators on their page (/rechner/) react to the sliders, work by keyboard and show a result without
// JavaScript. The English page: comparison-rechner.spec.ts; the page itself: rechner-seite.spec.ts.
import { expect, test } from '@playwright/test';
import { ENTFALLEN, ergebnisSatz, REGLER } from './altersrechner';
import { EIN_PROJEKT } from './projekte';

const ERWACHSENE = REGLER.erwachsene;

test.describe('Lebensdauer-Rechner', () => {
  test('updates the result when a slider moves', async ({ page }) => {
    await page.goto('rechner/');
    const rechner = page.locator('[data-rechner="lebensdauer"]');
    const zuege = rechner.locator('[data-feld="zuege"]');
    const vorher = await zuege.textContent();

    await rechner.locator('#ld-laenge_mm').focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');

    await expect(zuege).not.toHaveText(vorher ?? '');
    await expect(rechner).not.toContainText(/NaN|undefined|Infinity/);
  });

  test('accepts a decimal comma and explains invalid input', async ({ page }) => {
    await page.goto('rechner/');
    const rechner = page.locator('[data-rechner="lebensdauer"]');
    const feld = rechner.locator('#ld-durchmesser_mm-zahl');

    await feld.fill('7,5');
    await expect(rechner.locator('#ld-durchmesser_mm')).toHaveValue('7.5');

    await feld.fill('500');
    await expect(feld).toHaveAttribute('aria-invalid', 'true');
    await expect(rechner.locator('[data-hinweis="durchmesser_mm"]')).toContainText('Außerhalb des Bereichs');
    await expect(rechner).not.toContainText(/NaN|undefined|Infinity/);
  });
});

test.describe('Altersrechner', () => {
  // Since 18 December 2026 the age calculator here covers only ages from 18 (one group): the sentence with the minimum
  // rod length by the operator's rule, no table, no assumption; ages 5 to 17 on "Nach dem Feuerkurs", linked above the
  // slider (nach-dem-feuerkurs.spec.ts). Behaviour only: one project.
  test(
    'follows the slider from 18 to the oldest age with the minimum length of the rule, has no table and announces the sentence',
    EIN_PROJEKT.de,
    async ({ page }) => {
      const fehler: string[] = [];
      page.on('pageerror', (e) => fehler.push(e.message));
      await page.goto('rechner/');
      const rechner = page.locator('[data-rechner="alter"]');
      const regler = rechner.locator('#alt-alter');
      const satz = rechner.locator('[data-feld="satz"]');
      await expect(regler).toHaveValue(String(ERWACHSENE.default));
      await expect(satz).toHaveText(ergebnisSatz(ERWACHSENE.default, 'de'));
      await regler.focus();
      for (const [taste, alter] of [
        ['Home', ERWACHSENE.min],
        ['End', ERWACHSENE.max],
      ] as const) {
        await page.keyboard.press(taste);
        await expect(regler).toHaveAttribute('aria-valuetext', `${alter} Jahre`);
        await expect(satz).toHaveText(ergebnisSatz(alter, 'de'));
      }
      // The announcement for screen readers is the sentence, word for word, nothing else.
      await expect(rechner.locator('[data-ansage]')).toHaveText(ergebnisSatz(ERWACHSENE.max, 'de'));
      await expect(rechner.locator('table, tr[data-gruppe], [data-markierung]')).toHaveCount(0);
      const ergebnis = (await rechner.locator('.ergebnis').textContent()) ?? '';
      for (const { wort, muster } of ENTFALLEN.de) expect(ergebnis, wort).not.toMatch(muster);
      // The way to ages 5 to 17: the link above the slider leads to the age calculator of "Nach dem Feuerkurs".
      await rechner.getByRole('link', { name: 'Nach dem Feuerkurs' }).click();
      await expect(page).toHaveURL(/\/nach-dem-feuerkurs\/#rechner-alter$/);
      await expect(page.locator(':target')).toHaveId('rechner-alter');
      await expect(page.locator('[data-rechner="alter"] #alt-alter')).toHaveAttribute('min', String(REGLER.kinder.min));
      expect(fehler).toEqual([]);
    },
  );
});

test.describe('ohne JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows the default results, the age calculator without a table', async ({ page }) => {
    await page.goto('rechner/');
    await expect(page.locator('[data-rechner="lebensdauer"] [data-feld="zuege"]')).toHaveText(/\d/);
    const alter = page.locator('[data-rechner="alter"]');
    await expect(alter.locator('[data-feld="satz"]')).toHaveText(ergebnisSatz(ERWACHSENE.default, 'de'));
    await expect(alter.locator('table, [data-markierung]')).toHaveCount(0);
  });
});
