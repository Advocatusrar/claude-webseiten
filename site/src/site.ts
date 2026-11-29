// Central site settings. Values in [eckigen Klammern] are placeholders the operators must fill in.
export const SITE = {
  // Final name, decided by the operators (domain funkenundstahl.de).
  name: 'Funken & Stahl',
  // Shown in <title> and og:title of the start page; with the name below 60 characters.
  // Only say "getestet" again once products with own test results are published.
  claim: 'Feuerstahl und Striker unabhängig erklärt',
  sprache: 'de-DE',
  betreiber: {
    name: 'Andreas Bauer',
    strasse: 'Langer Weinberg 6',
    ort: '97246 Eibelstadt',
    email: 'bauer-andreas@posteo.de',
  },
} as const;

/** True for a value that is still a placeholder in [eckigen Klammern]. */
export function istPlatzhalter(wert: string): boolean {
  return /^\s*\[.*\]\s*$/.test(wert);
}
