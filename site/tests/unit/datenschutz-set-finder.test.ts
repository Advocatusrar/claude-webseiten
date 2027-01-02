// The privacy policy on choices and inputs in the page address (src/texte/datenschutz.md and its English version
// src/texte/en/privacy.md; .claude/rules/set-finder.md, „Auswahl im Fragment“: the fragment does not go to the server,
// the privacy policy names it, and once a choice came in the fragment the set finder writes every change back into it;
// .claude/rules/rechner.md, „Eingaben mitnehmen“, src/lib/rechner-uebergabe.ts: the inputs of the calculators go along
// to the cord calculator and to the other language). Since 2 January 2027 (operator, M26 26a, and its supplement of the
// same day) the paragraph on the calculators and the set finder says that some links pass on a choice or the reader's
// inputs in the address, for example on the switch of language, to the cord calculator or to the set finder, that in
// the set finder a choice the reader has changed can stand in the address too, and that they are not sent to the server
// but can stand in the history of the browser (in the plural: inputs too, not only a choice; in English "These details
// …"). It replaces every sentence from „Kommst du von …“ / "If you come to the set finder …", which named only the ways
// to the set finder, also the supplement „über einen Link mit vorgewähltem Zweck“ / "through a link with a preselected
// purpose" of the buying article. Rendered with the Astro container in German and English, no build, no browser:
// (1) the paragraph, word for word, the only paragraph of <main> that starts like it, with its two links (text and
//     target); each of its three sentences of 2 January 2027 („Manche Links …“, „Im Set-Finder kann auch …“, „Sie werden
//     nicht …“ / "Some links …", "In the set finder, …", "These details are not sent …") once on the page and once in the
//     Markdown source; the earlier wordings of both lines of work gone, on the page and in the source: every sentence
//     from „Kommst du von „Nach dem Feuerkurs““ (31 December 2026: only „Nach dem Feuerkurs“; then one with only the
//     page for left-handers, one with only the links with a purpose and one with both), their supplements („von der
//     Seite für Linkshänder“, „über einen Link mit vorgewähltem Zweck“), their singular („steht deine Auswahl in der
//     Adresse“, „Sie wird nicht an meinen Server“), the English "They are not sent to my server" before the supplement,
//     and the date of 31 December 2026;
// (2) control of the links of the Markdown sources: every link to the set finder with a choice in the fragment (a
//     fragment with „=“; a plain anchor such as `#sf-zweck` is none) in a Markdown source (src/content, src/texte), as
//     `](…)`, `href="…"` or reference definition `[x]: …`, preselects a purpose and nothing else (`#zweck=` with a value
//     the dropdown offers, ZWECKE in src/lib/setfinder.ts), and the buying article of each language has such links. The
//     sentence covers them („Manche Links geben eine Auswahl … weiter, zum Beispiel … zum Set-Finder“); a Markdown link
//     that brings in the age group or the hand is a new way a choice comes into the address and fails here, so the
//     privacy policy is checked with it;
// (3) the day of „Stand“ / "Last updated": the paragraph right under that heading of the rendered page, in German a real
//     day written out, in English the same day (derived from the German one), not before the sentences of 2 January 2027
//     it has to cover; and that day is 2 January 2027, in both languages („Stand dieser Datenschutzerklärung: 2. Januar
//     2027.“ / "This privacy policy was last updated on 2 January 2027.", the English one the translation of the German,
//     docs/glossar.md). A later change of the date changes `stand` below, too.
// That the set finder reads the fragment, writes a changed choice back into it and the language link carries it:
// setfinder.spec.ts; the links from „Nach dem Feuerkurs“: nach-dem-feuerkurs.spec.ts; the box for left-handers:
// zielgruppe-linkshaender.test.ts and zielgruppen.spec.ts; the purpose links of the buying article: kauf-aufbau.test.ts
// and kauf-artikel.spec.ts; the inputs of the calculators in the address: rechner-uebergabe.test.ts and
// rechner-uebergabe.spec.ts; the sentences in docs/glossar.md: links-naechste-seite.test.ts.
import { readdirSync, readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import { ZWECKE } from '../../src/lib/setfinder';
import { absoluteUrl, url } from '../../src/lib/url';
import Datenschutz from '../../src/pages/datenschutz.astro';
import Privacy from '../../src/pages/en/privacy.astro';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';

type Sprache = 'de' | 'en';
type Komponente = typeof Datenschutz;

const SRC = new URL('../../src/', import.meta.url);
const lesen = (pfad: string) => readFileSync(new URL(pfad, SRC), 'utf8');

/** Text of a piece of HTML: every tag dropped, entities decoded, white space collapsed. */
const text = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();

/** How often a text stands in another. */
const anzahl = (text: string, teil: string) => text.split(teil).length - 1;

interface Fassung {
  komponente: Komponente;
  pfad: string;
  datei: string;
  absatz: string;
  /** How the paragraph starts: no other paragraph of the page starts like it. */
  beginn: string;
  links: [string, string][];
  /** The sentences of 2 January 2027 in the paragraph, without links: once on the page and once in the source. */
  saetze: string[];
  /** The earlier wordings, their supplements and the earlier date. */
  alt: string[];
  /** The paragraph under „Stand“ / "Last updated", written out. */
  stand: string;
  kauf: string;
}

const SEITEN: Record<Sprache, Fassung> = {
  de: {
    komponente: Datenschutz,
    pfad: 'datenschutz/',
    datei: 'texte/datenschutz.md',
    absatz:
      'Die Rechner und der Set-Finder arbeiten direkt in deinem Browser. Deine Eingaben und deine Auswahl werden weder übertragen noch gespeichert. Manche Links geben eine Auswahl oder deine Eingaben in der Adresse der Seite weiter, zum Beispiel beim Wechsel der Sprache, zum Schnur-Rechner oder zum Set-Finder. Im Set-Finder kann auch deine geänderte Auswahl in der Adresse stehen. Sie werden nicht an meinen Server gesendet, können aber im Verlauf deines Browsers stehen.',
    beginn: 'Die Rechner und der Set-Finder ',
    links: [
      ['Rechner', 'rechner/'],
      ['Set-Finder', 'set-finder/'],
    ],
    saetze: [
      'Manche Links geben eine Auswahl oder deine Eingaben in der Adresse der Seite weiter, zum Beispiel beim Wechsel der Sprache, zum Schnur-Rechner oder zum Set-Finder.',
      'Im Set-Finder kann auch deine geänderte Auswahl in der Adresse stehen.',
      'Sie werden nicht an meinen Server gesendet, können aber im Verlauf deines Browsers stehen.',
    ],
    alt: [
      'Kommst du von „Nach dem Feuerkurs“',
      'Kommst du von „Nach dem Feuerkurs“ zum Set-Finder',
      'Kommst du von „Nach dem Feuerkurs“ oder von der Seite für Linkshänder zum Set-Finder',
      'Kommst du von „Nach dem Feuerkurs“ oder über einen Link mit vorgewähltem Zweck zum Set-Finder',
      'Kommst du von „Nach dem Feuerkurs“, von der Seite für Linkshänder oder über einen Link mit vorgewähltem Zweck zum Set-Finder',
      'von der Seite für Linkshänder',
      'über einen Link mit vorgewähltem Zweck',
      'steht deine Auswahl in der Adresse',
      'Sie wird nicht an meinen Server',
      '31. Dezember 2026',
    ],
    stand: 'Stand dieser Datenschutzerklärung: 2. Januar 2027.',
    kauf: 'content/blog/feuerstahl-worauf-achten.md',
  },
  en: {
    komponente: Privacy,
    pfad: 'en/privacy/',
    datei: 'texte/en/privacy.md',
    absatz:
      'The calculators and the set finder work directly in your browser. Your inputs and your choices are neither transmitted nor stored. Some links pass on a choice or your inputs in the page address, for example when you switch language or go to the cord calculator or the set finder. In the set finder, a choice you have changed can also appear in the address. These details are not sent to my server, but they can appear in your browser history.',
    beginn: 'The calculators and the set finder ',
    links: [
      ['calculators', 'en/calculators/'],
      ['set finder', 'en/set-finder/'],
    ],
    saetze: [
      'Some links pass on a choice or your inputs in the page address, for example when you switch language or go to the cord calculator or the set finder.',
      'In the set finder, a choice you have changed can also appear in the address.',
      'These details are not sent to my server, but they can appear in your browser history.',
    ],
    alt: [
      'If you come to the set finder',
      'from ‘After the fire-lighting course’ or switch language there',
      'from ‘After the fire-lighting course’ or from the page for left-handers, or switch language there',
      'from ‘After the fire-lighting course’ or through a link with a preselected purpose, or switch language there',
      'from ‘After the fire-lighting course’, from the page for left-handers or through a link with a preselected purpose, or switch language there',
      'from the page for left-handers',
      'through a link with a preselected purpose',
      'your choice is part of the page address',
      'It is not sent to my server',
      'They are not sent to my server',
      '31 December 2026',
    ],
    stand: 'This privacy policy was last updated on 2 January 2027.',
    kauf: 'content/blog-en/buying-a-ferro-rod.md',
  },
};

const ORIGIN = new URL(absoluteUrl('')).origin;
/** The content of <main> of each rendered page and its address. */
const gerendert = {} as Record<Sprache, { main: string; adresse: URL }>;
beforeAll(async () => {
  const container = await AstroContainer.create({ astroConfig: { site: ORIGIN } });
  for (const sprache of ['de', 'en'] as const) {
    const adresse = new URL(url(SEITEN[sprache].pfad), ORIGIN);
    const html = await container.renderToString(SEITEN[sprache].komponente, { request: new Request(adresse) });
    gerendert[sprache] = { main: /<main\b[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1] ?? '', adresse };
  }
});

/** The content of the paragraphs of a piece of HTML. */
const absaetze = (html: string) => [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(([, inhalt]) => inhalt);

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

describe.each(['de', 'en'] as const)('%s privacy policy: choices and inputs in the address', (sprache) => {
  const soll = SEITEN[sprache];

  it('(1) the paragraph on the calculators and the set finder says that some links pass on a choice or the inputs in the address and that in the set finder a changed choice can stand there too (2 January 2027), word for word, once, with its two links; each of its sentences once; the earlier wordings and date gone', () => {
    const { main, adresse } = gerendert[sprache];
    const treffer = absaetze(main).filter((a) => text(a).startsWith(soll.beginn));
    expect(treffer.map(text), 'the paragraph, word for word, the only one that starts like it').toEqual([soll.absatz]);
    expect(
      [...treffer[0].matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)].map(([a, inhalt]) => [
        text(inhalt),
        // relative in the Markdown source: resolved against the address of the page
        new URL(tags(a, 'a')[0].href ?? '', adresse).pathname,
      ]),
      'its links',
    ).toEqual(soll.links.map(([t, p]) => [t, url(p)]));
    const seite = text(main);
    const quelle = lesen(soll.datei);
    for (const satz of soll.saetze) {
      expect(anzahl(seite, satz), `„${satz}“ once on the page`).toBe(1);
      expect(anzahl(quelle, satz), `„${satz}“ once in ${soll.datei}`).toBe(1);
    }
    for (const alt of soll.alt) {
      expect(seite, 'an earlier wording or date, on the page').not.toContain(alt);
      expect(quelle, `an earlier wording or date, in ${soll.datei}`).not.toContain(alt);
    }
  });

  it('(2) control: the buying article links the set finder with a choice in the fragment', () => {
    expect(finderFragmente(lesen(soll.kauf)).length, `links with a choice in ${soll.kauf}`).toBeGreaterThan(0);
  });
});

describe('(2) every link to the set finder with a choice in the fragment in a Markdown source preselects a purpose and nothing else', () => {
  it('only `#zweck=` with a value the dropdown offers', () => {
    const dateien = markdownDateien();
    expect(dateien, 'the Markdown sources (control)').toEqual(
      expect.arrayContaining([SEITEN.de.datei, SEITEN.en.datei, SEITEN.de.kauf, SEITEN.en.kauf]),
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

/** The text of the paragraph right under the h2 of a piece of HTML with this text (that heading once in it), or undefined. */
const unter = (html: string, ueberschrift: string) => {
  const paare = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>\s*(?:<p\b[^>]*>([\s\S]*?)<\/p>)?/g)].filter(
    ([, h]) => text(h) === ueberschrift,
  );
  return paare.length === 1 && paare[0][2] !== undefined ? text(paare[0][2]) : undefined;
};

describe('(3) the day of „Stand“ / "Last updated": the same in both languages', () => {
  it('the German day, written out, in the English version too; not before the sentences of 2 January 2027', () => {
    const de = unter(gerendert.de.main, 'Stand');
    const m = /^Stand dieser Datenschutzerklärung: (.+)\.$/.exec(de ?? '');
    expect(m, `German, under „Stand“: ${de}`).not.toBeNull();
    const tag = standTag(m![1]);
    expect(tag, `a real day, written out: ${m![1]}`).not.toBeNull();
    expect(unter(gerendert.en.main, 'Last updated'), 'English, under "Last updated"').toBe(
      `This privacy policy was last updated on ${tag!.englisch}.`,
    );
    expect(tag!.zeit, 'not before the sentences it covers').toBeGreaterThanOrEqual(Date.UTC(2027, 0, 2));
  });

  it('the day is 2 January 2027, in both languages', () => {
    expect([unter(gerendert.de.main, 'Stand'), unter(gerendert.en.main, 'Last updated')]).toEqual([
      SEITEN.de.stand,
      SEITEN.en.stand,
    ]);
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

  it('helper: the paragraph right under a heading, only if that heading stands once and a paragraph follows it', () => {
    expect(
      [
        '<h2 id="a">Stand</h2>\n<p>Stand dieser Datenschutzerklärung: <strong>2.</strong> Januar 2027.</p>',
        '<h2>Stand</h2><p>erster</p><h2>Stand</h2><p>zweiter</p>',
        '<h2>Stand</h2><ul><li>kein Absatz</li></ul><p>später</p>',
        '<h2>Stand der Dinge</h2><p>anderes</p>',
      ].map((html) => unter(html, 'Stand')),
    ).toEqual(['Stand dieser Datenschutzerklärung: 2. Januar 2027.', undefined, undefined, undefined]);
  });
});
