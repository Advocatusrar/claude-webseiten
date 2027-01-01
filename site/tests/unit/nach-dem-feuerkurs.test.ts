// The page for parents after the fire-lighting course (src/pages/nach-dem-feuerkurs.astro, /nach-dem-feuerkurs/, and
// its translation src/pages/en/after-the-fire-lighting-course.astro, /en/after-the-fire-lighting-course/), rendered in
// the Astro container with the real articles (source files, sammlungen.ts) and with changed ones:
// - one H1; breadcrumbs (start page, the page) the same as the BreadcrumbList, and one WebPage in the JSON-LD; the
//   hreflang pair and the language switcher to the other page; not in the main navigation;
// - the sections in this order since 18 December 2026 (operator's decision): the safety points, the age calculator, the
//   checklist, the measured sets (the h2 of the page in order, that of the calculator inside its section); right after
//   the list of the checklist one paragraph with the link to the article on using a rod and, while the article on
//   children is published, the sentence on its section on practising step by step, linked to that heading (operator,
//   24 December 2026; the id of the heading in the article source); the age
//   calculator exactly once (no lifetime calculator), every id of the page unique;
// - nothing about the calculator before it (the paragraph „Der Rechner darunter …“ / "The calculator below …" is gone);
//   its introduction ends, on this page only, with the sentence that the values say nothing about whether a child should
//   strike sparks yet (once on the page; the calculator pages without it: rechner-alter-seiten.test.ts); nothing outside
//   the calculator depends on its data (src/data/rechner.json): the rest of the page reads the same whatever lengths,
//   notes, statuses and rules the age groups have;
// - the operator's fixed supervision sentence (AUFSICHTSSATZ in tests/e2e/aufsicht.ts) once on the page, as an item of
//   the safety points (the checklist has its short form); the old „Kinder schlagen Funken immer nur unter Aufsicht.“ /
//   "Children only ever strike sparks under supervision." never;
// - links to the article on children ("Feuerstahl mit Kindern", "Ferro rods with children") and to the comparison; the
//   English page links no German page; without the (English) article there is no link to it and no German one instead;
// - no set recommended while no measured set is rated for children (every product "ungeprueft", fixtures): the page
//   says the suitability of the measured sets for children is not checked and that I recommend no particular product
//   for children until then; every sentence on recommending is a negation, and no product of the collection is named;
// - the paragraph on the measured sets names every rating group that has measured sets (kinderEignungGemessenerSets() in
//   src/lib/messdaten.ts, tested in messdaten-plaetze.test.ts), in the order ja, eingeschraenkt, nein, with a sentence
//   each ("… gilt / gelten als kinderfreundlich", "… ist / sind nur eingeschränkt für Kinder geeignet", "… ist / sind
//   nicht für Kinder geeignet"; English likewise), the sets of a group in the order of their names in the language,
//   joined with commas and "und" / "and", a set with a product page under the name of its product text and linked to
//   that page (sorted by the name shown); if some measured sets are still "ungeprueft": while the rod of every one of
//   them is shorter than the threshold of the rating for children (`kinder_min_gesamtlaenge_cm` of
//   src/data/set-regeln.json, a rod without overall length never counts as shorter), the sentence that their rods are
//   shorter than that many cm and that the set finder (link) shows which sets suit the child's age best (operator,
//   24 December 2026, wording of 31 December 2026; with the real data the set finder shows a set for every age group under 18, for every hand and
//   purpose for which a set meets the operator's filters), the
//   number in the decimal notation of the language; otherwise that these are not checked; no
//   sentence of the rule for the rod length and none on supervision (since 18 December 2026: the rule stands once, in
//   the calculator); and always, last, the pointer to the calculator above („Welche Stablänge zum Alter
//   passt, zeigt der Rechner oben.“ / "The calculator above shows which rod length suits which age.", the link on
//   „Rechner oben“ / "calculator above" to #rechner-alter, which stands above the paragraph). Checked as the whole
//   paragraph with all its links in order for every combination of groups (one set each with the rest unchecked, or
//   every set rated), for no set rated, for one to three sets "ja", for a set "nein" or "eingeschraenkt" beside a rod
//   and striker rated "ja" (never named), and with the real data (expectations derived from the files, so a new rating
//   or import does not break it; the Beast 8 among the sets "ja"); it still recommends nothing in the positive, but for
//   the operator's restriction on the Ödland (31 December 2026, written out): right after the sentence of the sets
//   rated "ja" „Beim Ödland gilt das nur für die Stablänge: Der Striker hat nur eine scharfe Kante. Ich empfehle dort
//   einen anderen Striker und eine längere Schnur.“ (English as in docs/glossar.md), only while the measured set Ödland
//   XXL 20 cm is rated "ja" and the striker it names has exactly one measured sharp edge (read from the products here):
//   not with the set rated otherwise, with its striker at 0 or 2 edges or without the value, nor for another set rated
//   "ja" with one edge; its last sentence the one positive recommendation, of no product; and, since 1 January 2027, the
//   operator's sentence on the Silent Bushcraft XXXL + Sharpal 129N behind it while that set is rated "ja" (written out:
//   „Beim Silent Bushcraft XXXL ist der Stab für den Sharpal eigentlich zu weich, für Kinder empfehle ich das Set
//   trotzdem.“ / "With the Silent Bushcraft XXXL, the rod is actually too soft for the Sharpal, but I still recommend
//   the set for children."), „trotzdem“ / "still" linked to the section
//   on soft rods of the striker article while that is published, else plain text; it recommends that set for children;
// - as delivered, the link to the set finder in that paragraph has no fragment and is the one link marked
//   data-finder-link (the script of the calculator adds the choice: tests/e2e/nach-dem-feuerkurs.spec.ts);
// - the paragraph on the sets adds the pointer to the column "Kinderfreundlich" / "Child-friendly" of the product table
//   once a product in that table that has measurements (a measured product with a test of its own) has a value there
//   other than "ungeprueft" (the product table of the comparison then shows it); a product without measurements and one
//   with a test of its own but without measurements are never named and change nothing
//   (kinderEignungGemessenerInTabelle(), produkttabelle.test.ts);
// - no fallback text of the checklist ("Die vollständige Checkliste …", "folgt", "The full checklist …"), in no state
//   of the articles, and no placeholder comment of the operator's text in the delivered HTML;
// - nothing about the course (its content, ages): "Kurs" / "course" only in the trail, the H1 and the neutral first
//   sentence, written out here; outside the calculator no age (in years, or "ab 8", "from 8", "from age 8") and no rod
//   length of the operator's rules („mindestens 20 cm“, "at least 7.5 cm"; the rules from src/data/rechner.json): they
//   stand once, in the calculator; checked with synthetic sentences too. (The threshold of the rating in „kürzer als
//   20 cm“ / "shorter than 20 cm" above is no such rule sentence.) The operator's text about the course is to come
//   (marked spot in the source); when it does, this expectation changes;
// - every item of the safety points and of the checklist is a statement of the article on children, verbatim (a whole
//   list item or a whole sentence of its Markdown source), so that no new claim comes in; German against
//   feuerstahl-mit-kindern.md, English against ferro-rods-with-children.md; both languages have as many items; one item
//   of the safety points and one of the checklist name water and soil (whole words: Wasser, Erde; water, soil), and the
//   page names no sand and offers neither as the alternative to the other (operator, 29 December 2026: „Wasser oder
//   Sand“ became „Wasser und Erde“; the same in the articles: loeschmittel.test.ts);
// - linked from the target group page "Eltern und Kinder" / "Parents and children" (and from no other), from "Über
//   mich" / "About me", from the start page of its language (once, in the safety note, since 29 December 2026 the whole
//   question of its paragraph as the link, naming the H1; its wording in tests/e2e/hero-wortlaut.spec.ts) and from
//   „Kurz gesagt“ / "In short" of the article on children (one item, the link text the H1 of the page; every item of
//   that list ends with a full stop), and listed in llms.txt.
// Hreflang targets, the switcher in the browser, the sitemap and "no horizontal scrolling at 360 px" are checked for
// every page pair and page in tests/e2e/sprachen.spec.ts and tests/e2e/seiten.spec.ts; the calculator working on the
// page in tests/e2e/nach-dem-feuerkurs.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import rechnerDaten from '../../src/data/rechner.json';
import regeln from '../../src/data/set-regeln.json';
import type { Altersgruppe } from '../../src/lib/rechner';
import { absoluteUrl, url } from '../../src/lib/url';
import ZielgruppeDe from '../../src/pages/blog/zielgruppe/[zielgruppe].astro';
import About from '../../src/pages/en/about.astro';
import AfterTheCourse from '../../src/pages/en/after-the-fire-lighting-course.astro';
import Comparison from '../../src/pages/en/comparison.astro';
import ZielgruppeEn from '../../src/pages/en/blog/audience/[audience].astro';
import StartEn from '../../src/pages/en/index.astro';
import StartDe from '../../src/pages/index.astro';
import { GET as llmsTxt } from '../../src/pages/llms.txt';
import NachDemFeuerkurs from '../../src/pages/nach-dem-feuerkurs.astro';
import UeberMich from '../../src/pages/ueber-mich.astro';
import Vergleichstest from '../../src/pages/vergleichstest.astro';
import { ZIELGRUPPE_EN, zielgruppenMitEnglischerSeite } from '../e2e/artikelquellen';
import { gruppenImBereich, laengeText } from '../e2e/altersrechner';
import { AUFSICHTSSATZ } from '../e2e/aufsicht';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';
import { abschnitte, anker, punkte } from './abschnitte';
import {
  ALTERSSTUFEN,
  erwartung,
  HARTE_SETS,
  kantenRegel,
  KOMBINATIONEN as SETFINDER_KOMBINATIONEN,
  kombiSchluessel,
  langGenug,
  NICHT_ANGEBOTEN,
  rohSets,
  scharfGenug,
  START as SETFINDER_START,
} from '../e2e/setfinder-erwartung';
import { produkteAusDateien, produkttexteAusDateien, type Produkt } from './produktquellen';
import { sammlungAusDateien } from './sammlungen';

type Sprache = 'de' | 'en';
const SPRACHEN: Sprache[] = ['de', 'en'];

/** What getCollection gives: the source files, or what a test sets in `ersetzt` (reset after each test). */
const stand = vi.hoisted(() => ({
  ersetzt: {} as Partial<Record<'blog' | 'blog-en', readonly unknown[]>>,
  produkte: undefined as readonly unknown[] | undefined,
}));

vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  const { sammlungAusDateien: ausDateien } = await import('./sammlungen');
  const { produkttexteAusDateien: texteAusDateien } = await import('./produktquellen');
  const dateien: Partial<Record<'blog' | 'blog-en', readonly unknown[]>> = {};
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: readonly unknown[] =
        name === 'blog' || name === 'blog-en'
          ? (stand.ersetzt[name] ?? (dateien[name] ??= ausDateien(name)))
          : name === 'produkte'
            ? (stand.produkte ?? produkteAusDateien())
            : name === 'produkttexte' || name === 'produkttexte-en'
              ? texteAusDateien(name)
              : [];
      return eintraege.filter((e) => !filter || filter(e));
    },
  };
});

/** The threshold of the rating for children as the file has it; a test changes it in the module, restored after each. */
const SCHWELLE_ECHT = regeln.kinder_min_gesamtlaenge_cm;
afterEach(() => {
  stand.ersetzt = {};
  stand.produkte = undefined;
  regeln.kinder_min_gesamtlaenge_cm = SCHWELLE_ECHT;
});

const SITE_URL = 'https://www.example.org';
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
});

type Komponente = Parameters<AstroContainer['renderToString']>[0];

function rendern(komponente: unknown, pfad: string, params?: Record<string, string>): Promise<string> {
  return container.renderToString(komponente as Komponente, {
    params,
    request: new Request(new URL(url(pfad), SITE_URL)),
  });
}

/** The page per language, written out (not read from src/lib/url.ts, SEITEN or the page). */
/** A rule for the rod length: from age `ab` at least `cm` overall. */
interface Regel {
  ab: number;
  cm: number;
}

