// Safety rules for children in the articles, checked on the Markdown sources (sammlungen.ts), no build, no browser:
// - the parents' article (blog/feuerstahl-mit-kindern, and the English article that names it as `original`) says in
//   one item of its checklist that the set is never carried or worn around the neck: the item has the word neck as a
//   whole word (Hals; not Halstuch or necklace) and a negation (nie, nicht, …; never, not, …);
// - its checklist ("Checkliste …"/"Checklist …") is the first ## section after "Kurz gesagt"/"In short";
// - one item of that checklist names the emergency number 112 (as a whole number, not 1120);
// - it has its own ## section on burns or emergencies (a heading with a word for burn, emergency or first aid:
//   verbrennt, Verbrennung, Notfall, Erste Hilfe; burnt, burns, emergency, first aid) that names 112 and links to an
//   external first aid source (an inline link or autolink to http(s)) that is listed in the article's `quellen`; which
//   organisation (today the DRK) is not fixed;
// - it keeps the questions about whether the child is ready: a ## section with a bullet list of at least three items
//   that are questions (end with "?");
// - it keeps the learning steps: a ## section with a numbered list of at least three items;
// - no published article (blog, blog-en) states an age group as a rule ("zwischen 5 und 8 Jahren", "ab 8 Jahren",
//   "aged between 5 and 8", "5 to 8 years", "8+"): supervision decides, not age. Checked are the body and the front
//   matter fields shown on the page (title, description, FAQ, alt text of the title image); source titles are
//   citations. German articles with German patterns, English ones with English patterns.
// Allowed are only the operator's own rules for the rod length as src/data/rechner.json holds them (decision of 18 December
// 2026: 5 to 8 years at least 20 cm, 9 to 11 years 15 cm, 12 to 14 years 12 cm, 15 to 17 years 9,5 cm, from 18 years
// 7,5 cm; `laenge_status: "regel"` with `laenge_mm.min`; the label "for children" of the sets from 20 cm, from 5 years,
// src/data/set-regeln.json `kinder_min_gesamtlaenge_cm`, which tools/messdaten-import.py reads as
// KINDER_MIN_GESAMTLAENGE_CM). Everything is read from the data file, so an age or a length an article names must come
// from there. An age passes only in one of three forms:
// - a group with its own length right beside it, as the lists of the articles name them: „für 5 bis 8 Jahre mindestens
//   20 cm“, „für 9 bis 11 Jahre 15 cm“, „ab 18 Jahren 7,5 cm“ / "at least 20 cm for age 5 to 8", "15 cm for age 9 to 11",
//   "7.5 cm from age 18" (the open form only for the group without an upper age); the match lies inside those words;
// - the youngest age of a group as „(Kinder) ab 5 (Jahren)“ / "from age 5" / "from 5 years" when its own sentence names
//   the length of that group ("mindestens 20 cm" / "at least 20 cm"), no other age, no range, no "unter", "bis", "+";
//   a sentence that names several such rules names them in the same order as their lengths;
// - the note of a group (15 to 17: „Nach meiner Einschätzung darf es ab diesem Alter auch ein härterer Stab sein.“, the
//   operator's assessment since 23 December 2026, English from hinweisEn() in src/lib/rechner-en.ts) as a sentence of
//   its own with the youngest age of that group for „diesem Alter“ / "this age": „Nach meiner Einschätzung darf es ab
//   15 Jahren auch ein härterer Stab sein.“ / "In my assessment, a harder rod is also allowed from age 15.". The parents'
//   article says it in exactly these words, once, and no other sentence of it names a harder rod; the note without its
//   assessment (as before 23 December 2026) or in other words is an age like any other.
// Any other age or bound in the same sentence (also the groups before 18 December 2026: „ab 16 Jahren mindestens 7,5 cm“,
// „5 bis 15 Jahre“, „9 bis 12 Jahre“), a group with another length, these ages without their length, or another length
// still count.
// Not a rule but a report is an age in a sentence (or line) that says where it comes from: the manufacturer, the
// packaging, a law or regulation ("laut", "Herstellerangabe", "gesetzlich", "according to", "legal"), or the operator's
// own child ("meine Tochter", "my son"); "laut meiner Regel" / "according to my rule" names no source and covers nothing. The parents' article announces manufacturer ages "als Herstellerangabe mit
// Quelle und Datum"; such a sentence passes, the next sentence without a source does not.
// Not a rule either is who took part in the operator's practical test, in exactly these words (operator 22 December
// 2026, striker article): „Praxistest mit Kindern von 5 bis 10 Jahren“ / "practical test with children aged 5 to 10".
// Only an age inside those words passes; any other age in the same sentence, another range or another wording counts
// („Für Kinder von 5 bis 10 Jahren geeignet“).
// Not a rule on the age of children either is the operator's rule on the striker of one set (1 January 2027: the
// Silent Bushcraft XXXL with the Sharpal 129N up to 14, from 15 with the Wildo striker; the age from
// ANDERER_STRIKER_AB_ALTER in tests/e2e/setfinder-erwartung.ts, the set finder's boundary, which lies between two age
// groups of src/data/rechner.json), in exactly these words: „für Kinder und Jugendliche bis 14 Jahre“ / "for children
// and teenagers up to age 14", in a sentence that names the Silent Bushcraft XXXL and the Sharpal (striker article).
// Only an age inside those words passes; the words in a sentence without that set or the Sharpal, another age, another
// wording or any other age in the same sentence count.
// Patterns that also fit a duration or someone's experience ("hält 2 bis 3 Jahre", "20-jährige Erfahrung") count only
// in a block (paragraph, list, table, front matter field) that speaks of children or age; the words for that are
// language-specific and whole words ("Kind", not "kindling"; "parent", not "parentheses").
// The wording of the sentences is the operator's, so the tests look for words, never for whole sentences. The age
// patterns are checked with synthetic sentences first, among them the two that stood in feuerstahl-benutzen.md and
// how-to-use-a-ferro-rod.md before.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import rechnerDaten from '../../src/data/rechner.json';
import type { Artikel, ArtikelEn } from '../../src/lib/blog';
import type { RechnerDaten } from '../../src/lib/rechner';
import { hinweisEn } from '../../src/lib/rechner-en';
import { ANDERER_STRIKER_AB_ALTER } from '../e2e/setfinder-erwartung';
import { abschnitte, punkte } from './abschnitte';
import { sammlungAusDateien } from './sammlungen';

/** What the tests rely on in the parents' article: its German slug and two ## headings. */
const ELTERNARTIKEL = {
  original: 'feuerstahl-mit-kindern',
  de: { kurz: 'Kurz gesagt', checkliste: 'Checkliste' },
  en: { kurz: 'In short', checkliste: 'Checklist' },
} as const;

type Sprache = 'de' | 'en';
type Eintrag = Artikel | ArtikelEn;

const DE = sammlungAusDateien('blog');
const EN = sammlungAusDateien('blog-en');
const VEROEFFENTLICHT: Eintrag[] = [...DE, ...EN].filter((a) => !a.data.draft);
const spracheVon = (a: Eintrag): Sprache => (a.collection === 'blog-en' ? 'en' : 'de');

const W = '(?<![\\p{L}\\d])';
const E = '(?![\\p{L}\\d])';

// ---------------------------------------------------------------------------------------------------------------
// Parents' article

/** True if `titel` starts with the word(s) `name` ("Checkliste vor …", not "Checklisten"). */
const beginntMit = (titel: string, name: string) =>
  titel.startsWith(name) && !/^[\p{L}\d]/u.test(titel.slice(name.length));

const WARNUNG = {
  de: {
    artikel: () => DE.find((a) => a.id === ELTERNARTIKEL.original),
    hals: new RegExp(`${W}Hals(?:es)?${E}`, 'u'),
    verneinung: new RegExp(`${W}(?:nie|niemals|niemand|niemandem|nicht|kein\\p{L}*|weder)${E}`, 'iu'),
  },
  en: {
    artikel: () => EN.find((a) => a.data.original === ELTERNARTIKEL.original),
    hals: new RegExp(`${W}necks?${E}`, 'iu'),
    verneinung: new RegExp(`${W}(?:never|not|no|neither|nor|nobody|no one)${E}|n[’']t${E}`, 'iu'),
  },
} as const;

