// The calculators on the comparison page (/vergleichstest/) with larger type on narrow screens (WCAG 1.4.4 and
// 1.4.10). The page does not scroll sideways, and no part of a calculator (element box or line of text) reaches
// outside the viewport or the inner edge (padding) of its box. Tables may scroll sideways inside their scroll area
// (.tabelle-scroll), so what is inside such an area is left out; the scroll area itself has to stay in the box.
// Every slider stays usable: it is at least MIN_SCHIEBER wide, and its number field and unit stand side by side on
// one line (a unit alone on a line of its own is a fault). Checked with the default font size and with both ways to
// get larger type (schriftgroesse.ts), in three states: as loaded; with the longest results, a hint after invalid
// input at every number field and the note for left-handers; and with the unit "g/cm³" (the longest unit in the
// calculator data) on every slider, also on those that have no unit. From 360 px on, the default font size keeps the
// look from before: slider, number field and unit in one row.
//
// The result tiles of the lifetime calculator (dl.kacheln, each div.kachel with label dt and value dd) stay readable:
// no value and no label is spread over lines inside a word, with or without a hyphen ("6./4/3/0", "Zün/dun/gen"); a
// break between two words ("über 100") is fine. Nothing of a tile reaches outside its inner edge, no tile outside
// the list. Reported bug: with larger type at 320 px every tile was about 46 px wide, and since nothing overflowed the
// checks above did not notice. While a slider moves the tiles do not jump: at the same width and font size they stand
// in the same rows as loaded, with the longest results and with the shortest ones, whose texts are the longest
// ("unter 1" weeks, "unter 0,1" years). From 360 px on the default font size keeps the look from before: an even 2 × 2
// grid.
//
// Twice the normal size (WCAG 1.4.4 asks for 200 %): both comparison pages, /vergleichstest/ and /en/comparison/, with
// both ways to double the type (VERDOPPELUNGEN in schriftgroesse.ts) at 320 and 360 px, with the same checks as above in
// the same three states plus one more: every number field holding the widest value its slider can take. Reported bug:
// with a root font size of 200 % or a browser font size of 32 px, number field and unit (span.regler-wert,
// span.einheit) stuck out of the calculator on /vergleichstest/ at 320 px, and the page scrolled sideways by 20 px.
// Number field and unit may give way to stay inside the row, but the number field stays usable: its content box (inside
// border and padding) is at least as wide as the widest value its slider can take (rechner.json, min to max in steps,
// written as the field writes it), measured in the field's own font. So no value a user can set is cut off. Checked in
// every state that the data can produce, not with the made-up unit "g/cm³" on every slider. All states of one case on
// one page load; only in the project mobil-hell (projekte.ts), since the tests set their own viewport and measure
// layout only.
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import {
  berechneLebensdauer,
  lebensdauerAnzeige,
  lebensdauerParameter,
  lebensdauerStandard,
  type LebensdauerEingabe,
  type RechnerDaten,
  type Regler,
} from '../../src/lib/rechner';
import { NUR_MOBIL_HELL } from './projekte';
import { NORMALE_WURZEL, SCHRIFTEN, VERDOPPELUNGEN, type Vergroesserung } from './schriftgroesse';
import { reihen, umbrueche } from './umbruch';

const BREITEN = [320, 360, 390, 640, 1280];

/**
 * Smallest usable width of a slider in CSS px: two touch targets of 44 px, the size the site gives its controls (the
 * slider is 44 px high, the number field at least 44 px; WCAG 2.5.5). Then a finger on the thumb at the lowest value
 * and one at the highest value do not overlap, so the thumb visibly travels and both ends can be reached by pointer.
 * The thumb does not grow with the font size, so the value is in px, not rem.
 */
const MIN_SCHIEBER = 2 * 44;

type Tasten = Record<keyof LebensdauerEingabe, 'Home' | 'End'>;

/** Lifetime calculator: the key that moves each slider to the end giving the longest numbers in the result. */
const LAENGSTE_ERGEBNISSE: Tasten = {
  laenge_mm: 'End',
  durchmesser_mm: 'End',
  zuege_pro_zuendung: 'Home',
  zuendungen_pro_woche: 'Home',
};

