// The states of the calculators on the calculators pages that the browser tests for larger type check
// (rechner-schriftgroesse.spec.ts) and in which projekt-gleich.spec.ts compares both projects: the collapsible blocks
// open (allesAufklappen in tabellen.ts), the sliders at their ends, the longest texts, a long unit on every slider and
// the widest value in every number field. Here so that both produce them the same way.
import { readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import type { LebensdauerEingabe, RechnerDaten, Regler } from '../../src/lib/rechner';
import { ALTERSTABELLE, RECHNER } from './schriftgroesse';

export type Tasten = Record<keyof LebensdauerEingabe, 'Home' | 'End'>;

/** Lifetime calculator: the key that moves each slider to the end giving the longest numbers in the result. */
export const LAENGSTE_ERGEBNISSE: Tasten = {
  laenge_mm: 'End',
  durchmesser_mm: 'End',
  zuege_pro_zuendung: 'Home',
  zuendungen_pro_woche: 'Home',
};

/** The other end of every slider: the shortest results. */
export const KUERZESTE_ERGEBNISSE = Object.fromEntries(
  Object.entries(LAENGSTE_ERGEBNISSE).map(([name, taste]) => [name, taste === 'End' ? 'Home' : 'End']),
) as Tasten;

export const LANGE_EINHEIT = 'g/cm³';

/**
 * The two calculators pages, with the texts the states look for: the hint after invalid input, the option for
 * left-handers, the name of its group and the unit of the age. They have no age table since 18 December 2026 (the age
 * calculator there covers only ages from 18): ALTERSTABELLE_SEITEN.
 */
export const RECHNERSEITEN = [
  {
    pfad: RECHNER.seiten.de,
    sprache: 'de',
    ausserhalb: 'Außerhalb des Bereichs',
    links: 'Links',
    haendigkeit: 'Händigkeit (optional)',
    jahre: 'Jahre',
  },
  {
    pfad: RECHNER.seiten.en,
    sprache: 'en',
    ausserhalb: 'Outside the range',
    links: 'Left',
    haendigkeit: 'Handedness (optional)',
    jahre: 'years',
  },
] as const;
export type Seite = (typeof RECHNERSEITEN)[number];
export const DEUTSCH = RECHNERSEITEN[0];

/** The pages with the age table (ALTERSTABELLE in schriftgroesse.ts) and the text of the mark of its current row. */
export const ALTERSTABELLE_SEITEN = [
  { pfad: ALTERSTABELLE.seiten.de, sprache: 'de', auswahl: 'Deine Auswahl' },
  { pfad: ALTERSTABELLE.seiten.en, sprache: 'en', auswahl: 'Your selection' },
] as const;

/** Moves the sliders of the lifetime calculator to their ends by keyboard. */
export async function reglerAnsEnde(page: Page, tasten: Tasten): Promise<void> {
  const lebensdauer = page.locator('[data-rechner="lebensdauer"]');
  for (const [name, taste] of Object.entries(tasten)) {
    const regler = lebensdauer.locator(`input[type="range"][data-regler="${name}"]`);
    await regler.press(taste);
    await expect(regler, `slider ${name}`).toHaveValue((await regler.getAttribute(taste === 'End' ? 'max' : 'min'))!);
  }
}

export async function laengsteTexte(page: Page, seite: Seite = DEUTSCH): Promise<void> {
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
  await expect(felder).toHaveCount(5);
  for (const feld of await felder.all()) await expect(feld).toHaveAttribute('aria-invalid', 'true');
  const hinweise = page.locator('[data-rechner] [data-hinweis]');
  await expect(hinweise).toHaveCount(await felder.count());
  for (const hinweis of await hinweise.all()) await expect(hinweis).toContainText(seite.ausserhalb);

  const alter = page.locator('[data-rechner="alter"]');
  await expect(alter.getByRole('group', { name: seite.haendigkeit })).toBeVisible();
  await alter.getByRole('radio', { name: seite.links }).check();
  await expect(alter.locator('[data-linkshaender-hinweis]')).toBeVisible();
  // Control: the age calculator of the calculators pages has no table and so no mark of a current row.
  await expect(alter.locator('table, [data-markierung]'), 'age table on the calculators page').toHaveCount(0);
}

/**
 * A unit element with the nodes it held before langeEinheit. The page enforces Trusted Types (require-trusted-types-for
 * in the policy of docker/nginx.conf), so a string assigned to innerHTML throws: the units are put back as nodes.
 */
type MitEinheitVorher = Element & { einheitVorher?: Node[] };

/** Puts LANGE_EINHEIT on every slider; returns the units as they were (their HTML), for einheitenZurueck. */
export async function langeEinheit(page: Page): Promise<string[]> {
  const einheiten = page.locator('[data-rechner] .regler .einheit');
  await expect(einheiten).toHaveCount(await page.locator('[data-rechner] input[type="range"]').count());
  const vorher = await einheiten.evaluateAll((alle, text) => {
    const html = alle.map((e) => e.innerHTML);
    for (const e of alle as MitEinheitVorher[]) {
      e.einheitVorher = [...e.childNodes];
      e.textContent = text;
    }
    return html;
  }, LANGE_EINHEIT);
  for (const einheit of await einheiten.all()) await expect(einheit).toHaveText(LANGE_EINHEIT);
  return vorher;
}

/** The units as they were before langeEinheit: its nodes back in place, checked against the HTML it returned. */
export async function einheitenZurueck(page: Page, vorher: string[]): Promise<void> {
  const einheiten = page.locator('[data-rechner] .regler .einheit');
  await einheiten.evaluateAll((alle) => {
    for (const e of alle as MitEinheitVorher[]) {
      if (!e.einheitVorher) throw new Error(`unit ${e.id} was not replaced by langeEinheit on this page`);
      e.replaceChildren(...e.einheitVorher);
      delete e.einheitVorher;
    }
  });
  expect(await einheiten.evaluateAll((alle) => alle.map((e) => e.innerHTML)), 'units as loaded').toEqual(vorher);
}

/**
 * Names of the states of the calculators, for steps and messages. The first is the page as loaded with its collapsible
 * blocks opened (allesAufklappen in tabellen.ts), which hold the stacked tables; every later state keeps them open.
 */
export const WIE_GELADEN = 'as loaded, with every collapsible block open';
export const LAENGSTE_TEXTE = 'with the longest results, hints after invalid input and the note for left-handers';
export const LANGE_EINHEIT_UEBERALL = `with the unit "${LANGE_EINHEIT}" on every slider`;

export const DATEN = JSON.parse(
  readFileSync(new URL('../../src/data/rechner.json', import.meta.url), 'utf8'),
) as RechnerDaten;

/** Every value a slider can take: from min in steps up to max. */
export function reglerWerte(r: Regler): number[] {
  const schritte = Math.floor((r.max - r.min) / r.step + 1e-9);
  return Array.from({ length: schritte + 1 }, (_, i) => Number((r.min + i * r.step).toFixed(6)));
}

/** A value as the number field writes it: decimal comma in German, decimal point in English, no thousands separator. */
export function imFeld(wert: number, sprache: Seite['sprache']): string {
  return sprache === 'de' ? String(wert).replace('.', ',') : String(wert);
}

/** A number field, named by its calculator and its data-zahl, with the texts of every value its slider can take. */
export type FeldWerte = { rechner: string; name: string; texte: string[] };

/**
 * The number fields of the calculators pages: every slider of the lifetime calculator, and the age (data-zahl "alter"),
 * whose slider there covers the range `erwachsene` of the data (from 18; `kinder` is on "Nach dem Feuerkurs").
 */
export function feldWerte(sprache: Seite['sprache']): FeldWerte[] {
  const je = (rechner: string, regler: Record<string, Regler>) =>
    Object.entries(regler).map(([name, r]) => ({
      rechner,
      name,
      texte: reglerWerte(r).map((w) => imFeld(w, sprache)),
    }));
  return [
    ...je('lebensdauer', DATEN.lebensdauer.regler),
    ...je('alter', { alter: DATEN.stablaenge_nach_alter.regler.erwachsene }),
  ];
}

export type FeldPlatz = {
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
export function feldPlatz(page: Page, felder: FeldWerte[]): Promise<FeldPlatz[]> {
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

/** Types into every number field the widest value of its slider and leaves the field, as a user would. */
export async function breitesteWerte(page: Page, platz: FeldPlatz[]): Promise<void> {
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