const SEITE = {
  de: {
    komponente: NachDemFeuerkurs,
    pfad: 'nach-dem-feuerkurs/',
    gegenstueck: 'en/after-the-fire-lighting-course/',
    h1: 'Nach dem Feuerkurs',
    start: { name: 'Start', pfad: '' },
    lang: 'de-DE',
    lead: 'Diese Seite ist für Eltern, deren Kind einen Feuerkurs bei mir besucht hat, und für alle, die mit ihrem Kind weiter üben wollen.',
    kurs: /kurs/i,
    artikel: { id: 'feuerstahl-mit-kindern', sammlung: 'blog', pfad: 'blog/feuerstahl-mit-kindern/' },
    vergleich: 'vergleichstest/',
    ungeprueft: 'Ob die gemessenen Sets für Kinder geeignet sind, ist noch nicht geprüft.',
    bisDahin: 'Bis dahin empfehle ich kein bestimmtes Produkt für Kinder.',
    spalte: 'Zur Eignung für Kinder gibt es Angaben in der Spalte „Kinderfreundlich“ der Produkttabelle.',
    /** The paragraph on the measured sets: its first sentence, then the sentences that follow the data. */
    einleitung: 'Der Vergleichstest zeigt Maße von Stäben, Strikern und Sets.',
    /** The sentence of each rating group, by the names as the page joins them, and whether one set or several. */
    gruppen: {
      ja: (namen: string, eins: boolean) => `${namen} ${eins ? 'gilt' : 'gelten'} als kinderfreundlich.`,
      eingeschraenkt: (namen: string, eins: boolean) =>
        `${namen} ${eins ? 'ist' : 'sind'} nur eingeschränkt für Kinder geeignet.`,
      nein: (namen: string, eins: boolean) => `${namen} ${eins ? 'ist' : 'sind'} nicht für Kinder geeignet.`,
    },
    /**
     * The operator's restriction on the Ödland (31 December 2026, his wording), right after the sentence of the sets
     * rated "ja", and its last sentence: the one sentence on recommending that is no negation, and it names no product.
     */
    oedland:
      'Beim Ödland gilt das nur für die Stablänge: Der Striker hat nur eine scharfe Kante. Ich empfehle dort einen anderen Striker und eine längere Schnur.',
    oedlandEmpfehlung: 'Ich empfehle dort einen anderen Striker und eine längere Schnur.',
    /** The operator's sentence on the Silent Bushcraft set (1 January 2027), its link and the article it links to. */
    silent:
      'Beim Silent Bushcraft XXXL ist der Stab für den Sharpal eigentlich zu weich, für Kinder empfehle ich das Set trotzdem.',
    silentLink: {
      text: 'trotzdem',
      pfad: 'blog/striker-worauf-achten/#passt-jeder-striker-zu-jedem-stab',
      sammlung: 'blog',
      id: 'striker-worauf-achten',
    },
    /** The old sentence on supervision of the paragraph on the sets (until 18 December 2026), never on the page. */
    aufsicht: 'Kinder schlagen Funken immer nur unter Aufsicht.',
    uebrige: 'Bei den übrigen gemessenen Sets ist das noch nicht geprüft.',
    /**
     * Instead of `uebrige` while the rods of all the other sets are shorter than the threshold (operator, 24 December
     * 2026), with the threshold as the page writes it; the link of its second sentence.
     */
    kuerzer: (cm: string) =>
      `Die Stäbe der übrigen gemessenen Sets sind kürzer als ${cm} cm. Welche Sets zum Alter deines Kindes am besten passen, zeigt der Set-Finder.`,
    zahl: (cm: number) => String(cm).replace('.', ','),
    setFinder: { link: 'Set-Finder', pfad: 'set-finder/' },
    /** The pointer to the calculator that always ends the paragraph on the sets, and the text of its link. */
    verweis: { satz: 'Welche Stablänge zum Alter passt, zeigt der Rechner oben.', link: 'Rechner oben' },
    /** A rule of src/data/rechner.json as a sentence names it: its rod length, and its age. */
    regelAlter: (r: Regel) => ({
      laenge: new RegExp(`mindestens ${String(r.cm).replace('.', ',')} cm`),
      alter: new RegExp(`\\bab ${r.ab} Jahren\\b`, 'gi'),
    }),
    /** The h2 of the page in order: safety points, calculator, checklist, measured sets. */
    ueberschriften: [
      'Die wichtigsten Sicherheitspunkte',
      'Stablänge nach Alter: Welche Größe passt?',
      'Checkliste vor dem ersten Funken',
      'Und die gemessenen Sets?',
    ],
    /** The introduction of the calculator, as on /rechner/, and the sentence it adds on this page only. */
    rechnerEinleitung:
      'Ein Feuerstahl sollte zur Hand passen, die ihn hält. Der Rechner zeigt für ein Alter die Mindestlänge des Stabs (Gesamtlänge).',
    werteSatz:
      'Die Werte sagen nichts darüber aus, ob ein Kind schon Funken schlagen sollte. Das entscheidet die Aufsicht.',
    /** A word for the calculator: nothing before it names it. */
    rechnerWort: /rechner/i,
    und: ' und ',
    /** The Beast 8 set under the name of its product text, and its product page. */
    beast: { name: 'Forest Fundamentals Beast 8', pfad: 'vergleichstest/forest-fundamentals-beast-8-zoll/' },
    empfehlen: /empf(?:ehl|iehl)/i,
    verneint: /\bkein|\bnicht\b/i,
    alter: /\bjahr|jährig|\b(?:ab|unter|über|bis)\s+\d/i,
    listen: { sicherheit: 'Die wichtigsten Sicherheitspunkte', checkliste: 'Checkliste vor dem ersten Funken' },
    ersatztext: /vollständige Checkliste|Checkliste (?:steht|folgt)|\bfolgt\b/i,
  },
  en: {
    komponente: AfterTheCourse,
    pfad: 'en/after-the-fire-lighting-course/',
    gegenstueck: 'nach-dem-feuerkurs/',
    h1: 'After the fire-lighting course',
    start: { name: 'Home', pfad: 'en/' },
    lang: 'en-GB',
    lead: 'This page is for parents whose child has taken part in a fire-lighting course with me, and for anyone who wants to keep practising with their child.',
    kurs: /course/i,
    artikel: { id: 'ferro-rods-with-children', sammlung: 'blog-en', pfad: 'en/blog/ferro-rods-with-children/' },
    vergleich: 'en/comparison/',
    ungeprueft: 'Whether the measured sets suit children has not been checked yet.',
    bisDahin: 'Until then, I do not recommend any particular product for children.',
    spalte: 'Information on suitability for children is in the ‘Child-friendly’ column of the product table.',
    einleitung: 'The comparison shows dimensions of rods, strikers and sets.',
    gruppen: {
      ja: (namen: string, eins: boolean) => `${namen} ${eins ? 'is' : 'are'} classed as child-friendly.`,
      eingeschraenkt: (namen: string, eins: boolean) =>
        `${namen} ${eins ? 'is' : 'are'} of only limited suitability for children.`,
      nein: (namen: string, eins: boolean) => `${namen} ${eins ? 'is' : 'are'} not suitable for children.`,
    },
    // docs/glossar.md, the translation of 31 December 2026: the product name „Ödland XXL“, since the bare „Ödland“ cannot
    // stand on an English page (sprachen.spec.ts; docs/glossar.md on the Ödland in the article on children)
    oedland:
      'For the Ödland XXL, this applies only to the rod length: its striker has only one sharp edge. For this set I recommend a different striker and a longer cord.',
    oedlandEmpfehlung: 'For this set I recommend a different striker and a longer cord.',
    silent:
      'With the Silent Bushcraft XXXL, the rod is actually too soft for the Sharpal, but I still recommend the set for children.',
    silentLink: {
      text: 'still',
      pfad: 'en/blog/buying-a-striker/#does-every-striker-suit-every-rod',
      sammlung: 'blog-en',
      id: 'buying-a-striker',
    },
    aufsicht: 'Children only ever strike sparks under supervision.',
    uebrige: 'For the other measured sets, this has not been checked yet.',
    kuerzer: (cm: string) =>
      `The rods of the other measured sets are shorter than ${cm} cm. The set finder shows which sets suit your child’s age best.`,
    zahl: (cm: number) => String(cm),
    setFinder: { link: 'set finder', pfad: 'en/set-finder/' },
    verweis: { satz: 'The calculator above shows which rod length suits which age.', link: 'calculator above' },
    regelAlter: (r: Regel) => ({
      laenge: new RegExp(`at least ${String(r.cm).replace('.', '\\.')} cm`),
      alter: new RegExp(`\\bfrom age ${r.ab}\\b`, 'gi'),
    }),
    ueberschriften: [
      'The key safety points',
      'Rod length by age: which size fits?',
      'Checklist before the first spark',
      'And the measured sets?',
    ],
    rechnerEinleitung:
      'A ferro rod should fit the hand holding it. For a given age, the calculator shows the minimum length of the rod (overall length).',
    werteSatz:
      'The values say nothing about whether a child should strike sparks yet. That is for the supervising adult to decide.',
    rechnerWort: /calculator/i,
    und: ' and ',
    beast: { name: 'Forest Fundamentals Beast 8', pfad: 'en/comparison/forest-fundamentals-beast-8/' },
    empfehlen: /recommend/i,
    verneint: /\bnot\b|\bno\b/i,
    alter: /\byears?\b|\baged?\s+\d|\b(?:from|under|over|up to)\s+(?:age\s+)?\d/i,
    listen: { sicherheit: 'The key safety points', checkliste: 'Checklist before the first spark' },
    ersatztext: /full checklist|checklist is (?:in|coming)|coming soon/i,
  },
} as const;

const seite = (sprache: Sprache) => rendern(SEITE[sprache].komponente, SEITE[sprache].pfad);

/** The real product files with every product unchecked for children: the state before any rating (fixture). */
function ungeprueftAusDateien(): Produkt[] {
  const liste = produkteAusDateien();
  for (const p of liste) Object.assign(p.data, { kinderfreundlich: 'ungeprueft' });
  return liste;
}

/** Every product name of the collection, German and English. */
const produktnamen = () =>
  produkteAusDateien().flatMap((p) => [p.data.name, p.data.name_en].filter((n): n is string => !!n));

/**
 * What a text outside the calculator must not name: every age (the matches of the age pattern of the page) and the rod
 * length of each rule (its pattern, e.g. „mindestens 20 cm“), since 18 December 2026 not even in a sentence of the rule.
 * Empty: neither.
 */
function alterUndRegelAusserhalb(sprache: Sprache, inhalt: string, regeln: readonly Regel[]): string[] {
  const soll = SEITE[sprache];
  return [
    ...[...inhalt.matchAll(new RegExp(soll.alter, 'gi'))].map((t) => t[0]),
    ...regeln.flatMap((r) => [...inhalt.matchAll(new RegExp(soll.regelAlter(r).laenge, 'gi'))].map((t) => t[0])),
  ];
}

const GRUPPEN_ECHT = (
  rechnerDaten as unknown as {
    stablaenge_nach_alter: {
      altersgruppen: { von: number; bis: number; laenge_mm: { min: number }; laenge_status?: string }[];
    };
  }
).stablaenge_nach_alter.altersgruppen.map((g) => ({ ...g }));
const REGELGRUPPEN_ECHT = GRUPPEN_ECHT.filter((g) => g.laenge_status === 'regel');
/**
 * The operator's rules for the rod length in src/data/rechner.json, one per length of the groups with the rule, from the
 * youngest age of those groups (the real data since 18 December 2026: from 5 years at least 20 cm, from 9 at least 15 cm,
 * from 12 at least 12 cm, from 15 at least 9,5 cm, from 18 at least 7,5 cm).
 */
const REGELN: Regel[] = [...new Set(REGELGRUPPEN_ECHT.map((g) => g.laenge_mm.min))]
  .map((min) => ({
    ab: Math.min(...REGELGRUPPEN_ECHT.filter((g) => g.laenge_mm.min === min).map((g) => g.von)),
    cm: min / 10,
  }))
  .sort((a, b) => a.ab - b.ab);

const BEWERTET = ['ja', 'eingeschraenkt', 'nein'] as const;

/** Names joined as the page joins them: "A", "A und B", "A, B und C". */
const verbinden = (sprache: Sprache, namen: string[]) =>
  namen.length === 1 ? namen[0] : `${namen.slice(0, -1).join(', ')}${SEITE[sprache].und}${namen.at(-1)}`;

/**
 * What the paragraph on the measured sets says for a list of products, read from the products here (not through the
 * code under test): the measured sets of each rating group in the order of their names in the language, each under the
 * name of its product text where it has one (then linked to that page), else under its own name; a sentence per group
 * that is not empty (ja, eingeschraenkt, nein), the remark on the others when some are still unchecked; without any rated
 * set that nothing is checked and nothing recommended; always, last, the pointer to the calculator above. Without the
 * pointer to the column of the product table (no product in these lists has a test of its own).
 */
