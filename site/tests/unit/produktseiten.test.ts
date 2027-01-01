// Product pages of single sets (src/lib/produktseiten.ts, commit eaa30a6 and the fix round after it): which sets have
// one, and the pairs of German and English pages.
// - produktseitenPaareAus(): each English text with the German text it names in `original`, in the order of the English
//   texts; a German text without translation has no pair; an English text whose original is no German text, one about
//   another set than its original, and two English texts for one original throw with a message naming them.
// - Through getCollection (astro:content mocked with the source files, produktquellen.ts, or with synthetic texts):
//   produktseitenPaare() and produktseitenPfade() give the pairs (paths written out: vergleichstest/<id>/ <->
//   en/comparison/<id>/), the same the browser tests read from the files (tests/e2e/produktquellen.ts);
//   produktseitenAdressen() and produktseitenNamen() give per language set id -> path and set id -> name of the text, a
//   set with a German text only is in the German lists only; weitereSeiten() (src/lib/artikelpaare.ts) adds the pairs
//   of product pages to those of articles and target groups, so Base.astro and the Markdown links know them.
// - The real product texts: the English one keeps the numbers, dates, sources and ids of its German original (set,
//   noindex, assessment, test sample, alternatives, further reading, source address and retrieval date, as many
//   manufacturer claims, a classification on the same claims with the same article); both released by the operator on 13 December 2026, written in both files (`noindex: false`;
//   the schema's default is noindex, tests/unit/produktseite-layout.test.ts); the English strengths and weaknesses have as many points as the German ones, each with the same numbers
//   (decimal comma or point) and as many links; each is about a set with measurements, its alternatives are other
//   measured sets, its assessment compares as many sets as are measured and its place is one of them;
//   the changes the operator released on 18 December 2026 stand in both texts of the Beast 8: no sentence on the
//   striker in the intro, the strength on the striker „Stabiler Striker …“ / "Sturdy striker …" and the word
//   „stabil“ / "sturdy" nowhere else in the text, „viele Stäbe“ / "many rods" at both places instead of „die meisten
//   Stäbe“ / "most rods" (the classification of the strikes and further reading as rendered:
//   tests/unit/produktseite-layout.test.ts); the addition the operator released on 24 December 2026: the strength on
//   the striker names the shorter edge as the one for left-handers, word for word, and no other strength or weakness
//   names that edge; the operator's verdict of 30 December 2026 (rank 2 of 13 in both texts); the changes released on
//   1 January 2027, written out in both languages: the first sentence of the intro, „Nach meinem Eindruck“ / "My
//   impression" on the gloves in the strength and in the text (no statement on gloves without it), a weakness on the
//   original cord with the numbers of the cord article (2,5 bis 9 cm / 2.5 to 9 cm, there to 9,0 / 9.0) and its one link
//   to the cord calculator there, whose anchor exists; `stand` 2027-01-01, the day of those changes.
// The delivered pages: tests/e2e/produktseite.spec.ts; the language rules for the pairs: tests/e2e/sprachen.spec.ts.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Produkttext, ProdukttextEn } from '../../src/lib/produktseiten';
import {
  produktseitenAdressen,
  produktseitenNamen,
  produktseitenPaare,
  produktseitenPaareAus,
  produktseitenPfade,
} from '../../src/lib/produktseiten';
import { weitereSeiten } from '../../src/lib/artikelpaare';
import { messdaten } from '../../src/lib/messdaten';
import { paareAusSammlungen } from '../e2e/artikelquellen';
import { produktPaareAusQuellen, produkttexteAusQuellen } from '../e2e/produktquellen';
import { produkteAusDateien, produkttexteAusDateien } from './produktquellen';

/** What getCollection gives for the product texts: the source files, or what a test sets (reset after each test). */
const stand = vi.hoisted(() => ({
  texte: undefined as Partial<Record<'produkttexte' | 'produkttexte-en', readonly unknown[]>> | undefined,
}));