/** The other end of every slider: the shortest results. */
const KUERZESTE_ERGEBNISSE = Object.fromEntries(
  Object.entries(LAENGSTE_ERGEBNISSE).map(([name, taste]) => [name, taste === 'End' ? 'Home' : 'End']),
) as Tasten;

const LANGE_EINHEIT = 'g/cm³';

/** The two comparison pages, with the texts the states look for. */
const SEITEN = [
  { pfad: 'vergleichstest/', sprache: 'de', ausserhalb: 'Außerhalb des Bereichs', links: 'Links' },
  { pfad: 'en/comparison/', sprache: 'en', ausserhalb: 'Outside the range', links: 'Left' },
] as const;
type Seite = (typeof SEITEN)[number];
const DEUTSCH = SEITEN[0];

/** Moves the sliders of the lifetime calculator to their ends by keyboard. */
async function reglerAnsEnde(page: Page, tasten: Tasten): Promise<void> {
  const lebensdauer = page.locator('[data-rechner="lebensdauer"]');
  for (const [name, taste] of Object.entries(tasten)) {
    const regler = lebensdauer.locator(`input[type="range"][data-regler="${name}"]`);
    await regler.press(taste);
    await expect(regler, `slider ${name}`).toHaveValue((await regler.getAttribute(taste === 'End' ? 'max' : 'min'))!);
  }
}

