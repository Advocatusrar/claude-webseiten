// Taking the inputs of the calculators along (operator, 2 January 2027, src/lib/rechner-uebergabe.ts): „Der gewählte
// Stab geht vom Lebensdauer-Rechner mit zum Schnur-Rechner. Beim Sprachwechsel auf /rechner/, „Nach dem Feuerkurs“ und
// im Schnur-Artikel bleiben alle Eingaben der Rechner stehen. Neu laden danach: Standardwerte. Alter und Hand gehen
// nicht zum Schnur-Rechner … Ohne JavaScript bleiben die normalen Links.“ As a reader does it, with the real scripts:
// - Test case 1 of the order: the Beast 8 on /rechner/, then „Schnur-Rechner“: the cord calculator shows the Beast 8 with
//   the striker of its set, their values and the result it shows when the Beast 8 is chosen there by hand; the address
//   is the plain anchor again (no new history entry besides the link), the heading is the target and in view, and the
//   next Tab lands on „Welcher Stab?“. Reload: the defaults. Back: /rechner/ loaded again with its defaults and both
//   links as delivered; forward: the cord calculator with its defaults.
// - Test case 2: own rod with decimals, pulls, age 45 and left on /rechner/, then English: the same values, with a
//   decimal point, and their results (lifetime and age), the address without a fragment; back to German with the link of
//   the English page: the same again, with a decimal comma; reload: the defaults. Age, hand and the own rod never go to
//   the cord calculator, whose link keeps its anchor alone; the rod without a cord hole (Silent Bushcraft XXXL) brings
//   nothing there: „Eigener Stab“ and the defaults.
// - The article with the cord calculator: own lengths with decimals, a measured striker, paracord and a typed hole to
//   English: the same inputs and the same numbers in the result and in the line on the hole; then a measured rod with
//   the reader's own striker back to German: the same.
// - „Nach dem Feuerkurs“: 13 years and left to English and back, with the link to the set finder following the age group
//   and hand on both pages; then the way of the set finder as before (not rebuilt, checked along): 12 to 14, left,
//   then 15 to 17 and camping there and English: the English set finder shows that choice.
// - Without JavaScript: the link to the cord calculator and the language links as delivered, and the link leads to the
//   calculator.
// - Nothing is announced when a page opens with values brought along (on a paused clock, page.clock); a change after it
//   is. No uncaught error anywhere. Under the Content-Security-Policy of the server: trusted-types.spec.ts; invalid
//   values and the address in detail: tests/unit/rechner-uebergabe.test.ts.
// Behaviour only, no layout: one project (mobil-hell), where the language switcher is beside the site name.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { ergebnisSatz } from './altersrechner';
import type { Sprache } from './hilfen';
import { NUR_MOBIL_HELL } from './projekte';
import { lebensdauerSoll, zeigtErgebnis } from './rechner-zustaende';
import { AUSWAHL_TEXTE, type Kombination } from './setfinder-erwartung';
import { alterStandard } from './zurueck';

const BEAST = 'stab-forest-fundamentals-beast-8-zoll';
const OHNE_LOCH = 'stab-silent-bushcraft-xxxl';
const SHARPAL = 'striker-sharpal-129n';

/** The pages, written out (docs/spec-englisch.md, item 2). */
const PFAD = {
  rechner: { de: 'rechner/', en: 'en/calculators/' },
  kurs: { de: 'nach-dem-feuerkurs/', en: 'en/after-the-fire-lighting-course/' },
  schnur: { de: 'blog/verbindung-shockcord-worauf-achten/', en: 'en/blog/paracord-or-shock-cord/' },
  finder: { de: 'set-finder/', en: 'en/set-finder/' },
} as const;
const SPRACHWAHL: Record<Sprache, { nav: string; link: string }> = {
  de: { nav: 'Sprache', link: 'EN (English)' },
  en: { nav: 'Language', link: 'DE (Deutsch)' },
};
/** The names of the controls per language. */
const NAMEN = {
  de: { stab: 'Welcher Stab?', striker: 'Welcher Striker?', links: 'Links', finder: 'Set-Finder' },
  en: { stab: 'Which rod?', striker: 'Which striker?', links: 'Left', finder: 'set finder' },
} as const;
/** The result of the cord calculator at its start values (15 / 5 / 7, shock cord), rechner-schnur.spec.ts. */
const SCHNUR_START = { de: 'Schneide 105\u00a0cm Shockcord ab.', en: 'Cut 105\u00a0cm of shock cord.' };

