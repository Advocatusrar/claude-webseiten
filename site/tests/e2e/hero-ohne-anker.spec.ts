// Start page hero in browsers without CSS anchor positioning (OHNE_ANKER_BROWSER in hero-funken.ts). The jet of sparks
// from the first part of the heading and the buttons side by side ("Wide screens from 48rem" in global.css) are inside
// @supports (top: anchor(...)), so these browsers keep the placements below 48rem at every wide width: 36 sparks placed
// against the bottom of the hero and the buttons one below the other. Up to a hero below 60rem the German sparks rise
// beside the buttons; from 60rem, where the card „Dein Feuerstahl-Set“ stands centred below the buttons (since
// 29 December 2026), they keep to the room below the card. Chromium has anchor positioning, so ohneAnker (hero-funken.ts)
// first deletes from the page what such a browser skips, and checks that it deleted exactly what is expected.
// Checked, moving and still (at OHNE_ANKER in hero-breiten.ts, one page load per width and motion preference, loaded
// with that preference as projekt-gleich.spec.ts does): the page is laid out as without anchor positioning (the frame
// of the sparks has no box, nor has the span around the graphic in it, which is no query container either, so the
// sparks query the hero, funkenContainer in hero-funken.ts; the buttons stand one below the other, 36 sparks are
// rendered), the hero lies on the side of 60rem given for the width, with the reach of the sparks of that side (and on
// the English page its own), the heading keeps its room to the header above it, from 60rem too (2rem or more, all of it
// padding of the hero: the hero loses that padding from 60rem only with anchor positioning, global.css, so that the
// letters of the heading, which then has no padding of its own, are not glued to the header; since 29 December 2026),
// nothing scrolls sideways, every spark is seen, and no visible spark, tail included, crosses a text line of the
// heading, of the subheading or of the intro, a button or the card, and none is cut off by the edge of the graphic or
// of the hero. On the German start page below 60rem the sparks sit beside the text block
// (some above the lower edge of the buttons); from 60rem, and on the English page at every width, below the buttons
// and the card (global.css keeps the room below them).
// The checks set the width themselves and measure only layout, so they run in one project (projekte.ts, guarded by
// projekt-gleich.spec.ts, which compares both projects in this state at these widths).
import { expect, test } from '@playwright/test';
import { OHNE_ANKER } from './hero-breiten';
import {
  AB48,
  englisch,
  englischeKnoepfe,
  fliegen,
  FUNKEN_UNTER48,
  funkenContainer,
  funkenContainerPruefen,
  GRAFIK,
  karteUnten,
  knopfUnten,
  ohneAnker,
  startseite,
  ZIELE_DESKTOP,
} from './hero-funken';
import { EIN_PROJEKT } from './projekte';

const NAME = { de: 'German', en: 'English' } as const;

/**
 * --reichweite (global.css) on the graphic: 1 for a hero from 37.5em to below 60rem wide, 0.5 from 60rem (that of
 * .hero-funken). The sparks take it over, except on the English page with buttons, which sets 0.5 on them on either
 * side.
 */
const REICHWEITE = { unter60rem: 1, ab60rem: 0.5, englisch: 0.5 };