async function laengsteTexte(page: Page, seite: Seite = DEUTSCH): Promise<void> {
  await reglerAnsEnde(page, LAENGSTE_ERGEBNISSE);

  // Ten times the maximum in every number field gives the longest hint ("Außerhalb des Bereichs. Erlaubt sind ...").
  // Typed without focus, so leaving one field does not replace its hint by the shorter one of the corrected value.
  const felder = page.locator('[data-rechner] input[data-zahl]');
  await felder.evaluateAll((alle) => {
    for (const feld of alle as HTMLInputElement[]) {
      const regler = feld.closest('.regler')?.querySelector<HTMLInputElement>('input[type="range"]');
      if (!regler) throw new Error(`no slider for ${feld.id}`);
      feld.value = String(Number(regler.max) * 10);
      feld.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  const hinweise = page.locator('[data-rechner] [data-hinweis]');
  await expect(hinweise).toHaveCount(await felder.count());
  for (const hinweis of await hinweise.all()) await expect(hinweis).toContainText(seite.ausserhalb);

  const alter = page.locator('[data-rechner="alter"]');
  await alter.getByRole('radio', { name: seite.links }).check();
  await expect(alter.locator('[data-linkshaender-hinweis]')).toBeVisible();
}

async function langeEinheit(page: Page): Promise<void> {
  const einheiten = page.locator('[data-rechner] .regler .einheit');
  await expect(einheiten).toHaveCount(await page.locator('[data-rechner] input[type="range"]').count());
  await einheiten.evaluateAll((alle, text) => alle.forEach((e) => (e.textContent = text)), LANGE_EINHEIT);
  for (const einheit of await einheiten.all()) await expect(einheit).toHaveText(LANGE_EINHEIT);
}

type Zustand = { name: string; herstellen: (page: Page, seite: Seite) => Promise<void> };

const ZUSTAENDE: Zustand[] = [
  { name: 'as loaded', herstellen: async () => {} },
  {
    name: 'with the longest results, hints after invalid input and the note for left-handers',
    herstellen: laengsteTexte,
  },
  { name: `with the unit "${LANGE_EINHEIT}" on every slider`, herstellen: langeEinheit },
];

type Rechteck = { left: number; right: number; top: number; bottom: number; width: number };

/** Position of everything in the calculators, measured in the page. */
function lage(page: Page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const px = (n: number) => n.toFixed(1);
    const rechteck = (k: DOMRect) => ({ left: k.left, right: k.right, top: k.top, bottom: k.bottom, width: k.width });
    const kurz = (text: string | null) => (text ?? '').trim().replace(/\s+/g, ' ').slice(0, 50);
    const name = (el: Element) =>
      `<${el.tagName.toLowerCase()}${el.id ? ` id="${el.id}"` : ''}${el.classList.length ? ` class="${el.className}"` : ''}>` +
      (kurz(el.textContent) ? ` "${kurz(el.textContent)}"` : '');
    const zeilen = (knoten: Node) => {
      const bereich = document.createRange();
      bereich.selectNodeContents(knoten);
      return [...bereich.getClientRects()].filter((k) => k.width > 0).map(rechteck);
    };

    const rechner = [...document.querySelectorAll<HTMLElement>('[data-rechner]')].map((box) => {
      const b = box.getBoundingClientRect();
      const s = getComputedStyle(box);
      const links = Math.max(b.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft), 0);
      const rechts = Math.min(b.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight), vw);
      const raus: string[] = [];
      if (b.left < -0.5 || b.right > vw + 0.5) {
        raus.push(`the box itself ${px(b.left)} to ${px(b.right)} px, viewport 0 to ${vw} px`);
      }
      const pruefe = (was: string, k: { left: number; right: number; width: number }) => {
        if (k.width === 0) return; // not rendered (hidden, display: none)
        if (k.left < links - 0.5 || k.right > rechts + 0.5) {
          raus.push(`${was} ${px(k.left)} to ${px(k.right)} px, room ${px(links)} to ${px(rechts)} px`);
        }
      };
      const gang = (el: Element) => {
        // Visually hidden for screen readers only (.sr-only): clipped to nothing, so nothing of it can stick out.
        if (getComputedStyle(el).getPropertyValue('clip') !== 'auto') return;
        pruefe(name(el), el.getBoundingClientRect());
        if (el.matches('.tabelle-scroll')) return; // its contents may scroll sideways
        for (const kind of el.childNodes) {
          if (kind instanceof Element) gang(kind);
          else if (kind.nodeType === Node.TEXT_NODE && kurz(kind.textContent)) {
            for (const k of zeilen(kind)) pruefe(`text "${kurz(kind.textContent)}" in ${name(el)}`, k);
          }
        }
      };
      for (const kind of box.children) gang(kind);

      const regler = [...box.querySelectorAll('.regler')]
        .filter((r) => r.querySelector('input[type="range"]'))
        .map((r) => {
          const schieber = r.querySelector<HTMLInputElement>('input[type="range"]')!;
          const feld = r.querySelector<HTMLInputElement>('input[data-zahl]');
          const einheit = r.querySelector('.einheit');
          return {
            id: schieber.id,
            schieber: rechteck(schieber.getBoundingClientRect()),
            feld: feld ? rechteck(feld.getBoundingClientRect()) : null,
            einheit: kurz(einheit?.textContent ?? null),
            einheitZeilen: einheit ? zeilen(einheit) : [],
          };
        });
      return { name: box.dataset.rechner ?? '', raus, regler };
    });

    const feld = document.querySelector('[data-rechner] input[data-zahl]');
    return {
      rechner,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: vw,
      wurzel: parseFloat(getComputedStyle(document.documentElement).fontSize),
      feldSchrift: feld ? parseFloat(getComputedStyle(feld).fontSize) : NaN,
    };
  });
}

/** Vertical middle of a lies within the height of b. */
function aufHoeheVon(a: Rechteck, b: Rechteck): boolean {
  const mitte = (a.top + a.bottom) / 2;
  return mitte >= b.top && mitte <= b.bottom;
}

/** Number field and unit of a slider do not stand side by side on one line. */
function einheitGetrennt(r: { feld: Rechteck | null; einheit: string; einheitZeilen: Rechteck[] }): string | null {
  if (!r.einheit) return null; // no unit shown
  if (!r.feld) return 'no number field';
  if (r.einheitZeilen.length !== 1) return `unit "${r.einheit}" on ${r.einheitZeilen.length} lines`;
  const e = r.einheitZeilen[0];
  if (!aufHoeheVon(e, r.feld)) {
    return `unit "${r.einheit}" ${e.top.toFixed(1)} to ${e.bottom.toFixed(1)} px high, field ${r.feld.top.toFixed(1)} to ${r.feld.bottom.toFixed(1)} px`;
  }
  if (e.left < r.feld.right - 0.5) {
    return `unit "${r.einheit}" starts at ${e.left.toFixed(1)} px, left of the field end ${r.feld.right.toFixed(1)} px`;
  }
  return null;
}

