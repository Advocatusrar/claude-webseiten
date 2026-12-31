// The calculators on their page (/rechner/) react to the sliders, work by keyboard and show a result without
// JavaScript. The English page: comparison-rechner.spec.ts; the page itself: rechner-seite.spec.ts.
//
// The lifetime calculator since 22 December 2026 (operator's decision, .claude/rules/rechner.md): the choice „Welcher
// Stab?“ fills usable rod length and diameter with the exact measured values of a rod (Ember Rock XXL: 8,9 cm and
// 12,79 mm; the slider stands at its step, 12.8, but the result is that of 12.79, which differs in the ignitions) and
// shows the line about handle and paracord extension; once the reader changes one of the two values the choice jumps
// back to „Eigener Stab“ and the line says so, without moving the slider under the finger; „Eigener Stab“ brings back
// the reader's own values. Choice and sliders work by keyboard (the arrow keys move the sliders by 0.1, not 0.01), the
// announcement for screen readers reads the line before the result, after reloading and after going back the page
// shows the defaults again (autocomplete="off"; the age calculator too since 25 December 2026), and without JavaScript
// it shows the result for the defaults; since 31 December 2026 the age calculator says so too, for its one default value
// („Ohne JavaScript zeigt der Rechner das Ergebnis für den Standardwert.“; English: comparison-rechner.spec.ts, all four
// pages: tests/unit/rechner-alter-seiten.test.ts). Behaviour only, so in one project; axe with a rod chosen:
// rechner-seite.spec.ts.
// The hint next to a number field while typing: regler-hinweis.spec.ts.
import { readFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { ENTFALLEN, ergebnisSatz, REGLER } from './altersrechner';
import { zahlUndEinheit } from './einheiten';
import { EIN_PROJEKT } from './projekte';
import { lebensdauerSoll, zeigtErgebnis } from './rechner-zustaende';
import { alterStandard, alterVeraendern, wegUndZurueck } from './zurueck';

const ERWACHSENE = REGLER.erwachsene;

/** Usable rod length and diameter of a measured rod, from its product file. */
function stab(id: string): { nutzbare_laenge_cm: number; durchmesser_mm: number } {
  const m = JSON.parse(
    readFileSync(new URL(`../../src/content/produkte/${id}.json`, import.meta.url), 'utf8'),
  ).messungen;
  return { nutzbare_laenge_cm: m.nutzbare_stablaenge_cm, durchmesser_mm: m.durchmesser_mm };
}

const GEAENDERT = 'Wert geändert: Die Auswahl steht jetzt auf „Eigener Stab“.';

/** The parts of the lifetime calculator these tests use. */
function lebensdauer(page: Page) {
  const r = page.locator('[data-rechner="lebensdauer"]');
  const regler = (name: string) => r.locator(`#ld-${name}`);
  const feld = (name: string) => r.locator(`#ld-${name}-zahl`);
  return {
    r,
    wahl: r.getByRole('combobox', { name: 'Welcher Stab?' }),
    info: r.locator('#ld-stab-info'),
    ansage: r.locator('[data-ansage]'),
    regler,
    feld,
    /** Number fields of length and diameter. */
    werte: async (laenge: string, durchmesser: string) => {
      await expect(feld('nutzbare_laenge_cm')).toHaveValue(laenge);
      await expect(feld('durchmesser_mm')).toHaveValue(durchmesser);
    },
  };
}

/** Types a value into a number field and leaves it, as a reader does. */
async function tippe(feld: Locator, wert: string): Promise<void> {
  await feld.fill(wert);
  await feld.blur();
}

test.describe('Lebensdauer-Rechner', () => {
  test('updates the result when a slider moves, in steps of 0.1 cm', async ({ page }) => {
    await page.goto('rechner/');
    const { r, regler, feld } = lebensdauer(page);
    const laenge = regler('nutzbare_laenge_cm');

    await laenge.focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');

    await expect(laenge).toHaveValue('6.2');
    await expect(laenge).toHaveAttribute('aria-valuetext', '6,2 cm');
    await expect(feld('nutzbare_laenge_cm')).toHaveValue('6,2');
    await zeigtErgebnis(r, lebensdauerSoll({ nutzbare_laenge_cm: 6.2 }));
    await expect(r).not.toContainText(/NaN|undefined|Infinity/);
  });

  test('accepts a decimal comma, keeps values exact to 0.01 and explains invalid input', async ({ page }) => {
    await page.goto('rechner/');
    const { r, regler, feld } = lebensdauer(page);
    const durchmesser = feld('durchmesser_mm');

    await durchmesser.fill('7,5');
    await expect(regler('durchmesser_mm')).toHaveValue('7.5');

    // 12,79 stays 12,79: the slider stands at its step, the calculator takes the exact value.
    await durchmesser.fill('12,79');
    await expect(regler('durchmesser_mm')).toHaveValue('12.8');
    await expect(regler('durchmesser_mm')).toHaveAttribute('aria-valuetext', '12,79 mm');
    await expect(r.locator('[data-hinweis="durchmesser_mm"]')).toBeEmpty();
    await zeigtErgebnis(r, lebensdauerSoll({ durchmesser_mm: 12.79 }));
    // finer than 0.01: rounded to 0.01, and said so on leaving the field
    await tippe(durchmesser, '12,794');
    await expect(durchmesser).toHaveValue('12,79');
    await expect(r.locator('[data-hinweis="durchmesser_mm"]')).toHaveText('Auf 12,79 mm gerundet (Schrittweite 0,01).');

    await durchmesser.fill('500');
    await expect(durchmesser).toHaveAttribute('aria-invalid', 'true');
    await expect(r.locator('[data-hinweis="durchmesser_mm"]')).toContainText('Außerhalb des Bereichs');
    await expect(r).not.toContainText(/NaN|undefined|Infinity/);
  });

  test(
    'the choice fills both values of a measured rod exactly, by keyboard; a changed value jumps back to the own rod, which brings back the own values; the announcement reads the line first',
    EIN_PROJEKT.de,
    async ({ page }) => {
      const fehler: string[] = [];
      page.on('pageerror', (e) => fehler.push(e.message));
      await page.goto('rechner/');
      const { r, wahl, info, ansage, regler, feld, werte } = lebensdauer(page);
      const ember = stab('stab-ember-rock-xxl');
      const zeileEmber = 'Nutzbare Grifflänge 6,4 cm, Paracordverlängerung am Stab 5 cm';
      expect(ember).toEqual({ nutzbare_laenge_cm: 8.9, durchmesser_mm: 12.79 });

      // As loaded: the own rod with the defaults, no line.
      await expect(wahl).toHaveValue('');
      await expect(wahl.locator('option:checked')).toHaveText('Eigener Stab');
      await expect(info).toBeHidden();
      await werte('6', '10');

      await test.step('own values first, then a rod chosen by keyboard: both values exact, its line, the result of the exact values, announced after the line', async () => {
        await tippe(feld('nutzbare_laenge_cm'), '7,25');
        await tippe(feld('durchmesser_mm'), '11,3');
        await zeigtErgebnis(r, lebensdauerSoll({ nutzbare_laenge_cm: 7.25, durchmesser_mm: 11.3 }), 'own values');
        await expect(wahl).toHaveValue('');
        // the choice comes right before the sliders in the tab order
        await wahl.focus();
        await page.keyboard.press('Tab');
        await expect(regler('nutzbare_laenge_cm')).toBeFocused();
        await page.keyboard.press('Shift+Tab');
        await expect(wahl).toBeFocused();
        // the rods are sorted by name: Bushmen Hardy XL, then Ember Rock XXL
        await page.keyboard.press('ArrowDown');
        await expect(wahl).toHaveValue('stab-bushmen-hardy-xl');
        await page.keyboard.press('ArrowDown');
        await expect(wahl).toHaveValue('stab-ember-rock-xxl');
        await werte('8,9', '12,79');
        await expect(regler('durchmesser_mm')).toHaveValue('12.8');
        await expect(regler('durchmesser_mm')).toHaveAttribute('aria-valuetext', '12,79 mm');
        await expect(regler('nutzbare_laenge_cm')).toHaveAttribute('aria-valuetext', '8,9 cm');
        await expect(info).toBeVisible();
        await expect(info).toHaveText(zeileEmber);
        // The script writes the line from data-zeile (normal spaces) with number and unit joined by a no-break space
        // (operator decision of 22 December 2026; toHaveText does not tell the two apart).
        expect(zahlUndEinheit((await info.textContent()) ?? ''), 'number and unit in the line').toEqual({
          offen: [],
          geschuetzt: 2,
        });
        await expect(wahl).toHaveAccessibleDescription(zeileEmber);
        const soll = lebensdauerSoll(ember);
        // Control: with the value of the slider step the result would differ.
        expect(lebensdauerSoll({ ...ember, durchmesser_mm: 12.8 }).felder.zuendungen).not.toBe(soll.felder.zuendungen);
        await zeigtErgebnis(r, soll, 'Ember Rock XXL');
        await expect(ansage).toHaveText(`${zeileEmber}. ${soll.satz}`);
      });

      await test.step('„Eigener Stab“ brings back the own values, without a line', async () => {
        await wahl.selectOption('');
        await werte('7,25', '11,3');
        await expect(info).toBeHidden();
        const eigene = lebensdauerSoll({ nutzbare_laenge_cm: 7.25, durchmesser_mm: 11.3 });
        await zeigtErgebnis(r, eigene, 'own values back');
        // announced without a line (and so the next announcement below is not the one of the first step)
        await expect(ansage).toHaveText(eigene.satz);
      });

      await test.step('changing another input or typing the same value keeps the rod', async () => {
        await wahl.selectOption('stab-ember-rock-xxl');
        await expect(info).toHaveText(zeileEmber);
        // announced with the line; the next changes come after that, so they are announced alone
        await expect(ansage).toHaveText(`${zeileEmber}. ${lebensdauerSoll(ember).satz}`);
        await tippe(feld('zuege_pro_zuendung'), '6');
        await tippe(feld('nutzbare_laenge_cm'), '8,9');
        await expect(wahl).toHaveValue('stab-ember-rock-xxl');
        await expect(info).toHaveText(zeileEmber);
        const soll = lebensdauerSoll({ ...ember, zuege_pro_zuendung: 6 });
        await zeigtErgebnis(r, soll, 'Ember Rock XXL, 6 strikes');
        await expect(ansage).toHaveText(soll.satz);
      });

      await test.step('moving the diameter by keyboard jumps back to the own rod: the line says so; announced before the result', async () => {
        const durchmesser = regler('durchmesser_mm');
        await durchmesser.focus();
        await page.keyboard.press('ArrowRight');
        await expect(durchmesser).toHaveValue('12.9');
        await expect(wahl).toHaveValue('');
        await expect(info).toHaveText(GEAENDERT);
        await expect(info).toBeVisible();
        await expect(wahl).toHaveAccessibleDescription(GEAENDERT);
        const soll = lebensdauerSoll({ nutzbare_laenge_cm: 8.9, durchmesser_mm: 12.9, zuege_pro_zuendung: 6 });
        await zeigtErgebnis(r, soll, 'after the jump');
        await expect(ansage).toHaveText(`${GEAENDERT} ${soll.satz}`);
        // a further change keeps the own rod and announces the result alone
        await page.keyboard.press('ArrowRight');
        await expect(durchmesser).toHaveValue('13');
        await expect(ansage).toHaveText(
          lebensdauerSoll({ nutzbare_laenge_cm: 8.9, durchmesser_mm: 13, zuege_pro_zuendung: 6 }).satz,
        );
      });

      await test.step('the values after the jump are the own values now; typing a different value jumps back too', async () => {
        await wahl.selectOption('stab-bushmen-hardy-xl');
        await werte('6', '9,92');
        await expect(info).toHaveText('Nutzbare Grifflänge 4 cm, Paracordverlängerung am Stab 6,5 cm');
        await wahl.selectOption('');
        await werte('8,9', '13');
        await wahl.selectOption('stab-bushmen-hardy-xl');
        await tippe(feld('nutzbare_laenge_cm'), '6,01');
        await expect(wahl).toHaveValue('');
        await expect(info).toHaveText(GEAENDERT);
        await werte('6,01', '9,92');
      });
      expect(fehler).toEqual([]);
    },
  );

  test(
    'after the jump back to the own rod the line keeps its height, so the slider under the finger does not move',
    EIN_PROJEKT.de,
    async ({ page }) => {
      // At 500 px the line of the Bushmen Hardy XL takes two lines and the line after the jump one: without keeping the
      // height everything below the line would move up.
      await page.setViewportSize({ width: 500, height: 800 });
      await page.goto('rechner/');
      const { wahl, info, regler } = lebensdauer(page);
      const laenge = regler('nutzbare_laenge_cm');
      await wahl.selectOption('stab-bushmen-hardy-xl');
      await expect(info).toHaveText('Nutzbare Grifflänge 4 cm, Paracordverlängerung am Stab 6,5 cm');
      const vorher = { info: (await info.boundingBox())!, regler: (await laenge.boundingBox())! };
      await laenge.press('ArrowLeft');
      await expect(wahl).toHaveValue('');
      await expect(info).toHaveText(GEAENDERT);
      const nachher = { info: (await info.boundingBox())!, regler: (await laenge.boundingBox())! };
      // Control: the text after the jump alone needs less height than the line of the rod at this width.
      const alleinHoch = await info.evaluate((el) => {
        const kopie = el.cloneNode(true) as HTMLElement;
        kopie.removeAttribute('id');
        kopie.style.minHeight = '';
        el.after(kopie);
        const hoehe = kopie.getBoundingClientRect().height;
        kopie.remove();
        return hoehe;
      });
      expect(alleinHoch, 'height of the text after the jump alone').toBeLessThan(vorher.info.height - 1);
      expect(nachher.info.height, 'height of the line').toBeGreaterThanOrEqual(vorher.info.height - 0.5);
      expect(Math.abs(nachher.regler.y - vorher.regler.y), 'slider moved by px').toBeLessThan(0.5);
    },
  );

  test(
    'after reloading and after going back to the page, the choice and every slider show the defaults again, and so does the age calculator',
    EIN_PROJEKT.de,
    async ({ page }) => {
      // Without autocomplete="off" on choice and sliders the browser would put back the values from before when the
      // reader comes back to the page (back button; in Chromium not on reloading), and the result would not match the
      // choice. Not when the browser keeps the whole page in its back/forward cache, where script and values stay
      // together: that is checked as a precondition. The age calculator on the same page as well (zurueck.ts; its
      // pages after the fire-lighting course: nach-dem-feuerkurs.spec.ts, the English one: comparison-rechner.spec.ts).
      const { r, wahl, regler, feld, werte } = lebensdauer(page);
      const alter = page.locator('[data-rechner="alter"]');
      const veraendern = async () => {
        await wahl.selectOption('stab-ember-rock-xxl');
        await werte('8,9', '12,79');
        await tippe(feld('zuendungen_pro_woche'), '7');
        await regler('zuege_pro_zuendung').press('End');
        await expect(regler('zuege_pro_zuendung')).toHaveValue('30');
        await alterVeraendern(alter, 'erwachsene', 'de');
      };
      const standard = async (wann: string) => {
        await expect(wahl, wann).toHaveValue('');
        await werte('6', '10');
        for (const [name, wert] of [
          ['nutzbare_laenge_cm', '6'],
          ['durchmesser_mm', '10'],
          ['zuege_pro_zuendung', '5'],
          ['zuendungen_pro_woche', '3'],
        ])
          await expect(regler(name), `${name} ${wann}`).toHaveValue(wert);
        await zeigtErgebnis(r, lebensdauerSoll({}), wann);
        await alterStandard(alter, 'erwachsene', 'de', wann);
      };
      await page.goto('rechner/');
      await veraendern();
      await page.reload();
      await standard('after reloading');

      await veraendern();
      await wegUndZurueck(page);
      await expect(page).toHaveURL(/\/rechner\/$/);
      await standard('after going back');
    },
  );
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
      // The sentence the script wrote: number and unit joined by a no-break space (decision of 22 December 2026).
      expect(zahlUndEinheit((await satz.textContent()) ?? ''), 'number and unit in the sentence').toEqual({
        offen: [],
        geschuetzt: 1,
      });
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

  test('shows the default results: the lifetime of the own rod with its note, the choice without a line; the age calculator without a table', async ({
    page,
  }) => {
    await page.goto('rechner/');
    const { r, wahl, info } = lebensdauer(page);
    await zeigtErgebnis(r, lebensdauerSoll({}), 'without JavaScript');
    await expect(wahl).toBeVisible();
    await expect(wahl.locator('option:checked')).toHaveText('Eigener Stab');
    await expect(info).toBeHidden();
    await expect(r.getByRole('note')).toBeVisible();
    await expect(r.getByRole('note')).toContainText('Grobe Schätzung.');
    // The browser of the tests parses <noscript> as with scripting (its text is not rendered), so its text is checked.
    expect(await r.locator('noscript').textContent()).toContain(
      'Ohne JavaScript zeigt der Rechner das Ergebnis für die Standardwerte.',
    );
    const alter = page.locator('[data-rechner="alter"]');
    await expect(alter.locator('[data-feld="satz"]')).toHaveText(ergebnisSatz(ERWACHSENE.default, 'de'));
    await expect(alter.locator('table, [data-markierung]')).toHaveCount(0);
    // The age calculator says so too, for its one default value (31 December 2026), once, under its result.
    await expect(alter.locator('noscript')).toHaveCount(1);
    expect(await alter.locator('.ergebnis noscript').textContent()).toContain(
      'Ohne JavaScript zeigt der Rechner das Ergebnis für den Standardwert.',
    );
  });
});
