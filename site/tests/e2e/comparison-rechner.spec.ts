// The English calculators (/en/calculators/) share the numerical model with the German ones (/rechner/) and remain
// usable without JavaScript. Since 18 December 2026 (operator's decision) the age calculator of both calculators pages
// covers only ages from 18 (`regler.erwachsene` of src/data/rechner.json, one group): its result is the sentence with
// the minimum rod length of the age by the operator's rule, in centimetres, and nothing on supervision, diameter or
// assumptions; there is no table "All age groups" (that stands on the page after the fire-lighting course:
// nach-dem-feuerkurs.spec.ts). The announcement for screen readers repeats the sentence and nothing else. Expectations
// from the data through altersrechner.ts. The German age calculator on /rechner/: rechner.spec.ts.
// The lifetime calculator since 22 December 2026: ranges, the tiles Strikes, Ignitions, Duration; the note "Rough
// estimate"; the choice "Which rod?" fills the exact values of a measured rod with its line in English, and a changed
// value jumps back to "Your own rod" with the English line, announced before the result (the German choice in all
// detail: rechner.spec.ts). Without JavaScript both default results; since 31 December 2026 the age calculator says
// „Without JavaScript the calculator shows the result for the default value.“ (singular, one default value).
import { expect, test } from '@playwright/test';
import { ENTFALLEN, ergebnisSatz, REGLER } from './altersrechner';
import { zahlUndEinheit } from './einheiten';
import { NUR_MOBIL_HELL } from './projekte';
import { lebensdauerSoll, zeigtErgebnis } from './rechner-zustaende';
import { alterStandard, alterVeraendern, wegUndZurueck } from './zurueck';

const ERWACHSENE = REGLER.erwachsene;