for (const sprache of ['de', 'en'] as const) {
  test.describe(`${NAME[sprache]} start page hero without anchor positioning`, EIN_PROJEKT[sprache], () => {
    for (const { breite, bewegungen, ab60rem } of OHNE_ANKER[sprache]) {
      test(`the sparks keep the placement below 48rem, cross no text, button or card and are not cut off, the heading keeps its room above it, and nothing scrolls sideways, at ${breite} px width (${bewegungen.join(', ')})`, async ({
        page,
      }, info) => {
        for (const bewegung of bewegungen) {
          await test.step(bewegung, async () => {
            if (sprache === 'de') await startseite(page, bewegung, breite);
            else await englisch(page, bewegung, breite);
            if (sprache === 'en') await englischeKnoepfe(page);
            await ohneAnker(page);
            const vorsatz = `${breite} px (${bewegung})`;
            const lage = await page.locator(GRAFIK).evaluate((svg, ab48Abfrage) => {
              const hero = svg.closest('.hero')!;
              const funke = svg.querySelector('.funke.f1')!;
              // The rem of the container query "hero" is that of the root; it queries the content box of the hero.
              const s = getComputedStyle(hero);
              const breite = hero.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
              const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
              const heroRem = breite / rem;
              // The room above the heading: from the top of the hero to the top of the box of the heading.
              const oben = hero.querySelector('h1')!.getBoundingClientRect().top - hero.getBoundingClientRect().top;
              return {
                ab48: matchMedia(ab48Abfrage).matches,
                still: matchMedia('(prefers-reduced-motion: reduce)').matches,
                rahmen: getComputedStyle(svg.closest('.hero-funken-rahmen')!).display,
                knoepfe: getComputedStyle(document.querySelector('.hero-knoepfe')!).flexDirection,
                heroRem: Math.round(heroRem * 100) / 100,
                ab60rem: heroRem >= 60,
                reichweite: parseFloat(getComputedStyle(svg).getPropertyValue('--reichweite')),
                reichweiteFunke: parseFloat(getComputedStyle(funke).getPropertyValue('--reichweite')),
                animationen: svg.getAnimations({ subtree: true }).length,
                seitlich: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                polster: parseFloat(s.paddingTop),
                oben: Math.round(oben * 10) / 10,
                // The heading keeps its room to the header, as below 60rem (hero-wortlaut.spec.ts): 2rem or more, and
                // all of it the padding of the hero.
                raumOben: oben >= 2 * rem && Math.abs(oben - parseFloat(s.paddingTop)) < 0.5,
              };
            }, AB48);
            // Control: a viewport where browsers with anchor positioning show the jet, laid out without it, on the
            // side of 60rem given in OHNE_ANKER (the hero width in rem, and the rule that applies, by its --reichweite).
            // Still, nothing in the graphic runs (vermessen in hero-funken.ts measures the still picture in one step).
            const reichweite = ab60rem ? REICHWEITE.ab60rem : REICHWEITE.unter60rem;
            expect(
              lage,
              `${vorsatz}: layout without anchor positioning, hero ${lage.heroRem}rem wide, room above the heading ${lage.oben} px, hero padding ${lage.polster} px`,
            ).toEqual({
              ab48: true,
              still: bewegung === 'reduce',
              rahmen: 'contents',
              knoepfe: 'column',
              heroRem: expect.any(Number),
              ab60rem,
              reichweite,
              reichweiteFunke: sprache === 'en' ? REICHWEITE.englisch : reichweite,
              animationen: bewegung === 'reduce' ? 0 : expect.any(Number),
              seitlich: 0,
              polster: expect.any(Number),
              oben: expect.any(Number),
              raumOben: true,
            });
            if (bewegung === 'no-preference') expect(lage.animationen, `${vorsatz}: animations`).toBeGreaterThan(0);
            funkenContainerPruefen(await funkenContainer(page), false, vorsatz);

            const flug = await fliegen(page, ZIELE_DESKTOP, info);
            const text = `${vorsatz}; font ${flug.schrift}; graphic ${JSON.stringify(flug.grafik)}; hero ${JSON.stringify(flug.hero)}`;
            expect.soft(flug.funken, `${text}: rendered sparks`).toBe(FUNKEN_UNTER48);
            expect.soft(flug.koepfe, `${text}: visible sparks`).toHaveLength(FUNKEN_UNTER48);
            expect.soft(flug.kreuzungen, `${text}; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
            expect.soft(flug.imText, `${text}; text below ${JSON.stringify(flug.ziele)}`).toEqual([]);
            expect.soft(flug.ausserhalb, `${text}: cut off by the graphic`).toEqual([]);
            expect.soft(flug.ausserhalbHero, `${text}: cut off by the hero`).toEqual([]);
            const hoechste = `highest visible spark ${flug.hoechste.wo}; buttons end at ${knopfUnten(flug).toFixed(1)} px, the card at ${karteUnten(flug).toFixed(1)} px`;
            if (sprache === 'de' && !ab60rem) {
              expect
                .soft(flug.hoechste.oben, `${text}: beside the text block; ${hoechste}`)
                .toBeLessThan(knopfUnten(flug));
            } else {
              expect
                .soft(flug.hoechste.oben, `${text}: below the buttons and the card; ${hoechste}`)
                .toBeGreaterThanOrEqual(Math.max(knopfUnten(flug), karteUnten(flug)));
            }
          });
        }
      });
    }
  });
}
