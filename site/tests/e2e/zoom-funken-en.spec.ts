// English start page hero: the sparks on wide screens with larger type (both ways, see schriftgroesse.ts). What is
// checked and why is described in hero-funken.spec.ts; the helpers are in hero-funken.ts. These checks have their own
// file, sorted after nav-schriftgroesse.spec.ts, because of the shards: Playwright splits the browser tests into the four shards of the CI by their number, not their duration, and in
// the order of the files (docs/ci-cd.md); where these long checks sit decides how long each shard runs. Before moving
// or renaming tests, estimate the shards again (playwright.config.ts says how).
// They set the width and the type size themselves and measure only layout, so they run in one project
// (projekte.ts, guarded by projekt-gleich.spec.ts), desktop-dunkel like the other checks of the English start page.
import { expect, test } from '@playwright/test';
import { DESKTOP_GROSS } from './hero-breiten';
import { ab48, breitMitKnopf, englisch, englischeKnoepfe, fliegen, grossUndBreit, ZIELE_DESKTOP } from './hero-funken';
import { NUR_DESKTOP_DUNKEL } from './projekte';
import { VERGROESSERUNGEN } from './schriftgroesse';

for (const v of VERGROESSERUNGEN) {
  test.describe(`English start page: hero sparks on wide screens with ${v.name}`, { tag: NUR_DESKTOP_DUNKEL }, () => {
    for (const [breite, bewegung] of DESKTOP_GROSS[v.name].flatMap((b) =>
      (['no-preference', 'reduce'] as const).map((m) => [b, m] as const),
    )) {
      test(`${ab48(breite, v) ? `the sparks ${bewegung === 'reduce' ? 'stand' : 'spray from the end of the first part of the heading in a wide arc to the lower right'} in their frame, and ` : ''}no visible spark crosses text or a button or is cut off at ${breite} px width (${bewegung})`, async ({
        page,
      }, info) => {
        await englisch(page, bewegung, breite, v);
        await englischeKnoepfe(page);
        await grossUndBreit(page);
        const flug = await fliegen(page, ZIELE_DESKTOP, info);
        expect(flug.ab48, `${breite} px: layout from 48rem`).toBe(ab48(breite, v));
        breitMitKnopf(flug, `${breite} px (${bewegung}); `);
      });
    }
  });
}