function kinderErwartet(sprache: Sprache, produkte: readonly Produkt[]) {
  const soll = SEITE[sprache];
  const ort = sprache === 'en' ? 'en-GB' : 'de';
  const texte = produkttexteAusDateien(sprache === 'en' ? 'produkttexte-en' : 'produkttexte');
  const gruppe = (wert: string) =>
    produkte
      .filter((p) => p.data.kategorie === 'set' && p.data.messungen && p.data.kinderfreundlich === wert)
      .map((p) => {
        const name = (sprache === 'en' ? p.data.name_en : undefined) ?? p.data.name;
        const t = texte.find((x) => x.data.produkt.id === p.id);
        const pfad = t ? (sprache === 'en' ? `en/comparison/${t.id}/` : `vergleichstest/${t.id}/`) : undefined;
        return { id: p.id, eigenerName: name, anzeige: t ? t.data.name : name, pfad };
      })
      // in the order of the names the page shows
      .sort((x, y) => x.anzeige.localeCompare(y.anzeige, ort));
  const gruppen = BEWERTET.map((wert) => ({ wert, sets: gruppe(wert) })).filter((g) => g.sets.length > 0);
  const offen = gruppe('ungeprueft').length;
  // The rods of the unchecked sets, each by the overall length of the rod the set names (from the products here).
  const schwelle = regeln.kinder_min_gesamtlaenge_cm;
  const staebe = gruppe('ungeprueft').map((x) => {
    const set = produkte.find((p) => p.id === x.id)!;
    const stab = produkte.find((p) => p.id === kennung(set.data.messungen?.stab));
    return stab?.data.messungen?.gesamtlaenge_cm;
  });
  const kuerzer = staebe.length > 0 && staebe.every((cm) => cm !== undefined && cm < schwelle);
  const setFinder = gruppen.length > 0 && offen > 0 && kuerzer;
  const oedland = oedlandEingeschraenkt(produkte);
  const silent = gruppen.some((g) => g.wert === 'ja' && g.sets.some((x) => x.id === SILENT));
  const saetze = [
    soll.einleitung,
    ...(gruppen.length === 0 ? [soll.ungeprueft, soll.bisDahin] : []),
    ...gruppen.flatMap((g) => [
      soll.gruppen[g.wert](
        verbinden(
          sprache,
          g.sets.map((x) => x.anzeige),
        ),
        g.sets.length === 1,
      ),
      // right after the sentence of the sets rated "ja"
      ...(g.wert === 'ja' && oedland ? [soll.oedland] : []),
      // then the one on the Silent Bushcraft set, while it is rated "ja" (1 January 2027)
      ...(g.wert === 'ja' && silent ? [soll.silent] : []),
    ]),
    ...(gruppen.length > 0 && offen > 0 ? [kuerzer ? soll.kuerzer(soll.zahl(schwelle)) : soll.uebrige] : []),
    soll.verweis.satz,
  ];
  return {
    absatz: saetze.join(' '),
    genannt: gruppen.flatMap((g) => g.sets),
    gruppen,
    offen,
    setFinder,
    oedland,
    silent,
  };
}

/** The id of a referenced product (a string in the file, { id } through the schema). */
const kennung = (ref: unknown) => (typeof ref === 'string' ? ref : (ref as { id: string } | undefined)?.id);

/** The measured set the operator's restriction of 31 December 2026 names, by its id. */
const OEDLAND = 'set-oedland-xxl-20-cm';
/** The measured set the operator's sentence of 1 January 2027 is about, by its id. */
const SILENT = 'set-silent-bushcraft-xxxl-sharpal-129n';

/**
 * Whether the page restricts the rating of the Ödland (operator, 31 December 2026): only while the measured set Ödland
 * XXL 20 cm is rated "ja" and the striker it names has exactly one measured sharp edge (read from the products here).
 */
function oedlandEingeschraenkt(produkte: readonly Produkt[]): boolean {
  const set = produkte.find((p) => p.id === OEDLAND);
  const messungen = set?.data.messungen;
  if (!set || set.data.kategorie !== 'set' || !messungen || set.data.kinderfreundlich !== 'ja') return false;
  const striker = produkte.find((p) => p.id === kennung(messungen.striker));
  return striker?.data.messungen?.scharfe_kanten === 1;
}

/** The paragraph on the measured sets (the one that starts with its first sentence): its text and its links. */
function kinderAbsatz(main: string, sprache: Sprache) {
  const funde = [...main.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].filter(([, t]) =>
    text(t).startsWith(SEITE[sprache].einleitung),
  );
  expect(funde, 'the paragraph on the measured sets').toHaveLength(1);
  return { text: text(funde[0][1]), links: links(funde[0][1]) };
}

/**
 * The links the paragraph on the measured sets must have, in order: the comparison, each named set with a product page
 * (in the language of the page), the pointer to the calculator above.
 */
const kinderLinks = (
  sprache: Sprache,
  genannt: { anzeige: string; pfad?: string }[],
  setFinder = false,
  silent = false,
) => [
  [sprache === 'de' ? 'Vergleichstest' : 'comparison', url(SEITE[sprache].vergleich)],
  ...genannt.filter((b) => b.pfad).map((b) => [b.anzeige, url(b.pfad!)]),
  ...(silent ? [[SEITE[sprache].silentLink.text, url(SEITE[sprache].silentLink.pfad)]] : []),
  ...(setFinder ? [[SEITE[sprache].setFinder.link, url(SEITE[sprache].setFinder.pfad)]] : []),
  [SEITE[sprache].verweis.link, '#rechner-alter'],
];

/**
 * Checks the paragraph on the measured sets against kinderErwartet(): the whole text, and all its links in order (each
 * name with a product page is the link to it, the others are plain text; last the pointer to the calculator, which
 * stands above the paragraph).
 */
async function kinderPruefen(sprache: Sprache, produkte: readonly Produkt[]) {
  const erwartet = kinderErwartet(sprache, produkte);
  const main = hauptteil(await seite(sprache));
  const absatz = kinderAbsatz(main, sprache);
  expect(absatz.text).toBe(erwartet.absatz);
  expect(
    absatz.links.map((l) => [l.text, l.href]),
    'links of the paragraph',
  ).toEqual(kinderLinks(sprache, erwartet.genannt, erwartet.setFinder, erwartet.silent));
  rechnerOberhalb(main, sprache);
  return { erwartet, main };
}

/** The target of the pointer, the calculator with its heading id="rechner-alter", stands once and above the paragraph. */
function rechnerOberhalb(main: string, sprache: Sprache) {
  const ziel = [...main.matchAll(/\bid="rechner-alter"/g)].map((m) => m.index);
  expect(ziel, 'id="rechner-alter"').toHaveLength(1);
  const absatz = [...main.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].find(([, t]) =>
    text(t).startsWith(SEITE[sprache].einleitung),
  );
  expect(ziel[0], 'the calculator above the paragraph on the sets').toBeLessThan(absatz!.index);
}

// --- HTML helpers ----------------------------------------------------------------------------------------------------

/** Text of a piece of HTML: no tags, entities decoded, white space collapsed. */
const text = (html: string | undefined) =>
  entitaeten((html ?? '').replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,:;])/g, '$1')
    .trim();

/** The element that starts with the first match of `start` (an opening tag of `name`), up to its own closing tag. */
function element(html: string, start: RegExp, name: string): string | undefined {
  const m = start.exec(html);
  if (!m) return undefined;
  const re = new RegExp(`<(/?)${name}\\b[^>]*>`, 'gi');
  re.lastIndex = m.index;
  let tiefe = 0;
  for (let t = re.exec(html); t; t = re.exec(html)) {
    tiefe += t[1] ? -1 : 1;
    if (tiefe === 0) return html.slice(m.index, t.index + t[0].length);
  }
  return undefined;
}

/** Links of a piece of HTML with their attributes and text. */
const links = (html: string): (Partial<Record<string, string>> & { text: string })[] =>
  [...html.matchAll(/<a\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/a>/g)].map(([, attrs, inhalt]) => ({
    ...tags(`<a${attrs}>`, 'a')[0],
    text: text(inhalt),
  }));

const hauptteil = (html: string) => {
  const main = element(html, /<main\b[^>]*>/, 'main');
  expect(main, '<main>').toBeDefined();
  return main!;
};

/** The path of an absolute URL of the site. */
const pfadVon = (adresse: unknown) => new URL(String(adresse)).pathname;

/** Every JSON-LD node of the page (arrays flattened). */
const jsonLd = (html: string) =>
  [...html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].flatMap(
    ([, json]) => [JSON.parse(json)].flat() as Record<string, unknown>[],
  );

/** The items (text) of the list right after the h2 with this text. */
function liste(html: string, ueberschrift: string): string[] {
  const h2 = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].find(([, t]) => text(t) === ueberschrift);
  expect(h2, `h2 „${ueberschrift}“`).toBeDefined();
  const danach = html.slice(h2!.index + h2![0].length);
  expect(danach.trimStart().startsWith('<ul'), `a list right after „${ueberschrift}“`).toBe(true);
  const ul = element(danach, /<ul\b[^>]*>/, 'ul')!;
  return [...ul.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(([, li]) => text(li));
}

/** The statements of the article on children in the language of the page (its Markdown source, see aussagen()). */
function artikelAussagen(sprache: Sprache): Set<string> {
  const { id, sammlung } = SEITE[sprache].artikel;
  const a = sammlungAusDateien(sammlung).find((x) => x.id === id);
  expect(a, `${sammlung}/${id}`).toBeDefined();
  return aussagen(a!.body ?? '');
}

/** The main content without the calculator: no fallback text of the checklist, no placeholder of the course text. */
function ohneErsatztext(main: string, sprache: Sprache) {
  const ohneRechner = main.replace(element(main, /<section\b[^>]*\bdata-rechner="alter"[^>]*>/, 'section') ?? '', '');
  expect(text(ohneRechner).match(SEITE[sprache].ersatztext), 'fallback text of the checklist').toBeNull();
  expect(main, 'placeholder of the course text').not.toMatch(/KURSTEXT|<!--/i);
}

// --- the page --------------------------------------------------------------------------------------------------------

