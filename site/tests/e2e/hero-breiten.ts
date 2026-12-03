// Viewport widths of the browser tests of the start page hero (hero-funken, hero-funken-faecher, ersatzschriften-funken,
// hero-wortlaut and hero-schriftgroesse). They live here so that projekt-gleich.spec.ts checks every one of them: the tests that set
// these widths run in one project only (see projekte.ts).
import { VERDOPPELUNGEN, VERGROESSERUNGEN } from './schriftgroesse';

/**
 * Rendered sparks per viewport width; the boundary is 40rem (640 px), tested on both sides, and 320 px. From 64rem
 * (1024 px) all 72 are rendered (the deep ones b57 to b72 hidden by opacity in a narrow frame, which this count ignores).
 */
export const ANZAHL = [
  { breite: 1280, anzahl: 72 },
  { breite: 641, anzahl: 36 },
  { breite: 640, anzahl: 24 },
  { breite: 639, anzahl: 24 },
  { breite: 360, anzahl: 24 },
  { breite: 320, anzahl: 24 },
];
export const BREITEN = [360, 639, 641, 1280];
/** Wide screens: just above 40rem, a tablet and a common desktop width. */
export const DESKTOP = [641, 1024, 1280];
/**
 * Wide screens for the flight and pixel checks: also a small tablet, 860 px (where the graphic of a hero below 56em
 * reaches its largest width, 30rem, and the sparks rise highest beside the buttons), 960 px (where half the hero is
 * 30rem) and a wide desktop, and both sides of 952 px, where the hero (17 px type) is 56em wide and the placement of
 * the sparks switches (see global.css).
 */
export const DESKTOP_FLUG = [641, 768, 860, 951, 952, 960, 1024, 1280, 1920];
/** Mobile widths (320 px up to 40rem = 640 px): common phones plus the narrowest width and both ends of the range. */
export const MOBIL = [320, 360, 375, 390, 393, 412, 430, 639, 640];
/** Below 320 px there are no sparks: a small phone width and the last pixel below the boundary. */
export const ZU_SCHMAL = [280, 319];
/** Common phone widths in portrait for the fan of the sparks (hero-funken-faecher.spec.ts), from the approval. */
export const FAECHER = [360, 390, 414, 430];
/** Wide screens for the fan of the sparks: just above 40rem and a common desktop width. */
export const FAECHER_DESKTOP = [641, 1280];
/** Mobile widths for larger type and forced fallback fonts: the narrowest, two phones and the upper end. */
export const MOBIL_KURZ = [320, 360, 390, 640];
/** The same and a small phone below 320 px, for the heading with larger type (hero-schriftgroesse.spec.ts). */
export const MOBIL_GROSS = [280, ...MOBIL_KURZ];
/** The still picture of a hero below 56em keeps its own room below the buttons (see global.css). */
export const FARBEN_STILL = [641, 951];

/**
 * Widths at which the hero has its wide-screen layout with larger type. With the browser font size of 24 px, 40rem is
 * 960 px, so only wider viewports count (961 px is the first); with a root font size of 150 % media queries keep 16 px
 * per rem. With either, the hero has 25.5 px type. It is 37.5em wide at 956.25 px and 56em wide at 1428 px, where the
 * placement of the sparks switches (see global.css): both sides of each are checked, and a common laptop width.
 */
export const DESKTOP_GROSS: Record<string, number[]> = {
  'browser font size 24 px': [961, 1024, 1280, 1366, 1427, 1428, 1920],
  'root font size 150 %': [641, 956, 957, 1024, 1280, 1366, 1427, 1428, 1920],
};

/**
 * Wide screens in other fonts. The sparks fly beside the buttons and below the intro, and how far a line of the intro
 * or of the heading reaches to the right depends on the font the system draws it with (the page asks for system-ui
 * first). So each fallback font is forced on all text of the hero at once, the buttons included, on both sides of the
 * switch of the spark placement, inside the range below it (768 and 860 px, where the sparks rise highest beside the
 * buttons) and at common desktop widths, moving and still.
 */
export const DESKTOP_SCHRIFT = [641, 768, 860, 951, 952, 1024, 1280, 1920];

/**
 * Wide screens for the layout check of hero-wortlaut.spec.ts: DESKTOP plus a tablet and both sides of 952 px, where the
 * hero is 56em wide and the graphic is placed anew (see global.css).
 */
export const DESKTOP_LAYOUT = [641, 768, 951, 952, 1024, 1280];
/** Widths of the contrast check of hero-wortlaut.spec.ts: the narrowest, the top of the mobile layout and a desktop. */
export const KONTRAST = [320, 640, 1280];

/** Every width above at the default type size, sorted. */
export const ALLE_BREITEN = [
  ...new Set([
    ...ANZAHL.map((a) => a.breite),
    ...BREITEN,
    ...DESKTOP,
    ...DESKTOP_FLUG,
    ...MOBIL,
    ...FAECHER,
    ...FAECHER_DESKTOP,
    ...ZU_SCHMAL,
    ...MOBIL_KURZ,
    ...FARBEN_STILL,
    ...DESKTOP_SCHRIFT,
    ...DESKTOP_LAYOUT,
    ...KONTRAST,
  ]),
].sort((a, b) => a - b);

/** Every width used with larger type, per way of getting it (see schriftgroesse.ts, 150 % and 200 %), sorted. */
export const GROSS_BREITEN: Record<string, number[]> = Object.fromEntries(
  [...VERGROESSERUNGEN, ...VERDOPPELUNGEN].map((v) => [
    v.name,
    [...new Set([...MOBIL_GROSS, ...(DESKTOP_GROSS[v.name] ?? [])])].sort((a, b) => a - b),
  ]),
);
