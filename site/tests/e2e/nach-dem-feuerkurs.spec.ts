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
//
// The link to the set finder in „Und die gemessenen Sets?“ / "And the measured sets?" (operator, 31 December 2026):
// delivered without a fragment, the script of the calculator gives it the age group of the age shown and the hand
// chosen as the fragment („#alter=9-11&hand=links“, without „hand“ for „Keine Angabe“ / "Not specified"; the id of the
// group from the data, ALTERSSTUFEN in setfinder-erwartung.ts), at once as loaded and after every change by slider,
// number field or radio button, never for a value the number field does not take; for every age of the slider, in
// both languages, and after "back" (the defaults again, so the default link). Followed, the set finder shows that
// choice: „10 Jahre, links“ gives „9 bis 11 Jahre“, „Linkshänder“, „Für Anfänger“ with the sets of that combination
// (with today's data the Beast 8 and the Silent Bushcraft set, the operator's acceptance) and the supervision link;
// 12 and 16 years, in English, the list of adults for beginners, with the supervision link all the same (since
// 1 January 2027 the set finder computes the Silent Bushcraft set from 15 with the Wildo striker and up to 14 with the
// Sharpal, the operator's decision: at 16 the list of adults as it is, at 12 the list adults would get with that set's
// own striker). A change in
// the set finder then replaces the fragment (no new history entry): reload and "back" to the set finder from another
// page show the last choice, never the one before; "back" to this page shows the defaults of the calculator (the page
// is loaded again, zurueck.ts) and the link with them, not the last choice, and "forward" the last choice in the set
// finder again. The link gets its fragment also in a browser without `URLSearchParams.size` (older browsers). How the
// set finder reads a fragment and carries it on its language link: setfinder.spec.ts. This page's own language link
// carries what differs from the defaults of the calculator since 2 January 2027 (operator, src/lib/rechner-uebergabe.ts:
// at 10 years, the default, and "Links" only „#hand=links“), apart from the link to the set finder; followed, the page in
// the other language shows them (rechner-uebergabe.spec.ts).
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { ALTERSGRUPPEN, alleAlter, ergebnisSatz, gruppeFuer, gruppenImBereich, REGLER } from './altersrechner';
import type { Sprache } from './hilfen';
import { NUR_MOBIL_HELL } from './projekte';
import {
  ab15,
  ALTERSSTUFEN,
  AUSWAHL_TEXTE,
  erwartung,
  FELD_TEXTE,
  rohSets,
  START,
  type Hand,
  type Kombination,
} from './setfinder-erwartung';
import { allesAufklappen } from './tabellen';
import { alterStandard, alterVeraendern, anderesAlter, wegUndZurueck } from './zurueck';

const SEITEN: { pfad: string; sprache: Sprache; jahre: string }[] = [
  { pfad: 'nach-dem-feuerkurs/', sprache: 'de', jahre: 'Jahre' },
  { pfad: 'en/after-the-fire-lighting-course/', sprache: 'en', jahre: 'years' },
];

const KINDER = REGLER.kinder;

/** The set finder of each language, the text of the link to it on this page, and its supervision sentence. */
const FINDER: Record<Sprache, { link: string; pfad: string; aufsicht: string }> = {
  de: { link: 'Set-Finder', pfad: 'set-finder/', aufsicht: 'Nur mit einem Erwachsenen direkt daneben.' },
  en: { link: 'set finder', pfad: 'en/set-finder/', aufsicht: 'Only with an adult right beside them.' },
};
/** The radio buttons of the hand by their labels. */
const HAND: Record<Sprache, Record<'keine' | Hand, string>> = {
  de: { keine: 'Keine Angabe', rechts: 'Rechts', links: 'Links' },
  en: { keine: 'Not specified', rechts: 'Right', links: 'Left' },
};

/** The age group of an age as the set finder names it ("9-11", "ab18"), from the data. */
function stufeFuer(alter: number) {
  const stufe = ALTERSSTUFEN.find((s) => alter >= s.von && alter <= s.bis);
  if (!stufe) throw new Error(`no age group for ${alter}`);
  return stufe.alter;
}

/** The fragment for an age and a hand, written out: "#alter=9-11&hand=links", without the hand if none is chosen. */
const fragment = (alter: number, hand?: Hand) => `#alter=${stufeFuer(alter)}${hand ? `&hand=${hand}` : ''}`;

