// The test method lives in one Markdown file per language (src/texte/testmethodik.md and
// src/texte/en/testmethodik.md) and is shown in full on its own page. The comparison page shows only a
// summary and the table "Messgrößen auf einen Blick" / "Measurements at a glance". It takes that table
// from the rendered Markdown, so the table is kept in one place only.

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
