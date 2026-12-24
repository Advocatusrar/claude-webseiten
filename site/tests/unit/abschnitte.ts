// The ## sections of an article's Markdown body and their list items, for unit tests on the article sources
// (sammlungen.ts): kinder-sicherheit.test.ts and kaufberatung.test.ts.

export interface Abschnitt {
  titel: string;
  text: string;
}

/** The ## sections of a Markdown body in order (### stays inside its section). */
export function abschnitte(body: string): Abschnitt[] {
  return body
    .split(/^##[ \t]+/m)
    .slice(1)
    .map((teil) => {
      const ende = teil.indexOf('\n');
      const zeile = ende < 0 ? teil : teil.slice(0, ende);
      return { titel: zeile.replace(/[ \t]+#*[ \t]*$/, '').trim(), text: ende < 0 ? '' : teil.slice(ende + 1) };
    });
}

/** The list items of a section, each with its continuation lines. */
export const punkte = (text: string) =>
  text
    .split(/\n(?=[ \t]*(?:[-*+]|\d+[.)])[ \t])/)
    .map((s) => s.trim())
    .filter((s) => /^(?:[-*+]|\d+[.)])[ \t]/.test(s));

/**
 * The id Astro gives a heading of an article (github-slugger, as check-site forms it too): lower case, punctuation
 * removed (letters of every script, digits, underscores and hyphens stay, so „ü“ too), every space a hyphen. For the
 * headings the tests name; a repeated heading (numbered -1, -2 …) is not handled here.
 */
export const anker = (titel: string) =>
  titel
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
