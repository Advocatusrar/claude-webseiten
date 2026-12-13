// Start page hero: the sparks on wide screens with smaller type, a browser font size of 12, 14 or 15 px
// (VERKLEINERUNGEN in schriftgroesse.ts). 48rem, where the jet from the end of the first part of the heading takes
// over, is then 576, 672 and 720 px, and the heading is 46 to 58 px, smaller than anywhere from 48rem at the default
// type size. Reported bug: the tails of the sparks just after the start reached out of the left edge of their frame
// (the tests allow half a pixel). Without --vorlauf, with the graphic as wide as it is drawn (max-width: none), they
// reach up to 4.6 px out on the German and 4.7 px on the English start page with 12 px at 576 px in DejaVu Sans (3.4 px
// were measured on the German one while the graphic was still squeezed to the width of the frame). global.css
// (--vorlauf on .hero-titel) moves the frame further left where the heading is small and the start of the sparks into it
// by as much, so the sparks stay where they were. Checked moving, on the German start page at every width of
// KLEIN_BREITEN (hero-breiten.ts) and on the English one in one case:
// - the whole flight with bogenPruefen (hero-funken.ts), which holds every spark, tail included, inside its frame, in
//   DejaVu Sans (BREITE_SCHRIFT, the widest fallback font, forced on all text of the hero as in
//   ersatzschriften-funken.spec.ts; only where it is installed, else noted in the report of the test);
// - the sparks at the same points as with --vorlauf set to 0, the frame and the start without that move, and the frame
//   further left: always, also without DejaVu Sans (in the font the page falls back to), so --vorlauf is never left
//   unchecked.
// One page load per start page and font size, its widths one after the other. The file keeps its name (global.css
// refers to it), though it holds the English case too.
// They set the width and the type size themselves and measure only layout, so they run in one project (projekte.ts,
// guarded by projekt-gleich.spec.ts).
import { expect, test, type Page } from '@playwright/test';
import { KLEIN_BREITEN } from './hero-breiten';
import {
  AB48,
  ab48,
  aufHeroText,
  bogenPruefen,
  EN,
  englischeKnoepfe,
  fliegen,
  FUNKEN_AB48,
  GRAFIK,
  schriftenDesTexts,
  startseite,
  ZIELE_DESKTOP,
  type Kasten,
} from './hero-funken';
import { STARTSEITEN } from './hilfen';
import { EIN_PROJEKT } from './projekte';
import { BREITE_SCHRIFT, VERKLEINERUNGEN } from './schriftgroesse';

/** The heading at the default type size where it is smallest from 48rem (768 px), in px: these checks stay below it. */
const UEBERSCHRIFT_AB48_NORMAL = 61.44;

/** Shares of the period of each spark at which the sparks are compared with and without --vorlauf. */
const ZEITPUNKTE = [0, 0.02, 0.05, 0.1, 0.2, 0.4, 0.6, 0.8];

/** Waits until a change of viewport or style is laid out and painted, in the fonts it needs. */
async function ausgelegt(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.body.getBoundingClientRect();
    await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
  });
}

/**
 * The frame of the sparks, and per rendered spark its place on the screen (getScreenCTM) at each of ZEITPUNKTE of its
 * period, all animations of the graphic paused there.
 */
function funkenOrte(page: Page) {
  return page.locator(GRAFIK).evaluate((svg, zeitpunkte) => {
    const r = (svg.closest('.hero-funken-rahmen') ?? svg).getBoundingClientRect();
    const rahmen = { links: r.left, oben: r.top, rechts: r.right, unten: r.bottom };
    for (const a of svg.getAnimations({ subtree: true })) a.pause();
    const orte: Record<string, number[][]> = {};
    for (const el of svg.querySelectorAll<SVGGraphicsElement>('.funke')) {
      if (!el.checkVisibility()) continue;
      const animationen: Animation[] = [];
      for (let e: Element | null = el; e && e !== svg; e = e.parentElement) animationen.push(...e.getAnimations());
      // As vermessen in hero-funken.ts: a positive delay counts as part of the period, a negative one (most sparks) not.
      let dauer = 0;
      let verzug = 0;
      for (const a of animationen) {
        dauer = Math.max(dauer, Number(a.effect?.getComputedTiming().duration ?? 0));
        verzug = Math.max(verzug, a.effect?.getTiming().delay ?? 0);
      }
      const periode = verzug + dauer;
      orte[el.getAttribute('class') ?? ''] = zeitpunkte.map((anteil) => {
        for (const a of animationen) a.currentTime = anteil * periode;
        const m = el.getScreenCTM();
        if (!m) throw new Error('a spark without screen CTM');
        return [m.a, m.b, m.c, m.d, m.e, m.f];
      });
    }
    return { rahmen: rahmen as Kasten, orte };
  }, ZEITPUNKTE);
}

/** Both start pages with the font sizes and widths of KLEIN_BREITEN. */
const FAELLE = (['de', 'en'] as const).flatMap((sprache) =>
  VERKLEINERUNGEN.filter((v) => KLEIN_BREITEN[sprache][v.name]).map((v) => ({
    sprache,
    v,
    breiten: KLEIN_BREITEN[sprache][v.name],
  })),
);

