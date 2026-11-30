// Every target group page has a meta description of at most 160 characters that ends with a
// complete sentence (punctuation at the end, no word cut off). The built pages are checked here;
// the limits with synthetic texts are in tests/unit/zielgruppen-beschreibung.test.ts.
import { expect, test } from '@playwright/test';

const IDS = [
  'einsteiger',
  'outdoor',
  'bushcraft',
  'selbstversorger',
  'survival',
  'eltern-kinder',
  'linkshaender',
  'hersteller',
];

/** Ends a sentence: . ! or ?, optionally followed by a closing quote or parenthesis. */
const SATZENDE = /[.!?][“”‘’»«)"']?$/u;

test.describe('Zielgruppen: Meta-Description', () => {
  for (const id of IDS) {
    test(`${id}: at most 160 characters and ends with a complete sentence`, async ({ page }) => {
      const antwort = await page.goto(`blog/zielgruppe/${id}/`);
      expect(antwort?.status()).toBe(200);
      const meta = page.locator('meta[name="description"]');
      await expect(meta).toHaveCount(1);
      const beschreibung = ((await meta.getAttribute('content')) ?? '').trim();

      expect([...beschreibung].length, beschreibung).toBeGreaterThan(0);
      expect([...beschreibung].length, beschreibung).toBeLessThanOrEqual(160);
      expect(beschreibung, 'endet mit einem Satzzeichen').toMatch(SATZENDE);
    });
  }
});
