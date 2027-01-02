// The test method on a page of its own and the pointer to it on the comparison page, rendered with the Astro container
// in German and English.
// - /testmethode/ and /en/test-method/ show the whole of src/texte/testmethodik.md and src/texte/en/testmethodik.md:
//   every heading of the Markdown in the same order (H2, the two of the suitability H3), the full running text, every
//   link of it still a link (on the English page links to pages not translated yet would turn into "(coming soon)"); the
//   table "Messgrößen auf einen Blick" / "Measurements at a glance" under its heading with every row of the Markdown;
//   one H1, a title and a description of their own, breadcrumbs Start / Home › comparison › test method with the
//   matching BreadcrumbList, a WebPage in JSON-LD, canonical, hreflang de, en and x-default and the language switcher.
//   The H1 (operator's approval of 1 January 2027, M28 28d) is the title without the site name, „So teste ich
//   Feuerstahl und Striker“ / "How I test ferro rods and strikers", written out; the breadcrumb and the name of the
//   WebPage keep the short name „So teste ich“ / "How I test", as do the menu and the footer (ui.ts,
//   kopf-fuss.test.ts) and the section on the comparison page (vergleichstest-sprung.test.ts).
//   The section "Messungen ohne Zündtest" / "Measurements without ignition tests" says the dimensions are my own
//   measurements without ignition tests, no test results, and nothing says that ignition tests are not published yet
//   (operator's decision of 17 December 2026).
// - Structure (operator's decisions of 22 December 2026, .claude/rules/vergleichstest.md, "So teste ich"): exactly the
//   six sections of the procedure (conditions, dimensions, material removed, strikes to ignition, tether, repetitions)
//   show their H2 and one paragraph, the core sentence, and put the rest into one closed details.aufklapp with a title
//   of its own (no heading of the page, no two alike), the Markdown in it rendered; every other section folds nothing,
//   so the two tables, the suitability (with its two H3), the origin, safety and limits stay visible. Origin: "Selbst
//   gekauft" / "Bought by me" instead of retailer, date of purchase and price; the rod of a set with the supplied and
//   with the reference striker, the values of the set with the first, those of the rod and of the calculator with the
//   second. That print shows the folded text and a click opens it: tests/e2e/quellen-klappe.spec.ts.
// - Measuring instruments: lengths with the folding rule of accuracy class II, diameters with the digital callipers,
//   written out, on the test method page (instruments, table, procedure). "Über mich" / "About me" lists them no
//   longer (operator's decision of 23 December 2026: the section "Womit ich messe" / "What I measure with" is gone) and
//   names no instrument, but says in its section "Was ich teste" / "What I test" that the page "So teste ich" / "How I
//   test" explains them, linked; no clause of either page pairs lengths with the callipers or diameters with the folding
//   rule. Rounding to 0.01 mm (diameters) and whole millimetres (lengths): the sentence of the method, and the product
//   files keep to it (at most two decimals in mm, one in cm).
// - The wrong sentence „Den Tester nenne ich bei jedem Ergebnis.“ / "I name the tester for every result." is gone
//   (operator's decision of 23 December 2026): the first item of "Grenzen des Verfahrens" / "Limits of the method" ends
//   before it, written out, and no source of a page has it (the tester stays in the data and the JSON-LD).
// - No source of a page calls the usable rod length "freie Länge" / "free length" (only the free cord length of a set
//   keeps "frei"). The name in the lifetime calculator: tests/unit/rechner-seite.test.ts; its explanation in "Begriffe
//   erklärt" of the comparison page, the same as in the method: tests/unit/messdaten.test.ts.
// - The comparison page keeps the section #so-testen-wir / #how-i-test (old links land there), since 17 December 2026
//   with its heading and one sentence that links the test method page, nothing else: no list, no table (the table of the
//   method is nowhere on the page, nor its title), none of the headings and no paragraph or list item of the method. The
//   box at the top links to the test method page where it has a link (without measurements, and with tested products),
//   no longer to the anchor of the section, and no link on the page leads to that anchor (operator's decision of
//   17 December 2026); without products it says only where the test method is, nothing of test results being prepared.
//   The meta description ends with the links to the test method and the calculators, no "Testmethode in Kürze" any more.
// - "Über mich" / "About me" link to the new page, not to the anchor; llms.txt names the new page.
// - The state of the method (operator's approval of 1 January 2027, M50, proposal 50a): the footer of both pages says
//   „Stand dieser Seite: 2. Januar 2027“ / "Page last checked: 2 January 2027" (written out; since the operator's
//   confirmation of 2 January 2027 that he measured the diameters and holes himself, before 31 December 2026), the
//   same day as a <time datetime="2027-01-02">, and that day is METHODE_STAND in src/lib/methode.ts, the one place of
//   it: both pages pass that constant to Base.astro (`stand`) and write no date of their own. The main content names no such date (no
//   sentence that promises changes with a date, struck by the operator on 31 December 2026). The comparison page keeps
//   its footer without a date.
// - tabelleNachUeberschrift (src/lib/methode.ts) stops the build when the heading or its table is missing. No page uses
//   it since 17 December 2026 (src/lib/methode.ts and site/CLAUDE.md: it goes together with its tests below); while it
//   exists it stays tested, and the test of the real Markdown also checks the table the test method page shows.
// Expectations come from the Markdown files; the addresses are those of docs/spec-englisch.md, item 2. The delivered
// pages (layout, axe, sitemap, hreflang of every pair) are checked by tests/e2e/seiten.spec.ts and sprachen.spec.ts.
import { readdirSync, readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { METHODE_STAND, tabelleNachUeberschrift } from '../../src/lib/methode';
import { absoluteUrl, url } from '../../src/lib/url';
import type { Sprache } from '../../src/lib/sprache';
import Testmethode from '../../src/pages/testmethode.astro';
import TestMethod from '../../src/pages/en/test-method.astro';
import Vergleichstest from '../../src/pages/vergleichstest.astro';
import Comparison from '../../src/pages/en/comparison.astro';
import UeberMich from '../../src/pages/ueber-mich.astro';
import About from '../../src/pages/en/about.astro';
import { GET as llmsTxt } from '../../src/pages/llms.txt';
import { compiledContent as methodeDe } from '../../src/texte/testmethodik.md';
import { compiledContent as methodeEn } from '../../src/texte/en/testmethodik.md';
import { SEITENNAMEN } from '../e2e/hilfen';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';

/**
 * getCollection() in vitest reads a stale or missing data store (tests/unit/sammlungen.ts): the articles come from their
 * source files (the English method links to an English article), the products from `stand.produkte` (none by default,
 * like src/content/produkte today).
 */
const stand = vi.hoisted(() => ({ produkte: [] as unknown[] }));
vi.mock('astro:content', async (original) => {
  const { sammlungAusDateien } = await import('./sammlungen');
  return {
    ...(await original<typeof import('astro:content')>()),
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: unknown[] =
        name === 'blog' || name === 'blog-en' ? sammlungAusDateien(name) : name === 'produkte' ? stand.produkte : [];
      return eintraege.filter((e) => !filter || filter(e));
    },
  };
});
afterEach(() => {
  stand.produkte = [];
});

type Komponente = typeof Testmethode;

/**
 * What each language has: pages, Markdown, the table of the method (shown on its page only since 17 December 2026), the
 * anchor of the section on the comparison page (spec item 2), the sentence of that section (German written out; the
 * English wording may still change in the review of the translation: one sentence), the sentence of the method that
 * says the measurements are no test results (one sentence since 22 December 2026, before "Es sind keine
 * Testergebnisse." / "They are not test results."), and the one on unpublished ignition tests that left it.
 */
const FALL: Record<
  Sprache,
  {
    methode: { seite: Komponente; pfad: string };
    vergleich: { seite: Komponente; pfad: string; anker: string };
    ueber: { seite: Komponente; pfad: string };
    markdown: () => Promise<string>;
    tabelle: string;
    /** The H1 since 1 January 2027 (M28 28d), written out; the breadcrumb keeps the short name. */
    h1: string;
    krumen: [string, string][];
    lang: string;
    folgt: string;
    verweis: string | RegExp;
    /** The text of the status box: without products, and with one product, tested (17 December 2026). */
    kasten: { leer: string; getestet: string };
    keineErgebnisse: string;
    unveroeffentlicht: RegExp;
  }
