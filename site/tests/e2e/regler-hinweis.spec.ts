// The hint next to a number field of the calculators (src/lib/regler.ts) while the reader types, as the operator approved
// it on 25 December 2026. What may only be the start of a value (a number outside the range, such as "1" on the way to
// "12" or "4" on the way to "45", an empty field, a lone decimal separator) is explained only after a short pause in
// typing (about 0.8 s), so the hint neither flashes nor moves the page; until then the calculation goes on with the
// value from before, as it always did. A valid value is calculated with at once and removes a waiting hint and a shown
// one at once. Leaving the field explains the correction at once, as before, and no waiting hint turns up after it.
// Invalid characters are explained at once, as before. The hint is a live region (aria-live="polite"): each hint is
// set once, so a screen reader reads it once. German wording: „mit“ takes the dative, so a value without a short unit
// reads „mit dem Wert 30“ (years, strokes, ignitions), while mm and cm stay „mit 10 mm“; „zurückgesetzt auf 30 Jahre“
// and „Auf 80 Jahre begrenzt“ take the accusative and stay. English is unchanged, but for the step of a value with a
// word for its unit: „(step 1)“, not „(step 1 years)“; mm and cm keep theirs („(step 0.01 mm)“).
// A press of the mouse or a tap elsewhere leaves the field on "mousedown". The hint then waits until the press is over,
// so it does not move what the reader is pressing before the release: the first tap on „Links“ right after an age
// outside the range selects it, with no hint shown yet and with one shown. Field and slider are corrected at once all
// the same, the result waits with the hint (since 27 December 2026, see below), and no hint of a pause turns up while
// the press lasts. A press ends with the release, also outside the window, with a drag, a cancelled pointer, a context
// menu, a key and the window losing focus; a press with another button than the left one and a press on a <select> do
// not hold the hint back. Leaving by key (Tab, Enter)
// corrects at once. The same correction again is set again as one new text node (one change of the live region, so a
// screen reader reads it again, once); Enter and then Tab read it once. The line under the choice of a measured rod in
// the lifetime calculator is shown while a rod is chosen (operator, 27 December 2026, part A 4 of the order): when the
// mouse drags a slider, the choice jumps to „Eigener Stab“ and the line says „Wert geändert: …“ together, while the
// button is held, and a change of the line still waiting for the release does not overwrite it afterwards; when a
// press leaves a number field, the choice jumps at once and the announcement leads with „Wert geändert: …“, but the
// line keeps its text until the press is over (it may wrap to another number of lines and move the target, as with
// the Silent Bushcraft XXXL at 390 px), then says „Wert geändert: …“. An error while the result is written on leaving a
// field does not leave the page in that state: a slider dragged afterwards still changes the line while the button is
// held (try/finally in verbindeRegler).
// The result after a press that leaves a number field (reported bug of 27 December 2026, .claude/rules/rechner.md,
// "Eingaben"): with the Silent Bushcraft XXXL chosen in the lifetime calculator and „0“ typed, the first tap on „So
// rechnet der Rechner“ was lost, because the corrected result is shorter (at 320 px, DejaVu Sans forced as in the CI:
// two of the tiles take fewer lines in German, all three in English) and moved the target between press and release.
// Now field, slider, choice and announcement change at once, the result keeps its text and the target its place until
// the press is over; then the result is that of the corrected value, the folded part is open, and the announcement came
// once, with the sentence shown. The same for a tap with a finger, in German and English. Leaving by Tab or Enter
// writes the result at once, so does a press on the choice of the rod (a <select> holds nothing back, its list may
// swallow the release), and a slider dragged right after the field shows its result at once and keeps it after the
// release (a result still waiting from leaving the field does not overwrite it). A cancelled press (pointercancel)
// writes the result at once after it, announced once. The age calculator on the page after the course: „20“ typed
// after 10 and a tap on „Alle Altersgruppen“ / „All age groups“ opens it (the corrected sentence of 17 is longer), then
// the sentence of 17 and the mark in its row only, in German and English (their scripts differ). Each case controls
// that the corrected result alone would have moved the target by more than half its height.
// Since 28 December 2026: a press held on a slider right after leaving the field, without moving it, shows the result
// below the slider at once (it cannot move the slider, and the press may last), the slider stays in its place, and the
// line of the choice above it changes with the first move of the slider (as in any drag) or after the release. Leaving
// a field calculates only if that changes the value used: a value typed and used already is not announced a second time
// on Tab or a press elsewhere, nor is the result after an invalid character, which only the hint reports. Two changes of
// the choice of the rod by key before the announcement (to a rod, then back to the own rod) read no line of the rod
// passed on the way, in German and English (their scripts differ). Unit test of the announcement: regler-ansage.test.ts.
// A finger (touch screen, through Chromium's own touch input, reported on 28 December 2026) presses from touching the
// page: a hint falling due while it rests on „Links“ waits, „Links“ keeps its place and that one tap selects it; after
// a drag of the slider (no "mousedown" follows) the hint is updated within 0.4 s of the lift, while the result has
// followed the finger at once.
// The page runs on Playwright's clock, paused after loading: time passes only where the test lets the reader pause, so
// nothing waits for a fixed time. The numbers of the ranges come from src/data/rechner.json, the wording is written
// out. Behaviour on a phone, where the page moved: one project. The calculators as such: rechner.spec.ts,
// comparison-rechner.spec.ts, nach-dem-feuerkurs.spec.ts.
import { readFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';
import type { LebensdauerEingabe } from '../../src/lib/rechner';
import { ALTERSGRUPPEN, ergebnisSatz, gruppeFuer, gruppenImBereich, REGLER } from './altersrechner';
import { NUR_MOBIL_HELL } from './projekte';
import { DATEN, lebensdauerSoll, stabMitLaengsterZeile } from './rechner-zustaende';
import { BREITE_SCHRIFT, seitenschrift } from './schriftgroesse';

/** Gap between two keys: a reader typing on, well below the pause before a hint. */
const TASTE_MS = 300;
/** Typing has paused, but not yet long enough for a hint. */
const NOCH_NICHT_MS = 600;
/** By then the hint of a pause is shown. */
const PAUSE_MS = 1000;
/** By then a finger lifted without a "mousedown" following (after a drag) has ended its press: 0.4 s and a margin. */
const NACH_DEM_FINGER_MS = 500;

const L = DATEN.lebensdauer.regler;
const de = (n: number) => new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 }).format(n);
const en = (n: number) => new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }).format(n);
/** Spaces as a reader sees them: the page joins number and unit with a no-break space. */
const normal = (s: string) => s.replace(/\s+/g, ' ').trim();

type Fenster = Window & { __hinweise?: Record<string, string[]>; __arten?: Record<string, string[]> };

/**
 * Loads the page on a clock that stands still from then on, and records every change of every hint (its text after the
 * change, by the id of the hint), as a screen reader would hear the live region, and the kind of each change.
 */
async function laden(page: Page, pfad: string): Promise<void> {
  await page.clock.install();
  await page.goto(pfad);
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
  await page.evaluate(() => {
    const protokoll: Record<string, string[]> = {};
    const arten: Record<string, string[]> = {};
    for (const h of document.querySelectorAll<HTMLElement>('[data-hinweis]')) {
      const liste: string[] = (protokoll[h.id] = []);
      const art: string[] = (arten[h.id] = []);
      new MutationObserver((aenderungen) => {
        for (const m of aenderungen) {
          liste.push(h.textContent ?? '');
          art.push(`${m.type} +${m.addedNodes.length} -${m.removedNodes.length}`);
        }
      }).observe(h, { childList: true, characterData: true, subtree: true });
    }
    (window as Fenster).__hinweise = protokoll;
    (window as Fenster).__arten = arten;
  });
}

/** The changes of a hint recorded so far, spaces normalised. */
async function protokoll(page: Page, id: string): Promise<string[]> {
  const liste = await page.evaluate((id) => (window as Fenster).__hinweise?.[id], id);
  if (!liste) throw new Error(`no hint #${id} recorded`);
  return liste.map(normal);
}

/** The kind of each change of a hint recorded so far, such as "childList +1 -1": one text node in, one out. */
async function arten(page: Page, id: string): Promise<string[]> {
  const liste = await page.evaluate((id) => (window as Fenster).__arten?.[id], id);
  if (!liste) throw new Error(`no hint #${id} recorded`);
  return liste;
}

/** Brings the element to the middle of the viewport at once (no smooth scrolling) and returns its box there. */
async function inDerMitte(el: Locator): Promise<{ x: number; y: number; width: number; height: number }> {
  await el.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const box = await el.boundingBox();
  if (!box) throw new Error('no box');
  return box;
}

/**
 * One finger on the touch screen, through Chromium's own touch input (CDP), so it may rest between touching and lifting
 * (page.touchscreen only taps). As on a phone, it sends "pointerdown" on touching; a tap brings "mousedown", "mouseup"
 * and "click" only after the lift, a drag none of them.
 */
async function finger(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  const sende = (type: 'touchStart' | 'touchMove' | 'touchEnd', punkte: { x: number; y: number }[]) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: punkte });
  return {
    auf: (x: number, y: number) => sende('touchStart', [{ x, y }]),
    /** Moves the finger in two steps, as a drag does. */
    ziehe: async (x: number, y: number) => {
      await sende('touchMove', [{ x: x + 20, y }]);
      await sende('touchMove', [{ x, y }]);
    },
    weg: () => sende('touchEnd', []),
  };
}

