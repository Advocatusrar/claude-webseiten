// What the article on children and the article on using a rod say about putting a fire out and about the wildfire risk,
// after the operator's decisions of 29 December 2026, checked on the Markdown sources (sammlungen.ts), no build, no
// browser, German and the English translation (the entry that names the German article as `original`):
// - Water together with soil, never sand (sand is hard to find; „Wasser oder Sand“ became „Wasser und Erde“): in the
//   article on children (feuerstahl-mit-kindern) one item of „Kurz gesagt“ / "In short", one item of the checklist
//   ("Checkliste …" / "Checklist …") and one numbered step of the section on learning step by step each name water and
//   soil in one sentence (whole words: Wasser, Erde; water, soil); in the article on using a rod (feuerstahl-benutzen)
//   one numbered step of „Feuer vollständig löschen“ / "Putting the fire out completely" names both in one sentence, the
//   soil mixed in with the water (the step that says soil alone is not enough names them in two sentences, so it does
//   not count).
//   Neither article names sand (a whole word; checked in the text, the description and the FAQ), and neither offers
//   one as the alternative to the other („Wasser oder Erde“, "soil or water").
// - The wildfire risk: in the article on using a rod the point „Brandgefahr:“ / "Fire risk:" of the safety check, in the
//   section „Worauf musst du bei der Sicherheit achten?“ / "What do you need to watch out for regarding safety?", ends
//   with the sentence added on 29 December 2026, „Bei erhöhter Waldbrandgefahr machst du kein Feuer.“ / "When the
//   wildfire risk is elevated, do not light a fire." (not "raised", operator's decision of 29 December 2026,
//   docs/glossar.md); its source, the page of the Umweltbundesamt on campfires, is in the `quellen` of the article.
// - Who names the steps for putting the fire out (operator, 30 December 2026): the German article says only „Eine
//   Aufklärungskampagne gegen Waldbrände nennt diese Schritte:“, its four steps and the sentence on the Umweltbundesamt
//   after them; the name of the campaign (Smokey Bear) and the USA stand nowhere in it, not in the title of its source
//   either („How to Put Out a Campfire“, with the note „Aufklärungskampagne gegen Waldbrände“), only in the address. The
//   English article keeps both, on purpose: "Smokey Bear, a wildfire prevention campaign from the USA, lists these
//   steps:", its source titled "Smokey Bear: How to Put Out a Campfire". Both lists of sources keep the page with its
//   address and the date of retrieval. The delivered page and its Markdown version: tests/e2e/feuerstahl-praxis.spec.ts.
// Apart from that sentence the tests look for words, not for whole sentences: the wording is the operator's. Where the
// section on safety and its check stand in the delivered page: tests/e2e/feuerstahl-praxis.spec.ts; the same words on
// the page after the fire-lighting course: tests/unit/nach-dem-feuerkurs.test.ts.
import { describe, expect, it } from 'vitest';
import type { Artikel, ArtikelEn } from '../../src/lib/blog';
import { abschnitte, punkte } from './abschnitte';
import { sammlungAusDateien } from './sammlungen';

type Sprache = 'de' | 'en';
const SPRACHEN: Sprache[] = ['de', 'en'];

const W = '(?<![\\p{L}\\d])';
const E = '(?![\\p{L}\\d])';
const wort = (w: string) => new RegExp(`${W}${w}${E}`, 'iu');

/** The words per language, and the alternative instead of the combination in either order. */
const WORTE = {
  de: {
    wasser: wort('Wasser'),
    erde: wort('Erde'),
    sand: wort('Sand'),
    oder: new RegExp(`${W}(?:Wasser\\s+oder\\s+Erde|Erde\\s+oder\\s+Wasser)${E}`, 'iu'),
  },
  en: {
    wasser: wort('water'),
    erde: wort('soil'),
    sand: wort('sand'),
    oder: new RegExp(`${W}(?:water\\s+or\\s+soil|soil\\s+or\\s+water)${E}`, 'iu'),
  },
} as const;

