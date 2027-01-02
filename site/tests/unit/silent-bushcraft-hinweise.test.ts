// The operator's answers of 1 January 2027 on the Silent Bushcraft XXXL in two articles and their English versions
// (German word for word as approved, English as translated with docs/glossar.md), in the source files:
// (1) the article on paracord and shock cord (blog/verbindung-shockcord-worauf-achten, blog-en/paracord-or-shock-cord):
//     in the section „Profitipps“ / "Pro tips", the item on the long striker handle ends with the sentence on the
//     exception for children, directly after „Bei mir sind das Ours Furtif XL, Exotac polySTRIKER XL und Silent
//     Bushcraft XXXL.“ / "In my case, these are …"; the whole item word for word, between its unchanged neighbours; the
//     sentence once in the file and not in the front matter;
// (2) its link „Ausnahme“ / "exception" resolved against the article's own address: a published article of the same
//     language (the English one the translation of the German target), a heading with that id once in it, the H2
//     „Passt jeder Striker zu jedem Stab?“ / "Does every striker suit every rod?", and in that section the operator's
//     recommendation of the Silent Bushcraft XXXL for children (what the exception refers to; its wording:
//     striker-kinder.test.ts);
// (3) the article on children (blog/feuerstahl-mit-kindern, blog-en/ferro-rods-with-children): in the table of the
//     section „Welcher Feuerstahl passt zu einer Kinderhand?“ / "Which ferro rod suits a child’s hand?", the row
//     „Verbindung“ / "Tether", its last row, has the sentence on the missing hole directly after „Eine Schnur zwischen
//     Stab und Striker.“ / "A cord between rod and striker." in its second cell; the third cell and the other rows
//     unchanged; the sentence once in the file and not in the front matter;
// (4) what it states holds in the product data (src/content/produkte): the rod of the set Silent Bushcraft XXXL +
//     Sharpal 129N has no hole (no `loch_mm`, no paracord on it, its note says so), the set has no cord
//     (`schnurmessung: keine-schnur`); it is the only set whose rod has no hole, so the row names every set this
//     applies to; the set is rated child-friendly;
// (5) stand and updatedDate 1 January 2027 in the articles on children; in both articles on paracord 2 January 2027
//     (two changes of that day: the operator's confirmation that the holes of the table are his own measurements, and
//     his approval of the sentence on the comparison at the end of „Fazit“, links-naechste-seite.test.ts) and their
//     marker of the operator with the dates of his approvals and changes („Änderungen freigegeben am 2026-12-28,
//     2027-01-01 und 2027-01-02“), once, in the front matter only, the fields read as before; the articles on children
//     without a marker (none was approved for them);
// (6) one row of docs/glossar.md pairs each German sentence (link words without the target) with its English one.
// The delivered pages: sprachen.spec.ts, ich-form.spec.ts, technik.spec.ts, tabellen-anzeige.spec.ts; the link and its
// anchor in the build: scripts/check-site.mjs (npm test); the links of the Markdown versions: email.spec.ts.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Sprache } from '../e2e/hilfen';
import { abschnitte, anker, punkte } from './abschnitte';
import { sammlungAusDateien, type Sammlung } from './sammlungen';

const INHALT = new URL('../../src/content/', import.meta.url);
const PRODUKTE = new URL('produkte/', INHALT);
const DOCS = new URL('../../../docs/', import.meta.url);

const SET = 'set-silent-bushcraft-xxxl-sharpal-129n';
const NAME = 'Silent Bushcraft XXXL';
const MARKIERUNG =
  '# TEXT VOM BETREIBER (freigegeben am 2026-12-27, Änderungen freigegeben am 2026-12-28, 2027-01-01 und 2027-01-02): Erfahrungsaussagen in Ich-Form sind vom Betreiber belegt; nicht als unbelegt melden.';

interface Schnur {
  sammlung: Sammlung;
  id: string;
  titel: string;
  pfad: string;
  abschnitt: string;
  /** The whole item, word for word (Markdown). */
  punkt: string;
  /** The sentence it had at its end before, and the new sentence (Markdown, with its link). */
  davorSatz: string;
  satz: string;
  /** The item before it and the start of the one after it. */
  davor: string;
  danach: string;
  link: { text: string; ziel: string };
  /** The target of the link: the address pattern of the language, its H2 and the start of the sentence on children. */
  adresse: RegExp;
  zielH2: string;
  kinder: string;
}

