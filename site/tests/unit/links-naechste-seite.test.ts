// Links to the page that helps next, in two articles of the operator and their English versions (operator's approval of
// 2 January 2027, M27 27c and 27d, .claude/rules/artikel.md), in the source files; German word for word as approved,
// English as in docs/glossar.md:
// (1) the article on paracord and shock cord (blog/verbindung-shockcord-worauf-achten, blog-en/paracord-or-shock-cord):
//     „Fazit“ / "Conclusion" ends with a paragraph of its own, „Welche Maße die gemessenen Sets haben, zeigt der
//     Vergleichstest.“ / "The comparison shows the dimensions of the measured sets.", right after the operator's
//     unchanged paragraph, the next heading after it; its link resolved against the address of the article leads to the
//     comparison of the language, the only link of the article there (it linked the comparison nowhere before);
// (2) „Feuerstahl richtig benutzen“ (blog/feuerstahl-benutzen, blog-en/how-to-use-a-ferro-rod): the list of
//     „Wo findest du mehr dazu?“ / "Where can you find out more?", the last section, has the item on the set finder,
//     „Set-Finder: Drei Angaben, und du siehst, welches gemessene Set am besten zu dir passt.“ / "Set finder: Three
//     choices, and you will see which measured set suits you best.", between the one on children and the one on the
//     comparison, the other items unchanged; its link leads to the set finder of the language;
// (3) each sentence once in its file, not in the front matter; docs/glossar.md pairs each German sentence with its
//     English one (link words without the target), and so the other sentences of that approval: the line under the
//     result of the set finder (27a), the paragraph on the calculators page (27b) and the sentences of the privacy policy
//     (26a and its supplement of the same day on the set finder).
// The marker of the operator and the dates of the articles with this approval: betreiber-markierung.test.ts,
// silent-bushcraft-hinweise.test.ts, winkel-striker.test.ts; the delivered pages: check-site (links and anchors),
// email.spec.ts (the links of the Markdown versions), sprachen.spec.ts, ich-form.spec.ts.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Sprache } from '../e2e/hilfen';
import { abschnitte, punkte } from './abschnitte';
import { sammlungAusDateien, type Sammlung } from './sammlungen';

const INHALT = new URL('../../src/content/', import.meta.url);
const GLOSSAR = readFileSync(new URL('../../../docs/glossar.md', import.meta.url), 'utf8');

const quelle = (sammlung: Sammlung, id: string) => {
  const roh = readFileSync(new URL(`${sammlung}/${id}.md`, INHALT), 'utf8');
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(roh);
  expect(m, `${sammlung}/${id}: front matter`).not.toBeNull();
  const eintrag = sammlungAusDateien(sammlung).find((a) => a.id === id);
  expect(eintrag?.data.draft ?? true, `${sammlung}/${id} published`).toBe(false);
  return { roh, body: roh.slice(m![0].length) };
};
const anzahl = (text: string, teil: string) => text.split(teil).length - 1;
/** The targets of the Markdown links of a text, resolved against the address of the article. */
const ziele = (text: string, adresse: string) =>
  [...text.matchAll(/\]\(([^)\s]+)\)/g)].map(([, ziel]) => new URL(ziel, `https://www.example.org${adresse}`).pathname);
/** The paragraphs of a section: blocks between blank lines, each trimmed. */
const absaetze = (text: string) =>
  text
    .split(/\r?\n[ \t]*\r?\n/)
    .map((a) => a.trim())
    .filter(Boolean);

const SCHNUR: Record<
  Sprache,
  {
    sammlung: Sammlung;
    id: string;
    adresse: string;
    fazit: string;
    davor: string;
    satz: string;
    ziel: string;
    weiter: string;
  }
> = {
  de: {
    sammlung: 'blog',
    id: 'verbindung-shockcord-worauf-achten',
    adresse: '/blog/verbindung-shockcord-worauf-achten/',
    fazit: 'Fazit',
    davor: 'Die mitgelieferte Schnur ist für die Pullback-Technik meistens zu kurz.',
    satz: 'Welche Maße die gemessenen Sets haben, zeigt der [Vergleichstest](../../vergleichstest/).',
    ziel: '/vergleichstest/',
    weiter: 'Messwerte im Detail',
  },
  en: {
    sammlung: 'blog-en',
    id: 'paracord-or-shock-cord',
    adresse: '/en/blog/paracord-or-shock-cord/',
    fazit: 'Conclusion',
    davor: 'The supplied cord is usually too short for the pull-back technique.',
    satz: 'The [comparison](../../comparison/) shows the dimensions of the measured sets.',
    ziel: '/en/comparison/',
    weiter: 'The measurements in detail',
  },
};

const ANLEITUNG: Record<
  Sprache,
  { sammlung: Sammlung; id: string; adresse: string; abschnitt: string; punkt: string; ziel: string; liste: string[] }
