// Leaving a page and coming back with "back", as a reader does, and what the age calculator (RechnerAlter.astro,
// RechnerAlterEn.astro) shows then. Chromium in these tests keeps no page in the back/forward cache, so the page is
// loaded again, and the browser puts back the values of every form control it saved on leaving, except those with
// autocomplete="off". The age calculator has that on its slider, its number field and (set by its script, HTML does
// not allow the attribute there) its radio buttons, since 25 December 2026 (operator's approval): before, slider and
// radio buttons came back with the reader's choice while number field and result showed the default. So after "back"
// everything shows the default. Not when the browser does keep the page in that cache, where script and values stay
// together: wegUndZurueck checks that it did not.
import { expect, type Locator, type Page } from '@playwright/test';
import { ALTERSGRUPPEN, ergebnisSatz, gruppeFuer, REGLER, type Bereich } from './altersrechner';
import type { Sprache } from './hilfen';

/** Leaves the page for another one and comes back with "back"; the page must have been loaded again. */
export async function wegUndZurueck(page: Page, woanders = 'kontakt/'): Promise<void> {
  const hier = page.url();
  await page.evaluate(() => Object.assign(window, { __vorher: true }));
  await page.goto(woanders);
  await page.goBack();
  expect(page.url(), 'back on the page').toBe(hier);
  expect(
    await page.evaluate(() => '__vorher' in window),
    'page restored from the back/forward cache, so the browser restored no form state',
  ).toBe(false);
}

/** The radio buttons of the hand in the age calculator, by their labels. */
const HAND: Record<Sprache, { keine: string; rechts: string; links: string }> = {
  de: { keine: 'Keine Angabe', rechts: 'Rechts', links: 'Links' },
  en: { keine: 'Not specified', rechts: 'Right', links: 'Left' },
};
const JAHRE: Record<Sprache, string> = { de: 'Jahre', en: 'years' };

/** The age the reader chooses before leaving: one above the youngest of the range (6 on "Nach dem Feuerkurs"). */
export const anderesAlter = (bereich: Bereich) => REGLER[bereich].min + 1;

/**
 * Moves the age calculator away from every default, as a reader does: types an age into the number field and leaves it
 * (the slider follows), and chooses the left hand by keyboard (the note for left-handers shows). By keyboard, because
 * typing scrolls the page smoothly to the number field (scroll-behavior: smooth), and a click right after it waits for
 * the radio button to stop moving (about 0.9 s).
 */
export async function alterVeraendern(rechner: Locator, bereich: Bereich, sprache: Sprache): Promise<void> {
  const alter = anderesAlter(bereich);
  const feld = rechner.locator('#alt-alter-zahl');
  await feld.fill(String(alter));
  await feld.blur();
  await expect(rechner.locator('#alt-alter')).toHaveValue(String(alter));
  await expect(rechner.locator('[data-feld="satz"]')).toHaveText(ergebnisSatz(alter, sprache));
  const links = rechner.getByRole('radio', { name: HAND[sprache].links });
  await links.press('Space');
  await expect(links).toBeChecked();
  await expect(rechner.locator('[data-linkshaender-hinweis]')).toBeVisible();
}

/**
 * The age calculator shows its defaults: slider and number field at the default age, no hand chosen and no note for
 * left-handers, the sentence of the default age and, where the page has the table, its group marked.
 */
export async function alterStandard(rechner: Locator, bereich: Bereich, sprache: Sprache, wann: string): Promise<void> {
  const standard = REGLER[bereich].default;
  const regler = rechner.locator('#alt-alter');
  await expect(regler, `slider ${wann}`).toHaveValue(String(standard));
  await expect(regler, `slider ${wann}`).toHaveAttribute('aria-valuetext', `${standard} ${JAHRE[sprache]}`);
  await expect(rechner.locator('#alt-alter-zahl'), `number field ${wann}`).toHaveValue(String(standard));
  const hand = HAND[sprache];
  await expect(rechner.getByRole('radio', { name: hand.keine }), `"${hand.keine}" ${wann}`).toBeChecked();
  await expect(rechner.getByRole('radio', { name: hand.rechts }), `"${hand.rechts}" ${wann}`).not.toBeChecked();
  await expect(rechner.getByRole('radio', { name: hand.links }), `"${hand.links}" ${wann}`).not.toBeChecked();
  await expect(rechner.locator('[data-linkshaender-hinweis]'), `note for left-handers ${wann}`).toBeHidden();
  await expect(rechner.locator('[data-feld="satz"]'), `result ${wann}`).toHaveText(ergebnisSatz(standard, sprache));
  if ((await rechner.locator('tr[data-gruppe]').count()) > 0)
    await expect(rechner.locator('tr.aktiv'), `marked row ${wann}`).toHaveAttribute(
      'data-gruppe',
      String(ALTERSGRUPPEN.indexOf(gruppeFuer(standard)!)),
    );
}