/**
 * The checks of the calculators at one moment: the type has the intended size and both calculators with their sliders
 * and number fields are there (control), then nothing outside the box or the viewport, every slider usable, number
 * field and unit side by side on one line, and no sideways scrolling of the page. wann names the state in messages.
 */
function pruefeRechner(l: Awaited<ReturnType<typeof lage>>, wurzel: number, wann = ''): void {
  const bei = wann ? ` ${wann}` : '';
  expect(l.wurzel, `root font size${bei}`).toBe(wurzel);
  expect(l.feldSchrift, `font size of the number fields${bei}`).toBeGreaterThanOrEqual(wurzel);
  expect(l.rechner.map((r) => r.name)).toEqual(['lebensdauer', 'alter']);
  for (const r of l.rechner) {
    expect(r.regler.length, `sliders in ${r.name}`).toBeGreaterThan(0);
    for (const g of r.regler) expect(g.feld, `number field of ${g.id}`).not.toBeNull();
  }

  for (const r of l.rechner) {
    expect.soft(r.raus, `parts of the ${r.name} calculator outside its box or the viewport${bei}`).toEqual([]);
  }
  const regler = l.rechner.flatMap((r) => r.regler);
  expect
    .soft(
      regler.filter((g) => g.schieber.width < MIN_SCHIEBER).map((g) => `${g.id}: ${g.schieber.width} px`),
      `sliders narrower than ${MIN_SCHIEBER} px${bei}`,
    )
    .toEqual([]);
  expect
    .soft(
      regler.flatMap((g) => {
        const fehler = einheitGetrennt(g);
        return fehler ? [`${g.id}: ${fehler}`] : [];
      }),
      `number field and unit not side by side on one line${bei}`,
    )
    .toEqual([]);
  expect.soft(l.scrollWidth - l.clientWidth, `horizontal overflow of the page in px${bei}`).toBe(0);
}

async function laden(page: Page, schrift: Vergroesserung, breite: number, seite: Seite = DEUTSCH): Promise<void> {
  await page.setViewportSize({ width: breite, height: 800 });
  await schrift.einstellen(page);
  await page.goto(seite.pfad);
  await schrift.nachLaden?.(page);
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

/** Labels of the result tiles in the order of the page. */
const BESCHRIFTUNGEN = ['Züge', 'Zündungen', 'Wochen', 'Jahre'];

const DATEN = JSON.parse(readFileSync(new URL('../../src/data/rechner.json', import.meta.url), 'utf8')) as RechnerDaten;

/**
 * States of the result tiles: as loaded, and every slider at one of its ends. With the current data the longest
 * results show "64.490" (the longest word a value can have) three times and "über 100", the shortest ones "unter 1"
 * and "unter 0,1", the longest texts.
 */
const KACHEL_ZUSTAENDE: { name: string; tasten?: Tasten }[] = [
  { name: 'as loaded' },
  { name: 'with the longest results', tasten: LAENGSTE_ERGEBNISSE },
  { name: 'with the shortest results', tasten: KUERZESTE_ERGEBNISSE },
];

/**
 * Values of the four tiles with every slider at its default or at the end given by tasten. Only a control that the
 * state is reached and the tiles show it; the formula is checked by the unit tests (tests/unit/rechner.test.ts).
 */
function kachelWerte(tasten?: Tasten): string[] {
  const regler = DATEN.lebensdauer.regler;
  const e = lebensdauerStandard(DATEN);
  for (const [name, taste] of Object.entries(tasten ?? {}) as [keyof LebensdauerEingabe, 'Home' | 'End'][]) {
    e[name] = taste === 'End' ? regler[name].max : regler[name].min;
  }
  const p = lebensdauerParameter(DATEN);
  const { felder } = lebensdauerAnzeige(e, berechneLebensdauer(e, p), p);
  return [felder.zuege, felder.zuendungen, felder.wochen, felder.jahre];
}

/**
 * The result tiles in the given state: the box of the list, every tile with its inner edge (inside border and
 * padding), the boxes of label and value, and the breaks inside words of labels and values (umbruch.ts).
 */
async function kachelnIn(page: Page, zustand: { name: string; tasten?: Tasten }) {
  if (zustand.tasten) await reglerAnsEnde(page, zustand.tasten);
  const liste = page.locator('[data-rechner="lebensdauer"] dl.kacheln');
  await expect(liste.locator('.kachel dd'), `values ${zustand.name}`).toHaveText(kachelWerte(zustand.tasten));
  const lage = await liste.evaluate((dl) => {
    const kasten = (el: Element | undefined) => {
      const k = el?.getBoundingClientRect();
      return k ? { left: k.left, right: k.right, top: k.top, bottom: k.bottom, width: k.width } : null;
    };
    const kacheln = [...dl.children].map((kachel) => {
      const k = kachel.getBoundingClientRect();
      const s = getComputedStyle(kachel);
      const dt = kachel.querySelectorAll('dt');
      const dd = kachel.querySelectorAll('dd');
      return {
        art: `${kachel.tagName.toLowerCase()}.${kachel.className}`,
        teile: `${dt.length} dt, ${dd.length} dd`,
        // Soft hyphens are break points, not part of the label.
        beschriftung: (dt[0]?.textContent ?? '').replace(/\u00ad/g, '').trim(),
        kasten: kasten(kachel)!,
        innen: {
          left: k.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft),
          right: k.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight),
          top: k.top + parseFloat(s.borderTopWidth) + parseFloat(s.paddingTop),
          bottom: k.bottom - parseFloat(s.borderBottomWidth) - parseFloat(s.paddingBottom),
        },
        dt: kasten(dt[0]),
        dd: kasten(dd[0]),
        schriftDt: dt[0] ? parseFloat(getComputedStyle(dt[0]).fontSize) : NaN,
        schriftDd: dd[0] ? parseFloat(getComputedStyle(dd[0]).fontSize) : NaN,
      };
    });
    return { wurzel: parseFloat(getComputedStyle(document.documentElement).fontSize), liste: kasten(dl)!, kacheln };
  });
  const umbruch = await liste.locator('.kachel').locator('dt, dd').evaluateAll(umbrueche);
  return { ...lage, umbruch, reihen: reihen(lage.kacheln.map((k) => ({ text: k.beschriftung, oben: k.kasten.top }))) };
}

