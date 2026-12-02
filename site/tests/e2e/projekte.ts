// The two projects of playwright.config.ts are both Desktop Chrome (scale 1, no touch, the same user agent) and differ
// only in the viewport (mobil-hell 360 × 800, desktop-dunkel 1280 × 900) and the colour scheme (light, dark). A test
// that sets the width itself and measures only layout (boxes, glyphs, computed styles other than colours, the flight
// of the sparks) measures exactly the same in both, as long as neither the colour scheme nor the height of the viewport
// changes the layout. projekt-gleich.spec.ts checks that for every page, width, type size and motion preference such
// tests use. Those tests carry one of these tags and run only in the project named (grepInvert in playwright.config.ts).

/** Runs only in the project mobil-hell. */
export const NUR_MOBIL_HELL = '@nur-mobil-hell';
/** Runs only in the project desktop-dunkel. */
export const NUR_DESKTOP_DUNKEL = '@nur-desktop-dunkel';

/**
 * Where such tests of each start page run: those of the German one in mobil-hell, those of the English one in
 * desktop-dunkel, so that each project gets about half of them. As details of test() or test.describe(). One exception,
 * for an even split into the shards of the CI: the checks with larger type on wide screens (hero-zoom-und-pixel.spec.ts)
 * run in desktop-dunkel for both start pages.
 */
export const EIN_PROJEKT = {
  de: { tag: NUR_MOBIL_HELL },
  en: { tag: NUR_DESKTOP_DUNKEL },
} as const;