/** The link to the set finder in the main content, by its text. */
const finderLink = (page: Page, sprache: Sprache) =>
  page.getByRole('main').getByRole('link', { name: FINDER[sprache].link, exact: true });

/** The base path of the site in this run ("/" or "/base/"), as the hrefs of its links begin. */
const basisPfad = (baseURL: string | undefined) => new URL(baseURL!.replace(/\/?$/, '/')).pathname;

/**
 * The link leads to the set finder of the language with the fragment of this age and hand, and nothing else in its
 * address (waits for it).
 */
async function finderLinkIst(
  page: Page,
  sprache: Sprache,
  ort: { basis: string; alter: number; hand?: Hand },
  wann: string,
) {
  await expect(finderLink(page, sprache), `the link to the set finder ${wann}`).toHaveAttribute(
    'href',
    `${ort.basis}${FINDER[sprache].pfad}${fragment(ort.alter, ort.hand)}`,
  );
}

test(
  'the age calculator on the page after the fire-lighting course answers the slider for every age from 5 to 17, German and English, and shows its defaults after going back; the link to the set finder follows its age group and hand, delivered without them',
  { tag: NUR_MOBIL_HELL },
  async ({ page, baseURL }) => {
    const basis = basisPfad(baseURL);
    for (const { pfad, sprache, jahre } of SEITEN) {
      await test.step(pfad, async () => {
        const fehler: string[] = [];
        page.removeAllListeners('pageerror');
        page.on('pageerror', (e) => fehler.push(e.message));
        // As delivered (no script): the link to the set finder without a fragment.
        const geliefert = await (await page.request.get(pfad)).text();
        expect(
          [...geliefert.matchAll(/<a\b[^>]*\bdata-finder-link\b[^>]*>/g)].map(([a]) => /\shref="([^"]*)"/.exec(a)?.[1]),
          'the link to the set finder as delivered',
        ).toEqual([`${basis}${FINDER[sprache].pfad}`]);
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
        await finderLinkIst(page, sprache, { basis, alter: KINDER.default }, 'as loaded');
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
          await finderLinkIst(page, sprache, { basis, alter }, `at ${alter} ${jahre}`);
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

        // The hand in the link: each radio button, "not specified" without it (the slider stands at the oldest age).
        const hand = (name: 'keine' | Hand) => rechner.getByRole('radio', { name: HAND[sprache][name], exact: true });
        await hand('rechts').press('Space');
        await finderLinkIst(page, sprache, { basis, alter: KINDER.max, hand: 'rechts' }, 'with "right"');
        await hand('links').press('Space');
        await finderLinkIst(page, sprache, { basis, alter: KINDER.max, hand: 'links' }, 'with "left"');
        await hand('keine').press('Space');
        await expect(hand('keine')).toBeChecked();
        await finderLinkIst(page, sprache, { basis, alter: KINDER.max }, 'with "not specified"');
        // The number field: a valid age at once while typing, one outside the range not, and the limit on leaving it.
        const feld = rechner.locator('#alt-alter-zahl');
        const zwoelf = 12;
        await feld.fill(String(zwoelf));
        await expect(regler).toHaveValue(String(zwoelf));
        await finderLinkIst(page, sprache, { basis, alter: zwoelf }, 'while typing 12');
        await feld.fill('25');
        await expect(regler, 'the slider while 25 is typed').toHaveValue(String(zwoelf));
        await finderLinkIst(page, sprache, { basis, alter: zwoelf }, 'while typing 25');
        await feld.blur();
        await expect(regler, 'the slider after leaving the field with 25').toHaveValue(String(KINDER.max));
        await finderLinkIst(page, sprache, { basis, alter: KINDER.max }, 'after leaving the field with 25');

        // Back on the page from another one, the calculator shows its defaults, the hand included (zurueck.ts), and the
        // link those of the defaults.
        await alterVeraendern(rechner, 'kinder', sprache);
        await finderLinkIst(
          page,
          sprache,
          { basis, alter: anderesAlter('kinder'), hand: 'links' },
          'before leaving the page',
        );
        await wegUndZurueck(page);
        await alterStandard(rechner, 'kinder', sprache, 'after going back');
        await finderLinkIst(page, sprache, { basis, alter: KINDER.default }, 'after going back');
        expect(fehler).toEqual([]);
      });
    }
  },
);

