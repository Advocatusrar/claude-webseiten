// The age calculator on the page for parents after the fire-lighting course (/nach-dem-feuerkurs/,
// /en/after-the-fire-lighting-course/) works there as on the calculators page: the script of the calculator is
// delivered with the page and answers the slider. Since 18 December 2026 (operator's decision) this is the age
// calculator for children and teenagers: its slider covers `regler.kinder` of src/data/rechner.json (5 to 17), and for
// every age the sentence of the result names the minimum rod length of its group by the operator's rule (in cm), with
// the note of the group only where it has one (15 to 17: a harder rod is allowed); the row of the group is marked in
// the table "Alle Altersgruppen" / "All age groups" (the only marked row, its mark shown, every other one hidden), and
// the announcement for screen readers is the sentence. Expectations from the data through altersrechner.ts. The page
// itself (H1, trail, JSON-LD, links, wording, the calculator once with unique ids, the table as delivered) is checked
// in tests/unit/nach-dem-feuerkurs.test.ts and rechner-alter-seiten.test.ts; hreflang, switcher, sitemap, axe and "no
// horizontal scrolling" for every page in sprachen.spec.ts and seiten.spec.ts. The table is closed as loaded and opens
// by keyboard. Back on the page from another one, the calculator shows its defaults (zurueck.ts). Behaviour only, no
// layout: one project; axe with the table open in both (at the end).
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { ALTERSGRUPPEN, alleAlter, ergebnisSatz, gruppeFuer, gruppenImBereich, REGLER } from './altersrechner';
import type { Sprache } from './hilfen';
import { NUR_MOBIL_HELL } from './projekte';
import { allesAufklappen } from './tabellen';
import { alterStandard, alterVeraendern, wegUndZurueck } from './zurueck';

const SEITEN: { pfad: string; sprache: Sprache; jahre: string }[] = [
  { pfad: 'nach-dem-feuerkurs/', sprache: 'de', jahre: 'Jahre' },
  { pfad: 'en/after-the-fire-lighting-course/', sprache: 'en', jahre: 'years' },
];

const KINDER = REGLER.kinder;

test(
  'the age calculator on the page after the fire-lighting course answers the slider for every age from 5 to 17, German and English, and shows its defaults after going back',
  { tag: NUR_MOBIL_HELL },
  async ({ page }) => {
    for (const { pfad, sprache, jahre } of SEITEN) {
      await test.step(pfad, async () => {
        const fehler: string[] = [];
        page.removeAllListeners('pageerror');
        page.on('pageerror', (e) => fehler.push(e.message));
        await page.goto(pfad);
        const rechner = page.locator('[data-rechner="alter"]');
        await expect(rechner).toHaveCount(1);
        const regler = rechner.locator('#alt-alter');
        const satz = rechner.locator('[data-feld="satz"]');
        const zeilen = rechner.locator('tbody tr[data-gruppe]');
        await expect(regler).toHaveAttribute('min', String(KINDER.min));
        await expect(regler).toHaveAttribute('max', String(KINDER.max));
        await expect(regler).toHaveValue(String(KINDER.default));
        await expect(satz, 'result shown without moving the slider').toHaveText(ergebnisSatz(KINDER.default, sprache));
        // Control: the table has one row per group of the range, in the order of the data.
        expect(
          await zeilen.evaluateAll((alle) => alle.map((tr) => Number((tr as HTMLElement).dataset.gruppe))),
          'rows of the table',
        ).toEqual(gruppenImBereich('kinder').map((g) => ALTERSGRUPPEN.indexOf(g)));

        /** The age now: the slider, its sentence and the one marked row, whose mark alone is not hidden. */
        const pruefeAlter = async (alter: number) => {
          await expect(regler).toHaveAttribute('aria-valuetext', `${alter} ${jahre}`);
          await expect(satz).toHaveText(ergebnisSatz(alter, sprache));
          const gruppe = ALTERSGRUPPEN.indexOf(gruppeFuer(alter)!);
          await expect(rechner.locator('tbody tr.aktiv')).toHaveCount(1);
          await expect(rechner.locator('tbody tr.aktiv')).toHaveAttribute('data-gruppe', String(gruppe));
          await expect(rechner.locator('[data-markierung]:not([hidden])')).toHaveCount(1);
          await expect(rechner.locator(`tr[data-gruppe="${gruppe}"] [data-markierung]`)).not.toHaveAttribute('hidden');
        };

        // to the oldest age group: the last row of the age table is marked
        await regler.focus();
        await page.keyboard.press('End');
        await pruefeAlter(KINDER.max);
        await expect(zeilen.last()).toHaveClass(/(?:^|\s)aktiv(?:\s|$)/);
        // then every age from the youngest up, one step at a time
        const alle = alleAlter('kinder');
        await page.keyboard.press('Home');
        await pruefeAlter(alle[0]);
        for (const alter of alle.slice(1)) {
          await page.keyboard.press('ArrowRight');
          await pruefeAlter(alter);
        }
        // The announcement (set shortly after the move, emptied seven seconds later) is the sentence, word for word.
        await expect(rechner.locator('[data-ansage]')).toHaveText(ergebnisSatz(alle.at(-1)!, sprache));
        // The table is closed as loaded; Space on its summary opens it and shows the marked row with its mark.
        const block = rechner.locator('details.aufklapp');
        await expect(block).toHaveCount(1);
        await expect(block).not.toHaveAttribute('open');
        await expect(rechner.locator('tbody tr.aktiv')).toBeHidden();
        await block.locator('summary').focus();
        await page.keyboard.press('Space');
        await expect(block).toHaveAttribute('open', '');
        await expect(rechner.locator('tbody tr.aktiv')).toBeVisible();
        await expect(rechner.locator('tbody tr.aktiv [data-markierung]')).toBeVisible();
        await expect(rechner).not.toContainText(/NaN|undefined|Infinity/);
        // Back on the page from another one, the calculator shows its defaults, the hand included (zurueck.ts).
        await alterVeraendern(rechner, 'kinder', sprache);
        await wegUndZurueck(page);
        await alterStandard(rechner, 'kinder', sprache, 'after going back');
        expect(fehler).toEqual([]);
      });
    }
  },
);

// The age table with its marked row moved here from the calculators page on 18 December 2026; open, it passes axe in
// both projects (the contrast of the marked row depends on the colour scheme; seiten.spec.ts checks the page as loaded,
// the block closed). The English page has the same table and styles.
test('the page after the fire-lighting course with the age table open passes axe', async ({ page }) => {
  await page.goto(SEITEN[0].pfad);
  await allesAufklappen(page);
  // Control: the table with its marked row is shown.
  await expect(page.locator('[data-rechner="alter"] tbody tr.aktiv [data-markierung]')).toBeVisible();
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(axe.violations.map((v) => `${v.id} (${v.nodes.length}x): ${v.help}`)).toEqual([]);
});