test.describe('English calculators', { tag: NUR_MOBIL_HELL }, () => {
  test('matches German numerical results, the minimum rod length of the default age included, and explains invalid input', async ({
    browser,
  }) => {
    const context = await browser.newContext();
    const de = await context.newPage();
    const en = await context.newPage();
    await de.goto('rechner/');
    await en.goto('en/calculators/');
    const d = de.locator('[data-rechner="lebensdauer"]');
    const e = en.locator('[data-rechner="lebensdauer"]');
    await expect(e.getByRole('heading', { name: 'Rod life: how long does a ferro rod last?' })).toBeVisible();
    await expect(e.getByRole('note')).toContainText('Rough estimate.');
    await expect(e.getByRole('note')).toContainText('are assumed');
    await d.locator('#ld-durchmesser_mm-zahl').fill('7,5');
    await e.locator('#ld-durchmesser_mm-zahl').fill('7.5');
    await expect(e.locator('#ld-durchmesser_mm')).toHaveValue('7.5');
    await expect(e.locator('#ld-durchmesser_mm')).toHaveAttribute('aria-valuetext', '7.5 mm');
    // Both pages show the result of the same calculation, each in its language (that both presentations give the same
    // numbers: tests/unit/rechner.test.ts).
    await zeigtErgebnis(d, lebensdauerSoll({ durchmesser_mm: 7.5 }, 'de'), 'German');
    await zeigtErgebnis(e, lebensdauerSoll({ durchmesser_mm: 7.5 }, 'en'), 'English');
    await e.locator('#ld-durchmesser_mm-zahl').fill('500');
    await expect(e.locator('#ld-durchmesser_mm-zahl')).toHaveAttribute('aria-invalid', 'true');
    await expect(e.locator('[data-hinweis="durchmesser_mm"]')).toContainText('Outside the range');
    // The note the script wrote (the range from … mm to … mm, the value 7.5 mm calculated with): number and unit joined
    // by a no-break space (operator decision of 22 December 2026; toContainText does not tell the two apart).
    expect(
      zahlUndEinheit((await e.locator('[data-hinweis="durchmesser_mm"]').textContent()) ?? ''),
      'number and unit in the note',
    ).toEqual({ offen: [], geschuetzt: 3 });
    await expect(e).not.toContainText(/NaN|undefined|Infinity/);
    // The age calculators of both languages: the same age, the same minimum length (the sentence of each language).
    await expect(de.locator('[data-rechner="alter"] [data-feld="satz"]')).toHaveText(
      ergebnisSatz(ERWACHSENE.default, 'de'),
    );
    await expect(en.locator('[data-rechner="alter"] [data-feld="satz"]')).toHaveText(
      ergebnisSatz(ERWACHSENE.default, 'en'),
    );
    await context.close();
  });

  test('keyboard input updates the age result from 18 to the oldest age; no table, no supervision, no diameter, no assumption; the announcement is the sentence; after going back the defaults', async ({
    page,
  }) => {
    const fehler: string[] = [];
    page.on('pageerror', (e) => fehler.push(e.message));
    await page.goto('en/calculators/');
    const age = page.locator('[data-rechner="alter"]');
    const slider = age.locator('#alt-alter');
    const satz = age.locator('[data-feld="satz"]');
    await expect(slider).toHaveAccessibleName('Age');
    await expect(slider).toHaveValue(String(ERWACHSENE.default));
    await expect(satz).toHaveText(ergebnisSatz(ERWACHSENE.default, 'en'));
    await slider.focus();
    for (const [taste, alter] of [
      ['Home', ERWACHSENE.min],
      ['End', ERWACHSENE.max],
    ] as const) {
      await page.keyboard.press(taste);
      await expect(slider).toHaveAttribute('aria-valuetext', `${alter} years`);
      await expect(satz).toHaveText(ergebnisSatz(alter, 'en'));
    }
    // The sentence the script wrote: number and unit joined by a no-break space (decision of 22 December 2026).
    expect(zahlUndEinheit((await satz.textContent()) ?? ''), 'number and unit in the sentence').toEqual({
      offen: [],
      geschuetzt: 1,
    });
    // The announcement (set shortly after the move, emptied seven seconds later) is the sentence, word for word.
    await expect(age.locator('[data-ansage]')).toHaveText(ergebnisSatz(ERWACHSENE.max, 'en'));
    // No table and no mark of a current row; no supervision, diameter or origin, neither as delivered nor after the
    // script has run.
    await expect(age.locator('table, tr[data-gruppe], [data-markierung]')).toHaveCount(0);
    await expect(
      age.locator(
        '[data-zeile="aufsicht"], [data-feld="aufsicht"], [data-feld="aufsicht-titel"], [data-zeile="status"], [data-zeile^="durchmesser"], [data-feld^="durchmesser"]',
      ),
    ).toHaveCount(0);
    const ergebnis = (await age.locator('.ergebnis').textContent()) ?? '';
    for (const { wort, muster } of ENTFALLEN.en) expect(ergebnis, wort).not.toMatch(muster);
    // Back on the page from another one, the age calculator shows its defaults, the hand included (zurueck.ts).
    await alterVeraendern(age, 'erwachsene', 'en');
    await wegUndZurueck(page);
    await alterStandard(age, 'erwachsene', 'en', 'after going back');
    expect(fehler).toEqual([]);
  });

  test('the choice "Which rod?" fills the exact values of a measured rod with its English line; a changed value jumps back to "Your own rod", announced before the result', async ({
    page,
  }) => {
    const fehler: string[] = [];
    page.on('pageerror', (x) => fehler.push(x.message));
    await page.goto('en/calculators/');
    const life = page.locator('[data-rechner="lebensdauer"]');
    const choice = life.getByRole('combobox', { name: 'Which rod?' });
    const info = life.locator('#ld-stab-info');
    await expect(choice.locator('option:checked')).toHaveText('Your own rod');
    await expect(info).toBeHidden();
    await choice.selectOption({ label: 'Newaner XXL (without wooden handle)' });
    await expect(life.locator('#ld-nutzbare_laenge_cm-zahl')).toHaveValue('7.7');
    await expect(life.locator('#ld-durchmesser_mm-zahl')).toHaveValue('12.53');
    const line = 'Usable handle length 5 cm, paracord extension at the rod 6 to 7 cm';
    await expect(info).toHaveText(line);
    // written by the script with number and unit joined by a no-break space (toHaveText does not tell them apart)
    expect(zahlUndEinheit((await info.textContent()) ?? ''), 'number and unit in the line').toEqual({
      offen: [],
      geschuetzt: 2,
    });
    const newaner = lebensdauerSoll({ nutzbare_laenge_cm: 7.7, durchmesser_mm: 12.53 }, 'en');
    await zeigtErgebnis(life, newaner, 'Newaner');
    await expect(life.locator('[data-ansage]')).toHaveText(`${line}. ${newaner.satz}`);
    await life.locator('#ld-nutzbare_laenge_cm').press('ArrowLeft');
    await expect(life.locator('#ld-nutzbare_laenge_cm-zahl')).toHaveValue('7.6');
    await expect(choice).toHaveValue('');
    const changed = 'Value changed: the choice is now ‘Your own rod’.';
    await expect(info).toHaveText(changed);
    const own = lebensdauerSoll({ nutzbare_laenge_cm: 7.6, durchmesser_mm: 12.53 }, 'en');
    await zeigtErgebnis(life, own, 'after the jump');
    await expect(life.locator('[data-ansage]')).toHaveText(`${changed} ${own.satz}`);
    expect(fehler).toEqual([]);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('renders both default results: the lifetime of the own rod as a range with its note, the minimum length of the default age, no age table', async ({
      page,
    }) => {
      await page.goto('en/calculators/');
      const life = page.locator('[data-rechner="lebensdauer"]');
      const age = page.locator('[data-rechner="alter"]');
      await zeigtErgebnis(life, lebensdauerSoll({}, 'en'), 'without JavaScript');
      await expect(life.getByRole('combobox', { name: 'Which rod?' }).locator('option:checked')).toHaveText(
        'Your own rod',
      );
      await expect(life.getByRole('note')).toContainText('Rough estimate.');
      await expect(age.locator('[data-feld="satz"]')).toHaveText(ergebnisSatz(ERWACHSENE.default, 'en'));
      await expect(age.locator('table, [data-markierung]')).toHaveCount(0);
      // The age calculator says what it shows without JavaScript, for its one default value (31 December 2026), once,
      // under its result. The browser of the tests parses <noscript> as with scripting, so its text is checked.
      await expect(age.locator('noscript')).toHaveCount(1);
      expect(await age.locator('.ergebnis noscript').textContent()).toContain(
        'Without JavaScript the calculator shows the result for the default value.',
      );
    });
  });
});