/** The base path of the site in this run, as the hrefs begin, and the address of a path with a fragment. */
const basisPfad = (baseURL: string | undefined) => new URL(baseURL!.replace(/\/?$/, '/')).pathname;
const adresse = (baseURL: string | undefined, pfad: string) => new URL(pfad, baseURL!.replace(/\/?$/, '/')).href;

/** The link to the page in the other language, in the header. */
const sprachlink = (page: Page, sprache: Sprache) =>
  page
    .getByRole('navigation', { name: SPRACHWAHL[sprache].nav, exact: true })
    .getByRole('link', { name: SPRACHWAHL[sprache].link });
/** The links of the main content to the cord calculator, by their target. */
const schnurLinks = (page: Page) => page.getByRole('main').locator('a[href*="#rechner-schnur"]');

/** Records uncaught errors of the page. */
function fehlerProtokoll(page: Page): string[] {
  const fehler: string[] = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  return fehler;
}

/** Types into a number field and leaves it, as a reader does. */
async function tippe(feld: Locator, wert: string) {
  await feld.fill(wert);
  await feld.blur();
}

/** The cord calculator of the page. */
function schnur(page: Page, sprache: Sprache) {
  const r = page.locator('[data-rechner="schnur"]');
  return {
    r,
    stab: r.getByRole('combobox', { name: NAMEN[sprache].stab }),
    striker: r.getByRole('combobox', { name: NAMEN[sprache].striker }),
    feld: (name: string) => r.locator(`#sr-${name}`),
    paracord: r.getByRole('radio', { name: 'Paracord', exact: true }),
  };
}

/** What the cord calculator shows: both choices, the fields, the kind of cord and the texts of the result. */
const schnurZustand = (page: Page) =>
  page.locator('[data-rechner="schnur"]').evaluate((r) => ({
    werte: [...r.querySelectorAll<HTMLInputElement | HTMLSelectElement>('select, input:not([type="radio"])')].map(
      (e) => `${e.id}=${e.value}`,
    ),
    art: r.querySelector<HTMLInputElement>('input[name="sr-art"]:checked')?.value,
    loch: !r.querySelector<HTMLElement>('[data-loch]')!.hidden,
    ergebnis: [...r.querySelectorAll<HTMLElement>('[data-feld="satz"], [data-feld="schlaufe"], [data-loch-satz]')].map(
      (e) => (e.hidden ? '' : (e.textContent ?? '').trim()),
    ),
  }));

/** The numbers of each text, with a decimal point: the same result in both languages has the same ones. */
const zahlen = (texte: string[]) =>
  texte.map((t) =>
    [...t.matchAll(/\d+(?:[.,]\d+)?/g)]
      .map(([z]) => z.replace(',', '.'))
      // per text, in any order: the languages order a sentence differently
      .sort(),
  );

