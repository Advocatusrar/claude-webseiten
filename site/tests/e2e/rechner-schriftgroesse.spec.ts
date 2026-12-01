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
import { expect, test, type Page } from '@playwright/test';
import { GROSSE_WURZEL, VERGROESSERUNGEN, type Vergroesserung } from './schriftgroesse';

const BREITEN = [320, 360, 390, 640, 1280];

/** Root font size in px without any enlargement. */
const NORMALE_WURZEL = 16;

/**
 * Smallest usable width of a slider in CSS px: two touch targets of 44 px, the size the site gives its controls (the
 * slider is 44 px high, the number field at least 44 px; WCAG 2.5.5). Then a finger on the thumb at the lowest value
 * and one at the highest value do not overlap, so the thumb visibly travels and both ends can be reached by pointer.
 * The thumb does not grow with the font size, so the value is in px, not rem.
 */
const MIN_SCHIEBER = 2 * 44;

const SCHRIFTEN: (Vergroesserung & { wurzel: number })[] = [
  { name: 'the default font size', einstellen: async () => {}, wurzel: NORMALE_WURZEL },
  ...VERGROESSERUNGEN.map((v) => ({ ...v, wurzel: GROSSE_WURZEL })),
];

/** Lifetime calculator: the key that moves each slider to the end giving the longest numbers in the result. */
const LAENGSTE_ERGEBNISSE: Record<string, 'Home' | 'End'> = {
  laenge_mm: 'End',
  durchmesser_mm: 'End',
  zuege_pro_zuendung: 'Home',
  zuendungen_pro_woche: 'Home',
};

const LANGE_EINHEIT = 'g/cm³';

async function laengsteTexte(page: Page): Promise<void> {
  const lebensdauer = page.locator('[data-rechner="lebensdauer"]');
  for (const [name, taste] of Object.entries(LAENGSTE_ERGEBNISSE)) {
    const regler = lebensdauer.locator(`input[type="range"][data-regler="${name}"]`);
    await regler.press(taste);
    await expect(regler, `slider ${name}`).toHaveValue((await regler.getAttribute(taste === 'End' ? 'max' : 'min'))!);
  }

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
  for (const hinweis of await hinweise.all()) await expect(hinweis).toContainText('Außerhalb des Bereichs');

  const alter = page.locator('[data-rechner="alter"]');
  await alter.getByRole('radio', { name: 'Links' }).check();
  await expect(alter.locator('[data-linkshaender-hinweis]')).toBeVisible();
}

async function langeEinheit(page: Page): Promise<void> {
  const einheiten = page.locator('[data-rechner] .regler .einheit');
  await expect(einheiten).toHaveCount(await page.locator('[data-rechner] input[type="range"]').count());
  await einheiten.evaluateAll((alle, text) => alle.forEach((e) => (e.textContent = text)), LANGE_EINHEIT);
  for (const einheit of await einheiten.all()) await expect(einheit).toHaveText(LANGE_EINHEIT);
}

const ZUSTAENDE: { name: string; herstellen: (page: Page) => Promise<void> }[] = [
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

async function laden(page: Page, schrift: Vergroesserung, breite: number): Promise<void> {
  await page.setViewportSize({ width: breite, height: 800 });
  await schrift.einstellen(page);
  await page.goto('vergleichstest/');
  await schrift.nachLaden?.(page);
  await page.evaluate(async () => {
    await document.fonts.ready;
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
          await zustand.herstellen(page);
          const l = await lage(page);

          // Control: the type has the intended size, also in the calculators, and both calculators with their sliders,
          // number fields and units are there.
          expect(l.wurzel, 'root font size').toBe(schrift.wurzel);
          expect(l.feldSchrift, 'font size of the number fields').toBeGreaterThanOrEqual(schrift.wurzel);
          expect(l.rechner.map((r) => r.name)).toEqual(['lebensdauer', 'alter']);
          for (const r of l.rechner) {
            expect(r.regler.length, `sliders in ${r.name}`).toBeGreaterThan(0);
            for (const g of r.regler) expect(g.feld, `number field of ${g.id}`).not.toBeNull();
          }

          for (const r of l.rechner) {
            expect.soft(r.raus, `parts of the ${r.name} calculator outside its box or the viewport`).toEqual([]);
          }
          const regler = l.rechner.flatMap((r) => r.regler);
          expect
            .soft(
              regler.filter((g) => g.schieber.width < MIN_SCHIEBER).map((g) => `${g.id}: ${g.schieber.width} px`),
              `sliders narrower than ${MIN_SCHIEBER} px`,
            )
            .toEqual([]);
          expect
            .soft(
              regler.flatMap((g) => {
                const fehler = einheitGetrennt(g);
                return fehler ? [`${g.id}: ${fehler}`] : [];
              }),
              'number field and unit not side by side on one line',
            )
            .toEqual([]);
          expect(l.scrollWidth - l.clientWidth, 'horizontal overflow of the page in px').toBe(0);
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
  }
});
