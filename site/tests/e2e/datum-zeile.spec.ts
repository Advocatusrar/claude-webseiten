// A date the site shows with the component Datum (<time>) never breaks within itself, in German and English (operator,
// 1 January 2027, .claude/rules/artikel.md); dates as plain text and dates of month and year only are not meant. On one
// page per kind of place (DATUMSZEILEN in schriftgroesse.ts), each in one page load with every collapsible block open,
// at DATUMSZEILEN.breiten with the default font size: every visible <time> stands on one line, with a character
// touching it (the full stop after it) on its line, nothing of it lies outside the viewport, the page does not scroll
// sideways, and in the date line of an article each piece between „·“ (label and value: „Aktualisiert: 1. Januar
// 2027“) keeps to one line. Then at DATUMSZEILEN.doppelt (320 px, root font size 200 %, on the pages projekt-gleich
// compares at that size anyway): the same, except that a date may break where it is, with what touches it, wider than
// its line, and the pieces of the date line may break. Red probes of 1 January 2027: <time> and .zusammen as plain
// inline, a block after the <time> before its full stop, and dates shifted out of the viewport each fail here.
//
// The tests set their own viewport and measure layout only, so they run in one project (SCHMAL_GROSS in projekte.ts),
// and projekt-gleich.spec.ts checks these pages at these widths and type sizes for the same layout in both (messfaelle
// in schriftgroesse.ts).
import { expect, test } from '@playwright/test';
import { datumslage, type Datumslage } from './datumszeilen';
import { SCHMAL_GROSS } from './projekte';
import { DATUMSZEILEN, HOEHE, laden, NORMALE_WURZEL, SCHRIFTEN, type Vergroesserung } from './schriftgroesse';
import { allesAufklappen } from './tabellen';

type Seite = (typeof DATUMSZEILEN.seiten)[number];

/** The date line of an article, its pieces (published, updated, author) separated by „·“. */
const DATUMSZEILE = '.artikel-kopf .meta';
const STUECKE = 3;

/**
 * The places each page stands for: each holds at least one of the measured dates. mitZeichen: a date there is touched
 * by a character (the full stop of „Datenstand 22. November 2026.“).
 */
const ORTE: Record<Seite, { orte: string[]; mitZeichen?: true }> = {
  'blog/feuerstahl-benutzen/': { orte: [DATUMSZEILE, '.quellen', '.site-footer'] },
  'en/blog/how-to-use-a-ferro-rod/': { orte: [DATUMSZEILE, '.quellen', '.site-footer'] },
  '': { orte: ['.artikel-liste', '.nachweis'], mitZeichen: true },
  'en/': { orte: ['.artikel-liste', '.nachweis'], mitZeichen: true },
  'rechner/': { orte: ['[data-rechner]', 'caption', '.stab-stand'] },
  'en/set-finder/': { orte: ['.sf-hinweis'], mitZeichen: true },
  'vergleichstest/forest-fundamentals-beast-8-zoll/': {
    orte: ['.hersteller-quelle', '.site-footer'],
    mitZeichen: true,
  },
  'en/useless-knowledge/': { orte: ['[aria-labelledby$="handel-beispiele"]'] },
};

/** Tolerance for sub-pixel layout, in px. */
const TOLERANZ = 0.5;

function pruefen(l: Datumslage, seite: Seite, schrift: Vergroesserung, breite: number) {
  const wo = `/${seite} at ${breite} px with ${schrift.name}`;
  const gross = schrift.wurzel !== NORMALE_WURZEL;
  const { orte, mitZeichen } = ORTE[seite];
  // Controls: the case as set, every <time> of the page measured, each place and character touching a date found.
  expect([l.viewport, l.wurzel], `${wo}: viewport width and root font size`).toEqual([breite, schrift.wurzel]);
  expect(l.zeiten.length, `${wo}: visible <time> elements of the ${l.alle} of the page`).toBe(l.alle);
  expect(Object.fromEntries(orte.map((ort, i) => [ort, l.orte[i] > 0])), `${wo}: places with a measured date`).toEqual(
    Object.fromEntries(orte.map((ort) => [ort, true])),
  );
  if (mitZeichen)
    expect(
      l.zeiten.some((z) => z.anschluss),
      `${wo}: a date touched by a character`,
    ).toBe(true);
  expect(l.gruppen.length, `${wo}: pieces of the date line`).toBe(orte.includes(DATUMSZEILE) ? STUECKE : 0);

  expect.soft(l.scrollWidth - l.viewport, `${wo}: horizontal overflow of the page in px`).toBe(0);
  expect
    .soft(
      l.zeiten
        .filter((z) => z.zeilen !== 1 && !(gross && z.breite > z.platz + TOLERANZ))
        .map((z) => `„${z.text}${z.anschluss}“ in ${z.wo}: ${z.zeilen} lines, ${z.breite.toFixed(1)} of ${z.platz} px`),
      `${wo}: dates broken within themselves${gross ? ' though they fit on their line' : ''}`,
    )
    .toEqual([]);
  expect
    .soft(
      l.zeiten.flatMap((z) => [...z.abgetrennt, ...z.raus].map((a) => `„${z.text}“ in ${z.wo}: ${a}`)),
      `${wo}: characters touching a date on another line, boxes of a date outside the viewport`,
    )
    .toEqual([]);
  if (!gross)
    expect
      .soft(
        l.gruppen.filter((g) => g.zeilen !== 1).map((g) => `„${g.text}“: ${g.zeilen} lines`),
        `${wo}: pieces of the date line broken`,
      )
      .toEqual([]);
}

for (const seite of DATUMSZEILEN.seiten) {
  const { schrift: gross, breiten: grossBreiten, seiten: grossSeiten } = DATUMSZEILEN.doppelt;
  const mitGross = (grossSeiten as readonly string[]).includes(seite);
  test(
    `/${seite}: every <time> on one line at ${DATUMSZEILEN.breiten.join(' and ')} px${mitGross ? `, with ${gross.name} at ${grossBreiten.join(' and ')} px only where wider than its line` : ''}`,
    SCHMAL_GROSS,
    async ({ page }) => {
      const faelle: [Vergroesserung, readonly number[]][] = [[SCHRIFTEN[0], DATUMSZEILEN.breiten]];
      if (mitGross) faelle.push([gross, grossBreiten]);
      await laden(page, SCHRIFTEN[0], { pfad: seite, breite: DATUMSZEILEN.breiten[0] });
      await allesAufklappen(page);
      for (const [schrift, breiten] of faelle) {
        if (schrift.nachLaden) {
          await schrift.nachLaden(page);
          await page.evaluate(() => document.fonts.ready.then(() => undefined));
        }
        for (const breite of breiten) {
          await page.setViewportSize({ width: breite, height: HOEHE });
          const l = await page.evaluate(datumslage, { orte: ORTE[seite].orte, gruppen: DATUMSZEILE, trenner: '·' });
          pruefen(l, seite, schrift, breite);
        }
      }
    },
  );
}
