// The mark that puts the cord calculator into an article: a paragraph of its own with the HTML comment
// <!-- rechner-schnur --> in the Markdown text. The article page sets the calculator there (Ueberschriften.astro,
// slot rechner-schnur); the Markdown version has a sentence with a link instead (markdown.ts).
import { LEERE_ELEMENTE } from './kurz-gesagt';
import { ausserhalbVonCode } from './verweise';

/** Id of the calculator's heading. */
export const SCHNUR_ANKER = 'rechner-schnur';

const MARKE = /<!--[ \t]*rechner-schnur[ \t]*-->/;

/** Does the text (Markdown or rendered HTML) contain the mark? */
export function hatSchnurMarke(text: string): boolean {
  return MARKE.test(text);
}

/** How many elements are still open at the end of the HTML. */
function offeneElemente(html: string): number {
  let tiefe = 0;
  for (const m of html.matchAll(/<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*?(\/?)>/g)) {
    if (m[2] === undefined || LEERE_ELEMENTE.has(m[2].toLowerCase()) || m[3] === '/') continue;
    tiefe = m[1] === '/' ? Math.max(0, tiefe - 1) : tiefe + 1;
  }
  return tiefe;
}

/**
 * Splits rendered HTML at the mark, which goes; undefined without a mark. Throws, so that the build stops, if the mark
 * stands more than once or inside a list, a quote or another element: splitting there would tear the element apart.
 */
export function teileAnSchnurMarke(html: string): [string, string] | undefined {
  const teile = html.split(new RegExp(MARKE, 'g'));
  if (teile.length === 1) return undefined;
  if (teile.length > 2) throw new Error('The mark <!-- rechner-schnur --> stands more than once');
  if (offeneElemente(teile[0]) > 0)
    throw new Error('The mark <!-- rechner-schnur --> must be a paragraph of its own, not inside another element');
  return [teile[0], teile[1]];
}

/** The Markdown text with `ersatz` in place of the mark (not inside code). */
export function markdownMitErsatzFuerSchnurMarke(markdown: string, ersatz: string): string {
  return ausserhalbVonCode(markdown, (text) => text.replace(new RegExp(MARKE, 'g'), () => ersatz));
}
