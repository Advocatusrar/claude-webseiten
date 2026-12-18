// The English calculators (/en/calculators/) share the numerical model with the German ones (/rechner/) and remain
// usable without JavaScript. The age tables of
// both languages never say "Keine" / "None" for supervision and name the article for parents from 16 on. The result of
// the age calculator has no supervision line since 18 December 2026 (operator's decision): the supervision note of the
// chosen age stands only in its marked row of the table; the sentence follows the group of the age in
// src/data/rechner.json. That the announcement for screen readers repeats only the sentence: rechner-herkunft.spec.ts.
import { expect, test, type Locator } from '@playwright/test';
import { AB_ALTER_ELTERNARTIKEL, ALLE_ALTER, ALTERSGRUPPEN, elternartikelName, KEINE_AUFSICHT } from './aufsicht';
import type { Sprache } from './hilfen';
import { NUR_MOBIL_HELL } from './projekte';

/** A text as a regular expression that matches it literally. */
const woertlich = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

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

test.describe('English calculators', { tag: NUR_MOBIL_HELL }, () => {
  test('matches German numerical results and supervision notes and explains invalid input', async ({ browser }) => {
    const context = await browser.newContext();
    const de = await context.newPage();
    const en = await context.newPage();
    await de.goto('rechner/');
    await en.goto('en/calculators/');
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

  test('keyboard input updates the age result and the marked row of the table, which keeps the supervision note; no supervision line in the result', async ({
    page,
  }) => {
    const [juengstes, hoechstes] = [ALLE_ALTER[0], ALLE_ALTER.at(-1)!];
    // What the oldest age shows follows its group: an assumption keeps "(unverified assumption)" in the sentence. A rod
    // length by the operator's rule (laenge_status "regel", every group since 13 December 2026) is a guide value marked
    // "(my rule)", and the sentence goes on with the diameter, an assumption or not by the group's status.
    const gruppe = ALTERSGRUPPEN.find((g) => hoechstes >= g.von && hoechstes <= g.bis)!;
    const annahme = gruppe.status === 'annahme';
    const { min, max } = gruppe.laenge_mm;
    const laenge = max === undefined ? `at least ${min} mm` : min === max ? `${min} mm` : `${min} to ${max} mm`;
    const satz =
      gruppe.laenge_status === 'regel'
        ? `Guide value for ${hoechstes} years: rod length ${laenge} (my rule). ${
            annahme
              ? 'Provisional guide value for the diameter (unverified assumption)'
              : 'Guide value for the diameter'
          }`
        : annahme
          ? `Provisional guide value for ${hoechstes} years (unverified assumption)`
          : `Guide value for ${hoechstes} years`;
    await page.goto('en/calculators/');
    const age = page.locator('[data-rechner="alter"]');
    const slider = age.locator('#alt-alter');
    await expect(slider).toHaveAccessibleName('Age');
    await slider.focus();
    await page.keyboard.press('Home');
    await expect(slider).toHaveAttribute('aria-valuetext', `${juengstes} years`);
    await expect(age.locator('[data-feld="satz"]')).toContainText('Provisional guide value');
    const aufsicht = age.locator(`tr.aktiv td[data-label="${AUFSICHT_SPALTE.en}"]`);
    await expect(aufsicht).toContainText('adult');
    await page.keyboard.press('End');
    await expect(slider).toHaveAttribute('aria-valuetext', `${hoechstes} years`);
    await expect(age.locator('[data-feld="satz"]')).toHaveText(new RegExp(`^${woertlich(satz)}`));
    await expect(age.locator('tr.aktiv')).toHaveCount(1);
    await expect(age.locator('tr.aktiv')).toHaveAttribute('data-gruppe', String(ALTERSGRUPPEN.indexOf(gruppe)));
    await expect(aufsicht).toContainText(elternartikelName('en'));
    await expect(aufsicht).not.toHaveText(KEINE_AUFSICHT);
    // No supervision line in the result, neither as delivered nor after the script has run.
    await expect(
      age.locator('[data-zeile="aufsicht"], [data-feld="aufsicht"], [data-feld="aufsicht-titel"]'),
    ).toHaveCount(0);
    await expect(age.locator('.ergebnis')).not.toContainText(/supervis/i);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('renders both default results, assumptions and age table', async ({ page }) => {
      await page.goto('en/calculators/');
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
