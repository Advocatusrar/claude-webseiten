// Safety rules for children in the articles, checked on the Markdown sources (sammlungen.ts), no build, no browser:
// - the parents' article (blog/feuerstahl-mit-kindern, and the English article that names it as `original`) warns
//   never to wear the set of rod, striker and cord around the neck (risk of strangulation): in one item of the
//   checklist (neck, strangulation and a negation) and in the table row Verbindung/Tether (neck and a negation);
// - its checklist ("Checkliste …"/"Checklist …") is the first ## section after "Kurz gesagt"/"In short";
// - no published article (blog, blog-en) states an age group as a rule ("zwischen 5 und 8 Jahren", "ab 8 Jahren",
//   "aged between 5 and 8", "5 to 8 years"): supervision decides, not age. Checked are the body and the front matter
//   fields shown on the page (title, description, FAQ, alt text of the title image); source titles are citations.
// The wording of the sentences is the operator's, so the tests look for words, never for whole sentences. The age
// patterns are checked with synthetic sentences first, among them the two that stood in feuerstahl-benutzen.md and
// how-to-use-a-ferro-rod.md before. Patterns that also fit a duration or someone's experience ("hält 2 bis 3 Jahre",
// "20-jährige Erfahrung") count only in a block (paragraph, list, table, front matter field) that speaks of children
// or age.
import { describe, expect, it } from 'vitest';
import type { Artikel, ArtikelEn } from '../../src/lib/blog';
import { sammlungAusDateien } from './sammlungen';

type Eintrag = Artikel | ArtikelEn;

const DE = sammlungAusDateien('blog');
const EN = sammlungAusDateien('blog-en');
const VEROEFFENTLICHT: Eintrag[] = [...DE, ...EN].filter((a) => !a.data.draft);

// ---------------------------------------------------------------------------------------------------------------
// Parents' article

const ORIGINAL = 'feuerstahl-mit-kindern';

interface Abschnitt {
  titel: string;
  text: string;
}

/** The ## sections of a Markdown body in order (### stays inside its section). */
function abschnitte(body: string): Abschnitt[] {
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
const punkte = (text: string) =>
  text
    .split(/\n(?=[ \t]*(?:[-*+]|\d+[.)])[ \t])/)
    .map((s) => s.trim())
    .filter((s) => /^(?:[-*+]|\d+[.)])[ \t]/.test(s));

/** Table rows whose first cell is exactly `zelle`. */
const tabellenzeilen = (body: string, zelle: string) =>
  body.split('\n').filter((z) => z.trim().startsWith('|') && z.trim().slice(1).split('|')[0]!.trim() === zelle);