> = {
  de: {
    methode: { seite: Testmethode, pfad: 'testmethode/' },
    vergleich: { seite: Vergleichstest, pfad: 'vergleichstest/', anker: 'so-testen-wir' },
    ueber: { seite: UeberMich, pfad: 'ueber-mich/' },
    markdown: methodeDe,
    tabelle: 'Messgrößen auf einen Blick',
    h1: 'So teste ich Feuerstahl und Striker',
    krumen: [
      ['Start', ''],
      ['Vergleichstest', 'vergleichstest/'],
      ['So teste ich', 'testmethode/'],
    ],
    lang: 'de-DE',
    folgt: '(Artikel folgt)',
    verweis: 'Wie ich messe und teste, steht in der Testmethode.',
    kasten: {
      leer: 'Wie ich messe und teste, steht in der Testmethode.',
      getestet: 'Stand der Tests: 1 von 1 Produkt habe ich selbst getestet. Wie, steht in der Testmethode.',
    },
    keineErgebnisse:
      'Die Maße der Stäbe, Striker und Sets im Vergleichstest sind eigene Messungen ohne Zündtest, keine Testergebnisse.',
    unveroeffentlicht: /Zündtests[^.]*nicht veröffentlicht/,
  },
  en: {
    methode: { seite: TestMethod, pfad: 'en/test-method/' },
    vergleich: { seite: Comparison, pfad: 'en/comparison/', anker: 'how-i-test' },
    ueber: { seite: About, pfad: 'en/about/' },
    markdown: methodeEn,
    tabelle: 'Measurements at a glance',
    h1: 'How I test ferro rods and strikers',
    krumen: [
      ['Home', 'en/'],
      ['Comparison', 'en/comparison/'],
      ['How I test', 'en/test-method/'],
    ],
    lang: 'en-GB',
    folgt: '(coming soon)',
    verweis: /^[^.]+\.$/,
    kasten: {
      leer: 'How I measure and test is described in the test method.',
      getestet: 'Test status: I have tested 1 of 1 product myself. The test method explains how.',
    },
    keineErgebnisse:
      'The dimensions of the rods, strikers and sets in the comparison are my own measurements without ignition tests, not test results.',
    unveroeffentlicht: /not (?:yet )?published[^.]*ignition|ignition[^.]*not (?:yet )?published/,
  },
};
const SPRACHEN: Sprache[] = ['de', 'en'];
/** Pair of the new page, from the address table of the specification. */
const PAAR: Record<Sprache, string> = { de: FALL.de.methode.pfad, en: FALL.en.methode.pfad };

/**
 * The structure of the page (operator's decisions of 22 December 2026), written out: the six sections that fold the
 * details of the procedure, the sections that stay visible (the second is "Messungen ohne Zündtest"), the H3 of the
 * suitability, the sentence on the value of material removed that stays visible, the origin of a bought product and
 * the words of the former origin, the rule for the rod of a set (supplied and reference striker).
 */
const AUFBAU: Record<
  Sprache,
  {
    eingeklappt: string[];
    sichtbar: string[];
    eignung: { h2: string; h3: string[] };
    kernsatz: { abschnitt: string; satz: string };
    gekauft: { abschnitt: string; eintrag: string; alt: RegExp };
    /** The item "Set": tested with both strikers, and which values count for set, rod and calculator. */
    set: { eintrag: RegExp; zaehlt: string; rechner: string };
  }
> = {
  de: {
    eingeklappt: [
      'Bedingungen und Ablauf',
      'Maße und Gewicht',
      'Abtrag pro Zug',
      'Züge bis zur Zündung',
      'Haltbarkeit der Verbindung',
      'Wiederholungen und Ausreißer',
    ],
    sichtbar: [
      'Was ich teste',
      'Messungen ohne Zündtest',
      'Messgrößen auf einen Blick',
      'Bewertungen von 1 bis 5',
      'Eignung für Linkshänder und für Kinder',
      'Unabhängigkeit: Herkunft der Testprodukte',
      'Sicherheit beim Testen',
      'Grenzen des Verfahrens',
    ],
    eignung: {
      h2: 'Eignung für Linkshänder und für Kinder',
      h3: ['Eignung für Linkshänder', 'Eignung für Kinder'],
    },
    kernsatz: {
      abschnitt: 'Abtrag pro Zug',
      satz: 'Der Wert gilt für meine Technik und den Striker, den ich beim Ergebnis nenne.',
    },
    gekauft: {
      abschnitt: 'Unabhängigkeit: Herkunft der Testprodukte',
      eintrag: 'Selbst gekauft: von mir bezahlt, nicht vom Hersteller gestellt.',
      alt: /Händler|Kaufdatum|Preis/,
    },
    set: {
      eintrag: /^Set: .*\bmit dem mitgelieferten Striker\b.*\bzusätzlich mit dem Referenz-Striker\b/,
      zaehlt: 'Beim Set zählen die Werte mit dem mitgelieferten Striker, beim Stab die Werte mit dem Referenz-Striker.',
      rechner:
        'In den Rechner fließt nur der Abtrag mit dem Referenz-Striker ein, nicht der Abtrag von Strikern am Referenz-Stab.',
    },
  },
  en: {
    eingeklappt: [
      'Conditions and procedure',
      'Dimensions and weight',
      'Material removed per strike',
      'Strikes to ignition',
      'Tether durability',
      'Repetitions and outliers',
    ],
    sichtbar: [
      'What I test',
      'Measurements without ignition tests',
      'Measurements at a glance',
      'Ratings from 1 to 5',
      'Suitability for left-handed use and for children',
      'Independence: origin of test products',
      'Safety during testing',
      'Limits of the method',
    ],
    eignung: {
      h2: 'Suitability for left-handed use and for children',
      h3: ['Suitability for left-handed use', 'Suitability for children'],
    },
    kernsatz: {
      abschnitt: 'Material removed per strike',
      satz: 'The value applies to my technique and the striker I name with the result.',
    },
    gekauft: {
      abschnitt: 'Independence: origin of test products',
      eintrag: 'Bought by me: paid for myself, not supplied by the manufacturer.',
      alt: /retailer|purchase date|date of purchase|\bprice\b/i,
    },
    set: {
      eintrag: /^Set: .*\bwith the supplied striker\b.*\balso with the reference striker\b/,
      zaehlt: 'For the set, I use the values with the supplied striker; for the rod, those with the reference striker.',
      rechner:
        'Only the material removed with the reference striker enters the calculator, not the material that strikers remove from the reference rod.',
    },
  },
};

/**
 * The measuring instruments (operator's decision 2 of 22 December 2026), written out: the items of the instruments on
 * the test method page, the instrument at the start of the rows "Länge" and "Durchmesser" of the table, and per page the
 * pairs that would contradict them (a clause naming the instrument and the other quantity; the word "Länge" alone, not
 * "Stablänge" or "Gesamtlänge"). On the about page since 23 December 2026: no heading of the instruments, no instrument
 * (also not the precision scale it named before), and in "Was ich teste" the sentence that points to the test method
 * page, its link text and target.
 */
const MESSMITTEL: Record<
  Sprache,
  {
    methode: string[];
    ueber: { abschnitt: string; satz: string; link: string; alteUeberschrift: string; geraete: RegExp };
    tabelle: [string, RegExp][];
    /** The rounding in "Maße und Gewicht" / "Dimensions and weight": 0.01 mm for diameters, whole millimetres for lengths. */
    rundung: string;
    widerspruch: [RegExp, RegExp][];
  }
