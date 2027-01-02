// The privacy policy on the choice of the set finder in the page address (src/texte/datenschutz.md and its English
// version src/texte/en/privacy.md; .claude/rules/set-finder.md, „Auswahl im Fragment“: the fragment does not go to the
// server, the privacy policy names it), with the supplement the operator approved on 2 January 2027 for the purpose
// links of the buying article („oder über einen Link mit vorgewähltem Zweck“ / "or through a link with a preselected
// purpose"), on the Markdown sources, no build, no browser:
// (1) the paragraph on the calculators and the set finder, word for word, once in the file, the supplement nowhere else;
//     the sentence it replaced is gone;
// (2) what it says holds for the links of the site (control): every link to the set finder with a choice in the fragment
//     (a fragment with „=“; a plain anchor such as `#sf-zweck` is none) in a Markdown source (src/content, src/texte),
//     as `](…)`, `href="…"` or reference definition `[x]: …`, preselects a purpose and nothing else (`#zweck=` with a
//     value the dropdown offers, ZWECKE in src/lib/setfinder.ts), and the buying article of each language has such
//     links. A link that brings in the age group or the hand is not covered by the sentence and fails here, so the
//     privacy policy is checked with it;
// (3) the day of „Stand“ / "Last updated": the sentence right under the heading, in German a real day written out
//     („2. Januar 2027“), in English the same day ("2 January 2027", derived from the German one, not a fixed day, so a
//     later change of both keeps the test green), not before the supplement of 2 January 2027 it has to cover.
// That the set finder reads the fragment and the language link carries it: setfinder.spec.ts; the links from „Nach dem
// Feuerkurs“: nach-dem-feuerkurs.spec.ts; the purpose links of the buying article: kauf-aufbau.test.ts and
// kauf-artikel.spec.ts.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ZWECKE } from '../../src/lib/setfinder';

type Sprache = 'de' | 'en';
const SRC = new URL('../../src/', import.meta.url);
const lesen = (pfad: string) => readFileSync(new URL(pfad, SRC), 'utf8');