/** True if `text` names the neck as a whole word and has a negation ("nie um den Hals", "never around the neck"). */
const warntVorHals = (sprache: Sprache, text: string) =>
  WARNUNG[sprache].hals.test(text) && WARNUNG[sprache].verneinung.test(text);

/** The emergency number as a whole number: "Notruf 112", "**112**"; not "1120", "0112" or "1.112". */
const NOTRUF = /(?<![\p{L}\d]|\d[.,])112(?![\p{L}\d]|[.,]\d)/u;

/** Words in the heading of the emergency section, never the whole heading. */
const NOTFALL: Record<Sprache, RegExp> = {
  de: new RegExp(`${W}(?:verbr[ae]nn\\p{L}*|Brandwunde\\p{L}*|Notf[äa]ll\\p{L}*|Erste[-\\s]+Hilfe)`, 'iu'),
  en: new RegExp(`${W}(?:burn(?:s|t|ed|ing)?|emergenc(?:y|ies)|first[-\\s]+aid)${E}`, 'iu'),
};

/** The external URLs a text links to: inline links "[text](https://…)" and autolinks "<https://…>". */
const externeLinks = (text: string) =>
  [...text.matchAll(/\]\(\s*<?(https?:\/\/[^\s>)]+)|<(https?:\/\/[^\s>]+)>/g)].map((t) => (t[1] ?? t[2])!);

/** The list items of a section, each only up to its first blank line (no paragraph after the list). */
const punkteKurz = (text: string) => punkte(text).map((p) => p.split(/\n[ \t]*\n/)[0]!.trim());

