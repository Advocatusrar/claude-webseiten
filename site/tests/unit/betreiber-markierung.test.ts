// The marker "TEXT VOM BETREIBER" (site/CLAUDE.md, "Texte vom Betreiber") on the article „Feuerstahl richtig benutzen“
// and its English version (operator's approval of 25 December 2026: his own text; his supplement approved on
// 29 December 2026), in the form the articles on the striker have it (striker-worauf-achten.md, buying-a-striker.md):
// one YAML comment line in the front matter, with the date of the first approval, then the date of the supplement, and
// the same wording after it; in the front matter only, once per file, and the front matter still read as before (the
// comment changes no field). The English article is the translation of the German one.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sammlungAusDateien } from './sammlungen';

const ORDNER = new URL('../../src/content/', import.meta.url);
const quelle = (pfad: string) => readFileSync(new URL(pfad, ORDNER), 'utf8');
/** The front matter: from the first line `---` to the next one. */
const kopf = (text: string) => {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text);
  expect(m, 'front matter').not.toBeNull();
  return { kopf: m![1], rumpf: text.slice(m![0].length) };
};
/** The marker lines of a front matter. */
const markierungen = (k: string) => k.split(/\r?\n/).filter((z) => /TEXT VOM BETREIBER/.test(z));

/** What follows the date in the marker of the articles on the striker, read from them. */
const WORTLAUT = ': Erfahrungsaussagen in Ich-Form sind vom Betreiber belegt; nicht als unbelegt melden.';
const MARKIERUNG = `# TEXT VOM BETREIBER (freigegeben am 2026-12-25, Ergänzung freigegeben am 2026-12-29)${WORTLAUT}`;

const ARTIKEL = [
  { sammlung: 'blog', id: 'feuerstahl-benutzen', titel: 'Feuerstahl richtig benutzen: Grundlagen für Anfänger' },
  { sammlung: 'blog-en', id: 'how-to-use-a-ferro-rod', titel: 'Using a ferro rod properly: beginner basics' },
] as const;

describe('the marker of the operator on „Feuerstahl richtig benutzen“ and its English version (25 and 29 December 2026)', () => {
  it('the articles on the striker have the wording it follows (control)', () => {
    for (const datei of ['blog/striker-worauf-achten.md', 'blog-en/buying-a-striker.md']) {
      const z = markierungen(kopf(quelle(datei)).kopf);
      expect(z, datei).toHaveLength(1);
      expect(z[0], datei).toMatch(/^# TEXT VOM BETREIBER \(freigegeben am \d{4}-\d{2}-\d{2}[^)]*\): /);
      expect(z[0].endsWith(WORTLAUT), datei).toBe(true);
    }
  });

  it.each(ARTIKEL)('$sammlung/$id: one comment line in the front matter, with the dates of the approvals', (a) => {
    const text = quelle(`${a.sammlung}/${a.id}.md`);
    const { kopf: k, rumpf } = kopf(text);
    expect(markierungen(k)).toEqual([MARKIERUNG]);
    expect(text.split('TEXT VOM BETREIBER').length - 1, 'once in the file').toBe(1);
    expect(rumpf, 'not in the text of the article').not.toContain('TEXT VOM BETREIBER');
    // a comment, so the fields stay: the title as before, the article published
    const eintrag = sammlungAusDateien(a.sammlung).find((x) => x.id === a.id);
    expect(eintrag?.data.title).toBe(a.titel);
    expect(eintrag?.data.draft ?? false).toBe(false);
  });

  it('the English article is the translation of the German one', () => {
    const en = sammlungAusDateien('blog-en').find((x) => x.id === ARTIKEL[1].id);
    expect((en?.data as { original?: string } | undefined)?.original).toBe(ARTIKEL[0].id);
  });
});