type Kante = { left: number; right: number; top: number; bottom: number };

/** How a box reaches outside a frame, or null. */
function ausserhalb(was: string, k: Kante | null, rahmen: Kante): string | null {
  if (!k) return `${was}: missing`;
  const innen = (a: number, b: number) => a >= b - 0.5;
  if (
    innen(k.left, rahmen.left) &&
    innen(rahmen.right, k.right) &&
    innen(k.top, rahmen.top) &&
    innen(rahmen.bottom, k.bottom)
  ) {
    return null;
  }
  const f = (n: number) => n.toFixed(1);
  return (
    `${was} ${f(k.left)} to ${f(k.right)} px wide and ${f(k.top)} to ${f(k.bottom)} px high, ` +
    `room ${f(rahmen.left)} to ${f(rahmen.right)} and ${f(rahmen.top)} to ${f(rahmen.bottom)} px`
  );
}

for (const schrift of SCHRIFTEN) {
  test.describe(`Result tiles of the lifetime calculator with ${schrift.name}`, () => {
    for (const breite of BREITEN) {
      test(`no value or label broken inside a word, nothing outside its tile, the same rows for every result at ${breite} px width`, async ({
        page,
      }) => {
        await laden(page, schrift, breite);
        const reihenJeZustand: Record<string, string[][]> = {};
        for (const zustand of KACHEL_ZUSTAENDE) {
          const k = await kachelnIn(page, zustand);

          // Control: the type has the intended size, also in the tiles, and the four tiles are there, each with one
          // label and one value. Labels may be a bit smaller than the body text, but grow with it.
          expect(k.wurzel, 'root font size').toBe(schrift.wurzel);
          expect(k.kacheln.map((x) => x.art)).toEqual(BESCHRIFTUNGEN.map(() => 'div.kachel'));
          expect(k.kacheln.map((x) => x.teile)).toEqual(BESCHRIFTUNGEN.map(() => '1 dt, 1 dd'));
          expect(k.kacheln.map((x) => x.beschriftung)).toEqual(BESCHRIFTUNGEN);
          for (const x of k.kacheln) {
            expect(x.schriftDd, `font size of the value of "${x.beschriftung}"`).toBeGreaterThanOrEqual(schrift.wurzel);
            expect(x.schriftDt, `font size of "${x.beschriftung}"`).toBeGreaterThanOrEqual(schrift.wurzel * 0.875);
          }
          expect(k.umbruch.length, 'labels and values measured for breaks').toBe(2 * BESCHRIFTUNGEN.length);

          expect
            .soft(
              k.umbruch.flatMap((u) =>
                u.brueche.map(
                  (b) =>
                    `"${u.text}": "${b.wort}" broken after "${b.vorn}" ${b.bindestrich ? 'with' : 'without'} a hyphen`,
                ),
              ),
              `values and labels broken inside a word ${zustand.name}`,
            )
            .toEqual([]);
          expect
            .soft(
              k.umbruch.flatMap((u) => u.raus.map((r) => `"${u.text}": ${r}`)),
              `characters outside their label or value ${zustand.name}`,
            )
            .toEqual([]);
          expect
            .soft(
              k.kacheln.flatMap((x) =>
                [
                  ausserhalb(`label of "${x.beschriftung}"`, x.dt, x.innen),
                  ausserhalb(`value of "${x.beschriftung}"`, x.dd, x.innen),
                ].filter((f) => f !== null),
              ),
              `label or value outside the inner edge of its tile ${zustand.name}`,
            )
            .toEqual([]);
          expect
            .soft(
              k.kacheln.map((x) => ausserhalb(`tile "${x.beschriftung}"`, x.kasten, k.liste)).filter((f) => f !== null),
              `tiles outside the list ${zustand.name}`,
            )
            .toEqual([]);
          reihenJeZustand[zustand.name] = k.reihen;
        }

        const [zuerst, ...andere] = KACHEL_ZUSTAENDE.map((z) => z.name);
        for (const name of andere) {
          expect
            .soft(reihenJeZustand[name], `rows of tiles ${name}, compared with ${zuerst}`)
            .toEqual(reihenJeZustand[zuerst]);
        }
      });
    }
  });
}