/** Presses the left mouse button on the middle of the element, as a reader does, and returns its box then. */
async function druecke(page: Page, el: Locator): Promise<{ x: number; y: number; width: number; height: number }> {
  const box = await inDerMitte(el);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  return box;
}

/**
 * Control: the hint written after the press moved the element by more than half its height, so a hint written during
 * the press would have moved it away from under the pointer (the release, and so the click, would have missed it).
 */
async function hatVerschoben(el: Locator, vorher: { y: number; height: number }, was: string): Promise<void> {
  const nachher = await el.boundingBox();
  expect(Math.abs((nachher?.y ?? vorher.y) - vorher.y), `control: the hint moves ${was}`).toBeGreaterThan(
    vorher.height / 2,
  );
}

/** Height of the page and where each calculator ends, in px from the top of the page. */
function lage(page: Page): Promise<number[]> {
  return page.evaluate(() => [
    document.documentElement.scrollHeight,
    ...[...document.querySelectorAll('[data-rechner]')].map((r) => r.getBoundingClientRect().bottom + scrollY),
  ]);
}

/**
 * Types the keys into the field as a reader does: the field focused with its text selected, then key by key with a gap
 * shorter than the pause after each. Returns where things stood after each key.
 */
async function tippe(page: Page, feld: Locator, tasten: string[]): Promise<number[][]> {
  await feld.selectText();
  const lagen: number[][] = [];
  for (const taste of tasten) {
    await page.keyboard.press(taste);
    await page.clock.runFor(TASTE_MS);
    lagen.push(await lage(page));
  }
  return lagen;
}

/** The hint now, read at once: the clock stands still, so nothing changes it while a test waits. */
const jetzt = async (hinweis: Locator) => normal((await hinweis.textContent()) ?? '');

/** The rod of the reported bug (27 December 2026) and its measured values, from its product file. */
const SILENT = 'stab-silent-bushcraft-xxxl';
const SILENT_MASSE = (() => {
  const m = JSON.parse(readFileSync(new URL(`../../src/content/produkte/${SILENT}.json`, import.meta.url), 'utf8'))
    .messungen as { nutzbare_stablaenge_cm: number; durchmesser_mm: number };
  return { nutzbare_laenge_cm: m.nutzbare_stablaenge_cm, durchmesser_mm: m.durchmesser_mm };
})();
/** „0“ typed as the usable length of that rod, limited on leaving the field. */
const KORRIGIERT = { ...SILENT_MASSE, nutzbare_laenge_cm: L.nutzbare_laenge_cm.min };
/** The width at which the corrected result of that rod takes fewer lines, with BREITE_SCHRIFT, in both languages. */
const SCHMAL = 320;

/** The fields of the lifetime calculator's result, in the order of ergebnisJetzt and ergebnisSoll. */
const ERGEBNIS = ['satz', 'zuege', 'zuendungen', 'dauer', 'volumen_cm3', 'masse_g'] as const;

/** The result of the lifetime calculator as shown now (sentence, tiles, volume, mass), read at once. */
const ergebnisJetzt = (r: Locator) =>
  r.evaluate(
    (root, felder) =>
      felder.map((f) => (root.querySelector(`[data-feld="${f}"]`)?.textContent ?? '').replace(/\s+/g, ' ').trim()),
    [...ERGEBNIS],
  );

/** What the lifetime calculator shows for these values (src/lib/rechner.ts), in the order of ERGEBNIS. */
function ergebnisSoll(werte: Partial<LebensdauerEingabe>, sprache: 'de' | 'en'): string[] {
  const a = lebensdauerSoll(werte, sprache);
  return ERGEBNIS.map((f) => normal(f === 'satz' ? a.satz : a.felder[f]));
}

type MitAnsagen = Window & { __ansagen?: string[] };

/** Records every text the announcement region of the root takes (not its clearing), as a screen reader hears it. */
async function ansagenAufzeichnen(root: Locator): Promise<void> {
  await root.evaluate((r) => {
    const region = r.querySelector('[data-ansage]');
    if (!region) throw new Error('no announcement region');
    const liste: string[] = [];
    (window as MitAnsagen).__ansagen = liste;
    new MutationObserver(() => {
      const text = (region.textContent ?? '').replace(/\s+/g, ' ').trim();
      if (text) liste.push(text);
    }).observe(region, { childList: true, characterData: true, subtree: true });
  });
}

const ansagen = (page: Page) => page.evaluate(() => (window as MitAnsagen).__ansagen ?? []);

/**
 * The choice of the rod in the lifetime calculator changed twice by key before the announcement (28 December 2026): down
 * to the first measured rod, which has a line, then Home back to the reader's own rod, which has none. Announced once,
 * the result alone, not the line of the rod passed on the way.
 */
async function zweimalGewaehlt(page: Page): Promise<void> {
  const r = page.locator('[data-rechner="lebensdauer"]');
  const wahl = r.locator('#ld-stab');
  // whatever was still to be announced, before the recording starts
  await page.clock.runFor(PAUSE_MS * 2);
  await ansagenAufzeichnen(r);
  await wahl.focus();
  await expect(wahl, 'control: the own rod before the keys').toHaveValue('');
  await page.keyboard.press('ArrowDown');
  const zeile = (await wahl.locator('option:checked').getAttribute('data-zeile')) ?? '';
  expect([await wahl.inputValue(), zeile], 'control: a measured rod with a line chosen').not.toContainEqual('');
  await page.keyboard.press('Home');
  await expect(wahl).toHaveValue('');
  await page.clock.runFor(PAUSE_MS);
  expect(await ansagen(page), 'announcements').toEqual([
    normal((await r.locator('[data-feld="satz"]').textContent()) ?? ''),
  ]);
}

/**
 * Loads a page at SCHMAL px with BREITE_SCHRIFT as its font (the font of the CI, so the lines wrap the same everywhere),
 * without scroll anchoring (as in Safari), on a clock that stands still from then on.
 */
async function ladenSchmal(page: Page, pfad: string): Promise<void> {
  await page.setViewportSize({ width: SCHMAL, height: 800 });
  await page.clock.install();
  await page.goto(pfad);
  await seitenschrift(page, BREITE_SCHRIFT);
  await page.addStyleTag({ content: '* { overflow-anchor: none !important; }' });
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
}

/** The parts of the lifetime calculator the tests of a press use. */
function lebensdauerTeile(page: Page) {
  const r = page.locator('[data-rechner="lebensdauer"]');
  const details = r.locator('details').first();
  return {
    r,
    wahl: r.locator('#ld-stab'),
    info: r.locator('#ld-stab-info'),
    feld: r.locator('#ld-nutzbare_laenge_cm-zahl'),
    laenge: r.locator('#ld-nutzbare_laenge_cm'),
    ergebnis: r.locator('.ergebnis'),
    details,
    summary: details.locator('summary'),
  };
}
type LebensdauerTeile = ReturnType<typeof lebensdauerTeile>;

/**
 * Closes „So rechnet der Rechner“, chooses SILENT (its announcement let out) and types the value into the usable length,
 * which keeps the focus. Returns the result shown then, its height, and how many announcements came before.
 */
async function vorbereiten(
  page: Page,
  t: LebensdauerTeile,
  sprache: 'de' | 'en',
  wert = '0',
): Promise<{ vorher: string[]; hoehe: number; schon: number }> {
  await t.details.evaluate((d) => ((d as HTMLDetailsElement).open = false));
  await t.wahl.selectOption(SILENT);
  await page.clock.runFor(PAUSE_MS);
  const vorher = await ergebnisJetzt(t.r);
  expect(vorher, 'control: the result of the rod before typing').toEqual(ergebnisSoll(SILENT_MASSE, sprache));
  const schon = (await ansagen(page)).length;
  await t.feld.fill(wert);
  await expect(t.feld).toBeFocused();
  expect(await ergebnisJetzt(t.r), 'control: nothing is calculated with the value while typing').toEqual(vorher);
  return { vorher, hoehe: (await t.ergebnis.boundingBox())!.height, schon };
}

/**
 * Control: the corrected result is shorter than before by more than half the height of the target, so written during
 * the press it would have moved the target from under the pointer (the release, and so the click, would have missed it).
 */
async function ergebnisKuerzer(t: LebensdauerTeile, hoehe: number, ziel: { height: number }): Promise<void> {
  const jetzt = (await t.ergebnis.boundingBox())!.height;
  expect(hoehe - jetzt, 'control: the corrected result takes less height').toBeGreaterThan(ziel.height / 2);
}