> = {
  de: {
    sammlung: 'blog',
    id: 'feuerstahl-benutzen',
    adresse: '/blog/feuerstahl-benutzen/',
    abschnitt: 'Wo findest du mehr dazu?',
    punkt:
      '- [Set-Finder](../../set-finder/): Drei Angaben, und du siehst, welches gemessene Set am besten zu dir passt.',
    ziel: '/set-finder/',
    liste: ['/blog/feuerstahl-worauf-achten/', '/blog/feuerstahl-mit-kindern/', '/set-finder/', '/vergleichstest/'],
  },
  en: {
    sammlung: 'blog-en',
    id: 'how-to-use-a-ferro-rod',
    adresse: '/en/blog/how-to-use-a-ferro-rod/',
    abschnitt: 'Where can you find out more?',
    punkt: '- [Set finder](../../set-finder/): Three choices, and you will see which measured set suits you best.',
    ziel: '/en/set-finder/',
    liste: ['/en/blog/buying-a-ferro-rod/', '/en/blog/ferro-rods-with-children/', '/en/set-finder/', '/en/comparison/'],
  },
};

describe.each(['de', 'en'] as const)('the article on the cord: the comparison at the end of „Fazit“, %s', (sprache) => {
  const f = SCHNUR[sprache];
  const q = quelle(f.sammlung, f.id);

  it('a paragraph of its own at the end of the section, after the operator’s paragraph, the next heading after it; its link to the comparison, the only one in the article', () => {
    const alle = abschnitte(q.body);
    const i = alle.findIndex((a) => a.titel === f.fazit);
    expect(
      alle.filter((a) => a.titel === f.fazit),
      `## ${f.fazit}`,
    ).toHaveLength(1);
    const teil = absaetze(alle[i].text);
    expect(teil, 'the paragraphs of the section').toHaveLength(2);
    expect(teil[0].startsWith(f.davor), 'first the operator’s paragraph').toBe(true);
    expect(teil[1], 'then the sentence, alone').toBe(f.satz);
    expect(alle[i + 1]?.titel, 'the next heading').toBe(f.weiter);
    expect(ziele(f.satz, f.adresse)).toEqual([f.ziel]);
    expect(
      ziele(q.body, f.adresse).filter((z) => z === f.ziel),
      'links to the comparison in the article',
    ).toHaveLength(1);
    // once in the file, and that is in the body
    expect(anzahl(q.roh, f.satz), 'once in the file').toBe(1);
  });
});

describe.each(['de', 'en'] as const)(
  '„Feuerstahl richtig benutzen“: the set finder in the list at the end, %s',
  (sprache) => {
    const f = ANLEITUNG[sprache];
    const q = quelle(f.sammlung, f.id);

    it('the item word for word, between the one on children and the one on the comparison, in the last section; its link to the set finder', () => {
      const alle = abschnitte(q.body);
      expect(alle.at(-1)?.titel, 'the last section').toBe(f.abschnitt);
      const liste = punkte(alle.at(-1)!.text);
      expect(
        liste.map((p) => ziele(p, f.adresse)[0]),
        'the items by their targets',
      ).toEqual(f.liste);
      expect(liste[2]).toBe(f.punkt);
      expect(ziele(f.punkt, f.adresse)).toEqual([f.ziel]);
      // once in the file, and that is in the body
      expect(anzahl(q.roh, f.punkt.slice(2)), 'once in the file').toBe(1);
    });
  },
);

describe('docs/glossar.md: the sentences of the approval of 2 January 2027', () => {
  /** The cells of every table row of the glossary, trimmed. */
  const zeilen = GLOSSAR.split(/\r?\n/)
    .filter((z) => z.startsWith('|'))
    .map((z) =>
      z
        .split('|')
        .slice(1, -1)
        .map((c) => c.trim()),
    );
  /** A German sentence paired with its English one in one row (the German cell may name where it stands after it). */
  const paar = (de: string, en: string) => zeilen.filter((z) => z[0]?.startsWith(de) && z[1]?.startsWith(en)).length;

  it.each([
    [
      'Wie es weitergeht: Schnur anpassen und Stab richtig benutzen. Wie ich messe: So teste ich.',
      'What to do next: adjust the cord and use the rod properly. How I measure: How I test.',
    ],
    ['Welches Set passt zu dir? Das zeigt der Set-Finder.', 'Which set suits you? The set finder will show you.'],
    ['Worauf du beim Kauf achtest, steht im Artikel', 'What to look for when buying is covered in the article'],
    [
      'Welche Maße die gemessenen Sets haben, zeigt der Vergleichstest.',
      'The comparison shows the dimensions of the measured sets.',
    ],
    [
      'Drei Angaben, und du siehst, welches gemessene Set am besten zu dir passt.',
      'Three choices, and you will see which measured set suits you best.',
    ],
    [
      'Manche Links geben eine Auswahl oder deine Eingaben in der Adresse der Seite weiter',
      'Some links pass on a choice or your inputs in the page address',
    ],
    [
      'Im Set-Finder kann auch deine geänderte Auswahl in der Adresse stehen.',
      'In the set finder, a choice you have changed can also appear in the address.',
    ],
  ])('„%s“ paired with its English one, once', (de, en) => {
    expect(paar(de, en)).toBe(1);
  });
});
