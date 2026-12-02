// English calculator controls with doubled text at narrow widths, including validation messages.
// Runs in both projects: it measures layout, and projekt-gleich.spec.ts, which would allow one project (projekte.ts),
// compares only the start page hero, not the comparison page.
import { expect, test } from '@playwright/test';

test.describe('English calculators with 200% text', () => {
  for (const width of [320, 360]) {
    test(`controls and selection fit at ${width}px, including invalid input`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('en/comparison/');
      await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
      await page.evaluate(async () => document.fonts.ready);
      const controls = page.locator('[data-rechner] input[data-zahl]');
      await expect(controls).toHaveCount(5);
      await controls.evaluateAll((fields) => {
        for (const field of fields as HTMLInputElement[]) {
          const range = field.closest('.regler')?.querySelector<HTMLInputElement>('input[type=range]');
          if (!range) throw new Error(`Missing slider for ${field.id}`);
          field.value = String(Number(range.max) * 10);
          field.dispatchEvent(new Event('input', { bubbles: true }));
        }
      });
      for (const field of await controls.all()) await expect(field).toHaveAttribute('aria-invalid', 'true');
      for (const hint of await page.locator('[data-rechner] [data-hinweis]').all())
        await expect(hint).toContainText('Outside the range');
      const age = page.locator('[data-rechner="alter"]');
      await expect(age.getByRole('group', { name: 'Handedness (optional)' })).toBeVisible();
      await expect(age.locator('[data-markierung]:visible')).toContainText('Your selection');
      const box = await page.evaluate(() => {
        const viewport = document.documentElement.clientWidth;
        const selectors =
          '[data-rechner], [data-rechner] .regler-wert, [data-rechner] fieldset, [data-rechner] legend, [data-rechner] [data-hinweis]';
        const outside = [...document.querySelectorAll<HTMLElement>(selectors)]
          .filter((e) => e.getBoundingClientRect().width > 0)
          .map((e) => ({
            name: `${e.tagName}.${e.className}`,
            left: e.getBoundingClientRect().left,
            right: e.getBoundingClientRect().right,
          }))
          .filter((r) => r.left < -0.5 || r.right > viewport + 0.5);
        const mark = document.querySelector<HTMLElement>('[data-markierung]:not([hidden])')!;
        const rect = mark.getBoundingClientRect();
        const cell = mark.closest('td, th')!.getBoundingClientRect();
        return {
          viewport,
          scrollWidth: document.documentElement.scrollWidth,
          font: getComputedStyle(document.documentElement).fontSize,
          outside,
          selectionFitsCell: rect.left >= cell.left - 0.5 && rect.right <= cell.right + 0.5,
        };
      });
      expect(box.font).toBe('32px');
      expect(box.scrollWidth).toBe(box.viewport);
      expect(box.outside).toEqual([]);
      expect(box.selectionFitsCell).toBe(true);
      const slider = age.getByRole('slider', { name: 'Age' });
      await slider.focus();
      await page.keyboard.press('End');
      await expect(slider).toHaveValue('80');
      await expect(slider).toHaveAttribute('aria-valuetext', '80 years');
    });
  }
});