test.describe('hint next to a number field while typing', { tag: NUR_MOBIL_HELL }, () => {
  // No smooth scrolling (global.css has it only without this preference): a focus or Tab of the test starts it, it runs
  // in real time while the clock of the page stands still, and it carried the page on by up to 30 px between reading
  // where „Left“ was and pressing there (8 of 12 runs pressed the fieldset next to it, before any hint changed).
  test.use({ reducedMotion: 'reduce' });

  test('German calculators page: typing 45 shows no hint and keeps the page still; after a pause the hint, once; a valid value removes it at once; leaving the field corrects at once; the wording for every unit', async ({
    page,
  }) => {
    const fehler: string[] = [];
    page.on('pageerror', (e) => fehler.push(e.message));
    await laden(page, 'rechner/');
    const R = REGLER.erwachsene;
    const alter = page.locator('[data-rechner="alter"]');
    const feld = alter.locator('#alt-alter-zahl');
    const regler = alter.locator('#alt-alter');
    const hinweis = alter.locator('#alt-alter-hinweis');
    const satz = alter.locator('[data-feld="satz"]');
    const bereich = `Erlaubt sind ${de(R.min)} Jahre bis ${de(R.max)} Jahre.`;
    const ausserhalb = (wert: number) =>
      `Außerhalb des Bereichs. ${bereich} Gerechnet wird weiter mit dem Wert ${de(wert)}.`;
    await expect(hinweis).toHaveAttribute('aria-live', 'polite');
    await expect(regler).toHaveValue(String(R.default));
    // Control: the first key alone is outside the range, both keys together inside it.
    const imBereich = (n: number) => n >= R.min && n <= R.max;
    expect([4, 9, 99, 45, 30].map(imBereich), 'in the range: 4, 9, 99, 45, 30').toEqual([
      false,
      false,
      false,
      true,
      true,
    ]);

    await test.step('typing 45, then deleting it and typing 30 again: no hint at any moment, the page does not move', async () => {
      const vorher = await lage(page);
      const lagen = await tippe(page, feld, ['4', '5']);
      await expect(regler).toHaveValue('45');
      await expect(satz).toHaveText(ergebnisSatz(45, 'de'));
      await feld.press('End');
      for (const taste of ['Backspace', 'Backspace', '3', '0']) {
        await page.keyboard.press(taste);
        await page.clock.runFor(TASTE_MS);
        lagen.push(await lage(page));
      }
      await page.clock.runFor(PAUSE_MS * 2);
      lagen.push(await lage(page));
      expect(await protokoll(page, 'alt-alter-hinweis'), 'changes of the hint').toEqual([]);
      expect(lagen, 'height of the page and end of each calculator after every key').toEqual(lagen.map(() => vorher));
      await expect(feld).not.toHaveAttribute('aria-invalid');
      await expect(regler).toHaveValue('30');
      await expect(satz).toHaveText(ergebnisSatz(30, 'de'));
    });

    await test.step('a pause after "4": the hint only then, set once, the value from before kept; "5" after it removes it at once and 45 is calculated with', async () => {
      const vorher = await lage(page);
      await tippe(page, feld, ['4']);
      await page.clock.runFor(NOCH_NICHT_MS - TASTE_MS);
      expect(await jetzt(hinweis), `hint ${NOCH_NICHT_MS} ms after the key`).toBe('');
      expect(await lage(page)).toEqual(vorher);
      await page.clock.runFor(PAUSE_MS - NOCH_NICHT_MS);
      expect(await jetzt(hinweis), `hint ${PAUSE_MS} ms after the key`).toBe(ausserhalb(30));
      await expect(feld).toHaveAttribute('aria-invalid', 'true');
      await expect(regler).toHaveValue('30');
      await expect(satz).toHaveText(ergebnisSatz(30, 'de'));
      await page.clock.runFor(PAUSE_MS * 2);
      expect(await protokoll(page, 'alt-alter-hinweis'), 'changes of the hint').toEqual([ausserhalb(30)]);

      await page.keyboard.press('5');
      expect(await jetzt(hinweis), 'hint right after the key, before any time passed').toBe('');
      await expect(feld).not.toHaveAttribute('aria-invalid');
      await expect(regler).toHaveValue('45');
      await expect(satz).toHaveText(ergebnisSatz(45, 'de'));
      expect(await lage(page)).toEqual(vorher);
    });

    await test.step('typing on outside the range (9, then 99): the hint is set once; leaving the field limits the value and says so at once, and nothing older follows', async () => {
      const schon = (await protokoll(page, 'alt-alter-hinweis')).length;
      await tippe(page, feld, ['9']);
      await page.clock.runFor(PAUSE_MS);
      expect(await jetzt(hinweis)).toBe(ausserhalb(45));
      await page.keyboard.press('9');
      await page.clock.runFor(PAUSE_MS);
      await expect(feld).toHaveValue('99');
      expect(await jetzt(hinweis)).toBe(ausserhalb(45));
      expect((await protokoll(page, 'alt-alter-hinweis')).slice(schon), 'changes of the hint').toEqual([
        ausserhalb(45),
      ]);
      await feld.blur();
      const begrenzt = `Auf ${de(R.max)} Jahre begrenzt. ${bereich}`;
      expect(await jetzt(hinweis), 'hint right after leaving the field').toBe(begrenzt);
      await expect(feld).toHaveValue(String(R.max));
      await expect(regler).toHaveValue(String(R.max));
      await expect(satz).toHaveText(ergebnisSatz(R.max, 'de'));
      await page.clock.runFor(PAUSE_MS * 2);
      expect(await jetzt(hinweis)).toBe(begrenzt);
    });

    await test.step('leaving the field before the pause: the correction at once, and the waiting hint never comes', async () => {
      const schon = (await protokoll(page, 'alt-alter-hinweis')).length;
      await tippe(page, feld, ['4']);
      await feld.blur();
      const begrenzt = `Auf ${de(R.min)} Jahre begrenzt. ${bereich}`;
      expect(await jetzt(hinweis), 'hint right after leaving the field').toBe(begrenzt);
      await expect(feld).toHaveValue(String(R.min));
      await expect(regler).toHaveValue(String(R.min));
      await expect(satz).toHaveText(ergebnisSatz(R.min, 'de'));
      await page.clock.runFor(PAUSE_MS * 2);
      expect((await protokoll(page, 'alt-alter-hinweis')).slice(schon), 'changes of the hint').toEqual([begrenzt]);
    });

    await test.step('an invalid character: the hint at once, as before; leaving the field resets the number', async () => {
      await feld.selectText();
      await page.keyboard.press('x');
      expect(await jetzt(hinweis), 'hint right after the key').toBe(
        `Keine gültige Zahl. ${bereich} Gerechnet wird weiter mit dem Wert ${de(R.min)}.`,
      );
      await expect(feld).toHaveAttribute('aria-invalid', 'true');
      await feld.blur();
      expect(await jetzt(hinweis)).toBe(`Keine gültige Zahl, zurückgesetzt auf ${de(R.min)} Jahre.`);
      await expect(feld).toHaveValue(String(R.min));
    });

    await test.step('leaving the field with the value typed already used, by Tab and by a press elsewhere: its result is not announced a second time; „x“ and Tab: only the hint says the number was reset', async () => {
      // what the age calculator announces from now on
      await ansagenAufzeichnen(alter);
      for (const [tasten, wie] of [
        [['4', '5'], 'Tab'],
        [['5', '0'], 'a press'],
      ] as const) {
        const n = Number(tasten.join(''));
        const schon = (await ansagen(page)).length;
        await tippe(page, feld, [...tasten]);
        await page.clock.runFor(PAUSE_MS);
        const einmal = [normal(ergebnisSatz(n, 'de'))];
        expect((await ansagen(page)).slice(schon), `${n} typed: announced`).toEqual(einmal);
        if (wie === 'Tab') await page.keyboard.press('Tab');
        else {
          await druecke(page, alter.locator('legend'));
          await page.mouse.up();
        }
        await expect(feld, `control: ${wie} left the field`).not.toBeFocused();
        await page.clock.runFor(PAUSE_MS * 2);
        expect((await ansagen(page)).slice(schon), `${n} typed, then ${wie}: announced once`).toEqual(einmal);
        expect(await jetzt(hinweis), `${n}, then ${wie}: no hint`).toBe('');
      }
      const schon = (await ansagen(page)).length;
      await feld.selectText();
      await page.keyboard.press('x');
      await page.keyboard.press('Tab');
      await page.clock.runFor(PAUSE_MS * 2);
      expect(await jetzt(hinweis)).toBe('Keine gültige Zahl, zurückgesetzt auf 50 Jahre.');
      await expect(feld).toHaveValue('50');
      expect((await ansagen(page)).slice(schon), '„x“, then Tab: announcements').toEqual([]);
    });

    const begrenztOben = `Auf ${de(R.max)} Jahre begrenzt. ${bereich}`;

    await test.step('leaving the field by Tab, twice with the same correction: the hint at once each time, each time as one new text node', async () => {
      const schon = (await protokoll(page, 'alt-alter-hinweis')).length;
      for (const runde of [1, 2]) {
        await tippe(page, feld, ['9', '9']);
        await page.keyboard.press('Tab');
        expect(await jetzt(hinweis), `round ${runde}: hint right after Tab`).toBe(begrenztOben);
        await expect(feld).toHaveValue(String(R.max));
        await expect(satz).toHaveText(ergebnisSatz(R.max, 'de'));
      }
      await page.clock.runFor(PAUSE_MS * 2);
      expect((await protokoll(page, 'alt-alter-hinweis')).slice(schon), 'changes of the hint').toEqual([
        begrenztOben,
        begrenztOben,
      ]);
      expect((await arten(page, 'alt-alter-hinweis')).slice(schon), 'kind of each change').toEqual([
        'childList +1 -1',
        'childList +1 -1',
      ]);
    });

    await test.step('a press on „Links“ right after typing 99, within the pause: while pressed field and slider show 80, the result (still 45) and the hint wait, also past the pause; the release selects „Links“, then the result of 80 and the correction follow, the correction once', async () => {
      const links = alter.locator('input[name="haendigkeit"][value="links"]');
      await tippe(page, feld, ['4', '5']);
      expect(await jetzt(hinweis), 'hint after 45').toBe('');
      const schon = (await protokoll(page, 'alt-alter-hinweis')).length;
      await tippe(page, feld, ['9', '9']);
      const box = await druecke(page, links);
      await expect(feld).toHaveValue(String(R.max));
      await expect(regler).toHaveValue(String(R.max));
      await expect(feld).not.toHaveAttribute('aria-invalid');
      // read at once: the clock stands still and the button is held
      expect(await jetzt(satz), 'result while pressed').toBe(normal(ergebnisSatz(45, 'de')));
      expect(await jetzt(hinweis), 'hint while pressed').toBe('');
      await page.clock.runFor(PAUSE_MS * 2);
      expect(await jetzt(hinweis), `hint while pressed, ${PAUSE_MS * 2 + TASTE_MS} ms after the last key`).toBe('');
      expect(await jetzt(satz), 'result while pressed, past the pause').toBe(normal(ergebnisSatz(45, 'de')));
      await page.mouse.up();
      await expect(links, '„Links“ after the first press').toBeChecked();
      await page.clock.runFor(PAUSE_MS * 2);
      await expect(satz, 'result after the release').toHaveText(ergebnisSatz(R.max, 'de'));
      expect((await protokoll(page, 'alt-alter-hinweis')).slice(schon), 'changes of the hint').toEqual([begrenztOben]);
      await hatVerschoben(links, box, 'the radio button „Links“');
    });

    await test.step('lifetime calculator: a lone decimal separator waits for the pause as well, then the wording in cm', async () => {
      const r = L.nutzbare_laenge_cm;
      const laenge = page.locator('#ld-nutzbare_laenge_cm-zahl');
      const laengeHinweis = page.locator('#ld-nutzbare_laenge_cm-hinweis');
      await tippe(page, laenge, [',']);
      await page.clock.runFor(NOCH_NICHT_MS - TASTE_MS);
      expect(await jetzt(laengeHinweis), `hint ${NOCH_NICHT_MS} ms after the key`).toBe('');
      await page.clock.runFor(PAUSE_MS - NOCH_NICHT_MS);
      const keineZahl = `Keine gültige Zahl. Erlaubt sind ${de(r.min)} cm bis ${de(r.max)} cm. Gerechnet wird weiter mit ${de(r.default)} cm.`;
      expect(await jetzt(laengeHinweis)).toBe(keineZahl);
      expect(await protokoll(page, 'ld-nutzbare_laenge_cm-hinweis'), 'changes of the hint').toEqual([keineZahl]);
      await laenge.blur();
      expect(await jetzt(laengeHinweis)).toBe(`Keine gültige Zahl, zurückgesetzt auf ${de(r.default)} cm.`);
    });

    await test.step('lifetime calculator: outside the range in every field, after the pause, „mit dem Wert“ only where the unit is no short one', async () => {
      const felder = Object.keys(L) as (keyof typeof L)[];
      const soll: Record<string, string> = {
        nutzbare_laenge_cm: `Erlaubt sind ${de(L.nutzbare_laenge_cm.min)} cm bis ${de(L.nutzbare_laenge_cm.max)} cm. Gerechnet wird weiter mit ${de(L.nutzbare_laenge_cm.default)} cm.`,
        durchmesser_mm: `Erlaubt sind ${de(L.durchmesser_mm.min)} mm bis ${de(L.durchmesser_mm.max)} mm. Gerechnet wird weiter mit ${de(L.durchmesser_mm.default)} mm.`,
        zuege_pro_zuendung: `Erlaubt sind ${de(L.zuege_pro_zuendung.min)} bis ${de(L.zuege_pro_zuendung.max)}. Gerechnet wird weiter mit dem Wert ${de(L.zuege_pro_zuendung.default)}.`,
        zuendungen_pro_woche: `Erlaubt sind ${de(L.zuendungen_pro_woche.min)} bis ${de(L.zuendungen_pro_woche.max)}. Gerechnet wird weiter mit dem Wert ${de(L.zuendungen_pro_woche.default)}.`,
      };
      // Control: the units of the data are those the wording above is written for.
      expect(felder.map((name) => [name, L[name].einheit])).toEqual([
        ['nutzbare_laenge_cm', 'cm'],
        ['durchmesser_mm', 'mm'],
        ['zuege_pro_zuendung', ''],
        ['zuendungen_pro_woche', ''],
      ]);
      // One field after the other: filling the next one leaves the one before, which then shows its correction.
      for (const name of felder) {
        const h = page.locator(`#ld-${name}-hinweis`);
        await page.locator(`#ld-${name}-zahl`).fill(String(L[name].max * 10));
        await page.clock.runFor(NOCH_NICHT_MS);
        expect(await jetzt(h), `${name} before the pause`).not.toMatch(/Außerhalb/);
        await page.clock.runFor(PAUSE_MS - NOCH_NICHT_MS);
        expect(await jetzt(h), name).toBe(`Außerhalb des Bereichs. ${soll[name]}`);
      }
    });

    await test.step('lifetime calculator: a value finer than the step is calculated with at once and said so, „mit dem Wert“ for strokes, „mit … mm“ for the diameter', async () => {
      await page.locator('#ld-zuege_pro_zuendung-zahl').fill('5,5');
      expect(await jetzt(page.locator('#ld-zuege_pro_zuendung-hinweis'))).toBe(
        'Gerechnet wird mit dem Wert 6 (Schrittweite 1).',
      );
      await page.locator('#ld-durchmesser_mm-zahl').fill('7,556');
      expect(await jetzt(page.locator('#ld-durchmesser_mm-hinweis'))).toBe(
        'Gerechnet wird mit 7,56 mm (Schrittweite 0,01).',
      );
      await expect(page.locator('#ld-zuege_pro_zuendung')).toHaveValue('6');
      await expect(page.locator('#ld-durchmesser_mm')).toHaveAttribute('aria-valuetext', '7,56 mm');
    });

    await test.step('a press ends without a release on the page, too: the hint follows the release outside the window, a key, a drag, a cancelled pointer, a context menu and the window losing focus, once', async () => {
      // Pressed on the legend of the choice of the hand: text, nothing to click.
      const legende = alter.locator('legend');
      const ereignis = (art: string) => () =>
        legende.evaluate((el, art) => el.dispatchEvent(new Event(art, { bubbles: true })), art);
      const enden: [string, () => Promise<unknown>][] = [
        [
          'released outside the window',
          async () => {
            await page.mouse.move(-20, -20);
            await page.mouse.up();
          },
        ],
        ['a key', () => page.keyboard.press('Shift')],
        ['a drag', ereignis('dragstart')],
        ['a cancelled pointer', ereignis('pointercancel')],
        ['a context menu', ereignis('contextmenu')],
        ['the window losing focus', () => page.evaluate(() => window.dispatchEvent(new FocusEvent('blur')))],
      ];
      for (const [wie, ende] of enden) {
        await feld.fill('99');
        const schon = (await protokoll(page, 'alt-alter-hinweis')).length;
        await druecke(page, legende);
        await page.clock.runFor(PAUSE_MS * 2);
        expect((await protokoll(page, 'alt-alter-hinweis')).slice(schon), `${wie}: changes while pressed`).toEqual([]);
        await ende();
        await page.clock.runFor(TASTE_MS);
        expect((await protokoll(page, 'alt-alter-hinweis')).slice(schon), `${wie}: changes after it`).toEqual([
          begrenztOben,
        ]);
        await page.mouse.up();
        await page.clock.runFor(TASTE_MS);
        expect((await protokoll(page, 'alt-alter-hinweis')).slice(schon), `${wie}: changes after the release`).toEqual([
          begrenztOben,
        ]);
      }
    });

    await test.step('a press with the right button and a press on the choice of the rod hold nothing back: the hint at once', async () => {
      await tippe(page, feld, ['9', '9']);
      const schon = (await protokoll(page, 'alt-alter-hinweis')).length;
      const box = await inDerMitte(alter.locator('legend'));
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down({ button: 'right' });
      expect((await protokoll(page, 'alt-alter-hinweis')).slice(schon), 'right button: changes while pressed').toEqual([
        begrenztOben,
      ]);
      await page.mouse.up({ button: 'right' });

      const r = L.nutzbare_laenge_cm;
      const laengeHinweis = page.locator('#ld-nutzbare_laenge_cm-hinweis');
      const stab = page.locator('#ld-stab');
      await tippe(page, page.locator('#ld-nutzbare_laenge_cm-zahl'), ['9', '9']);
      const vorher = (await protokoll(page, 'ld-nutzbare_laenge_cm-hinweis')).length;
      await druecke(page, stab);
      expect(
        (await protokoll(page, 'ld-nutzbare_laenge_cm-hinweis')).slice(vorher),
        'choice of the rod: changes while pressed',
      ).toEqual([`Auf ${de(r.max)} cm begrenzt. Erlaubt sind ${de(r.min)} cm bis ${de(r.max)} cm.`]);
      await page.mouse.up();
      await page.keyboard.press('Escape');
      await expect(stab).toHaveValue('');
      expect(await jetzt(laengeHinweis)).toBe(
        `Auf ${de(r.max)} cm begrenzt. Erlaubt sind ${de(r.min)} cm bis ${de(r.max)} cm.`,
      );
    });

    const lebensdauer = page.locator('[data-rechner="lebensdauer"]');
    const wahl = lebensdauer.locator('#ld-stab');
    const info = lebensdauer.locator('#ld-stab-info');
    const geaendert = normal((await info.getAttribute('data-geaendert')) ?? '');
    expect(geaendert).toBe('Wert geändert: Die Auswahl steht jetzt auf „Eigener Stab“.');

    await test.step('lifetime calculator, a measured rod, 0 typed and a press elsewhere: the choice jumps at once and the announcement leads with „Wert geändert“, the line of the rod keeps its text until the release, then says „Wert geändert“', async () => {
      const ansage = lebensdauer.locator('[data-ansage]');
      const zeile = normal(await stabMitLaengsterZeile(page));
      await expect(info, 'control: the line of the rod is shown before the press').toBeVisible();
      const gewaehlt = await wahl.inputValue();
      // "0" lies outside the range: nothing is calculated with it while typing, the choice jumps only on leaving the field
      expect(L.nutzbare_laenge_cm.min, 'control: 0 outside the range').toBeGreaterThan(0);
      await tippe(page, lebensdauer.locator('#ld-nutzbare_laenge_cm-zahl'), ['0']);
      await expect(wahl, 'the choice before the press').toHaveValue(gewaehlt);
      expect(await jetzt(info), 'line before the press').toBe(zeile);
      await druecke(page, alter.locator('legend'));
      // read at once, no time has passed on the page: the choice jumped, the line still says what it said
      expect([await wahl.inputValue(), await jetzt(info)], 'choice and line on the press').toEqual(['', zeile]);
      await expect(info).toBeVisible();
      // the announcement waits 400 ms for a pause, the press goes on: it leads with the jump all the same
      await page.clock.runFor(PAUSE_MS);
      expect(normal((await ansage.textContent()) ?? ''), 'announcement while pressed').toMatch(
        new RegExp(`^${geaendert.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\S`),
      );
      expect(await jetzt(info), 'line while pressed').toBe(zeile);
      await page.mouse.up();
      await page.clock.runFor(TASTE_MS);
      expect([await wahl.inputValue(), await jetzt(info)], 'choice and line after the release').toEqual([
        '',
        geaendert,
      ]);
      await expect(info).toBeVisible();
    });

    await test.step('lifetime calculator, a measured rod, its slider of the usable length dragged with the mouse: after every move the choice is at „Eigener Stab“ and the line says so, both while the button is held; a change of the choice still waiting for the release does not overwrite the line', async () => {
      const laenge = lebensdauer.locator('#ld-nutzbare_laenge_cm');
      await stabMitLaengsterZeile(page);
      await expect(info, 'control: the line of the rod is shown before the press').toBeVisible();
      const stabLaenge = Number(await wahl.locator('option:checked').getAttribute('data-nutzbare_laenge_cm'));
      // Another rod, for a change of the choice that waits for the release: one whose line differs, so that writing it
      // after the release would show.
      const [anderer, andereZeile, andereLaenge] = await wahl.evaluate((s: HTMLSelectElement) => {
        const o = [...s.options].find(
          (o) => o.value && o.dataset.zeile && o.dataset.zeile !== s.selectedOptions[0].dataset.zeile,
        );
        return [o?.value ?? '', o?.dataset.zeile ?? '', o?.dataset.nutzbare_laenge_cm ?? ''];
      });
      expect(anderer, 'control: a rod with another line').not.toBe('');
      expect(normal(andereZeile), 'control: its line differs from the line after the jump').not.toBe(geaendert);
      // What choice and line are right after each move of the slider has been handled (this listener comes after the
      // one of the calculator).
      await laenge.evaluate((range) => {
        const r = range.closest<HTMLElement>('[data-rechner]')!;
        const liste: string[][] = [];
        (window as Fenster & { __zuege?: string[][] }).__zuege = liste;
        range.addEventListener('input', () =>
          liste.push([
            r.querySelector<HTMLSelectElement>('#ld-stab')!.value,
            (r.querySelector('#ld-stab-info')!.textContent ?? '').replace(/\s+/g, ' ').trim(),
          ]),
        );
      });
      const zuege = () => page.evaluate(() => (window as Fenster & { __zuege?: string[][] }).__zuege ?? []);
      const box = await inDerMitte(laenge);
      const y = box.y + box.height / 2;
      await page.mouse.move(box.x + box.width * 0.15, y);
      await page.mouse.down();
      const nachDruck = await zuege();
      expect(nachDruck.length, 'control: the press moves the slider').toBeGreaterThan(0);
      expect(Number(await laenge.inputValue()), 'control: the slider left the value of the rod').not.toBe(stabLaenge);
      expect(nachDruck, 'choice and line after the press on the slider').toEqual(nachDruck.map(() => ['', geaendert]));
      await expect(info).toBeVisible();

      // While the button is held the choice changes to another rod (by the script, as no reader can): its line waits for
      // the release, and the next move of the slider makes the choice jump again.
      await wahl.evaluate((s: HTMLSelectElement, wert) => {
        s.value = wert;
        s.dispatchEvent(new Event('change'));
      }, anderer);
      expect(
        [await wahl.inputValue(), await jetzt(info)],
        'control: the other rod chosen, its line waits for the release',
      ).toEqual([anderer, geaendert]);
      await page.mouse.move(box.x + box.width * 0.85, y, { steps: 4 });
      const nachZug = (await zuege()).slice(nachDruck.length);
      expect(nachZug.length, 'control: the drag moves the slider').toBeGreaterThan(0);
      expect(Number(await laenge.inputValue()), 'control: the slider left the value of the other rod').not.toBe(
        Number(andereLaenge),
      );
      expect(nachZug, 'choice and line after every move of the drag').toEqual(nachZug.map(() => ['', geaendert]));
      await page.mouse.up();
      await page.clock.runFor(TASTE_MS);
      expect([await wahl.inputValue(), await jetzt(info)], 'choice and line after the release').toEqual([
        '',
        geaendert,
      ]);
      await expect(info).toBeVisible();
    });

    await test.step('lifetime calculator, the choice changed twice by key before the announcement, to a rod and back to „Eigener Stab“: announced once, without the line of that rod', async () => {
      await zweimalGewaehlt(page);
    });
    expect(fehler).toEqual([]);
  });

  test('lifetime calculator: an error while the result is written on leaving a field does not hold back the line of the rod afterwards; a drag of a slider still changes it while the button is held', async ({
    page,
  }) => {
    const fehler: string[] = [];
    page.on('pageerror', (e) => fehler.push(e.message));
    await laden(page, 'rechner/');
    const lebensdauer = page.locator('[data-rechner="lebensdauer"]');
    const wahl = lebensdauer.locator('#ld-stab');
    const info = lebensdauer.locator('#ld-stab-info');
    const feld = lebensdauer.locator('#ld-nutzbare_laenge_cm-zahl');
    const laenge = lebensdauer.locator('#ld-nutzbare_laenge_cm');
    const geaendert = normal((await info.getAttribute('data-geaendert')) ?? '');
    const zeile = normal(await stabMitLaengsterZeile(page));
    const stab = await wahl.inputValue();
    const stabLaenge = Number(await wahl.locator('option:checked').getAttribute('data-nutzbare_laenge_cm'));

    // Once, inside the "change" of leaving a field: writing the result throws (a capturing listener of the calculator
    // arms it, so typing before is not affected).
    await lebensdauer.evaluate((root) => {
      const echt = Element.prototype.querySelectorAll;
      let scharf = false;
      root.addEventListener('change', () => (scharf = true), { capture: true, once: true });
      Object.defineProperty(root, 'querySelectorAll', {
        configurable: true,
        value(this: Element, auswahl: string) {
          if (scharf && auswahl === '[data-feld="satz"]') {
            scharf = false;
            throw new Error('Testfehler beim Verlassen des Felds');
          }
          return echt.call(this, auswahl);
        },
      });
    });
    // Outside the range, so the value is used only on leaving the field, limited to an end of the range: since
    // 28 December 2026 leaving a field calculates only if that changes the value used.
    const r = L.nutzbare_laenge_cm;
    const wert = stabLaenge === r.min ? r.max : r.min;
    await feld.fill(de(wert === r.min ? r.min - 1 : r.max + 1));
    await expect(wahl, 'control: typing outside the range keeps the choice').toHaveValue(stab);
    await page.keyboard.press('Tab');
    await expect
      .poll(() => fehler, 'control: leaving the field threw')
      .toEqual(['Testfehler beim Verlassen des Felds']);
    await expect(feld, 'control: limited on leaving the field').toHaveValue(de(wert));
    await expect(wahl, 'control: leaving the field made the choice jump').toHaveValue('');

    await wahl.selectOption(stab);
    await expect(info).toHaveText(zeile);
    const box = await inDerMitte(laenge);
    await page.mouse.move(box.x + box.width * 0.15, box.y + box.height / 2);
    await page.mouse.down();
    expect(Number(await laenge.inputValue()), 'control: the press moved the slider off the rod').not.toBe(stabLaenge);
    // read at once, the button still held and the clock standing still
    expect([await wahl.inputValue(), await jetzt(info)], 'choice and line while the button is held').toEqual([
      '',
      geaendert,
    ]);
    await page.mouse.up();
    await page.clock.runFor(TASTE_MS);
    expect([await wahl.inputValue(), await jetzt(info)], 'choice and line after the release').toEqual(['', geaendert]);
    expect(fehler, 'no other error').toEqual(['Testfehler beim Verlassen des Felds']);
  });

  // A touch screen, as on a phone: the finger sends "pointerup" before the "mousedown" that leaves the field.
  test.describe('on a touch screen', () => {
    test.use({ hasTouch: true });

    test('German page after the course: typing 12 shows no hint and keeps the page still; after a pause after "1" the hint, which "2" removes at once; the first tap on „Links“ right after 20 selects it, within the pause, with the hint shown and with the finger resting while the hint falls due; after a finger drags the slider, the hint follows the lift', async ({
      page,
    }) => {
      await laden(page, 'nach-dem-feuerkurs/');
      const R = REGLER.kinder;
      const alter = page.locator('[data-rechner="alter"]');
      const feld = alter.locator('#alt-alter-zahl');
      const hinweis = alter.locator('#alt-alter-hinweis');
      const satz = alter.locator('[data-feld="satz"]');
      expect(1 < R.min && 12 >= R.min && 12 <= R.max, 'control: "1" outside the range, "12" inside').toBe(true);

      const vorher = await lage(page);
      const lagen = await tippe(page, feld, ['1', '2']);
      await page.clock.runFor(PAUSE_MS * 2);
      lagen.push(await lage(page));
      expect(await protokoll(page, 'alt-alter-hinweis'), 'changes of the hint').toEqual([]);
      expect(lagen, 'height of the page and end of the calculator after every key').toEqual(lagen.map(() => vorher));
      await expect(alter.locator('#alt-alter')).toHaveValue('12');
      await expect(satz).toHaveText(ergebnisSatz(12, 'de'));

      await tippe(page, feld, ['1']);
      expect(await jetzt(hinweis), 'hint shortly after the key').toBe('');
      await page.clock.runFor(PAUSE_MS);
      const ausserhalb = `Außerhalb des Bereichs. Erlaubt sind ${de(R.min)} Jahre bis ${de(R.max)} Jahre. Gerechnet wird weiter mit dem Wert 12.`;
      expect(await jetzt(hinweis)).toBe(ausserhalb);
      await expect(satz).toHaveText(ergebnisSatz(12, 'de'));
      await page.keyboard.press('2');
      expect(await jetzt(hinweis), 'hint right after the key').toBe('');
      expect(await protokoll(page, 'alt-alter-hinweis'), 'changes of the hint').toEqual([ausserhalb, '']);

      const links = alter.locator('input[name="haendigkeit"][value="links"]');
      const keineAngabe = alter.locator('input[name="haendigkeit"][value=""]');
      const begrenzt = `Auf ${de(R.max)} Jahre begrenzt. Erlaubt sind ${de(R.min)} Jahre bis ${de(R.max)} Jahre.`;
      const ausserhalb10 = `Außerhalb des Bereichs. Erlaubt sind ${de(R.min)} Jahre bis ${de(R.max)} Jahre. Gerechnet wird weiter mit dem Wert 10.`;
      expect(2 < R.min && 20 > R.max && 10 >= R.min, 'control: "2" and "20" outside the range, "10" inside').toBe(true);
      for (const [wann, pause] of [
        ['within the pause', 0],
        ['with the hint shown', PAUSE_MS],
      ] as const) {
        await test.step(`a tap on „Links“ right after typing 20, ${wann}: „Links“ selected, field, slider and result at ${R.max}, then the correction once`, async () => {
          await tippe(page, feld, ['1', '0']);
          expect(await jetzt(hinweis), 'hint after 10').toBe('');
          const schon = (await protokoll(page, 'alt-alter-hinweis')).length;
          await tippe(page, feld, ['2', '0']);
          await page.clock.runFor(pause);
          expect(await jetzt(hinweis), 'hint before the tap').toBe(pause ? ausserhalb10 : '');
          const box = await inDerMitte(links);
          await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
          await expect(links, '„Links“ after the first tap').toBeChecked();
          await expect(feld).toHaveValue(String(R.max));
          await expect(alter.locator('#alt-alter')).toHaveValue(String(R.max));
          await expect(satz).toHaveText(ergebnisSatz(R.max, 'de'));
          await page.clock.runFor(PAUSE_MS * 2);
          expect((await protokoll(page, 'alt-alter-hinweis')).slice(schon), 'changes of the hint').toEqual(
            pause ? [ausserhalb10, begrenzt] : [begrenzt],
          );
          await hatVerschoben(links, box, 'the radio button „Links“');
          // Back to no choice of the hand, for the next round.
          const zurueck = await inDerMitte(keineAngabe);
          await page.touchscreen.tap(zurueck.x + zurueck.width / 2, zurueck.y + zurueck.height / 2);
          await expect(keineAngabe).toBeChecked();
        });
      }

      // Reported on 28 December 2026: a finger sends "mousedown" only once it lifts, so a hint falling due while it rested
      // on „Links“ moved the radio button away, and the tap was lost.
      const f = await finger(page);
      await test.step('a finger resting on „Links“ while the hint after 20 falls due, then lifted: no hint and „Links“ in its place while it rests, „Links“ selected by that tap, then the correction once', async () => {
        await tippe(page, feld, ['1', '0']);
        expect(await jetzt(hinweis), 'hint after 10').toBe('');
        const schon = (await protokoll(page, 'alt-alter-hinweis')).length;
        await tippe(page, feld, ['2', '0']);
        const box = await inDerMitte(links);
        await f.auf(box.x + box.width / 2, box.y + box.height / 2);
        // the pause after "0" passes while the finger rests
        await page.clock.runFor(PAUSE_MS);
        expect(await jetzt(hinweis), 'hint while the finger rests, past the pause').toBe('');
        expect(Math.abs((await links.boundingBox())!.y - box.y), '„Links“ while the finger rests').toBeLessThan(1);
        await f.weg();
        await expect(links, '„Links“ after that one tap').toBeChecked();
        await expect(feld).toHaveValue(String(R.max));
        await page.clock.runFor(PAUSE_MS * 2);
        expect((await protokoll(page, 'alt-alter-hinweis')).slice(schon), 'changes of the hint').toEqual([begrenzt]);
        await hatVerschoben(links, box, 'the radio button „Links“');
      });

      await test.step('a finger dragging the slider after 20, then lifted (no "mousedown" follows a drag): the result follows at once, the hint waits while the finger rests and drags, and is updated within 0.4 s of the lift', async () => {
        const regler = alter.locator('#alt-alter');
        expect(await jetzt(hinweis), 'control: the correction of the step before shown').toBe(begrenzt);
        const schon = (await protokoll(page, 'alt-alter-hinweis')).length;
        await tippe(page, feld, ['2', '0']);
        const wert = Number(await regler.inputValue());
        // on the middle of the thumb, which is 16 px wide in Chromium
        const box = await inDerMitte(regler);
        const x = box.x + 8 + (box.width - 16) * ((wert - R.min) / (R.max - R.min));
        const y = box.y + box.height / 2;
        await f.auf(x, y);
        await page.clock.runFor(PAUSE_MS);
        expect(await jetzt(hinweis), 'hint while the finger rests on the slider, past the pause').toBe(begrenzt);
        await f.ziehe(x - box.width / 2, y);
        const gezogen = Number(await regler.inputValue());
        expect(gezogen, 'control: the finger dragged the slider').toBeLessThan(wert);
        expect(
          [await feld.inputValue(), normal((await satz.textContent()) ?? '')],
          'field and result while dragging',
        ).toEqual([String(gezogen), normal(ergebnisSatz(gezogen, 'de'))]);
        expect(await jetzt(hinweis), 'hint while the finger drags').toBe(begrenzt);
        await f.weg();
        await page.clock.runFor(NACH_DEM_FINGER_MS);
        expect(await jetzt(hinweis), 'hint after the lift').toBe('');
        expect((await protokoll(page, 'alt-alter-hinweis')).slice(schon), 'changes of the hint').toEqual(['']);
      });
    });
  });

  test('English calculators page: typing 45 shows no hint; after a pause after "4" the English hint as before, which "5" removes at once; leaving the field limits as before; „(step 1)“ for years, „(step 0.01 mm)“ for the diameter; Enter, then Tab, says a correction once, the same again as a new text node; the first press on „Left“ with the hint shown selects it', async ({
    page,
  }) => {
    await laden(page, 'en/calculators/');
    const R = REGLER.erwachsene;
    const alter = page.locator('[data-rechner="alter"]');
    const feld = alter.locator('#alt-alter-zahl');
    const hinweis = alter.locator('#alt-alter-hinweis');
    const bereich = `Allowed range: ${en(R.min)} years to ${en(R.max)} years.`;

    const vorher = await lage(page);
    const lagen = await tippe(page, feld, ['4', '5']);
    await page.clock.runFor(PAUSE_MS * 2);
    lagen.push(await lage(page));
    expect(await protokoll(page, 'alt-alter-hinweis'), 'changes of the hint').toEqual([]);
    expect(lagen).toEqual(lagen.map(() => vorher));
    await expect(alter.locator('[data-feld="satz"]')).toHaveText(ergebnisSatz(45, 'en'));

    await tippe(page, feld, ['4']);
    expect(await jetzt(hinweis), 'hint shortly after the key').toBe('');
    await page.clock.runFor(PAUSE_MS);
    expect(await jetzt(hinweis)).toBe(`Outside the range. ${bereich} Calculations continue with 45 years.`);
    await page.keyboard.press('5');
    expect(await jetzt(hinweis), 'hint right after the key').toBe('');

    await tippe(page, feld, ['9', '9']);
    await feld.blur();
    expect(await jetzt(hinweis), 'hint right after leaving the field').toBe(
      `Limited to ${en(R.max)} years. ${bereich}`,
    );
    await page.clock.runFor(PAUSE_MS * 2);
    expect(await jetzt(hinweis)).toBe(`Limited to ${en(R.max)} years. ${bereich}`);

    const begrenzt = `Limited to ${en(R.max)} years. ${bereich}`;
    const regler = alter.locator('#alt-alter');
    const satz = alter.locator('[data-feld="satz"]');

    await test.step('a value between two steps: „(step 1)“ while typing and right after Tab', async () => {
      await tippe(page, feld, ['4', '5', '.', '5']);
      expect(await jetzt(hinweis), 'hint right after the last key').toBe('Calculating with 46 years (step 1).');
      await page.keyboard.press('Tab');
      expect(await jetzt(hinweis), 'hint right after Tab').toBe('Rounded to 46 years (step 1).');
      await expect(feld).toHaveValue('46');
    });

    await test.step('leaving by Enter, then Tab, twice with the same correction: the hint at once, once per round, each time as one new text node', async () => {
      const schon = (await protokoll(page, 'alt-alter-hinweis')).length;
      for (const runde of [1, 2]) {
        await tippe(page, feld, ['9', '9']);
        await page.keyboard.press('Enter');
        expect(await jetzt(hinweis), `round ${runde}: hint right after Enter`).toBe(begrenzt);
        await expect(feld).toHaveValue(String(R.max));
        await page.keyboard.press('Tab');
      }
      await page.clock.runFor(PAUSE_MS * 2);
      expect((await protokoll(page, 'alt-alter-hinweis')).slice(schon), 'changes of the hint').toEqual([
        begrenzt,
        begrenzt,
      ]);
      expect((await arten(page, 'alt-alter-hinweis')).slice(schon), 'kind of each change').toEqual([
        'childList +1 -1',
        'childList +1 -1',
      ]);
    });

    await test.step('a press on „Left“ with the hint of a pause shown: while pressed field and slider show 80, the result (still 45) and the hint stay; the release selects „Left“, then the result of 80 and the correction follow, the correction once', async () => {
      const links = alter.locator('input[name="haendigkeit"][value="links"]');
      await tippe(page, feld, ['4', '5']);
      await tippe(page, feld, ['9', '9']);
      await page.clock.runFor(PAUSE_MS);
      const ausserhalb = `Outside the range. ${bereich} Calculations continue with 45 years.`;
      expect(await jetzt(hinweis), 'hint before the press').toBe(ausserhalb);
      const schon = (await protokoll(page, 'alt-alter-hinweis')).length;
      const box = await druecke(page, links);
      await expect(feld).toHaveValue(String(R.max));
      await expect(regler).toHaveValue(String(R.max));
      await expect(feld).not.toHaveAttribute('aria-invalid');
      // read at once: the clock stands still and the button is held
      expect(await jetzt(satz), 'result while pressed').toBe(normal(ergebnisSatz(45, 'en')));
      expect(await jetzt(hinweis), 'hint while pressed').toBe(ausserhalb);
      await page.mouse.up();
      await expect(links, '„Left“ after the first press').toBeChecked();
      await page.clock.runFor(PAUSE_MS * 2);
      await expect(satz, 'result after the release').toHaveText(ergebnisSatz(R.max, 'en'));
      expect((await protokoll(page, 'alt-alter-hinweis')).slice(schon), 'changes of the hint').toEqual([begrenzt]);
      await hatVerschoben(links, box, 'the radio button „Left“');
    });

    await test.step('the diameter keeps its unit in the step: „(step 0.01 mm)“ while typing and right after Tab', async () => {
      const durchmesser = page.locator('#ld-durchmesser_mm-zahl');
      const durchmesserHinweis = page.locator('#ld-durchmesser_mm-hinweis');
      await durchmesser.fill('7.556');
      expect(await jetzt(durchmesserHinweis), 'hint right after typing').toBe(
        'Calculating with 7.56 mm (step 0.01 mm).',
      );
      await page.keyboard.press('Tab');
      expect(await jetzt(durchmesserHinweis), 'hint right after Tab').toBe('Rounded to 7.56 mm (step 0.01 mm).');
    });

    // The English lifetime calculator has a script of its own.
    await test.step('lifetime calculator, the choice changed twice by key before the announcement, to a rod and back to „Your own rod“: announced once, without the line of that rod', async () => {
      await zweimalGewaehlt(page);
    });
  });

  // The result waits for the end of a press that leaves a number field, as the hint does (see the head of this file).
  test.describe('a press that leaves a number field: the result waits for its end', () => {
    // For the taps of a finger; the mouse works all the same.
    test.use({ hasTouch: true });

    test('German calculators page at 320 px, Silent Bushcraft XXXL, „0“ typed: the first press and the first tap on „So rechnet der Rechner“ open it, the result of the corrected value after the release, announced once; Tab, Enter, a press on the choice of the rod and a dragged slider show the result at once, a cancelled press right after the cancel', async ({
      page,
    }) => {
      const fehler: string[] = [];
      page.on('pageerror', (e) => fehler.push(e.message));
      await ladenSchmal(page, 'rechner/');
      const t = lebensdauerTeile(page);
      await ansagenAufzeichnen(t.r);
      await expect(t.wahl.locator(`option[value="${SILENT}"]`), 'control: the rod is in the choice').toHaveCount(1);
      await expect(t.summary).toHaveText('So rechnet der Rechner');
      expect(L.nutzbare_laenge_cm.min, 'control: 0 lies below the range').toBeGreaterThan(0);
      const geaendert = normal((await t.info.getAttribute('data-geaendert')) ?? '');
      const soll = ergebnisSoll(KORRIGIERT, 'de');
      const angesagt = `${geaendert} ${soll[0]}`;
      const offen = () => t.details.evaluate((d) => (d as HTMLDetailsElement).open);

      await test.step('with the mouse: while pressed field, slider, choice and announcement corrected, the result and the target unchanged, also past the pause; the release opens the folded part, then the result of the corrected value; announced once', async () => {
        const { vorher, hoehe, schon } = await vorbereiten(page, t, 'de');
        expect(soll, 'control: the corrected value changes the result').not.toEqual(vorher);
        const box = await druecke(page, t.summary);
        // read at once: the clock stands still and the button is held
        expect(
          [await t.feld.inputValue(), await t.laenge.inputValue(), await t.wahl.inputValue()],
          'field, slider and choice on the press',
        ).toEqual([de(L.nutzbare_laenge_cm.min), String(L.nutzbare_laenge_cm.min), '']);
        expect(await ergebnisJetzt(t.r), 'result on the press').toEqual(vorher);
        await page.clock.runFor(PAUSE_MS);
        expect((await ansagen(page)).slice(schon), 'announcement while pressed').toEqual([angesagt]);
        expect(await ergebnisJetzt(t.r), 'result while pressed, past the pause').toEqual(vorher);
        expect(Math.abs((await t.summary.boundingBox())!.y - box.y), 'the target while pressed').toBeLessThan(1);
        await page.mouse.up();
        await page.clock.runFor(TASTE_MS);
        expect(await offen(), 'open after the first press').toBe(true);
        expect(await ergebnisJetzt(t.r), 'result after the release').toEqual(soll);
        await ergebnisKuerzer(t, hoehe, box);
        await page.clock.runFor(PAUSE_MS * 2);
        expect((await ansagen(page)).slice(schon), 'announcements, the release included').toEqual([angesagt]);
      });

      await test.step('with a finger: the first tap opens the folded part, then the result of the corrected value; announced once', async () => {
        const { hoehe, schon } = await vorbereiten(page, t, 'de');
        const box = await inDerMitte(t.summary);
        await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        await page.clock.runFor(TASTE_MS);
        expect(await offen(), 'open after the first tap').toBe(true);
        expect(await ergebnisJetzt(t.r), 'result after the tap').toEqual(soll);
        await ergebnisKuerzer(t, hoehe, box);
        await page.clock.runFor(PAUSE_MS * 2);
        expect((await ansagen(page)).slice(schon), 'announcements').toEqual([angesagt]);
      });

      await test.step('leaving the field by Tab and by Enter: field and result at once', async () => {
        const r = L.nutzbare_laenge_cm;
        for (const [taste, wert, laenge] of [
          ['Tab', '0', r.min],
          ['Enter', '99', r.max],
        ] as const) {
          const { vorher } = await vorbereiten(page, t, 'de', wert);
          const neu = ergebnisSoll({ ...SILENT_MASSE, nutzbare_laenge_cm: laenge }, 'de');
          expect(neu, `${taste}: control: the corrected value changes the result`).not.toEqual(vorher);
          await page.keyboard.press(taste);
          expect(
            [await t.feld.inputValue(), ...(await ergebnisJetzt(t.r))],
            `${taste}: field and result right after the key`,
          ).toEqual([de(laenge), ...neu]);
        }
      });

      await test.step('a press on the choice of the rod right after „0“: the result at once (the list of a <select> may swallow the release); announced once', async () => {
        const { schon } = await vorbereiten(page, t, 'de');
        await druecke(page, t.wahl);
        expect(await ergebnisJetzt(t.r), 'result while the choice is pressed').toEqual(soll);
        await page.mouse.up();
        await page.keyboard.press('Escape');
        await expect(t.wahl).toHaveValue('');
        await page.clock.runFor(PAUSE_MS * 2);
        expect(await ergebnisJetzt(t.r), 'result afterwards').toEqual(soll);
        expect((await ansagen(page)).slice(schon), 'announcements').toEqual([angesagt]);
      });

      await test.step('the slider of the diameter dragged right after „0“: the result of both values while the button is held, and after the release still that one', async () => {
        await vorbereiten(page, t, 'de');
        const durchmesser = t.r.locator('#ld-durchmesser_mm');
        const box = await inDerMitte(durchmesser);
        const y = box.y + box.height / 2;
        await page.mouse.move(box.x + box.width * 0.15, y);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width * 0.85, y, { steps: 4 });
        const neu = ergebnisSoll({ ...KORRIGIERT, durchmesser_mm: Number(await durchmesser.inputValue()) }, 'de');
        expect(neu, 'control: the dragged diameter changes the result').not.toEqual(soll);
        expect(await ergebnisJetzt(t.r), 'result while the button is held').toEqual(neu);
        await page.mouse.up();
        await page.clock.runFor(PAUSE_MS * 2);
        expect(await ergebnisJetzt(t.r), 'result after the release').toEqual(neu);
      });

      await test.step('a press cancelled (pointercancel) right after „0“: the result unchanged while pressed, that of the corrected value right after the cancel; the release afterwards changes nothing; announced once', async () => {
        const { vorher, schon } = await vorbereiten(page, t, 'de');
        // On the note below the tiles: text, nothing to click.
        const notiz = t.ergebnis.locator('[role="note"]');
        await druecke(page, notiz);
        expect(await ergebnisJetzt(t.r), 'result while pressed').toEqual(vorher);
        await notiz.evaluate((el) => el.dispatchEvent(new Event('pointercancel', { bubbles: true })));
        await page.clock.runFor(TASTE_MS);
        expect(await ergebnisJetzt(t.r), 'result right after the cancel').toEqual(soll);
        await page.mouse.up();
        await page.clock.runFor(PAUSE_MS * 2);
        expect(await ergebnisJetzt(t.r), 'result after the release').toEqual(soll);
        expect((await ansagen(page)).slice(schon), 'announcements').toEqual([angesagt]);
      });

      // Last: it moves the strikes per ignition away from their default, which vorbereiten() expects.
      await test.step('a press held on the slider of the strikes per ignition right after „0“, without moving it (reported 28 December 2026): the result below it that of the corrected value at once, the slider in its place, the line above it unchanged until it moves; the first move shows „Wert geändert“', async () => {
        const { vorher, schon } = await vorbereiten(page, t, 'de');
        const zeile = await jetzt(t.info);
        expect(zeile, 'control: the line of the rod, not the line after the jump').not.toBe(geaendert);
        const zuege = t.r.locator('#ld-zuege_pro_zuendung');
        const Z = L.zuege_pro_zuendung;
        const wert = Number(await zuege.inputValue());
        expect(wert, 'control: strikes per ignition at the default').toBe(Z.default);
        await zuege.evaluate((range) => {
          const w = window as Window & { __bewegt?: number };
          w.__bewegt = 0;
          range.addEventListener('input', () => (w.__bewegt = (w.__bewegt ?? 0) + 1));
        });
        const bewegt = () => page.evaluate(() => (window as Window & { __bewegt?: number }).__bewegt);
        // on the middle of the thumb, which is 16 px wide in Chromium
        const box = await inDerMitte(zuege);
        const x = box.x + 8 + (box.width - 16) * ((wert - Z.min) / (Z.max - Z.min));
        const y = box.y + box.height / 2;
        await page.mouse.move(x, y);
        await page.mouse.down();
        // read at once: the clock stands still and the button is held
        expect([await zuege.inputValue(), await bewegt()], 'control: the press does not move the slider').toEqual([
          String(wert),
          0,
        ]);
        expect([await t.feld.inputValue(), await t.wahl.inputValue()], 'field and choice on the press').toEqual([
          de(L.nutzbare_laenge_cm.min),
          '',
        ]);
        expect(soll, 'control: the corrected value changes the result').not.toEqual(vorher);
        expect(await ergebnisJetzt(t.r), 'result on the press').toEqual(soll);
        expect(await jetzt(t.info), 'line on the press').toBe(zeile);
        await page.clock.runFor(PAUSE_MS);
        expect((await ansagen(page)).slice(schon), 'announcement while held').toEqual([angesagt]);
        expect(await ergebnisJetzt(t.r), 'result while held, past the pause').toEqual(soll);
        expect(await jetzt(t.info), 'line while held, past the pause').toBe(zeile);
        expect(Math.abs((await zuege.boundingBox())!.y - box.y), 'the slider while held').toBeLessThan(1);

        await page.mouse.move(x + box.width * 0.3, y, { steps: 2 });
        const gezogen = Number(await zuege.inputValue());
        expect(gezogen, 'control: the move drags the slider').toBeGreaterThan(wert);
        expect(await jetzt(t.info), 'line after the first move, the button held').toBe(geaendert);
        const neu = ergebnisSoll({ ...KORRIGIERT, zuege_pro_zuendung: gezogen }, 'de');
        expect(await ergebnisJetzt(t.r), 'result after the move, the button held').toEqual(neu);
        await page.mouse.up();
        await page.clock.runFor(PAUSE_MS * 2);
        expect(
          [await t.wahl.inputValue(), await jetzt(t.info), ...(await ergebnisJetzt(t.r))],
          'choice, line and result after the release',
        ).toEqual(['', geaendert, ...neu]);
      });
      expect(fehler).toEqual([]);
    });

    test('English calculators page at 320 px, Silent Bushcraft XXXL, „0“ typed: the first tap on „How the calculator works“ opens it, then the result of the corrected value; announced once', async ({
      page,
    }) => {
      await ladenSchmal(page, 'en/calculators/');
      const t = lebensdauerTeile(page);
      await ansagenAufzeichnen(t.r);
      await expect(t.summary).toHaveText('How the calculator works');
      const soll = ergebnisSoll(KORRIGIERT, 'en');
      const { vorher, hoehe, schon } = await vorbereiten(page, t, 'en');
      expect(soll, 'control: the corrected value changes the result').not.toEqual(vorher);
      const box = await inDerMitte(t.summary);
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      await page.clock.runFor(TASTE_MS);
      expect(await t.details.evaluate((d) => (d as HTMLDetailsElement).open), 'open after the first tap').toBe(true);
      expect(await t.feld.inputValue()).toBe(en(L.nutzbare_laenge_cm.min));
      expect(await ergebnisJetzt(t.r), 'result after the tap').toEqual(soll);
      await ergebnisKuerzer(t, hoehe, box);
      await page.clock.runFor(PAUSE_MS * 2);
      const geaendert = normal((await t.info.getAttribute('data-geaendert')) ?? '');
      expect((await ansagen(page)).slice(schon), 'announcements').toEqual([`${geaendert} ${soll[0]}`]);
    });

    for (const { pfad, sprache, titel } of [
      { pfad: 'nach-dem-feuerkurs/', sprache: 'de', titel: 'Alle Altersgruppen' },
      { pfad: 'en/after-the-fire-lighting-course/', sprache: 'en', titel: 'All age groups' },
    ] as const)
      test(`age calculator on ${pfad}: „20“ typed after 10, a tap on „${titel}“ opens it; then the sentence of 17 and the mark in its row only`, async ({
        page,
      }) => {
        const R = REGLER.kinder;
        await laden(page, pfad);
        await page.addStyleTag({ content: '* { overflow-anchor: none !important; }' });
        const alter = page.locator('[data-rechner="alter"]');
        const feld = alter.locator('#alt-alter-zahl');
        const satz = alter.locator('[data-feld="satz"]');
        const details = alter.locator('details');
        const summary = details.locator('summary');
        const ziel = ALTERSGRUPPEN.indexOf(gruppeFuer(R.max)!);
        expect(
          [R.default, 20 > R.max, ziel !== ALTERSGRUPPEN.indexOf(gruppeFuer(R.default)!)],
          'control: 10 by default, 20 above the range, 17 in another group',
        ).toEqual([10, true, true]);
        await expect(summary).toHaveText(titel);
        expect(await jetzt(satz), 'sentence as loaded').toBe(normal(ergebnisSatz(R.default, sprache)));
        await feld.fill('20');
        const hoehe = (await satz.boundingBox())!.height;
        const box = await inDerMitte(summary);
        await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        await page.clock.runFor(TASTE_MS);
        expect(await details.evaluate((d) => (d as HTMLDetailsElement).open), 'open after the first tap').toBe(true);
        expect(await feld.inputValue()).toBe(String(R.max));
        expect(await jetzt(satz), 'sentence after the tap').toBe(normal(ergebnisSatz(R.max, sprache)));
        const zeilen = await alter
          .locator('tr[data-gruppe]')
          .evaluateAll((trs) =>
            trs.map((tr) => [
              Number((tr as HTMLElement).dataset.gruppe),
              tr.classList.contains('aktiv'),
              tr.querySelector<HTMLElement>('[data-markierung]')?.hidden === false,
            ]),
          );
        expect(zeilen, 'rows: group, marked, mark shown').toEqual(
          gruppenImBereich('kinder').map((g) => {
            const i = ALTERSGRUPPEN.indexOf(g);
            return [i, i === ziel, i === ziel];
          }),
        );
        expect(
          (await satz.boundingBox())!.height - hoehe,
          'control: the corrected sentence takes more height',
        ).toBeGreaterThan(box.height / 2);
      });
  });
});