for (const schrift of SCHRIFTEN) {
  test.describe(`Calculators on the comparison page with ${schrift.name}`, () => {
    for (const zustand of ZUSTAENDE) {
      for (const breite of BREITEN) {
        test(`${zustand.name}: nothing outside the viewport or the calculator box at ${breite} px width`, async ({
          page,
        }) => {
          await laden(page, schrift, breite);
          await zustand.herstellen(page, DEUTSCH);
          pruefeRechner(await lage(page), schrift.wurzel);
        });
      }
    }
  });
}

test.describe('Calculators on the comparison page with the default font size from 360 px on', () => {
  for (const breite of BREITEN.filter((b) => b >= 360)) {
    test(`slider, number field and unit stay in one row at ${breite} px width`, async ({ page }) => {
      await laden(page, SCHRIFTEN[0], breite);
      const l = await lage(page);
      expect(l.wurzel, 'root font size').toBe(NORMALE_WURZEL);

      const regler = l.rechner.flatMap((r) => r.regler);
      expect(regler.length, 'sliders').toBeGreaterThan(0);
      const nichtInEinerZeile = regler.flatMap((g) => {
        const fehler: string[] = [];
        if (!g.feld) return [`${g.id}: no number field`];
        if (!aufHoeheVon(g.feld, g.schieber) || g.feld.left < g.schieber.right - 0.5) {
          fehler.push(`${g.id}: number field not beside the slider`);
        }
        const einheit = einheitGetrennt(g);
        if (einheit) fehler.push(`${g.id}: ${einheit}`);
        return fehler;
      });
      expect(nichtInEinerZeile, 'sliders whose number field or unit left the row').toEqual([]);
    });

    test(`result tiles stay an even 2 × 2 grid at ${breite} px width`, async ({ page }) => {
      await laden(page, SCHRIFTEN[0], breite);
      for (const zustand of KACHEL_ZUSTAENDE) {
        const k = await kachelnIn(page, zustand);
        expect(k.wurzel, 'root font size').toBe(NORMALE_WURZEL);
        expect(k.reihen, `rows ${zustand.name}`).toEqual([
          ['Züge', 'Zündungen'],
          ['Wochen', 'Jahre'],
        ]);
        const breiten = k.kacheln.map((x) => x.kasten.width);
        expect(
          Math.max(...breiten) - Math.min(...breiten),
          `widths ${breiten.join(', ')} px ${zustand.name}`,
        ).toBeLessThan(1);
        // Each pair fills the row: the first tile starts at the left edge of the list, the second ends at its right.
        for (const [links, rechts] of [k.kacheln.slice(0, 2), k.kacheln.slice(2)]) {
          expect(Math.abs(links.kasten.left - k.liste.left), `left edge of "${links.beschriftung}"`).toBeLessThan(1);
          expect(Math.abs(rechts.kasten.right - k.liste.right), `right edge of "${rechts.beschriftung}"`).toBeLessThan(
            1,
          );
        }
      }
    });
  }
});

