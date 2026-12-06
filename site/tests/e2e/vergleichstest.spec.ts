// The comparison page shows intro, test status, calculators, products and test method in this order. The calculators
// have a page of their own (/rechner/) since 6 December 2026: the section of the comparison page is a short pointer to
// it, and the old anchor #rechner still lands there. The meta description names what the page has. The calculators
// page and the links to it from other pages: rechner-seite.spec.ts.
import { expect, test } from '@playwright/test';

// "So teste ich": the site speaks in the first person of the operator (decision 4 in docs/zieldefinition.md).
const REIHENFOLGE = ['Einleitung', 'Stand der Tests', 'Rechner', 'Produkte im Vergleich', 'So teste ich'];

test.describe('Vergleichstest', () => {
  test('shows intro, test status, calculators, products and test method in this order', async ({ page }) => {
    await page.goto('vergleichstest/');

    const bloecke = await page.evaluate(() => {
      const namen: string[] = [];
      // the title, the lead and its photo may stand together in a head block (.seiten-kopf-bild): one block, the intro
      const h1 = document.querySelector('main h1');
      const kopf = h1?.parentElement?.matches('.seiten-kopf-bild') ? h1.parentElement : null;
      for (let el = kopf ?? h1?.nextElementSibling; el; el = el.nextElementSibling) {
        if (el.querySelector(':scope > p.lead, :scope > .prose > p.lead')) namen.push('Einleitung');
        else if (el.matches('aside')) namen.push(el.getAttribute('aria-label') ?? 'aside');
        else if (el.matches('section')) namen.push(el.querySelector(':scope > h2')?.textContent?.trim() ?? 'section');
        else namen.push(el.tagName.toLowerCase());
      }
      return namen;
    });
    expect(bloecke).toEqual(REIHENFOLGE);

    // The visual order matches the document order (no CSS reordering).
    const teile = [
      page.locator('main p.lead'),
      page.locator('main aside[aria-label="Stand der Tests"]'),
      ...REIHENFOLGE.slice(2).map((titel) =>
        page.locator('main section').filter({ has: page.getByRole('heading', { level: 2, name: titel, exact: true }) }),
      ),
    ];
    const oben: number[] = [];
    for (const teil of teile) {
      await expect(teil).toHaveCount(1);
      oben.push((await teil.boundingBox())?.y ?? NaN);
    }
    for (let i = 1; i < oben.length; i++) expect(oben[i], REIHENFOLGE[i]).toBeGreaterThan(oben[i - 1]);
  });

  test('the old anchor #rechner still lands on the section of the calculators, whose link leads to their page', async ({
    page,
  }) => {
    await page.goto('vergleichstest/#rechner');
    const ziel = page.locator('#rechner');

    await expect(ziel).toHaveCount(1);
    await expect(ziel).toHaveJSProperty('tagName', 'SECTION');
    await expect(ziel.getByRole('heading', { level: 2 })).toHaveText('Rechner');
    await expect(page.locator(':target')).toHaveId('rechner');
    await expect.poll(async () => Math.abs((await ziel.boundingBox())?.y ?? NaN)).toBeLessThanOrEqual(1);

    await ziel.getByRole('link', { name: 'Zu den Rechnern' }).click();
    await expect(page).toHaveURL(/\/rechner\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rechner');
  });

  test('the meta description names product table, test method and calculators and has at most 155 characters', async ({
    page,
  }) => {
    await page.goto('vergleichstest/');
    const beschreibung = (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';

    expect([...beschreibung].length).toBeGreaterThan(0);
    expect([...beschreibung].length).toBeLessThanOrEqual(155);
    for (const wort of ['Produkttabelle', 'Testmethode', 'Rechner']) expect(beschreibung, wort).toContain(wort);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', beschreibung);
  });
});