for (const { sprache, v, breiten } of FAELLE) {
  const name = sprache === 'de' ? 'German' : 'English';
  test(
    `${name} start page: with ${v.name} the sparks stay inside their frame and where they were at ${breiten.join(' and ')} px width (no-preference)`,
    EIN_PROJEKT[sprache],
    async ({ page }, info) => {
      await startseite(page, 'no-preference', breiten[0], v, undefined, sprache === 'en' ? EN : STARTSEITEN.de);
      if (sprache === 'en') await englischeKnoepfe(page);
      // Forced in any case: where the font is missing, the hero text falls back to another one, which is enough for the
      // comparison with --vorlauf set to 0, but not for the flight, which the other fonts were not checked for.
      await page.addStyleTag({ content: aufHeroText(BREITE_SCHRIFT) });
      await ausgelegt(page);
      const benutzt = await schriftenDesTexts(page);
      const mitSchrift = benutzt.every((f) => f.startsWith(`${BREITE_SCHRIFT} `));
      if (!mitSchrift) {
        info.annotations.push({
          type: 'flight not checked',
          description: `${BREITE_SCHRIFT} is not installed (${benutzt.join(', ')}); only the comparison with --vorlauf set to 0 ran`,
        });
      }

      for (const breite of breiten) {
        await test.step(`${breite} px width`, async () => {
          if (breite !== breiten[0]) {
            await page.setViewportSize({ width: breite, height: page.viewportSize()?.height ?? 800 });
            await expect.poll(() => page.evaluate(() => innerWidth), `${breite} px: viewport width`).toBe(breite);
            await ausgelegt(page);
          }
          // Control: the browser font size is set, this width has the layout from 48rem with it, and the heading is
          // smaller than at the default type size from 48rem (else the case is not the one checked here).
          const lage = await page.evaluate(
            (abfrage) => ({
              wurzel: parseFloat(getComputedStyle(document.documentElement).fontSize),
              ab48: matchMedia(abfrage).matches,
              em: parseFloat(getComputedStyle(document.querySelector('.hero h1')!).fontSize),
            }),
            AB48,
          );
          expect(lage.wurzel, `${breite} px: root font size`).toBe(v.wurzel);
          expect(lage.ab48, `${breite} px: layout from 48rem`).toBe(ab48(breite, v));
          expect(lage.em, `${breite} px: font size of the heading`).toBeLessThan(UEBERSCHRIFT_AB48_NORMAL);
          if (mitSchrift) bogenPruefen(await fliegen(page, ZIELE_DESKTOP, info), `${breite} px; `);

          // The sparks are where they would be without --vorlauf (the frame and the start not moved), only the frame
          // starts further left.
          const mit = await funkenOrte(page);
          const ohne = await page.addStyleTag({ content: '.hero .hero-titel { --vorlauf: 0px }' });
          await ausgelegt(page);
          const ohneVorlauf = await funkenOrte(page);
          await ohne.evaluate((el) => (el as HTMLStyleElement).remove());
          await ausgelegt(page);
          expect(
            ohneVorlauf.rahmen.links - mit.rahmen.links,
            `${breite} px: the frame starts further left than without --vorlauf (with ${JSON.stringify(mit.rahmen)}, ` +
              `without ${JSON.stringify(ohneVorlauf.rahmen)})`,
          ).toBeGreaterThan(0.5);
          expect(Object.keys(mit.orte).length, `${breite} px: sparks compared`).toBe(FUNKEN_AB48);
          // Control: the points of the period are different places of the flight.
          const fliegend = Object.values(mit.orte).filter((liste) =>
            liste.some((m) => Math.hypot(m[4] - liste[0][4], m[5] - liste[0][5]) > 1),
          ).length;
          expect(fliegend, `${breite} px: sparks at more than one place over the points compared`).toBe(FUNKEN_AB48);
          expect(Object.keys(ohneVorlauf.orte).sort(), `${breite} px: the same sparks`).toEqual(
            Object.keys(mit.orte).sort(),
          );
          const verschoben: string[] = [];
          let weiteste = 0;
          for (const [name, liste] of Object.entries(mit.orte)) {
            liste.forEach((m, i) => {
              const n = ohneVorlauf.orte[name][i];
              // Translation in px, the other entries (scale, rotation) without unit.
              const weg = Math.max(Math.abs(m[4] - n[4]), Math.abs(m[5] - n[5]));
              const form = Math.max(...[0, 1, 2, 3].map((k) => Math.abs(m[k] - n[k])));
              weiteste = Math.max(weiteste, weg);
              if (weg > 0.05 || form > 1e-3) {
                verschoben.push(
                  `${name} at ${ZEITPUNKTE[i]} of its period: ${m.map((x) => x.toFixed(3)).join(' ')} against ` +
                    n.map((x) => x.toFixed(3)).join(' '),
                );
              }
            });
          }
          expect
            .soft(
              verschoben.slice(0, 10),
              `${breite} px: sparks moved by --vorlauf (${verschoben.length} of them, up to ${weiteste.toFixed(2)} px)`,
            )
            .toEqual([]);
        });
      }
    },
  );
}
