// The cord calculator „Wie lang muss die Schnur sein?“ in the article on the connection (operator's decision of
// 27 December 2026, .claude/rules/rechner.md, "Schnur-Rechner"), as a reader uses it. The page as rendered and the
// mark in the text: tests/unit/rechner-schnur-seite.test.ts; the logic and the parts: tests/unit/rechner-schnur.test.ts.
//
// - Use (mobil-hell, under the Content-Security-Policy of docker/nginx.conf, astro preview sends none): as loaded the
//   own rod and striker with 15 / 5 / 7 and „Schneide 105 cm Shockcord ab.“ in large type (24 px, bold, by a class); a
//   measured rod fills its overall length and extension and brings the striker of its set (Ours Furtif: the Wildo
//   striker), the striker can be changed afterwards (Sharpal 129N); a changed value of a measured part makes its choice
//   jump to „Eigener Stab“ / „Eigener Striker“ and the line below says so, also in the announcement and as the
//   description of the choice; Paracord adds 10 cm; a value outside the measured range shows the hint, one outside the
//   field is limited on leaving it. Every result against the operator's formula, written out here with integers. No
//   violation of the policy, no uncaught error, no console error.
// - The check of the holes (mobil-hell, part A 3 of 27 December 2026 and its second addendum): only with paracord the
//   field „Kleinstes Loch an Stab und Striker“ and a line of the result are there, also in the announcement; with
//   shockcord neither, and nothing of it is announced. With a measured rod and striker the field holds the smaller of
//   their holes (loch_mm of the product files, two decimals), with a part of the reader's own it is empty and the line
//   asks to measure; a value the reader typed stays in the field when the choice jumps to the own part or another part
//   is chosen. With exactly one measured part the line (shown and announced) is about the smaller of the typed hole and
//   the known hole of that part, with two or none about the typed hole (operator, 27 December 2026): own rod, 4,5
//   typed, Sharpal 129N (4,84) 4,50, Wildo striker 2,74, a lower one typed that one; both measured, 4,5 typed over the
//   filled 3,24: 4,50, then the striker the own one: 3,24 of the rod, the field still 4,5; an emptied field stays empty
//   and the line asks to measure, also with one measured part. The line names the thickest of the three cords thinner
//   than the hole (550er 4 mm, 425er 3 mm, 275er 2,4 mm), the 425er also from 2,74 mm up to 3 mm, because it is soft
//   enough, and none below; the operator's check values: Ours Furtif and the Wildo set with the Wildo striker 2,74 mm
//   425er, 2,73 mm 275er, Light My Fire 4,05 mm 550er, Lebe die Wildnis 3,24 mm 425er. The field is limited to 1 to
//   15 mm on leaving it and may stay empty; the hole changes no choice. A word typed over the hole filled from two
//   measured parts is reset and counts as nothing typed: „Eigener Stab“ empties the field, the line asks to measure.
// - Keyboard (mobil-hell): rod and striker by the arrow keys, Tab through the fields, the cord by the arrow keys.
// - Before the announcement (mobil-hell, on a paused clock; reported on 28 December 2026): a value typed that makes the
//   choice jump, then at once a rod chosen again by key (Shift+Tab, arrow down): announced without „Wert geändert“;
//   both extensions typed one after the other (Tab between them), so rod and striker jump: both lines said, the rod
//   first; the same, then the striker chosen again by key: the line of the rod alone.
// - A press that leaves a field (mobil-hell, without scroll anchoring, as in Safari): field, choice and announcement
//   change at once, the announcement led by „Wert geändert“; what would move the target (the result, the line under
//   the choice, the hint outside the measured range, the hint at the field) waits until the press is over, so the first
//   press or tap works: „So rechnet der Rechner“ opens with the mouse, „Paracord“ is selected by a finger. The line
//   waits because it is hidden while a measured part is chosen (a measured part of this calculator has no line; a
//   line that is shown changes at once, regler-hinweis.spec.ts).
//   The same for the line on the hole: a hole outside the field, left by a press, is limited at once, its line waits
//   for the release.
//   (nachDemDruck in src/lib/regler.ts; reviewer's finding of 27 December 2026.)
// - Without JavaScript and after "back" (mobil-hell): the result of the start values; after "back" all at the start
//   values again (autocomplete="off", the radio buttons by the script), result and fields together.
// - axe (both projects, the colour scheme differs): the calculator with every line and hint shown (the field for the
//   hole and its line too) and „So rechnet der Rechner“ open.
// - Layout (SCHMAL_GROSS, desktop-dunkel): at 320 and 390 px with the default font size and twice the normal size
//   (browser font size 32 px), each with the font of the machine and with DejaVu Sans forced (the wider font of the
//   CI): the page does not scroll sideways, nothing of the calculator reaches past its box (ueberlauf.ts), as loaded and
//   with the longest rod name, both lines after a jump, paracord with the field for the hole and its longest line, a
//   hint at every field, the hint outside the measured range and the folded part open. The two extensions stand side
//   by side at 390 px with the default font size in both fonts (part A 1: the calculator is shorter on a phone). The
//   article page with these widths and sizes is in messfaelle() of schriftgroesse.ts (SCHNUR_RECHNER), so that
//   projekt-gleich.spec.ts guards the case.
// - In English (since 28 December 2026, en/blog/paracord-or-shock-cord/): the same component and script, so only what differs
//   in words and numbers, in one page load (desktop-dunkel; the German use runs in mobil-hell): as loaded 15 / 5 / 7 and
//   „Cut 105 cm of shock cord.“; the Wildo set fills 11 / 6.5 / 5.5 (decimal point) and with paracord the hole 2.74 of
//   the Wildo striker, the line „Paracord up to 3 mm (425) … because it is soft enough.“, shown and announced; „9.5“
//   typed is read, the choice jumps to „Your own rod“, said first in the announcement, and the line asks to measure; a
//   hole below the field is limited with an English hint, the line „None of the three paracords …“; the hint outside the
//   measured range; axe with all of that shown and „How the calculator works“ open, and nothing German in the
//   calculator (sprachen.ts). Layout (SCHMAL_GROSS) as above at 320 px with twice the normal size, and at 390 px with
//   the default size, where both extensions stand side by side although their labels take different numbers of lines.
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { cspAusNginx } from './csp';
import type { Sprache } from './hilfen';
import { NUR_DESKTOP_DUNKEL, NUR_MOBIL_HELL, SCHMAL_GROSS } from './projekte';
import { BREITE_SCHRIFT, laden, SCHNUR_RECHNER, seitenschrift, type Vergroesserung } from './schriftgroesse';
import { deutscheStellen } from './sprachen';
import { seitenlage } from './ueberlauf';
import { wegUndZurueck } from './zurueck';

const SEITE = SCHNUR_RECHNER.seite;
const SEITE_EN = SCHNUR_RECHNER.en.seite;
const NB = '\u00a0';
const STAB_GEAENDERT = 'Wert geändert: Die Auswahl steht jetzt auf „Eigener Stab“.';
const STRIKER_GEAENDERT = 'Wert geändert: Die Auswahl steht jetzt auf „Eigener Striker“.';
const UNGEMESSEN = `Außerhalb von 9,5 bis 23,3${NB}cm Gesamtlänge habe ich nicht gemessen.`;
const MISS = 'Miss das kleinste Loch, dann sagt dir der Rechner, welches Paracord passt.';
const STAB_GEAENDERT_EN = 'Value changed: the choice is now ‘Your own rod’.';
const MISS_EN = 'Measure the smallest hole and the calculator will tell you which paracord fits.';

/**
 * The line on the hole, written out from the operator's wording (not from src/lib): the thickest cord thinner than the
 * hole; the 425er (3 mm) also from 2,74 mm, because it is soft enough (second addendum of 27 December 2026); none below.
 */