vi.mock('astro:content', async (original) => {
  const { sammlungAusDateien } = await import('./sammlungen');
  const { produkttexteAusDateien: texteAusDateien } = await import('./produktquellen');
  return {
    ...(await original<typeof import('astro:content')>()),
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: readonly unknown[] =
        name === 'blog' || name === 'blog-en'
          ? sammlungAusDateien(name)
          : name === 'produkttexte' || name === 'produkttexte-en'
            ? stand.texte
              ? (stand.texte[name] ?? [])
              : texteAusDateien(name)
            : [];
      return eintraege.filter((e) => !filter || filter(e));
    },
  };
});

afterEach(() => {
  stand.texte = undefined;
});

/** A product text as getCollection gives it, with the fields produktseiten.ts reads. */
function text(id: string, produkt: string, name = `Name ${id}`): Produkttext {
  return { id, collection: 'produkttexte', data: { produkt: { id: produkt, collection: 'produkte' }, name } } as never;
}
function textEn(id: string, produkt: string, original: string, name = `Name ${id}`): ProdukttextEn {
  return {
    id,
    collection: 'produkttexte-en',
    data: { produkt: { id: produkt, collection: 'produkte' }, name, original },
  } as never;
}

describe('produktseitenPaareAus()', () => {
  it('pairs each English text with its original, in the order of the English texts; a German text without translation has no pair', () => {
    const de = [text('a-de', 'set-a'), text('b-de', 'set-b'), text('c-de', 'set-c')];
    const en = [textEn('c-en', 'set-c', 'c-de'), textEn('a-en', 'set-a', 'a-de')];
    const paare = produktseitenPaareAus(de, en);
    expect(paare.map((p) => [p.de.id, p.en.id])).toEqual([
      ['c-de', 'c-en'],
      ['a-de', 'a-en'],
    ]);
    expect(paare[0].de).toBe(de[2]);
    expect(paare[0].en).toBe(en[0]);
    expect(produktseitenPaareAus(de, [])).toEqual([]);
    expect(produktseitenPaareAus([], [])).toEqual([]);
  });

  it('throws for an English text without its original, about another set, or a second translation of one original', () => {
    const de = [text('a-de', 'set-a'), text('b-de', 'set-b')];
    expect(() => produktseitenPaareAus(de, [textEn('x-en', 'set-a', 'fehlt')])).toThrow(
      /"x-en".*original "fehlt" is not a German product text/,
    );
    expect(() => produktseitenPaareAus(de, [textEn('b-en', 'set-a', 'b-de')])).toThrow(
      /"b-en" is about "set-a", its original "b-de" about "set-b"/,
    );
    expect(() =>
      produktseitenPaareAus(de, [textEn('a-en', 'set-a', 'a-de'), textEn('a-en-2', 'set-a', 'a-de')]),
    ).toThrow(/"a-en" and "a-en-2" both translate "a-de"/);
  });
});

describe('through the collections', () => {
  it('the real texts: one pair, the Beast 8, with its paths, addresses and names in both languages', async () => {
    const paare = await produktseitenPaare();
    expect(paare.map((p) => [p.de.id, p.en.id])).toEqual([
      ['forest-fundamentals-beast-8-zoll', 'forest-fundamentals-beast-8'],
    ]);
    const pfade = await produktseitenPfade();
    expect(pfade).toEqual([
      { de: 'vergleichstest/forest-fundamentals-beast-8-zoll/', en: 'en/comparison/forest-fundamentals-beast-8/' },
    ]);
    // the browser tests read the same pairs from the files
    expect(pfade).toEqual(produktPaareAusQuellen());
    const set = 'set-forest-fundamentals-beast-8-zoll';
    expect(await produktseitenAdressen('de')).toEqual({ [set]: 'vergleichstest/forest-fundamentals-beast-8-zoll/' });
    expect(await produktseitenAdressen('en')).toEqual({ [set]: 'en/comparison/forest-fundamentals-beast-8/' });
    expect(await produktseitenNamen('de')).toEqual({ [set]: 'Forest Fundamentals Beast 8' });
    expect(await produktseitenNamen('en')).toEqual({ [set]: 'Forest Fundamentals Beast 8' });
  });

  it('a set with a German text only: in the German address and name lists, in no pair and in no English list', async () => {
    stand.texte = {
      produkttexte: [text('a-de', 'set-a', 'A deutsch'), text('b-de', 'set-b', 'B deutsch')],
      'produkttexte-en': [textEn('a-en', 'set-a', 'a-de', 'A English')],
    };
    expect(await produktseitenPfade()).toEqual([{ de: 'vergleichstest/a-de/', en: 'en/comparison/a-en/' }]);
    expect(await produktseitenAdressen('de')).toEqual({
      'set-a': 'vergleichstest/a-de/',
      'set-b': 'vergleichstest/b-de/',
    });
    expect(await produktseitenAdressen('en')).toEqual({ 'set-a': 'en/comparison/a-en/' });
    expect(await produktseitenNamen('de')).toEqual({ 'set-a': 'A deutsch', 'set-b': 'B deutsch' });
    expect(await produktseitenNamen('en')).toEqual({ 'set-a': 'A English' });
  });

  it('weitereSeiten() adds the pairs of product pages to those of articles and target groups', async () => {
    const artikel = paareAusSammlungen();
    expect(artikel.length).toBeGreaterThan(0);
    const nachDe = (p: { de: string }, q: { de: string }) => p.de.localeCompare(q.de);
    expect([...(await weitereSeiten()).paare].sort(nachDe)).toEqual(
      [
        ...artikel,
        { de: 'vergleichstest/forest-fundamentals-beast-8-zoll/', en: 'en/comparison/forest-fundamentals-beast-8/' },
      ].sort(nachDe),
    );
    stand.texte = { produkttexte: [], 'produkttexte-en': [] };
    expect([...(await weitereSeiten()).paare].sort(nachDe)).toEqual([...artikel].sort(nachDe));
  });
});

