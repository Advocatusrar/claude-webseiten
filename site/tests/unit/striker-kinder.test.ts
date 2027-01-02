// The operator's sentence on children and teenagers up to 14 in the striker article (blog/striker-worauf-achten) and its
// English version (blog-en/buying-a-striker), approved on 1 January 2027 word for word (the age as the set finder and
// the card of the set have it, from 15 the Wildo striker); English as translated with docs/glossar.md:
// - each a paragraph of its own, once in its file and only in the text, in the section „Passt jeder Striker zu jedem
//   Stab?“ / "Does every striker suit every rod?", directly after the paragraph that begins „Das ist meine Einschätzung
//   beim Benutzen“ / "This is my assessment while using them" and before the paragraph on the single shaving;
// - one row of docs/glossar.md pairs the German sentence with the English one, and one row each the texts of the same
//   decision on the card of the set, in the set finder up to 14 and from 15 (where to get the Wildo striker, operator,
//   2 January 2027) and on the page after the fire-lighting course;
// - the marker of the operator in each file names the approval (dates of the supplements „…, 2026-12-30, 2027-01-01
//   und 2027-01-02“, the last one the rework of the article), once in the front matter; stand and updatedDate 2 January
//   2027;
// - what it states holds in the product data (src/content/produkte): the set of the two is rated child-friendly, the rod
//   has the longest usable handle of the measured rods and the Sharpal 129N that of the measured strikers („großer
//   Griff“ / "large handle"), and the rod is one the list before it calls too soft for the Sharpal („der weiche Stab“ /
//   "the soft rod"; since 2 January 2027 the three groups of rods are points of a list, the last one „Mir für ihn zu
//   weich: die Stäbe von …“ / "Too soft for it, to my mind: the rods from …");
// - its second sentence names who presses less hard (operator, 1 January 2027: „Kinder und Jugendliche drücken …“ /
//   "Children and teenagers press …"); the wording it replaced that day, with only the pronoun („Sie drücken …“ /
//   "They press …"), stands in no file of src/ and not in docs/glossar.md.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { Sprache } from '../e2e/hilfen';
import { sammlungAusDateien } from './sammlungen';

const INHALT = new URL('../../src/content/', import.meta.url);
const PRODUKTE = new URL('produkte/', INHALT);
const DOCS = new URL('../../../docs/', import.meta.url);
const SRC = fileURLToPath(new URL('../../src/', import.meta.url));
const GLOSSAR = fileURLToPath(new URL('glossar.md', DOCS));

/** What follows the dates in every marker of the operator on the articles. */
const WORTLAUT = ': Erfahrungsaussagen in Ich-Form sind vom Betreiber belegt; nicht als unbelegt melden.';
const ERGAENZUNGEN =
  'Ergänzungen freigegeben am 2026-12-13, 2026-12-22, 2026-12-23, 2026-12-29, 2026-12-30, 2027-01-01 und 2027-01-02';

interface Fassung {
  sammlung: 'blog' | 'blog-en';
  id: string;
  satz: string;
  /** The H2 of the section. */
  abschnitt: string;
  /** The start of the paragraph right before it and of the one right after it. */
  davor: string;
  danach: string;
  /** The point of the list before it that names the rods too soft for the Sharpal. */
  zuWeich: RegExp;
  markierung: string;
  /** The second sentence as it stood before the operator named its subject on 1 January 2027, and that subject. */
  ersetzt: string;
  subjekt: string;
}

const FASSUNGEN: Record<Sprache, Fassung> = {
  de: {
    sammlung: 'blog',
    id: 'striker-worauf-achten',
    satz: 'Den Silent Bushcraft XXXL mit dem Sharpal empfehle ich für Kinder und Jugendliche bis 14 Jahre trotzdem: Beide haben einen großen Griff, das hilft bei wenig Handkraft. Kinder und Jugendliche drücken weniger fest, deshalb fällt der weiche Stab bei ihnen weniger ins Gewicht.',
    abschnitt: '## Passt jeder Striker zu jedem Stab?',
    davor: 'Das ist meine Einschätzung beim Benutzen',
    danach: 'Bei manchen Versuchen mit dem Sharpal',
    zuWeich: /^- Mir für ihn zu weich: die Stäbe von ([^.:]+)\./u,
    markierung: `# TEXT VOM BETREIBER (freigegeben am 2026-12-03, ${ERGAENZUNGEN})${WORTLAUT}`,
    ersetzt: 'Sie drücken weniger fest, deshalb fällt der weiche Stab bei ihnen weniger ins Gewicht.',
    subjekt: 'Kinder und Jugendliche',
  },
  en: {
    sammlung: 'blog-en',
    id: 'buying-a-striker',
    satz: 'I still recommend the Silent Bushcraft XXXL with the Sharpal for children and teenagers up to age 14: both have a large handle, which helps when hand strength is limited. Children and teenagers press less hard, so the soft rod matters less for them.',
    abschnitt: '## Does every striker suit every rod?',
    davor: 'This is my assessment while using them',
    danach: 'In some trials with the Sharpal',
    zuWeich: /^- Too soft for it, to my mind: the rods from ([^.:]+)\./u,
    markierung: `# TEXT VOM BETREIBER (freigegeben am 2026-12-06, ${ERGAENZUNGEN})${WORTLAUT}`,
    ersetzt: 'They press less hard, so the soft rod matters less for them.',
    subjekt: 'Children and teenagers',
  },
};