/** The blocks of a Markdown text: separated by blank lines, trimmed. */
const bloecke = (text: string) =>
  text
    .split(/\n[ \t]*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

/** How often a text stands in another. */
const anzahl = (text: string, teil: string) => text.split(teil).length - 1;

const FASSUNG: Record<Sprache, { datei: string; absatz: string; satz: string; ersetzt: string; kauf: string }> = {
  de: {
    datei: 'texte/datenschutz.md',
    absatz:
      'Die [Rechner](../rechner/) und der [Set-Finder](../set-finder/) arbeiten direkt in deinem Browser. Deine Eingaben und deine Auswahl werden weder übertragen noch gespeichert. Kommst du von „Nach dem Feuerkurs“ oder über einen Link mit vorgewähltem Zweck zum Set-Finder oder wechselst du dort die Sprache, steht deine Auswahl in der Adresse der Seite. Sie wird nicht an meinen Server gesendet, kann aber im Verlauf deines Browsers stehen.',
    satz: 'oder über einen Link mit vorgewähltem Zweck zum Set-Finder',
    ersetzt: 'Kommst du von „Nach dem Feuerkurs“ zum Set-Finder',
    kauf: 'content/blog/feuerstahl-worauf-achten.md',
  },
  en: {
    datei: 'texte/en/privacy.md',
    absatz:
      'The [calculators](../calculators/) and the [set finder](../set-finder/) work directly in your browser. Your inputs and your choices are neither transmitted nor stored. If you come to the set finder from ‘After the fire-lighting course’ or through a link with a preselected purpose, or switch language there, your choice is part of the page address. It is not sent to my server, but it can appear in your browser history.',
    satz: 'or through a link with a preselected purpose, or switch language there',
    ersetzt: 'from ‘After the fire-lighting course’ or switch language there',
    kauf: 'content/blog-en/buying-a-ferro-rod.md',
  },
};

/** A link target to the set finder with a fragment (relative or absolute, any language), up to its end. */
const ZIEL = String.raw`(?:[^\s"'()<>]*\/)?set-finder\/#[^\s"'()<>]*`;
/** Links to the set finder in Markdown: inline `](…)`, HTML `href="…"` and reference definitions `[x]: …`. */
const FINDER_LINK = new RegExp(
  String.raw`\]\(\s*<?(${ZIEL})|href\s*=\s*["'](${ZIEL})["']|^ {0,3}\[[^\]\n]+\]:[ \t]*<?(${ZIEL})`,
  'gm',
);

/**
 * The choices in the fragments of the links to the set finder in a Markdown text, in the order of the text: only a
 * fragment with „=“ is a choice; a plain anchor of the page such as `#sf-zweck` is none (check-site-finder.test.ts).
 */
const finderFragmente = (text: string) =>
  [...text.matchAll(FINDER_LINK)]
    .map((m) => m[1] ?? m[2] ?? m[3])
    .map((ziel) => ziel.slice(ziel.indexOf('#') + 1).replaceAll('&amp;', '&'))
    .filter((fragment) => fragment.includes('='));

/** Every Markdown source under src/content and src/texte, as a path below src/. */
const markdownDateien = () =>
  ['content', 'texte'].flatMap((ordner) =>
    readdirSync(new URL(`${ordner}/`, SRC), { recursive: true, encoding: 'utf8' })
      .filter((d) => d.endsWith('.md'))
      .map((d) => `${ordner}/${d}`),
  );

describe.each(['de', 'en'] as const)(
  '%s: the privacy policy on the choice of the set finder in the address',
  (sprache) => {
    const f = FASSUNG[sprache];
    const text = lesen(f.datei);

    it('(1) the paragraph on the calculators and the set finder, word for word, once; the sentence it replaced gone', () => {
      const start = f.absatz.slice(0, f.absatz.indexOf(')') + 1);
      expect(
        bloecke(text).filter((b) => b.startsWith(start)),
        'the paragraph',
      ).toEqual([f.absatz]);
      expect(anzahl(text, f.absatz), 'once in the file').toBe(1);
      expect(anzahl(text, f.satz), 'the supplement, once in the file').toBe(1);
      expect(text, 'what it replaced').not.toContain(f.ersetzt);
    });

    it('(2) control: the buying article links the set finder with a choice in the fragment', () => {
      expect(finderFragmente(lesen(f.kauf)).length, `links with a choice in ${f.kauf}`).toBeGreaterThan(0);
    });
  },
);

describe('(2) every link to the set finder with a choice in the fragment in a Markdown source preselects a purpose and nothing else', () => {
  it('only `#zweck=` with a value the dropdown offers', () => {
    const dateien = markdownDateien();
    expect(dateien, 'the Markdown sources (control)').toEqual(
      expect.arrayContaining(['texte/datenschutz.md', FASSUNG.de.kauf, FASSUNG.en.kauf]),
    );
    const andere = dateien.flatMap((d) =>
      finderFragmente(lesen(d))
        .filter((z) => !ZWECKE.some((w) => z === `zweck=${w}`))
        .map((z) => `${d}: #${z}`),
    );
    expect(andere, 'links with another choice in the fragment').toEqual([]);
  });

  it('helper: the choices of inline, HTML and reference links to the set finder; anchors and other links left out', () => {
    expect(
      finderFragmente(
        [
          '[a](../../set-finder/#zweck=camping), [b](https://www.example.org/en/set-finder/#alter=9-11&hand=links) [c](../../set-finder/) [d](../rechner/#x)',
          '[Anker](../../set-finder/#sf-zweck) und <a href="/set-finder/#sf-hand">Anker</a>',
          '<a href="../../set-finder/#hand=links&amp;zweck=camping">e</a> <a href=\'/set-finder/#alter=ab18\'>f</a>',
          '',
          '[g]: ../../en/set-finder/#zweck=handschuhe',
          '[h]: <../../set-finder/#sf-alter>',
          'Kein Link: set-finder/#zweck=camping und [i](../rechner/#zweck=camping).',
        ].join('\n'),
      ),
    ).toEqual(['zweck=camping', 'alter=9-11&hand=links', 'hand=links&zweck=camping', 'alter=ab18', 'zweck=handschuhe']);
  });
});

const MONATE = [
  ['Januar', 'January'],
  ['Februar', 'February'],
  ['März', 'March'],
  ['April', 'April'],
  ['Mai', 'May'],
  ['Juni', 'June'],
  ['Juli', 'July'],
  ['August', 'August'],
  ['September', 'September'],
  ['Oktober', 'October'],
  ['November', 'November'],
  ['Dezember', 'December'],
] as const;

/** A German day written out („2. Januar 2027“) as its time (UTC) and in English ("2 January 2027"); null if it is none. */
function standTag(deutsch: string): { zeit: number; englisch: string } | null {
  const m = /^([1-9]\d?)\. (\p{L}+) (\d{4})$/u.exec(deutsch);
  const monat = MONATE.findIndex(([de]) => de === m?.[2]);
  if (!m || monat < 0) return null;
  const [tag, jahr] = [Number(m[1]), Number(m[3])];
  const datum = new Date(Date.UTC(jahr, monat, tag));
  if (datum.getUTCMonth() !== monat || datum.getUTCDate() !== tag) return null;
  return { zeit: datum.getTime(), englisch: `${tag} ${MONATE[monat][1]} ${jahr}` };
}

/** The block right under a heading of a Markdown text (the heading once in it), or undefined. */
const unter = (text: string, ueberschrift: string) => {
  const b = bloecke(text);
  return b.filter((x) => x === ueberschrift).length === 1 ? b[b.indexOf(ueberschrift) + 1] : undefined;
};

describe('(3) the day of „Stand“ / "Last updated": the same in both languages', () => {
  it('the German day, written out, in the English version too; not before the supplement of 2 January 2027', () => {
    const de = unter(lesen(FASSUNG.de.datei), '## Stand');
    const m = /^Stand dieser Datenschutzerklärung: (.+)\.$/.exec(de ?? '');
    expect(m, `German, under „## Stand“: ${de}`).not.toBeNull();
    const tag = standTag(m![1]);
    expect(tag, `a real day, written out: ${m![1]}`).not.toBeNull();
    expect(unter(lesen(FASSUNG.en.datei), '## Last updated'), 'English, under "## Last updated"').toBe(
      `This privacy policy was last updated on ${tag!.englisch}.`,
    );
    expect(tag!.zeit, 'not before the supplement it covers').toBeGreaterThanOrEqual(Date.UTC(2027, 0, 2));
  });

  it('helper: a German day written out in English, no leading zero, no day that does not exist', () => {
    expect(
      ['2. Januar 2027', '31. Dezember 2026', '1. März 2028', '29. Februar 2028'].map((t) => standTag(t)?.englisch),
    ).toEqual(['2 January 2027', '31 December 2026', '1 March 2028', '29 February 2028']);
    expect(
      ['02. Januar 2027', '2 Januar 2027', '2. January 2027', '29. Februar 2027', '31. April 2027', '0. Mai 2027'].map(
        standTag,
      ),
    ).toEqual(Array(6).fill(null));
  });
});