test.describe('the inputs of the calculators go along', { tag: NUR_MOBIL_HELL }, () => {
  test('test case 1: the Beast 8 to the cord calculator, as if chosen there; the plain anchor, the jump and the next Tab; reload, back and forward show the defaults', async ({
    page,
    baseURL,
  }) => {
    const fehler = fehlerProtokoll(page);
    const basis = basisPfad(baseURL);
    await page.goto(PFAD.rechner.de);
    const ld = page.locator('[data-rechner="lebensdauer"]');
    await ld.getByRole('combobox', { name: NAMEN.de.stab }).selectOption(BEAST);
    await expect(schnurLinks(page)).toHaveAttribute('href', `${basis}${PFAD.schnur.de}#rechner-schnur&stab=${BEAST}`);
    await expect(sprachlink(page, 'de')).toHaveAttribute('href', `${basis}${PFAD.rechner.en}#stab=${BEAST}`);
    // a mark on this page: back on it, the mark tells a page kept in the back/forward cache from one loaded again
    await page.evaluate(() => Object.assign(window, { __vorher: true }));
    const eintraege = await page.evaluate(() => history.length);
    await schnurLinks(page).click();

    await expect(page).toHaveURL(adresse(baseURL, `${PFAD.schnur.de}#rechner-schnur`));
    expect(await page.evaluate(() => history.length), 'one history entry, that of the link').toBe(eintraege + 1);
    const s = schnur(page, 'de');
    await expect(s.stab).toHaveValue(BEAST);
    const option = s.stab.locator(`option[value="${BEAST}"]`);
    const [striker, gesamt, stab] = await Promise.all(
      ['data-striker', 'data-gesamtlaenge_cm', 'data-stab_cm'].map((a) => option.getAttribute(a)),
    );
    expect(striker, 'the striker of the set of the Beast 8 (control)').toBeTruthy();
    await expect(s.striker).toHaveValue(striker!);
    await expect(s.feld('gesamtlaenge_cm')).toHaveValue(gesamt!.replace('.', ','));
    await expect(s.feld('stab_cm')).toHaveValue(stab!.replace('.', ','));
    await expect(s.r.locator('[data-feld="satz"]')).not.toHaveText(SCHNUR_START.de);
    // the jump: the heading is the target and in view, the next Tab lands on the first choice
    await expect(page.locator('#rechner-schnur:target')).toHaveCount(1);
    await expect(page.locator('#rechner-schnur')).toBeInViewport();
    await page.keyboard.press('Tab');
    await expect(s.stab).toBeFocused();
    const mitgebracht = await schnurZustand(page);

    await page.reload();
    await expect(page).toHaveURL(adresse(baseURL, `${PFAD.schnur.de}#rechner-schnur`));
    await expect(s.stab, 'after reloading').toHaveValue('');
    await expect(s.feld('gesamtlaenge_cm'), 'after reloading').toHaveValue('15');
    await expect(s.r.locator('[data-feld="satz"]'), 'after reloading').toHaveText(SCHNUR_START.de);
    // the same as the Beast 8 chosen here by hand
    await s.stab.selectOption(BEAST);
    await expect(s.striker).toHaveValue(striker!);
    expect(await schnurZustand(page), 'as if chosen by hand').toEqual(mitgebracht);

    await page.goBack();
    await expect(page).toHaveURL(adresse(baseURL, PFAD.rechner.de));
    expect(await page.evaluate(() => '__vorher' in window), 'loaded again (control)').toBe(false);
    await expect(ld.getByRole('combobox', { name: NAMEN.de.stab }), 'back on /rechner/').toHaveValue('');
    await expect(schnurLinks(page), 'back on /rechner/').toHaveAttribute(
      'href',
      `${basis}${PFAD.schnur.de}#rechner-schnur`,
    );
    await expect(sprachlink(page, 'de'), 'back on /rechner/').toHaveAttribute('href', `${basis}${PFAD.rechner.en}`);
    await page.goForward();
    await expect(page).toHaveURL(adresse(baseURL, `${PFAD.schnur.de}#rechner-schnur`));
    await expect(s.stab, 'forward again').toHaveValue('');
    await expect(s.r.locator('[data-feld="satz"]'), 'forward again').toHaveText(SCHNUR_START.de);
    expect(fehler).toEqual([]);
  });

  test('test case 2: the inputs of /rechner/ to English and back, decimal point and comma; reload the defaults; nothing of it and no rod without a hole to the cord calculator', async ({
    page,
    baseURL,
  }) => {
    const fehler = fehlerProtokoll(page);
    const basis = basisPfad(baseURL);
    await page.goto(PFAD.rechner.de);
    const ld = page.locator('[data-rechner="lebensdauer"]');
    const alter = page.locator('[data-rechner="alter"]');
    await tippe(ld.locator('#ld-nutzbare_laenge_cm-zahl'), '7,55');
    await tippe(ld.locator('#ld-durchmesser_mm-zahl'), '9,5');
    await tippe(ld.locator('#ld-zuege_pro_zuendung-zahl'), '8');
    await tippe(alter.locator('#alt-alter-zahl'), '45');
    await alter.getByRole('radio', { name: NAMEN.de.links, exact: true }).press('Space');
    const fragment = '#nutzbare_laenge_cm=7.55&durchmesser_mm=9.5&zuege_pro_zuendung=8&hand=links&alter=45';
    await expect(sprachlink(page, 'de')).toHaveAttribute('href', `${basis}${PFAD.rechner.en}${fragment}`);
    await expect(schnurLinks(page), 'no own rod, age or hand').toHaveAttribute(
      'href',
      `${basis}${PFAD.schnur.de}#rechner-schnur`,
    );
    const werte = { nutzbare_laenge_cm: 7.55, durchmesser_mm: 9.5, zuege_pro_zuendung: 8 };
    await zeigtErgebnis(ld, lebensdauerSoll(werte, 'de'), 'in German (control)');

    /** Both calculators show the values in the language of the page, and their results. */
    const zeigt = async (sprache: Sprache, wann: string) => {
      const z = (t: string) => (sprache === 'de' ? t.replace('.', ',') : t);
      await expect(ld.locator('#ld-nutzbare_laenge_cm-zahl'), wann).toHaveValue(z('7.55'));
      await expect(ld.locator('#ld-durchmesser_mm-zahl'), wann).toHaveValue(z('9.5'));
      await expect(ld.locator('#ld-zuege_pro_zuendung-zahl'), wann).toHaveValue('8');
      await expect(ld.locator('#ld-zuendungen_pro_woche-zahl'), wann).toHaveValue('3');
      await zeigtErgebnis(ld, lebensdauerSoll(werte, sprache), wann);
      await expect(alter.locator('#alt-alter-zahl'), wann).toHaveValue('45');
      await expect(alter.locator('#alt-alter'), wann).toHaveValue('45');
      await expect(alter.getByRole('radio', { name: NAMEN[sprache].links, exact: true }), wann).toBeChecked();
      await expect(alter.locator('[data-linkshaender-hinweis]'), wann).toBeVisible();
      await expect(alter.locator('[data-feld="satz"]'), wann).toHaveText(ergebnisSatz(45, sprache));
    };

    await sprachlink(page, 'de').click();
    await expect(page).toHaveURL(adresse(baseURL, PFAD.rechner.en));
    await zeigt('en', 'in English');
    await expect(sprachlink(page, 'en')).toHaveAttribute('href', `${basis}${PFAD.rechner.de}${fragment}`);
    await sprachlink(page, 'en').click();
    await expect(page).toHaveURL(adresse(baseURL, PFAD.rechner.de));
    await zeigt('de', 'back in German');

    await page.reload();
    await zeigtErgebnis(ld, lebensdauerSoll({}, 'de'), 'after reloading');
    await expect(ld.locator('#ld-nutzbare_laenge_cm-zahl'), 'after reloading').toHaveValue('6');
    await alterStandard(alter, 'erwachsene', 'de', 'after reloading');
    await expect(sprachlink(page, 'de'), 'after reloading').toHaveAttribute('href', `${basis}${PFAD.rechner.en}`);

    // the rod without a hole for a cord: the cord calculator stays at its own rod
    await ld.getByRole('combobox', { name: NAMEN.de.stab }).selectOption(OHNE_LOCH);
    await schnurLinks(page).click();
    await expect(page).toHaveURL(adresse(baseURL, `${PFAD.schnur.de}#rechner-schnur`));
    const s = schnur(page, 'de');
    await expect(s.stab).toHaveValue('');
    await expect(s.r.locator('[data-feld="satz"]')).toHaveText(SCHNUR_START.de);
    expect(fehler).toEqual([]);
  });

  test('the article with the cord calculator: own lengths, a striker, paracord and a typed hole to English; a rod with the own striker back to German; the same numbers', async ({
    page,
    baseURL,
  }) => {
    const fehler = fehlerProtokoll(page);
    const basis = basisPfad(baseURL);
    await page.goto(PFAD.schnur.de);
    const de = schnur(page, 'de');
    await tippe(de.feld('gesamtlaenge_cm'), '12,5');
    await tippe(de.feld('stab_cm'), '4,5');
    await de.striker.selectOption(SHARPAL);
    await de.paracord.press('Space');
    await expect(de.feld('loch_mm')).toBeVisible();
    await tippe(de.feld('loch_mm'), '3,5');
    await expect(sprachlink(page, 'de')).toHaveAttribute(
      'href',
      `${basis}${PFAD.schnur.en}#striker=${SHARPAL}&schnur=paracord&gesamtlaenge_cm=12.5&stab_cm=4.5&loch_mm=3.5`,
    );
    const deutsch = await schnurZustand(page);
    expect(deutsch.ergebnis.every(Boolean), `the result with the line on the hole (control): ${deutsch.ergebnis}`).toBe(
      true,
    );

    await sprachlink(page, 'de').click();
    // a switch of language is no jump: no fragment left
    await expect(page).toHaveURL(adresse(baseURL, PFAD.schnur.en));
    const en = schnur(page, 'en');
    await expect(en.feld('gesamtlaenge_cm')).toHaveValue('12.5');
    await expect(en.feld('stab_cm')).toHaveValue('4.5');
    await expect(en.stab).toHaveValue('');
    await expect(en.striker).toHaveValue(SHARPAL);
    await expect(en.paracord).toBeChecked();
    await expect(en.feld('loch_mm')).toHaveValue('3.5');
    const englisch = await schnurZustand(page);
    expect(
      englisch.werte.map((w) => w.replace(',', '.')),
      'the same inputs',
    ).toEqual(deutsch.werte.map((w) => w.replace(',', '.')));
    expect(zahlen(englisch.ergebnis), 'the same numbers in the result').toEqual(zahlen(deutsch.ergebnis));

    // a measured rod with the reader's own striker, back to German
    await en.stab.selectOption(BEAST);
    await en.striker.selectOption('');
    await expect(sprachlink(page, 'en')).toHaveAttribute('href', new RegExp(`#stab=${BEAST}&striker=&schnur=paracord`));
    const mitStab = await schnurZustand(page);
    await sprachlink(page, 'en').click();
    await expect(page).toHaveURL(adresse(baseURL, PFAD.schnur.de));
    await expect(de.stab).toHaveValue(BEAST);
    await expect(de.striker).toHaveValue('');
    await expect(de.paracord).toBeChecked();
    const zurueck = await schnurZustand(page);
    expect(
      zurueck.werte.map((w) => w.replace(',', '.')),
      'the same inputs',
    ).toEqual(mitStab.werte.map((w) => w.replace(',', '.')));
    expect(zahlen(zurueck.ergebnis), 'the same numbers in the result').toEqual(zahlen(mitStab.ergebnis));
    expect(fehler).toEqual([]);
  });

  test('„Nach dem Feuerkurs“: 13 years and left to English and back, the link to the set finder following them; then the way of the set finder as before: 15 to 17, left, camping to English', async ({
    page,
    baseURL,
  }) => {
    const fehler = fehlerProtokoll(page);
    const basis = basisPfad(baseURL);
    const rechner = page.locator('[data-rechner="alter"]');
    const finderLink = (sprache: Sprache) =>
      page.getByRole('main').getByRole('link', { name: NAMEN[sprache].finder, exact: true });
    /** The age calculator shows 13 years and the left hand, the link to the set finder their age group and hand. */
    const zeigt = async (sprache: Sprache, wann: string) => {
      await expect(rechner.locator('#alt-alter-zahl'), wann).toHaveValue('13');
      await expect(rechner.locator('#alt-alter'), wann).toHaveValue('13');
      await expect(rechner.getByRole('radio', { name: NAMEN[sprache].links, exact: true }), wann).toBeChecked();
      await expect(rechner.locator('[data-feld="satz"]'), wann).toHaveText(ergebnisSatz(13, sprache));
      await expect(finderLink(sprache), wann).toHaveAttribute(
        'href',
        `${basis}${PFAD.finder[sprache]}#alter=12-14&hand=links`,
      );
    };
    await page.goto(PFAD.kurs.de);
    await tippe(rechner.locator('#alt-alter-zahl'), '13');
    await rechner.getByRole('radio', { name: NAMEN.de.links, exact: true }).press('Space');
    await zeigt('de', 'in German');
    await expect(sprachlink(page, 'de')).toHaveAttribute('href', `${basis}${PFAD.kurs.en}#hand=links&alter=13`);
    await sprachlink(page, 'de').click();
    await expect(page).toHaveURL(adresse(baseURL, PFAD.kurs.en));
    await zeigt('en', 'in English');
    await sprachlink(page, 'en').click();
    await expect(page).toHaveURL(adresse(baseURL, PFAD.kurs.de));
    await zeigt('de', 'back in German');

    // the way of the set finder (31 December 2026), checked along
    const dropdowns = () =>
      page
        .locator('[data-setfinder] select')
        .evaluateAll((s) => s.map((x) => (x as HTMLSelectElement).selectedOptions[0]?.textContent?.trim()));
    const auswahl = (sprache: Sprache, k: Kombination) => {
      const t = AUSWAHL_TEXTE[sprache];
      return [t.alter[k.alter], t.hand[k.hand], t.zweck[k.zweck]];
    };
    await finderLink('de').click();
    await expect(page).toHaveURL(adresse(baseURL, `${PFAD.finder.de}#alter=12-14&hand=links`));
    await expect.poll(dropdowns).toEqual(auswahl('de', { alter: '12-14', hand: 'links', zweck: 'anfaenger' }));
    const k: Kombination = { alter: '15-17', hand: 'links', zweck: 'camping' };
    await page.locator('#sf-alter').selectOption(k.alter);
    await page.locator('#sf-zweck').selectOption(k.zweck);
    await expect(page.locator('[data-setfinder] [data-ergebnis]')).toHaveAttribute(
      'data-aktuell',
      '15-17|links|camping',
    );
    await sprachlink(page, 'de').click();
    await expect(page).toHaveURL(adresse(baseURL, `${PFAD.finder.en}#alter=15-17&hand=links&zweck=camping`));
    await expect.poll(dropdowns).toEqual(auswahl('en', k));
    expect(fehler).toEqual([]);
  });

  test('nothing is announced when a page opens with values brought along; a change after it is', async ({ page }) => {
    const fehler = fehlerProtokoll(page);
    await page.clock.install();
    for (const { pfad, aendern } of [
      {
        pfad: `${PFAD.schnur.de}#rechner-schnur&stab=${BEAST}`,
        aendern: () => schnur(page, 'de').striker.selectOption(SHARPAL),
      },
      {
        pfad: `${PFAD.rechner.de}#stab=${BEAST}&alter=45&hand=links`,
        aendern: () => page.locator('#alt-alter').press('ArrowRight'),
      },
    ]) {
      await test.step(pfad, async () => {
        await page.goto(pfad);
        await expect(page.locator('[data-rechner] [data-stab]').first(), 'control: taken over').toHaveValue(BEAST);
        // a second later, on a clock that stands still from then on: an announcement made as the page opened is shown
        await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
        const ansagen = page.locator('[data-rechner] [data-ansage]');
        expect(await ansagen.count(), 'live regions (control)').toBeGreaterThan(0);
        expect((await ansagen.allTextContents()).filter(Boolean), 'announced as the page opened').toEqual([]);
        await aendern();
        await page.clock.runFor(1000);
        expect((await ansagen.allTextContents()).filter(Boolean), 'announced after a change').toHaveLength(1);
      });
    }
    expect(fehler).toEqual([]);
  });
});

test.describe('without JavaScript', { tag: NUR_MOBIL_HELL }, () => {
  test.use({ javaScriptEnabled: false });

  test('the link to the cord calculator and the language links stay as delivered, and the link leads to the calculator', async ({
    page,
    baseURL,
  }) => {
    const basis = basisPfad(baseURL);
    await page.goto(PFAD.rechner.de);
    await expect(sprachlink(page, 'de')).toHaveAttribute('href', `${basis}${PFAD.rechner.en}`);
    await expect(schnurLinks(page)).toHaveAttribute('href', `${basis}${PFAD.schnur.de}#rechner-schnur`);
    await schnurLinks(page).click();
    await expect(page).toHaveURL(adresse(baseURL, `${PFAD.schnur.de}#rechner-schnur`));
    await expect(page.locator('#rechner-schnur')).toBeInViewport();
    await expect(sprachlink(page, 'de')).toHaveAttribute('href', `${basis}${PFAD.schnur.en}`);
  });
});