const ROH = rohSets();
/** The names of the sets a combination shows, in order (from the product files, setfinder-erwartung.ts). */
const namen = (k: Kombination, sprache: Sprache) => erwartung(ROH, k, sprache).treffer.map((t) => t.name[sprache]);
/** The address of the set finder of a language with a fragment. */
const finderAdresse = (baseURL: string | undefined, sprache: Sprache, hash: string) =>
  new URL(`${FINDER[sprache].pfad}${hash}`, baseURL!.replace(/\/?$/, '/')).href;

/**
 * The set finder shows a combination: the text of the chosen option of each dropdown (age, hand, purpose) and its sets
 * in order in the result region (waits for both). Returns the region.
 */
async function finderZeigt(page: Page, sprache: Sprache, k: Kombination, wann: string) {
  const t = AUSWAHL_TEXTE[sprache];
  await expect
    .poll(
      () =>
        page
          .locator('[data-setfinder] select')
          .evaluateAll((s) => s.map((x) => (x as HTMLSelectElement).selectedOptions[0]?.textContent?.trim())),
      `dropdowns of the set finder ${wann}`,
    )
    .toEqual([t.alter[k.alter], t.hand[k.hand], t.zweck[k.zweck]]);
  const region = page.getByRole('main').locator('[data-setfinder] [aria-live]');
  const soll = namen(k, sprache);
  expect(soll.length, `sets of ${JSON.stringify(k)} (control)`).toBeGreaterThan(0);
  await expect(region.locator('.sf-name').getByRole('link'), `sets of the set finder ${wann}`).toHaveText(soll);
  return region;
}

/** Chooses an option of a dropdown of the set finder by the texts of label and option. */
async function waehle<F extends keyof Kombination>(page: Page, sprache: Sprache, feld: F, wert: Kombination[F]) {
  const text = (AUSWAHL_TEXTE[sprache][feld] as Record<string, string>)[wert];
  await page.getByLabel(FELD_TEXTE[sprache][feld], { exact: true }).selectOption({ label: text });
}

test(
  'German: „10 Jahre, links“ through the link: the set finder shows 9 to 11 years, left-handers, beginners, the sets of that combination (the Beast 8 and the Silent Bushcraft set) and the supervision link; a change there replaces the fragment without a new history entry, reload and "back" to the set finder show the last choice; "back" to this page shows the defaults of the calculator, not the last choice',
  { tag: NUR_MOBIL_HELL },
  async ({ page, baseURL }) => {
    const basis = basisPfad(baseURL);
    const fehler: string[] = [];
    page.on('pageerror', (e) => fehler.push(e.message));
    await page.goto(SEITEN[0].pfad);
    const rechner = page.locator('[data-rechner="alter"]');
    // the operator's example: the slider as loaded at 10 years
    expect(KINDER.default, 'the default age').toBe(10);
    await expect(rechner.locator('#alt-alter')).toHaveValue('10');
    await rechner.getByRole('radio', { name: HAND.de.links, exact: true }).press('Space');
    await finderLinkIst(page, 'de', { basis, alter: 10, hand: 'links' }, 'with 10 years and "Links"');
    // This page's link to English carries the inputs that differ from the defaults (2 January 2027): the hand, not the
    // default age, and not the age group of the set finder.
    await expect(
      page.getByRole('navigation', { name: 'Sprache', exact: true }).getByRole('link', { name: 'EN (English)' }),
      'the language link of this page with 10 years and "Links"',
    ).toHaveAttribute('href', `${basis}en/after-the-fire-lighting-course/#hand=links`);
    await finderLink(page, 'de').click();
    await expect(page).toHaveURL(finderAdresse(baseURL, 'de', '#alter=9-11&hand=links'));

    const k: Kombination = { alter: '9-11', hand: 'links', zweck: START.zweck };
    const region = await finderZeigt(page, 'de', k, 'after following the link');
    // the operator's acceptance of 31 December 2026, with today's data: two sets
    expect(
      erwartung(ROH, k, 'de').treffer.map((t) => t.id),
      'the sets of 9 to 11 years, left-handers, beginners',
    ).toEqual(['set-forest-fundamentals-beast-8-zoll', 'set-silent-bushcraft-xxxl-sharpal-129n']);
    await expect(region.getByRole('link', { name: FINDER.de.aufsicht, exact: true })).toBeVisible();

    // A change replaces the fragment with the whole choice, without a new entry in the history.
    const eintraege = await page.evaluate(() => history.length);
    await waehle(page, 'de', 'zweck', 'handschuhe');
    const k2: Kombination = { ...k, zweck: 'handschuhe' };
    await finderZeigt(page, 'de', k2, 'after choosing gloves');
    await expect(page).toHaveURL(finderAdresse(baseURL, 'de', '#alter=9-11&hand=links&zweck=handschuhe'));
    expect(await page.evaluate(() => history.length), 'entries in the history').toBe(eintraege);
    await page.reload();
    await finderZeigt(page, 'de', k2, 'after reloading');

    await waehle(page, 'de', 'alter', '12-14');
    const k3: Kombination = { ...k2, alter: '12-14' };
    await finderZeigt(page, 'de', k3, 'after choosing 12 to 14 years');
    await expect(page).toHaveURL(finderAdresse(baseURL, 'de', '#alter=12-14&hand=links&zweck=handschuhe'));
    await wegUndZurueck(page);
    await finderZeigt(page, 'de', k3, 'back on the set finder from another page');

    // "Back" to this page: the calculator with its defaults (the page loaded again, zurueck.ts) and the link with them.
    await page.goBack();
    await expect(page).toHaveURL(new URL(SEITEN[0].pfad, baseURL!.replace(/\/?$/, '/')).href);
    await alterStandard(rechner, 'kinder', 'de', 'back from the set finder');
    await finderLinkIst(page, 'de', { basis, alter: KINDER.default }, 'back from the set finder');
    // and forward again: the last choice in the set finder
    await page.goForward();
    await finderZeigt(page, 'de', k3, 'forward again');
    expect(fehler).toEqual([]);
  },
);

