// The test method lives in one Markdown file per language (src/texte/testmethodik.md and
// src/texte/en/testmethodik.md) and is shown in full on its own page only. The comparison page used to show the table
// "Messgrößen auf einen Blick" / "Measurements at a glance" from the rendered Markdown; since 17 December 2026 it only
// links to the test method, so no page uses `tabelleNachUeberschrift` any more. It stays while
// tests/unit/testmethode.test.ts checks it, and goes together with that test.

/**
 * Date of the last change of the test method text, shown in the footer of both test method pages ("Stand dieser
 * Seite" / "Page last checked"). Set it anew with every change of content in testmethodik.md.
 */
export const METHODE_STAND = new Date('2026-12-31');

const maskiert = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The first table after the heading `ueberschrift` in the rendered HTML of a Markdown text.
 * Throws if the heading or the table is missing, so a renamed heading stops the build instead of
 * silently emptying the section.
 */
export function tabelleNachUeberschrift(html: string, ueberschrift: string): string {
  const kopf = new RegExp(`<h[1-6]\\b[^>]*>\\s*${maskiert(ueberschrift)}\\s*<\\/h[1-6]>`).exec(html);
  if (!kopf) throw new Error(`Heading "${ueberschrift}" not found in the test method text`);
  const rest = html.slice(kopf.index + kopf[0].length);
  const naechsteUeberschrift = /<h[1-6]\b/.exec(rest);
  const abschnitt = naechsteUeberschrift ? rest.slice(0, naechsteUeberschrift.index) : rest;
  const tabelle = /<table>[\s\S]*?<\/table>/.exec(abschnitt);
  if (!tabelle) throw new Error(`No table after the heading "${ueberschrift}" in the test method text`);
  return tabelle[0];
}
