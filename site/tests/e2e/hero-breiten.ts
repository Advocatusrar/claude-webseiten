// Viewport widths of the browser tests of the start page hero (hero-funken, hero-funken-faecher, ersatzschriften-funken,
// hero-wortlaut, hero-schriftgroesse, hero-klein-de and hero-ohne-anker). They live here so that projekt-gleich.spec.ts checks every one of them: the tests that set
// these widths run in one project only (see projekte.ts).
import type { Bewegung } from './hero-funken';
import type { Sprache } from './hilfen';
import { VERDOPPELUNGEN, VERGROESSERUNGEN } from './schriftgroesse';

/**
 * Rendered sparks per viewport width; the boundaries are 40rem (640 px) and 48rem (768 px), each tested on both sides,
 * and 320 px. From 48rem all 72 are rendered (the deep ones b57 to b72 hidden by opacity in a narrow frame, which this
 * count ignores).
 */
export const ANZAHL = [
  { breite: 1280, anzahl: 72 },
  { breite: 768, anzahl: 72 },
  { breite: 767, anzahl: 36 },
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
 * Wide screens for the flight and pixel checks: just above 40rem, both sides of 48rem (767 and 768 px), where the
 * sparks switch from the placements of 641 px up to the jet from the first part of the heading and the buttons from one
 * below the other to side by side (767 px is the widest the old placement gets, 768 px has the narrowest frame of the
 * jet at the default type size), and 860, 960, 1024, 1280 and 1920 px across the jet. 951 and 952 px, the two sides of
 * the hero being 56em wide (17 px type), are gone: with anchor positioning the jet takes over at 48rem, and the
 * placement that switches there is left only for browsers without it (global.css), which these tests do not run in
 * (hero-ohne-anker.spec.ts lays the page out as there, at OHNE_ANKER).
 */
export const DESKTOP_FLUG = [641, 767, 768, 860, 960, 1024, 1280, 1920];
/** Mobile widths (320 px up to 40rem = 640 px): common phones plus the narrowest width and both ends of the range. */
export const MOBIL = [320, 360, 375, 390, 393, 412, 430, 639, 640];
/** Below 320 px there are no sparks: a small phone width and the last pixel below the boundary. */
export const ZU_SCHMAL = [280, 319];
/** Common phone widths in portrait for the fan of the sparks (hero-funken-faecher.spec.ts), from the approval. */
export const FAECHER = [360, 390, 414, 430];
/** Wide screens for the fan of the sparks: just above 40rem, just below 48rem and a common desktop width. */
export const FAECHER_DESKTOP = [641, 767, 1280];
/** Mobile widths for larger type and forced fallback fonts: the narrowest, two phones and the upper end. */
export const MOBIL_KURZ = [320, 360, 390, 640];
/** The same and a small phone below 320 px, for the heading with larger type (hero-schriftgroesse.spec.ts). */
export const MOBIL_GROSS = [280, ...MOBIL_KURZ];
/**
 * The still picture below 48rem keeps its own room below the buttons (see global.css): both ends of that range, just
 * above 40rem and just below 48rem.
 */
export const FARBEN_STILL = [641, 767];

/**
 * Widths at which the hero has its wide-screen layout with larger type. With the browser font size of 24 px, 40rem is
 * 960 px, so only wider viewports count (961 px is the first), and 48rem, where the jet from the first part of the
 * heading takes over, is 1152 px; with a root font size of 150 % media queries keep 16 px per rem, so 48rem is 768 px.
 * Both sides of 48rem are checked in each way, and a common laptop width. With either, the hero has 25.5 px type; the
 * hero is 37.5em wide at 956.25 px and 56em wide at 1428 px, where the placements below 48rem switch, but with anchor
 * positioning both lie in the jet (above 48rem), so 956/957 and 1427/1428 px are no boundary any more.
 */
export const DESKTOP_GROSS: Record<string, number[]> = {
  'browser font size 24 px': [961, 1024, 1151, 1152, 1280, 1366, 1920],
  'root font size 150 %': [641, 767, 768, 1024, 1280, 1366, 1920],
};

/**
 * Widths of the checks with smaller type on wide screens (hero-klein-de.spec.ts), per start page and browser font size
 * of VERKLEINERUNGEN (schriftgroesse.ts). German: 48rem itself (576, 672 and 720 px), where the heading is smallest with
 * each (46.1, 53.8 and 57.6 px), and with 12 px also 800 px (58.4 px), the upper end of the range in which the heading
 * stays smaller than at the default type size anywhere from 48rem (61.4 px at 768 px). English: one case only, the
 * smallest heading (12 px at 576 px).
 */
export const KLEIN_BREITEN: Record<Sprache, Record<string, number[]>> = {
  de: {
    'browser font size 12 px': [576, 800],
    'browser font size 14 px': [672],
    'browser font size 15 px': [720],
  },
  en: { 'browser font size 12 px': [576] },
};

/**
 * Wide screens in other fonts. The sparks fly beside the buttons and below the intro, or (from 48rem) from the end of
 * the first part of the heading over the room beside it, and how far a line of the intro or of the heading reaches to
 * the right depends on the font the system draws it with (the page asks for system-ui first). So each fallback font is
 * forced on all text of the hero at once, the buttons included, on both sides of 48rem (767 and 768 px), where the
 * placement of the sparks and of the buttons switches, just above 40rem and across the jet, moving and still.
 */
export const DESKTOP_SCHRIFT = [641, 767, 768, 860, 1024, 1280, 1920];

/**
 * Wide screens for the layout check of hero-wortlaut.spec.ts: DESKTOP plus both sides of 48rem (767 and 768 px), where
 * the heading, the graphic and the buttons are laid out anew, and both sides of a hero 60rem wide (959 and 960 px), where
 * the card „Dein Feuerstahl-Set“ moves from between the subheading and the intro to centred below the buttons (see
 * global.css).
 */
export const DESKTOP_LAYOUT = [641, 767, 768, 959, 960, 1024, 1280];
/** Widths of the contrast check of hero-wortlaut.spec.ts: the narrowest, the top of the mobile layout and a desktop. */
export const KONTRAST = [320, 640, 1280];

/**
 * Widths of the checks without anchor positioning (hero-ohne-anker.spec.ts), per start page, each with the motion
 * preferences measured there (one page load each, as in projekt-gleich.spec.ts) and the side of the hero being 60rem
 * wide it lies on (ab60rem; the test checks it on the page). Without anchor positioning the hero keeps the placements
 * below 48rem at every wide width (global.css): up to a hero below 60rem the sparks rise beside the buttons; from 60rem,
 * where the card „Dein Feuerstahl-Set“ stands centred below the buttons (since 29 December 2026; the rule of a hero 56em
 * wide that used that room is gone), they stay in the room below the card. German: 768 px, where the jet would take
 * over (the narrowest case: its text wraps most); 959 and 960 px, the two sides of the hero being 60rem wide, where the
 * card moves below the buttons and the placement switches, moving and still; and 1920 px. English: its own placement
 * (room below its text, global.css) at every wide width; 768 px and 960 px, where the English rules have to win over
 * those of a hero 60rem wide, moving and still. projekt-gleich.spec.ts compares both projects in that state at these
 * widths (ohneAnkerBreiten); ALLE_BREITEN, the widths it compares as loaded, does not take them in from here (768, 960
 * and 1920 px are in it through DESKTOP_FLUG, 959 px is not).
 */
export const OHNE_ANKER: Record<Sprache, { breite: number; bewegungen: Bewegung[]; ab60rem: boolean }[]> = {
  de: [
    { breite: 768, bewegungen: ['no-preference'], ab60rem: false },
    { breite: 959, bewegungen: ['no-preference', 'reduce'], ab60rem: false },
    { breite: 960, bewegungen: ['no-preference', 'reduce'], ab60rem: true },
    { breite: 1920, bewegungen: ['no-preference'], ab60rem: true },
  ],
  en: [
    { breite: 768, bewegungen: ['no-preference'], ab60rem: false },
    { breite: 960, bewegungen: ['no-preference', 'reduce'], ab60rem: true },
  ],
};

/** The widths of OHNE_ANKER on a start page with a motion preference. */
export function ohneAnkerBreiten(sprache: Sprache, bewegung: Bewegung): number[] {
  return OHNE_ANKER[sprache].filter((f) => f.bewegungen.includes(bewegung)).map((f) => f.breite);
}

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
