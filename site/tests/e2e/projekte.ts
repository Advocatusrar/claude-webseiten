// The two projects of playwright.config.ts are both Desktop Chrome (scale 1, no touch, the same user agent) and differ
// only in the viewport (mobil-hell 360 × 800, desktop-dunkel 1280 × 900) and the colour scheme (light, dark). A test
// that sets the width itself and measures only layout (boxes, glyphs, computed styles other than colours, the flight
// of the sparks) measures exactly the same in both, as long as neither the colour scheme nor the height of the viewport
// changes the layout; a test that sets the height too sees only the colour scheme. projekt-gleich.spec.ts checks that
// for every page, width, type size and motion preference such tests use (the cases of the specs for larger type on
// narrow screens are in schriftgroesse.ts). Those tests carry one of these tags and run only in the project named
// (grepInvert in playwright.config.ts).

/** Runs only in the project mobil-hell. */
export const NUR_MOBIL_HELL = '@nur-mobil-hell';
/** Runs only in the project desktop-dunkel. */
export const NUR_DESKTOP_DUNKEL = '@nur-desktop-dunkel';

/**
 * Where such tests of each start page run: those of the German one in mobil-hell, those of the English one in
 * desktop-dunkel, so that each project gets about half of them. As details of test() or test.describe(). One exception,
 * for an even split into the shards of the CI: the German checks with larger type on wide screens (hero-zoom-de.spec.ts)
 * run in desktop-dunkel too.
 */
export const EIN_PROJEKT = {
  de: { tag: NUR_MOBIL_HELL },
  en: { tag: NUR_DESKTOP_DUNKEL },
} as const;

/**
 * Where the specs for larger type on narrow screens run (nav-schriftgroesse, rechner-schriftgroesse and
 * schriftgroesse-alle-seiten, the pages of both languages) and their part of projekt-gleich.spec.ts: all in
 * desktop-dunkel, for an even split into the shards of the CI. The list of mobil-hell starts with the long German hero
 * tests; with these many light tests in desktop-dunkel the long English hero tests spread over several shards
 * instead of piling up in the last, as they did with these tests split by language (4 shards then; estimated with the
 * method in playwright.config.ts, 2 December 2026: 330 to 410 s of test time per shard, split by language up to about
 * 500 s). Estimated again on 7 December 2026, still with 4 shards, after the spark measurement got faster (vermessen
 * in hero-funken.ts), as in playwright.config.ts: 1.9 to 4.9 min per shard (test time halved for 2 workers) on a
 * normal runner, the first the longest, and that one about 6.4 min on a slow one (CI runs 47791510845 and
 * 47791711336, scaled by local measurements before and after). The measured times for 8 shards are in
 * playwright.config.ts.
 */
export const SCHMAL_GROSS = { tag: NUR_DESKTOP_DUNKEL } as const;