/** Every value a slider can take: from min in steps up to max. */
function reglerWerte(r: Regler): number[] {
  const schritte = Math.floor((r.max - r.min) / r.step + 1e-9);
  return Array.from({ length: schritte + 1 }, (_, i) => Number((r.min + i * r.step).toFixed(6)));
}

/** A value as the number field writes it: decimal comma in German, decimal point in English, no thousands separator. */
function imFeld(wert: number, sprache: Seite['sprache']): string {
  return sprache === 'de' ? String(wert).replace('.', ',') : String(wert);
}

/** A number field, named by its calculator and its data-zahl, with the texts of every value its slider can take. */
type FeldWerte = { rechner: string; name: string; texte: string[] };

function feldWerte(sprache: Seite['sprache']): FeldWerte[] {
  const je = (rechner: string, regler: Record<string, Regler>) =>
    Object.entries(regler).map(([name, r]) => ({
      rechner,
      name,
      texte: reglerWerte(r).map((w) => imFeld(w, sprache)),
    }));
  return [...je('lebensdauer', DATEN.lebensdauer.regler), ...je('alter', DATEN.stablaenge_nach_alter.regler)];
}

type FeldPlatz = {
  rechner: string;
  name: string;
  id: string;
  /** The text in the field now. */
  wert: string;
  /** The widest of the texts of its slider and its width in px, in the field's own font. */
  breitester: string;
  textbreite: number;
  /** Width of the field and of its content box (inside border and padding) in px. */
  breite: number;
  innen: number;
  /** How far the text in the field now reaches past what it shows (scrollWidth minus clientWidth); above 0 is cut off. */
  ueberstand: number;
};

/**
 * Room in every number field. The texts are measured in a hidden span with the font properties of the field (with
 * font-variant, so with its tabular figures), all of them, so the widest is found by width and not by length.
 */
function feldPlatz(page: Page, felder: FeldWerte[]): Promise<FeldPlatz[]> {
  return page.evaluate((felder) => {
    const SCHRIFT = [
      'font-family',
      'font-size',
      'font-style',
      'font-weight',
      'font-stretch',
      'font-variant',
      'font-feature-settings',
      'font-variation-settings',
      'font-kerning',
      'letter-spacing',
    ];
    const probe = document.createElement('span');
    probe.style.cssText = 'position: absolute; left: 0; top: 0; visibility: hidden; white-space: pre';
    document.body.append(probe);
    try {
      return felder.map(({ rechner, name, texte }) => {
        const feld = document.querySelector<HTMLInputElement>(`[data-rechner="${rechner}"] input[data-zahl="${name}"]`);
        if (!feld) throw new Error(`no number field ${name} in the ${rechner} calculator`);
        const s = getComputedStyle(feld);
        for (const p of SCHRIFT) probe.style.setProperty(p, s.getPropertyValue(p));
        let breitester = '';
        let textbreite = 0;
        for (const text of texte) {
          probe.textContent = text;
          const b = probe.getBoundingClientRect().width;
          if (b > textbreite) [breitester, textbreite] = [text, b];
        }
        const px = (p: string) => parseFloat(s.getPropertyValue(p));
        const breite = feld.getBoundingClientRect().width;
        const rand = px('border-left-width') + px('border-right-width') + px('padding-left') + px('padding-right');
        return {
          rechner,
          name,
          id: feld.id,
          wert: feld.value,
          breitester,
          textbreite,
          breite,
          innen: breite - rand,
          ueberstand: feld.scrollWidth - feld.clientWidth,
        };
      });
    } finally {
      probe.remove();
    }
  }, felder);
}