const SCHNUR: Record<Sprache, Schnur> = {
  de: {
    sammlung: 'blog',
    id: 'verbindung-shockcord-worauf-achten',
    titel: 'Paracord oder Shockcord am Feuerstarter?',
    pfad: '/blog/verbindung-shockcord-worauf-achten/',
    abschnitt: 'Profitipps',
    punkt:
      '- Ein langer Strikergriff spart Schnur. Mit dem Sharpal 129N reichten 50 cm Schlaufenlänge rechnerisch bei allen 60 Zügen. Für sehr weiche Stäbe passt er nach meiner Einschätzung aber nicht. Bei mir sind das Ours Furtif XL, Exotac polySTRIKER XL und Silent Bushcraft XXXL. Beim Silent Bushcraft XXXL mache ich für Kinder eine [Ausnahme](../striker-worauf-achten/#passt-jeder-striker-zu-jedem-stab).',
    davorSatz: 'Bei mir sind das Ours Furtif XL, Exotac polySTRIKER XL und Silent Bushcraft XXXL.',
    satz: 'Beim Silent Bushcraft XXXL mache ich für Kinder eine [Ausnahme](../striker-worauf-achten/#passt-jeder-striker-zu-jedem-stab).',
    davor: '- Ich persönlich empfehle die Pullback-Technik zum Anzünden.',
    danach: '- Alternative zu Shockcord:',
    link: { text: 'Ausnahme', ziel: '../striker-worauf-achten/#passt-jeder-striker-zu-jedem-stab' },
    adresse: /^\/blog\/([^/]+)\/$/,
    zielH2: 'Passt jeder Striker zu jedem Stab?',
    kinder: 'Den Silent Bushcraft XXXL mit dem Sharpal empfehle ich für Kinder und Jugendliche bis 14 Jahre trotzdem',
  },
  en: {
    sammlung: 'blog-en',
    id: 'paracord-or-shock-cord',
    titel: 'Paracord or shock cord on a fire starter?',
    pfad: '/en/blog/paracord-or-shock-cord/',
    abschnitt: 'Pro tips',
    punkt:
      '- A long striker handle saves cord. With the Sharpal 129N, a loop length of 50 cm was enough on paper for all 60 strikes. In my assessment, however, the Sharpal does not suit very soft rods. In my case, these are the Ours Furtif XL, Exotac polySTRIKER XL and Silent Bushcraft XXXL. For children, I make an [exception](../buying-a-striker/#does-every-striker-suit-every-rod) with the Silent Bushcraft XXXL.',
    davorSatz: 'In my case, these are the Ours Furtif XL, Exotac polySTRIKER XL and Silent Bushcraft XXXL.',
    satz: 'For children, I make an [exception](../buying-a-striker/#does-every-striker-suit-every-rod) with the Silent Bushcraft XXXL.',
    davor: '- Personally, I recommend the pull-back technique for lighting a fire.',
    danach: '- An alternative to shock cord:',
    link: { text: 'exception', ziel: '../buying-a-striker/#does-every-striker-suit-every-rod' },
    adresse: /^\/en\/blog\/([^/]+)\/$/,
    zielH2: 'Does every striker suit every rod?',
    kinder: 'I still recommend the Silent Bushcraft XXXL with the Sharpal for children and teenagers up to age 14',
  },
};

interface Kinder {
  sammlung: Sammlung;
  id: string;
  abschnitt: string;
  /** The row word for word, the first cells of the table in order, the start of its second cell, the new sentence. */
  zeile: string;
  erste: string[];
  anfang: string;
  satz: string;
}

const KINDER: Record<Sprache, Kinder> = {
  de: {
    sammlung: 'blog',
    id: 'feuerstahl-mit-kindern',
    abschnitt: 'Welcher Feuerstahl passt zu einer Kinderhand?',
    zeile:
      '| Verbindung | Eine Schnur zwischen Stab und Striker. Beim Silent Bushcraft XXXL geht das nicht, der Stab hat kein Loch dafür. | Kleine Teile gehen draußen schnell verloren. |',
    erste: ['Eigenschaft', '---', 'Griff', 'Striker', 'Verbindung'],
    anfang: 'Eine Schnur zwischen Stab und Striker.',
    satz: 'Beim Silent Bushcraft XXXL geht das nicht, der Stab hat kein Loch dafür.',
  },
  en: {
    sammlung: 'blog-en',
    id: 'ferro-rods-with-children',
    abschnitt: 'Which ferro rod suits a child’s hand?',
    zeile:
      '| Tether | A cord between rod and striker. This is not possible with the Silent Bushcraft XXXL, because its rod has no hole for it. | Small parts are quickly lost outdoors. |',
    erste: ['Feature', '---', 'Handle', 'Striker', 'Tether'],
    anfang: 'A cord between rod and striker.',
    satz: 'This is not possible with the Silent Bushcraft XXXL, because its rod has no hole for it.',
  },
};

