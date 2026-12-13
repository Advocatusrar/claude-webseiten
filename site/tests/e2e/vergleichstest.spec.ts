// The comparison page shows intro, test status, calculators, products and test method in this order. The calculators
// have a page of their own (/rechner/) since 6 December 2026: the section of the comparison page is a short pointer to
// it, and the old anchors still land there, on both comparison pages: that of the section (#rechner, English
// #calculators) and those of the calculators (#rechner-lebensdauer, #rechner-alter, empty spans at the start of the
// section). The meta description names what the page has. The calculators page and the links to it from other pages:
// rechner-seite.spec.ts.
import { expect, test, type Page } from '@playwright/test';
import { NUR_MOBIL_HELL } from './projekte';

// "So teste ich": the site speaks in the first person of the operator (decision 4 in docs/zieldefinition.md).
const REIHENFOLGE = ['Einleitung', 'Stand der Tests', 'Rechner', 'Produkte im Vergleich', 'So teste ich'];
/** The old anchors of the calculators, which stood on the comparison pages until 6 December 2026 (both languages). */
const RECHNER_ANKER = ['rechner-lebensdauer', 'rechner-alter'];

/** Jumps to `anker` on the page loaded, as a link on the page would, from the top of the page. */
async function springe(page: Page, anker: string) {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.evaluate((a) => {
    location.hash = a;
  }, anker);
}

/**
 * After a jump to `anker`: it is the target and the only element with its id, it is the section `abschnitt` or stands
 * in it, its top is at the top of the viewport (polled: after loading the browser scrolls a moment later), and the H2
 * `titel` of the section is in view.
 */
async function gelandet(page: Page, anker: string, abschnitt: string, titel: string) {
  const ziel = page.locator(`#${abschnitt}`);
  await expect(ziel).toHaveJSProperty('tagName', 'SECTION');
  await expect(page.locator(':target')).toHaveId(anker);
  await expect(page.locator(`#${anker}`)).toHaveCount(1);
  if (anker !== abschnitt) await expect(ziel.locator(`#${anker}`), `#${anker} in #${abschnitt}`).toHaveCount(1);
  await expect
    .poll(async () => Math.abs(await page.locator(':target').evaluate((el) => el.getBoundingClientRect().top)), {
      message: `#${anker} at the top of the viewport`,
    })
    .toBeLessThanOrEqual(1);
  await expect(ziel.getByRole('heading', { level: 2 })).toHaveText(titel);
  await expect(ziel.getByRole('heading', { level: 2 })).toBeInViewport();
}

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

  test(
    'the old anchors still land on the section of the calculators, on the English page too, whose link leads to their page',
    { tag: NUR_MOBIL_HELL },
    async ({ page }) => {
      // Without smooth scrolling: where an anchor lands does not depend on it, and in Chromium a jump right after a
      // smooth scroll has landed often does not scroll at all (12 of 18 jumps, measured on 6 December 2026).
      await page.emulateMedia({ reducedMotion: 'reduce' });

      // English: loaded with the anchor of a calculator (a bookmark), then the other one and that of the section.
      await page.goto(`en/comparison/#${RECHNER_ANKER[0]}`);
      await gelandet(page, RECHNER_ANKER[0], 'calculators', 'Calculators');
      for (const anker of [RECHNER_ANKER[1], 'calculators']) {
        await springe(page, anker);
        await gelandet(page, anker, 'calculators', 'Calculators');
      }

      // German: loaded with the anchor of the section, then those of the calculators.
      await page.goto('vergleichstest/#rechner');
      await gelandet(page, 'rechner', 'rechner', 'Rechner');
      for (const anker of RECHNER_ANKER) {
        await springe(page, anker);
        await gelandet(page, anker, 'rechner', 'Rechner');
      }

      await page.locator('#rechner').getByRole('link', { name: 'Zu den Rechnern' }).click();
      await expect(page).toHaveURL(/\/rechner\/$/);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rechner');
    },
  );

  // The head only, no layout: one project is enough.
  test(
    'the meta description names product table, test method and calculators and has at most 155 characters',
    { tag: NUR_MOBIL_HELL },
    async ({ page }) => {
      await page.goto('vergleichstest/');
      const beschreibung = (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';

      expect([...beschreibung].length).toBeGreaterThan(0);
      expect([...beschreibung].length).toBeLessThanOrEqual(155);
      for (const wort of ['Produkttabelle', 'Testmethode', 'Rechner']) expect(beschreibung, wort).toContain(wort);
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', beschreibung);
    },
  );
});
