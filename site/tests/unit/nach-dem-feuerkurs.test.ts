// The page for parents after the fire-lighting course (src/pages/nach-dem-feuerkurs.astro, /nach-dem-feuerkurs/, and
// its translation src/pages/en/after-the-fire-lighting-course.astro, /en/after-the-fire-lighting-course/), rendered in
// the Astro container with the real articles (source files, sammlungen.ts) and with changed ones:
// - one H1; breadcrumbs (start page, the page) the same as the BreadcrumbList, and one WebPage in the JSON-LD; the
//   hreflang pair and the language switcher to the other page; not in the main navigation;
// - the age calculator exactly once (no lifetime calculator), every id of the page unique;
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
//   that page (sorted by the name shown); once a set is "ja" the operator's rule (rod at least 20 cm overall, children from age 5; decision of
//   13 December 2026) and that children strike sparks only under supervision; if some measured sets are still
//   "ungeprueft", that these are not checked. Checked as the whole paragraph for every combination of groups (one set
//   each with the rest unchecked, or every set rated), for one to three sets "ja", for a set "nein" or
//   "eingeschraenkt" beside a rod and striker rated "ja" (never named), and with the real data (expectations derived
//   from the files, so a new rating or import does not break it; the Beast 8 among the sets "ja"); it still recommends
//   nothing in the positive;
// - two sentences follow the data: the one on the calculator says the rod length follows the operator's rule where
//   src/data/rechner.json gives groups `laenge_status: "regel"`: with both lengths when every group has it (the real
//   data since 13 December 2026: from 5 years at least 20 cm, from 16 years at least 7,5 cm), up to the oldest of them
//   and an assumption from the next age on when only the groups up to 15 years have it, otherwise that it shows a range
//   for length and diameter; and that the ranges are assumptions for all, some or none of the age groups as the file marks them (and
//   as the note of the calculator says); and the paragraph on the sets adds the pointer to the column
//   "Kinderfreundlich" / "Child-friendly" of the product table once a product in that table that has measurements (a
//   measured product with a test of its own) has a value there other than "ungeprueft" (the product table of the
//   comparison then shows it); a product without measurements and one with a test of its own but without measurements
//   are never named and change nothing (kinderEignungGemessenerInTabelle(), produkttabelle.test.ts);
// - no fallback text of the checklist ("Die vollständige Checkliste …", "folgt", "The full checklist …"), in no state
//   of the articles, and no placeholder comment of the operator's text in the delivered HTML;
// - nothing about the course (its content, ages): "Kurs" / "course" only in the trail, the H1 and the neutral first
//   sentence, written out here; no age (in years, or "ab 8", "from 8", "from age 8") in the text outside the calculator
//   but the ages of the operator's rules in a sentence that names their rod length ("ab 5 Jahren" with "mindestens 20
//   cm", "ab 16 Jahren" with "mindestens 7,5 cm" / "from age 5", "from age 16"; the rules from src/data/rechner.json),
//   and, only while not every group has the rule, the ages up to which and from which the calculator gives the length
//   by the rule ("bis 15 Jahre", "ab 16 Jahren" / "up to age 15", "from age 16") in a sentence with the rule for
//   children; checked with synthetic sentences too (another age, a rule's age without its length, another bound). The operator's text
//   about the course is to come (marked spot in the source); when it does, this expectation changes;
// - every item of the safety points and of the checklist is a statement of the article on children, verbatim (a whole
//   list item or a whole sentence of its Markdown source), so that no new claim comes in; German against
//   feuerstahl-mit-kindern.md, English against ferro-rods-with-children.md; both languages have as many items;
// - linked from the target group page "Eltern und Kinder" / "Parents and children" (and from no other), from "Über
//   mich" / "About me", and listed in llms.txt.
// Hreflang targets, the switcher in the browser, the sitemap and "no horizontal scrolling at 360 px" are checked for
// every page pair and page in tests/e2e/sprachen.spec.ts and tests/e2e/seiten.spec.ts; the calculator working on the
// page in tests/e2e/nach-dem-feuerkurs.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import rechnerDaten from '../../src/data/rechner.json';
import { absoluteUrl, url } from '../../src/lib/url';
import ZielgruppeDe from '../../src/pages/blog/zielgruppe/[zielgruppe].astro';
import About from '../../src/pages/en/about.astro';
import AfterTheCourse from '../../src/pages/en/after-the-fire-lighting-course.astro';
import Comparison from '../../src/pages/en/comparison.astro';
import ZielgruppeEn from '../../src/pages/en/blog/audience/[audience].astro';
import { GET as llmsTxt } from '../../src/pages/llms.txt';
import NachDemFeuerkurs from '../../src/pages/nach-dem-feuerkurs.astro';
import UeberMich from '../../src/pages/ueber-mich.astro';
import Vergleichstest from '../../src/pages/vergleichstest.astro';
import { ZIELGRUPPE_EN, zielgruppenMitEnglischerSeite } from '../e2e/artikelquellen';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';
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

