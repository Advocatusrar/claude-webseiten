// English calculators share the numerical model with German and remain usable without JavaScript. The age tables of
// both languages never say "Keine" / "None" for supervision and name the article for parents from 16 on.
import { expect, test, type Locator } from '@playwright/test';
import { AB_ALTER_ELTERNARTIKEL, ALTERSGRUPPEN, elternartikelName, KEINE_AUFSICHT } from './aufsicht';
import type { Sprache } from './hilfen';
import { NUR_MOBIL_HELL } from './projekte';

/** Header of the supervision column of the table "Alle Altersgruppen" ("All age groups"), as data-label of its cells. */
const AUFSICHT_SPALTE: Record<Sprache, string> = { de: 'Aufsicht', en: 'Supervision' };

/**
 * Every row of the age table has a supervision note and none says "Keine" / "None"; every row reaching age 16 names the
 * article for parents. The table is rendered on the server and no script changes its cells, so the texts are read once
 * after the rows are there.
 */
async function pruefeAufsichtTabelle(rechner: Locator, sprache: Sprache) {
  const zellen = rechner.locator(`tbody td[data-label="${AUFSICHT_SPALTE[sprache]}"]`);
  await expect(zellen).toHaveCount(ALTERSGRUPPEN.length);
  const texte = await zellen.allTextContents();
  for (const [i, g] of ALTERSGRUPPEN.entries()) {
    const zeile = `${sprache}, ${g.von} to ${g.bis}`;
    expect(texte[i].trim(), `${zeile}: empty`).not.toBe('');
    expect(texte[i], zeile).not.toMatch(KEINE_AUFSICHT);
    if (g.bis >= AB_ALTER_ELTERNARTIKEL) expect(texte[i], zeile).toContain(elternartikelName(sprache));
  }
}

test.describe('English comparison calculators', { tag: NUR_MOBIL_HELL }, () => {
  test('matches German numerical results and supervision notes and explains invalid input', async ({ browser }) => {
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
    await pruefeAufsichtTabelle(de.locator('[data-rechner="alter"]'), 'de');
    await pruefeAufsichtTabelle(en.locator('[data-rechner="alter"]'), 'en');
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
    await expect(age.locator('[data-feld="aufsicht"]')).toContainText(elternartikelName('en'));
    await expect(age.locator('[data-feld="aufsicht"]')).not.toHaveText(KEINE_AUFSICHT);
    // From 16 on the note is a pointer: the label loses "(unverified assumption)", the sentence keeps it (the script
    // updates both, the announcement repeats them).
    await expect(age.locator('[data-feld="aufsicht-titel"]')).toHaveText('Supervision');
    await expect(age.locator('[data-ansage]')).toHaveText(
      /^Provisional guide value for 80 years \(unverified assumption\): .* Supervision: \S/,
    );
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
