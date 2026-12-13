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