> = {
  de: {
    methode: [
      'Längen messe ich mit einem Gliedermaßstab der Genauigkeitsklasse II.',
      'Durchmesser messe ich mit einem digitalen Messschieber.',
    ],
    ueber: {
      abschnitt: 'Was ich teste',
      satz: 'Womit ich messe und wie ich teste, steht auf der Seite So teste ich.',
      link: 'So teste ich',
      alteUeberschrift: 'Womit ich messe',
      geraete: /Messschieber|Gliedermaßstab|Feinwaage|Waage/,
    },
    tabelle: [
      ['Länge', /^Gliedermaßstab der Genauigkeitsklasse II,/],
      ['Durchmesser', /^Digitaler Messschieber,/],
    ],
    rundung: 'Festlegung: Durchmesser runde ich auf 0,01 mm, Längen mit dem Gliedermaßstab auf ganze Millimeter.',
    widerspruch: [
      [/Messschieber/, /(?<!\p{L})Längen?(?!\p{L})/u],
      [/Gliedermaßstab/, /Durchmesser/],
    ],
  },
  en: {
    methode: [
      'I measure lengths with a folding rule of accuracy class II.',
      'I measure diameters with digital callipers.',
    ],
    ueber: {
      abschnitt: 'What I test',
      satz: 'What I measure with and how I test is explained on the page How I test.',
      link: 'How I test',
      alteUeberschrift: 'What I measure with',
      geraete: /callipers|folding rule|scale/i,
    },
    tabelle: [
      ['Length', /^Folding rule of accuracy class II,/],
      ['Diameter', /^Digital callipers,/],
    ],
    rundung:
      'Specification: I round diameters to 0.01 mm, and lengths measured with the folding rule to whole millimetres.',
    widerspruch: [
      [/callipers/i, /(?<!\p{L})lengths?(?!\p{L})/iu],
      [/folding rule/i, /diameters?/i],
    ],
  },
};

/** A product with a test of its own, so that the box at the top of the comparison page shows the state of the tests. */
const GETESTET = {
  id: 'synthetischer-stab',
  data: {
    name: 'Synthetischer Stab',
    hersteller: 'Beispiel',
    kategorie: 'feuerstahl',
    herstellerangaben: {},
    linkshaender: 'ungeprueft',
    kinderfreundlich: 'ungeprueft',
    eigenerTest: {
      getestet_am: new Date('2026-11-30T00:00:00Z'),
      tester: 'Test Person',
      gemessen: {},
      bewertung: {},
    },
  },
};

const ORIGIN = new URL(absoluteUrl('')).origin;
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: ORIGIN } });
});

const seitenUrl = (pfad: string) => new URL(url(pfad), ORIGIN).href;
const rendern = (seite: Komponente, pfad: string) =>
  container.renderToString(seite, { request: new Request(seitenUrl(pfad)) });

// --- Reading HTML ----------------------------------------------------------------------------------------------------

/** Text of a piece of HTML: every tag a space, entities decoded, white space collapsed. */
const text = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();

/** The part of the page from the opening tag matched by `start` to its closing tag `</name>` (not nested). */
function teil(html: string, start: RegExp, name: string): string {
  const m = start.exec(html);
  expect(m, `${start}`).not.toBeNull();
  const ende = html.indexOf(`</${name}>`, m!.index);
  expect(ende, `</${name}>`).toBeGreaterThan(m!.index);
  return html.slice(m!.index, ende + name.length + 3);
}

const main = (html: string) => teil(html, /<main\b[^>]*>/, 'main');

type Ueberschrift = { ebene: number; text: string };
const ueberschriften = (html: string): Ueberschrift[] =>
  [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({ ebene: Number(m[1]), text: text(m[2]) }));

/** The rendered Markdown cut at its headings: each heading with the HTML up to the next heading. */
function abschnitte(html: string): (Ueberschrift & { html: string })[] {
  const treffer = [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)];
  return treffer.map((m, i) => ({
    ebene: Number(m[1]),
    text: text(m[2]),
    html: html.slice(m.index + m[0].length, treffer[i + 1]?.index ?? html.length),
  }));
}

/** The same cut at the H2 only: each H2 with the HTML up to the next H2 (its H3 and their text included). */
function h2Abschnitte(html: string): { text: string; html: string }[] {
  const treffer = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)];
  return treffer.map((m, i) => ({
    text: text(m[1]),
    html: html.slice(m.index + m[0].length, treffer[i + 1]?.index ?? html.length),
  }));
}

