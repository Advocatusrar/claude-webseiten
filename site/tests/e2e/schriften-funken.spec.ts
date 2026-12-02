// The hero sparks with each fallback font forced (see hero-funken.spec.ts for what is checked and why): on wide screens
// on all text of the hero, on the German and on the English start page, and on mobile widths on the heading of the
// English one. These are the longest browser tests (a whole flight of every spark at up to eight widths per test).
// They have their own file because of the shards in the CI: Playwright cuts the list of tests into shards by count, in
// the order of the files (within each project), so long tests that all sit at the front of a project make the first
// shard of it the longest. This file comes after the many short tests of hero-wortlaut.spec.ts and
// nav-schriftgroesse.spec.ts, so the long tests of the start page fall into both halves of each project. The German
// mobile check stays in hero-funken.spec.ts: the German wide checks here take longer than the English ones (the German
// hero has buttons), and without it the first half of the German project (mobil-hell, projekte.ts) would be shorter
// than the second. hero-zoom-und-pixel.spec.ts does the same for the checks with larger type on wide screens and the
// pixel check. Keep that in mind before renaming or moving tests: a shard that gets much longer than the others
// makes the whole run longer.
import { expect, test } from '@playwright/test';
import { DESKTOP_SCHRIFT, MOBIL_KURZ } from './hero-breiten';
import {
  breitOhneKnoepfe,
  englisch,
  fliegen,
  HERO_TEXTE_OHNE_KNOEPFE,
  ohneKnoepfe,
  RUECKFALL,
  schriftDerUeberschrift,
  schriftenDesTexts,
  startseite,
  ZIELE_DESKTOP,
  ZIELE_OHNE_KNOEPFE,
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
            await page.addStyleTag({
              content: `.hero-inhalt, .hero-inhalt * { font-family: '${schrift}' !important }`,
            });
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
            await ohneKnoepfe(page);
            const benutzt = await schriftDerUeberschrift(page);
            test.skip(
              !benutzt.split(', ').every((f) => f.startsWith(`${schrift} `)),
              `${schrift} is not installed (${benutzt})`,
            );
            const flug = await fliegen(page, ZIELE_OHNE_KNOEPFE, info);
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
        test(`in ${schrift} the visible sparks stay below the intro, cross no text and are not cut off (${bewegung})`, async ({
          page,
        }, info) => {
          test.setTimeout(180_000);
          for (const breite of DESKTOP_SCHRIFT) {
            await test.step(`${breite} px width`, async () => {
              await englisch(page, bewegung, breite);
              await ohneKnoepfe(page);
              await page.addStyleTag({
                content: `.hero-inhalt, .hero-inhalt * { font-family: '${schrift}' !important }`,
              });
              await page.evaluate(async () => {
                await document.fonts.ready;
                document.body.getBoundingClientRect();
                await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
              });
              const benutzt = await schriftenDesTexts(page, HERO_TEXTE_OHNE_KNOEPFE);
              test.skip(
                !benutzt.every((f) => f.startsWith(`${schrift} `)),
                `${schrift} is not installed (${benutzt.join(', ')})`,
              );
              breitOhneKnoepfe(await fliegen(page, ZIELE_OHNE_KNOEPFE, info), `${breite} px; `);
            });
          }
        });
      }
    }
  },
);