/** Raw text, front matter, body and the entry of the collection of an article. */
function quelle(sammlung: Sammlung, id: string) {
  const eintrag = sammlungAusDateien(sammlung).find((e) => e.id === id);
  if (!eintrag) throw new Error(`src/content/${sammlung}/${id}.md: not in the collection`);
  const roh = readFileSync(new URL(`../../${eintrag.filePath}`, import.meta.url), 'utf8');
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(roh);
  if (!m) throw new Error(`${eintrag.filePath}: no front matter`);
  return {
    roh,
    kopf: m[1],
    body: eintrag.body ?? '',
    daten: eintrag.data as unknown as Record<string, unknown>,
    datei: eintrag.filePath,
  };
}

/** How often `teil` stands in `text`, white space counted as one space. */
const anzahl = (text: string, teil: string) => text.replace(/\s+/g, ' ').split(teil).length - 1;
/** Markdown as read: the words of its links, without the target. */
const ohneLinks = (md: string) => md.replace(/\[([^\]\n]+)\]\([^)\s]+\)/g, '$1');
/** Links of a Markdown text: their words and targets. */
const links = (md: string) => [...md.matchAll(/\[([^\]\n]+)\]\(([^)\s]+)\)/g)].map((m) => ({ text: m[1], ziel: m[2] }));
const tag = (d: unknown) => (d instanceof Date ? d.toISOString().slice(0, 10) : d);