const tabellen = (html: string) => [...html.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/g)].map((m) => m[0]);
/** Cell texts row by row (header row included), without the caption. */
const zeilen = (tabelle: string) =>
  [...tabelle.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map((r) =>
    [...r[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/g)].map((z) => text(z[1])),
  );

/** href of every link in a piece of HTML, resolved against the address of the page. */
const links = (html: string, pfad: string) =>
  tags(html, 'a')
    .filter((a) => a.href !== undefined)
    .map((a) => new URL(a.href, seitenUrl(pfad)).href);

/** Paragraphs and list items of the rendered Markdown outside tables, as text. */
const absaetze = (html: string) =>
  [...html.replace(/<table\b[\s\S]*?<\/table>/g, '').matchAll(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/g)].map((m) =>
    text(m[2]),
  );

/** Text of every paragraph, list item, table cell and summary, tables included. */
const bloecke = (html: string) =>
  [...html.matchAll(/<(p|li|td|th|summary)\b[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => text(m[2]));

function jsonLd(html: string): Record<string, unknown>[] {
  return [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => {
    const x = JSON.parse(m[1]);
    return Array.isArray(x) ? x : [x];
  });
}

/** The table of the Markdown that the comparison page shows: the first table in the section of its heading. */
async function markdownTabelle(sprache: Sprache): Promise<string[][]> {
  const abschnitt = abschnitte(await FALL[sprache].markdown()).find((a) => a.text === FALL[sprache].tabelle);
  expect(abschnitt, `heading „${FALL[sprache].tabelle}“ in the Markdown`).toBeDefined();
  const [tabelle] = tabellen(abschnitt!.html);
  expect(tabelle, `table below „${FALL[sprache].tabelle}“ in the Markdown`).toBeDefined();
  return zeilen(tabelle);
}

// --- The page of its own ---------------------------------------------------------------------------------------------

describe.each(SPRACHEN)('test method page (%s)', (sprache) => {
  const fall = FALL[sprache];
  const { pfad } = fall.methode;

  it('shows every heading of the Markdown as an H2, in its order, below the only H1', async () => {
    const md = ueberschriften(await fall.markdown());
    expect(md.length, 'headings in the Markdown').toBeGreaterThan(5);
    const hoechste = Math.min(...md.map((u) => u.ebene));
    const html = await rendern(fall.methode.seite, pfad);
    const seite = ueberschriften(main(html));
    expect(ueberschriften(html).filter((u) => u.ebene === 1)).toHaveLength(1);
    expect(seite[0]?.ebene, 'first heading of <main>').toBe(1);
    expect(seite.slice(1)).toEqual(md.map((u) => ({ ebene: u.ebene - hoechste + 2, text: u.text })));
  });

  it('shows the whole text of the Markdown and keeps every link of it a link', async () => {
    const md = await fall.markdown();
    const inhalt = main(await rendern(fall.methode.seite, pfad));
    expect(text(inhalt)).toContain(text(md));
    expect(text(inhalt)).not.toContain(fall.folgt);

    const soll = links(md, pfad);
    expect(soll.length, 'links in the Markdown').toBeGreaterThan(0);
    const ist = links(inhalt, pfad);
    const fehlend = [...new Set(soll)].filter(
      (z) => ist.filter((h) => h === z).length < soll.filter((h) => h === z).length,
    );
    expect(fehlend, 'link targets of the Markdown without as many links on the page').toEqual([]);
  });

  it('shows the table of the measurements under its heading with every row of the Markdown; the measurements without ignition tests are no test results; no word of unpublished ignition tests', async () => {
    const inhalt = main(await rendern(fall.methode.seite, pfad));
    const teile = abschnitte(inhalt);
    const abschnitt = teile.find((a) => a.text === fall.tabelle);
    expect(abschnitt, `heading „${fall.tabelle}“ on the page`).toBeDefined();
    expect(abschnitt!.ebene).toBe(2);
    const [tabelle] = tabellen(abschnitt!.html);
    expect(tabelle, `table below „${fall.tabelle}“`).toBeDefined();
    expect(zeilen(tabelle)).toEqual(await markdownTabelle(sprache));
    // "Messungen ohne Zündtest" (visible, see the structure below): no test results, in its first paragraph.
    const ohneZuendtest = teile.find((a) => a.text === AUFBAU[sprache].sichtbar[1]);
    expect(ohneZuendtest, `section „${AUFBAU[sprache].sichtbar[1]}“`).toBeDefined();
    expect(absaetze(ohneZuendtest!.html)[0]).toContain(fall.keineErgebnisse);
    // No sentence on unpublished ignition tests.
    const md = text(await fall.markdown());
    expect(md.match(fall.unveroeffentlicht), 'Markdown').toBeNull();
    expect(text(inhalt).match(fall.unveroeffentlicht), 'page').toBeNull();
  });

  it('has its own title and description, canonical, breadcrumbs and JSON-LD WebPage with BreadcrumbList', async () => {
    const html = await rendern(fall.methode.seite, pfad);
    const vergleich = await rendern(fall.vergleich.seite, fall.vergleich.pfad);
    const titel = (h: string) => text(teil(h, /<title>/, 'title'));
    const beschreibung = (h: string) => tags(h, 'meta').find((m) => m.name === 'description')?.content ?? '';

    expect(tags(html, 'html')[0].lang).toBe(fall.lang);
    expect(titel(html)).toMatch(
      new RegExp(`^\\S.* \\| ${SEITENNAMEN[sprache].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`),
    );
    expect([...titel(html)].length, 'title').toBeLessThanOrEqual(60);
    expect(titel(html)).not.toBe(titel(vergleich));
    const description = beschreibung(html);
    expect([...description].length, 'description').toBeGreaterThanOrEqual(50);
    expect([...description].length, 'description').toBeLessThanOrEqual(155);
    expect(description).not.toBe(beschreibung(vergleich));
    expect(tags(html, 'link').filter((l) => l.rel === 'canonical')).toEqual([
      expect.objectContaining({ href: absoluteUrl(pfad) }),
    ]);

    const krumen = teil(html, /<nav\b[^>]*class="krumen"[^>]*>/, 'nav');
    const eintraege = [...krumen.matchAll(/<li\b([^>]*)>([\s\S]*?)<\/li>/g)].map(([, attrs, inhalt]) => [
      text(inhalt),
      tags(inhalt, 'a')[0]?.href ?? null,
      /aria-current="page"/.test(attrs),
    ]);
    expect(eintraege).toEqual(
      fall.krumen.map(([name, p], i) => (i < fall.krumen.length - 1 ? [name, url(p), false] : [name, null, true])),
    );

    // one H1, the title of the page without the site name (also og:title); the breadcrumb and the WebPage keep the
    // short name (M28 28d: only the H1 changed)
    expect(html.match(/<h1\b/g), 'H1').toHaveLength(1);
    const h1 = text(teil(html, /<h1\b[^>]*>/, 'h1'));
    expect(h1).toBe(fall.h1);
    expect(titel(html)).toBe(`${fall.h1} | ${SEITENNAMEN[sprache]}`);
    expect(tags(html, 'meta').find((m) => m.property === 'og:title')?.content, 'og:title').toBe(fall.h1);
    const kurz = fall.krumen.at(-1)![0];
    expect(kurz).toBe(sprache === 'de' ? 'So teste ich' : 'How I test');
    const ld = jsonLd(html);
    expect(ld.filter((x) => x['@type'] === 'WebPage')).toEqual([
      expect.objectContaining({ name: kurz, url: absoluteUrl(pfad), inLanguage: fall.lang, description }),
    ]);
    const liste = ld.filter((x) => x['@type'] === 'BreadcrumbList');
    expect(liste).toHaveLength(1);
    expect(liste[0].itemListElement).toEqual(
      fall.krumen.map(([name, p], i) => expect.objectContaining({ position: i + 1, name, item: absoluteUrl(p) })),
    );
  });

  it('names both versions per hreflang (x-default German) and links them in the language switcher', async () => {
    const html = await rendern(fall.methode.seite, pfad);
    const alternates = tags(html, 'link')
      .filter((l) => l.rel === 'alternate' && 'hreflang' in l)
      .map((l) => [l.hreflang, l.href]);
    expect(alternates.sort()).toEqual(
      [
        ['de', absoluteUrl(PAAR.de)],
        ['en', absoluteUrl(PAAR.en)],
        ['x-default', absoluteUrl(PAAR.de)],
      ].sort(),
    );
    const wahl = tags(teil(html, /<nav\b[^>]*class="sprachwahl"[^>]*>/, 'nav'), 'a').map((a) => [
      a.hreflang,
      a.href,
      a['aria-current'] ?? null,
    ]);
    expect(wahl).toEqual(SPRACHEN.map((s) => [s, url(PAAR[s]), s === sprache ? 'page' : null]));
  });
});

// --- Structure, origin, sets and instruments (operator's decisions of 22 December 2026) -----------------------------

describe.each(SPRACHEN)('test method page, structure of 22 December 2026 (%s)', (sprache) => {
  const fall = FALL[sprache];
  const aufbau = AUFBAU[sprache];
  const seite = async () => main(await rendern(fall.methode.seite, fall.methode.pfad));
  const finde = (teile: { text: string; html: string }[], name: string) => {
    const a = teile.find((t) => t.text === name);
    expect(a, `section „${name}“`).toBeDefined();
    return a!.html;
  };

  it('folds exactly the six sections of the procedure: H2, one visible paragraph, then one closed details.aufklapp with a title of its own and the Markdown rendered; the other sections fold nothing', async () => {
    const inhalt = await seite();
    const teile = h2Abschnitte(inhalt);
    expect(teile.map((t) => t.text).sort(), 'H2 of the page').toEqual(
      [...aufbau.eingeklappt, ...aufbau.sichtbar].sort(),
    );

    const titel: string[] = [];
    for (const name of aufbau.eingeklappt) {
      const html = finde(teile, name);
      const start = html.indexOf('<details');
      expect(start, `block in „${name}“`).toBeGreaterThan(-1);
      const ende = html.lastIndexOf('</details>') + '</details>'.length;
      // Before the block one paragraph, the core sentence (links and emphasis in it allowed); after it nothing.
      const vor = html.slice(0, start);
      const elementeVor = [...vor.matchAll(/<([a-z][a-z0-9]*)\b/g)]
        .map((m) => m[1])
        .filter((t) => !['a', 'strong', 'em'].includes(t));
      expect(elementeVor, `elements before the block in „${name}“`).toEqual(['p']);
      expect(text(vor).length, `core sentence of „${name}“`).toBeGreaterThan(20);
      expect(html.slice(ende).trim(), `after the block in „${name}“`).toBe('');
      const block = html.slice(start, ende);
      expect(block.match(/<details\b/g), `blocks in „${name}“`).toHaveLength(1);
      const [attribute] = tags(block, 'details');
      expect({ klasse: attribute.class, offen: 'open' in attribute }, `block in „${name}“`).toEqual({
        klasse: 'aufklapp',
        offen: false,
      });
      // The summary first (the button that opens it), then the content in div.aufklapp-inhalt.
      const aufbauBlock =
        /^<details\b[^>]*>\s*<summary>([\s\S]*?)<\/summary>\s*<div class="aufklapp-inhalt">([\s\S]*)<\/div>\s*<\/details>$/.exec(
          block,
        );
      expect(aufbauBlock, `summary, then div.aufklapp-inhalt in „${name}“`).not.toBeNull();
      const [, summary, rumpf] = aufbauBlock!;
      titel.push(text(summary));
      // The Markdown in the block is rendered (blank lines around it), not left as text.
      expect(rumpf, `Markdown in the block of „${name}“`).toMatch(/<(?:p|ul|ol)\b/);
      expect(entitaeten(rumpf.replace(/<[^>]*>/g, '')), `Markdown left as text in „${name}“`).not.toMatch(
        /\*\*|\]\(|^\s*(?:[-*+]|\d+\.)\s/m,
      );
    }
    // A title of its own: not empty, no heading of the page, no two alike.
    const koepfe = ueberschriften(inhalt).map((u) => u.text);
    expect(
      titel.filter((t) => t === '' || koepfe.includes(t)),
      'titles empty or a heading',
    ).toEqual([]);
    expect(new Set(titel).size, `titles: ${titel.join(' | ')}`).toBe(aufbau.eingeklappt.length);
    expect(inhalt.match(/<details\b/g), 'blocks on the page').toHaveLength(aufbau.eingeklappt.length);

    // Everything else visible: no block in the other sections, the two tables, the suitability with its two H3.
    for (const name of aufbau.sichtbar) expect(finde(teile, name), `„${name}“`).not.toMatch(/<details\b/);
    expect(tabellen(finde(teile, fall.tabelle)), fall.tabelle).toHaveLength(1);
    expect(tabellen(finde(teile, aufbau.sichtbar[3])), aufbau.sichtbar[3]).toHaveLength(1);
    expect(ueberschriften(finde(teile, aufbau.eignung.h2))).toEqual(
      aufbau.eignung.h3.map((t) => ({ ebene: 3, text: t })),
    );
    // What the value of material removed applies to stays in the visible core sentence.
    const abtrag = finde(teile, aufbau.kernsatz.abschnitt);
    expect(text(abtrag.slice(0, abtrag.indexOf('<details')))).toContain(aufbau.kernsatz.satz);
  });

  it('gives the origin of a bought product as "bought by me" (no retailer, date of purchase or price); tests the rod of a set with the supplied and the reference striker, the set counting with the first, rod and calculator with the second', async () => {
    const inhalt = await seite();
    const teile = h2Abschnitte(inhalt);
    expect(absaetze(finde(teile, aufbau.gekauft.abschnitt))).toContain(aufbau.gekauft.eintrag);
    expect(text(inhalt).match(aufbau.gekauft.alt), 'the former origin').toBeNull();
    const set = absaetze(finde(teile, aufbau.sichtbar[0])).filter((a) => aufbau.set.eintrag.test(a));
    expect(set, `item „Set“ of „${aufbau.sichtbar[0]}“`).toHaveLength(1);
    expect(set[0]).toContain(aufbau.set.zaehlt);
    expect(absaetze(finde(teile, aufbau.kernsatz.abschnitt)).join(' ')).toContain(aufbau.set.rechner);
  });
});

describe.each(SPRACHEN)('measuring instruments on the test method and the about page (%s)', (sprache) => {
  const fall = FALL[sprache];
  const mm = MESSMITTEL[sprache];

  it('measures lengths with the folding rule of accuracy class II and diameters with the digital callipers, rounded to whole millimetres and 0.01 mm; the about page points there for them and names none; no clause of either says otherwise', async () => {
    const methode = main(await rendern(fall.methode.seite, fall.methode.pfad));
    const ueber = main(await rendern(fall.ueber.seite, fall.ueber.pfad));
    const teile = h2Abschnitte(methode);
    // The instruments of "Messungen ohne Zündtest", the rows of the table, the list on the about page.
    const ohneZuendtest = teile.find((a) => a.text === AUFBAU[sprache].sichtbar[1]);
    expect(absaetze(ohneZuendtest?.html ?? ''), 'instruments on the test method page').toEqual(
      expect.arrayContaining(mm.methode),
    );
    const reihen = zeilen(tabellen(teile.find((a) => a.text === fall.tabelle)?.html ?? '')[0] ?? '');
    for (const [groesse, verfahren] of mm.tabelle) {
      expect(reihen.find((r) => r[0] === groesse)?.[1], `row „${groesse}“ of the table`).toMatch(verfahren);
    }
    // The rounding, in the block of "Maße und Gewicht" / "Dimensions and weight".
    expect(absaetze(teile.find((a) => a.text === AUFBAU[sprache].eingeklappt[1])?.html ?? '')).toContain(mm.rundung);
    // The about page: no section of the instruments any more, no instrument named; its section "Was ich teste" says
    // where they are, with the link to the test method page.
    const teileUeber = h2Abschnitte(ueber);
    expect(
      ueberschriften(ueber).filter((u) => u.text === mm.ueber.alteUeberschrift),
      `heading „${mm.ueber.alteUeberschrift}“ on the about page`,
    ).toEqual([]);
    expect(text(ueber).match(mm.ueber.geraete), 'an instrument named on the about page').toBeNull();
    const wasIchTeste = teileUeber.find((a) => a.text === mm.ueber.abschnitt);
    expect(wasIchTeste, `„${mm.ueber.abschnitt}“ on the about page`).toBeDefined();
    expect(
      absaetze(wasIchTeste!.html).flatMap((a) => a.replace(/ (?=[.,])/g, '').split(/(?<=[.!?“’])\s+(?=\p{Lu})/u)),
      'the sentence that points to the test method page',
    ).toContain(mm.ueber.satz);
    expect(
      [...wasIchTeste!.html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)]
        .filter(([, attr]) => links(`<a${attr}>`, fall.ueber.pfad)[0] === absoluteUrl(fall.methode.pfad))
        .map(([, , inhalt]) => text(inhalt)),
      'the link to the test method page in that section, by its text',
    ).toEqual([mm.ueber.link]);

    // A clause: a piece of a paragraph, list item, cell or summary between sentence ends, commas and semicolons.
    const funde = (
      [
        [fall.methode.pfad, methode],
        [fall.ueber.pfad, ueber],
      ] as const
    ).flatMap(([pfad, html]) =>
      bloecke(html)
        .flatMap((b) => b.split(/(?<=[.!?])\s+|[,;]\s+/))
        .filter((k) => mm.widerspruch.some(([geraet, groesse]) => geraet.test(k) && groesse.test(k)))
        .map((k) => `/${pfad}: ${k}`),
    );
    expect(funde, 'clauses naming an instrument with the other quantity').toEqual([]);
  });
});

describe('the usable rod length is not called „freie Länge“ / „free length“ (operator’s decision 3 of 22 December 2026)', () => {
  /** "freie Länge" (any ending) or "free length", unless of the cord ("der Schnur", "of the cord"). */
  const FREI =
    /(?<!\p{L})(?:frei(?:e|en|er|es)?\s+Längen?|free\s+lengths?)(?!\p{L})(?!\s+(?:der|einer)\s+Schnur|\s+of\s+the\s+cord)/giu;

  it('in no source of a page (texts, pages, components, data, public files); the free cord length keeps its name', async () => {
    const site = new URL('../../', import.meta.url);
    const dateien = ['src/', 'public/'].flatMap((ordner) =>
      readdirSync(new URL(ordner, site), { recursive: true, encoding: 'utf8' })
        .filter((d) => /\.(?:md|mdx|astro|ts|js|mjs|json|txt|html|svg|xml|ya?ml|css)$/.test(d))
        .map((d) => `${ordner}${d}`),
    );
    expect(dateien.length, 'source files').toBeGreaterThan(50);
    const funde = dateien.flatMap((d) =>
      [...readFileSync(new URL(d, site), 'utf8').matchAll(FREI)].map((m) => `${d}: ${m[0]}`),
    );
    expect(funde).toEqual([]);
    // Controls: the pattern finds the old name of the rod, and the method still names the free cord length.
    expect('über die ganze freie\n  Länge des Stabs'.match(FREI)).toHaveLength(1);
    expect(text(await methodeDe())).toContain('Freie Schnurlänge:');
    expect(text(await methodeEn())).toContain('Free cord length:');
  });
});

/**
 * The first item of "Grenzen des Verfahrens" / "Limits of the method" without the sentence on naming the tester, written
 * out (operator's decision of 23 December 2026), and that sentence in the words of both languages, also as it stood on
 * the about page („Den Tester nenne ich bei jedem Ergebnis: …“ / "I name the tester for every result: …").
 */
const GRENZEN: Record<Sprache, { h2: string; erster: string }> = {
  de: {
    h2: 'Grenzen des Verfahrens',
    erster:
      'Ich messe von Hand. Druck und Tempo eines Zugs messe ich nicht. Am besten vergleichbar sind Werte, die dieselbe Person mit denselben Referenzteilen gemessen hat.',
  },
  en: {
    h2: 'Limits of the method',
    erster:
      'I measure by hand. I do not measure pressure or speed of a strike. Measurements made by the same person with the same reference parts are best suited for comparison.',
  },
};
const TESTER_SATZ = /Tester\s+nenne\s+ich\s+bei\s+jedem\s+Ergebnis|name\s+the\s+tester\s+for\s+every\s+result/iu;

describe.each(SPRACHEN)(
  'the sentence on naming the tester for every result is gone (%s, 23 December 2026)',
  (sprache) => {
    const fall = FALL[sprache];

    it('the first limit of the method ends before it, in the Markdown and on the page; the about page has it no more', async () => {
      const md = await fall.markdown();
      const methode = main(await rendern(fall.methode.seite, fall.methode.pfad));
      for (const [wo, html] of [
        ['Markdown', md],
        ['page', methode],
      ] as const) {
        const grenzen = h2Abschnitte(html).find((a) => a.text === GRENZEN[sprache].h2);
        expect(grenzen, `${wo}: „${GRENZEN[sprache].h2}“`).toBeDefined();
        expect(absaetze(grenzen!.html)[0], `${wo}: the first limit`).toBe(GRENZEN[sprache].erster);
        expect(text(html).match(TESTER_SATZ), `${wo}: the sentence on the tester`).toBeNull();
      }
      expect(text(main(await rendern(fall.ueber.seite, fall.ueber.pfad))).match(TESTER_SATZ), 'about page').toBeNull();
    });
  },
);

describe('no source of a page says that the tester is named with every result (23 December 2026)', () => {
  it('in no text, page, component, data or public file', () => {
    const site = new URL('../../', import.meta.url);
    const dateien = ['src/', 'public/'].flatMap((ordner) =>
      readdirSync(new URL(ordner, site), { recursive: true, encoding: 'utf8' })
        .filter((d) => /\.(?:md|mdx|astro|ts|js|mjs|json|txt|html|svg|xml|ya?ml)$/.test(d))
        .map((d) => `${ordner}${d}`),
    );
    expect(dateien.length, 'source files').toBeGreaterThan(50);
    const funde = dateien.filter((d) => TESTER_SATZ.test(readFileSync(new URL(d, site), 'utf8').replace(/\s+/g, ' ')));
    expect(funde).toEqual([]);
    // Controls: the pattern finds both former sentences, also across a line break. (The tester stays in the product
    // files: tests/unit/messdaten.test.ts.)
    expect('Den Tester nenne ich bei jedem Ergebnis: „Funken & Stahl“.').toMatch(TESTER_SATZ);
    expect('I name the tester for every result.').toMatch(TESTER_SATZ);
    expect('Den Tester nenne ich\n  bei jedem Ergebnis.'.replace(/\s+/g, ' ')).toMatch(TESTER_SATZ);
  });
});

describe('published measurements follow the rounding of the method (operator’s decision of 22 December 2026)', () => {
  it('every diameter (field *_mm) has at most two decimals, every length in cm (field *_cm) at most one', () => {
    const ordner = new URL('../../src/content/produkte/', import.meta.url);
    const funde: string[] = [];
    const anzahl = { mm: 0, cm: 0, zweiStellen: 0 };
    for (const datei of readdirSync(ordner).filter((d) => d.endsWith('.json') && !d.startsWith('_'))) {
      const { messungen = {} } = JSON.parse(readFileSync(new URL(datei, ordner), 'utf8')) as {
        messungen?: Record<string, unknown>;
      };
      for (const [feld, wert] of Object.entries(messungen)) {
        const einheit = /_(mm|cm)$/.exec(feld)?.[1] as 'mm' | 'cm' | undefined;
        if (!einheit || typeof wert !== 'number') continue;
        anzahl[einheit] += 1;
        const stellen = (/\.(\d+)$/.exec(String(wert))?.[1] ?? '').length;
        if (einheit === 'mm' && stellen === 2) anzahl.zweiStellen += 1;
        if (stellen > (einheit === 'mm' ? 2 : 1)) funde.push(`${datei}: ${feld} ${wert}`);
      }
    }
    expect(funde).toEqual([]);
    // Controls: the measured data is there, and diameters really use their second decimal.
    expect(anzahl.mm, 'values in mm').toBeGreaterThan(20);
    expect(anzahl.cm, 'values in cm').toBeGreaterThan(100);
    expect(anzahl.zweiStellen, 'values in mm with two decimals').toBeGreaterThan(0);
  });
});

// --- The cards of the sets in the method text (operator's decisions 3 and 4 of 18 December 2026) ----------------------
// The comparison page shows the measured sets as cards, not as a table: the method says "Vergleichsübersicht" /
// "comparison overview" (the word of the set finder; "Übersicht der Sets" / "overview of the sets" until the revision of
// 18 December 2026) instead of "Maßtabelle" / "dimension table", says where the calculated values are marked ("Das ist
// bei den Werten unter „Alle Maße“ vermerkt." / "under ‘All dimensions’") instead of "Das steht in der Tabelle dabei." /
// "The table says so.", and the sentences on the suitability for left-handers and for children are split: where the
// mark stands, where its rule stands, where the rating of a product with a test of its own stands, each a sentence of
// its own; since 22 December 2026 once, in the common introduction of "Eignung für Linkshänder und für Kinder" /
// "Suitability for left-handed use and for children" (before in each of the two sections), and "Herstellerangaben
// stehen getrennt daneben." / "Manufacturer specifications are listed separately alongside them." left the table (the
// origin section says it). "Tabelle" / "table" stays only for the product table. Written out here, so a change of these
// sentences is a decision.

/** The minimum cord, in any form, which the website does not name since 25 December 2026 (operator). */
const MINDESTSCHNUR =
  /Mindest-?schnur|Mindestlänge\s+(?:der\s+)?Schnur|minimum\s+(?:length\s+(?:of\s+)?(?:the\s+)?)?cord/i;

/** The sentences of the method text on the cards, per section (heading of the Markdown), written out. */
const KARTEN_SAETZE: Record<Sprache, { abschnitt: string; saetze: string[] }[]> = {
  de: [
    {
      abschnitt: 'Messgrößen auf einen Blick',
      saetze: [
        // Since 24 December 2026 (operator) without the column „Eigene Messwerte“ of the former table.
        'In der Vergleichsübersicht stehen nur Werte aus diesen Messungen.',
      ],
    },
    {
      abschnitt: 'Messungen ohne Zündtest',
      saetze: [
        'Berechnet: Ein Wert, den ich aus gemessenen Werten ausrechne, statt ihn selbst zu messen.',
        // Since 25 December 2026 (operator) the buffer alone: no minimum cord on the website.
        'Der Puffer ist berechnet und noch nicht in der Praxis geprüft.',
        'Das ist bei den Werten unter „Alle Maße“ vermerkt.',
      ],
    },
    {
      abschnitt: 'Eignung für Linkshänder und für Kinder',
      saetze: [
        'Bei gemessenen Sets erscheint sie im Vergleichstest auf der Karte des Sets als Marke „Für Linkshänder geeignet“ oder „Für Kinder geeignet“.',
        'Die Regel dahinter steht im Block „Eignung“ unter „Alle Maße“.',
        // Since 25 December 2026 (operator) instead of „Sets, auf die die Regel nicht zutrifft, bleiben „Noch nicht
        // geprüft“.“: the block says what the rules give from the measured values.
        'Trifft eine Regel nicht zu, steht dort stattdessen, ab welchem Alter der Stab nach meiner Regel lang genug ist oder dass der Striker zu wenige scharfe Kanten hat.',
        'Bei Produkten mit eigenem Test steht die Einstufung zusätzlich in der Spalte „Linkshänder“ oder „Kinderfreundlich“ der Produkttabelle.',
      ],
    },
  ],
  en: [
    {
      abschnitt: 'Measurements at a glance',
      saetze: ['Only values from these measurements appear in the comparison overview.'],
    },
    {
      abschnitt: 'Measurements without ignition tests',
      saetze: [
        'Calculated: a value that I work out from measured values instead of measuring it myself.',
        'The buffer is calculated and has not yet been checked in practice.',
        'This is noted next to the values under ‘All dimensions’.',
      ],
    },
    {
      abschnitt: 'Suitability for left-handed use and for children',
      saetze: [
        'For measured sets it appears on the card of the set on the comparison page as the mark ‘Suitable for left-handed use’ or ‘Suitable for children’.',
        'The rule behind it is in the ‘Suitability’ block under ‘All dimensions’.',
        'Where a rule is not met, that block says instead from which age the rod is long enough under my rule, or that the striker has too few sharp edges.',
        'For products with a test of my own, the rating also appears in the ‘Left-handed use’ or ‘Child-friendly’ column of the product table.',
      ],
    },
  ],
};
/** What the method said of the table of the sets before the cards (gone since 18 December 2026). */
const ALTE_TABELLE: Record<Sprache, RegExp> = {
  de: /Maßtabelle|Das steht in der Tabelle|Vergleichstabelle|, die Regel dahinter steht/,
  en: /dimension table|The table says so|comparison table|, with the rule behind it/,
};

describe.each(SPRACHEN)('test method page on the cards of the sets (%s)', (sprache) => {
  const fall = FALL[sprache];
  /** Text as it reads: tags removed without a space, entities decoded, white space collapsed. */
  const lesbar = (html: string) =>
    entitaeten(html.replace(/<[^>]*>/g, ''))
      .replace(/\s+/g, ' ')
      .trim();
  /** The sentences of a paragraph or list item (split after . ! ? or a closing quote after them, before a space). */
  const saetze = (t: string) => t.split(/(?<=[.!?][“’]?)\s+(?=[A-ZÄÖÜ„‘])/);

  it('names the overview of the sets and "Alle Maße" instead of a table, a sentence each for mark, rule and product table', async () => {
    const inhalt = main(await rendern(fall.methode.seite, fall.methode.pfad));
    const teile = abschnitte(inhalt);
    for (const { abschnitt, saetze: soll } of KARTEN_SAETZE[sprache]) {
      const a = teile.find((x) => x.text === abschnitt);
      expect(a, `section „${abschnitt}“`).toBeDefined();
      // The sentences stand one after the other in one paragraph or list item of the section.
      const absatz = [...a!.html.replace(/<table\b[\s\S]*?<\/table>/g, '').matchAll(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/g)]
        .map((m) => saetze(lesbar(m[2])))
        .find((s) => s.includes(soll[0]));
      expect(absatz, `„${soll[0]}“ in a paragraph of „${abschnitt}“`).toBeDefined();
      const start = absatz!.indexOf(soll[0]);
      expect(absatz!.slice(start, start + soll.length), `sentences in „${abschnitt}“`).toEqual(soll);
    }
    const ganz = lesbar(inhalt);
    expect(ganz.match(ALTE_TABELLE[sprache]), 'the former words on the table of the sets').toBeNull();
    // The former sentence that sets without the rule stay "not checked yet" is gone (25 December 2026).
    expect(ganz.match(/bleiben „Noch nicht geprüft“|stay ‘Not checked yet’/), 'the former sentence').toBeNull();
    // No minimum cord on the website (operator, 25 December 2026): not as a term, nor in a sentence; the buffer stays
    // a term of its own (control).
    expect(ganz.match(MINDESTSCHNUR), 'the minimum cord').toBeNull();
    expect(ganz, 'the buffer as a term (control)').toContain(
      sprache === 'de' ? 'Puffer: zeigt, ob' : 'Buffer: shows whether',
    );
    // "Tabelle" / "table" only for the product table.
    const tabellen = [...ganz.matchAll(sprache === 'de' ? /\S*tabelle\S*/gi : /\S*\s?\btables?\b/gi)].map((m) => m[0]);
    expect(tabellen.length, 'the product table named (control)').toBeGreaterThan(0);
    expect(
      tabellen.filter((t) => !(sprache === 'de' ? /^Produkttabelle[.,]?$/ : /^product table$/).test(t)),
      'other tables named',
    ).toEqual([]);
  });
});

// --- The summary on the comparison page ------------------------------------------------------------------------------

describe.each(SPRACHEN)('comparison page, section on the test method (%s)', (sprache) => {
  const fall = FALL[sprache];
  const { pfad, anker } = fall.vergleich;
  const abschnitt = (html: string) =>
    teil(html, new RegExp(`<section\\b[^>]*aria-labelledby="${anker}"[^>]*>`), 'section');

  it('has in the section its heading and one sentence with one link, to the test method page; no list, no table', async () => {
    const html = await rendern(fall.vergleich.seite, pfad);
    const s = abschnitt(html);
    // Everything in the section: the H2, the prose block, one paragraph in it.
    const elemente = [...s.matchAll(/<([a-z][a-z0-9]*)\b/g)].map((m) => m[1]).filter((t) => t !== 'section');
    expect(elemente, 'elements of the section').toEqual(['h2', 'div', 'p', 'a']);
    expect(text(teil(s, /<h2\b[^>]*>/, 'h2'))).toBe(fall.krumen.at(-1)![0]);
    const absatz = text(teil(s, /<p\b[^>]*>/, 'p')).replace(/ \./g, '.');
    if (typeof fall.verweis === 'string') expect(absatz).toBe(fall.verweis);
    else expect(absatz).toMatch(fall.verweis);
    expect(absatz.split(/(?<=[.!?])\s+/), 'sentences').toHaveLength(1);
    expect(links(s, pfad), 'links of the section').toEqual([absoluteUrl(fall.methode.pfad)]);
  });

  it('has the table of the method nowhere on the page, nor its title', async () => {
    const soll = await markdownTabelle(sprache);
    const html = await rendern(fall.vergleich.seite, pfad);
    const gleicherKopf = tabellen(html).filter((t) => JSON.stringify(zeilen(t)[0]) === JSON.stringify(soll[0]));
    expect(gleicherKopf, 'tables with the header row of the Markdown table').toEqual([]);
    expect(text(main(html)), `„${fall.tabelle}“ on the page`).not.toContain(fall.tabelle);
  });

  it.each([
    ['without tested products', []],
    ['with a tested product', [GETESTET]],
  ])('ends the meta description with the links to the test method and the calculators (%s)', async (_, produkte) => {
    stand.produkte = produkte;
    const beschreibung =
      tags(await rendern(fall.vergleich.seite, pfad), 'meta').find((m) => m.name === 'description')?.content ?? '';
    expect(beschreibung).toMatch(
      sprache === 'de' ? / mit Links zu Testmethode und Rechnern\.$/ : /\btest method\b[^.]*\bcalculators\.$/,
    );
    expect(beschreibung).not.toMatch(/in Kürze|in brief/);
  });

  it('shows none of the headings and no paragraph or list item of the method', async () => {
    const md = await fall.markdown();
    const html = await rendern(fall.vergleich.seite, pfad);
    const andere = ueberschriften(md).map((u) => u.text);
    expect(andere).toContain(fall.tabelle);
    expect(andere.length).toBeGreaterThan(5);
    const titel = ueberschriften(html).map((u) => u.text);
    expect(andere.filter((t) => titel.includes(t))).toEqual([]);

    // Short items (a step of the procedure) could match text of the calculators or the product table by chance.
    const lang = absaetze(md).filter((a) => a.length >= 40);
    expect(lang.length, 'long paragraphs and list items in the Markdown').toBeGreaterThan(20);
    const seite = text(main(html));
    expect(lang.filter((a) => seite.includes(a))).toEqual([]);
  });

  it('links to the page with the whole method', async () => {
    const html = await rendern(fall.vergleich.seite, pfad);
    expect(links(abschnitt(html), pfad)).toContain(absoluteUrl(fall.methode.pfad));
  });

  it.each([
    ['without products', 'leer', []],
    ['with a tested product', 'getestet', [GETESTET]],
  ] as const)(
    'the box at the top links to the test method page, no link to the anchor of the section, which stays (%s)',
    async (_, zustand, produkte) => {
      stand.produkte = [...produkte];
      const html = await rendern(fall.vergleich.seite, pfad);
      // The anchor stays on the heading of the section, for old links.
      expect(html.match(new RegExp(`\\sid="${anker}"`, 'g')), `id="${anker}"`).toHaveLength(1);
      expect(text(teil(abschnitt(html), new RegExp(`<h2\\b[^>]*id="${anker}"[^>]*>`), 'h2'))).toBe(
        fall.krumen.at(-1)![0],
      );
      const box = teil(main(html), /<aside\b[^>]*>/, 'aside');
      expect(tags(box, 'a').map((a) => a.href)).toEqual([url(fall.methode.pfad)]);
      expect(links(box, pfad)).toEqual([absoluteUrl(fall.methode.pfad)]);
      expect(text(box).replace(/ \./g, '.')).toBe(fall.kasten[zustand]);
      const zumAnker = links(html, pfad).filter((z) => z.endsWith(`#${anker}`));
      expect(zumAnker, `links to #${anker} on the page`).toEqual([]);
    },
  );
});

// --- Links from other pages ------------------------------------------------------------------------------------------

describe.each(SPRACHEN)('about page (%s)', (sprache) => {
  const fall = FALL[sprache];

  it('links to the test method page, not to the section on the comparison page', async () => {
    const inhalt = main(await rendern(fall.ueber.seite, fall.ueber.pfad));
    const ziele = links(inhalt, fall.ueber.pfad);
    expect(ziele).toContain(absoluteUrl(fall.methode.pfad));
    expect(ziele.filter((z) => z.endsWith(`#${fall.vergleich.anker}`))).toEqual([]);
  });
});

// --- State of the method (M50, 1 January 2027) -----------------------------------------------------------------------

/**
 * The day of the last check (proposal 50a; 2 January 2027: the photo is gone from the instruments, the operator measured
 * the diameters and holes himself) and the footer as each page shows it, written out.
 */
const METHODE_TAG = '2027-01-02';
const FUSS_STAND: Record<Sprache, string> = {
  de: 'Stand dieser Seite: 2. Januar 2027',
  en: 'Page last checked: 2 January 2027',
};

describe('the state of the test method in the footer (M50)', () => {
  it('METHODE_STAND is the day of the last check, 2 January 2027', () => {
    expect(METHODE_STAND).toBeInstanceOf(Date);
    expect(METHODE_STAND.toISOString().slice(0, 10)).toBe(METHODE_TAG);
  });

  it.each(SPRACHEN)(
    '%s: the footer says when the page was last checked, the day of METHODE_STAND, and the main content names no such date',
    async (sprache) => {
      const html = await rendern(FALL[sprache].methode.seite, FALL[sprache].methode.pfad);
      const fuss = teil(html, /<footer\b[^>]*>/, 'footer');
      const zeiten = tags(fuss, 'time').map((t) => t.datetime);
      expect(zeiten, 'dates in the footer').toEqual([METHODE_TAG]);
      expect(zeiten[0]).toBe(METHODE_STAND.toISOString().slice(0, 10));
      const absatz = [...fuss.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)]
        .map((m) => text(m[1]))
        .filter((t) => /\d{4}/.test(t));
      expect(
        absatz.filter((t) => t.includes(FUSS_STAND[sprache])),
        'the paragraph of the date',
      ).toEqual([FUSS_STAND[sprache]]);
      const inhalt = main(html);
      expect(tags(inhalt, 'time'), 'dates in the main content').toEqual([]);
      expect(text(inhalt), 'the day in the main content').not.toContain(FUSS_STAND[sprache].split(': ')[1]);
    },
  );

  it.each(SPRACHEN)('%s: the comparison page keeps its footer without a date', async (sprache) => {
    const html = await rendern(FALL[sprache].vergleich.seite, FALL[sprache].vergleich.pfad);
    expect(tags(teil(html, /<footer\b[^>]*>/, 'footer'), 'time')).toEqual([]);
  });

  it('both pages take the day from METHODE_STAND and write no date of their own; it is set in src/lib/methode.ts only', () => {
    const site = new URL('../../', import.meta.url);
    const quelle = (pfad: string) => readFileSync(new URL(pfad, site), 'utf8');
    for (const pfad of ['src/pages/testmethode.astro', 'src/pages/en/test-method.astro']) {
      const s = quelle(pfad);
      expect(s, `${pfad}: import of METHODE_STAND`).toMatch(
        /import\s*\{[^}]*\bMETHODE_STAND\b[^}]*\}\s*from\s*'(?:\.\.\/)+lib\/methode'/,
      );
      expect(s.match(/<Base\b[^>]*>/)?.[0], `${pfad}: Base with stand`).toMatch(/\sstand=\{METHODE_STAND\}/);
      expect(s, `${pfad}: a date of its own`).not.toMatch(/\d{4}-\d{2}-\d{2}|new Date\(/);
    }
    const definiert = readdirSync(new URL('src/', site), { recursive: true, encoding: 'utf8' })
      .filter((d) => /\.(?:astro|ts|mjs|js)$/.test(d))
      .filter((d) => /\bMETHODE_STAND\s*=/.test(quelle(`src/${d}`)));
    expect(definiert).toEqual(['lib/methode.ts']);
  });
});