function lochSoll(mm: number): string {
  const durch = `Durch das kleinste Loch (${mm.toFixed(2).replace('.', ',')}${NB}mm) passt`;
  if (mm > 4) return `${durch} rechnerisch Paracord bis 4${NB}mm (550er).`;
  if (mm > 3) return `${durch} rechnerisch Paracord bis 3${NB}mm (425er).`;
  if (mm >= 2.74) return `${durch} Paracord bis 3${NB}mm (425er), weil es weich genug ist.`;
  if (mm > 2.4) return `${durch} rechnerisch Paracord bis 2,4${NB}mm (275er).`;
  return `${durch} keins der drei Paracords (2,4, 3 und 4${NB}mm).`;
}

/** The same line in English, from the English wording of 28 December 2026: „on paper“, the cord by its number alone. */
function lochSollEn(mm: number): string {
  const durch = `fits through the smallest hole (${mm.toFixed(2)}${NB}mm)`;
  if (mm > 4) return `On paper, paracord up to 4${NB}mm (550) ${durch}.`;
  if (mm > 3) return `On paper, paracord up to 3${NB}mm (425) ${durch}.`;
  if (mm >= 2.74) return `Paracord up to 3${NB}mm (425) ${durch} because it is soft enough.`;
  if (mm > 2.4) return `On paper, paracord up to 2.4${NB}mm (275) ${durch}.`;
  return `None of the three paracords (2.4, 3 and 4${NB}mm) ${durch}.`;
}

/**
 * Waits for the announcement, which comes after a pause of 400 ms, polling more often than toHaveText (its steps of
 * 100, 250 and 500 ms would find it only after 850 ms).
 */
const angesagt = (ansage: Locator, text: string) =>
  expect.poll(() => ansage.textContent(), { intervals: [50] }).toBe(text);

type Art = 'Shockcord' | 'Paracord';

/**
 * The operator's formula (27 December 2026) in 1/10,000 cm, not read from rechner.json: pull 23.62 + 0.786 × overall
 * length, loop pull + both extensions + reserve (paracord 5), cut 2 × (loop + 5) rounded up. Sentence and loop as shown.
 */
function soll(gesamt: number, stab: number, striker: number, art: Art = 'Shockcord', sprache: Sprache = 'de') {
  const schlaufe = Math.round(236_200 + 7_860 * gesamt + 10_000 * (stab + striker) + (art === 'Paracord' ? 50_000 : 0));
  const zuschnitt = Math.floor((2 * (schlaufe + 50_000) + 9_999) / 10_000);
  const cm = String(Math.floor((schlaufe + 500) / 1_000) / 10);
  if (sprache === 'en')
    return {
      satz: `Cut ${zuschnitt}${NB}cm of ${art === 'Paracord' ? 'paracord' : 'shock cord'}.`,
      schlaufe: `Finished loop from hole to hole: ${cm}${NB}cm`,
    };
  return {
    satz: `Schneide ${zuschnitt}${NB}cm ${art} ab.`,
    schlaufe: `Fertige Schlaufe von Loch zu Loch: ${cm.replace('.', ',')}${NB}cm`,
  };
}

/** Measurements of a product file. */
const messung = (id: string): Record<string, number> =>
  JSON.parse(readFileSync(new URL(`../../src/content/produkte/${id}.json`, import.meta.url), 'utf8')).messungen;

const zahl = (n: number) => String(n).replace('.', ',');

/** The accessible names of the controls per language. */
const NAMEN = {
  de: {
    stab: 'Welcher Stab?',
    striker: 'Welcher Striker?',
    loch: 'Kleinstes Loch an Stab und Striker',
    art: { Shockcord: 'Shockcord', Paracord: 'Paracord' },
  },
  en: {
    stab: 'Which rod?',
    striker: 'Which striker?',
    loch: 'Smallest hole in the rod and striker',
    art: { Shockcord: 'Shock cord', Paracord: 'Paracord' },
  },
} as const;

/** The parts of the calculator, found by their names in the language of the page. */
function schnur(page: Page, sprache: Sprache = 'de') {
  const n = NAMEN[sprache];
  const r = page.locator('[data-rechner="schnur"]');
  const feld = (name: string) => r.locator(`#sr-${name}`);
  return {
    r,
    stab: r.getByRole('combobox', { name: n.stab }),
    striker: r.getByRole('combobox', { name: n.striker }),
    stabInfo: r.locator('[data-stab-info]'),
    strikerInfo: r.locator('[data-striker-info]'),
    ungemessen: r.locator('[data-ungemessen]'),
    ansage: r.locator('[data-ansage]'),
    loch: r.getByRole('textbox', { name: n.loch }),
    lochSatz: r.locator('[data-loch-satz]'),
    lochHinweis: r.locator('[data-hinweis="loch_mm"]'),
    feld,
    art: (art: Art) => r.getByRole('radio', { name: n.art[art] }),
    /** The three number fields. */
    werte: async (gesamt: string, stab: string, striker: string) => {
      await expect(feld('gesamtlaenge_cm')).toHaveValue(gesamt);
      await expect(feld('stab_cm')).toHaveValue(stab);
      await expect(feld('striker_cm')).toHaveValue(striker);
    },
    /** Sentence and loop of the result. */
    ergebnis: async (e: ReturnType<typeof soll>) => {
      await expect(r.locator('[data-feld="satz"]')).toHaveText(e.satz);
      await expect(r.locator('[data-feld="schlaufe"]')).toHaveText(e.schlaufe);
    },
  };
}

/** Types a value into a number field and leaves it, as a reader does. */
async function tippe(feld: Locator, wert: string): Promise<void> {
  await feld.fill(wert);
  await feld.blur();
}

/** Brings the element to the middle of the viewport at once (no smooth scrolling) and returns its box there. */
async function inDerMitte(el: Locator): Promise<{ x: number; y: number; width: number; height: number }> {
  await el.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const box = await el.boundingBox();
  if (!box) throw new Error('no box');
  return box;
}

/**
 * Control: what was written after the press moved the element by more than half its height, so writing it during the
 * press would have moved the element away from under the pointer (the release, and so the click, would have missed it).
 */
async function hatVerschoben(el: Locator, vorher: { y: number; height: number }): Promise<void> {
  const nachher = await el.boundingBox();
  expect(Math.abs((nachher?.y ?? vorher.y) - vorher.y), 'control: the target moves after the release').toBeGreaterThan(
    vorher.height / 2,
  );
}

/**
 * Loads the page on a clock that stands still from then on (time passes only where the test lets it, so no hint of a
 * typing pause turns up between reading a box and pressing it), without scroll anchoring, as in Safari: what appears
 * above the content of the viewport moves it on the screen.
 */
async function ladenOhneAnker(page: Page): Promise<void> {
  await page.clock.install();
  await page.goto(SEITE);
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
  await page.addStyleTag({ content: '* { overflow-anchor: none !important; }' });
}

type MitProtokoll = Window & { cspVerstoesse?: string[] };

/** Puts the policy of the web server on the page and records violations, uncaught errors and console errors. */
async function mitRichtlinie(page: Page, baseURL: string | undefined) {
  const adresse = new URL(SEITE, baseURL).href;
  const csp = cspAusNginx();
  await page.route(
    (url) => url.href === adresse,
    async (route) => {
      const antwort = await route.fetch();
      await route.fulfill({
        response: antwort,
        headers: { ...antwort.headers(), 'content-security-policy': csp },
      });
    },
  );
  await page.addInitScript(() => {
    const protokoll: string[] = [];
    (window as MitProtokoll).cspVerstoesse = protokoll;
    window.addEventListener('securitypolicyviolation', (e) => protokoll.push(`${e.effectiveDirective}: ${e.sample}`));
  });
  const fehler: string[] = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') fehler.push(m.text());
  });
  return async () => {
    // what the page did; the control below logs a violation of its own
    const bisher = [...fehler];
    // control: the policy is in force (Trusted Types refuse a string), its violation arrives after all earlier ones
    const kontrolle = await page.evaluate(() => {
      try {
        document.createElement('div').innerHTML = 'kontrolle';
        return 'no error';
      } catch (e) {
        return e instanceof Error ? e.name : String(e);
      }
    });
    expect(kontrolle).toBe('TypeError');
    await expect
      .poll(() => page.evaluate(() => (window as MitProtokoll).cspVerstoesse ?? []))
      .toContainEqual(expect.stringContaining('kontrolle'));
    const verstoesse = await page.evaluate(() => (window as MitProtokoll).cspVerstoesse ?? []);
    expect({
      verstoesse: verstoesse.filter((v) => !v.includes('kontrolle')),
      fehler: bisher,
    }).toEqual({
      verstoesse: [],
      fehler: [],
    });
  };
}