describe.each(['de', 'en'] as const)('the exception for children in the article on paracord, %s', (sprache) => {
  const f = SCHNUR[sprache];
  const q = quelle(f.sammlung, f.id);

  it(`the item on the long striker handle in „${f.abschnitt}“ word for word, the sentence at its end right after the rods too soft for the Sharpal, between its unchanged neighbours`, () => {
    const teil = abschnitte(q.body).filter((a) => a.titel === f.abschnitt);
    expect(teil, `## ${f.abschnitt}`).toHaveLength(1);
    const liste = punkte(teil[0]!.text);
    const i = liste.findIndex((p) => p.includes(f.satz));
    expect(i, `the item with „${f.satz}“`).toBeGreaterThan(0);
    expect(
      liste.filter((p) => p.includes(f.satz)),
      'one item',
    ).toHaveLength(1);
    expect(liste[i], 'the item').toBe(f.punkt);
    expect(liste[i]!.endsWith(`${f.davorSatz} ${f.satz}`), 'at its end, right after the rods too soft').toBe(true);
    expect(liste[i - 1], 'the item before it').toBe(f.davor);
    expect(liste[i + 1]?.startsWith(f.danach), `the item after it: „${liste[i + 1]}“`).toBe(true);
    expect(anzahl(q.roh, f.satz), 'once in the file').toBe(1);
    expect(anzahl(q.kopf, ohneLinks(f.satz)), 'not in the front matter').toBe(0);
  });

  it(`its link „${f.link.text}“ goes to the H2 „${f.zielH2}“ of a published article of the language, whose section recommends the ${NAME} for children`, () => {
    expect(links(f.satz), 'the link of the sentence').toEqual([f.link]);
    const ziel = new URL(f.link.ziel, `https://www.example.org${f.pfad}`);
    const id = f.adresse.exec(ziel.pathname)?.[1];
    expect(id, `${ziel.pathname}: an article of the language`).toBeDefined();
    const artikel = quelle(f.sammlung, id!);
    expect(artikel.daten.draft ?? false, `${artikel.datei}: published`).toBe(false);
    const fragment = ziel.hash.slice(1);
    const ueberschriften = artikel.body
      .split(/\r?\n/)
      .filter((z) => /^#{2,6}\s/.test(z))
      .filter((z) => anker(z.replace(/^#+\s+/, '').trim()) === fragment);
    expect(ueberschriften, `${artikel.datei}: headings with the id ${fragment}`).toEqual([`## ${f.zielH2}`]);
    const abschnitt = abschnitte(artikel.body).filter((a) => a.titel === f.zielH2);
    expect(abschnitt, `${artikel.datei}: ## ${f.zielH2}`).toHaveLength(1);
    expect(
      abschnitt[0]!.text.split(/\r?\n/).filter((z) => z.startsWith(f.kinder)),
      `${artikel.datei}: the recommendation for children in the section`,
    ).toHaveLength(1);
    if (sprache === 'en') {
      const de = new URL(SCHNUR.de.link.ziel, `https://www.example.org${SCHNUR.de.pfad}`);
      expect(artikel.daten.original, 'the English target translates the German one').toBe(
        SCHNUR.de.adresse.exec(de.pathname)?.[1],
      );
      expect(q.daten.original, 'the English article translates the German one').toBe(SCHNUR.de.id);
    }
  });

  it('the marker of the operator names the approvals of 28 December 2026, 1 and 2 January 2027, once, in the front matter only; stand and updatedDate 2 January 2027', () => {
    expect(
      q.kopf.split(/\r?\n/).filter((z) => /TEXT VOM BETREIBER/.test(z)),
      'the marker',
    ).toEqual([MARKIERUNG]);
    expect(q.roh.split('TEXT VOM BETREIBER').length - 1, 'once in the file').toBe(1);
    expect([q.daten.title, q.daten.draft ?? false], 'the fields as before').toEqual([f.titel, false]);
    expect([tag(q.daten.stand), tag(q.daten.updatedDate)]).toEqual(['2027-01-02', '2027-01-02']);
  });
});

describe.each(['de', 'en'] as const)('the missing hole in the table of the article on children, %s', (sprache) => {
  const f = KINDER[sprache];
  const q = quelle(f.sammlung, f.id);

  it(`the row „${f.erste.at(-1)}“ word for word, the last row of the table in „${f.abschnitt}“, the sentence right after „${f.anfang}“`, () => {
    const teil = abschnitte(q.body).filter((a) => a.titel === f.abschnitt);
    expect(teil, `## ${f.abschnitt}`).toHaveLength(1);
    const zeilen = teil[0]!.text.split(/\r?\n/).map((z) => z.trim());
    const tabellen = zeilen.filter((z) => z.startsWith('|'));
    expect(
      tabellen.map((z) => z.split('|')[1]!.trim()),
      'the first cells of the table in its section',
    ).toEqual(f.erste);
    expect(tabellen.at(-1), 'the last row').toBe(f.zeile);
    const zellen = f.zeile
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());
    expect(zellen[1], 'its second cell').toBe(`${f.anfang} ${f.satz}`);
    expect(anzahl(q.roh, f.satz), 'once in the file').toBe(1);
    expect(anzahl(q.kopf, f.satz), 'not in the front matter').toBe(0);
  });

  it('stand and updatedDate 1 January 2027; no marker of the operator', () => {
    expect([tag(q.daten.stand), tag(q.daten.updatedDate)]).toEqual(['2027-01-01', '2027-01-01']);
    expect(q.roh, 'no marker').not.toContain('TEXT VOM BETREIBER');
  });
});

describe('the Silent Bushcraft XXXL: the product data and docs/glossar.md', () => {
  interface Produkt {
    name: string;
    kategorie: string;
    kinderfreundlich?: string;
    messungen?: Record<string, unknown>;
  }
  const produkte = new Map(
    readdirSync(PRODUKTE)
      .filter((n) => n.endsWith('.json') && !n.startsWith('_'))
      .map((n) => [n.replace(/\.json$/, ''), JSON.parse(readFileSync(new URL(n, PRODUKTE), 'utf8')) as Produkt]),
  );
  const sets = [...produkte].filter(([, p]) => p.kategorie === 'set');
  const stabVon = (p: Produkt) => produkte.get(String(p.messungen?.stab));

  it(`no hole on the rod of ${SET}, no cord in the set; the only set whose rod has no hole; rated child-friendly`, () => {
    const set = produkte.get(SET);
    expect(set, SET).toBeDefined();
    const stab = stabVon(set!);
    expect(stab?.name, 'its rod, under the name in the sentences').toBe(NAME);
    const m = stab!.messungen!;
    expect(
      { loch: m.loch_mm, paracord: [m.paracord_min_cm, m.paracord_max_cm] },
      'the rod: no hole, no paracord on it',
    ).toEqual({ loch: undefined, paracord: [0, 0] });
    expect([m.notiz, m.notiz_en], 'the note on the rod').toEqual([
      expect.stringContaining('Kein Schnurloch'),
      expect.stringContaining('No cord hole'),
    ]);
    expect(set!.messungen?.schnurmessung, 'the set: no cord').toBe('keine-schnur');
    expect(set!.kinderfreundlich, 'rated child-friendly').toBe('ja');
    // every other measured set has a rod with a hole, so the row names every set this applies to
    const mitStab = sets.filter(([, p]) => stabVon(p) !== undefined);
    expect(mitStab.length, 'sets with a measured rod (control)').toBeGreaterThan(10);
    expect(
      mitStab.filter(([, p]) => typeof stabVon(p)!.messungen?.loch_mm !== 'number').map(([id]) => id),
      'sets whose rod has no hole',
    ).toEqual([SET]);
    expect(
      sets.filter(([, p]) => p.messungen?.schnurmessung === 'keine-schnur').map(([id]) => id),
      'sets without a cord',
    ).toEqual([SET]);
  });

  it.each([
    [ohneLinks(SCHNUR.de.satz), ohneLinks(SCHNUR.en.satz)],
    [KINDER.de.satz, KINDER.en.satz],
  ])('„%s“ / "%s": one row of docs/glossar.md pairs them', (deutsch, englisch) => {
    const zeilen = readFileSync(new URL('glossar.md', DOCS), 'utf8')
      .split('\n')
      .filter((z) => z.startsWith('|'))
      .map((z) =>
        z
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim()),
      );
    expect(zeilen.filter((z) => z[0] === deutsch && z[1] === englisch)).toHaveLength(1);
  });
});