describe('llms.txt', () => {
  it('names the test method page in the list of pages', async () => {
    const zeilen = (await (await llmsTxt({} as Parameters<typeof llmsTxt>[0])).text()).split('\n');
    const ziel = absoluteUrl(FALL.de.methode.pfad);
    expect(zeilen.filter((z) => z.startsWith('- [') && z.includes(`](${ziel})`))).toHaveLength(1);
  });
});

// --- tabelleNachUeberschrift -----------------------------------------------------------------------------------------
// No page uses it since 17 December 2026 (see the head of this file); it stays tested while it exists.

describe('tabelleNachUeberschrift', () => {
  const T1 = '<table><tr><td>eins</td></tr></table>';
  const T2 = '<table><tr><td>zwei</td></tr></table>';

  it('gives the first table after the heading, at any level and with attributes on the heading', () => {
    expect(tabelleNachUeberschrift(`${T2}<h2 id="x">Kopf</h2>\n<p>Text</p>\n${T1}${T2}`, 'Kopf')).toBe(T1);
    expect(tabelleNachUeberschrift(`<h4>\n  Kopf\n</h4>${T1}`, 'Kopf')).toBe(T1);
  });

  it('takes the heading text literally and as a whole', () => {
    const besonders = 'Kosten (in €) + Zeit? [a.b]';
    expect(tabelleNachUeberschrift(`<h2>${besonders}</h2>${T1}`, besonders)).toBe(T1);
    expect(() => tabelleNachUeberschrift(`<h2>Kosten (in €) + Zeit? [axb]</h2>${T1}`, besonders)).toThrow();
    expect(() => tabelleNachUeberschrift(`<h2>Kopf und mehr</h2>${T1}`, 'Kopf')).toThrow(/Kopf/);
  });

  it('throws when the heading is missing or no table follows it', () => {
    expect(() => tabelleNachUeberschrift(`<h2>Anders</h2>${T1}`, 'Kopf')).toThrow(/Kopf/);
    expect(() => tabelleNachUeberschrift(`${T1}<h2>Kopf</h2><p>Text</p>`, 'Kopf')).toThrow(/Kopf/);
  });

  it('throws when the section of the heading has no table, even if a later section has one', () => {
    expect(() => tabelleNachUeberschrift(`<h2>Kopf</h2><p>Text</p><h2>Weiter</h2>${T2}`, 'Kopf')).toThrow(/Kopf/);
  });

  it('finds the table of each language in the real Markdown, the one in the section of its heading', async () => {
    for (const sprache of SPRACHEN) {
      const gefunden = tabelleNachUeberschrift(await FALL[sprache].markdown(), FALL[sprache].tabelle);
      expect(zeilen(gefunden), sprache).toEqual(await markdownTabelle(sprache));
    }
  });
});