/** True if one sentence of a text names water and soil, each as a whole word. */
const wasserUndErde = (sprache: Sprache, t: string) =>
  t.split(/(?<=[.!?])\s+/).some((satz) => WORTE[sprache].wasser.test(satz) && WORTE[sprache].erde.test(satz));

const DE = sammlungAusDateien('blog');
const EN = sammlungAusDateien('blog-en');
/** The article of the language: the German one by its id, the English one by its `original`. */
const artikel = (sprache: Sprache, original: string): Artikel | ArtikelEn | undefined =>
  sprache === 'de' ? DE.find((a) => a.id === original) : EN.find((a) => a.data.original === original);

/** True if `titel` starts with the word(s) `name` ("Checkliste vor …", not "Checklisten"). */
const beginntMit = (titel: string, name: string) =>
  titel.startsWith(name) && !/^[\p{L}\d]/u.test(titel.slice(name.length));

/** The ## section whose heading starts with `name`: exactly one. */
function abschnitt(body: string, name: string) {
  const alle = abschnitte(body).filter((a) => beginntMit(a.titel, name));
  expect(
    alle.map((a) => a.titel),
    `## sections starting with „${name}“`,
  ).toHaveLength(1);
  return alle[0]!;
}

/** The items of a section, each only up to its first blank line; the numbered ones on request. */
const items = (text: string, nummeriert = false) =>
  punkte(text)
    .map((p) => p.split(/\n[ \t]*\n/)[0]!.trim())
    .filter((p) => !nummeriert || /^\d+[.)][ \t]/.test(p));

const KINDER = {
  original: 'feuerstahl-mit-kindern',
  de: { kurz: 'Kurz gesagt', checkliste: 'Checkliste', schritte: 'Wie lernt ein Kind das Funkenschlagen' },
  en: { kurz: 'In short', checkliste: 'Checklist', schritte: 'How does a child learn to strike sparks' },
} as const;

const BENUTZEN = {
  original: 'feuerstahl-benutzen',
  de: {
    sicherheit: 'Worauf musst du bei der Sicherheit achten?',
    loeschen: 'Feuer vollständig löschen',
    brandgefahr: '**Brandgefahr:**',
    satz: 'Bei erhöhter Waldbrandgefahr machst du kein Feuer.',
  },
  en: {
    sicherheit: 'What do you need to watch out for regarding safety?',
    loeschen: 'Putting the fire out completely',
    brandgefahr: '**Fire risk:**',
    satz: 'When the wildfire risk is elevated, do not light a fire.',
  },
} as const;

/** The page of the Umweltbundesamt on campfires, the source of the sentence on the wildfire risk. */
const UMWELTBUNDESAMT = /^https:\/\/www\.umweltbundesamt\.de\/umwelttipps-fuer-den-alltag\/lagerfeuer-/;

describe('the words: water and soil as whole words in one sentence, sand, the alternative', () => {
  it.each([
    ['de', 'Wasser und Erde stehen in Griffweite.', { beide: true, sand: false, oder: false }],
    ['de', 'Gieß weiter Wasser nach und misch Erde darunter.', { beide: true, sand: false, oder: false }],
    // two sentences, as in the first step on putting the fire out: not together
    ['de', 'Gieß viel Wasser auf das Feuer. Erde allein reicht nicht.', { beide: false, sand: false, oder: false }],
    ['de', 'Wasser oder Sand steht in Griffweite.', { beide: false, sand: true, oder: false }],
    ['de', 'Wasser oder Erde steht in Griffweite.', { beide: true, sand: false, oder: true }],
    ['de', 'Erde oder Wasser bereitstellen.', { beide: true, sand: false, oder: true }],
    ['de', 'Löschwasser und Erdbeeren, Sandkasten und Sandvik.', { beide: false, sand: false, oder: false }],
    ['en', 'Water and soil are within arm’s reach.', { beide: true, sand: false, oder: false }],
    ['en', 'Keep pouring on water and mix in soil.', { beide: true, sand: false, oder: false }],
    ['en', 'Pour plenty of water on the fire. Soil alone is not enough.', { beide: false, sand: false, oder: false }],
    ['en', 'Have water or sand ready.', { beide: false, sand: true, oder: false }],
    ['en', 'Have soil or water ready.', { beide: true, sand: false, oder: true }],
    ['en', 'Waterproof matches, soiled gloves, sandy ground.', { beide: false, sand: false, oder: false }],
  ] as const)('%s: %s', (sprache, satz, soll) => {
    expect({
      beide: wasserUndErde(sprache, satz),
      sand: WORTE[sprache].sand.test(satz),
      oder: WORTE[sprache].oder.test(satz),
    }).toEqual(soll);
  });
});