const SPRACHEN = [
  {
    sprache: 'de',
    artikel: () => DE.find((a) => a.id === ORIGINAL),
    kurz: /^Kurz gesagt\b/,
    checkliste: /^Checkliste\b/,
    zeile: 'Verbindung',
    hals: /(?<![\p{L}])Hals/u,
    strangulation: /Strangul/iu,
    verneinung: /(?<![\p{L}])(?:nie|niemals|niemand|niemandem|nicht|kein\p{L}*|weder)(?![\p{L}])/iu,
  },
  {
    sprache: 'en',
    artikel: () => EN.find((a) => a.data.original === ORIGINAL),
    kurz: /^In short\b/,
    checkliste: /^Checklist\b/,
    zeile: 'Tether',
    hals: /(?<![\p{L}])neck/iu,
    strangulation: /strangul/iu,
    verneinung: /(?<![\p{L}])(?:never|not|no|neither|nor|nobody|no one)(?![\p{L}])|n[’']t(?![\p{L}])/iu,
  },
] as const;

describe.each(SPRACHEN)('parents’ article ($sprache)', (s) => {
  const artikel = s.artikel();

  it('exists', () => {
    expect(artikel, `no ${s.sprache} article for ${ORIGINAL}`).toBeDefined();
  });

  const body = artikel?.body ?? '';
  const titel = abschnitte(body).map((a) => a.titel);

  it('has the checklist as the first ## section after the short summary', () => {
    const kurz = titel.findIndex((t) => s.kurz.test(t));
    expect(kurz, `## headings: ${titel.join(' | ')}`).toBeGreaterThanOrEqual(0);
    expect(titel[kurz + 1], `## headings: ${titel.join(' | ')}`).toMatch(s.checkliste);
  });

  it('warns in one checklist item never to wear the set around the neck (strangulation)', () => {
    const listen = abschnitte(body).filter((a) => s.checkliste.test(a.titel));
    expect(listen, `## headings: ${titel.join(' | ')}`).toHaveLength(1);
    const items = punkte(listen[0]!.text);
    expect(items.length).toBeGreaterThan(0);
    const warnung = items.filter((p) => s.hals.test(p) && s.strangulation.test(p) && s.verneinung.test(p));
    expect(warnung, `checklist items:\n${items.join('\n')}`).not.toHaveLength(0);
  });

  it(`names the neck with a negation in the table row ${s.zeile}`, () => {
    const zeilen = tabellenzeilen(body, s.zeile);
    expect(zeilen).toHaveLength(1);
    expect(zeilen[0]).toMatch(s.hals);
    expect(zeilen[0]).toMatch(s.verneinung);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// Age groups as a rule

const W = '(?<![\\p{L}\\d])';
const E = '(?![\\p{L}\\d])';
const STRICH = '[-‐‑‒–—]';
// Ages that matter for children; "one"/"ein" left out, they are too common outside ages ("children of one family").
const ZAHLWORT = [
  ...['zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'],
  ...['dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn'],
  ...['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
  ...['thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen'],
].join('|');
/** One or two digits or a whole number word ("ten", not "tend"; "Achtjährige" too); a year ("2026") is no age. */
const ZAHL = `${W}(?:\\d{1,2}(?!\\d)|(?:${ZAHLWORT})(?=jährig|[^\\p{L}\\d]|$))`;
/** Not followed by a unit or a group of people: "Kinder bis 10 cm", "child between two adults". */
const KEINE_EINHEIT =
  '(?!\\s*(?:[.,]\\d+\\s*)?(?:cm|mm|m|meter\\p{L}*|metre\\p{L}*|g|kg|gramm|grams?|€|euro|%|°|grad|uhr|min\\p{L}*|' +
  'sek\\p{L}*|sec\\p{L}*|stunden?|hours?|personen|people|leute|erwachsene\\p{L}*|adults?|zuschauer\\p{L}*|' +
  'onlookers?|familien|families)(?![\\p{L}]))';

interface Muster {
  name: string;
  re: RegExp;
  /** Counts only in a block that speaks of children or age (KONTEXT). */
  kontext: boolean;
}

const muster = (name: string, quelle: string, kontext = false, flags = 'giu'): Muster => ({
  name,
  re: new RegExp(quelle, flags),
  kontext,
});

/** German number words capitalised, for the noun "Achtjährige". */
const ZAHLWORT_GROSS = ZAHLWORT.split('|')
  .slice(0, 18)
  .map((w) => w[0]!.toUpperCase() + w.slice(1))
  .join('|');

const MUSTER: Muster[] = [
  muster('ab … Jahren', `${W}ab\\s+(?:dem\\s+|einem\\s+Alter\\s+von\\s+)?${ZAHL}\\.?\\s*(?:Lebens)?(?:jahr|J\\.)`),
  muster('im Alter von …', `${W}im\\s+Alter\\s+(?:von|zwischen|ab|bis|unter)\\s+${ZAHL}`),
  muster('Altersgruppe …', `${W}Alters(?:gruppe|stufe|klasse|spanne)n?\\s+(?:von\\s+)?${ZAHL}`),
  muster(
    'Kinder ab/unter/zwischen …',
    `${W}Kind(?:er|ern)?\\s+(?:(?:ab|unter|bis)\\s+${ZAHL}|(?:zwischen|von)\\s+${ZAHL}\\s*(?:und|bis|${STRICH})\\s*${ZAHL})${KEINE_EINHEIT}`,
  ),
  muster('… Lebensjahr', `${ZAHL}\\.?\\s*Lebensjahr`),
  // the noun names people of that age ("5- bis 8-Jährige", "Achtjährige"); the adjective ("20-jährige Erfahrung")
  // counts only in a block about children (below)
  muster('…-Jährige', `${W}(?:\\d{1,2}\\s*${STRICH}\\s*J|(?:${ZAHLWORT_GROSS})j)ährige[nr]?${E}`, false, 'gu'),
  muster('Grundschulalter …', `(?:Grundschul|Vorschul|Kindergarten|Schul|Jugend|Teenager)alter(?!nativ)`),
  muster('aged …', `${W}aged\\s+(?:between\\s+|from\\s+|under\\s+|over\\s+|up\\s+to\\s+)?${ZAHL}`),
  muster('age(s) …', `${W}ages?\\s+(?:of\\s+|from\\s+|between\\s+|group\\s+|range\\s+|bracket\\s+)?${ZAHL}`),
  muster('…-year-olds', `${ZAHL}\\s*${STRICH}?\\s*years?\\s*${STRICH}?\\s*olds${E}`),
  muster('school age …', `${W}(?:primary[-\\s]school|preschool|nursery|school)[-\\s]age${E}`),
  muster(
    'children under/between …',
    `${W}(?:child|children|kids?)\\s+(?:(?:under|over|aged|up\\s+to)\\s+${ZAHL}|(?:between|from|of)\\s+${ZAHL}\\s*(?:and|to|${STRICH})\\s*${ZAHL})${KEINE_EINHEIT}`,
  ),
  muster('zwischen … und … Jahren', `${W}zwischen\\s+${ZAHL}\\s+und\\s+${ZAHL}\\s+(?:Lebens)?jahr`, true),
  muster(
    '… bis … Jahre',
    `${ZAHL}\\s*${STRICH}?\\s*(?:bis|${STRICH})\\s*${ZAHL}\\s*${STRICH}?\\s*(?:(?:Lebens)?jahr|jährig)`,
    true,
  ),
  muster('unter/bis … Jahren', `${W}(?:unter|bis)\\s+${ZAHL}\\s+(?:Lebens)?jahr`, true),
  muster('…-jährig', `${ZAHL}\\s*${STRICH}?\\s*jährig`, true),
  muster('… Jahre alt', `${ZAHL}\\s+Jahre\\s+alt`, true),
  muster('mit … Jahren', `${W}mit\\s+${ZAHL}\\s+Jahren`, true),
  muster('älter/jünger als …', `${W}(?:älter|jünger)\\s+als\\s+${ZAHL}`, true),
  muster('between … and … years', `${W}between\\s+${ZAHL}\\s+and\\s+${ZAHL}\\s+years?${E}`, true),
  muster('… to … years', `${ZAHL}\\s*(?:to|${STRICH})\\s*${ZAHL}\\s*${STRICH}?\\s*years?${E}`, true),
  muster('under … years', `${W}(?:under|up\\s+to)\\s+${ZAHL}\\s+years?${E}`, true),
  muster('… years old', `${ZAHL}\\s*${STRICH}?\\s*years?\\s*${STRICH}?\\s*olds?${E}`, true),
  muster('older/younger than …', `${W}(?:older|younger)\\s+than\\s+${ZAHL}`, true),
];

/** Words that make a block speak of children or age ("Alternative" is no age, "fifteen" no teen). */
const KONTEXT = new RegExp(
  `${W}(?:Kind|Alter(?!nativ)|Eltern|Schüler|Grundschul|Kita${E}|Jugend|child|kids?${E}|ages?${E}|aged${E}|parent|school|teen)`,
  'iu',
);

/** Age groups stated as a rule in a text: "<pattern>: „<match>“", block by block (blank lines). */
function altersangaben(text: string): string[] {
  return text.split(/\n[ \t]*\n/).flatMap((block) => {
    const mitKontext = KONTEXT.test(block);
    return MUSTER.filter((m) => !m.kontext || mitKontext).flatMap((m) =>
      [...block.matchAll(m.re)].map((t) => `${m.name}: „${t[0]}“`),
    );
  });
}

/** What the page shows of an article: title, description, FAQ, alt text of the title image (one block each), body. */
const sichtbarerText = (a: Eintrag) =>
  [
    a.data.title,
    a.data.description,
    a.data.faq.map((f) => `${f.frage}\n${f.antwort}`).join('\n'),
    a.data.titelbild?.alt ?? '',
    a.body ?? '',
  ].join('\n\n');

describe('patterns for an age group as a rule', () => {
  it.each([
    // the two sentences that stood in the articles before (feuerstahl-benutzen.md, how-to-use-a-ferro-rod.md)
    'Je geringer die Handkraft, desto länger sollte der Feuerstahl sein. Dies ist bei Kindern im Alter zwischen 5 und 8 Jahren besonders wichtig.',
    'The less hand strength you have, the longer the ferro rod should be. This is especially important for children aged between 5 and 8.',
    'Funkenschlagen ist ab 8 Jahren möglich.',
    'Ab acht Jahren geht das.',
    'Erst ab dem 6. Lebensjahr.',
    'Ab einem Alter von 7 Jahren.',
    'Geeignet für Kinder von 5 bis 8 Jahren.',
    'Für Kinder 5–8 Jahre.',
    'Für 5- bis 8-Jährige reicht ein kurzer Stab.',
    'Kinder zwischen fünf und acht Jahren brauchen Hilfe.',
    'Kinder unter 6 sollten zuschauen.',
    'Achtjährige Kinder schaffen das.',
    'Ein 8 Jahre altes Kind schafft das.',
    'Mit 8 Jahren kann ein Kind das.',
    'Kinder, die älter als 8 Jahre sind.',
    'Im Grundschulalter geht das.',
    'Kinder bis 10 Jahre brauchen einen längeren Stab.',
    'Die Altersgruppe 5–8 kommt damit klar.',
    'Suitable from the age of 8.',
    'For ages 5 to 8.',
    'Age 8 and up.',
    'Children between 5 and 8 years need a longer rod.',
    'For children, 5–8 years is the right time.',
    'Children under 6 should watch.',
    'Most 8-year-olds manage it.',
    'Kids up to 10 years need help.',
    'Children from 6 to 10 can try it.',
    'Children older than 8 can try.',
    'Fine for school-age children.',
    'For ages ten and up.',
  ])('finds the age group in „%s“', (satz) => {
    expect(altersangaben(satz)).not.toEqual([]);
  });

  it.each([
    'Mir ist keine gesetzliche Altersgrenze für Feuerstahl bekannt, Stand 22. Oktober 2026.',
    'Der Rechner zur Stablänge nach Alter zeigt zu jeder Altersgruppe einen Hinweis zur Aufsicht.',
    'Ein Telefon für den Notruf 112 ist dabei.',
    'Ein Stab hält 2 bis 3 Jahre.',
    'Ich mache seit über 20 Jahren Feuer und habe eine 20-jährige Erfahrung.',
    'Für Kinder ist ein Stab mit 10 bis 12 cm Länge leichter.',
    'Das Kind sitzt zwischen zwei Erwachsenen.',
    'Kinder bis 10 cm Abstand halten lassen.',
    'Der Feuerstahl ist eine gute Alternative, auch nach 5 bis 8 Jahren noch.',
    'There is no legal age limit for ferro rods, as of 22 October 2026.',
    'The age label is a manufacturer’s specification.',
    'A rod lasts 2 to 3 years.',
    'A 10 to 12 cm rod is easier for children.',
    'The child sits between two adults.',
    'Children from two families watched.',
    'Their ages tend to differ.',
  ])('finds nothing in „%s“', (satz) => {
    expect(altersangaben(satz)).toEqual([]);
  });

  it('counts a duration only in a block about children or age', () => {
    expect(altersangaben('Ein Stab hält 2 bis 3 Jahre.\n\nKinder brauchen Aufsicht.')).toEqual([]);
    expect(altersangaben('Ein Stab hält 2 bis 3 Jahre, Kinder brauchen Aufsicht.')).not.toEqual([]);
  });
});

describe('no published article states an age group as a rule', () => {
  it('reads the published articles of both collections, the changed ones among them', () => {
    const ids = VEROEFFENTLICHT.map((a) => `${a.collection}/${a.id}`);
    expect(ids).toEqual(
      expect.arrayContaining([
        'blog/feuerstahl-benutzen',
        'blog/feuerstahl-mit-kindern',
        'blog-en/how-to-use-a-ferro-rod',
        'blog-en/ferro-rods-with-children',
      ]),
    );
  });

  it.each(VEROEFFENTLICHT.map((a) => [`${a.collection}/${a.id}`, a] as const))('%s', (_, artikel) => {
    expect(altersangaben(sichtbarerText(artikel))).toEqual([]);
  });
});
