// Article layout: the title photo moves behind the first section when that section is "Kurz gesagt"
// (English "In short"). Shared by both article pages (src/pages/blog/[...slug].astro and
// src/pages/en/blog/[...slug].astro) and by Ueberschriften.astro, so German and English follow one rule.
//
// The rule: the first element of the article text is an H2 whose text begins with the phrase, and the
// article has a title photo. Otherwise the photo stays in the article header as before.
import type { Sprache } from './sprache';

/** The words the first section of an article begins with, per language. */
export const KURZ_GESAGT: Record<Sprache, string> = { de: 'Kurz gesagt', en: 'In short' };

// The phrase must end at a word boundary: "Kurz gesagt: das Wichtigste" counts, "In shortened form" does not.
const wortEnde = String.raw`(?![\p{L}\p{N}])`;

/** Does the Markdown text of an article begin with an H2 "Kurz gesagt" / "In short"? (Frontmatter is not part of it.) */
export function beginntMitKurzGesagt(markdown: string, sprache: Sprache): boolean {
  const erste = markdown.split(/\r?\n/).find((zeile) => zeile.trim() !== '');
  if (erste === undefined) return false;
  return new RegExp(String.raw`^##[ \t]+${KURZ_GESAGT[sprache]}${wortEnde}`, 'u').test(erste);
}

// Elements without a closing tag; they do not change the nesting depth.
export const LEERE_ELEMENTE = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr',
]);

/** Index of the first <h2> at the top level of the HTML at or after `ab` (not inside blockquote, li, details, section, pre …, not in a comment), or -1. */
function naechsteH2AufOberstenEbene(html: string, ab: number): number {
  const tags = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*?(\/?)>/g;
  tags.lastIndex = ab;
  let tiefe = 0;
  for (let m = tags.exec(html); m; m = tags.exec(html)) {
    if (m[0].startsWith('<!--')) continue;
    const name = m[2].toLowerCase();
    if (LEERE_ELEMENTE.has(name) || m[3] === '/') continue;
    if (m[1] === '/') {
      tiefe = Math.max(0, tiefe - 1);
    } else {
      if (tiefe === 0 && name === 'h2') return m.index;
      tiefe += 1;
    }
  }
  return -1;
}

/**
 * Splits the rendered HTML of an article before its second H2, if the first element is the H2 "Kurz gesagt" /
 * "In short" and a second H2 exists at the top level of the text. Returns undefined otherwise (any other text, or
 * no such second H2): the caller then does not split and puts the photo before the text instead
 * (Ueberschriften.astro), so nothing is ever cut apart in a place that is not a section boundary.
 */
export function teileNachKurzGesagt(html: string, sprache: Sprache): [string, string] | undefined {
  const erste = html.match(/^\s*<h2\b[^>]*>([\s\S]*?)<\/h2>/);
  if (!erste) return undefined;
  const text = erste[1]
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!new RegExp(String.raw`^${KURZ_GESAGT[sprache]}${wortEnde}`, 'u').test(text)) return undefined;
  const schnitt = naechsteH2AufOberstenEbene(html, erste[0].length);
  return schnitt === -1 ? undefined : [html.slice(0, schnitt), html.slice(schnitt)];
}