describe.each(SPRACHEN)('%s: water and soil, never sand', (sprache) => {
  const kinder = artikel(sprache, KINDER.original);
  const benutzen = artikel(sprache, BENUTZEN.original);

  it('both articles exist and are published', () => {
    expect([kinder?.data.draft, benutzen?.data.draft]).toEqual([false, false]);
  });

  it('the article on children: an item of „Kurz gesagt“, one of the checklist and a numbered learning step name water and soil', () => {
    const body = kinder?.body ?? '';
    const namen = KINDER[sprache];
    const treffer = [
      items(abschnitt(body, namen.kurz).text),
      items(abschnitt(body, namen.checkliste).text),
      items(abschnitt(body, namen.schritte).text, true),
    ].map((liste) => liste.filter((p) => wasserUndErde(sprache, p)));
    expect(
      treffer.map((t) => t.length > 0),
      `items with water and soil:\n${treffer.map((t) => t.join('\n') || '(none)').join('\n---\n')}`,
    ).toEqual([true, true, true]);
  });

  it('the article on using a rod: a numbered step of the section on putting the fire out names water and soil', () => {
    const schritte = items(abschnitt(benutzen?.body ?? '', BENUTZEN[sprache].loeschen).text, true);
    expect(schritte.length, 'numbered steps').toBeGreaterThan(0);
    expect(
      schritte.filter((p) => wasserUndErde(sprache, p)),
      `steps:\n${schritte.join('\n')}`,
    ).not.toHaveLength(0);
  });

  it.each([
    ['children', KINDER.original],
    ['using a rod', BENUTZEN.original],
  ])('the article on %s names no sand and no soil instead of water: text, description, FAQ', (_, original) => {
    const a = artikel(sprache, original);
    const teile = [
      a?.body ?? '',
      a?.data.description ?? '',
      ...(a?.data.faq ?? []).flatMap((f) => [f.frage, f.antwort]),
    ];
    const saetze = teile.flatMap((t) => t.split(/(?<=[.!?])\s+|\n+/));
    expect(
      saetze.filter((s) => WORTE[sprache].sand.test(s)),
      'sentences with sand',
    ).toEqual([]);
    expect(
      saetze.filter((s) => WORTE[sprache].oder.test(s)),
      'water or soil',
    ).toEqual([]);
  });
});

describe.each(SPRACHEN)('%s: the wildfire risk in the safety check', (sprache) => {
  const soll = BENUTZEN[sprache];
  const benutzen = artikel(sprache, BENUTZEN.original);

  it('the point on the fire risk in the section on safety ends with the sentence on an elevated wildfire risk', () => {
    const punkt = items(abschnitt(benutzen?.body ?? '', soll.sicherheit).text).filter((p) =>
      p.replace(/^[-*+][ \t]+/, '').startsWith(soll.brandgefahr),
    );
    expect(punkt, `the point „${soll.brandgefahr}“`).toHaveLength(1);
    expect(punkt[0]!.replace(/\s+/g, ' ').endsWith(` ${soll.satz}`), punkt[0]).toBe(true);
    // the sentence once in the article
    expect((benutzen?.body ?? '').split(soll.satz).length - 1, 'the sentence in the article').toBe(1);
  });

  it('its source, the page of the Umweltbundesamt on campfires, is in `quellen`', () => {
    const quellen = (benutzen?.data.quellen ?? []).map((q) => q.url);
    expect(
      quellen.filter((url) => UMWELTBUNDESAMT.test(url)),
      quellen.join('\n'),
    ).toHaveLength(1);
  });
});