describe.each(SPRACHEN)('%s page after the fire-lighting course', (sprache) => {
  const soll = SEITE[sprache];

  it('one H1; breadcrumbs, BreadcrumbList and WebPage; hreflang pair and switcher; not in the main navigation', async () => {
    const html = await seite(sprache);
    const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map(([, t]) => text(t));
    expect(h1).toEqual([soll.h1]);

    // the trail: the start page under its menu name, then this page as the current one, not linked
    const krumen = element(html, /<nav\b[^>]*\bclass="krumen"[^>]*>/, 'nav') ?? '';
    const eintraege = [...krumen.matchAll(/<li\b([^>]*)>([\s\S]*?)<\/li>/g)].map(([, attrs, inhalt]) => ({
      name: text(inhalt),
      ziel: links(inhalt)[0]?.href,
      aktuell: tags(`<li${attrs}>`, 'li')[0]['aria-current'],
    }));
    expect(eintraege).toEqual([
      { name: soll.start.name, ziel: url(soll.start.pfad), aktuell: undefined },
      { name: soll.h1, ziel: undefined, aktuell: 'page' },
    ]);

    const knoten = jsonLd(html);
    const brotkrumen = knoten.filter((k) => k['@type'] === 'BreadcrumbList');
    expect(brotkrumen).toHaveLength(1);
    expect(
      (brotkrumen[0].itemListElement as Record<string, unknown>[]).map((e) => [e.position, e.name, pfadVon(e.item)]),
    ).toEqual([
      [1, soll.start.name, url(soll.start.pfad)],
      [2, soll.h1, url(soll.pfad)],
    ]);
    const webseite = knoten.filter((k) => k['@type'] === 'WebPage');
    expect(webseite).toHaveLength(1);
    expect({ ...webseite[0], url: pfadVon(webseite[0].url) }).toMatchObject({
      name: soll.h1,
      url: url(soll.pfad),
      inLanguage: soll.lang,
    });

    // hreflang alternates of the pair, x-default the German page
    const alternativen = tags(html, 'link')
      .filter((l) => l.rel === 'alternate' && l.hreflang !== undefined)
      .map((l) => [l.hreflang, pfadVon(l.href)]);
    const [de, en] = sprache === 'de' ? [soll.pfad, soll.gegenstueck] : [soll.gegenstueck, soll.pfad];
    expect(alternativen).toEqual([
      ['de', url(de)],
      ['en', url(en)],
      ['x-default', url(de)],
    ]);
    // the switcher: both versions, the current one marked
    const umschalter = element(html, /<nav\b[^>]*\bclass="sprachwahl"[^>]*>/, 'nav') ?? '';
    expect(links(umschalter).map((l) => [l.hreflang, l.href, l['aria-current']])).toEqual([
      ['de', url(de), sprache === 'de' ? 'page' : undefined],
      ['en', url(en), sprache === 'en' ? 'page' : undefined],
    ]);

    // the main navigation neither lists the page nor marks an entry as current
    const menue = element(html, /<nav\b[^>]*\bid="hauptmenue"[^>]*>/, 'nav') ?? '';
    expect(menue, 'main navigation').not.toBe('');
    const menueLinks = links(menue);
    expect(menueLinks.length, 'entries of the main navigation').toBeGreaterThan(0);
    expect(menueLinks.filter((l) => [url(soll.pfad), url(soll.gegenstueck)].includes(l.href ?? ''))).toEqual([]);
    expect(menueLinks.filter((l) => l['aria-current'] !== undefined)).toEqual([]);
  });

  it('the sections in order: safety points, calculator, checklist, measured sets; the age calculator once, no other calculator, every id unique', async () => {
    const html = await seite(sprache);
    expect([...html.matchAll(/\bdata-rechner="([^"]*)"/g)].map(([, r]) => r)).toEqual(['alter']);
    expect(html.match(/\bid="rechner-alter"/g)).toHaveLength(1);
    const main = hauptteil(html);
    const h2 = (teil: string) => [...teil.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map(([, t]) => text(t));
    expect(h2(main), 'h2 of the page in order').toEqual(soll.ueberschriften);
    // the second of them is the heading of the calculator, inside its section
    const rechner = element(main, /<section\b[^>]*\bdata-rechner="alter"[^>]*>/, 'section') ?? '';
    expect(h2(rechner), 'h2 of the calculator').toEqual([soll.ueberschriften[1]]);
    const ids = tags(html, '[a-z][a-z0-9-]*')
      .map((t) => t.id)
      .filter((id): id is string => id !== undefined);
    expect(ids.length, 'ids on the page').toBeGreaterThan(5);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it('links the article on children and the comparison; the English page links no German page', async () => {
    const main = hauptteil(await seite(sprache));
    const ziele = links(main).map((l) => l.href);
    expect(ziele).toContain(url(soll.artikel.pfad));
    expect(ziele).toContain(url(soll.vergleich));
    if (sprache === 'en') expect(ziele.filter((h) => h?.startsWith(url('')) && !h.startsWith(url('en/')))).toEqual([]);
  });

  it('nothing about the calculator before it; its introduction ends with the sentence on the values, once on the page', async () => {
    const main = hauptteil(await seite(sprache));
    const rechner = element(main, /<section\b[^>]*\bdata-rechner="alter"[^>]*>/, 'section') ?? '';
    expect(rechner, 'the calculator').not.toBe('');
    // the paragraph right after the heading of the calculator
    const einleitung = /<\/h2>\s*<p\b[^>]*>([\s\S]*?)<\/p>/.exec(rechner)?.[1];
    expect(text(einleitung), 'introduction of the calculator').toBe(`${soll.rechnerEinleitung} ${soll.werteSatz}`);
    expect(text(main).split(soll.werteSatz).length - 1, 'the sentence on the values on the page').toBe(1);
    // the part of the page before the calculator (trail, H1, lead, safety points) does not name it
    const davor = text(main.slice(0, main.indexOf(rechner)));
    expect(davor, 'the page before the calculator').toContain(soll.listen.sicherheit);
    expect(davor.match(soll.rechnerWort), 'the calculator named before it').toBeNull();
  });

  it('the fixed supervision sentence once, as an item of the safety points; the checklist its short form; the old sentence never', async () => {
    const html = await seite(sprache);
    const inhalt = text(hauptteil(html));
    expect(inhalt.split(AUFSICHTSSATZ[sprache]).length - 1, 'the fixed supervision sentence on the page').toBe(1);
    expect(liste(html, soll.listen.sicherheit)).toContain(AUFSICHTSSATZ[sprache]);
    expect(liste(html, soll.listen.checkliste)).not.toContain(AUFSICHTSSATZ[sprache]);
    expect(inhalt).not.toContain(soll.aufsicht);
  });

  it('no fallback text of the checklist and no placeholder comment anywhere in the page', async () => {
    const html = await seite(sprache);
    ohneErsatztext(hauptteil(html), sprache);
    expect(html).not.toMatch(/KURSTEXT|<!--/i);
  });

  it('no measured set rated for children (fixture): recommends no set, says the suitability of the sets for children is not checked and that I recommend no product for children until then; recommends only in the negative, names no product', async () => {
    stand.produkte = ungeprueftAusDateien();
    const inhalt = text(hauptteil(await seite(sprache)));
    expect(inhalt).toContain(`${soll.ungeprueft} ${soll.bisDahin}`);
    const saetze = inhalt.split(/(?<=[.!?])\s+/);
    const empfehlungen = saetze.filter((s) => soll.empfehlen.test(s));
    expect(empfehlungen.length, 'sentences on recommending').toBeGreaterThan(0);
    expect(empfehlungen.filter((s) => !soll.verneint.test(s))).toEqual([]);
    const namen = produktnamen();
    expect(namen.length, 'product names').toBeGreaterThan(30);
    expect(namen.filter((n) => inhalt.includes(n))).toEqual([]);
  });

  it('real data: names the measured sets of each rating group the files have (the Beast 8 among those rated "ja"), each with a product page under the name of its text and linked to it, and no other product; no rule and no supervision sentence; the rods of the other sets shorter than the threshold, with the set finder, which shows a set for every age group under 18 as far as the rules allow; the pointer to the calculator last; recommends nothing in the positive', async () => {
    const echt = produkteAusDateien();
    const { erwartet, main } = await kinderPruefen(sprache, echt);
    // With the real data the rods of all the unchecked sets are shorter than the threshold (control of the branch), and
    // the set finder shows sets for every age group under 18, as „Welche Sets zum Alter deines Kindes am besten passen …“ /
    // "which sets suit your child’s age best" says: a best set at its start values (only the age changed), and for every
    // hand and purpose a set exactly when a measured set it offers meets the operator's filters there (rod length of
    // the group, left-handers, the striker edges for beginners and under 18, gas stove; computed here from the raw
    // files, without erwartung()). Whether the set finder itself shows what erwartung() expects: setfinder.test.ts, for
    // all 40 combinations.
    expect(erwartet.setFinder, 'the sentence on the shorter rods of the other sets').toBe(true);
    const roh = rohSets();
    const stufen = ALTERSSTUFEN.filter((s) => s.bis < 18);
    expect(stufen.length, 'age groups under 18: every group but the one from 18').toBe(ALTERSSTUFEN.length - 1);
    const moeglich = (k: (typeof SETFINDER_KOMBINATIONEN)[number]) =>
      roh.some(
        (s) =>
          s.name.de !== NICHT_ANGEBOTEN &&
          langGenug(s.gesamtlaengeCm, k.alter) &&
          (k.hand !== 'links' || s.linkshaender === 'ja') &&
          (!kantenRegel(k) || scharfGenug(s.scharfeKanten)) &&
          (k.zweck !== 'camping' || HARTE_SETS.includes(s.name.de)),
      );
    const gezeigt = (k: (typeof SETFINDER_KOMBINATIONEN)[number]) => erwartung(roh, k, sprache).treffer.length > 0;
    const stufenErgebnis = stufen.map((s) => {
      const kombis = SETFINDER_KOMBINATIONEN.filter((k) => k.alter === s.alter);
      return {
        alter: s.alter,
        kombinationen: kombis.length,
        start: gezeigt({ alter: s.alter, hand: SETFINDER_START.hand, zweck: SETFINDER_START.zweck }),
        gezeigt: kombis.filter(gezeigt).map(kombiSchluessel),
      };
    });
    expect(stufenErgebnis, 'what the set finder shows for each age group under 18').toEqual(
      stufen.map((s) => {
        const kombis = SETFINDER_KOMBINATIONEN.filter((k) => k.alter === s.alter);
        return {
          alter: s.alter,
          kombinationen: 8,
          start: true,
          gezeigt: kombis.filter(moeglich).map(kombiSchluessel),
        };
      }),
    );
    expect(erwartet.gruppen.find((g) => g.wert === 'ja')?.sets.map((b) => [b.id, b.anzeige, b.pfad])).toContainEqual([
      'set-forest-fundamentals-beast-8-zoll',
      soll.beast.name,
      soll.beast.pfad,
    ]);
    const inhalt = text(main);
    expect(inhalt).not.toContain(soll.aufsicht);
    expect(inhalt).not.toContain(soll.ungeprueft);
    expect(inhalt).not.toContain(soll.bisDahin);
    expect(inhalt).not.toContain(soll.spalte);
    // no other product named (a set shares its name with its rod and striker, or names its striker: "… + Sharpal 129N")
    const erlaubt = new Set(erwartet.genannt.flatMap((b) => [b.eigenerName, b.anzeige]));
    expect(produktnamen().filter((n) => inhalt.includes(n) && ![...erlaubt].some((e) => e.includes(n)))).toEqual([]);
    // every sentence on recommending is still a negation, but the last sentence of the restriction on the Ödland
    // (operator, 31 December 2026), which recommends another striker and a longer cord, no product; with the real data
    // it stands (control)
    expect(erwartet.oedland, 'the restriction on the Ödland with the real data').toBe(true);
    // and the operator's sentence on the Silent Bushcraft set (1 January 2027), which recommends that set for children
    expect(erwartet.silent, 'the sentence on the Silent Bushcraft with the real data').toBe(true);
    const empfehlungen = inhalt.split(/(?<=[.!?])\s+/).filter((s) => soll.empfehlen.test(s));
    expect(empfehlungen.filter((s) => !soll.verneint.test(s))).toEqual([soll.oedlandEmpfehlung, soll.silent]);
  });

  it('as delivered, the link to the set finder has no fragment (the script of the calculator adds the choice) and is the one link marked for that script', async () => {
    const html = await seite(sprache);
    // data-finder-link: the mark setzeFinderLink() looks for (src/lib/finder-fragment.ts)
    const markiert = links(html).filter((l) => l['data-finder-link'] !== undefined);
    expect(
      markiert.map((l) => [l.text, l.href]),
      'links marked for the script',
    ).toEqual([[soll.setFinder.link, url(soll.setFinder.pfad)]]);
    expect(html, 'a fragment of the set finder in the delivered page').not.toMatch(/#(?:alter|hand|zweck)=/);
  });

  it('says nothing about the course: the word only in the trail, the H1 and the neutral first sentence; no age and no rod length of a rule outside the calculator', async () => {
    const main = hauptteil(await seite(sprache));
    const ohneRechner = main.replace(element(main, /<section\b[^>]*\bdata-rechner="alter"[^>]*>/, 'section') ?? '', '');
    const bloecke = [...ohneRechner.matchAll(/<(h1|h2|h3|p|li|dt|dd|td|th|summary)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(
      ([, name, inhalt]) => [name, text(inhalt)],
    );
    expect(bloecke.length, 'blocks of text outside the calculator').toBeGreaterThan(10);
    expect(bloecke.filter(([, t]) => soll.kurs.test(t))).toEqual([
      ['li', soll.h1],
      ['h1', soll.h1],
      ['p', soll.lead],
    ]);
    // the operator's rules (their ages and rod lengths) stand once, in the calculator: none of them outside it
    const prosa = text(ohneRechner);
    expect(REGELN.length, 'rules in the data file').toBeGreaterThan(0);
    expect(alterUndRegelAusserhalb(sprache, prosa, REGELN), 'ages and rule lengths outside the calculator').toEqual([]);
    // control: the calculator names the minimum length of each group of its range (5 to 17), in mm as its table does
    const rechner = text(element(main, /<section\b[^>]*\bdata-rechner="alter"[^>]*>/, 'section'));
    const kinder = gruppenImBereich('kinder');
    expect(kinder.length, "groups of the children's range").toBeGreaterThan(1);
    for (const g of kinder)
      expect(rechner, `the length of ${g.von} to ${g.bis} in the calculator`).toContain(laengeText(g, sprache));
  });

  // [sentence, what is found first (lower case), or nothing]
  it.each(
    (sprache === 'de'
      ? [
          ['Meine Regel: Hat der Stab mindestens 20 cm, ist das Set für Kinder ab 5 Jahren geeignet.', 'ab 5'],
          ['Für Kinder ab 5 Jahren mindestens 20 cm, ab 16 Jahren mindestens 7,5 cm.', 'ab 5'],
          ['Ab 16 Jahren genügen mindestens 7,5 cm.', 'ab 1'],
          ['Kinder ab 8 Jahren dürfen allein Funken schlagen.', 'ab 8'],
          ['Mit mindestens 20 cm geht es bis 12 Jahre.', 'bis 1'],
          ['Für Achtjährige allein.', 'jährig'],
          // a rod length of a rule without an age
          ['Hat der Stab mindestens 20 cm, passt das Set.', 'mindestens 20 cm'],
          ['Ein Stab mit mindestens 7,5 cm genügt.', 'mindestens 7,5 cm'],
          ['Ein härterer Stab mit mindestens 9,5 cm genügt.', 'mindestens 9,5 cm'],
          ['Mindestens 15 cm oder mindestens 12 cm.', 'mindestens 15 cm'],
          // what may stand outside the calculator
          ['Welche Stablänge zum Alter passt, zeigt der Rechner oben.', null],
          ['Ödland XXL 20 cm gilt als kinderfreundlich.', null],
          ['Ein Erwachsener sitzt direkt daneben und ist nicht abgelenkt.', null],
        ]
      : [
          ['My rule: if the rod is at least 20 cm long overall, the set suits children from age 5.', 'from age 5'],
          ['For children from age 5 at least 20 cm overall, from age 16 at least 7.5 cm.', 'from age 5'],
          ['From age 16 at least 7.5 cm is enough.', 'from age 1'],
          ['Children from age 8 can strike sparks alone.', 'from age 8'],
          ['With at least 20 cm it works up to age 12.', 'up to age 1'],
          ['Alone at 8 years.', 'years'],
          ['If the rod is at least 20 cm long, the set fits.', 'at least 20 cm'],
          ['A rod of at least 7.5 cm is enough.', 'at least 7.5 cm'],
          ['A harder rod of at least 9.5 cm is enough.', 'at least 9.5 cm'],
          ['At least 15 cm or at least 12 cm.', 'at least 15 cm'],
          ['The calculator above shows which rod length suits which age.', null],
          ['Ödland XXL 20 cm is classed as child-friendly.', null],
          ['An adult sits right beside the child and is not distracted.', null],
        ]) as [string, string | null][],
  )('the guard outside the calculator: „%s“ → %s', (satz, gefunden) => {
    const treffer = alterUndRegelAusserhalb(sprache, satz, REGELN).map((t) => t.toLowerCase());
    if (gefunden === null) expect(treffer).toEqual([]);
    else expect(treffer.join(' | ')).toContain(gefunden);
  });
});

// --- verbatim statements of the article ------------------------------------------------------------------------------

/** Markdown inline marks removed: bold, italics, links (their text), code. */
const ohneMarkdown = (s: string) =>
  s
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(?<![\w*])\*([^*]+)\*(?![\w*])/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * The statements of an article (Markdown source): each list item whole, and each sentence of its paragraphs and list
 * items (split after . ! ? before the next word).
 */
function aussagen(body: string): Set<string> {
  const zeilen = body.split('\n').map((z) => z.trim());
  const punkte = zeilen
    .map((z) => /^(?:[-*+]|\d+\.)\s+(.*)$/.exec(z)?.[1])
    .filter((z): z is string => z !== undefined)
    .map(ohneMarkdown);
  const absaetze = zeilen
    .filter((z) => z !== '' && !z.startsWith('#') && !z.startsWith('|'))
    .map((z) => ohneMarkdown(z.replace(/^(?:[-*+]|\d+\.)\s+/, '')));
  const saetze = absaetze.flatMap((a) => a.split(/(?<=[.!?])\s+(?=\S)/));
  return new Set([...punkte, ...saetze]);
}

describe('the safety points and the checklist are statements of the article on children, verbatim', () => {
  describe.each(SPRACHEN)('%s', (sprache) => {
    it.each(['sicherheit', 'checkliste'] as const)('%s: every item stands in the article', async (welche) => {
      const punkte = liste(await seite(sprache), SEITE[sprache].listen[welche]);
      expect(punkte.length, 'items').toBeGreaterThan(0);
      const imArtikel = artikelAussagen(sprache);
      expect(
        punkte.filter((p) => !imArtikel.has(p)),
        `items not in ${SEITE[sprache].artikel.id}`,
      ).toEqual([]);
    });
  });

  it.each(['sicherheit', 'checkliste'] as const)(
    '%s: the English page has as many items as the German one',
    async (welche) => {
      const [de, en] = await Promise.all(SPRACHEN.map(async (s) => liste(await seite(s), SEITE[s].listen[welche])));
      expect(en.length).toBe(de.length);
    },
  );
});

describe.each(SPRACHEN)('%s: water and soil, never sand (operator, 29 December 2026)', (sprache) => {
  const W = '(?<![\\p{L}\\d])';
  const E = '(?![\\p{L}\\d])';
  const [wasser, erde, sand] = (sprache === 'de' ? ['Wasser', 'Erde', 'Sand'] : ['water', 'soil', 'sand']).map(
    (w) => new RegExp(`${W}${w}${E}`, 'iu'),
  );
  const oder =
    sprache === 'de'
      ? new RegExp(`${W}(?:Wasser\\s+oder\\s+Erde|Erde\\s+oder\\s+Wasser)${E}`, 'iu')
      : new RegExp(`${W}(?:water\\s+or\\s+soil|soil\\s+or\\s+water)${E}`, 'iu');

  it('an item of the safety points and one of the checklist name water and soil; the page names no sand and no soil instead of water', async () => {
    const html = await seite(sprache);
    const listen = (['sicherheit', 'checkliste'] as const).map((welche) => liste(html, SEITE[sprache].listen[welche]));
    expect(
      listen.map((l) => l.filter((p) => wasser.test(p) && erde.test(p)).length > 0),
      `items:\n${listen.map((l) => l.join('\n')).join('\n---\n')}`,
    ).toEqual([true, true]);
    const inhalt = text(hauptteil(html));
    expect(inhalt.match(sand), 'sand on the page').toBeNull();
    expect(inhalt.match(oder), 'water or soil on the page').toBeNull();
  });
});

// --- without the article on children --------------------------------------------------------------------------------

describe('without the article on children (or its translation)', () => {
  /** The real articles of a collection, one of them as a draft. */
  const alsEntwurf = (sammlung: 'blog' | 'blog-en', id: string) =>
    sammlungAusDateien(sammlung).map((a) => (a.id === id ? { ...a, data: { ...a.data, draft: true } } : a));

  it('German: no link to it and no fallback text; the comparison and the target group page stay linked', async () => {
    stand.ersetzt = { blog: alsEntwurf('blog', 'feuerstahl-mit-kindern'), 'blog-en': [] };
    const main = hauptteil(await seite('de'));
    const ziele = links(main).map((l) => l.href);
    expect(ziele).not.toContain(url('blog/feuerstahl-mit-kindern/'));
    expect(ziele).toEqual(expect.arrayContaining([url('vergleichstest/'), url('blog/zielgruppe/eltern-kinder/')]));
    ohneErsatztext(main, 'de');
  });

  it('English, translation a draft: no link to it and none to the German article; the audience page stays linked', async () => {
    stand.ersetzt = { 'blog-en': alsEntwurf('blog-en', 'ferro-rods-with-children') };
    const main = hauptteil(await seite('en'));
    const ziele = links(main).map((l) => l.href);
    expect(ziele).not.toContain(url('en/blog/ferro-rods-with-children/'));
    expect(ziele.filter((h) => h?.startsWith(url('')) && !h.startsWith(url('en/')))).toEqual([]);
    expect(ziele).toContain(url('en/blog/audience/parents-and-children/'));
    ohneErsatztext(main, 'en');
  });

  it('English, no English article at all: no link to an article, to the audience page or to a German page', async () => {
    stand.ersetzt = { 'blog-en': [] };
    const main = hauptteil(await seite('en'));
    const ziele = links(main).map((l) => l.href);
    expect(ziele.filter((h) => /\/blog\//.test(h ?? ''))).toEqual([]);
    expect(ziele.filter((h) => h?.startsWith(url('')) && !h.startsWith(url('en/')))).toEqual([]);
    expect(ziele).toContain(url('en/comparison/'));
    ohneErsatztext(main, 'en');
  });
});

// --- pointer to the article on using a rod ---------------------------------------------------------------------------

/**
 * The article on using a rod per language, and the quotation marks of the language (site/CLAUDE.md, docs/spec-englisch.md),
 * written out: right after the checklist the page points to it for when hardly any sparks come (operator's approval of
 * 23 December 2026, package 10 no. 25; its wording is the operator's and not fixed here).
 */
const BENUTZEN = {
  de: { id: 'feuerstahl-benutzen', sammlung: 'blog', pfad: 'blog/feuerstahl-benutzen/', auf: '„', zu: '“' },
  en: {
    id: 'how-to-use-a-ferro-rod',
    sammlung: 'blog-en',
    pfad: 'en/blog/how-to-use-a-ferro-rod/',
    auf: '‘',
    zu: '’',
  },
} as const;

/**
 * The sentence after the pointer to that article, on the section on practising step by step of the article on children
 * (operator, 24 December 2026), written out: the heading of that section, which is the text of the link, and the
 * sentence around it; the article on children (only while it is published, in the language of the page).
 */
const SCHRITTE = {
  de: {
    ueberschrift: 'Wie lernt ein Kind das Funkenschlagen Schritt für Schritt?',
    satz: (t: string) => `Wie ihr Schritt für Schritt übt, steht im Abschnitt „${t}“.`,
    sammlung: 'blog',
    id: 'feuerstahl-mit-kindern',
    pfad: 'blog/feuerstahl-mit-kindern/',
  },
  en: {
    ueberschrift: 'How does a child learn to strike sparks step by step?',
    satz: (t: string) => `How to practise step by step is explained in the section ‘${t}’.`,
    sammlung: 'blog-en',
    id: 'ferro-rods-with-children',
    pfad: 'en/blog/ferro-rods-with-children/',
  },
} as const;

/** The HTML between the end of the list of the checklist and the next h2 of the page. */
function nachCheckliste(main: string, sprache: Sprache): string {
  const h2 = [...main.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].find(
    ([, t]) => text(t) === SEITE[sprache].listen.checkliste,
  );
  expect(h2, 'h2 of the checklist').toBeDefined();
  const danach = main.slice(h2!.index + h2![0].length);
  const ul = element(danach, /<ul\b[^>]*>/, 'ul');
  expect(ul, 'the list of the checklist').toBeDefined();
  const rest = danach.slice(danach.indexOf(ul!) + ul!.length);
  const naechste = rest.search(/<h2\b/);
  return naechste < 0 ? rest : rest.slice(0, naechste);
}

describe.each(SPRACHEN)('%s: pointer to the article on using a rod below the checklist', (sprache) => {
  const ziel = BENUTZEN[sprache];
  const titel = () => {
    const a = sammlungAusDateien(ziel.sammlung).find((x) => x.id === ziel.id);
    expect(a, `${ziel.sammlung}/${ziel.id}`).toBeDefined();
    expect(a!.data.draft ?? false, `${ziel.id} published`).toBe(false);
    return a!.data.title;
  };

  const schritte = SCHRITTE[sprache];
  /** The address of the section on practising step by step: the id of its heading in the article source (published). */
  const schritteZiel = () => {
    const a = sammlungAusDateien(schritte.sammlung).find((x) => x.id === schritte.id);
    expect(a, `${schritte.sammlung}/${schritte.id}`).toBeDefined();
    expect(a!.data.draft ?? false, `${schritte.id} published`).toBe(false);
    const titel = abschnitte(a!.body ?? '').map((x) => x.titel);
    expect(
      titel.filter((t) => t === schritte.ueberschrift),
      `„${schritte.ueberschrift}“`,
    ).toHaveLength(1);
    expect(
      titel.filter((t) => anker(t) === anker(schritte.ueberschrift)),
      'its id once',
    ).toHaveLength(1);
    return `${url(schritte.pfad)}#${anker(schritte.ueberschrift)}`;
  };

  it('one paragraph right after the checklist links the article of the language under its title, then the section on practising step by step of the article on children under its heading, each in the quotation marks of the language; the only link to the first article on the page', async () => {
    const main = hauptteil(await seite(sprache));
    const zwischen = nachCheckliste(main, sprache).trim();
    const absaetze = [...zwischen.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)];
    expect(absaetze, 'paragraphs between the checklist and the next h2').toHaveLength(1);
    expect(zwischen, 'nothing else between the checklist and the next h2').toBe(absaetze[0][0]);
    const absatz = absaetze[0][1];
    expect(
      links(absatz).map((l) => [l.text, l.href]),
      'the links of the paragraph',
    ).toEqual([
      [titel(), url(ziel.pfad)],
      [schritte.ueberschrift, schritteZiel()],
    ]);
    // the second sentence as shown, the last of the paragraph, one space before it
    const satz = schritte.satz(schritte.ueberschrift);
    expect(genau(absatz).slice(-satz.length - 2), 'the sentence on the section').toMatch(/^[.!?“’] /);
    expect(genau(absatz).slice(-satz.length), 'the sentence on the section').toBe(satz);
    // each title right inside the quotation marks of the language, no space between them and the link
    expect(
      [...absatz.matchAll(new RegExp(`${ziel.auf}<a\\b[^>]*>[^<]*</a>${ziel.zu}`, 'g'))],
      'quotation marks around the links',
    ).toHaveLength(2);
    expect(
      links(main).filter((l) => l.href === url(ziel.pfad)),
      'links to the article on the page',
    ).toHaveLength(1);
  });

  it('the article on children a draft: the pointer to the article on using a rod stays, without the sentence on the section and without its link', async () => {
    const entwurf = sammlungAusDateien(schritte.sammlung).map((a) =>
      a.id === schritte.id ? { ...a, data: { ...a.data, draft: true } } : a,
    );
    // a German draft has no published translation (artikelpaare.ts refuses one), so the English one goes too
    stand.ersetzt =
      sprache === 'de'
        ? { blog: entwurf, 'blog-en': sammlungAusDateien('blog-en').filter((a) => a.id !== SCHRITTE.en.id) }
        : { 'blog-en': entwurf };
    const main = hauptteil(await seite(sprache));
    const absaetze = [...nachCheckliste(main, sprache).matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)];
    expect(absaetze, 'paragraphs between the checklist and the next h2').toHaveLength(1);
    expect(
      links(absaetze[0][1]).map((l) => [l.text, l.href]),
      'the link of the paragraph',
    ).toEqual([[titel(), url(ziel.pfad)]]);
    expect(genau(absaetze[0][1])).not.toContain(schritte.satz('').slice(0, 20));
    expect(
      links(main).filter((l) => l.href?.startsWith(url(schritte.pfad))),
      'links to the article',
    ).toEqual([]);
  });

  it('without the article (a draft) no pointer: nothing between the checklist and the next h2, no link to it or to the German article', async () => {
    const entwurf = sammlungAusDateien(ziel.sammlung).map((a) =>
      a.id === ziel.id ? { ...a, data: { ...a.data, draft: true } } : a,
    );
    // a German draft has no published translation (artikelpaare.ts refuses one), so the English one goes too
    stand.ersetzt =
      sprache === 'de'
        ? { blog: entwurf, 'blog-en': sammlungAusDateien('blog-en').filter((a) => a.id !== BENUTZEN.en.id) }
        : { 'blog-en': entwurf };
    const main = hauptteil(await seite(sprache));
    expect(nachCheckliste(main, sprache).trim(), 'between the checklist and the next h2').toBe('');
    const ziele = links(main).map((l) => l.href);
    expect(ziele).not.toContain(url(ziel.pfad));
    expect(ziele).not.toContain(url(BENUTZEN.de.pfad));
  });
});

// --- sentences computed from the data -------------------------------------------------------------------------------

/**
 * The age groups of the calculator (src/data/rechner.json, the module the page imports); a test changes their fields
 * (length, note, status, rule), the real ones are restored after each test.
 */
const ALTERSGRUPPEN = (rechnerDaten as unknown as { stablaenge_nach_alter: { altersgruppen: Altersgruppe[] } })
  .stablaenge_nach_alter.altersgruppen;
const GRUPPEN_ECHT_KOPIE = structuredClone(ALTERSGRUPPEN);
afterEach(() => {
  ALTERSGRUPPEN.forEach((g, i) => {
    for (const feld of Object.keys(g)) delete g[feld];
    Object.assign(g, structuredClone(GRUPPEN_ECHT_KOPIE[i]));
  });
});

/** The note of the data file that has an English translation (src/lib/rechner-en.ts), given to every group in one case. */
const HINWEIS_DATEN = GRUPPEN_ECHT_KOPIE.find((g) => g.hinweis)?.hinweis ?? undefined;

/**
 * Changes of the age groups, each of which changes what the calculator shows for the default age: other lengths, the
 * note in every group, no rule with the group an assumption or measured (the code still knows these statuses).
 */
const DATENFAELLE: { fall: string; aendern: (g: Altersgruppe) => void }[] = [
  { fall: 'the real data', aendern: () => {} },
  { fall: 'every length 10 mm longer', aendern: (g) => (g.laenge_mm = { min: g.laenge_mm.min + 10 }) },
  { fall: 'the note in every group', aendern: (g) => (g.hinweis = HINWEIS_DATEN) },
  {
    fall: 'no rule, an assumption',
    aendern: (g) => {
      g.laenge_status = undefined;
      g.status = 'annahme';
    },
  },
  {
    fall: 'no rule, measured',
    aendern: (g) => {
      g.laenge_status = undefined;
      g.status = 'gemessen';
    },
  },
];
/** The section of the age calculator. */
const RECHNER = /<section\b[^>]*\bdata-rechner="alter"[^>]*>/;

/** The value of the column "Kinderfreundlich" / "Child-friendly" in the product table, written out. */
const EIGNUNG: Record<Sprache, Record<string, string>> = {
  de: { ja: 'Ja', nein: 'Nein' },
  en: { ja: 'Yes', nein: 'No' },
};
const VERGLEICH: Record<Sprache, { komponente: unknown; pfad: string; spalte: string }> = {
  de: { komponente: Vergleichstest, pfad: 'vergleichstest/', spalte: 'Kinderfreundlich' },
  en: { komponente: Comparison, pfad: 'en/comparison/', spalte: 'Child-friendly' },
};

/** A measured product of the real files with a test of its own, so that the product table of the comparison lists it. */
function getestetMitEignung(liste: Produkt[], id: string, wert: string): Produkt {
  const p = liste.find((x) => x.id === id);
  expect(p?.data.messungen, `${id}: measured`).toBeDefined();
  Object.assign(p!.data, {
    kinderfreundlich: wert,
    eigenerTest: {
      getestet_am: new Date('2026-12-01T00:00:00Z'),
      tester: 'Test Person',
      gemessen: { laenge_mm: 100 },
      bewertung: { funken: 4 },
    },
  });
  return p!;
}

describe.each(SPRACHEN)('%s: sentences computed from the data', (sprache) => {
  const soll = SEITE[sprache];
  it('nothing outside the calculator depends on its data: the rest of the page reads the same for other lengths, notes, statuses and without the rule; the introduction of the calculator always ends with the sentence on the values', async () => {
    expect(HINWEIS_DATEN, 'a note in the data file').toBeTruthy();
    const ausserhalb = (main: string) => text(main.replace(element(main, RECHNER, 'section') ?? '', ''));
    const vorher = ausserhalb(hauptteil(await seite(sprache)));
    expect(vorher).toContain(soll.einleitung);
    const rechnerTexte = new Set<string>();
    for (const { fall, aendern } of DATENFAELLE) {
      ALTERSGRUPPEN.forEach((g, i) => {
        for (const feld of Object.keys(g)) delete g[feld];
        Object.assign(g, structuredClone(GRUPPEN_ECHT_KOPIE[i]));
        aendern(g);
      });
      const main = hauptteil(await seite(sprache));
      const rechner = element(main, RECHNER, 'section') ?? '';
      rechnerTexte.add(text(rechner));
      expect(ausserhalb(main), fall).toBe(vorher);
      expect(text(/<\/h2>\s*<p\b[^>]*>([\s\S]*?)<\/p>/.exec(rechner)?.[1]), `${fall}: introduction`).toBe(
        `${soll.rechnerEinleitung} ${soll.werteSatz}`,
      );
    }
    // control: the calculator itself followed the data, a different one in each case
    expect(rechnerTexte.size, 'different calculators').toBe(DATENFAELLE.length);
  });

  it('sets, every measured product unchecked for children: not checked, no product recommended until then, the pointer to the calculator', async () => {
    stand.produkte = ungeprueftAusDateien();
    const { main } = await kinderPruefen(sprache, stand.produkte as Produkt[]);
    expect(kinderAbsatz(main, sprache).text).toBe(
      [soll.einleitung, soll.ungeprueft, soll.bisDahin, soll.verweis.satz].join(' '),
    );
    const inhalt = text(main);
    expect(inhalt).not.toContain(soll.spalte);
    expect(inhalt).not.toContain(soll.aufsicht);
  });

  // Measured sets rated "ja" (measurements only, so not in the product table): named, sorted by name in the language,
  // joined with commas and "und" / "and"; the Beast 8 linked to its product page, the others (no product page) plain;
  // then that the other measured sets are not checked, and the pointer to the calculator (no rule, no supervision).
  it.each([
    { fall: 'one set without a product page', ids: ['set-light-my-fire-army'], namen: ['Light My Fire Army'] },
    {
      fall: 'two sets, one with a product page',
      ids: ['set-light-my-fire-army', 'set-forest-fundamentals-beast-8-zoll'],
      namen: ['Forest Fundamentals Beast 8', 'Light My Fire Army'],
    },
    {
      fall: 'three sets',
      ids: ['set-light-my-fire-army', 'set-forest-fundamentals-beast-8-zoll', 'set-ember-rock-xxl'],
      namen: ['Ember Rock XXL', 'Forest Fundamentals Beast 8', 'Light My Fire Army'],
    },
  ])(
    'sets, $fall rated "ja": named in the order of the names, linked where there is a product page',
    async ({ ids, namen }) => {
      const liste = ungeprueftAusDateien();
      for (const id of ids) {
        const p = liste.find((x) => x.id === id);
        expect(p?.data.messungen, `${id}: measured`).toBeDefined();
        expect(p?.data.eigenerTest, `${id}: no test of its own`).toBeUndefined();
        Object.assign(p!.data, { kinderfreundlich: 'ja' });
      }
      stand.produkte = liste;
      const main = hauptteil(await seite(sprache));
      // written out: the whole paragraph
      const absatz = kinderAbsatz(main, sprache);
      expect(absatz.text).toBe(
        [
          soll.einleitung,
          soll.gruppen.ja(verbinden(sprache, namen), namen.length === 1),
          soll.uebrige,
          soll.verweis.satz,
        ].join(' '),
      );
      const verlinkt = links(main)
        .filter((l) => namen.includes(l.text))
        .map((l) => [l.text, l.href]);
      expect(verlinkt).toEqual(namen.includes(soll.beast.name) ? [[soll.beast.name, url(soll.beast.pfad)]] : []);
      expect(absatz.links.map((l) => [l.text, l.href])).toEqual(
        kinderLinks(
          sprache,
          namen.includes(soll.beast.name) ? [{ anzeige: soll.beast.name, pfad: soll.beast.pfad }] : [],
        ),
      );
      expect(text(main)).not.toContain(soll.aufsicht);
    },
  );

  it.each(['nein', 'eingeschraenkt'] as const)(
    'sets, a measured set rated "%s" and a measured rod and striker rated "ja": the set named in its group, the rod and striker not; no "child-friendly"; the pointer to the calculator',
    async (wert) => {
      const liste = ungeprueftAusDateien();
      const setzen = (id: string, kinderfreundlich: string) => {
        const p = liste.find((x) => x.id === id);
        expect(p?.data.messungen, `${id}: measured`).toBeDefined();
        Object.assign(p!.data, { kinderfreundlich });
        return p!;
      };
      setzen('set-light-my-fire-army', wert);
      setzen('stab-ember-rock-xxl', 'ja');
      setzen('striker-ember-rock-xxl', 'ja');
      stand.produkte = liste;
      const main = hauptteil(await seite(sprache));
      expect(kinderAbsatz(main, sprache).text).toBe(
        [soll.einleitung, soll.gruppen[wert]('Light My Fire Army', true), soll.uebrige, soll.verweis.satz].join(' '),
      );
      const inhalt = text(main);
      expect(inhalt).not.toContain(soll.aufsicht);
      expect(inhalt).not.toContain(soll.ungeprueft);
      expect(inhalt).not.toContain(soll.gruppen.ja('', true).trim());
      // the rod and striker rated "ja" (their set unchecked) are not named
      const namen = produktnamen().filter((n) => n !== 'Light My Fire Army');
      expect(namen.filter((n) => inhalt.includes(n))).toEqual([]);
    },
  );

  // Every combination of filled rating groups among the measured sets (fixtures from the real files): one set each with
  // the others unchecked (singular), or every measured set rated, spread over the groups (plural, no remark on the
  // others). The whole paragraph and its links as kinderErwartet() reads them from the products.
  const KOMBINATIONEN = Array.from({ length: 2 ** BEWERTET.length }, (_, maske) =>
    BEWERTET.filter((_, i) => maske & (1 << i)),
  );
  it.each(
    KOMBINATIONEN.flatMap((gruppen) =>
      (gruppen.length === 0 ? [false] : [false, true]).map((alle) => ({
        fall: `${gruppen.length === 0 ? 'no group' : gruppen.join(' + ')}, ${alle ? 'every measured set rated' : 'one set each, the others unchecked'}`,
        gruppen,
        alle,
      })),
    ),
  )('sets, rating groups: $fall', async ({ gruppen, alle }) => {
    const liste = ungeprueftAusDateien();
    const gemessen = liste
      .filter((p) => p.data.kategorie === 'set' && p.data.messungen)
      .sort((a, b) => a.id.localeCompare(b.id));
    expect(gemessen.length, 'measured sets').toBeGreaterThan(2 * BEWERTET.length);
    (alle ? gemessen : gemessen.slice(0, gruppen.length)).forEach((p, i) =>
      Object.assign(p.data, { kinderfreundlich: gruppen[i % gruppen.length] }),
    );
    stand.produkte = liste;
    const { erwartet } = await kinderPruefen(sprache, liste);
    // control: the fixture has the groups it should, with one set or several each
    expect(erwartet.gruppen.map((g) => g.wert)).toEqual(gruppen);
    for (const g of erwartet.gruppen) expect(g.sets.length > 1, g.wert).toBe(alle);
    expect(erwartet.offen > 0).toBe(!alle);
  });

  /** The rows of the product table of the comparison (the table with the column on children): name and that value. */
  async function produkttabelle(): Promise<[string, string][]> {
    const v = VERGLEICH[sprache];
    const vergleich = await rendern(v.komponente, v.pfad);
    return [...vergleich.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)]
      .map(([, z]) => z)
      .filter((z) => z.includes(`data-label="${v.spalte}"`))
      .map((z) => [
        text(/<th\b[^>]*scope="row"[^>]*>([\s\S]*?)<\/th>/.exec(z)?.[1]),
        text(new RegExp(`<td\\b[^>]*data-label="${v.spalte}"[^>]*>([\\s\\S]*?)</td>`).exec(z)?.[1]),
      ]);
  }
  const TEST = {
    getestet_am: new Date('2026-12-01T00:00:00Z'),
    tester: 'Test Person',
    gemessen: { laenge_mm: 100 },
    bewertung: { funken: 4 },
  };
  const synthetisch = (name: string, eigenerTest?: unknown) =>
    ({
      id: 'synthetisch',
      collection: 'produkte',
      data: {
        name,
        kategorie: 'set',
        herstellerangaben: {},
        linkshaender: 'ungeprueft',
        kinderfreundlich: 'ja',
        ...(eigenerTest ? { eigenerTest } : {}),
      },
    }) as unknown as Produkt;

  // Only a product in the product table (a test of its own, or no measurements) that has measurements switches the
  // sentence on the measured sets to the column; a set with measurements only and rated "ja" is named (cases above).
  // Each case says what the product table of the comparison shows for the product. Every other product unchecked.
  it.each([
    {
      fall: 'with measurements only (no test of its own, so not in the product table)',
      name: 'Light My Fire Army',
      produkte: () => {
        const liste = ungeprueftAusDateien();
        const p = liste.find((x) => x.id === 'set-light-my-fire-army');
        expect(p?.data.messungen, 'measured').toBeDefined();
        expect(p?.data.eigenerTest, 'no test of its own').toBeUndefined();
        Object.assign(p!.data, { kinderfreundlich: 'ja' });
        return liste;
      },
      inTabelle: false,
      genannt: true,
    },
    {
      fall: 'without measurements (in the product table)',
      name: 'Synthetisch nur Hersteller',
      produkte: () => [...ungeprueftAusDateien(), synthetisch('Synthetisch nur Hersteller')],
      inTabelle: true,
      genannt: false,
    },
    {
      fall: 'with a test of its own but without measurements (in the product table)',
      name: 'Synthetisch getestet ohne Messungen',
      produkte: () => [...ungeprueftAusDateien(), synthetisch('Synthetisch getestet ohne Messungen', TEST)],
      inTabelle: true,
      genannt: false,
    },
  ])(
    'sets, a product $fall suitable for children: no pointer to the column; named only if it is a measured set',
    async ({ name, produkte, inTabelle, genannt }) => {
      stand.produkte = produkte();
      const inhalt = text(hauptteil(await seite(sprache)));
      expect(inhalt).toContain(
        `${genannt ? `${soll.gruppen.ja(name, true)} ${soll.uebrige}` : `${soll.ungeprueft} ${soll.bisDahin}`} ${soll.verweis.satz}`,
      );
      expect(inhalt).not.toContain(soll.spalte);
      const zeilen = await produkttabelle();
      expect(
        zeilen.filter(([n]) => n === name),
        `${name} in the product table of the comparison`,
      ).toEqual(inTabelle ? [[name, EIGNUNG[sprache].ja]] : []);
    },
  );

  it.each(['ja', 'nein'])(
    'sets, a measured and tested product with "%s": the sentence points to the column, and the product table of the comparison shows that value for it',
    async (wert) => {
      const liste = produkteAusDateien();
      const p = getestetMitEignung(liste, 'set-light-my-fire-army', wert);
      stand.produkte = liste;
      const main = hauptteil(await seite(sprache));
      const inhalt = text(main);
      expect(inhalt).toContain(soll.spalte);
      // the paragraph on the sets still ends with the pointer to the calculator, its last link
      const absatz = kinderAbsatz(main, sprache);
      expect(absatz.text.endsWith(` ${soll.verweis.satz}`), absatz.text).toBe(true);
      expect(absatz.links.at(-1)).toMatchObject({ text: soll.verweis.link, href: '#rechner-alter' });
      expect(inhalt).not.toContain(soll.ungeprueft);
      expect(inhalt).not.toContain(soll.bisDahin);
      // what the sentence points to: the column of the product table, with this product in it
      const v = VERGLEICH[sprache];
      const vergleich = await rendern(v.komponente, v.pfad);
      const zeilen = [...vergleich.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map(([, z]) => z);
      expect(
        zeilen.some((z) => new RegExp(`<th\\b[^>]*>\\s*${v.spalte}\\s*</th>`).test(z)),
        'column',
      ).toBe(true);
      // the product table is the one with that column; the measurement tables list the product as well
      const zeile = zeilen.filter(
        (z) =>
          z.includes(`data-label="${v.spalte}"`) &&
          text(/<th\b[^>]*scope="row"[^>]*>([\s\S]*?)<\/th>/.exec(z)?.[1]) === p.data.name,
      );
      expect(zeile, `row of ${p.data.name} in the product table`).toHaveLength(1);
      expect(text(new RegExp(`<td\\b[^>]*data-label="${v.spalte}"[^>]*>([\\s\\S]*?)</td>`).exec(zeile[0])?.[1])).toBe(
        EIGNUNG[sprache][wert],
      );
    },
  );
});

// --- links to the page -----------------------------------------------------------------------------------------------

/** The links in the main content of a page to a path. */
const linksAuf = (html: string, pfad: string) => links(hauptteil(html)).filter((l) => l.href === url(pfad));

describe('links to the page', () => {
  const GRUPPEN = Object.keys(ZIELGRUPPE_EN);

  it('the German target group page "Eltern und Kinder" links it, no other target group page does', async () => {
    expect(GRUPPEN).toContain('eltern-kinder');
    const funde: Record<string, number> = {};
    for (const z of GRUPPEN)
      funde[z] = linksAuf(
        await rendern(ZielgruppeDe, `blog/zielgruppe/${z}/`, { zielgruppe: z }),
        SEITE.de.pfad,
      ).length;
    expect(funde).toEqual(Object.fromEntries(GRUPPEN.map((z) => [z, z === 'eltern-kinder' ? 1 : 0])));
  });

  it('the English audience page "Parents and children" links the English page, no other audience page does', async () => {
    const mitSeite = zielgruppenMitEnglischerSeite();
    expect(mitSeite).toContain('eltern-kinder');
    const funde: Record<string, number> = {};
    for (const z of mitSeite) {
      const html = await rendern(ZielgruppeEn, `en/blog/audience/${ZIELGRUPPE_EN[z]}/`, { audience: ZIELGRUPPE_EN[z] });
      funde[z] = linksAuf(html, SEITE.en.pfad).length;
      expect(linksAuf(html, SEITE.de.pfad), `${z}: the German page`).toEqual([]);
    }
    expect(funde).toEqual(Object.fromEntries(mitSeite.map((z) => [z, z === 'eltern-kinder' ? 1 : 0])));
  });

  it('"Über mich" links the German page, "About me" the English one', async () => {
    expect(linksAuf(await rendern(UeberMich, 'ueber-mich/'), SEITE.de.pfad)).toHaveLength(1);
    const about = await rendern(About, 'en/about/');
    expect(linksAuf(about, SEITE.en.pfad)).toHaveLength(1);
    expect(linksAuf(about, SEITE.de.pfad)).toEqual([]);
  });

  it.each([
    { sprache: 'de' as const, komponente: StartDe, pfad: '' },
    { sprache: 'en' as const, komponente: StartEn, pfad: 'en/' },
  ])(
    'the $sprache start page links the page of its language once, in the safety note, the whole question of its paragraph naming the H1',
    async ({ sprache, komponente, pfad }) => {
      const html = await rendern(komponente, pfad);
      const anderer = sprache === 'de' ? SEITE.en.pfad : SEITE.de.pfad;
      const aufSeite = linksAuf(html, SEITE[sprache].pfad);
      expect(aufSeite, 'links to the page').toHaveLength(1);
      expect(linksAuf(html, anderer), 'the page of the other language').toEqual([]);
      const box = element(html, /<aside\b[^>]*\baria-labelledby="sicherheit-zuerst"[^>]*>/, 'aside') ?? '';
      expect(
        links(box).filter((l) => l.href === url(SEITE[sprache].pfad)),
        'the link in the safety note',
      ).toHaveLength(1);
      // Since 29 December 2026 (operator) the whole question of its paragraph is the link, and it names the page by its
      // H1 (in the English sentence in lower case); its wording: hero-wortlaut.spec.ts.
      const absatz = [...box.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].find((m) =>
        links(m[1]).some((l) => l.href === url(SEITE[sprache].pfad)),
      );
      expect(text(absatz?.[1]), 'the link is the whole paragraph').toBe(aufSeite[0].text);
      expect(aufSeite[0].text.toLowerCase(), 'the link names the H1 of the page').toContain(
        SEITE[sprache].h1.toLowerCase(),
      );
      // the fixed supervision sentence stands in the safety note as well (its whole wording: hero-wortlaut.spec.ts)
      expect(text(box)).toContain(AUFSICHTSSATZ[sprache]);
    },
  );

  describe.each(SPRACHEN)('%s article on children, "Kurz gesagt" / "In short"', (sprache) => {
    const { id, sammlung, pfad } = SEITE[sprache].artikel;
    const kurz = sprache === 'de' ? 'Kurz gesagt' : 'In short';
    const artikel = sammlungAusDateien(sammlung).find((a) => a.id === id);
    const liste = () => {
      expect(artikel, `${sammlung}/${id}`).toBeDefined();
      const abschnitt = abschnitte(artikel!.body ?? '').find((a) => a.titel === kurz);
      expect(abschnitt, `## ${kurz}`).toBeDefined();
      return punkte(abschnitt!.text);
    };
    /** The Markdown links of an item, their targets resolved against the address of the article. */
    const ziele = (punkt: string) =>
      [...punkt.matchAll(/\[([^\]]*)\]\(([^)\s]+)\)/g)].map(([, linktext, ziel]) => ({
        text: linktext,
        pfad: new URL(ziel, `https://example.org/${pfad}`).pathname,
      }));

    it('one item links the page of its language, under its H1; no item links the page of the other language', () => {
      const punkteMitLink = liste().filter((pk) => ziele(pk).some((z) => z.pfad === `/${SEITE[sprache].pfad}`));
      expect(punkteMitLink, 'items with the link').toHaveLength(1);
      expect(
        ziele(punkteMitLink[0]).filter((z) => z.pfad === `/${SEITE[sprache].pfad}`),
        'the link',
      ).toEqual([{ text: SEITE[sprache].h1, pfad: `/${SEITE[sprache].pfad}` }]);
      const anderer = sprache === 'de' ? SEITE.en.pfad : SEITE.de.pfad;
      expect(liste().filter((pk) => ziele(pk).some((z) => z.pfad === `/${anderer}`))).toEqual([]);
    });

    it('every item ends with a full stop, also the one with the link', () => {
      const ohne = liste().filter((pk) => !/\.$/.test(pk.trim()));
      expect(liste().length, 'items').toBeGreaterThan(1);
      expect(ohne, 'items without a full stop at the end').toEqual([]);
    });

    it('the fixed supervision sentence is an item of it', () => {
      expect(liste().map((pk) => pk.replace(/^[-*+]\s+/, '').trim())).toContain(AUFSICHTSSATZ[sprache]);
    });
  });

  it('llms.txt lists the German page under its name', async () => {
    const inhalt = await (await llmsTxt({} as Parameters<typeof llmsTxt>[0])).text();
    const zeilen = inhalt.split('\n').filter((z) => z.includes(`(${absoluteUrl(SEITE.de.pfad)})`));
    expect(zeilen).toHaveLength(1);
    expect(zeilen[0].startsWith(`- [Nach dem Feuerkurs](${absoluteUrl(SEITE.de.pfad)}): `), zeilen[0]).toBe(true);
  });
});

// --- the sentence on the other measured sets follows the rods and the threshold -------------------------------------

/** Text as shown: tags removed without a space, so a missing or a second space around a link stays visible. */
const genau = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();

/** The rods of the measured sets still unchecked for children, in the real files: [set, its rod]. */
function offeneStaebe(liste: readonly Produkt[]): [Produkt, Produkt][] {
  return liste
    .filter((p) => p.data.kategorie === 'set' && p.data.messungen && p.data.kinderfreundlich === 'ungeprueft')
    .map((set) => [set, liste.find((p) => p.id === kennung(set.data.messungen?.stab))!]);
}

describe.each(SPRACHEN)('%s: the sentence on the other measured sets follows the data', (sprache) => {
  const soll = SEITE[sprache];

  /** Renders the page with `liste`, checks the paragraph against kinderErwartet() and against `sollSatz`, as shown. */
  async function pruefen(liste: Produkt[], kuerzer: boolean) {
    stand.produkte = liste;
    const { erwartet, main } = await kinderPruefen(sprache, liste);
    expect(erwartet.setFinder, 'the expectation chose the sentence on shorter rods').toBe(kuerzer);
    const satz = kuerzer ? soll.kuerzer(soll.zahl(regeln.kinder_min_gesamtlaenge_cm)) : soll.uebrige;
    const absatz = [...main.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].find(([, t]) =>
      text(t).startsWith(soll.einleitung),
    )![1];
    // As shown, with one space around the link to the set finder; the other sentence never beside it.
    expect(genau(absatz)).toContain(` ${satz} ${soll.verweis.satz}`);
    expect(genau(absatz)).not.toContain(kuerzer ? soll.uebrige : soll.kuerzer('').slice(0, 30));
    expect(
      links(absatz).filter((l) => l.href === url(soll.setFinder.pfad)),
      'the link to the set finder',
    ).toHaveLength(kuerzer ? 1 : 0);
  }

  it('the real files: every unchecked rod is shorter than the threshold (control)', () => {
    const offen = offeneStaebe(produkteAusDateien());
    expect(offen.length, 'unchecked sets').toBeGreaterThan(0);
    for (const [set, stab] of offen)
      expect(stab.data.messungen?.gesamtlaenge_cm, set.id).toBeLessThan(regeln.kinder_min_gesamtlaenge_cm);
  });

  it.each([
    { fall: 'just below the threshold (0.1 cm shorter)', um: -0.1, kuerzer: true },
    { fall: 'exactly as long as the threshold', um: 0, kuerzer: false },
    { fall: 'longer than the threshold', um: 0.5, kuerzer: false },
  ])('the longest unchecked rod $fall', async ({ um, kuerzer }) => {
    const liste = produkteAusDateien();
    const [, stab] = offeneStaebe(liste).sort(
      (a, b) => b[1].data.messungen!.gesamtlaenge_cm! - a[1].data.messungen!.gesamtlaenge_cm!,
    )[0];
    stab.data.messungen!.gesamtlaenge_cm = Math.round((regeln.kinder_min_gesamtlaenge_cm + um) * 10) / 10;
    await pruefen(liste, kuerzer);
  });

  it('an unchecked rod without overall length: never counted as shorter', async () => {
    const liste = produkteAusDateien();
    const [, stab] = offeneStaebe(liste)[0];
    delete stab.data.messungen!.gesamtlaenge_cm;
    await pruefen(liste, false);
  });

  it('the threshold comes from src/data/set-regeln.json: as long as the longest unchecked rod, then 1 cm more', async () => {
    const laengste = Math.max(...offeneStaebe(produkteAusDateien()).map(([, s]) => s.data.messungen!.gesamtlaenge_cm!));
    regeln.kinder_min_gesamtlaenge_cm = laengste;
    await pruefen(produkteAusDateien(), false);
    regeln.kinder_min_gesamtlaenge_cm = laengste + 1;
    await pruefen(produkteAusDateien(), true);
  });

  it('a threshold with a decimal: written in the notation of the language (20,5 / 20.5)', async () => {
    regeln.kinder_min_gesamtlaenge_cm = 20.5;
    await pruefen(produkteAusDateien(), true);
  });
});

// --- the restriction on the Ödland follows the data -----------------------------------------------------------------

describe.each(SPRACHEN)('%s: the restriction on the Ödland follows the data', (sprache) => {
  const soll = SEITE[sprache];

  /** The striker the Ödland set names, in a list of products. */
  const oedlandStriker = (liste: Produkt[]) => {
    const set = liste.find((p) => p.id === OEDLAND);
    expect(set?.data.messungen, `${OEDLAND}: measured`).toBeDefined();
    const striker = liste.find((p) => p.id === kennung(set!.data.messungen!.striker));
    expect(striker?.data.messungen, 'the striker of the Ödland set: measured').toBeDefined();
    return striker!;
  };

  /** Renders the page with `liste`: the paragraph as kinderErwartet() reads it, and how often the restriction stands. */
  async function pruefen(liste: Produkt[], steht: boolean) {
    stand.produkte = liste;
    const { erwartet, main } = await kinderPruefen(sprache, liste);
    expect(erwartet.oedland, 'the expectation chose the restriction').toBe(steht);
    expect(text(main).split(soll.oedland).length - 1, 'the restriction on the page').toBe(steht ? 1 : 0);
    // nor a part of it
    expect(text(main).includes(soll.oedlandEmpfehlung), 'its last sentence on the page').toBe(steht);
    return kinderAbsatz(main, sprache).text;
  }

  it('the real files: the Ödland set rated "ja", its striker with exactly one sharp edge, so the restriction stands right after the sentence of the sets rated "ja" (control of the data)', async () => {
    const liste = produkteAusDateien();
    expect(liste.find((p) => p.id === OEDLAND)?.data.kinderfreundlich).toBe('ja');
    expect(oedlandStriker(liste).data.messungen?.scharfe_kanten).toBe(1);
    const absatz = await pruefen(liste, true);
    const ja = soll.gruppen.ja('', false).trim();
    expect(absatz, 'right after the sentence of the sets rated "ja"').toContain(`${ja} ${soll.oedland} `);
  });

  it('the Ödland the only set rated "ja": right after its sentence', async () => {
    const liste = ungeprueftAusDateien();
    Object.assign(liste.find((p) => p.id === OEDLAND)!.data, { kinderfreundlich: 'ja' });
    const absatz = await pruefen(liste, true);
    expect(absatz).toContain(`${soll.gruppen.ja('Ödland XXL 20 cm', true)} ${soll.oedland} `);
  });

  it.each(['eingeschraenkt', 'nein', 'ungeprueft'])(
    'the Ödland set rated "%s", its striker still with one sharp edge: no restriction, after no group',
    async (wert) => {
      const liste = produkteAusDateien();
      Object.assign(liste.find((p) => p.id === OEDLAND)!.data, { kinderfreundlich: wert });
      expect(oedlandStriker(liste).data.messungen?.scharfe_kanten, 'control').toBe(1);
      await pruefen(liste, false);
    },
  );

  it.each([
    { fall: 'two sharp edges', kanten: 2 },
    { fall: 'no sharp edge', kanten: 0 },
    { fall: 'no measured number of sharp edges', kanten: undefined },
  ])('the Ödland set rated "ja", its striker with $fall: no restriction', async ({ kanten }) => {
    const liste = produkteAusDateien();
    const m = oedlandStriker(liste).data.messungen!;
    if (kanten === undefined) delete m.scharfe_kanten;
    else m.scharfe_kanten = kanten;
    await pruefen(liste, false);
  });

  it('another set rated "ja" whose striker has one sharp edge, the Ödland unchecked: no restriction', async () => {
    const liste = ungeprueftAusDateien();
    const set = liste.find((p) => p.id === 'set-light-my-fire-army')!;
    Object.assign(set.data, { kinderfreundlich: 'ja' });
    const striker = liste.find((p) => p.id === kennung(set.data.messungen?.striker));
    expect(striker?.data.messungen, 'its striker: measured').toBeDefined();
    striker!.data.messungen!.scharfe_kanten = 1;
    await pruefen(liste, false);
  });
});

describe.each(SPRACHEN)(
  '%s: the sentence on the Silent Bushcraft set follows the data (operator, 1 January 2027)',
  (sprache) => {
    const soll = SEITE[sprache];

    it.each(['eingeschraenkt', 'nein', 'ungeprueft'] as const)(
      'the set rated "%s": not in the group of the sets rated "ja", no sentence and no link on it',
      async (wert) => {
        const liste = produkteAusDateien();
        Object.assign(liste.find((p) => p.id === SILENT)!.data, { kinderfreundlich: wert });
        stand.produkte = liste;
        const { erwartet, main } = await kinderPruefen(sprache, liste);
        expect(erwartet.silent).toBe(false);
        expect(text(main)).not.toContain(soll.silent);
        expect(links(main).map((l) => l.href)).not.toContain(url(soll.silentLink.pfad));
      },
    );

    it('the real data: the sentence directly after the restriction on the Ödland, once, „trotzdem“ / "still" its one link, to the section of the published striker article (control of the data)', async () => {
      const { erwartet, main } = await kinderPruefen(sprache, produkteAusDateien());
      expect([erwartet.oedland, erwartet.silent]).toEqual([true, true]);
      const absatz = kinderAbsatz(main, sprache);
      expect(absatz.text.split(soll.silent).length - 1, 'the sentence once').toBe(1);
      expect(absatz.text).toContain(`${soll.oedland} ${soll.silent}`);
      expect(absatz.links.filter((l) => l.text === soll.silentLink.text).map((l) => l.href)).toEqual([
        url(soll.silentLink.pfad),
      ]);
      const artikel = sammlungAusDateien(soll.silentLink.sammlung).find((a) => a.id === soll.silentLink.id);
      expect(artikel?.data.draft ?? true, `${soll.silentLink.id} published`).toBe(false);
      const titel = abschnitte(artikel!.body ?? '').map((a) => a.titel);
      expect(
        titel.map((t) => anker(t)),
        'the heading of the section in the striker article',
      ).toContain(soll.silentLink.pfad.split('#')[1]);
    });

    it('while the striker article is a draft, the sentence stands without the link', async () => {
      // a German draft has no published translation, so the English one goes too
      const entwurf = (name: 'blog' | 'blog-en', id: string) =>
        sammlungAusDateien(name).map((a) => (a.id === id ? { ...a, data: { ...a.data, draft: true } } : a));
      stand.ersetzt =
        sprache === 'de'
          ? { blog: entwurf('blog', 'striker-worauf-achten'), 'blog-en': entwurf('blog-en', 'buying-a-striker') }
          : { 'blog-en': entwurf('blog-en', 'buying-a-striker') };
      const main = hauptteil(await seite(sprache));
      const absatz = kinderAbsatz(main, sprache);
      expect(absatz.text).toContain(soll.silent);
      expect(absatz.links.map((l) => l.href)).not.toContain(url(soll.silentLink.pfad));
      expect(absatz.links.map((l) => l.text)).not.toContain(soll.silentLink.text);
    });
  },
);