test.describe('Schnur-Rechner', () => {
  test(
    'a measured rod brings its striker, both can be changed, a changed value jumps to the own part',
    { tag: NUR_MOBIL_HELL },
    async ({ page, baseURL }) => {
      const pruefeProtokoll = await mitRichtlinie(page, baseURL);
      await page.goto(SEITE);
      const s = schnur(page);
      const ours = messung('stab-ours-furtif-xl');
      const wildo = messung('striker-wildo-fire-flash-pro-large');
      const sharpal = messung('striker-sharpal-129n');

      await test.step('as loaded: own rod and striker, 15 / 5 / 7, 105 cm shockcord', async () => {
        await expect(s.stab).toHaveValue('');
        await expect(s.striker).toHaveValue('');
        await s.werte('15', '5', '7');
        await expect(s.art('Shockcord')).toBeChecked();
        await s.ergebnis(soll(15, 5, 7));
        await expect(s.r.locator('[data-feld="satz"]')).toHaveText(`Schneide 105${NB}cm Shockcord ab.`);
        // large by the class .ergebnis-gross, not by an inline style
        expect(
          await s.r
            .locator('[data-feld="satz"]')
            .evaluate((el) => [
              getComputedStyle(el).fontSize,
              getComputedStyle(el).fontWeight,
              el.getAttribute('style'),
            ]),
        ).toEqual(['24px', '700', null]);
        await expect(s.ungemessen).toBeHidden();
        await expect(s.stabInfo).toBeHidden();
        await expect(s.strikerInfo).toBeHidden();
      });

      await test.step('Ours Furtif: its values, the Wildo striker of its set, the result announced', async () => {
        await s.stab.selectOption('stab-ours-furtif-xl');
        await expect(s.striker).toHaveValue('striker-wildo-fire-flash-pro-large');
        await s.werte(zahl(ours.gesamtlaenge_cm), zahl(ours.paracord_max_cm), zahl(wildo.paracord_cm));
        const e = soll(ours.gesamtlaenge_cm, ours.paracord_max_cm, wildo.paracord_cm);
        await s.ergebnis(e);
        await expect(s.ansage).toHaveText(`${e.satz} ${e.schlaufe}.`);
        await expect(s.stabInfo).toBeHidden();
        await expect(s.strikerInfo).toBeHidden();
      });

      await test.step('the striker changed to Sharpal 129N: the rod stays chosen', async () => {
        await s.striker.selectOption('striker-sharpal-129n');
        await expect(s.stab).toHaveValue('stab-ours-furtif-xl');
        await s.werte(zahl(ours.gesamtlaenge_cm), zahl(ours.paracord_max_cm), zahl(sharpal.paracord_cm));
        await s.ergebnis(soll(ours.gesamtlaenge_cm, ours.paracord_max_cm, sharpal.paracord_cm));
      });

      await test.step('the extension at the rod changed: „Eigener Stab“, said in the line and first in the announcement', async () => {
        await tippe(s.feld('stab_cm'), '6');
        await expect(s.stab).toHaveValue('');
        await expect(s.stabInfo).toHaveText(STAB_GEAENDERT);
        await expect(s.stabInfo).toBeVisible();
        // the line describes the choice (aria-describedby)
        await expect(s.stab).toHaveAccessibleDescription(STAB_GEAENDERT);
        await expect(s.striker).toHaveValue('striker-sharpal-129n');
        await expect(s.strikerInfo).toBeHidden();
        const e = soll(ours.gesamtlaenge_cm, 6, sharpal.paracord_cm);
        await s.ergebnis(e);
        await expect(s.ansage).toHaveText(`${STAB_GEAENDERT} ${e.satz} ${e.schlaufe}.`);
      });

      await test.step('the extension at the striker changed: „Eigener Striker“; then paracord, 10 cm more', async () => {
        await tippe(s.feld('striker_cm'), '3');
        await expect(s.striker).toHaveValue('');
        await expect(s.strikerInfo).toHaveText(STRIKER_GEAENDERT);
        await expect(s.striker).toHaveAccessibleDescription(STRIKER_GEAENDERT);
        const ohne = soll(ours.gesamtlaenge_cm, 6, 3);
        await s.ergebnis(ohne);
        // the line before the result (a change within the pause of the announcement would keep it in front)
        await expect(s.ansage).toHaveText(`${STRIKER_GEAENDERT} ${ohne.satz} ${ohne.schlaufe}.`);
        await s.art('Paracord').check();
        const e = soll(ours.gesamtlaenge_cm, 6, 3, 'Paracord');
        await s.ergebnis(e);
        // own rod and own striker: the field for the hole is empty, the line asks to measure, also in the announcement
        await expect(s.loch).toHaveValue('');
        await expect(s.lochSatz).toHaveText(MISS);
        await expect(s.ansage).toHaveText(`${e.satz} ${e.schlaufe}. ${MISS}`);
      });

      await test.step('another rod: its striker again; „Eigener Stab“ brings back the own values, the striker stays', async () => {
        const lmf = messung('stab-light-my-fire-army');
        const lmfStriker = messung('striker-light-my-fire-army');
        await s.stab.selectOption('stab-light-my-fire-army');
        await expect(s.striker).toHaveValue('striker-light-my-fire-army');
        await expect(s.stabInfo).toBeHidden();
        await expect(s.strikerInfo).toBeHidden();
        await s.werte('9,5', '7', '7,5');
        expect([lmf.gesamtlaenge_cm, lmf.paracord_max_cm, lmfStriker.paracord_cm]).toEqual([9.5, 7, 7.5]);
        // the operator's check value: 111.2 before rounding up
        const e = soll(9.5, 7, 7.5, 'Paracord');
        await s.ergebnis(e);
        await expect(s.r.locator('[data-feld="satz"]')).toHaveText(`Schneide 112${NB}cm Paracord ab.`);
        // both measured: the smaller hole, that of the striker (4,05 mm), the 550er
        await expect(s.loch).toHaveValue('4,05');
        await expect(s.lochSatz).toHaveText(lochSoll(4.05));
        await expect(s.ansage).toHaveText(`${e.satz} ${e.schlaufe}. ${lochSoll(4.05)}`);
        await s.stab.selectOption('');
        await s.werte(zahl(ours.gesamtlaenge_cm), '6', '7,5');
        await expect(s.striker).toHaveValue('striker-light-my-fire-army');
        // an own part: empty again
        await expect(s.loch).toHaveValue('');
        await expect(s.lochSatz).toHaveText(MISS);
      });

      await test.step('outside the measured range: the hint; outside the field: limited on leaving it', async () => {
        await s.feld('gesamtlaenge_cm').fill('25');
        await expect(s.ungemessen).toBeVisible();
        await expect(s.ungemessen).toHaveText(`Außerhalb von 9,5 bis 23,3${NB}cm Gesamtlänge habe ich nicht gemessen.`);
        await s.ergebnis(soll(25, 6, 7.5, 'Paracord'));
        await tippe(s.feld('gesamtlaenge_cm'), '40');
        await expect(s.feld('gesamtlaenge_cm')).toHaveValue('30');
        await expect(s.r.locator('[data-hinweis="gesamtlaenge_cm"]')).toContainText(`Auf 30${NB}cm begrenzt.`);
        await s.ergebnis(soll(30, 6, 7.5, 'Paracord'));
        await expect(s.ansage).toContainText(`Außerhalb von 9,5 bis 23,3${NB}cm Gesamtlänge`);
        await tippe(s.feld('gesamtlaenge_cm'), '23,3');
        await expect(s.ungemessen).toBeHidden();
        await tippe(s.feld('stab_cm'), '-1');
        await expect(s.feld('stab_cm')).toHaveValue('0');
        await s.ergebnis(soll(23.3, 0, 7.5, 'Paracord'));
        await expect(s.r).not.toContainText(/NaN|undefined|Infinity/);
      });

      await pruefeProtokoll();
    },
  );

  test(
    'the check of the holes: only with paracord, filled from two measured parts, empty with an own part, the thickest cord through the hole',
    { tag: NUR_MOBIL_HELL },
    async ({ page }) => {
      await page.goto(SEITE);
      const s = schnur(page);
      const loch = (id: string) => messung(id).loch_mm;

      await test.step('shockcord: neither the field nor the line, nothing of it announced', async () => {
        await expect(s.loch).toBeHidden();
        await expect(s.lochSatz).toBeHidden();
        await s.stab.selectOption('stab-light-my-fire-army');
        const e = soll(9.5, 7, 7.5);
        await expect(s.ansage).toHaveText(`${e.satz} ${e.schlaufe}.`);
        await expect(s.loch).toBeHidden();
        await expect(s.lochSatz).toBeHidden();
        await s.stab.selectOption('');
        await s.striker.selectOption('');
        await s.werte('15', '5', '7');
      });

      await test.step('paracord with the own parts: the field empty, the line asks to measure, also announced', async () => {
        await s.art('Paracord').check();
        await expect(s.loch).toBeVisible();
        await expect(s.loch).toHaveValue('');
        await expect(s.lochSatz).toBeVisible();
        await expect(s.lochSatz).toHaveText(MISS);
        const e = soll(15, 5, 7, 'Paracord');
        await expect(s.ansage).toHaveText(`${e.satz} ${e.schlaufe}. ${MISS}`);
        // the field is described by its range and names its unit
        await expect(s.loch).toHaveAccessibleDescription(`1 bis 15${NB}mm`);
        await expect(s.r.locator('#sr-loch_mm-einheit')).toHaveText('mm');
      });

      await test.step('the operator’s check values: the smaller hole of rod and striker, and the cord through it', async () => {
        for (const [stab, striker, mm] of [
          ['stab-light-my-fire-army', 'striker-light-my-fire-army', 4.05],
          ['stab-lebe-die-wildnis-xxl', 'striker-lebe-die-wildnis-xxl', 3.24],
          ['stab-wildo-fire-flash-pro-large', 'striker-wildo-fire-flash-pro-large', 2.74],
          ['stab-ours-furtif-xl', 'striker-wildo-fire-flash-pro-large', 2.74],
        ] as const) {
          await s.stab.selectOption(stab);
          await expect(s.striker, stab).toHaveValue(striker);
          expect(Math.min(loch(stab), loch(striker)), `${stab}: the smaller hole of the product files`).toBe(mm);
          await expect(s.loch, stab).toHaveValue(mm.toFixed(2).replace('.', ','));
          await expect(s.lochSatz, stab).toHaveText(lochSoll(mm));
        }
        // the Ours Furtif with the Sharpal 129N: its own hole is the smaller one now
        await s.striker.selectOption('striker-sharpal-129n');
        const mm = Math.min(loch('stab-ours-furtif-xl'), loch('striker-sharpal-129n'));
        await expect(s.loch).toHaveValue(zahl(mm));
        await expect(s.lochSatz).toHaveText(lochSoll(mm));
        await expect(s.stab, 'the rod stays').toHaveValue('stab-ours-furtif-xl');
      });

      await test.step('a hole typed: the line at once, at the borders of the cords; the hole changes no choice', async () => {
        for (const [wert, mm] of [
          ['2,73', 2.73],
          ['2,74', 2.74],
          ['3', 3],
          ['3,01', 3.01],
          ['4', 4],
          ['4,01', 4.01],
          ['2,41', 2.41],
          ['2,4', 2.4],
          ['2,3', 2.3],
        ] as const) {
          await s.loch.fill(wert);
          await expect(s.lochSatz, wert).toHaveText(lochSoll(mm));
        }
        await s.loch.blur();
        await expect(s.loch).toHaveValue('2,3');
        await expect(s.stab).toHaveValue('stab-ours-furtif-xl');
        await expect(s.striker).toHaveValue('striker-sharpal-129n');
        await expect(s.stabInfo).toBeHidden();
        await expect(s.strikerInfo).toBeHidden();
        const ours = messung('stab-ours-furtif-xl');
        const e = soll(
          ours.gesamtlaenge_cm,
          ours.paracord_max_cm,
          messung('striker-sharpal-129n').paracord_cm,
          'Paracord',
        );
        await s.ergebnis(e);
        await expect(s.ansage).toHaveText(`${e.satz} ${e.schlaufe}. ${lochSoll(2.3)}`);
      });

      await test.step('outside the field: limited on leaving it; empty may stay empty; a word is no number', async () => {
        await tippe(s.loch, '0,5');
        await expect(s.loch).toHaveValue('1');
        await expect(s.lochHinweis).toHaveText(`Auf 1${NB}mm begrenzt. Erlaubt sind 1${NB}mm bis 15${NB}mm.`);
        await expect(s.lochSatz).toHaveText(lochSoll(1));
        await tippe(s.loch, '20');
        await expect(s.loch).toHaveValue('15');
        await expect(s.lochSatz).toHaveText(lochSoll(15));
        await tippe(s.loch, '');
        await expect(s.loch).toHaveValue('');
        await expect(s.lochHinweis).toHaveText('');
        await expect(s.loch).not.toHaveAttribute('aria-invalid', 'true');
        await expect(s.lochSatz).toHaveText(MISS);
        await tippe(s.loch, 'x');
        await expect(s.lochHinweis).toHaveText('Keine gültige Zahl.');
        await expect(s.lochSatz).toHaveText(MISS);
        await expect(s.r).not.toContainText(/NaN|undefined|Infinity/);
      });

      await test.step('two measured parts, a word typed over the filled hole: reset, not typed; „Eigener Stab“ empties the field', async () => {
        await s.stab.selectOption('stab-light-my-fire-army');
        await expect(s.striker).toHaveValue('striker-light-my-fire-army');
        await expect(s.loch).toHaveValue('4,05');
        await tippe(s.loch, 'x');
        await expect(s.loch).toHaveValue('4,05');
        await expect(s.lochHinweis).toHaveText(`Keine gültige Zahl, zurückgesetzt auf 4,05${NB}mm.`);
        await s.stab.selectOption('');
        await expect(s.striker).toHaveValue('striker-light-my-fire-army');
        await expect(s.loch).toHaveValue('');
        await expect(s.lochSatz).toHaveText(MISS);
      });

      await test.step('a measured part changed: with nothing typed the field empties, a hole the reader typed stays', async () => {
        await s.stab.selectOption('stab-light-my-fire-army');
        await expect(s.loch).toHaveValue('4,05');
        await expect(s.lochHinweis).toHaveText('');
        await tippe(s.feld('stab_cm'), '6');
        await expect(s.stab).toHaveValue('');
        await expect(s.loch).toHaveValue('');
        await expect(s.lochSatz).toHaveText(MISS);
        await s.stab.selectOption('stab-light-my-fire-army');
        await expect(s.loch).toHaveValue('4,05');
        await tippe(s.loch, '3,5');
        await tippe(s.feld('striker_cm'), '6');
        await expect(s.striker).toHaveValue('');
        await expect(s.loch).toHaveValue('3,5');
        await expect(s.lochSatz).toHaveText(lochSoll(3.5));
        const e = soll(9.5, 7, 6, 'Paracord');
        await expect(s.ansage).toHaveText(`${STRIKER_GEAENDERT} ${e.satz} ${e.schlaufe}. ${lochSoll(3.5)}`);
      });

      await test.step('back to shockcord: field and line gone, the announcement without them', async () => {
        await s.art('Shockcord').check();
        await expect(s.loch).toBeHidden();
        await expect(s.lochSatz).toBeHidden();
        const e = soll(9.5, 7, 6);
        await s.ergebnis(e);
        await expect(s.ansage).toHaveText(`${e.satz} ${e.schlaufe}.`);
        await expect(s.ansage).not.toContainText(/kleinste Loch|Paracords/);
      });

      await test.step('one measured part: the field keeps the typed hole, line and announcement take the smaller of it and the known hole', async () => {
        const wildo = messung('striker-wildo-fire-flash-pro-large');
        expect(
          [loch('striker-sharpal-129n'), wildo.loch_mm],
          'control: the holes of the Sharpal 129N and the Wildo striker',
        ).toEqual([4.84, 2.74]);
        await s.art('Paracord').check();
        await s.stab.selectOption('');
        await tippe(s.feld('gesamtlaenge_cm'), '15');
        await tippe(s.feld('stab_cm'), '5');
        await s.striker.selectOption('striker-sharpal-129n');
        // below the known hole of the Sharpal 129N: the typed hole
        await tippe(s.loch, '4,5');
        await expect(s.lochSatz).toHaveText(lochSoll(4.5));
        // own rod and the Wildo striker: the field keeps 4,5, line and announcement are about its 2,74
        await s.striker.selectOption('striker-wildo-fire-flash-pro-large');
        await expect(s.loch).toHaveValue('4,5');
        await expect(s.lochSatz).toHaveText(lochSoll(2.74));
        const e = soll(15, 5, wildo.paracord_cm, 'Paracord');
        await angesagt(s.ansage, `${e.satz} ${e.schlaufe}. ${lochSoll(2.74)}`);
        await expect(s.lochHinweis).toHaveText('');
        await expect(s.stab, 'the hole changes no choice').toHaveValue('');
        // typed with the part chosen: below its hole the typed one; above it (20, limited to 15 on leaving) its hole
        await tippe(s.loch, '2,3');
        await expect(s.lochSatz).toHaveText(lochSoll(2.3));
        await tippe(s.loch, '20');
        await expect(s.loch).toHaveValue('15');
        await expect(s.lochSatz).toHaveText(lochSoll(2.74));
        await expect(s.striker).toHaveValue('striker-wildo-fire-flash-pro-large');
        // the Sharpal 129N again: its hole (4,84) at most, the field still 15
        await s.striker.selectOption('striker-sharpal-129n');
        await expect(s.loch).toHaveValue('15');
        await expect(s.lochSatz).toHaveText(lochSoll(4.84));
        // no measured part: the typed hole as it was typed
        await s.striker.selectOption('');
        await expect(s.loch).toHaveValue('15');
        await expect(s.lochSatz).toHaveText(lochSoll(15));
      });

      await test.step('two measured parts: a hole typed over the filled one counts as typed; one part the own one: the hole of the other at most, the field keeps it', async () => {
        const ldw = messung('stab-lebe-die-wildnis-xxl');
        await s.stab.selectOption('stab-lebe-die-wildnis-xxl');
        await expect(s.striker).toHaveValue('striker-lebe-die-wildnis-xxl');
        await expect(s.loch).toHaveValue('3,24');
        expect(ldw.loch_mm, 'control: the rod has the smaller hole').toBe(3.24);
        await tippe(s.loch, '4,5');
        // wider than the hole of the rod, but both parts are measured: the typed hole
        await expect(s.loch).toHaveValue('4,5');
        await expect(s.lochSatz).toHaveText(lochSoll(4.5));
        await tippe(s.feld('striker_cm'), '6');
        await expect(s.striker).toHaveValue('');
        await expect(s.stab).toHaveValue('stab-lebe-die-wildnis-xxl');
        await expect(s.loch).toHaveValue('4,5');
        await expect(s.lochSatz).toHaveText(lochSoll(3.24));
        const e = soll(ldw.gesamtlaenge_cm, ldw.paracord_max_cm, 6, 'Paracord');
        await angesagt(s.ansage, `${STRIKER_GEAENDERT} ${e.satz} ${e.schlaufe}. ${lochSoll(3.24)}`);
        // no measured part left: the typed hole
        await s.stab.selectOption('');
        await expect(s.loch).toHaveValue('4,5');
        await expect(s.lochSatz).toHaveText(lochSoll(4.5));
      });

      await test.step('an emptied field stays empty when a measured part comes in and goes again, the line asks to measure', async () => {
        await tippe(s.loch, '');
        await expect(s.lochSatz).toHaveText(MISS);
        const wildo = messung('striker-wildo-fire-flash-pro-large');
        await s.striker.selectOption('striker-wildo-fire-flash-pro-large');
        await expect(s.feld('striker_cm')).toHaveValue(zahl(wildo.paracord_cm));
        await expect(s.loch).toHaveValue('');
        // one measured part and nothing typed: not its hole, the line asks to measure, also announced
        await expect(s.lochSatz).toHaveText(MISS);
        const [gesamt, stab] = await Promise.all(
          ['gesamtlaenge_cm', 'stab_cm'].map(async (n) => Number((await s.feld(n).inputValue()).replace(',', '.'))),
        );
        const e = soll(gesamt, stab, wildo.paracord_cm, 'Paracord');
        await angesagt(s.ansage, `${e.satz} ${e.schlaufe}. ${MISS}`);
        await s.striker.selectOption('');
        await expect(s.loch).toHaveValue('');
        await expect(s.lochSatz).toHaveText(MISS);
        await expect(s.r).not.toContainText(/NaN|undefined|Infinity/);
      });
    },
  );

  test(
    'by keyboard: rod and striker with the arrow keys, Tab through the fields, the cord with the arrow keys',
    { tag: NUR_MOBIL_HELL },
    async ({ page }) => {
      await page.goto(SEITE);
      const s = schnur(page);
      // the first measured rod of the list and the striker of its set, with their values from the product files
      const ersterStab = (await s.stab.locator('option').nth(1).getAttribute('value'))!;
      const strikerDesSets = (await s.stab.locator('option').nth(1).getAttribute('data-striker'))!;
      const stab = messung(ersterStab);
      const strikerIds = await s.striker
        .locator('option')
        .evaluateAll((o) => o.map((x) => (x as HTMLOptionElement).value));
      // the striker after it in the list (or before it, if it is the last)
      const i = strikerIds.indexOf(strikerDesSets);
      const [taste, naechster] =
        i < strikerIds.length - 1 ? ['ArrowDown', strikerIds[i + 1]] : ['ArrowUp', strikerIds[i - 1]];
      const striker = messung(naechster);

      await s.stab.focus();
      await page.keyboard.press('ArrowDown');
      await expect(s.stab).toHaveValue(ersterStab);
      await expect(s.striker).toHaveValue(strikerDesSets);
      await s.ergebnis(soll(stab.gesamtlaenge_cm, stab.paracord_max_cm, messung(strikerDesSets).paracord_cm));

      await page.keyboard.press('Tab');
      await expect(s.feld('gesamtlaenge_cm')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(s.striker).toBeFocused();
      await page.keyboard.press(taste);
      await expect(s.striker).toHaveValue(naechster);
      await expect(s.stab).toHaveValue(ersterStab);
      await s.ergebnis(soll(stab.gesamtlaenge_cm, stab.paracord_max_cm, striker.paracord_cm));

      await page.keyboard.press('Tab');
      await expect(s.feld('stab_cm')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(s.feld('striker_cm')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(s.art('Shockcord')).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await expect(s.art('Paracord')).toBeChecked();
      await s.ergebnis(soll(stab.gesamtlaenge_cm, stab.paracord_max_cm, striker.paracord_cm, 'Paracord'));
      // with paracord the field for the hole comes next, filled from both parts
      await page.keyboard.press('Tab');
      await expect(s.loch).toBeFocused();
      await expect(s.loch).toHaveValue(zahl(Math.min(stab.loch_mm, striker.loch_mm)));
    },
  );

  test(
    'without JavaScript the result of the start values; after "back" everything at the start values again',
    { tag: NUR_MOBIL_HELL },
    async ({ browser, page, baseURL }) => {
      const ohne = await browser.newContext({ javaScriptEnabled: false, baseURL });
      const ohneSeite = await ohne.newPage();
      await ohneSeite.goto(SEITE);
      const o = schnur(ohneSeite);
      await o.ergebnis(soll(15, 5, 7));
      await o.werte('15', '5', '7');
      // The browser of the tests parses <noscript> as with scripting (its text is not rendered), so its text is checked.
      expect(await o.r.locator('noscript').textContent()).toContain(
        'Ohne JavaScript zeigt der Rechner das Ergebnis für die Startwerte.',
      );
      await ohne.close();

      await page.goto(SEITE);
      const s = schnur(page);
      await s.stab.selectOption('stab-ember-rock-xxl');
      await s.art('Paracord').check();
      await tippe(s.feld('striker_cm'), '4');
      await expect(s.striker).toHaveValue('');
      await wegUndZurueck(page);
      await expect(s.stab).toHaveValue('');
      await expect(s.striker).toHaveValue('');
      await expect(s.art('Shockcord')).toBeChecked();
      await s.werte('15', '5', '7');
      await s.ergebnis(soll(15, 5, 7));
      // the script still works after coming back
      await s.art('Paracord').check();
      await s.ergebnis(soll(15, 5, 7, 'Paracord'));
    },
  );

  // Reported on 28 December 2026: the announcement still said „Wert geändert“ after a rod had been chosen again, and
  // of rod and striker jumping one after the other only the striker was said.
  test(
    'before the announcement: a typed value makes the choice jump, a rod is chosen again by key: announced without „Wert geändert“; rod and striker jump one after the other: both said; then the striker chosen again by key: the rod alone',
    { tag: NUR_MOBIL_HELL },
    async ({ page }) => {
      await ladenOhneAnker(page);
      const s = schnur(page);
      await s.stab.selectOption('stab-ours-furtif-xl');
      await page.clock.runFor(1000);
      const strikerId = await s.striker.inputValue();
      expect(strikerId, 'control: the striker of the set chosen').not.toBe('');
      await test.step('the rod jumps, then a rod chosen again by key', async () => {
        await s.feld('gesamtlaenge_cm').fill(zahl(messung('stab-ours-furtif-xl').gesamtlaenge_cm + 1));
        await expect(s.stab, 'control: the choice jumped').toHaveValue('');
        await expect(s.stabInfo).toHaveText(STAB_GEAENDERT);
        // back to the choice, the field it leaves keeps its value
        await page.keyboard.press('Shift+Tab');
        await expect(s.stab).toBeFocused();
        await page.keyboard.press('ArrowDown');
        const id = await s.stab.inputValue();
        expect(id, 'control: a measured rod chosen').not.toBe('');
        const stab = messung(id);
        const striker = messung(await s.striker.inputValue());
        await page.clock.runFor(1000);
        const e = soll(stab.gesamtlaenge_cm, stab.paracord_max_cm, striker.paracord_cm);
        await s.ergebnis(e);
        await expect(s.stabInfo).toBeHidden();
        await expect(s.ansage).toHaveText(`${e.satz} ${e.schlaufe}.`);
      });

      /**
       * Rod and striker measured: types a new extension for each, one after the other by keys (Tab between them), with
       * no time passing, so both jump before the announcement. Returns the rod and the two extensions typed.
       */
      const beideSpringen = async () => {
        const ids = [await s.stab.inputValue(), await s.striker.inputValue()];
        expect(ids, 'control: rod and striker measured').not.toContainEqual('');
        const [stab, striker] = ids.map(messung);
        const stabCm = stab.paracord_max_cm + 1;
        const strikerCm = striker.paracord_cm + 1;
        await s.feld('stab_cm').selectText();
        await page.keyboard.type(zahl(stabCm));
        await expect(s.stab, 'control: the rod jumped').toHaveValue('');
        await page.keyboard.press('Tab');
        await expect(s.feld('striker_cm')).toBeFocused();
        await s.feld('striker_cm').selectText();
        await page.keyboard.type(zahl(strikerCm));
        await expect(s.striker, 'control: the striker jumped').toHaveValue('');
        await expect(s.strikerInfo).toHaveText(STRIKER_GEAENDERT);
        return { stab, stabCm, strikerCm };
      };

      await test.step('rod and striker jump one after the other: both said, the rod first', async () => {
        const { stab, stabCm, strikerCm } = await beideSpringen();
        await page.clock.runFor(1000);
        const e = soll(stab.gesamtlaenge_cm, stabCm, strikerCm);
        await s.ergebnis(e);
        await expect(s.ansage).toHaveText(`${STAB_GEAENDERT} ${STRIKER_GEAENDERT} ${e.satz} ${e.schlaufe}.`);
      });

      await test.step('rod and striker jump, then the striker chosen again by key: the rod said alone', async () => {
        await s.stab.selectOption('stab-ours-furtif-xl');
        await expect(s.striker).toHaveValue(strikerId);
        await page.clock.runFor(1000);
        const { stab, stabCm } = await beideSpringen();
        // back to the choice of the striker, the fields it leaves keep their values
        await page.keyboard.press('Shift+Tab');
        await page.keyboard.press('Shift+Tab');
        await expect(s.striker).toBeFocused();
        await page.keyboard.press('ArrowDown');
        const id = await s.striker.inputValue();
        expect(id, 'control: a measured striker chosen').not.toBe('');
        await page.clock.runFor(1000);
        const e = soll(stab.gesamtlaenge_cm, stabCm, messung(id).paracord_cm);
        await s.ergebnis(e);
        await expect(s.strikerInfo).toBeHidden();
        await expect(s.ansage).toHaveText(`${STAB_GEAENDERT} ${e.satz} ${e.schlaufe}.`);
      });
    },
  );

  test.describe('a press that leaves a field', { tag: NUR_MOBIL_HELL }, () => {
    // No smooth scrolling: a focus of the test would start one and move the page between reading a box and pressing it.
    test.use({ reducedMotion: 'reduce' });
    const ours = messung('stab-ours-furtif-xl');
    const wildo = messung('striker-wildo-fire-flash-pro-large');

    test('with the mouse: Ours Furtif, 40 cm overall length, a press on „So rechnet der Rechner“: choice, field and announcement at once, the result and the lines after the release, which opens the folded part', async ({
      page,
    }) => {
      await ladenOhneAnker(page);
      const s = schnur(page);
      const details = s.r.locator('details');
      const summary = details.locator('summary');
      const feldHinweis = s.r.locator('[data-hinweis="gesamtlaenge_cm"]');
      await s.stab.selectOption('stab-ours-furtif-xl');
      const vorher = soll(ours.gesamtlaenge_cm, ours.paracord_max_cm, wildo.paracord_cm);
      await s.ergebnis(vorher);
      // 40 lies outside the field: nothing is calculated with it while typing, the choice jumps only on leaving the field
      await s.feld('gesamtlaenge_cm').fill('40');
      await expect(s.feld('gesamtlaenge_cm')).toBeFocused();
      await expect(s.stab, 'the choice before the press').toHaveValue('stab-ours-furtif-xl');
      await expect(s.stabInfo, 'control: a measured rod has no line, the line is hidden before the press').toBeHidden();
      const box = await inDerMitte(summary);
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();

      // left on the press: limited to 30 cm, the choice back at the own rod and the announcement at once
      await expect(s.feld('gesamtlaenge_cm')).toHaveValue('30');
      await expect(s.stab).toHaveValue('');
      await expect(s.striker).toHaveValue('striker-wildo-fire-flash-pro-large');
      const e = soll(30, ours.paracord_max_cm, wildo.paracord_cm);
      expect(e.satz, 'control: the corrected value changes the result').not.toBe(vorher.satz);
      // the announcement comes after a pause of 400 ms, still within the press (as would a hint of a typing pause)
      await page.clock.runFor(1000);
      await expect(s.ansage).toHaveText(`${STAB_GEAENDERT} ${e.satz} ${e.schlaufe}. ${UNGEMESSEN}`);
      // what would move the target waits for the release: the result too (it may wrap to another number of lines)
      await s.ergebnis(vorher);
      await expect(s.stabInfo).toBeHidden();
      await expect(s.ungemessen).toBeHidden();
      await expect(feldHinweis).toHaveText('');
      const jetzt = await summary.boundingBox();
      expect(Math.abs((jetzt?.y ?? 0) - box.y), 'the target while pressed').toBeLessThan(1);

      await page.mouse.up();
      await page.clock.runFor(100);
      await expect(details, 'open after the first press').toHaveAttribute('open', '');
      await s.ergebnis(e);
      await expect(s.stabInfo).toBeVisible();
      await expect(s.stabInfo).toHaveText(STAB_GEAENDERT);
      await expect(s.ungemessen).toBeVisible();
      await expect(feldHinweis).toHaveText(`Auf 30${NB}cm begrenzt. Erlaubt sind 5${NB}cm bis 30${NB}cm.`);
      await hatVerschoben(summary, box);
    });

    test('with the mouse: paracord, a hole of 20 mm typed, a press on „So rechnet der Rechner“: the field limited at once, the line on the hole and the hint after the release, which opens the folded part', async ({
      page,
    }) => {
      await ladenOhneAnker(page);
      const s = schnur(page);
      const details = s.r.locator('details');
      const summary = details.locator('summary');
      await s.art('Paracord').check();
      await expect(s.lochSatz).toHaveText(MISS);
      // 20 lies outside the field: nothing is calculated with it while typing
      await s.loch.fill('20');
      await expect(s.loch).toBeFocused();
      await expect(s.lochSatz, 'the line before the press').toHaveText(MISS);
      const box = await inDerMitte(summary);
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();

      await expect(s.loch, 'limited on the press').toHaveValue('15');
      await page.clock.runFor(1000);
      const e = soll(15, 5, 7, 'Paracord');
      await expect(s.ansage, 'the announcement has the new line already').toHaveText(
        `${e.satz} ${e.schlaufe}. ${lochSoll(15)}`,
      );
      await expect(s.lochSatz, 'the line waits for the release').toHaveText(MISS);
      await expect(s.lochHinweis).toHaveText('');
      const jetzt = await summary.boundingBox();
      expect(Math.abs((jetzt?.y ?? 0) - box.y), 'the target while pressed').toBeLessThan(1);

      await page.mouse.up();
      await page.clock.runFor(100);
      await expect(details, 'open after the first press').toHaveAttribute('open', '');
      await expect(s.lochSatz).toHaveText(lochSoll(15));
      await expect(s.lochHinweis).toHaveText(`Auf 15${NB}mm begrenzt. Erlaubt sind 1${NB}mm bis 15${NB}mm.`);
      await hatVerschoben(summary, box);
    });

    test.describe('on a touch screen', () => {
      test.use({ hasTouch: true });

      test('Ours Furtif, 40 cm overall length, then a tap on „Paracord“: selected by the first tap, the line „Wert geändert“ after it', async ({
        page,
      }) => {
        await ladenOhneAnker(page);
        const s = schnur(page);
        await s.stab.selectOption('stab-ours-furtif-xl');
        await s.feld('gesamtlaenge_cm').fill('40');
        await expect(s.feld('gesamtlaenge_cm')).toBeFocused();
        await expect(s.stab, 'the choice before the tap').toHaveValue('stab-ours-furtif-xl');
        await expect(s.stabInfo, 'control: a measured rod has no line, the line is hidden before the tap').toBeHidden();
        const paracord = s.art('Paracord');
        const box = await inDerMitte(paracord);
        await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        await page.clock.runFor(100);
        await expect(paracord, 'selected by the first tap').toBeChecked();
        await expect(s.stab).toHaveValue('');
        await expect(s.stabInfo).toHaveText(STAB_GEAENDERT);
        await expect(s.stabInfo).toBeVisible();
        await s.ergebnis(soll(30, ours.paracord_max_cm, wildo.paracord_cm, 'Paracord'));
        await hatVerschoben(paracord, box);
      });
    });
  });

  test('axe finds no violation in the calculator with every line and hint shown and the folded part open', async ({
    page,
  }) => {
    await page.goto(SEITE);
    const s = schnur(page);
    await s.stab.selectOption('stab-ours-furtif-xl');
    await s.art('Paracord').check();
    await tippe(s.feld('gesamtlaenge_cm'), '25');
    await tippe(s.feld('striker_cm'), '2,5');
    await expect(s.stabInfo).toBeVisible();
    await expect(s.strikerInfo).toBeVisible();
    await expect(s.ungemessen).toBeVisible();
    await tippe(s.loch, '2,3');
    await expect(s.lochSatz).toHaveText(lochSoll(2.3));
    await s.loch.fill('x');
    await expect(s.loch).toHaveAttribute('aria-invalid', 'true');
    await s.feld('stab_cm').fill('x');
    await expect(s.feld('stab_cm')).toHaveAttribute('aria-invalid', 'true');
    // left by the next field: reset, and said so
    await expect(s.lochHinweis).toHaveText(`Keine gültige Zahl, zurückgesetzt auf 2,3${NB}mm.`);
    await s.r.locator('details summary').click();
    await expect(s.r.locator('details')).toHaveAttribute('open', '');
    const axe = await new AxeBuilder({ page })
      .include('[data-rechner="schnur"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(axe.violations.map((v) => `${v.id} (${v.nodes.length}x): ${v.help}`)).toEqual([]);
  });

  test(
    'in English: decimal points, the Wildo set, the line on the hole, the announcement, the hints; axe and nothing German',
    { tag: NUR_DESKTOP_DUNKEL },
    async ({ page }) => {
      const fehler: string[] = [];
      page.on('pageerror', (e) => fehler.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error') fehler.push(m.text());
      });
      await page.goto(SEITE_EN);
      const s = schnur(page, 'en');
      const stab = messung('stab-wildo-fire-flash-pro-large');
      const striker = messung('striker-wildo-fire-flash-pro-large');

      await test.step('as loaded: 15 / 5 / 7, 105 cm shock cord', async () => {
        await expect(s.r).toHaveAttribute('data-sprache', 'en');
        await s.werte('15', '5', '7');
        await expect(s.art('Shockcord')).toBeChecked();
        await s.ergebnis(soll(15, 5, 7, 'Shockcord', 'en'));
      });

      await test.step('the Wildo set: 11 / 6.5 / 5.5, with paracord the hole of the Wildo striker and the 425, announced', async () => {
        expect([stab.gesamtlaenge_cm, stab.paracord_max_cm, striker.paracord_cm]).toEqual([11, 6.5, 5.5]);
        expect(Math.min(stab.loch_mm, striker.loch_mm)).toBe(2.74);
        await s.stab.selectOption('stab-wildo-fire-flash-pro-large');
        await expect(s.striker).toHaveValue('striker-wildo-fire-flash-pro-large');
        await s.werte('11', '6.5', '5.5');
        await s.art('Paracord').check();
        const e = soll(11, 6.5, 5.5, 'Paracord', 'en');
        await s.ergebnis(e);
        await expect(s.loch).toHaveValue('2.74');
        await expect(s.lochSatz).toHaveText(lochSollEn(2.74));
        await angesagt(s.ansage, `${e.satz} ${e.schlaufe}. ${lochSollEn(2.74)}`);
      });

      await test.step('9.5 typed: „Your own rod“, said first in the announcement; the field for the hole empty, the line asks to measure', async () => {
        await tippe(s.feld('gesamtlaenge_cm'), '9.5');
        await expect(s.stab).toHaveValue('');
        await expect(s.stabInfo).toHaveText(STAB_GEAENDERT_EN);
        await expect(s.stab).toHaveAccessibleDescription(STAB_GEAENDERT_EN);
        const e = soll(9.5, 6.5, 5.5, 'Paracord', 'en');
        await s.ergebnis(e);
        await expect(s.loch).toHaveValue('');
        await expect(s.lochSatz).toHaveText(MISS_EN);
        await angesagt(s.ansage, `${STAB_GEAENDERT_EN} ${e.satz} ${e.schlaufe}. ${MISS_EN}`);
      });

      await test.step('a hole below the field and an overall length outside the measured range: English hints; axe, nothing German', async () => {
        await tippe(s.loch, '0.5');
        await expect(s.loch).toHaveValue('1');
        await expect(s.lochHinweis).toHaveText(`Limited to 1${NB}mm. Allowed range: 1${NB}mm to 15${NB}mm.`);
        await expect(s.lochSatz).toHaveText(lochSollEn(1));
        await tippe(s.feld('gesamtlaenge_cm'), '25');
        await expect(s.ungemessen).toHaveText(`I have not measured overall lengths outside 9.5 to 23.3${NB}cm.`);
        await s.ergebnis(soll(25, 6.5, 5.5, 'Paracord', 'en'));
        await s.r.locator('details summary').click();
        await expect(s.r.locator('details')).toHaveAttribute('open', '');
        const axe = await new AxeBuilder({ page })
          .include('[data-rechner="schnur"]')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze();
        expect(axe.violations.map((v) => `${v.id} (${v.nodes.length}x): ${v.help}`)).toEqual([]);
        const text = await s.r.innerText();
        expect(deutscheStellen(text)).toEqual([]);
        expect(text).not.toMatch(/NaN|undefined|Infinity|\d,\d/);
      });

      expect(fehler, 'errors').toEqual([]);
    },
  );

  test.describe('layout on narrow screens', SCHMAL_GROSS, () => {
    for (const schrift of SCHNUR_RECHNER.schriften)
      for (const breite of SCHNUR_RECHNER.breiten)
        test(`${breite} px, ${schrift.name}: nothing reaches past the calculator or the viewport`, async ({ page }) => {
          await layoutPruefen(page, 'de', schrift, breite);
        });
    for (const { schrift, breite } of SCHNUR_RECHNER.en.faelle)
      test(`English, ${breite} px, ${schrift.name}: nothing reaches past the calculator or the viewport`, async ({
        page,
      }) => {
        await layoutPruefen(page, 'en', schrift, breite);
      });
  });
});

/** What the layout check types and expects, per language. */
const LAYOUT = {
  de: {
    seite: SEITE,
    gesamt: '29,9',
    striker: '19,9',
    loch: '0,5',
    lochSatz: lochSoll(1),
    ausserhalb: 'Außerhalb des Bereichs',
    begrenzt: 'begrenzt. Erlaubt sind',
  },
  en: {
    seite: SEITE_EN,
    gesamt: '29.9',
    striker: '19.9',
    loch: '0.5',
    lochSatz: lochSollEn(1),
    ausserhalb: 'Outside the range',
    begrenzt: 'Limited to ',
  },
} as const;

/**
 * The layout of the calculator at a width and type size, in both fonts: as loaded, the two extensions side by side at
 * 390 px with the default font size, and with the longest texts.
 */
async function layoutPruefen(page: Page, sprache: Sprache, schrift: Vergroesserung, breite: number): Promise<void> {
  const RAHMEN = '[data-rechner="schnur"]';
  const l = LAYOUT[sprache];
  await laden(page, schrift, { pfad: l.seite, breite });
  const s = schnur(page, sprache);
  /** The page and the calculator in both fonts: that of the machine, then DejaVu Sans (the CI). */
  const pruefe = async (zustand: string) => {
    for (const font of ['', BREITE_SCHRIFT]) {
      const stil = font ? await seitenschrift(page, font) : undefined;
      const lage = await page.evaluate(seitenlage, { rahmen: RAHMEN });
      const wo = `${zustand}${font ? `, ${font}` : ''}`;
      expect(lage.rahmen, wo).toHaveLength(1);
      expect(
        lage.rahmen[0].scrollbereiche.filter((b) => b.ueberstand > 0),
        wo,
      ).toEqual([]);
      expect(
        {
          scrollWidth: lage.scrollWidth,
          ueberRand: lage.rahmen[0].ueberRand,
          ausserhalb: lage.ausserhalb,
          abgeschnitten: lage.abgeschnitten,
        },
        wo,
      ).toEqual({
        scrollWidth: lage.viewport,
        ueberRand: [],
        ausserhalb: [],
        abgeschnitten: [],
      });
      await stil?.evaluate((el) => (el as HTMLStyleElement).remove());
    }
  };
  await pruefe('as loaded');

  // the two extensions side by side at 390 px with the default font size, in both fonts (part A 1)
  if (breite === 390 && schrift === SCHNUR_RECHNER.schriften[0])
    for (const font of ['', BREITE_SCHRIFT]) {
      const stil = font ? await seitenschrift(page, font) : undefined;
      const [a, b] = await Promise.all(
        ['stab_cm', 'striker_cm'].map((name) =>
          s
            .feld(name)
            .boundingBox()
            .then((x) => x!),
        ),
      );
      expect(Math.abs(a.y - b.y), `${font || 'page font'}: both fields in one row`).toBeLessThan(1);
      expect(a.x + a.width, `${font || 'page font'}: the striker field right of the rod field`).toBeLessThan(b.x);
      await stil?.evaluate((el) => (el as HTMLStyleElement).remove());
    }
  // English at 390 px: only as loaded and side by side, the longest texts at 320 px with twice the size
  if (sprache === 'en' && breite === 390) return;

  // the longest texts: the rod with the longest name, both lines after a jump, a hint at every field, the hint
  // outside the measured range, the folded part open
  const namen = await s.stab
    .locator('option')
    .evaluateAll((o) => o.map((x) => [(x as HTMLOptionElement).value, x.textContent ?? ''] as const));
  const laengster = namen.reduce((a, b) => (b[1].length > a[1].length ? b : a));
  await s.stab.selectOption(laengster[0]);
  await tippe(s.feld('gesamtlaenge_cm'), l.gesamt);
  await tippe(s.feld('striker_cm'), l.striker);
  await expect(s.stabInfo).toBeVisible();
  await expect(s.strikerInfo).toBeVisible();
  await expect(s.ungemessen).toBeVisible();
  // paracord: the field for the hole, limited (its hint), and its longest line („keins der drei Paracords …“)
  await s.art('Paracord').check();
  await tippe(s.loch, l.loch);
  await expect(s.lochSatz).toHaveText(l.lochSatz);
  for (const name of ['gesamtlaenge_cm', 'stab_cm', 'striker_cm']) await s.feld(name).fill('999');
  await expect(s.r.locator('[data-hinweis="striker_cm"]')).toContainText(l.ausserhalb);
  await s.r.locator('details summary').click();
  await expect(s.r.locator('details')).toHaveAttribute('open', '');
  // limited on leaving each field, the range said with it
  for (const name of ['gesamtlaenge_cm', 'stab_cm', 'striker_cm', 'loch_mm'])
    await expect(s.r.locator(`[data-hinweis="${name}"]`)).toContainText(l.begrenzt);
  await pruefe('longest texts');
}