describe('the real product texts', () => {
  const de = produkttexteAusDateien('produkttexte');
  const en = produkttexteAusDateien('produkttexte-en');
  const { sets } = messdaten(produkteAusDateien(), 'de');

  it('the English text keeps the numbers, dates, sources and ids of its original', () => {
    expect(en.length).toBeGreaterThan(0);
    for (const e of en) {
      const d = de.find((x) => x.id === (e.data as { original: string }).original);
      expect(d, e.id).toBeDefined();
      const fest = (t: typeof e) => ({
        produkt: t.data.produkt.id,
        stand: t.data.stand,
        noindex: t.data.noindex,
        einschaetzung: t.data.einschaetzung,
        testmuster: t.data.testmuster,
        alternativen: t.data.alternativen.map((a) => a.produkt.id),
        weiterfuehrend: t.data.weiterfuehrend,
        quelle: { url: t.data.hersteller.quelle.url, abgerufen: t.data.hersteller.quelle.abgerufen },
        angaben: t.data.hersteller.angaben.length,
        // which claims carry a classification, and the German id of the article it links (the anchor is in the language)
        einordnungen: t.data.hersteller.angaben.map((a) => a.einordnung?.artikel ?? null),
      });
      expect(fest(e), e.id).toEqual(fest(d!));
    }
  });

  it('the English strengths and weaknesses: as many points as the original, in each the same numbers and as many links', () => {
    // a number as written: German decimal comma, English decimal point
    const zahlen = (punkt: string) => (punkt.match(/\d+(?:[.,]\d+)?/g) ?? []).map((z) => z.replace(',', '.'));
    const links = (punkt: string) => (punkt.match(/\[[^\]]+\]\([^)]+\)/g) ?? []).length;
    const punkte = (t: (typeof en)[number]) =>
      (['vorteile', 'nachteile'] as const).map((feld) =>
        t.data[feld].map((punkt) => ({ zahlen: zahlen(punkt), links: links(punkt) })),
      );
    for (const e of en) {
      const d = de.find((x) => x.id === (e.data as { original: string }).original)!;
      expect(d.data.vorteile.length + d.data.nachteile.length, `${d.id}: points (control)`).toBeGreaterThan(0);
      expect(punkte(e), e.id).toEqual(punkte(d));
    }
  });

  it('both released, written in the file; about a measured set; alternatives measured; the assessment compares all measured sets', () => {
    const roh = [...produkttexteAusQuellen('de'), ...produkttexteAusQuellen('en')];
    expect(roh.map((t) => [t.pfad, t.daten.noindex, t.noindex])).toEqual([
      ['vergleichstest/forest-fundamentals-beast-8-zoll/', false, false],
      ['en/comparison/forest-fundamentals-beast-8/', false, false],
    ]);
    for (const t of [...de, ...en]) {
      expect(t.data.noindex, `${t.id}: noindex`).toBe(false);
      expect(
        sets.map((s) => s.id),
        `${t.id}: set`,
      ).toContain(t.data.produkt.id);
      for (const a of t.data.alternativen) {
        expect(
          sets.map((s) => s.id),
          `${t.id}: alternative ${a.produkt.id}`,
        ).toContain(a.produkt.id);
        expect(a.produkt.id, `${t.id}: alternative to itself`).not.toBe(t.data.produkt.id);
      }
      expect(t.data.einschaetzung.von, `${t.id}: sets compared`).toBe(sets.length);
      expect(t.data.einschaetzung.platz, `${t.id}: place`).toBeLessThanOrEqual(sets.length);
    }
  });

  it.each([
    [
      'de',
      de,
      {
        striker: /^Stabiler Striker mit zwei scharfen/,
        stabil: /stabil/gi,
        alt: 'die meisten Stäbe',
        neu: 'viele Stäbe',
      },
    ],
    ['en', en, { striker: /^Sturdy striker with two sharp/, stabil: /sturdy/gi, alt: 'most rods', neu: 'many rods' }],
  ] as const)('the Beast 8 (%s): the changes the operator released on 18 December 2026', (_sprache, texte, w) => {
    const t = texte.find((x) => x.data.produkt.id === 'set-forest-fundamentals-beast-8-zoll');
    expect(t, 'the text of the Beast 8').toBeDefined();
    const d = t!.data;
    // Every text of the file a reader may see: the strings of the front matter and the body.
    const strings = (x: unknown): string[] =>
      typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : [];
    const alles = [...strings(d), t!.body ?? ''].join('\n');
    expect(d.einstieg, 'the intro without the sentence on the striker').not.toMatch(/striker/i);
    expect(d.vorteile.filter((p) => w.striker.test(p)).length, 'the strength on the sturdy striker').toBe(1);
    expect(alles.match(w.stabil), '„stabil“ / "sturdy" only in that strength').toHaveLength(1);
    expect(alles.split(w.alt).length - 1, `"${w.alt}"`).toBe(0);
    expect(alles.split(w.neu).length - 1, `"${w.neu}": the strength and the text under „Ausführlich“`).toBe(2);
    expect(
      d.vorteile.some((p) => p.includes(w.neu)),
      `"${w.neu}" in a strength`,
    ).toBe(true);
    expect(t!.body, `"${w.neu}" in the text`).toContain(w.neu);
  });

  it.each([
    [
      'de',
      de,
      'Stabiler Striker mit zwei scharfen, gut ausgeprägten Kanten, für Rechts- und Linkshänder (die kürzere ist die Kante für Linkshänder)',
      /Kante für Linkshänder/g,
    ],
    [
      'en',
      en,
      'Sturdy striker with two sharp, well-defined edges, for right-handers and left-handers (the shorter one is the edge for left-handers)',
      /edge for left-handers/g,
    ],
  ] as const)(
    'the Beast 8 (%s): the strength on the striker names the edge for left-handers (operator, 24 December 2026); rank 2 of 13 (30 December 2026) and stand of 1 January 2027',
    (_sprache, texte, staerke, kante) => {
      const t = texte.find((x) => x.data.produkt.id === 'set-forest-fundamentals-beast-8-zoll');
      expect(t, 'the text of the Beast 8').toBeDefined();
      const d = t!.data;
      // The strength on the striker (the one of 18 December 2026, above) reads as released, in the visible list of
      // strengths; the edge for left-handers stands in no other strength or weakness.
      expect(d.vorteile, 'the strength on the striker').toContain(staerke);
      expect([...d.vorteile, ...d.nachteile].join('\n').match(kante), 'the edge for left-handers').toHaveLength(1);
      // The operator's verdict of 30 December 2026, and the stand of the changes of 1 January 2027.
      expect(d.einschaetzung, 'the verdict').toEqual({ platz: 2, von: 13 });
      expect(d.stand.toISOString().slice(0, 10), 'stand').toBe('2027-01-01');
    },
  );
});