/** Bullet items that are questions: "- Hört dein Kind sofort auf, wenn du „Stopp“ sagst?" */
const fragen = (text: string) => punkteKurz(text).filter((p) => /^[-*+][ \t]/.test(p) && /\?[“”"’'»«)]*$/.test(p));

/** Items of a numbered list: "1. **Zuschauen.** …", "2) …". */
const schritte = (text: string) => punkteKurz(text).filter((p) => /^\d+[.)][ \t]/.test(p));

/** At least this many questions and steps (today 5 each), so that one left-over item does not count as the list. */
const MINDESTENS = 3;

describe.each(['de', 'en'] as const)('parents’ article (%s)', (sprache) => {
  const namen = ELTERNARTIKEL[sprache];
  const artikel = WARNUNG[sprache].artikel();
  const body = artikel?.body ?? '';
  const titel = abschnitte(body).map((a) => a.titel);

  it('exists', () => {
    expect(artikel, `no ${sprache} article for ${ELTERNARTIKEL.original}`).toBeDefined();
  });

  it(`has the section „${namen.checkliste} …“ right after „${namen.kurz}“`, () => {
    const kurz = titel.findIndex((t) => beginntMit(t, namen.kurz));
    expect(kurz, `## headings: ${titel.join(' | ')}`).toBeGreaterThanOrEqual(0);
    expect(beginntMit(titel[kurz + 1] ?? '', namen.checkliste), `## headings: ${titel.join(' | ')}`).toBe(true);
  });

  it('says in one checklist item never to carry the set around the neck (neck and a negation)', () => {
    const listen = abschnitte(body).filter((a) => beginntMit(a.titel, namen.checkliste));
    expect(listen, `## headings: ${titel.join(' | ')}`).toHaveLength(1);
    const items = punkte(listen[0]!.text);
    expect(items.length).toBeGreaterThan(0);
    expect(
      items.filter((t) => warntVorHals(sprache, t)),
      `checklist items:\n${items.join('\n')}`,
    ).not.toHaveLength(0);
  });

  it('names the emergency number 112 in one checklist item', () => {
    const listen = abschnitte(body).filter((a) => beginntMit(a.titel, namen.checkliste));
    expect(listen, `## headings: ${titel.join(' | ')}`).toHaveLength(1);
    const items = punkteKurz(listen[0]!.text);
    expect(items.length).toBeGreaterThan(0);
    expect(
      items.filter((t) => NOTRUF.test(t)),
      `checklist items:\n${items.join('\n')}`,
    ).not.toHaveLength(0);
  });

  it('has a section on burns or emergencies that names 112 and links to a first aid source from `quellen`', () => {
    const notfall = abschnitte(body).filter((a) => NOTFALL[sprache].test(a.titel));
    expect(notfall, `no ## heading on burns or emergencies: ${titel.join(' | ')}`).not.toHaveLength(0);
    const mit112 = notfall.filter((a) => NOTRUF.test(a.text));
    expect(mit112, `no 112 in: ${notfall.map((a) => a.titel).join(' | ')}`).not.toHaveLength(0);
    const quellen = new Set((artikel?.data.quellen ?? []).map((q) => q.url));
    const links = mit112.flatMap((a) => externeLinks(a.text));
    expect(links, `no external link in: ${mit112.map((a) => a.titel).join(' | ')}`).not.toHaveLength(0);
    expect(
      links.filter((url) => quellen.has(url)),
      `links ${links.join(', ')}; quellen ${[...quellen].join(', ')}`,
    ).not.toHaveLength(0);
  });

  it(`has a section with at least ${MINDESTENS} questions on whether the child is ready (bullet items ending in ?)`, () => {
    const anzahl = abschnitte(body).map((a) => fragen(a.text).length);
    expect(
      Math.max(0, ...anzahl),
      `questions per ## section: ${titel.map((t, i) => `${t}: ${anzahl[i]}`).join(' | ')}`,
    ).toBeGreaterThanOrEqual(MINDESTENS);
  });

  it(`has a section with the learning steps as a numbered list of at least ${MINDESTENS} items`, () => {
    const anzahl = abschnitte(body).map((a) => schritte(a.text).length);
    expect(
      Math.max(0, ...anzahl),
      `numbered items per ## section: ${titel.map((t, i) => `${t}: ${anzahl[i]}`).join(' | ')}`,
    ).toBeGreaterThanOrEqual(MINDESTENS);
  });
});

describe('features of the safety sections', () => {
  it.each([
    ['Ein Telefon für den Notruf 112 ist dabei.', true],
    ['wählst du sofort den Notruf **112**.', true],
    ['A phone for the emergency number 112 is at hand.', true],
    ['Notruf: 112', true],
    ['Die Nummer 1120 gibt es nicht.', false],
    ['Vorwahl 0112', false],
    ['Es kostet 1.112 Euro.', false],
    ['Der Stab wiegt 112g.', false],
    ['Ein Telefon ist dabei.', false],
  ] as const)('„%s“ names 112: %s', (text, erwartet) => {
    expect(NOTRUF.test(text)).toBe(erwartet);
  });

  it.each([
    ['de', 'Was tust du, wenn sich dein Kind verbrennt?', true],
    ['de', 'Wenn sich dein Kind verbrannt hat', true],
    ['de', 'Erste Hilfe bei Verbrennungen', true],
    ['de', 'Im Notfall', true],
    ['de', 'Checkliste vor dem ersten Funken', false],
    ['de', 'Brennbares wegräumen', false],
    ['de', 'Was ich selbst teste', false],
    ['en', 'What do you do if your child gets burnt?', true],
    ['en', 'Burns and first aid', true],
    ['en', 'In an emergency', true],
    ['en', 'Checklist before the first spark', false],
    ['en', 'Sunburnt hands', false],
    ['en', 'Choosing a burner', false],
  ] as const)('%s: heading „%s“ is about burns or emergencies: %s', (sprache, text, erwartet) => {
    expect(NOTFALL[sprache].test(text)).toBe(erwartet);
  });

  it('finds external links, not internal ones', () => {
    expect(externeLinks('etwa beim [Deutschen Roten Kreuz](https://www.drk.de/a/b/). Ich …')).toEqual([
      'https://www.drk.de/a/b/',
    ]);
    expect(externeLinks('[DRK](<https://www.drk.de/a/> "Titel") und <http://example.org/x>')).toEqual([
      'https://www.drk.de/a/',
      'http://example.org/x',
    ]);
    expect(externeLinks('[Vergleichstest](../../vergleichstest/) und [Artikel](../anderer-artikel/)')).toEqual([]);
    expect(externeLinks('Deutsches Rotes Kreuz, drk.de')).toEqual([]);
    // an address as code is no link
    expect(externeLinks('Die Adresse `https://www.drk.de/` steht im Impressum.')).toEqual([]);
  });

  it('counts questions only in bullet items and steps only in numbered items', () => {
    const text =
      'Fragen:\n\n- Hört dein Kind auf „Stopp“?\n- Kann es ruhig sitzen?\n- Das ist keine Frage.\n\n' +
      'Wenn du zögerst: Warte noch?\n\n1. **Zuschauen.** Du zeigst es.\n2) Üben?\n- Kein Schritt.\n';
    expect(fragen(text)).toEqual(['- Hört dein Kind auf „Stopp“?', '- Kann es ruhig sitzen?']);
    expect(schritte(text)).toEqual(['1. **Zuschauen.** Du zeigst es.', '2) Üben?']);
  });
});

describe('words for the neck', () => {
  it.each([
    ['de', 'Stab und Striker in die Hosentasche, nie um den Hals.', true],
    ['de', 'Das Set hängt niemandem um den Hals.', true],
    ['de', 'Das Set nicht um den Hals hängen.', true],
    ['de', 'Das Set um den Hals tragen.', false],
    ['de', 'Kein Halstuch tragen.', false],
    ['de', 'Nie an die Halskette hängen.', false],
    ['en', 'Rod and striker in a pocket, never around the neck.', true],
    ['en', 'Do not hang the set around your neck.', true],
    ['en', 'Wear the set around the neck.', false],
    ['en', 'Never hang it on a necklace.', false],
  ] as const)('%s: „%s“ is a neck warning: %s', (sprache, text, erwartet) => {
    expect(warntVorHals(sprache, text)).toBe(erwartet);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// Age groups as a rule

const STRICH = '[-‐‑‒–—]';
// Ages that matter for children; "ein"/"one" left out, they are too common outside ages ("children of one family").
const ZAHLWORT_DE = [
  'zwei',
  'drei',
  'vier',
  'fünf',
  'sechs',
  'sieben',
  'acht',
  'neun',
  'zehn',
  'elf',
  'zwölf',
  'dreizehn',
  'vierzehn',
  'fünfzehn',
  'sechzehn',
  'siebzehn',
  'achtzehn',
] as const;
const ZAHLWORT_EN = [
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
] as const;
/** One or two digits or a whole number word ("ten", not "tend"; "Achtjährige" too); a year ("2026") is no age. */
const ZAHL_DE = `${W}(?:\\d{1,2}(?!\\d)|(?:${ZAHLWORT_DE.join('|')})(?=jährig|[^\\p{L}\\d]|$))`;
const ZAHL_EN = `${W}(?:\\d{1,2}(?!\\d)|(?:${ZAHLWORT_EN.join('|')})${E})`;
/** German number words capitalised, for the noun "Achtjährige". */
const ZAHLWORT_DE_GROSS = ZAHLWORT_DE.map((w) => w[0]!.toUpperCase() + w.slice(1)).join('|');
/** Not followed by a unit or a group of people: "Kinder bis 10 cm", "child between two adults". */
const KEINE_EINHEIT =
  '(?!\\s*(?:[.,]\\d+\\s*)?(?:cm|mm|m|meter\\p{L}*|metre\\p{L}*|g|kg|gramm|grams?|€|euro|%|°|grad|uhr|min\\p{L}*|' +
  'sek\\p{L}*|sec\\p{L}*|stunden?|hours?|personen|people|leute|erwachsene\\p{L}*|adults?|zuschauer\\p{L}*|' +
  'onlookers?|familien|families)(?![\\p{L}]))';

interface Muster {
  name: string;
  re: RegExp;
  /** Counts only in a block that speaks of children or age (`kontext` of the language). */
  kontext: boolean;
}

const muster = (name: string, quelle: string, kontext = false, flags = 'giu'): Muster => ({
  name,
  re: new RegExp(quelle, flags),
  kontext,
});

interface Regeln {
  muster: Muster[];
  /** Words that make a block speak of children or age. */
  kontext: RegExp;
  /** Words that make a sentence report an age from a source instead of stating a rule. */
  zuschreibung: RegExp;
  /** The words that name who took part in the operator's practical test: an age inside them is a report. */
  teilnehmer: RegExp;
}

const Z = ZAHL_DE;
const N = ZAHL_EN;

const REGELN: Record<Sprache, Regeln> = {
  de: {
    muster: [
      muster('ab … Jahren', `${W}ab\\s+(?:dem\\s+|einem\\s+Alter\\s+von\\s+)?${Z}\\.?\\s*(?:Lebens)?(?:jahr|J\\.)`),
      muster('ab …+', `${W}ab\\s+${Z}\\s*\\+`),
      muster('im Alter von …', `${W}im\\s+Alter\\s+(?:von|zwischen|ab|bis|unter|über)\\s+${Z}`),
      muster('Altersgruppe …', `${W}Alters(?:gruppe|stufe|klasse|spanne)n?\\s+(?:von\\s+)?${Z}`),
      muster(
        'Kinder ab/unter/über/zwischen …',
        `${W}Kind(?:er|ern)?\\s+(?:(?:ab|unter|über|bis)\\s+${Z}|(?:zwischen|von)\\s+${Z}\\s*(?:und|bis|${STRICH})\\s*${Z})${KEINE_EINHEIT}`,
      ),
      muster('… Lebensjahr', `${Z}\\.?\\s*Lebensjahr`),
      // the noun names people of that age ("5- bis 8-Jährige", "Achtjährige"); the adjective ("20-jährige
      // Erfahrung") counts only in a block about children (below)
      muster('…-Jährige', `${W}(?:\\d{1,2}\\s*${STRICH}\\s*J|(?:${ZAHLWORT_DE_GROSS})j)ährige[nr]?${E}`, false, 'gu'),
      muster('Grundschulalter …', `(?:Grundschul|Vorschul|Kindergarten|Schul|Jugend|Teenager)alter(?!nativ)`),
      muster('zwischen … und … Jahren', `${W}zwischen\\s+${Z}\\s+und\\s+${Z}\\s+(?:Lebens)?jahr`, true),
      muster(
        '… bis … Jahre',
        `${Z}\\s*${STRICH}?\\s*(?:bis|${STRICH})\\s*${Z}\\s*${STRICH}?\\s*(?:(?:Lebens)?jahr|jährig)`,
        true,
      ),
      muster('unter/bis … Jahren', `${W}(?:unter|bis)\\s+${Z}\\s+(?:Lebens)?jahr`, true),
      muster('…-jährig', `${Z}\\s*${STRICH}?\\s*jährig`, true),
      muster('… Jahre alt', `${Z}\\s+Jahre\\s+alt`, true),
      muster('mit … Jahren', `${W}mit\\s+${Z}\\s+Jahren`, true),
      muster('älter/jünger als …', `${W}(?:älter|jünger)\\s+als\\s+${Z}`, true),
      muster('…+', `${Z}\\s*\\+(?![\\d+])`, true),
    ],
    // nouns are capitalised: "Kind", "Kinderhand", "Schulkinder", "Altersangabe"; not "Alternative"
    kontext: new RegExp(
      `${W}(?:Kind(?:es|er|ern)?${E}|Kinder\\p{Ll}+|\\p{Lu}\\p{Ll}+kind(?:es|er|ern)?${E}|kind(?:gerecht|lich)\\p{Ll}*|` +
        `Alter(?:s\\p{Ll}*)?${E}|Eltern\\p{Ll}*|Schüler\\p{Ll}*|Grundschul\\p{Ll}*|Kita${E}|Jugendlich\\p{Ll}*)`,
      'u',
    ),
    zuschreibung: new RegExp(
      `${W}(?:Hersteller\\p{L}*|laut(?!\\s+mein)|\\p{L}*gesetz\\p{L}*|\\p{L}*verordnung\\p{L}*|Verpackung\\p{L}*|` +
        `mein(?:e|em|en|er)?\\s+(?:Tochter|Töchter|Sohn|Söhne|Kind|Kinder|Kindern|Neffe\\p{L}*|Nichte\\p{L}*|Enkel\\p{L}*))${E}`,
      'iu',
    ),
    teilnehmer: new RegExp(`${W}Praxistest\\s+mit\\s+Kindern\\s+von\\s+5\\s+bis\\s+10\\s+Jahren${E}`, 'gu'),
  },
  en: {
    muster: [
      muster('aged …', `${W}aged\\s+(?:between\\s+|from\\s+|under\\s+|over\\s+|up\\s+to\\s+)?${N}`),
      muster('age(s) …', `${W}ages?\\s+(?:of\\s+|from\\s+|between\\s+|group\\s+|range\\s+|bracket\\s+)?${N}`),
      muster('… years of age', `${N}\\s*${STRICH}?\\s*years?\\s+of\\s+age${E}`),
      muster('…-year-olds', `${N}\\s*${STRICH}?\\s*years?\\s*${STRICH}?\\s*olds${E}`),
      muster('school age …', `${W}(?:primary[-\\s]school|preschool|nursery|school)[-\\s]age${E}`),
      muster(
        'children under/between …',
        `${W}(?:child|children|kids?)\\s+(?:(?:under|over|aged|up\\s+to)\\s+${N}|(?:between|from|of)\\s+${N}\\s*(?:and|to|${STRICH})\\s*${N})${KEINE_EINHEIT}`,
      ),
      muster('between … and … years', `${W}between\\s+${N}\\s+and\\s+${N}\\s+years?${E}`, true),
      muster('… to … years', `${N}\\s*(?:to|${STRICH})\\s*${N}\\s*${STRICH}?\\s*years?${E}`, true),
      muster('under … years', `${W}(?:under|up\\s+to)\\s+${N}\\s+years?${E}`, true),
      muster('from … years', `${W}from\\s+${N}\\s+years?${E}`, true),
      muster('… years and over', `${N}\\s+years?\\s+(?:and|or)\\s+(?:over|up|older|above)${E}`, true),
      muster('… years old', `${N}\\s*${STRICH}?\\s*years?\\s*${STRICH}?\\s*olds?${E}`, true),
      muster('older/younger than …', `${W}(?:older|younger)\\s+than\\s+${N}`, true),
      muster('…+', `${N}\\s*\\+(?![\\d+])`, true),
    ],
    // whole words: not "kind", "kindling" or "parentheses"
    kontext: new RegExp(
      `${W}(?:child(?:ren|hood)?|kids?|ages?|aged|parents?|parenting|pupils?|schools?|teens?|teenagers?|toddlers?)${E}`,
      'iu',
    ),
    zuschreibung: new RegExp(
      `${W}(?:manufacturer\\p{L}*|according\\s+to(?!\\s+my${E})|laws?|legal\\p{L}*|regulations?|statutory|packaging|` +
        `my\\s+(?:daughters?|sons?|child|children|kids?|nephews?|nieces?|grand\\p{L}+))${E}`,
      'iu',
    ),
    teilnehmer: new RegExp(`${W}practical\\s+test\\s+with\\s+children\\s+aged\\s+5\\s+to\\s+10${E}`, 'gu'),
  },
};

const ALTERSGRUPPEN = (rechnerDaten as unknown as RechnerDaten).stablaenge_nach_alter.altersgruppen;
const REGELGRUPPEN = ALTERSGRUPPEN.filter((g) => g.laenge_status === 'regel');
/** The highest age of the data: the group reaching it has no upper age in the text („ab 18 Jahren“, "from age 18"). */
const HOECHSTES_ALTER = Math.max(...ALTERSGRUPPEN.map((g) => g.bis));

/**
 * The operator's rules for the rod length as src/data/rechner.json holds them: one per length of the groups with the
 * rule, from the youngest age of those groups, by age. Since 18 December 2026 from 5 years at least 20 cm, from 9 years
 * 15 cm, from 12 years 12 cm, from 15 years 9,5 cm, from 18 years 7,5 cm.
 */
const BETREIBERREGELN = [...new Set(REGELGRUPPEN.map((g) => g.laenge_mm.min))]
  .map((min) => ({
    ab_jahren: Math.min(...REGELGRUPPEN.filter((g) => g.laenge_mm.min === min).map((g) => g.von)),
    mindestens_cm: min / 10,
  }))
  .sort((a, b) => a.ab_jahren - b.ab_jahren);

/** An age as a digit or a number word, as a whole word: 5 or "fünf", not 50 or "fünfzehn". */
const alterWort = (sprache: Sprache, alter: number) =>
  `(?:${alter}|${(sprache === 'de' ? ZAHLWORT_DE : ZAHLWORT_EN)[alter - 2]})(?![\\p{L}\\d])`;

/** A length in cm as the language writes it, as a pattern: "7,5" in German, "7.5" in English. */
const cmWort = (sprache: Sprache, cm: number) =>
  sprache === 'de' ? String(cm).replace('.', ',') : String(cm).replace('.', '\\.');

const KIND_DE = '(?:Kind(?:er|ern)?\\s+)?';
const KIND_EN = '(?:(?:child|children|kids?)\\s+)?';
const JAHRE_DE = `(?:\\s+Jahr(?:e|en)?${E})?`;

/** One rule as an article may name it: the words around the age of the rule (a match must lie inside them), its length. */
interface Ausnahme {
  alter: RegExp;
  laenge: RegExp;
}

/**
 * The rules per language: the age ("ab 5 Jahren", "Kinder ab 5", "from age 5", "from 5 years") and the rod length
 * ("mindestens 20 cm", "at least 20 cm"), in the order of BETREIBERREGELN.
 */
const REGEL_AUSNAHMEN: Record<Sprache, Ausnahme[]> = {
  de: BETREIBERREGELN.map((r) => ({
    alter: new RegExp(`${W}${KIND_DE}ab\\s+${alterWort('de', r.ab_jahren)}${JAHRE_DE}`, 'giu'),
    laenge: new RegExp(`${W}mindestens\\s+${cmWort('de', r.mindestens_cm)}\\s*cm${E}`, 'giu'),
  })),
  en: BETREIBERREGELN.map((r) => ({
    alter: new RegExp(
      `${W}${KIND_EN}from\\s+(?:age\\s+${alterWort('en', r.ab_jahren)}|${alterWort('en', r.ab_jahren)}\\s+years?${E})`,
      'giu',
    ),
    laenge: new RegExp(`${W}at\\s+least\\s+${cmWort('en', r.mindestens_cm)}\\s*cm${E}`, 'giu'),
  })),
};

/**
 * Each group with its own length right beside it, as the lists of the articles name the groups: „für 5 bis 8 Jahre
 * mindestens 20 cm“, „für 9 bis 11 Jahre 15 cm“, „ab 18 Jahren 7,5 cm“; "at least 20 cm for age 5 to 8", "15 cm for age 9
 * to 11", "7.5 cm from age 18". The open form ("ab", "from") only for the group without an upper age.
 */
const GRUPPEN_MIT_LAENGE: Record<Sprache, RegExp[]> = {
  de: REGELGRUPPEN.map((g) => {
    const alter =
      g.bis >= HOECHSTES_ALTER
        ? `ab\\s+${alterWort('de', g.von)}\\s+Jahren`
        : `${alterWort('de', g.von)}\\s+bis\\s+${alterWort('de', g.bis)}\\s+Jahren?`;
    return new RegExp(
      `${W}(?:für\\s+)?${alter}\\s+(?:mindestens\\s+)?${cmWort('de', g.laenge_mm.min / 10)}\\s*cm${E}`,
      'giu',
    );
  }),
  en: REGELGRUPPEN.map((g) => {
    const alter =
      g.bis >= HOECHSTES_ALTER
        ? `from\\s+age\\s+${alterWort('en', g.von)}`
        : `for\\s+age\\s+${alterWort('en', g.von)}\\s+to\\s+${alterWort('en', g.bis)}`;
    return new RegExp(`${W}(?:at\\s+least\\s+)?${cmWort('en', g.laenge_mm.min / 10)}\\s*cm\\s+${alter}`, 'giu');
  }),
};

/**
 * How a note of the data file names its age (once, as whole words, inside the sentence since 23 December 2026), and how
 * a sentence of an article names it instead.
 */
const HINWEIS_ALTER = {
  de: { wort: /(?<![\p{L}\d])ab diesem Alter(?![\p{L}\d])/u, ersatz: (von: number) => `ab ${von} Jahren` },
  en: { wort: /(?<![\p{L}\d])from this age(?![\p{L}\d])/u, ersatz: (von: number) => `from age ${von}` },
} as const;

/**
 * The notes of the groups as an article may say them: the note of the data file (German) or its translation
 * (hinweisEn), with the youngest age of the group for "diesem Alter" / "this age", as a sentence of its own.
 */
const HINWEIS_SAETZE: Record<Sprache, string[]> = {
  de: ALTERSGRUPPEN.filter((g) => g.hinweis).map((g) =>
    g.hinweis!.replace(HINWEIS_ALTER.de.wort, HINWEIS_ALTER.de.ersatz(g.von)),
  ),
  en: ALTERSGRUPPEN.filter((g) => g.hinweis).map((g) =>
    hinweisEn(g.hinweis).replace(HINWEIS_ALTER.en.wort, HINWEIS_ALTER.en.ersatz(g.von)),
  ),
};

/** Where a pattern first matches in a text (-1: nowhere). */
const zuerst = (re: RegExp, text: string) => [...text.matchAll(re)][0]?.index ?? -1;

/** True if a match from `start` to `ende` lies inside a match of `re` in `block`. */
const innerhalb = (re: RegExp, block: string, start: number, ende: number) =>
  [...block.matchAll(re)].some((w) => w.index <= start && w.index + w[0].length >= ende);

/**
 * True if a match (from `start` to `ende` in `block`, in sentence `satz`) names an age of the operator's rules: inside a
 * group with its own length right beside it; or inside the words of the youngest age of a rule whose sentence names the
 * length of that rule, every other rule whose age and length the sentence names too standing in the same order as its
 * length; or in the note of a group with its age, as a sentence of its own.
 */
const istBetreiberregel = (sprache: Sprache, block: string, start: number, ende: number, satz: string) => {
  if (GRUPPEN_MIT_LAENGE[sprache].some((re) => innerhalb(re, block, start, ende))) return true;
  if (HINWEIS_SAETZE[sprache].includes(satz.trim())) return true;
  const regeln = REGEL_AUSNAHMEN[sprache];
  return regeln.some(
    (r) =>
      zuerst(r.laenge, satz) >= 0 &&
      innerhalb(r.alter, block, start, ende) &&
      regeln.every((o) => {
        if (o === r || zuerst(o.alter, satz) < 0 || zuerst(o.laenge, satz) < 0) return true;
        return zuerst(r.alter, satz) < zuerst(o.alter, satz) === zuerst(r.laenge, satz) < zuerst(o.laenge, satz);
      }),
  );
};

/** The oldest age with the Sharpal on the Silent Bushcraft XXXL (operator, 1 January 2027): the year before the Wildo. */
const BIS_SHARPAL = ANDERER_STRIKER_AB_ALTER - 1;

/**
 * The operator's rule on the striker of the Silent Bushcraft XXXL as the striker article names it: the words around the
 * age (a match must lie inside them) and what its sentence must name besides.
 */
const STRIKER_REGEL: Record<Sprache, { worte: RegExp; satz: RegExp[] }> = {
  de: {
    worte: new RegExp(`${W}für\\s+Kinder\\s+und\\s+Jugendliche\\s+bis\\s+${BIS_SHARPAL}\\s+Jahre${E}`, 'gu'),
    satz: [/Silent Bushcraft XXXL/u, /Sharpal/u],
  },
  en: {
    worte: new RegExp(`${W}for\\s+children\\s+and\\s+teenagers\\s+up\\s+to\\s+age\\s+${BIS_SHARPAL}${E}`, 'gu'),
    satz: [/Silent Bushcraft XXXL/u, /Sharpal/u],
  },
};

/** True if a match (from `start` to `ende` in `block`, in sentence `satz`) lies inside the words of that rule. */
const istStrikerRegel = (sprache: Sprache, block: string, start: number, ende: number, satz: string) =>
  STRIKER_REGEL[sprache].satz.every((re) => re.test(satz)) &&
  innerhalb(STRIKER_REGEL[sprache].worte, block, start, ende);

/** Ends of sentences: a sentence mark before a space and a capital, a quote or a bracket, or a line break. */
const SATZENDE = /[.!?…](?=\s+[\p{Lu}„“"‘‚'(\[])|\n/gu;

/** The sentence (or line) of a block around a match from `start` to `ende`. */
function satzUm(block: string, start: number, ende: number): string {
  let anfang = 0;
  for (const g of block.matchAll(SATZENDE)) {
    const nach = g.index + g[0].length;
    if (nach <= start) anfang = nach;
    else if (g.index >= ende) return block.slice(anfang, nach);
  }
  return block.slice(anfang);
}

/** Age groups stated as a rule in a text: "<pattern>: „<match>“", block by block (blank lines). */
function altersangaben(text: string, sprache: Sprache): string[] {
  const regeln = REGELN[sprache];
  return text.split(/\n[ \t]*\n/).flatMap((block) => {
    const mitKontext = regeln.kontext.test(block);
    return regeln.muster
      .filter((m) => !m.kontext || mitKontext)
      .flatMap((m) =>
        [...block.matchAll(m.re)]
          .filter((t) => {
            const ende = t.index + t[0].length;
            const satz = satzUm(block, t.index, ende);
            return (
              !regeln.zuschreibung.test(satz) &&
              !istBetreiberregel(sprache, block, t.index, ende, satz) &&
              !istStrikerRegel(sprache, block, t.index, ende, satz) &&
              !innerhalb(regeln.teilnehmer, block, t.index, ende)
            );
          })
          .map((t) => `${m.name}: „${t[0]}“`),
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
    // the sentence that stood in feuerstahl-benutzen.md before
    'Je geringer die Handkraft, desto länger sollte der Feuerstahl sein. Dies ist bei Kindern im Alter zwischen 5 und 8 Jahren besonders wichtig.',
    'Funkenschlagen ist ab 8 Jahren möglich.',
    'Ab acht Jahren geht das.',
    'Erst ab dem 6. Lebensjahr.',
    'Ab einem Alter von 7 Jahren.',
    'Geeignet für Kinder von 5 bis 8 Jahren.',
    'Für Kinder 5–8 Jahre.',
    'Für 5- bis 8-Jährige reicht ein kurzer Stab.',
    'Kinder zwischen fünf und acht Jahren brauchen Hilfe.',
    'Kinder unter 6 sollten zuschauen.',
    'Kinder über 8 Jahre schaffen das allein.',
    'Achtjährige Kinder schaffen das.',
    'Ein 8 Jahre altes Kind schafft das.',
    'Mit 8 Jahren kann ein Kind das.',
    'Kinder, die älter als 8 Jahre sind.',
    'Im Grundschulalter geht das.',
    'Kinder bis 10 Jahre brauchen einen längeren Stab.',
    'Die Altersgruppe 5–8 kommt damit klar.',
    'Geeignet ab 8+.',
    'Für Kinder 8+.',
    // a source in one sentence does not cover the next
    'Laut Hersteller ab 8 Jahren. Ich empfehle es Kindern ab 6 Jahren.',
    // the operator's rule covers exactly its own age with its own rod length in the same sentence
    'Kinder ab 5 Jahren dürfen allein Funken schlagen.',
    'Ein Stab mit mindestens 20 cm ist für Kinder ab 6 Jahren geeignet.',
    'Ein Stab mit mindestens 15 cm ist für Kinder ab 5 Jahren geeignet.',
    'Ein Stab mit 20 cm ist für Kinder ab 5 Jahren geeignet.',
    'Ein Stab mit mindestens 20 cm ist gut. Kinder ab 5 Jahren schaffen das.',
    'Mit mindestens 20 cm geht es für Kinder unter 5 Jahren.',
    'Mit mindestens 20 cm geht es für Kinder zwischen 5 und 8 Jahren.',
    'Mit mindestens 20 cm Stablänge geht es ab 5 Jahren, ab 8 Jahren allein.',
    'Mit mindestens 20 cm geht es ab 5+.',
    // other bounds, also those the calculator named before every group had the rule (until 13 December 2026)
    'Mit mindestens 20 cm geht es für Kinder bis 12 Jahre.',
    'Kinder bis 15 Jahre dürfen allein Funken schlagen.',
    'Mit mindestens 20 cm geht es für Kinder unter 16 Jahren.',
    'Ab 16 Jahren dürfen Jugendliche allein Funken schlagen.',
    'Die Stablänge ist ab 16 Jahren eine Annahme.',
    'Mit mindestens 20 cm Stablänge geht es bis 15 Jahre, ab 16 Jahren allein.',
    'Mindestens 20 cm bis 15 Jahre. Ab 17 Jahren ist sie eine Annahme.',
    'Die Stablänge folgt bis 15 Jahre meiner Regel: mindestens 20 cm Gesamtlänge, geeignet für Kinder ab 5 Jahren. Ab 16 Jahren ist sie eine Annahme.',
    'Der Rechner gibt die Stablänge aus: bis 15 Jahre nach meiner Regel (Gesamtlänge mindestens 20 cm), ab 16 Jahren als Annahme.',
    // the second rule (from 16 years at least 7,5 cm) covers exactly its age with its length, in the order of the rules
    'Ab 16 Jahren genügen mindestens 20 cm.',
    'Ab 14 Jahren genügen mindestens 7,5 cm.',
    'Mit mindestens 7,5 cm geht es für Kinder ab 5 Jahren.',
    'Ab 16 Jahren mindestens 75 cm.',
    'Ab 16 Jahren mindestens 20 cm Gesamtlänge, für Kinder ab 5 Jahren mindestens 7,5 cm.',
    'Mit mindestens 7,5 cm geht es ab 16 Jahren, ab 12 Jahren mit Hilfe.',
    // "laut meiner Regel" names no source
    'Laut meiner Regel dürfen Kinder ab 8 Jahren allein Funken schlagen.',
    // the rules before 18 December 2026 (from 16 years at least 7,5 cm) are no rule of the data any more
    'Ab 16 Jahren genügt ein Stab mit mindestens 7,5 cm.',
    'Ab sechzehn Jahren genügen mindestens 7,5 cm.',
    'Die Stablänge folgt meiner Regel: mindestens 20 cm Gesamtlänge, geeignet für Kinder ab 5 Jahren, ab 16 Jahren mindestens 7,5 cm.',
    // a group with another length, a group the data do not have, the open form for a group with an upper age
    'Für Kinder gilt: für 5 bis 8 Jahre mindestens 15 cm.',
    'Für Kinder gilt: für 9 bis 12 Jahre mindestens 15 cm.',
    'Für Kinder gilt: für 5 bis 15 Jahre mindestens 20 cm.',
    'Für Kinder gilt: für 15 bis 17 Jahre 7,5 cm.',
    'Für Kinder gilt: für 12 bis 14 Jahre 12 cm, für 15 bis 18 Jahre 9,5 cm.',
    'Für Kinder ab 15 Jahren 9,5 cm.',
    'Ab 18 Jahren genügen mindestens 9,5 cm.',
    // the note of a group only with its own age, word for word, as a sentence of its own
    'Nach meiner Einschätzung darf es ab 12 Jahren auch ein härterer Stab sein.',
    'Nach meiner Einschätzung darf es ab 15 Jahren auch ein weicher Stab sein.',
    'Nach meiner Einschätzung darf es ab 15 Jahren auch ein härterer Stab sein, ab 12 Jahren mit Hilfe.',
    'Nach meiner Einschätzung darf es ab 15 Jahren auch ein härterer Stab sein. Ab 15 Jahren darf es auch ein härterer Stab sein.',
    // the note without the assessment (its wording until 23 December 2026) or as experience is no rule of the data
    'Ab 15 Jahren darf es auch ein härterer Stab sein.',
    'Nach meiner Erfahrung darf es ab 15 Jahren auch ein härterer Stab sein.',
    'Nach meiner Einschätzung darf es ab diesem Alter auch ein härterer Stab sein, also ab 15 Jahren.',
    // the words of the practical test cover only themselves (operator 22 December 2026)
    'Für Kinder von 5 bis 10 Jahren geeignet.',
    'Mein Praxistest mit Kindern von 5 bis 10 Jahren zeigt: Kinder ab 3 Jahren schaffen das.',
    'Mein Praxistest mit Kindern von 5 bis 12 Jahren.',
    'Mein Test mit Kindern von 5 bis 10 Jahren.',
    // the words of the rule on the striker cover only themselves, in a sentence with the set and the Sharpal
    // (operator 1 January 2027)
    'Ich empfehle diesen Stab für Kinder und Jugendliche bis 14 Jahre.',
    'Den Silent Bushcraft XXXL empfehle ich für Kinder und Jugendliche bis 14 Jahre.',
    'Den Sharpal empfehle ich für Kinder und Jugendliche bis 14 Jahre.',
    'Den Silent Bushcraft XXXL mit dem Sharpal empfehle ich trotzdem. Er passt für Kinder und Jugendliche bis 14 Jahre.',
    'Den Silent Bushcraft XXXL mit dem Sharpal empfehle ich für Kinder bis 14 Jahre.',
    'Den Silent Bushcraft XXXL mit dem Sharpal empfehle ich für Kinder und Jugendliche bis 13 Jahre.',
    'Den Silent Bushcraft XXXL mit dem Sharpal empfehle ich für Kinder und Jugendliche bis 15 Jahre.',
    'Den Silent Bushcraft XXXL mit dem Sharpal empfehle ich für Kinder und Jugendliche bis 14 Jahre, ab 8 Jahren allein.',
  ])('de: finds the age group in „%s“', (satz) => {
    expect(altersangaben(satz, 'de')).not.toEqual([]);
  });

  it.each([
    // the sentence that stood in how-to-use-a-ferro-rod.md before
    'The less hand strength you have, the longer the ferro rod should be. This is especially important for children aged between 5 and 8.',
    'Suitable from the age of 8.',
    'Suitable from 8 years of age.',
    'Children can start from 8 years.',
    'For ages 5 to 8.',
    'Age 8 and up.',
    'Children 8 years and over can try.',
    'Children between 5 and 8 years need a longer rod.',
    'For children, 5–8 years is the right time.',
    'Children under 6 should watch.',
    'Most 8-year-olds manage it.',
    'Kids up to 10 years need help.',
    'Children from 6 to 10 can try it.',
    'Children older than 8 can try.',
    'Fine for school-age children.',
    'For ages ten and up.',
    'For children 8+.',
    'The manufacturer says 8 and over. I recommend it for children from 6 years.',
    // the operator's rule covers exactly its own age with its own rod length in the same sentence
    'Children from 5 years can strike sparks alone.',
    'A rod at least 20 cm long suits children from 6 years.',
    'A rod at least 15 cm long suits children from 5 years.',
    'A 20 cm rod suits children from 5 years.',
    'A rod at least 20 cm long is good. Children from 5 years manage it.',
    'With at least 20 cm it works for children under 5 years.',
    'With at least 20 cm it works for children between 5 and 8 years.',
    'Children with a rod at least 20 cm long can start from 5 years, and alone from 8 years.',
    'A rod at least 20 cm long suits children under age 5.',
    'With a rod at least 20 cm long, children can start from age 5 and work alone from age 8.',
    // other bounds, also those the calculator named before every group had the rule (until 13 December 2026)
    'With at least 20 cm it works up to age 12.',
    'Children up to age 15 may strike sparks alone.',
    'From age 16 teenagers may strike sparks alone.',
    'The rod length is an assumption from age 16.',
    'At least 20 cm up to age 15; from age 17 it is an assumption.',
    'The rod length follows my rule up to age 15: at least 20 cm overall, suitable for children from age 5. From age 16 it is an assumption.',
    'The calculator gives the rod length up to age 15 by my rule (at least 20 cm overall), from age 16 as an assumption.',
    // the second rule (from age 16 at least 7.5 cm) covers exactly its age with its length, in the order of the rules
    'From age 16 at least 20 cm is enough.',
    'From age 14 at least 7.5 cm is enough.',
    'With at least 7.5 cm it works for children from age 5.',
    'At least 75 cm from age 16.',
    'At least 20 cm overall from age 16, at least 7.5 cm from age 5.',
    'With at least 7.5 cm it works from age 16, and from age 12 with help.',
    // "according to my rule" names no source
    'According to my rule, children from age 8 may strike sparks alone.',
    // the rules before 18 December 2026 (from age 16 at least 7.5 cm) are no rule of the data any more
    'From age sixteen at least 7.5 cm is enough.',
    'The rod length follows my rule: at least 20 cm overall, suitable for children from age 5, and from age 16 at least 7.5 cm.',
    'The calculator gives the rod length for a given age by my rule (for children from age 5 at least 20 cm overall, from age 16 at least 7.5 cm).',
    // a group with another length, a group the data do not have, the open form for a group with an upper age
    'At least 15 cm for age 5 to 8.',
    'At least 20 cm for age 9 to 12.',
    '7.5 cm for age 15 to 17.',
    '12 cm for age 12 to 14 and 9.5 cm for age 15 to 18.',
    '9.5 cm from age 15.',
    'At least 9.5 cm from age 18.',
    // the note of a group only with its own age, word for word, as a sentence of its own
    'In my assessment, a harder rod is also allowed from age 12.',
    'In my assessment, a softer rod is also allowed from age 15.',
    'In my assessment, a harder rod is also allowed from age 15, and from age 12 with help.',
    'In my assessment, a harder rod is also allowed from age 15. From age 15, a harder rod is also allowed.',
    // the note without the assessment (its wording until 23 December 2026) or as experience is no rule of the data
    'From age 15, a harder rod is also allowed.',
    'In my experience, a harder rod is also allowed from age 15.',
    'In my assessment, a harder rod is also allowed from this age, that is from age 15.',
    // the words of the practical test cover only themselves (operator 22 December 2026)
    'Suitable for children aged 5 to 10.',
    'My practical test with children aged 5 to 10 showed it: children aged 3 manage too.',
    'My practical test with children aged 5 to 12.',
    'My test with children aged 5 to 10.',
    // the words of the rule on the striker cover only themselves, in a sentence with the set and the Sharpal
    // (operator 1 January 2027)
    'I recommend this rod for children and teenagers up to age 14.',
    'I recommend the Silent Bushcraft XXXL for children and teenagers up to age 14.',
    'I recommend the Sharpal for children and teenagers up to age 14.',
    'I still recommend the Silent Bushcraft XXXL with the Sharpal. It is good for children and teenagers up to age 14.',
    'I still recommend the Silent Bushcraft XXXL with the Sharpal for children up to age 14.',
    'I still recommend the Silent Bushcraft XXXL with the Sharpal for children and teenagers up to age 13.',
    'I still recommend the Silent Bushcraft XXXL with the Sharpal for children and teenagers up to age 15.',
    'I still recommend the Silent Bushcraft XXXL with the Sharpal for children and teenagers up to age 14, and alone from age 8.',
  ])('en: finds the age group in „%s“', (satz) => {
    expect(altersangaben(satz, 'en')).not.toEqual([]);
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
    // an age with its source is a report, not a rule
    'Laut Hersteller ist der Stab für Kinder ab 8 Jahren geeignet.',
    'Auf der Verpackung steht ab 8+ (Herstellerangabe, Stand 1. Dezember 2026).',
    'Die Abgabe ist gesetzlich erst ab 18 Jahren erlaubt.',
    'Laut Jugendschutzgesetz ist die Abgabe erst ab 18 Jahren erlaubt.',
    'Meine Tochter hat im Alter von 8 Jahren ihren ersten Funken geschlagen.',
    // the operator's rule, in the words the articles use
    'Für Kinder ab 5 Jahren sind Sets geeignet, deren Stab mindestens 20 cm lang ist, immer mit einem Erwachsenen direkt daneben.',
    'Die Stablänge folgt meiner Regel: mindestens 20 cm Gesamtlänge, geeignet für Kinder ab 5 Jahren.',
    'Im Rechner folgt die Stablänge meiner Regel (mindestens 20 cm Gesamtlänge, ab 5 Jahren).',
    'Nach meiner Regel Sets, deren Stab mindestens 20 cm lang ist, ab fünf Jahren.',
    // the rules of 18 December 2026 as the articles list them: each group with its own length, the note on 15 to 17
    'Die Mindestlängen folgen meiner Regel (Gesamtlänge des Stabs): für 5 bis 8 Jahre mindestens 20 cm, für 9 bis 11 Jahre 15 cm, für 12 bis 14 Jahre 12 cm, für 15 bis 17 Jahre 9,5 cm, ab 18 Jahren 7,5 cm. Nach meiner Einschätzung darf es ab 15 Jahren auch ein härterer Stab sein.',
    'Der Rechner zur Stablänge nach Alter folgt meiner Regel (Gesamtlänge des Stabs): für 5 bis 8 Jahre mindestens 20 cm, für 9 bis 11 Jahre 15 cm, für 12 bis 14 Jahre 12 cm, für 15 bis 17 Jahre 9,5 cm und ab 18 Jahren 7,5 cm.',
    'Nach meiner Einschätzung darf es ab 15 Jahren auch ein härterer Stab sein.',
    // the youngest age of a group with its length in the same sentence
    'Ab 18 Jahren genügt ein Stab mit mindestens 7,5 cm.',
    'Ab achtzehn Jahren genügen mindestens 7,5 cm.',
    'Für Kinder ab 12 Jahren genügen mindestens 12 cm.',
    // who took part in the operator's practical test (striker article, 22 December 2026)
    'Meinen Praxistest mit Kindern von 5 bis 10 Jahren habe ich bewusst so aufgebaut, dass Anfänger mehr Möglichkeiten für eine scharfe Kante haben.',
    // the operator's rule on the striker of the Silent Bushcraft XXXL (striker article, 1 January 2027)
    'Den Silent Bushcraft XXXL mit dem Sharpal empfehle ich für Kinder und Jugendliche bis 14 Jahre trotzdem: Beide haben einen großen Griff, das hilft bei wenig Handkraft.',
  ])('de: finds nothing in „%s“', (satz) => {
    expect(altersangaben(satz, 'de')).toEqual([]);
  });

  it.each([
    'There is no legal age limit for ferro rods, as of 22 October 2026.',
    'The age label is a manufacturer’s specification.',
    'A rod lasts 2 to 3 years.',
    'A 10 to 12 cm rod is easier for children.',
    'The child sits between two adults.',
    'Children from two families watched.',
    'Their ages tend to differ.',
    // "kind", "kindling", "alter" and "parentheses" do not speak of children or age
    'Use dry kindling: a rod lasts 2 to 3 years.',
    'That kind of rod lasts 2 to 3 years.',
    'Alter the angle, and the rod lasts 2 to 3 years.',
    'The values in parentheses: a rod lasts 2 to 3 years.',
    // an age with its source is a report, not a rule
    'According to the manufacturer, it is suitable for children aged 8 and over.',
    'The law allows sales only from 18 years of age.',
    'The packaging says 8+ for children (manufacturer’s specification).',
    'My daughter struck her first spark aged 8.',
    // the operator's rule, in the words the articles use
    'Sets whose rod is at least 20 cm long are suitable for children from 5 years, always with an adult right beside the child.',
    'In the calculator, the rod length follows my rule (at least 20 cm overall, from 5 years).',
    'My rule: a rod at least 20 cm long overall suits children from five years.',
    'My rule: a rod at least 20 cm long overall is suitable for children from age 5.',
    // the rules of 18 December 2026 as the articles list them: each group with its own length, the note on 15 to 17
    'The minimum lengths follow my rule (overall length of the rod): at least 20 cm for age 5 to 8, 15 cm for age 9 to 11, 12 cm for age 12 to 14, 9.5 cm for age 15 to 17 and 7.5 cm from age 18. In my assessment, a harder rod is also allowed from age 15.',
    'In my assessment, a harder rod is also allowed from age 15.',
    // the youngest age of a group with its length in the same sentence
    'From age 18, a rod of at least 7.5 cm is enough.',
    'From age eighteen at least 7.5 cm is enough.',
    'For children from age 12 at least 12 cm is enough.',
    // who took part in the operator's practical test (striker article, 22 December 2026)
    'I deliberately designed my practical test with children aged 5 to 10 so that beginners have more options for a sharp edge.',
    // the operator's rule on the striker of the Silent Bushcraft XXXL (striker article, 1 January 2027)
    'I still recommend the Silent Bushcraft XXXL with the Sharpal for children and teenagers up to age 14: both have a large handle, which helps when hand strength is limited.',
  ])('en: finds nothing in „%s“', (satz) => {
    expect(altersangaben(satz, 'en')).toEqual([]);
  });

  it('counts a duration only in a block about children or age', () => {
    expect(altersangaben('Ein Stab hält 2 bis 3 Jahre.\n\nKinder brauchen Aufsicht.', 'de')).toEqual([]);
    expect(altersangaben('Ein Stab hält 2 bis 3 Jahre, Kinder brauchen Aufsicht.', 'de')).not.toEqual([]);
    expect(altersangaben('A rod lasts 2 to 3 years.\n\nChildren need supervision.', 'en')).toEqual([]);
    expect(altersangaben('A rod lasts 2 to 3 years, children need supervision.', 'en')).not.toEqual([]);
  });
});

describe('the rules allowed are the operator rules of the data', () => {
  it('rechner.json gives every group a rod length by rule (operator 18 December 2026); the import rates children from 20 cm, read from set-regeln.json', () => {
    expect(BETREIBERREGELN).toEqual([
      { ab_jahren: 5, mindestens_cm: 20 },
      { ab_jahren: 9, mindestens_cm: 15 },
      { ab_jahren: 12, mindestens_cm: 12 },
      { ab_jahren: 15, mindestens_cm: 9.5 },
      { ab_jahren: 18, mindestens_cm: 7.5 },
    ]);
    expect(REGELGRUPPEN, 'every group has the rule').toEqual(ALTERSGRUPPEN);
    // each group has the length of the last rule that has begun at its youngest age, and no upper limit
    for (const g of ALTERSGRUPPEN) {
      const regel = BETREIBERREGELN.filter((r) => r.ab_jahren <= g.von).at(-1);
      expect(g.laenge_mm, `group ${g.von}–${g.bis}`).toEqual({ min: regel!.mindestens_cm * 10 });
    }
    // The label "for children" of the sets: the length of the youngest group, from set-regeln.json, which the script
    // takes from there.
    const regeln = JSON.parse(readFileSync(new URL('../../src/data/set-regeln.json', import.meta.url), 'utf8'));
    expect(regeln.kinder_min_gesamtlaenge_cm).toBe(BETREIBERREGELN[0]!.mindestens_cm);
    const skript = readFileSync(new URL('../../../tools/messdaten-import.py', import.meta.url), 'utf8');
    expect(skript).toMatch(/^KINDER_MIN_GESAMTLAENGE_CM = REGELN\["kinder_min_gesamtlaenge_cm"\]$/m);
    expect(skript).toMatch(
      /^REGELN = json\.loads\(\s*\(Path\(__file__\)\.resolve\(\)\.parent\.parent \/ "site\/src\/data\/set-regeln\.json"\)/m,
    );
    // No second assignment that would override it.
    expect(skript.match(/^KINDER_MIN_GESAMTLAENGE_CM\s*=/gm)).toHaveLength(1);
  });

  it('the rule on the striker of the Silent Bushcraft XXXL (operator 1 January 2027): up to 14 the upper age of a group of rechner.json, from 15 the youngest age of the next one', () => {
    expect([BIS_SHARPAL, ANDERER_STRIKER_AB_ALTER]).toEqual([14, 15]);
    const i = ALTERSGRUPPEN.findIndex((g) => g.bis === BIS_SHARPAL);
    expect(i, 'a group up to 14').toBeGreaterThanOrEqual(0);
    expect(ALTERSGRUPPEN[i + 1]?.von, 'the next group from 15').toBe(ANDERER_STRIKER_AB_ALTER);
  });

  it('the note of a group may stand with its age: the note of the data names its age as "this age", in both languages', () => {
    const mitHinweis = ALTERSGRUPPEN.filter((g) => g.hinweis);
    expect(
      mitHinweis.map((g) => [g.von, g.bis]),
      'groups with a note',
    ).toEqual([[15, 17]]);
    for (const sprache of ['de', 'en'] as const) {
      expect(HINWEIS_SAETZE[sprache], sprache).toHaveLength(mitHinweis.length);
      mitHinweis.forEach((g, i) => {
        const hinweis = sprache === 'de' ? g.hinweis! : hinweisEn(g.hinweis);
        // the age took the place of "diesem Alter" / "this age" (named once), and the rest of the note stays
        const wort = new RegExp(HINWEIS_ALTER[sprache].wort.source, 'gu');
        expect(hinweis.match(wort), `${sprache}: the note names its age once`).toHaveLength(1);
        expect(HINWEIS_SAETZE[sprache][i], sprache).toBe(
          hinweis.replace(HINWEIS_ALTER[sprache].wort, HINWEIS_ALTER[sprache].ersatz(g.von)),
        );
        expect(HINWEIS_SAETZE[sprache][i], sprache).not.toBe(hinweis);
      });
    }
    // Written out: the operator's assessment of 23 December 2026 and its translation.
    expect(HINWEIS_SAETZE.de).toEqual(['Nach meiner Einschätzung darf es ab 15 Jahren auch ein härterer Stab sein.']);
    expect(HINWEIS_SAETZE.en).toEqual(['In my assessment, a harder rod is also allowed from age 15.']);
  });
});

/** A harder rod as words: „härter…“ (härter, härteren …), "harder". */
const HAERTER: Record<Sprache, RegExp> = {
  de: /(?<![\p{L}])härter\p{L}*/giu,
  en: /(?<![\p{L}])harder(?![\p{L}])/giu,
};

describe.each(['de', 'en'] as const)('the harder rod in the parents’ article (%s)', (sprache) => {
  it('is named in one sentence only, the note of the data with its age: the operator’s assessment (23 December 2026)', () => {
    const artikel = WARNUNG[sprache].artikel();
    expect(artikel, `the ${sprache} parents’ article`).toBeDefined();
    // Every sentence (title, description, FAQ, alt text, body) that names a harder rod.
    const saetze = sichtbarerText(artikel!)
      .split(/\n[ \t]*\n/)
      .flatMap((block) =>
        [...block.matchAll(HAERTER[sprache])].map((t) => satzUm(block, t.index, t.index + t[0].length).trim()),
      );
    expect(saetze).toEqual(HINWEIS_SAETZE[sprache]);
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
    expect(altersangaben(sichtbarerText(artikel), spracheVon(artikel))).toEqual([]);
  });
});