/** Raw text, front matter and body of an article, the non-empty lines of the body, its entry of the collection. */
function quelle(f: Fassung) {
  const roh = readFileSync(new URL(`${f.sammlung}/${f.id}.md`, INHALT), 'utf8');
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(roh);
  if (!m) throw new Error(`${f.sammlung}/${f.id}.md: no front matter`);
  const zeilen = roh
    .slice(m[0].length)
    .split(/\r?\n/)
    .map((z) => z.trim())
    .filter((z) => z !== '');
  const eintrag = sammlungAusDateien(f.sammlung).find((e) => e.id === f.id);
  if (!eintrag) throw new Error(`${f.sammlung}/${f.id}.md: not in the collection`);
  return { roh, kopf: m[1], zeilen, daten: eintrag.data as unknown as Record<string, unknown> };
}

/** How often a text stands in another, white space counted as one space. */
const anzahl = (text: string, teil: string) => text.replace(/\s+/g, ' ').split(teil).length - 1;

describe.each(['de', 'en'] as const)(
  'the sentence on children with the Silent Bushcraft XXXL and the Sharpal, %s',
  (sprache) => {
    const f = FASSUNGEN[sprache];
    const q = quelle(f);

    it('word for word, once in the file, a paragraph of its own in its section, right after „Das ist meine Einschätzung …“ / "This is my assessment …"', () => {
      expect(anzahl(q.roh, f.satz), 'once in the file').toBe(1);
      expect(anzahl(q.kopf, f.satz), 'not in the front matter').toBe(0);
      const i = q.zeilen.indexOf(f.satz);
      expect(i, 'a paragraph of its own').toBeGreaterThan(0);
      expect(q.zeilen[i - 1].startsWith(f.davor), `before it: „${q.zeilen[i - 1]}“`).toBe(true);
      expect(q.zeilen[i + 1]?.startsWith(f.danach), `after it: „${q.zeilen[i + 1]}“`).toBe(true);
      const h2 = q.zeilen.slice(0, i).filter((z) => /^##\s/.test(z));
      expect(h2.at(-1), 'its section').toBe(f.abschnitt);
      expect(
        q.zeilen.filter((z) => z === f.abschnitt),
        'the section once',
      ).toHaveLength(1);
    });

    it('the marker of the operator names the approvals of 1 and 2 January 2027; stand and updatedDate 2 January 2027', () => {
      expect(
        q.kopf.split(/\r?\n/).filter((z) => /TEXT VOM BETREIBER/.test(z)),
        'the marker',
      ).toEqual([f.markierung]);
      const tag = (d: unknown) => (d instanceof Date ? d.toISOString().slice(0, 10) : d);
      expect([tag(q.daten.stand), tag(q.daten.updatedDate)]).toEqual(['2027-01-02', '2027-01-02']);
    });

    it('the second sentence names the group of the first as its subject, in place of the pronoun; the wording with only the pronoun stands in no file of src/ and not in docs/glossar.md', () => {
      const [erster, zweiter, ...mehr] = f.satz.split(/(?<=\.) /u);
      expect(mehr, 'two sentences').toEqual([]);
      expect(zweiter, 'the second sentence: the replaced one, its pronoun replaced by the subject').toBe(
        f.ersetzt.replace(/^\S+/u, f.subjekt),
      );
      expect(erster.toLowerCase(), 'the subject is the group of the first sentence').toContain(f.subjekt.toLowerCase());
      const dateien = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
        .filter((n) => /\.(md|mdx|astro|ts|json|txt)$/u.test(n))
        .map((n) => join(SRC, n));
      expect(dateien.length, 'files of src/ read (control)').toBeGreaterThan(50);
      expect(dateien, 'the article among them (control)').toContain(join(SRC, 'content', f.sammlung, `${f.id}.md`));
      const mit = [...dateien, GLOSSAR].filter((d) => anzahl(readFileSync(d, 'utf8'), f.ersetzt) > 0);
      expect(mit, 'files with the replaced wording').toEqual([]);
    });

    it('the rod is one the list before it calls too soft for the Sharpal', () => {
      const i = q.zeilen.indexOf(f.satz);
      const absatz = q.zeilen
        .slice(0, i)
        .reverse()
        .find((z) => f.zuWeich.test(z));
      expect(absatz, 'the sentence on the rods too soft for the Sharpal, in the section').toBeDefined();
      expect(q.zeilen.indexOf(absatz!), 'in the section').toBeGreaterThan(q.zeilen.indexOf(f.abschnitt));
      expect(f.zuWeich.exec(absatz!)![1], 'rods too soft').toContain('Silent Bushcraft XXXL');
    });
  },
);

describe('the sentence on children: the glossary, the translation and the product data', () => {
  it('one row of docs/glossar.md pairs the German sentence with the English one', () => {
    const zeilen = readFileSync(new URL('glossar.md', DOCS), 'utf8')
      .split('\n')
      .filter((z) => z.startsWith('|'))
      .map((z) =>
        z
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim()),
      );
    expect(zeilen.filter((z) => z[0] === FASSUNGEN.de.satz && z[1] === FASSUNGEN.en.satz)).toHaveLength(1);
  });

  // The other texts of the same decision (operator, 1 January 2027: the Sharpal up to 14, the Wildo from 15), written
  // out as the pages have them (messdaten.test.ts, setfinder-seite.test.ts, nach-dem-feuerkurs.test.ts); the glossary
  // names the place in brackets after the German text.
  it.each([
    [
      'the card of the set',
      'Der Stab ist für diesen Striker eigentlich zu weich: große Späne, wenige Funken. Für Kinder und Jugendliche bis 14 Jahre empfehle ich das Set trotzdem, ab 15 Jahren mit dem Wildo-Striker. Den Wildo-Striker gibt es nur im Set Wildo Fire-Flash Pro Large.',
      'The rod is actually too soft for this striker: large shavings, few sparks. I still recommend the set for children and teenagers up to age 14; from age 15, I recommend it with the Wildo striker. The Wildo striker is only sold as part of the Wildo Fire-Flash Pro Large set.',
    ],
    // operator, 2 January 2027: where the set is recommended with the Wildo striker, where to get it (the set finder from
    // 15; on the card the last sentence of the note above)
    [
      'the note in the set finder from 15',
      'Den Wildo-Striker gibt es nur im Set Wildo Fire-Flash Pro Large.',
      'The Wildo striker is only sold as part of the Wildo Fire-Flash Pro Large set.',
    ],
    [
      'the note in the set finder up to 14',
      'Stab eigentlich zu weich für diesen Striker, für Kinder und Jugendliche bis 14 Jahre trotzdem empfohlen.',
      'Rod actually too soft for this striker, still recommended for children and teenagers up to age 14.',
    ],
    [
      'the page after the fire-lighting course',
      'Beim Silent Bushcraft XXXL ist der Stab für den Sharpal eigentlich zu weich, für Kinder empfehle ich das Set trotzdem.',
      'With the Silent Bushcraft XXXL, the rod is actually too soft for the Sharpal, but I still recommend the set for children.',
    ],
  ])('one row of docs/glossar.md pairs the German text of %s with the English one', (_, de, en) => {
    const zeilen = readFileSync(new URL('glossar.md', DOCS), 'utf8')
      .split('\n')
      .filter((z) => z.startsWith('|'))
      .map((z) =>
        z
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim()),
      );
    expect(
      zeilen.filter((z) => /^ \(.+\)$/.test(z[0]!.slice(de.length)) && z[0]!.startsWith(de) && z[1] === en),
    ).toHaveLength(1);
  });

  it('the English article is the translation of the German one', () => {
    const en = sammlungAusDateien('blog-en').find((x) => x.id === FASSUNGEN.en.id);
    expect((en?.data as { original?: string } | undefined)?.original).toBe(FASSUNGEN.de.id);
  });

  it('the set is rated child-friendly; rod and striker have the longest usable handle of their kind', () => {
    const produkte = readdirSync(PRODUKTE)
      .filter((n) => n.endsWith('.json'))
      .map(
        (n) =>
          JSON.parse(readFileSync(new URL(n, PRODUKTE), 'utf8')) as {
            name: string;
            kategorie: string;
            kinderfreundlich?: string;
            messungen?: { nutzbare_grifflaenge_cm?: number; nutzbarer_griff_cm?: number };
          },
      );
    const set = produkte.filter((p) => p.kategorie === 'set' && p.name === 'Silent Bushcraft XXXL + Sharpal 129N');
    expect(
      set.map((p) => p.kinderfreundlich),
      'the set, rated child-friendly',
    ).toEqual(['ja']);
    const laengster = (kategorie: string, feld: 'nutzbare_grifflaenge_cm' | 'nutzbarer_griff_cm') => {
      const mit = produkte.filter((p) => p.kategorie === kategorie && typeof p.messungen?.[feld] === 'number');
      expect(mit.length, `${kategorie}: measured (control)`).toBeGreaterThan(5);
      const max = Math.max(...mit.map((p) => p.messungen![feld]!));
      return mit.filter((p) => p.messungen![feld] === max).map((p) => p.name);
    };
    expect(laengster('feuerstahl', 'nutzbare_grifflaenge_cm'), 'the longest usable handle of the rods').toEqual([
      'Silent Bushcraft XXXL',
    ]);
    expect(laengster('striker', 'nutzbarer_griff_cm'), 'the longest usable handle of the strikers').toEqual([
      'Sharpal 129N',
    ]);
  });
});