describe('the Beast 8: the changes the operator released on 1 January 2027', () => {
  const W = {
    de: {
      texte: () => produkttexteAusDateien('produkttexte'),
      einstieg:
        'Das Forest Fundamentals Beast 8 ist ein 20 cm langer Feuerstahl, dessen Funkenregen mich positiv überrascht hat.',
      vorteil: 'Nach meinem Eindruck auch mit Handschuhen gut zu bedienen',
      text: 'Nach meinem Eindruck lässt sich das Set auch mit Handschuhen gut bedienen, dabei ist die Länge des Stabes ein zusätzlicher Vorteil.',
      nachteil:
        'Werksschnur zu kurz, um den Stab ganz zurückzuziehen: Es fehlen 2,5 bis 9 cm. Die passende Länge zeigt der [Schnur-Rechner](../../blog/verbindung-shockcord-worauf-achten/#rechner-schnur).',
      handschuh: /Handschuh/g,
      eindruck: 'Nach meinem Eindruck',
      alt: /überraschend gute[mn]? Funkenregen/,
      artikel: 'src/content/blog/verbindung-shockcord-worauf-achten.md',
      zahl: 'fehlen 2,5 bis 9,0 cm beim Forest Fundamentals Beast 8',
    },
    en: {
      texte: () => produkttexteAusDateien('produkttexte-en'),
      einstieg: 'The Forest Fundamentals Beast 8 is a 20 cm ferro rod whose shower of sparks pleasantly surprised me.',
      vorteil: 'My impression: also easy to use with gloves',
      text: 'My impression is that the set is also easy to use with gloves, and here the length of the rod is an additional advantage.',
      nachteil:
        'Original cord too short to pull the rod back fully: it is 2.5 to 9 cm short. The [cord calculator](../../blog/paracord-or-shock-cord/#rechner-schnur) shows the right length.',
      handschuh: /gloves/gi,
      eindruck: 'My impression',
      alt: /surprisingly good shower/,
      artikel: 'src/content/blog-en/paracord-or-shock-cord.md',
      zahl: 'it is 2.5 to 9.0 cm short on the Forest Fundamentals Beast 8',
    },
  } as const;

  it.each(['de', 'en'] as const)(
    '%s: intro, strength, text and weakness as released; the gloves only with „Nach meinem Eindruck“ / "My impression"; the numbers those of the cord article, the link to its calculator',
    (sprache) => {
      const w = W[sprache];
      const t = w.texte().find((x) => x.data.produkt.id === 'set-forest-fundamentals-beast-8-zoll');
      expect(t, 'the text of the Beast 8').toBeDefined();
      const d = t!.data;
      const body = (t!.body ?? '').replace(/\s+/g, ' ');
      expect(d.einstieg.startsWith(`${w.einstieg} `), `intro: ${d.einstieg}`).toBe(true);
      expect(d.einstieg).not.toMatch(w.alt);
      expect(
        d.vorteile.filter((p) => p === w.vorteil),
        'the strength on the gloves',
      ).toHaveLength(1);
      expect(body.split(w.text).length - 1, 'the sentence on the gloves in the text').toBe(1);
      // the weakness last, the old ones kept before it
      expect(d.nachteile.at(-1)).toBe(w.nachteil);
      expect(d.nachteile).toHaveLength(3);
      // every statement on gloves, in the front matter and the text: two, each with the impression
      const strings = (x: unknown): string[] =>
        typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : [];
      const saetze = [...strings(d), ...body.split(/(?<=[.!?])\s+/)].filter((x) => x.match(w.handschuh));
      expect(saetze.length, 'statements on gloves').toBe(2);
      expect(saetze.filter((x) => !x.includes(w.eindruck))).toEqual([]);
      // the numbers: those of the cord article, the calculator's anchor exists there (id of its heading or element)
      const artikel = readFileSync(new URL(`../../${w.artikel}`, import.meta.url), 'utf8');
      expect(artikel, `${w.artikel}: the Beast 8 short of cord`).toContain(w.zahl);
      expect(artikel, `${w.artikel}: the calculator`).toMatch(/rechner-schnur|RechnerSchnur/);
    },
  );
});
