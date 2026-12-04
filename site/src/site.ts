// Central site settings. Values in [eckigen Klammern] are placeholders the operator must fill in.
export const SITE = {
  // Final name, decided by the operator (domain funkenundstahl.de).
  name: 'Funken & Stahl',
  // Shown in <title> and og:title of the start page. Matches the H1; 62 characters with the name,
  // above the usual 60, accepted by the operator on 1 Dec 2026.
  // Only say "getestet" again once products with own test results are published.
  claim: 'Feuerstahl vergleichen, auswählen, verbessern',
  sprache: 'de-DE',
  betreiber: {
    name: 'Andreas Bauer',
    strasse: 'Langer Weinberg 6',
    ort: '97246 Eibelstadt',
    email: 'funkenundstahl@posteo.de',
  },
} as const;

/**
 * Name, claim and language of the English pages under /en/ (docs/spec-englisch.md, item 5).
 * The operator and the domain stay the same; everything else about the site comes from SITE.
 */
export const SITE_EN = {
  name: 'Sparks & Steel',
  // Shown in <title> and og:title of the English start page; with the name below 60 characters.
  claim: 'Ferro rods: compare, choose, improve',
  sprache: 'en-GB',
} as const;

/** True for a value that is still a placeholder in [eckigen Klammern]. */
export function istPlatzhalter(wert: string): boolean {
  return /^\s*\[.*\]\s*$/.test(wert);
}