afterEach(() => {
  stand.ersetzt = {};
  stand.produkte = undefined;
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
    /** The operator's rule (decision of 13 December 2026), only when a set is rated "ja". */
    regel:
      'Meine Regel: Hat der Stab eine Gesamtlänge von mindestens 20 cm, ist das Set für Kinder ab 5 Jahren geeignet. Kinder schlagen Funken immer nur unter Aufsicht.',
    aufsicht: 'Kinder schlagen Funken immer nur unter Aufsicht.',
    uebrige: 'Bei den übrigen gemessenen Sets ist das noch nicht geprüft.',
    /** A sentence that names this rod length states the rule for children. */
    regelLaenge: /mindestens 20 cm/,
    /** A rule of src/data/rechner.json as a sentence names it: its rod length, and its age, which may stand only there. */
    regelAlter: (r: Regel) => ({
      laenge: new RegExp(`mindestens ${String(r.cm).replace('.', ',')} cm`),
      alter: new RegExp(`\\bab ${r.ab} Jahren\\b`, 'gi'),
    }),
    /**
     * The ages up to which and from which the calculator gives the length by the rule while not every group has it
     * (`bis`: the oldest age of a group with the rule), allowed in a sentence with the rule for children.
     */
    grenzen: (bis: number) => [
      new RegExp(`\\bbis ${bis} Jahre\\b`, 'gi'),
      new RegExp(`\\bab ${bis + 1} Jahren\\b`, 'gi'),
    ],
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
    regel:
      'My rule: if the rod is at least 20 cm long overall, the set is suitable for children from age 5. Children only ever strike sparks under supervision.',
    aufsicht: 'Children only ever strike sparks under supervision.',
    uebrige: 'For the other measured sets, this has not been checked yet.',
    regelLaenge: /at least 20 cm/,
    regelAlter: (r: Regel) => ({
      laenge: new RegExp(`at least ${String(r.cm).replace('.', '\\.')} cm`),
      alter: new RegExp(`\\bfrom age ${r.ab}\\b`, 'gi'),
    }),
    grenzen: (bis: number) => [
      new RegExp(`\\bup to age ${bis}\\b`, 'gi'),
      new RegExp(`\\bfrom age ${bis + 1}\\b`, 'gi'),
    ],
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
 * The ages a text names outside the sentences that may name them: in a sentence with the rod length of a rule the age of
 * that rule, and with `bis` (not every group has the rule) in a sentence with the rule for children the ages of the
 * calculator (`bis`, `bis + 1`) are taken out first. The matches of the age pattern of the page that are left (empty: no
 * other age).
 */
function alterAusserhalb(sprache: Sprache, inhalt: string, regeln: readonly Regel[], bis?: number): string[] {
  const soll = SEITE[sprache];
  const rest = inhalt
    .split(/(?<=[.!?])\s+/)
    .map((s) => {
      let rest = s;
      for (const r of regeln) {
        const { laenge, alter } = soll.regelAlter(r);
        if (laenge.test(s)) rest = rest.replace(alter, '');
      }
      if (bis !== undefined && soll.regelLaenge.test(s))
        rest = soll.grenzen(bis).reduce((x, re) => x.replace(re, ''), rest);
      return rest;
    })
    .join(' ');
  return [...rest.matchAll(new RegExp(soll.alter, 'gi'))].map((t) => t[0]);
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
 * youngest age of those groups (the real data: from 5 years at least 20 cm, from 16 years at least 7,5 cm).
 */
const REGELN: Regel[] = [...new Set(REGELGRUPPEN_ECHT.map((g) => g.laenge_mm.min))]
  .map((min) => ({
    ab: Math.min(...REGELGRUPPEN_ECHT.filter((g) => g.laenge_mm.min === min).map((g) => g.von)),
    cm: min / 10,
  }))
  .sort((a, b) => a.ab - b.ab);
/** The oldest age of a group with the rule while not every group has it (the real data: every group, so none). */
const REGEL_BIS =
  REGELGRUPPEN_ECHT.length === GRUPPEN_ECHT.length ? undefined : Math.max(...REGELGRUPPEN_ECHT.map((g) => g.bis));

const BEWERTET = ['ja', 'eingeschraenkt', 'nein'] as const;

/** Names joined as the page joins them: "A", "A und B", "A, B und C". */
const verbinden = (sprache: Sprache, namen: string[]) =>
  namen.length === 1 ? namen[0] : `${namen.slice(0, -1).join(', ')}${SEITE[sprache].und}${namen.at(-1)}`;

/**
 * What the paragraph on the measured sets says for a list of products, read from the products here (not through the
 * code under test): the measured sets of each rating group in the order of their names in the language, each under the
 * name of its product text where it has one (then linked to that page), else under its own name; a sentence per group
 * that is not empty (ja, eingeschraenkt, nein), the rule when a set is rated "ja", the remark on the others when some are
 * still unchecked; without any rated set that nothing is checked and nothing recommended. Without the pointer to the
 * column of the product table (no product in these lists has a test of its own).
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
  const saetze = [
    soll.einleitung,
    ...(gruppen.length === 0 ? [soll.ungeprueft, soll.bisDahin] : []),
    ...gruppen.map((g) =>
      soll.gruppen[g.wert](
        verbinden(
          sprache,
          g.sets.map((x) => x.anzeige),
        ),
        g.sets.length === 1,
      ),
    ),
    ...(gruppen.some((g) => g.wert === 'ja') ? [soll.regel] : []),
    ...(gruppen.length > 0 && offen > 0 ? [soll.uebrige] : []),
  ];
  return { absatz: saetze.join(' '), genannt: gruppen.flatMap((g) => g.sets), gruppen, offen };
}

/** The paragraph on the measured sets (the one that starts with its first sentence): its text and its links. */
function kinderAbsatz(main: string, sprache: Sprache) {
  const funde = [...main.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].filter(([, t]) =>
    text(t).startsWith(SEITE[sprache].einleitung),
  );
  expect(funde, 'the paragraph on the measured sets').toHaveLength(1);
  return { text: text(funde[0][1]), links: links(funde[0][1]) };
}

/** Checks the paragraph on the measured sets against kinderErwartet(): the whole text, and the links to product pages. */
async function kinderPruefen(sprache: Sprache, produkte: readonly Produkt[]) {
  const erwartet = kinderErwartet(sprache, produkte);
  const main = hauptteil(await seite(sprache));
  const absatz = kinderAbsatz(main, sprache);
  expect(absatz.text).toBe(erwartet.absatz);
  // each name with a product page is the link to it, in the language of the page; the others are plain text
  expect(
    absatz.links.filter((l) => l.href !== url(SEITE[sprache].vergleich)).map((l) => [l.text, l.href]),
    'links to product pages',
  ).toEqual(erwartet.genannt.filter((b) => b.pfad).map((b) => [b.anzeige, url(b.pfad!)]));
  return { erwartet, main };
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

  it('the age calculator once, no other calculator, every id unique', async () => {
    const html = await seite(sprache);
    expect([...html.matchAll(/\bdata-rechner="([^"]*)"/g)].map(([, r]) => r)).toEqual(['alter']);
    expect(html.match(/\bid="rechner-alter"/g)).toHaveLength(1);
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

  it('real data: names the measured sets of each rating group the files have (the Beast 8 among those rated "ja"), each with a product page under the name of its text and linked to it, and no other product; the rule and supervision once a set is "ja"; the other sets not checked; recommends nothing in the positive', async () => {
    const echt = produkteAusDateien();
    const { erwartet, main } = await kinderPruefen(sprache, echt);
    expect(erwartet.gruppen.find((g) => g.wert === 'ja')?.sets.map((b) => [b.id, b.anzeige, b.pfad])).toContainEqual([
      'set-forest-fundamentals-beast-8-zoll',
      soll.beast.name,
      soll.beast.pfad,
    ]);
    const inhalt = text(main);
    expect(inhalt).toContain(soll.regel);
    expect(inhalt).not.toContain(soll.ungeprueft);
    expect(inhalt).not.toContain(soll.bisDahin);
    expect(inhalt).not.toContain(soll.spalte);
    // no other product named (a set shares its name with its rod and striker, or names its striker: "… + Sharpal 129N")
    const erlaubt = new Set(erwartet.genannt.flatMap((b) => [b.eigenerName, b.anzeige]));
    expect(produktnamen().filter((n) => inhalt.includes(n) && ![...erlaubt].some((e) => e.includes(n)))).toEqual([]);
    // every sentence on recommending is still a negation
    const empfehlungen = inhalt.split(/(?<=[.!?])\s+/).filter((s) => soll.empfehlen.test(s));
    expect(empfehlungen.filter((s) => !soll.verneint.test(s))).toEqual([]);
  });

  it('says nothing about the course: the word only in the trail, the H1 and the neutral first sentence; no age outside the calculator', async () => {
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
    // the operator's rules name their ages (5 and 16 years) together with their rod lengths (20 cm, 7,5 cm): those ages
    // in such a sentence are the only ones allowed (every group has the rule, so no bound of the calculator)
    const prosa = text(ohneRechner);
    expect([REGELN, REGEL_BIS], 'the rules of the data file').toEqual([
      [
        { ab: 5, cm: 20 },
        { ab: 16, cm: 7.5 },
      ],
      undefined,
    ]);
    expect(alterAusserhalb(sprache, prosa, REGELN, REGEL_BIS), 'ages outside the calculator').toEqual([]);
    // control: with the real data both rules stand on the page, each with its age
    const saetze = prosa.split(/(?<=[.!?])\s+/);
    for (const r of REGELN) {
      const { laenge, alter } = soll.regelAlter(r);
      expect(
        saetze.filter((s) => laenge.test(s) && s.search(alter) >= 0).length,
        `sentences of the rule from ${r.ab}`,
      ).toBeGreaterThan(0);
    }
  });

  // [sentence, what is found, oldest age of the rule while not every group has it (15) or none (every group)]
  it.each(
    (sprache === 'de'
      ? [
          ['Meine Regel: Hat der Stab mindestens 20 cm, ist das Set für Kinder ab 5 Jahren geeignet.', [], undefined],
          ['Nach meiner Regel bis 15 Jahre (mindestens 20 cm, ab 5 Jahren; ab 16 Jahren eine Annahme).', [], 15],
          ['Kinder ab 8 Jahren dürfen allein Funken schlagen.', ['ab 8'], 15],
          ['Mit mindestens 20 cm geht es ab 8 Jahren.', ['ab 8'], 15],
          ['Mit mindestens 20 cm geht es bis 12 Jahre.', ['bis 1'], 15],
          ['Für Kinder ab 5 Jahren.', ['ab 5'], 15],
          ['Ein Stab mit mindestens 20 cm. Kinder ab 5 Jahren schaffen das.', ['ab 5'], 15],
          ['Mit mindestens 20 cm ab 5 Jahren, für Achtjährige allein.', ['jährig'], 15],
          // both rules (every group has the rule): each age only with its own length, no bound of the calculator
          ['Für Kinder ab 5 Jahren mindestens 20 cm, ab 16 Jahren mindestens 7,5 cm.', [], undefined],
          ['Ab 16 Jahren genügen mindestens 7,5 cm.', [], undefined],
          ['Mit mindestens 20 cm ab 5 Jahren; ab 16 Jahren eine Annahme.', ['ab 1'], undefined],
          ['Nach meiner Regel bis 15 Jahre (mindestens 20 cm, ab 5 Jahren).', ['bis 1'], undefined],
          ['Ab 14 Jahren genügen mindestens 7,5 cm.', ['ab 1'], undefined],
          ['Mit mindestens 7,5 cm ab 5 Jahren.', ['ab 5'], undefined],
        ]
      : [
          ['My rule: if the rod is at least 20 cm long overall, the set suits children from age 5.', [], undefined],
          ['By my rule up to age 15 (at least 20 cm, from age 5; from age 16 an assumption).', [], 15],
          ['Children from age 8 can strike sparks alone.', ['from age 8'], 15],
          ['With at least 20 cm it works from age 8.', ['from age 8'], 15],
          ['With at least 20 cm it works up to age 12.', ['up to age 1'], 15],
          ['For children from age 5.', ['from age 5'], 15],
          ['A rod at least 20 cm long. Children from age 5 manage it.', ['from age 5'], 15],
          ['With at least 20 cm from age 5, and alone at 8 years.', ['years'], 15],
          ['For children from age 5 at least 20 cm overall, from age 16 at least 7.5 cm.', [], undefined],
          ['From age 16 at least 7.5 cm is enough.', [], undefined],
          ['At least 20 cm from age 5; from age 16 an assumption.', ['from age 1'], undefined],
          ['By my rule up to age 15 (at least 20 cm, from age 5).', ['up to age 1'], undefined],
          ['From age 14 at least 7.5 cm is enough.', ['from age 1'], undefined],
          ['With at least 7.5 cm from age 5.', ['from age 5'], undefined],
        ]) as [string, string[], number | undefined][],
  )('the age guard outside the calculator: „%s“ → %j (bound %s)', (satz, gefunden, bis) => {
    const treffer = alterAusserhalb(sprache, satz, REGELN, bis).map((t) => t.toLowerCase());
    if (gefunden.length === 0) expect(treffer).toEqual([]);
    else expect(treffer.join(' | ')).toContain(gefunden[0]);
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

// --- sentences computed from the data -------------------------------------------------------------------------------

/**
 * The age groups of the calculator (src/data/rechner.json); a test sets their status and whether their rod length is the
 * operator's rule (`laenge_status`), the real ones are restored.
 */
const ALTERSGRUPPEN = (
  rechnerDaten as unknown as {
    stablaenge_nach_alter: { altersgruppen: { status?: string; laenge_status?: string; laenge_mm: { min: number } }[] };
  }
).stablaenge_nach_alter.altersgruppen;
const STATUS_ECHT = ALTERSGRUPPEN.map((g) => g.status);
const REGEL_ECHT = ALTERSGRUPPEN.map((g) => g.laenge_status);
afterEach(() => {
  ALTERSGRUPPEN.forEach((g, i) => {
    g.status = STATUS_ECHT[i];
    g.laenge_status = REGEL_ECHT[i];
  });
});

type Anteil = 'alle' | 'einige' | 'keine';
/**
 * The rod length by the rule as the data file gives it (every group, two lengths), only for the groups of the rule for
 * children (5 to 15 years, at least 20 cm; as the data was before 13 December 2026), or for none.
 */
type Laenge = 'regel' | 'regelTeil' | 'ohne';
/**
 * The sentence on the calculator by the share of assumptions and the rule for the rod length, written out: with the rule
 * for every group (the real data since 13 December 2026: from 5 years at least 20 cm, from 16 years at least 7,5 cm),
 * with the rule for the groups up to 15 years only (from 16 years the length is then an assumption), and without it.
 */
const RECHNER_TEILE: Record<
  Sprache,
  { anfang: Record<Laenge, string>; annahme: Record<'regel' | 'ohne', Record<'alle' | 'einige', string>>; ende: string }
> = {
  de: {
    anfang: {
      regel:
        'Der Rechner darunter zeigt für ein Alter die Stablänge nach meiner Regel (für Kinder ab 5 Jahren Gesamtlänge mindestens 20 cm, ab 16 Jahren mindestens 7,5 cm) und eine Spanne für den Durchmesser.',
      regelTeil:
        'Der Rechner darunter zeigt für ein Alter die Stablänge nach meiner Regel bis 15 Jahre (Gesamtlänge mindestens 20 cm, geeignet für Kinder ab 5 Jahren; ab 16 Jahren ist die Länge eine Annahme) und eine Spanne für den Durchmesser.',
      ohne: 'Der Rechner darunter zeigt für ein Alter eine Spanne für Stablänge und Durchmesser.',
    },
    annahme: {
      regel: {
        alle: 'Die Spannen für den Durchmesser sind Faustregeln und im Rechner als „Annahme“ gekennzeichnet.',
        einige: 'Einige dieser Durchmesser-Spannen sind Faustregeln und im Rechner als „Annahme“ gekennzeichnet.',
      },
      ohne: {
        alle: 'Diese Spannen sind Faustregeln und im Rechner als „Annahme“ gekennzeichnet.',
        einige: 'Einige dieser Spannen sind Faustregeln und im Rechner als „Annahme“ gekennzeichnet.',
      },
    },
    ende: 'Die Werte sagen nichts darüber aus, ob ein Kind schon Funken schlagen sollte. Das entscheidet die Aufsicht.',
  },
  en: {
    anfang: {
      regel:
        'The calculator below shows for an age the rod length according to my rule (for children from age 5 at least 20 cm overall, from age 16 at least 7.5 cm) and a range for the diameter.',
      regelTeil:
        'The calculator below shows for an age the rod length according to my rule up to age 15 (at least 20 cm overall, suitable for children from age 5; from age 16 the length is an assumption) and a range for the diameter.',
      ohne: 'The calculator below shows a range of rod length and diameter for an age.',
    },
    annahme: {
      regel: {
        alle: 'The ranges for the diameter are rules of thumb and are marked ‘Assumption’ in the calculator.',
        einige: 'Some of these diameter ranges are rules of thumb and are marked ‘Assumption’ in the calculator.',
      },
      ohne: {
        alle: 'These ranges are rules of thumb and are marked ‘Assumption’ in the calculator.',
        einige: 'Some of these ranges are rules of thumb and are marked ‘Assumption’ in the calculator.',
      },
    },
    ende: 'The values say nothing about whether a child should strike sparks yet. That is decided by supervision.',
  },
};
const rechnerSatzSoll = (sprache: Sprache, laenge: Laenge, anteil: Anteil) => {
  const t = RECHNER_TEILE[sprache];
  return [
    t.anfang[laenge],
    ...(anteil === 'keine' ? [] : [t.annahme[laenge === 'ohne' ? 'ohne' : 'regel'][anteil]]),
    t.ende,
  ].join(' ');
};
/** What the note of the calculator says on its assumptions (none without assumptions). */
const RECHNER_HINWEIS: Record<Sprache, Record<'regel' | 'ohne', Record<Exclude<Anteil, 'keine'>, string>>> = {
  de: {
    regel: {
      alle: 'Alle anderen Werte dieses Rechners sind derzeit meine Annahmen',
      einige: 'Einige Altersgruppen beruhen noch auf meinen Annahmen',
    },
    ohne: {
      alle: 'Alle Werte dieses Rechners sind derzeit meine Annahmen',
      einige: 'Einige Altersgruppen beruhen noch auf meinen Annahmen',
    },
  },
  en: {
    regel: {
      alle: 'All other values in this calculator are currently my assumptions',
      einige: 'Some age groups still rest on my assumptions',
    },
    ohne: {
      alle: 'All values in this calculator are currently my assumptions',
      einige: 'Some age groups still rest on my assumptions',
    },
  },
};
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
  /** The paragraph on the calculator (the one that starts like the variant). */
  const rechnerAbsatz = (main: string, laenge: Laenge) => {
    const anfang = RECHNER_TEILE[sprache].anfang[laenge];
    const absaetze = [...main.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(([, t]) => text(t));
    const funde = absaetze.filter((t) => t.startsWith(anfang));
    expect(funde, 'the paragraph on the calculator').toHaveLength(1);
    return funde[0];
  };

  it.each(
    (['regel', 'regelTeil', 'ohne'] as const).flatMap((laenge) =>
      (
        [
          ['alle', ['annahme', 'annahme', 'annahme', 'annahme']],
          ['einige', ['gemessen', 'annahme', 'annahme', 'annahme']],
          ['keine', ['gemessen', 'gemessen', 'gemessen', 'gemessen']],
        ] as const
      ).map(([anteil, status]) => [anteil, laenge, status] as const),
    ),
  )(
    'calculator, assumptions for %s age groups, rod length by rule: %s; the sentence says so, as the note of the calculator does',
    async (anteil, laenge, status) => {
      expect(ALTERSGRUPPEN.length, 'age groups of the calculator').toBe(status.length);
      // with the rule: the groups the data file gives it (every group) or only those of the rule for children (at least
      // 20 cm, 5 to 15 years); without: none
      if (laenge === 'regel') expect(REGEL_ECHT, 'the rule in the data file').toEqual(REGEL_ECHT.map(() => 'regel'));
      ALTERSGRUPPEN.forEach((g, i) => {
        g.status = status[i];
        g.laenge_status = {
          regel: REGEL_ECHT[i],
          regelTeil: g.laenge_mm.min === REGELN[0]!.cm * 10 ? 'regel' : undefined,
          ohne: undefined,
        }[laenge];
      });
      const main = hauptteil(await seite(sprache));
      expect(rechnerAbsatz(main, laenge)).toBe(rechnerSatzSoll(sprache, laenge, anteil));
      const rechner = element(main, /<section\b[^>]*\bdata-rechner="alter"[^>]*>/, 'section') ?? '';
      const hinweis = [...rechner.matchAll(/<p\b[^>]*role="note"[^>]*>([\s\S]*?)<\/p>/g)].map(([, t]) => text(t));
      if (anteil === 'keine') expect(hinweis, 'note of the calculator').toEqual([]);
      else
        expect(hinweis.join(' '), 'note of the calculator').toContain(
          RECHNER_HINWEIS[sprache][laenge === 'ohne' ? 'ohne' : 'regel'][anteil],
        );
    },
  );

  it('sets, every measured product unchecked for children: not checked, no product recommended until then', async () => {
    stand.produkte = ungeprueftAusDateien();
    const inhalt = text(hauptteil(await seite(sprache)));
    expect(inhalt).toContain(`${soll.ungeprueft} ${soll.bisDahin}`);
    expect(inhalt).not.toContain(soll.spalte);
    expect(inhalt).not.toContain(soll.aufsicht);
  });

  // Measured sets rated "ja" (measurements only, so not in the product table): named, sorted by name in the language,
  // joined with commas and "und" / "and"; the Beast 8 linked to its product page, the others (no product page) plain;
  // then the rule, and that the other measured sets are not checked.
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
      expect(kinderAbsatz(main, sprache).text).toBe(
        [
          soll.einleitung,
          soll.gruppen.ja(verbinden(sprache, namen), namen.length === 1),
          soll.regel,
          soll.uebrige,
        ].join(' '),
      );
      const verlinkt = links(main)
        .filter((l) => namen.includes(l.text))
        .map((l) => [l.text, l.href]);
      expect(verlinkt).toEqual(namen.includes(soll.beast.name) ? [[soll.beast.name, url(soll.beast.pfad)]] : []);
    },
  );

  it.each(['nein', 'eingeschraenkt'] as const)(
    'sets, a measured set rated "%s" and a measured rod and striker rated "ja": the set named in its group, the rod and striker not; no rule, no "child-friendly"',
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
        [soll.einleitung, soll.gruppen[wert]('Light My Fire Army', true), soll.uebrige].join(' '),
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
        genannt ? `${soll.gruppen.ja(name, true)} ${soll.regel}` : `${soll.ungeprueft} ${soll.bisDahin}`,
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
      const inhalt = text(hauptteil(await seite(sprache)));
      expect(inhalt).toContain(soll.spalte);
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

  it('llms.txt lists the German page under its name', async () => {
    const inhalt = await (await llmsTxt({} as Parameters<typeof llmsTxt>[0])).text();
    const zeilen = inhalt.split('\n').filter((z) => z.includes(`(${absoluteUrl(SEITE.de.pfad)})`));
    expect(zeilen).toHaveLength(1);
    expect(zeilen[0].startsWith(`- [Nach dem Feuerkurs](${absoluteUrl(SEITE.de.pfad)}): `), zeilen[0]).toBe(true);
  });
});
