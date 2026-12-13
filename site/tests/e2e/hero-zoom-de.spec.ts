// German start page hero: the sparks on wide screens with larger type (both ways, see schriftgroesse.ts). What is
// checked and why is described in hero-funken.spec.ts; the helpers are in hero-funken.ts. These checks have their own
// file, sorted after hero-wortlaut.spec.ts, because of the shards: Playwright splits the browser tests into the four shards of the CI by their number, not their duration, and in
// the order of the files (docs/ci-cd.md); where these long checks sit decides how long each shard runs. Before moving
// or renaming tests, estimate the shards again (playwright.config.ts says how).
// They set the width and the type size themselves and measure only layout, so they run in one project
// (projekte.ts, guarded by projekt-gleich.spec.ts): in desktop-dunkel, not in mobil-hell like the other checks of the
// German start page, also for the shards.
import { expect, test } from '@playwright/test';
import { DESKTOP_GROSS } from './hero-breiten';
import { ab48, bogenPruefen, fliegen, grossUndBreit, knopfUnten, startseite, ZIELE_DESKTOP } from './hero-funken';
import { NUR_DESKTOP_DUNKEL } from './projekte';
import { VERGROESSERUNGEN } from './schriftgroesse';

for (const v of VERGROESSERUNGEN) {
  // One flight per width and motion preference, measured once, and every check on it as its own soft expectation.
  test.describe(`Hero sparks on wide screens with ${v.name}`, { tag: NUR_DESKTOP_DUNKEL }, () => {
    for (const [breite, bewegung] of DESKTOP_GROSS[v.name].flatMap((b) =>
      (['no-preference', 'reduce'] as const).map((m) => [b, m] as const),
    )) {
      const neu = ab48(breite, v);
      test(`${neu ? `the sparks ${bewegung === 'reduce' ? 'stand' : 'spray from the end of the first part of the heading in a wide arc to the lower right'} in their frame, and ` : ''}no visible spark crosses the text or is cut off${!neu && bewegung === 'no-preference' ? ', and the flying sparks sit beside or behind the text block, as before,' : ''} at ${breite} px width (${bewegung})`, async ({
        page,
      }, info) => {
        await startseite(page, bewegung, breite, v);
        await grossUndBreit(page);
        const flug = await fliegen(page, ZIELE_DESKTOP, info);
        expect(flug.ab48, `${breite} px: layout from 48rem`).toBe(neu);
        // From 48rem the sparks spray from the end of the first part of the heading (hero-funken.ts, bogenPruefen).
        if (neu) return bogenPruefen(flug, `${breite} px (${bewegung}); `);
        const text = `${breite} px (${bewegung}); font ${flug.schrift}; graphic ${JSON.stringify(flug.grafik)}; hero ${JSON.stringify(flug.hero)}`;
        // Acceptance A9 with larger type: as before, the flying sparks sit beside or behind the text block, some of
        // them above the bottom of the buttons. On origin/main they reached 209 to 556 px above it, at every width
        // listed here (both ways of larger type, measured like below). The still picture is not checked here: on
        // origin/main it ended 2 px below the buttons at 641 px with a root font size of 150 % and only 4 to 84 px
        // above them elsewhere.
        if (bewegung === 'no-preference') {
          expect
            .soft(
              flug.hoechste.oben,
              `${breite} px: the flying sparks sit beside or behind the text block; highest visible spark: ${flug.hoechste.wo}; ` +
                `buttons end at ${knopfUnten(flug).toFixed(1)} px; ` +
                `heading ${JSON.stringify(flug.ueberschrift)}; graphic ${JSON.stringify(flug.grafik)}`,
            )
            .toBeLessThan(knopfUnten(flug));
        }
        expect.soft(flug.kreuzungen, `${text}; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
        expect.soft(flug.imText, `${text}; text below ${JSON.stringify(flug.ziele)}`).toEqual([]);
        expect.soft(flug.ausserhalbHero, text).toEqual([]);
        expect(flug.ausserhalb, text).toEqual([]);
      });
    }
  });
}