describe('who names the steps for putting the fire out: unnamed in German, Smokey Bear in English (operator, 30 December 2026)', () => {
  const ADRESSE = 'https://smokeybear.com/campfire-safety';
  const SOLL = {
    de: {
      einleitung: 'Eine Aufklärungskampagne gegen Waldbrände nennt diese Schritte:',
      quelle: { titel: 'How to Put Out a Campfire', hinweis: 'Aufklärungskampagne gegen Waldbrände', sprache: 'en' },
      danach: 'Auch das Umweltbundesamt rät,',
    },
    en: {
      einleitung: 'Smokey Bear, a wildfire prevention campaign from the USA, lists these steps:',
      quelle: { titel: 'Smokey Bear: How to Put Out a Campfire' },
      danach: 'The German Environment Agency also advises',
    },
  } as const;
  /** The name of the campaign and the country, as whole words (also „US-“, „Vereinigte Staaten“, „amerikanisch“). */
  const NAME_LAND = new RegExp(`${W}(?:Smokey|USA|US|Vereinigten?\\s+Staaten|amerikanisch\\w*|US-\\w+)${E}`, 'iu');

  it.each(SPRACHEN)(
    '%s: the paragraph before the four steps, then the four steps, then the Umweltbundesamt',
    (sprache) => {
      const a = artikel(sprache, BENUTZEN.original);
      const teil = abschnitt(a?.body ?? '', BENUTZEN[sprache].loeschen).text.trim();
      const absaetze = teil.split(/\n[ \t]*\n/).map((x) => x.trim());
      expect(absaetze[0], 'the paragraph before the steps').toBe(SOLL[sprache].einleitung);
      expect(items(teil, true), 'numbered steps').toHaveLength(4);
      expect(absaetze.at(-1)!.startsWith(SOLL[sprache].danach), `after the steps: ${absaetze.at(-1)}`).toBe(true);
    },
  );

  it.each(SPRACHEN)(
    '%s: the page of the campaign in `quellen`, with its address and the date of retrieval',
    (sprache) => {
      const quellen = (artikel(sprache, BENUTZEN.original)?.data.quellen ?? []).filter((q) => q.url === ADRESSE);
      expect(quellen).toHaveLength(1);
      expect(quellen[0]).toMatchObject(SOLL[sprache].quelle);
      expect(quellen[0]!.abgerufen.toISOString().slice(0, 10), 'retrieved').toBe('2026-12-28');
    },
  );

  it('German: neither the name of the campaign nor the USA, in the text, the description, the FAQ or a source (but its address)', () => {
    const a = artikel('de', BENUTZEN.original)!;
    const teile = [
      a.data.title,
      a.data.description,
      ...(a.body ?? '').split(/\n+/),
      ...(a.data.faq ?? []).flatMap((f) => [f.frage, f.antwort]),
      ...a.data.quellen.flatMap((q) => [q.titel, q.hinweis ?? '']),
    ];
    expect(teile.filter((t) => NAME_LAND.test(t))).toEqual([]);
  });

  it('English: name and country stay, once, in the paragraph before the steps (control of the words)', () => {
    const body = artikel('en', BENUTZEN.original)?.body ?? '';
    expect(body.split(/\n+/).filter((z) => NAME_LAND.test(z))).toEqual([SOLL.en.einleitung]);
  });
});
