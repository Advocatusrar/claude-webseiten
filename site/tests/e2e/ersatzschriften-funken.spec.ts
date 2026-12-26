// The hero sparks with each fallback font forced (see hero-funken.spec.ts for what is checked and why): on wide screens
// on all text of the hero, on the German and on the English start page, and on mobile widths on the heading of the
// English one. These are the longest browser tests (a whole flight of every spark at up to seven widths per test).
// Measured locally on 7 December 2026 with 2 workers: 33 to 36 s each moving, 3 to 4 s still (the still picture is
// measured in one step, see vermessen in hero-funken.ts); estimated for the CI from the runs of that day (47791510845,
// 47791711336) scaled by those measurements: about 47 s moving, up to about 64 s on a slow runner, 5 to 6 s still.
// The German check on mobile widths is in hero-funken.spec.ts.
// They have their own file because of the shards in the CI: Playwright cuts the list of tests into shards by count,
// in the order of the files within each project (details in playwright.config.ts). The name sorts this file right
// after the few comparison-* tests, at the front of each project (in desktop-dunkel behind the crawl tests): in
// mobil-hell its tests fall into the first shard, in desktop-dunkel into the fourth (8 shards, 26 December 2026).
// Under its former name, schriften-funken.spec.ts, the English checks sat in the last of the then four shards next to
// zoom-funken-en.spec.ts, projekt-gleich.spec.ts and pixel-funken.spec.ts, which made that shard the longest by far
// (6.5 min against 2.4 to 3.5 min, CI run of 2 December 2026). hero-zoom-de.spec.ts, pixel-funken.spec.ts and
// zoom-funken-en.spec.ts are placed the same way for the checks with larger type on wide screens and the pixel check.
// Before renaming or moving tests, estimate the shards again (playwright.config.ts says how).
import { expect, test } from '@playwright/test';
import { DESKTOP_SCHRIFT, MOBIL_KURZ } from './hero-breiten';
import {
  ab48,
  aufHeroText,
  bogenPruefen,
  breitMitKnopf,
  englisch,
  fliegen,
  englischeKnoepfe,
  RUECKFALL,
  schriftDerUeberschrift,
  schriftenDesTexts,
  startseite,
  ZIELE_DESKTOP,
  ZIELE_MOBIL,
} from './hero-funken';
import { EIN_PROJEKT } from './projekte';

/** These checks set the width themselves and run in one project (projekte.ts). */
const DE_PROJEKT = EIN_PROJEKT.de;
const EN_PROJEKT = EIN_PROJEKT.en;

test.describe('Hero sparks on wide screens with each fallback font forced on the hero text', DE_PROJEKT, () => {
  for (const schrift of RUECKFALL) {
    for (const bewegung of ['no-preference', 'reduce'] as const) {
      test(`in ${schrift} no visible spark crosses the text or is cut off (${bewegung})`, async ({ page }, info) => {
        test.setTimeout(180_000);
        for (const breite of DESKTOP_SCHRIFT) {
          await test.step(`${breite} px width`, async () => {
            await startseite(page, bewegung, breite);
            await page.addStyleTag({ content: aufHeroText(schrift) });
            await page.evaluate(async () => {
              await document.fonts.ready;
              document.body.getBoundingClientRect();
              await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
            });
            const benutzt = await schriftenDesTexts(page);
            test.skip(
              !benutzt.every((f) => f.startsWith(`${schrift} `)),
              `${schrift} is not installed (${benutzt.join(', ')})`,
            );
            const flug = await fliegen(page, ZIELE_DESKTOP, info);
            expect(flug.ab48, `${breite} px: layout from 48rem`).toBe(ab48(breite));
            // From 48rem the sparks spray from the end of the first part of the heading (hero-funken.ts, bogenPruefen).
            if (flug.ab48) return bogenPruefen(flug, `${breite} px; `);
            const text = `${breite} px; graphic ${JSON.stringify(flug.grafik)}`;
            expect.soft(flug.kreuzungen, `${text}; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
            expect.soft(flug.imText, `${text}; text below ${JSON.stringify(flug.ziele)}`).toEqual([]);
            expect.soft(flug.ausserhalbHero, `${text}; hero ${JSON.stringify(flug.hero)}`).toEqual([]);
            expect.soft(flug.ausserhalb, text).toEqual([]);
          });
        }
      });
    }
  }
});

// ---------- English start page ----------

test.describe(
  'English start page: hero sparks on mobile widths with each fallback font forced on the heading',
  EN_PROJEKT,
  () => {
    for (const schrift of RUECKFALL) {
      test(`in ${schrift} no visible spark crosses the text or leaves the graphic`, async ({ page }, info) => {
        test.setTimeout(120_000);
        for (const breite of MOBIL_KURZ) {
          await test.step(`${breite} px width`, async () => {
            await englisch(page, 'no-preference', breite, undefined, schrift);
            await englischeKnoepfe(page);
            const benutzt = await schriftDerUeberschrift(page);
            test.skip(
              !benutzt.split(', ').every((f) => f.startsWith(`${schrift} `)),
              `${schrift} is not installed (${benutzt})`,
            );
            const flug = await fliegen(page, ZIELE_MOBIL, info);
            expect.soft(flug.kreuzungen, `${breite} px; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
            expect.soft(flug.imText, `${breite} px; text below ${JSON.stringify(flug.ziele)}`).toEqual([]);
            expect.soft(flug.ausserhalb, `${breite} px; graphic ${JSON.stringify(flug.grafik)}`).toEqual([]);
          });
        }
      });
    }
  },
);

test.describe(
  'English start page: hero sparks on wide screens with each fallback font forced on the hero text',
  EN_PROJEKT,
  () => {
    for (const schrift of RUECKFALL) {
      for (const bewegung of ['no-preference', 'reduce'] as const) {
        test(`in ${schrift} no visible spark crosses text or a button or is cut off (${bewegung})`, async ({
          page,
        }, info) => {
          test.setTimeout(180_000);
          for (const breite of DESKTOP_SCHRIFT) {
            await test.step(`${breite} px width`, async () => {
              await englisch(page, bewegung, breite);
              await englischeKnoepfe(page);
              await page.addStyleTag({ content: aufHeroText(schrift) });
              await page.evaluate(async () => {
                await document.fonts.ready;
                document.body.getBoundingClientRect();
                await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
              });
              const benutzt = await schriftenDesTexts(page);
              test.skip(
                !benutzt.every((f) => f.startsWith(`${schrift} `)),
                `${schrift} is not installed (${benutzt.join(', ')})`,
              );
              const flug = await fliegen(page, ZIELE_DESKTOP, info);
              expect(flug.ab48, `${breite} px: layout from 48rem`).toBe(ab48(breite));
              breitMitKnopf(flug, `${breite} px; `);
            });
          }
        });
      }
    }
  },
);