test(
  'English: 12 and 16 years through the link: the set finder shows Age 12 to 14 and Age 15 to 17 with the default hand and purpose, the list of adults for beginners and the supervision link all the same',
  { tag: NUR_MOBIL_HELL },
  async ({ page, baseURL }) => {
    const basis = basisPfad(baseURL);
    for (const alter of [12, 16]) {
      await page.goto(SEITEN[1].pfad);
      const feld = page.locator('[data-rechner="alter"] #alt-alter-zahl');
      await feld.fill(String(alter));
      await feld.blur();
      await finderLinkIst(page, 'en', { basis, alter }, `at ${alter} years`);
      await finderLink(page, 'en').click();
      await expect(page).toHaveURL(finderAdresse(baseURL, 'en', `#alter=${stufeFuer(alter)}`));
      const k: Kombination = { ...START, alter: stufeFuer(alter) };
      const region = await finderZeigt(page, 'en', k, `at ${alter} years`);
      // the operator's acceptance of 31 December 2026: the same sets as for adults, the supervision link all the same;
      // since 1 January 2027 the Silent Bushcraft set has the Wildo striker from 15 (ANDERER_STRIKER_AB_15), as for
      // adults, and keeps the Sharpal up to 14: at 12 the list of adults without that exchange
      const mitSharpal = ROH.map((s) => ({ ...s, ab15: undefined }));
      expect(
        namen(k, 'en'),
        ab15(k.alter)
          ? `the sets at ${alter} years and from 18`
          : `the sets at ${alter} years and from 18 with the Sharpal`,
      ).toEqual(erwartung(ab15(k.alter) ? ROH : mitSharpal, START, 'en').treffer.map((t) => t.name.en));
      await expect(region.getByRole('link', { name: FINDER.en.aufsicht, exact: true })).toBeVisible();
    }
  },
);

test(
  'in a browser without URLSearchParams.size (older browsers), the link to the set finder still gets the age group as loaded and the hand after a change',
  { tag: NUR_MOBIL_HELL },
  async ({ page, baseURL }) => {
    const basis = basisPfad(baseURL);
    const fehler: string[] = [];
    page.on('pageerror', (e) => fehler.push(e.message));
    // before any script of the page: the getter that older browsers lack removed (src/lib/finder-fragment.ts)
    await page.addInitScript(() => Reflect.deleteProperty(URLSearchParams.prototype, 'size'));
    await page.goto(SEITEN[0].pfad);
    expect(await page.evaluate(() => 'size' in new URLSearchParams('a=1')), 'without size (control)').toBe(false);
    await finderLinkIst(page, 'de', { basis, alter: KINDER.default }, 'as loaded without size');
    await page
      .locator('[data-rechner="alter"]')
      .getByRole('radio', { name: HAND.de.links, exact: true })
      .press('Space');
    await finderLinkIst(page, 'de', { basis, alter: KINDER.default, hand: 'links' }, 'with "Links" without size');
    expect(fehler).toEqual([]);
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