/**
 * The smallest usable number field shows every value its slider can take: its content box is at least as wide as the
 * widest of them in its font (0.5 px for rounding). The field then needs that plus its border and padding.
 */
function feldZuSchmal(f: FeldPlatz): string | null {
  if (f.innen >= f.textbreite - 0.5) return null;
  const f1 = (n: number) => n.toFixed(1);
  return (
    `${f.id}: content box ${f1(f.innen)} px, "${f.breitester}" needs ${f1(f.textbreite)} px, ` +
    `so the field needs at least ${f1(f.breite - f.innen + f.textbreite)} px and is ${f1(f.breite)} px`
  );
}

/** Types into every number field the widest value of its slider and leaves the field, as a user would. */
async function breitesteWerte(page: Page, platz: FeldPlatz[]): Promise<void> {
  for (const f of platz) {
    const rechner = page.locator(`[data-rechner="${f.rechner}"]`);
    const feld = rechner.locator(`input[data-zahl="${f.name}"]`);
    await feld.fill(f.breitester);
    await feld.dispatchEvent('change');
    // Control: it is a value of the slider (no hint, the slider moved there), written as the field writes it.
    await expect(rechner.locator(`input[type="range"][data-regler="${f.name}"]`), f.id).toHaveValue(
      String(Number(f.breitester.replace(',', '.'))),
    );
    await expect(rechner.locator(`[data-hinweis="${f.name}"]`), `hint of ${f.id}`).toBeEmpty();
    await expect(feld).toHaveValue(f.breitester);
    await feld.blur();
  }
}

for (const seite of SEITEN) {
  for (const schrift of VERDOPPELUNGEN) {
    test.describe(`Calculators on /${seite.pfad} with ${schrift.name}`, { tag: NUR_MOBIL_HELL }, () => {
      for (const breite of [320, 360]) {
        test(`nothing outside the viewport or the calculator box, number field and unit on one line, every value readable at ${breite} px width`, async ({
          page,
        }) => {
          await laden(page, schrift, breite, seite);
          const felder = feldWerte(seite.sprache);
          const platz = await feldPlatz(page, felder);

          // Control: every number field and its texts were measured.
          expect(platz.length, 'number fields').toBe(5);
          expect(
            platz.filter((f) => !(f.textbreite > 0)).map((f) => f.id),
            'fields without a measured text',
          ).toEqual([]);

          /** Checked per state: room for the widest value, and nothing cut off of the text in the field now. */
          const zustaende: (Zustand & { feld: 'platz' | 'platz und text' | null })[] = [
            { ...ZUSTAENDE[0], feld: 'platz und text' },
            {
              name: 'with the widest value of its slider in every number field',
              herstellen: (p) => breitesteWerte(p, platz),
              feld: 'platz und text',
            },
            // The fields hold values outside the range, which need not fit.
            { ...ZUSTAENDE[1], feld: 'platz' },
            // A made-up unit: no slider of the data has it, so only the checks that do not depend on the data.
            { ...ZUSTAENDE[2], feld: null },
          ];
          for (const zustand of zustaende) {
            await test.step(zustand.name, async () => {
              await zustand.herstellen(page, seite);
              pruefeRechner(await lage(page), schrift.wurzel, zustand.name);
              if (!zustand.feld) return;
              const jetzt = await feldPlatz(page, felder);
              expect
                .soft(
                  jetzt.map(feldZuSchmal).filter((f) => f !== null),
                  `number fields narrower than the widest value of their slider ${zustand.name}`,
                )
                .toEqual([]);
              if (zustand.feld === 'platz und text') {
                expect
                  .soft(
                    jetzt.filter((f) => f.ueberstand > 0).map((f) => `${f.id}: "${f.wert}" by ${f.ueberstand} px`),
                    `number fields whose text is cut off ${zustand.name}`,
                  )
                  .toEqual([]);
              }
            });
          }
        });
      }
    });
  }
}
