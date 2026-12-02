// English calculators share the numerical model with German and remain usable without JavaScript.
import { expect, test } from '@playwright/test';
import { NUR_MOBIL_HELL } from './projekte';

test.describe('English comparison calculators', { tag: NUR_MOBIL_HELL }, () => {
  test('matches German numerical results for the same input and explains invalid input', async ({ browser }) => {
    const context = await browser.newContext();
    const de = await context.newPage();
    const en = await context.newPage();
    await de.goto('vergleichstest/');
    await en.goto('en/comparison/');
    const d = de.locator('[data-rechner="lebensdauer"]');
    const e = en.locator('[data-rechner="lebensdauer"]');
    await expect(e.getByRole('heading', { name: 'Rod life: how long does a ferro rod last?' })).toBeVisible();
    await expect(e.getByRole('note')).toContainText('assumptions');
    await d.locator('#ld-durchmesser_mm-zahl').fill('7,5');
    await e.locator('#ld-durchmesser_mm-zahl').fill('7.5');
    await expect(e.locator('#ld-durchmesser_mm')).toHaveValue('7.5');
    await expect(e.locator('#ld-durchmesser_mm')).toHaveAttribute('aria-valuetext', '7.5 mm');
    for (const field of ['zuege', 'zuendungen', 'wochen', 'jahre']) {
      const a = await d.locator(`[data-feld="${field}"]`).textContent();
      const b = await e.locator(`[data-feld="${field}"]`).textContent();
      expect(Number(a?.replaceAll('.', '').replace(',', '.')), field).toBe(Number(b?.replaceAll(',', '')));
    }
    await e.locator('#ld-durchmesser_mm-zahl').fill('500');
    await expect(e.locator('#ld-durchmesser_mm-zahl')).toHaveAttribute('aria-invalid', 'true');
    await expect(e.locator('[data-hinweis="durchmesser_mm"]')).toContainText('Outside the range');
    await expect(e).not.toContainText(/NaN|undefined|Infinity/);
    await context.close();
  });

  test('keyboard input updates the age result, supervision and accessible status', async ({ page }) => {
    await page.goto('en/comparison/');
    const age = page.locator('[data-rechner="alter"]');
    const slider = age.locator('#alt-alter');
    await expect(slider).toHaveAccessibleName('Age');
    await slider.focus();
    await page.keyboard.press('Home');
    await expect(slider).toHaveAttribute('aria-valuetext', '5 years');
    await expect(age.locator('[data-feld="satz"]')).toContainText('Provisional guide value');
    await expect(age.locator('[data-feld="aufsicht"]')).toContainText('adult');
    await page.keyboard.press('End');
    await expect(slider).toHaveAttribute('aria-valuetext', '80 years');
    await expect(age.locator('tr.aktiv')).toHaveCount(1);
    await expect(age.locator('[data-feld="aufsicht"]')).toHaveText('None.');
    await expect(age.locator('[data-ansage]')).toContainText('80 years');
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('renders both default results, assumptions and age table', async ({ page }) => {
      await page.goto('en/comparison/');
      const life = page.locator('[data-rechner="lebensdauer"]');
      const age = page.locator('[data-rechner="alter"]');
      await expect(life.locator('[data-feld="zuege"]')).toHaveText(/\d/);
      await expect(life.locator('[data-feld="satz"]')).toContainText('provisional assumptions');
      await expect(age.locator('[data-feld="satz"]')).toContainText('Provisional guide value');
      await expect(age.locator('table tbody tr')).toHaveCount(4);
      await expect(age.locator('tr.aktiv')).toHaveCount(1);
    });
  });
});
