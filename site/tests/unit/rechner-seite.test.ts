// The calculators on a page of their own, /rechner/ and /en/calculators/ (docs/spec-englisch.md, change 1.4), rendered
// with the Astro container in German and English.
// - The page: one H1 and a title as the operator approved them on 26 December 2026 (written out in
//   tests/e2e/seitenkoepfe.ts: „Feuerstahl-Rechner“ / "Ferro rod calculators", the H1 also the name of the WebPage in
//   JSON-LD), a description of its own (title and description not those of the comparison page), canonical,
//   breadcrumbs Start › Rechner / Home › Calculators (the short name of the menu, not the H1) with the matching
//   BreadcrumbList, hreflang de, en and x-default and the language switcher. The entries of the main navigation and
//   which of them is current are checked in kopf-fuss.test.ts.
// - Both calculators, each a section labelled by its H2 with the id rechner-lebensdauer or rechner-alter, the same in
//   both languages (texts link to them), and the headings below the only H1 without a skipped level.
// - "So rechnet der Rechner" and "Parameter" (English "How the calculator works", "Parameters") are collapsible blocks
//   (details class="aufklapp"), closed as delivered (no open attribute), each with its summary first, whose text is an H3
//   (class aufklapp-titel) and nothing else: the formula and the table of the fixed parameters. No formula and no table
//   stands outside them. The age calculator on this page covers only ages from 18 since 18 December 2026 (one group), so
//   it has no block "Alle Altersgruppen" and no table (that block stands on "Nach dem Feuerkurs"). That
//   they open by click and keyboard without JavaScript is checked in tests/e2e/rechner-seite.spec.ts.
// - The lifetime calculator calls the length it works with „Nutzbare Stablänge“ / "Usable rod length" (its slider and the
//   formula), the name of the test method and the comparison, and no longer „Nutzbare Länge“ / "Usable length"
//   (operator's decision of 22 December 2026).
// - The lifetime calculator as the operator laid it out on 22 December 2026 (.claude/rules/rechner.md): H2 and exactly
//   one sentence; the choice „Welcher Stab?“ / "Which rod?" (a native select: „Eigener Stab“ / "Your own rod" first, then
//   the measured rods of the product data, src/lib/rechner-staebe.ts, their values exactly as measured in data
//   attributes) with its line below, empty and hidden as delivered; the four inputs, the usable rod length with the hint
//   how to measure it, length and diameter in steps of 0.1 with values exact to 0.01; the result (a sentence, the tiles
//   Züge, Zündungen, Dauer); one visible note „Grobe Schätzung“ / "Rough estimate", the only place of that statement;
//   "So rechnet der Rechner" (formula, even wear, volume and mass) and "Parameter" (wear 6 to 15 mg from the source,
//   density and rest diameter assumed, no handle length) collapsed. Nothing of the former calculator: no box
//   „Vorläufige Werte“, no handle length, no tiles of weeks and years. A measured rod outside the range of a slider stops
//   the build.
// - The comparison page keeps its title („Vergleichstest Feuerstahl und Striker“ / "Ferro rod and striker comparison")
//   and its breadcrumbs Start › Vergleichstest / Home › Comparison; its H1 and the name of its WebPage are
//   „Feuerstahl-Vergleichstest“ / "Ferro rod comparison" since 26 December 2026 (seitenkoepfe.ts).
// - The comparison page keeps the section #rechner / #calculators with its H2 as a short pointer with a link to the new
//   page, and the old anchors rechner-lebensdauer and rechner-alter as one empty span each at its start, before the
//   H2; it has no calculator any more. The age calculator for children on "Nach dem Feuerkurs" it links above the set
//   cards (since 18 December 2026, messdaten.test.ts), not in that section.
// - The 404 page lists the calculators page; llms.txt names it and no longer the anchor on the comparison page.
// - Below both calculators the German page links the cord calculator in its article (since 27 December 2026,
//   .claude/rules/rechner.md): one paragraph after the last calculator, one link to
//   blog/verbindung-shockcord-worauf-achten/#rechner-schnur, its text with the title of the article as in its front
//   matter; the article is published and has the mark of the calculator (whose heading is the anchor,
//   rechner-schnur-seite.test.ts; that the anchor exists in dist/: check-site). Is the article a draft, the paragraph
//   goes and nothing links it. The English page does the same with the translation (since 28 December 2026):
//   en/blog/paracord-or-shock-cord/#rechner-schnur, its text with the English title, no link to a German article; is the
//   translation a draft (as it must be with its original), the paragraph goes.
// - Since 2 January 2027 (operator, M27 27b, .claude/rules/rechner.md) both pages end with a paragraph of their own after
//   that one: „Welches Set passt zu dir? Das zeigt der Set-Finder. Worauf du beim Kauf achtest, steht im Artikel
//   Feuerstahl kaufen: Worauf du achten solltest.“ / "Which set suits you? The set finder will show you. What to look
//   for when buying is covered in the article Buying a ferro rod: what to look for." (English as in docs/glossar.md, the
//   earlier "What to look out for when buying is in the article" gone from the page), word for word, its two links to the set finder and to the article on buying of the language, the title of the link that
//   of the article (without quotation marks); is that article a draft, the second sentence and its link go, the first
//   stays; is the article with the cord calculator a draft, the paragraph on the set finder is the only one after the
//   calculators. The link to the cord calculator carries data-schnur-link (the module that adds the chosen rod,
//   rechner-uebergabe.test.ts).
// The addresses are those of docs/spec-englisch.md, item 2, written out. The delivered pages (layout, axe, sitemap,
// hreflang of every pair) are checked by tests/e2e/seiten.spec.ts and sprachen.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import daten from '../../src/data/rechner.json';
import {
  berechneLebensdauer,
  lebensdauerAnzeige,
  lebensdauerParameter,
  lebensdauerStandard,
  type RechnerDaten,
} from '../../src/lib/rechner';
import { lebensdauerAnzeigeEn } from '../../src/lib/rechner-en';
import { rechnerStaebe } from '../../src/lib/rechner-staebe';
import { absoluteUrl, url } from '../../src/lib/url';
import type { Sprache } from '../../src/lib/sprache';
import Rechner from '../../src/pages/rechner.astro';
import Calculators from '../../src/pages/en/calculators.astro';
import Vergleichstest from '../../src/pages/vergleichstest.astro';
import Comparison from '../../src/pages/en/comparison.astro';
import NichtGefunden from '../../src/pages/404.astro';
import { GET as llmsTxt } from '../../src/pages/llms.txt';
import { SEITENNAMEN } from '../e2e/hilfen';
import { entitaeten } from '../e2e/ich-form';
import { SEITENKOPF } from '../e2e/seitenkoepfe';
import { tags } from '../e2e/sprachen';
import { produkteAusDateien } from './produktquellen';
import { sammlungAusDateien } from './sammlungen';

/** Products for getCollection('produkte'): those of the source files, or changed ones a test sets (reset after it). */
const PRODUKTE = vi.hoisted(() => ({ geaendert: undefined as unknown[] | undefined }));
/**
 * Ids of German articles a test turns into drafts, together with their English translations (an English article goes
 * online only with its original, src/lib/artikelpaare.ts); reset after it.
 */
const ENTWURF = vi.hoisted(() => ({ ids: [] as string[] }));

/**
 * getCollection() in vitest reads a stale or missing data store (tests/unit/sammlungen.ts): the articles come from their
 * source files (the age calculator links an article for left-handers if one is published, the German page the article
 * with the cord calculator), those of ENTWURF as drafts, the products too (the lifetime calculator offers the measured
 * rods), nothing else.
 */
vi.mock('astro:content', async (original) => {
  const { sammlungAusDateien } = await import('./sammlungen');
  const { produkteAusDateien } = await import('./produktquellen');
  return {
    ...(await original<typeof import('astro:content')>()),
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: unknown[] =
        name === 'blog' || name === 'blog-en'
          ? sammlungAusDateien(name).map((a) => {
              const original = name === 'blog' ? a.id : String((a.data as { original?: string }).original);
              return ENTWURF.ids.includes(original) ? { ...a, data: { ...a.data, draft: true } } : a;
            })
          : name === 'produkte'
            ? (PRODUKTE.geaendert ?? produkteAusDateien())
            : [];
      return eintraege.filter((e) => !filter || filter(e));
    },
  };
});

type Komponente = typeof Rechner;

/** What each language has (spec item 2 and the components RechnerLebensdauer*, RechnerAlter*), written out. */
const FALL: Record<
  Sprache,
  {
    seite: Komponente;
    pfad: string;
    /**
     * The comparison page; `titel`: the H2 of its section #rechner / #calculators; `altersrechner`: the age calculator for
     * children and teenagers it links once; `krumen`: its breadcrumbs (the short name of the menu, not its H1).
     */
    vergleich: {
      seite: Komponente;
      pfad: string;
      anker: string;
      titel: string;
      altersrechner: string;
      krumen: [string, string][];
    };
    /** Breadcrumbs of the calculators page: the short name of the menu, not its H1 (seitenkoepfe.ts). */
    krumen: [string, string][];
    lang: string;
    rechner: { id: string; daten: string; titel: string }[];
    aufklapp: string[];
  }
> = {
  de: {
    seite: Rechner,
    pfad: 'rechner/',
    vergleich: {
      seite: Vergleichstest,
      pfad: 'vergleichstest/',
      anker: 'rechner',
      titel: 'Rechner',
      altersrechner: 'nach-dem-feuerkurs/#rechner-alter',
      krumen: [
        ['Start', ''],
        ['Vergleichstest', 'vergleichstest/'],
      ],
    },
    krumen: [
      ['Start', ''],
      ['Rechner', 'rechner/'],
    ],
    lang: 'de-DE',
    rechner: [
      { id: 'rechner-lebensdauer', daten: 'lebensdauer', titel: 'Lebensdauer: Wie lange hält ein Feuerstahl?' },
      { id: 'rechner-alter', daten: 'alter', titel: 'Stablänge nach Alter: Welche Größe passt?' },
    ],
    aufklapp: ['So rechnet der Rechner', 'Parameter'],
  },
  en: {
    seite: Calculators,
    pfad: 'en/calculators/',
    vergleich: {
      seite: Comparison,
      pfad: 'en/comparison/',
      anker: 'calculators',
      titel: 'Calculators',
      altersrechner: 'en/after-the-fire-lighting-course/#rechner-alter',
      krumen: [
        ['Home', 'en/'],
        ['Comparison', 'en/comparison/'],
      ],
    },
    krumen: [
      ['Home', 'en/'],
      ['Calculators', 'en/calculators/'],
    ],
    lang: 'en-GB',
    rechner: [
      { id: 'rechner-lebensdauer', daten: 'lebensdauer', titel: 'Rod life: how long does a ferro rod last?' },
      { id: 'rechner-alter', daten: 'alter', titel: 'Rod length by age: which size fits?' },
    ],
    aufklapp: ['How the calculator works', 'Parameters'],
  },
};
const SPRACHEN: Sprache[] = ['de', 'en'];
/** The name of the usable length of the rod, as in the test method and on the cards of the comparison (22 December 2026). */
const STABLAENGE: Record<Sprache, string> = { de: 'Nutzbare Stablänge', en: 'Usable rod length' };
/** Pair of the new page, from the address table of the specification. */
const PAAR: Record<Sprache, string> = { de: FALL.de.pfad, en: FALL.en.pfad };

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

/** Every element `name` of a piece of HTML with its content (not nested in itself). */
const elemente = (html: string, name: string) =>
  [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>([\\s\\S]*?)</${name}>`, 'g'))].map((m) => ({
    attribute: tags(`<${name}${m[1]}>`, name)[0],
    inhalt: m[2],
  }));

type Ueberschrift = { ebene: number; text: string; id?: string };
const ueberschriften = (html: string): Ueberschrift[] =>
  [...html.matchAll(/<h([1-6])\b([^>]*)>([\s\S]*?)<\/h\1>/g)].map((m) => {
    const { id } = tags(`<h${m[1]}${m[2]}>`, `h${m[1]}`)[0];
    return { ebene: Number(m[1]), text: text(m[3]), ...(id === undefined ? {} : { id }) };
  });

/** href of every link in a piece of HTML, resolved against the address of the page. */
const links = (html: string, pfad: string) =>
  tags(html, 'a')
    .filter((a) => a.href !== undefined)
    .map((a) => new URL(a.href, seitenUrl(pfad)).href);

function jsonLd(html: string): Record<string, unknown>[] {
  return [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => {
    const x = JSON.parse(m[1]);
    return Array.isArray(x) ? x : [x];
  });
}

const titel = (h: string) => text(teil(h, /<title>/, 'title'));
const beschreibung = (h: string) => tags(h, 'meta').find((m) => m.name === 'description')?.content ?? '';
const woertlich = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The head of a page as written out in tests/e2e/seitenkoepfe.ts (operator's decision of 26 December 2026): `lang` of
 * the page, the title with the site name after " | " (at most 60 characters), og:title without it, the only H1, the
 * WebPage of the JSON-LD named as the H1 (with address, language and meta description of the page), and the breadcrumbs
 * `krumen` ([name, path], the last the page itself, not linked and current), visible and as the only BreadcrumbList.
 */
type SollKopf = { pfad: string; lang: string; kopf: { titel: string; h1: string }; krumen: [string, string][] };
function kopfPruefen(html: string, sprache: Sprache, { pfad, lang, kopf, krumen }: SollKopf) {
  expect(tags(html, 'html')[0].lang, 'lang').toBe(lang);
  expect(titel(html), 'title').toBe(`${kopf.titel} | ${SEITENNAMEN[sprache]}`);
  expect([...titel(html)].length, 'length of the title').toBeLessThanOrEqual(60);
  expect(
    tags(html, 'meta')
      .filter((m) => m.property === 'og:title')
      .map((m) => m.content),
    'og:title',
  ).toEqual([kopf.titel]);

  const nav = teil(html, /<nav\b[^>]*class="krumen"[^>]*>/, 'nav');
  const eintraege = [...nav.matchAll(/<li\b([^>]*)>([\s\S]*?)<\/li>/g)].map(([, attrs, inhalt]) => [
    text(inhalt),
    tags(inhalt, 'a')[0]?.href ?? null,
    /aria-current="page"/.test(attrs),
  ]);
  expect(eintraege, 'visible breadcrumbs').toEqual(
    krumen.map(([name, p], i) => (i < krumen.length - 1 ? [name, url(p), false] : [name, null, true])),
  );

  const h1 = elemente(html, 'h1').map((h) => text(h.inhalt));
  expect(h1, 'H1 of the page').toEqual([kopf.h1]);
  const ld = jsonLd(html);
  expect(ld.filter((x) => x['@type'] === 'WebPage')).toEqual([
    expect.objectContaining({
      name: kopf.h1,
      url: absoluteUrl(pfad),
      inLanguage: lang,
      description: beschreibung(html),
    }),
  ]);
  const liste = ld.filter((x) => x['@type'] === 'BreadcrumbList');
  expect(liste).toHaveLength(1);
  expect(liste[0].itemListElement, 'BreadcrumbList').toEqual(
    krumen.map(([name, p], i) => expect.objectContaining({ position: i + 1, name, item: absoluteUrl(p) })),
  );
}

// --- The page of its own ---------------------------------------------------------------------------------------------

describe.each(SPRACHEN)('calculators page (%s)', (sprache) => {
  const fall = FALL[sprache];
  const { pfad } = fall;

  it('has its own title and description, canonical, breadcrumbs and JSON-LD WebPage with BreadcrumbList', async () => {
    const html = await rendern(fall.seite, pfad);
    const vergleich = await rendern(fall.vergleich.seite, fall.vergleich.pfad);

    expect(titel(html)).not.toBe(titel(vergleich));
    const description = beschreibung(html);
    expect([...description].length, 'description').toBeGreaterThanOrEqual(50);
    expect([...description].length, 'description').toBeLessThanOrEqual(155);
    expect(description).not.toBe(beschreibung(vergleich));
    expect(tags(html, 'link').filter((l) => l.rel === 'canonical')).toEqual([
      expect.objectContaining({ href: absoluteUrl(pfad) }),
    ]);
    // Title and H1 since 26 December 2026; the breadcrumbs keep the short name of the menu.
    kopfPruefen(html, sprache, { pfad, lang: fall.lang, kopf: SEITENKOPF.rechner[sprache], krumen: fall.krumen });
  });

  it('names both versions per hreflang (x-default German) and links them in the language switcher', async () => {
    const html = await rendern(fall.seite, pfad);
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

  it('shows both calculators, each a section labelled by its H2 with the same id in both languages, below the only H1 and without a skipped heading level', async () => {
    const inhalt = main(await rendern(fall.seite, pfad));
    const sektionen = elemente(inhalt, 'section')
      .filter((s) => s.attribute['data-rechner'] !== undefined)
      .map((s) => ({
        daten: s.attribute['data-rechner'],
        beschriftet: s.attribute['aria-labelledby'],
        erste: ueberschriften(s.inhalt)[0],
      }));
    expect(sektionen).toEqual(
      fall.rechner.map((r) => ({ daten: r.daten, beschriftet: r.id, erste: { ebene: 2, text: r.titel, id: r.id } })),
    );

    const alle = ueberschriften(inhalt);
    expect(alle[0], 'first heading of <main>').toEqual({ ebene: 1, text: SEITENKOPF.rechner[sprache].h1 });
    expect(alle.filter((u) => u.ebene === 1)).toHaveLength(1);
    expect(alle.filter((u) => u.ebene === 2).map((u) => u.id)).toEqual(fall.rechner.map((r) => r.id));
    const sprung = alle.flatMap((u, i) =>
      i > 0 && u.ebene > alle[i - 1].ebene + 1
        ? [`${alle[i - 1].text} (h${alle[i - 1].ebene}) → ${u.text} (h${u.ebene})`]
        : [],
    );
    expect(sprung, 'skipped heading levels').toEqual([]);
    for (const r of fall.rechner) {
      expect(inhalt.match(new RegExp(`\\sid="${r.id}"`, 'g')), `id="${r.id}"`).toHaveLength(1);
    }
  });

  it('puts formula and parameters in collapsible blocks, closed as delivered, and nothing of them outside; the age calculator has no table', async () => {
    const inhalt = main(await rendern(fall.seite, pfad));
    const bloecke = elemente(inhalt, 'details');
    expect(
      bloecke.map((b) => {
        // The summary is the first child, so it is the button that opens the block. Its text is an H3 inside it (below
        // the H2 of the calculator), so that heading navigation reaches the block, and the summary holds nothing else.
        const zusammenfassung = /^\s*<summary\b[^>]*>([\s\S]*?)<\/summary>/.exec(b.inhalt)?.[1];
        return {
          klasse: b.attribute.class,
          offen: 'open' in b.attribute,
          zusammenfassung: text(zusammenfassung ?? ''),
          ueberschriften: ueberschriften(zusammenfassung ?? ''),
          titelKlasse: tags(zusammenfassung ?? '', 'h3').map((h) => h.class),
        };
      }),
    ).toEqual(
      fall.aufklapp.map((t) => ({
        klasse: 'aufklapp',
        offen: false,
        zusammenfassung: t,
        ueberschriften: [{ ebene: 3, text: t }],
        titelKlasse: ['aufklapp-titel'],
      })),
    );

    const [formel, parameter] = bloecke.map((b) => b.inhalt);
    // The formula: an ordered list of its steps.
    expect(elemente(formel, 'ol').map((o) => o.attribute.class)).toEqual(['formel']);
    expect(elemente(formel, 'li').length, 'steps of the formula').toBeGreaterThanOrEqual(5);
    // The fixed parameters: one table with a caption and a row per parameter.
    expect(elemente(parameter, 'table')).toHaveLength(1);
    expect(elemente(parameter, 'caption')).toHaveLength(1);
    expect(tags(parameter, 'tr').filter((t) => t['data-parameter'] !== undefined).length).toBeGreaterThan(0);
    // Formula and parameters belong to the lifetime calculator. The age calculator (from 18 since 18 December 2026, one
    // age group) has no block and no table "Alle Altersgruppen" / "All age groups" (rechner-alter-seiten.test.ts).
    const sektion = (daten: string) =>
      elemente(inhalt, 'section').find((s) => s.attribute['data-rechner'] === daten)?.inhalt ?? '';
    expect(elemente(sektion('lebensdauer'), 'details').map((b) => b.inhalt)).toEqual([formel, parameter]);
    expect(sektion('alter'), 'the age calculator').not.toBe('');
    expect(tags(sektion('alter'), 'details')).toEqual([]);
    expect(tags(sektion('alter'), 'table')).toEqual([]);

    // Nothing of them outside: every table and the formula of the page stand in a block.
    const ohneBloecke = inhalt.replace(/<details\b[\s\S]*?<\/details>/g, '');
    expect(elemente(ohneBloecke, 'table'), 'tables outside a collapsible block').toEqual([]);
    expect(tags(ohneBloecke, 'ol').filter((o) => o.class === 'formel')).toEqual([]);
  });

  it('calls the length it works with the usable rod length, as the test method and the comparison do: its slider, the first step of the formula and the assumption of even wear; no "nutzbare Länge" / "usable length" alone', async () => {
    const sektion = lebensdauer(main(await rendern(fall.seite, pfad)));
    const name = STABLAENGE[sprache];
    // The label of the slider (and of its number field) of nutzbare_laenge_cm.
    const label = elemente(sektion, 'label').filter((l) => l.attribute.for === 'ld-nutzbare_laenge_cm');
    expect(label.map((l) => text(l.inhalt))).toEqual([name]);
    const formel = elemente(sektion, 'ol').find((o) => o.attribute.class === 'formel')?.inhalt ?? '';
    expect(text(elemente(formel, 'li')[0]?.inhalt ?? ''), 'first step of the formula').toMatch(
      new RegExp(`× ${woertlich(name)}, `, 'i'),
    );
    const gleichmaessig = text(sektion)
      .split(/(?<=\.) /)
      .filter((satz) => /gleichmäßig|evenly/.test(satz));
    expect(gleichmaessig, 'the sentence on even wear').toHaveLength(1);
    expect(gleichmaessig[0].toLowerCase()).toContain(name.toLowerCase());
    // The former name, anywhere in the calculator; since 22 December 2026 also without the parameter of the handle.
    const alt = sprache === 'de' ? /(?<!\p{L})nutzbaren? Länge/giu : /(?<!\p{L})usable length/giu;
    expect(text(sektion).match(alt), 'the former name').toBeNull();
  });
});

/** What the lifetime calculator says and offers, per language (RechnerLebensdauer*.astro, 22 December 2026), written out. */
const LEBENSDAUER: Record<
  Sprache,
  {
    satz: string;
    auswahl: string;
    eigener: string;
    geaendert: string;
    tipp: string;
    regler: string[];
    kacheln: string[];
    hinweis: string;
    /** The statements of the note: each once on the page. */
    einmal: string[];
    abtrag: string;
    alt: RegExp[];
    anzeige: typeof lebensdauerAnzeige;
  }
> = {
  de: {
    satz: 'Der Rechner schätzt als Spanne, wie viele Züge und Zündungen ein Feuerstahl schafft und wie lange er bei deiner Nutzung reicht.',
    auswahl: 'Welcher Stab?',
    eigener: 'Eigener Stab',
    geaendert: 'Wert geändert: Die Auswahl steht jetzt auf „Eigener Stab“.',
    tipp: 'Nimm den Stab in die Hand und miss den Teil, der zum Schaben übrig ist.',
    regler: ['Nutzbare Stablänge', 'Durchmesser', 'Züge pro Zündung', 'Zündungen pro Woche'],
    kacheln: ['Züge', 'Zündungen', 'Dauer'],
    hinweis:
      'Grobe Schätzung. Der Abtrag pro Zug stammt aus einem fremden Hobbytest mit zwei Stäben und kräftigen Schlägen. Angenommen sind die Dichte und der Durchmesser, ab dem der Stab unbrauchbar wird. Wie viel ein Zug wirklich abträgt, hängt von Stab, Striker, Druck und Technik ab.',
    einmal: ['Grobe Schätzung', 'Hobbytest', 'Angenommen sind', 'Druck und Technik'],
    abtrag: '6 bis 15 mg',
    alt: [/vorläufig/i, /Vorläufige Werte/, /Länge im Griff/, /im Griff stecken/, /Wochen oder/],
    anzeige: lebensdauerAnzeige,
  },
  en: {
    satz: 'The calculator estimates, as a range, how many strikes and ignitions a ferro rod will give you and how long it lasts with your use.',
    auswahl: 'Which rod?',
    eigener: 'Your own rod',
    geaendert: 'Value changed: the choice is now ‘Your own rod’.',
    tipp: 'Hold the rod in your hand and measure the part that is left for scraping.',
    regler: ['Usable rod length', 'Diameter', 'Strikes per ignition', 'Ignitions per week'],
    kacheln: ['Strikes', 'Ignitions', 'Duration'],
    hinweis:
      'Rough estimate. The material removed per strike comes from someone else’s hobby test with two rods and hard strikes. The density and the diameter at which the rod becomes unusable are assumed. How much a strike really removes depends on the rod, striker, pressure and technique.',
    einmal: ['Rough estimate', 'hobby test', 'assumed', 'pressure and technique'],
    abtrag: '6 to 15 mg',
    alt: [/provisional/i, /Provisional values/, /inside the handle/i, /weeks or/],
    anzeige: lebensdauerAnzeigeEn as typeof lebensdauerAnzeige,
  },
};

/** The section of the lifetime calculator in a piece of HTML. */
function lebensdauer(html: string): string {
  const s = elemente(html, 'section').find((x) => x.attribute['data-rechner'] === 'lebensdauer')?.inhalt ?? '';
  expect(s, 'the lifetime calculator').not.toBe('');
  return s;
}

describe.each(SPRACHEN)('lifetime calculator as laid out on 22 December 2026 (%s)', (sprache) => {
  const fall = FALL[sprache];
  const soll = LEBENSDAUER[sprache];
  const DATEN = daten as RechnerDaten;
  afterEach(() => {
    PRODUKTE.geaendert = undefined;
  });

  it('in this order: H2 with exactly one sentence, the choice, the inputs, the result with the note, then the two collapsed blocks', async () => {
    const sektion = lebensdauer(main(await rendern(fall.seite, fall.pfad)));
    const stellen = [
      ['H2', '<h2'],
      ['choice', '<select'],
      ['usable rod length', 'data-regler="nutzbare_laenge_cm"'],
      ['ignitions per week', 'data-regler="zuendungen_pro_woche"'],
      ['sentence of the result', 'data-feld="satz"'],
      ['tiles', '<dl class="kacheln'],
      ['note', 'role="note"'],
      ['first collapsible block', '<details'],
    ].map(([was, marke]) => [was, sektion.indexOf(marke)] as const);
    expect(
      stellen.filter(([, i]) => i < 0).map(([was]) => was),
      'missing',
    ).toEqual([]);
    expect(stellen.map(([was]) => was)).toEqual([...stellen].sort((a, b) => a[1] - b[1]).map(([was]) => was));
    // Between the H2 and the choice exactly one paragraph, one sentence.
    const vorAuswahl = sektion.slice(sektion.indexOf('</h2>'), sektion.indexOf('<select'));
    const absaetze = elemente(vorAuswahl, 'p').map((p) => text(p.inhalt));
    expect(absaetze).toEqual([soll.satz]);
    expect(soll.satz.match(/[.!?](\s|$)/g)).toHaveLength(1);
  });

  it('the choice: a labelled native select, the own rod first and preselected, then the 12 measured rods with their exact values and their line; the line below empty and hidden', async () => {
    const sektion = lebensdauer(main(await rendern(fall.seite, fall.pfad)));
    expect(
      elemente(sektion, 'label')
        .filter((l) => l.attribute.for === 'ld-stab')
        .map((l) => text(l.inhalt)),
    ).toEqual([soll.auswahl]);
    const auswahl = tags(sektion, 'select');
    expect(auswahl).toEqual([
      { id: 'ld-stab', 'data-stab': '', autocomplete: 'off', 'aria-describedby': 'ld-stab-info' },
    ]);
    const optionen: Record<string, string>[] = elemente(sektion, 'option').map((o) => ({
      ...o.attribute,
      text: text(o.inhalt),
    }));
    const staebe = rechnerStaebe(produkteAusDateien(), sprache);
    expect(staebe).toHaveLength(12);
    expect(optionen).toEqual([
      { value: '', text: soll.eigener },
      ...staebe.map((s) => ({
        value: s.id,
        'data-nutzbare_laenge_cm': String(s.nutzbare_laenge_cm),
        'data-durchmesser_mm': String(s.durchmesser_mm),
        'data-zeile': s.zeile,
        text: s.name,
      })),
    ]);
    // the exact measured values, not rounded to a step of the slider (the Ember Rock XXL: 12.79 mm)
    expect(optionen.find((o) => o.value === 'stab-ember-rock-xxl')).toMatchObject({
      'data-nutzbare_laenge_cm': '8.9',
      'data-durchmesser_mm': '12.79',
    });
    const info = elemente(sektion, 'p').filter((p) => p.attribute.id === 'ld-stab-info');
    expect(info.map((p) => ({ ...p.attribute, inhalt: p.inhalt.trim() }))).toEqual([
      {
        class: 'klein regler-tipp',
        id: 'ld-stab-info',
        'data-stab-info': '',
        'data-geaendert': soll.geaendert,
        hidden: '',
        inhalt: '',
      },
    ]);
  });

  it('the inputs: usable rod length (with the hint how to measure it), diameter, strikes per ignition, ignitions per week; length and diameter in steps of 0.1, exact to 0.01, every slider without restored form state', async () => {
    const sektion = lebensdauer(main(await rendern(fall.seite, fall.pfad)));
    const regler = tags(sektion, 'input').filter((i) => i.type === 'range');
    expect(regler.map((r) => r['data-regler'])).toEqual(Object.keys(DATEN.lebensdauer.regler));
    expect(
      regler.map((r) => text(elemente(sektion, 'label').find((l) => l.attribute.for === r.id)?.inhalt ?? '')),
    ).toEqual(soll.regler);
    expect(regler.map((r) => [r.min, r.max, r.step, r.value, r['data-genau'] ?? null])).toEqual([
      ['2', '20', '0.1', '6', '0.01'],
      ['4', '20', '0.1', '10', '0.01'],
      ['1', '30', '1', '5', null],
      ['1', '50', '1', '3', null],
    ]);
    for (const r of regler) expect(r.autocomplete, r.id).toBe('off');
    const tipp = elemente(sektion, 'p').filter((p) => p.attribute.id === 'ld-nutzbare_laenge_cm-tipp');
    expect(tipp.map((p) => text(p.inhalt))).toEqual([soll.tipp]);
    // slider and number field of the length name the hint
    const beschrieben = tags(sektion, 'input').filter((i) =>
      (i['aria-describedby'] ?? '').split(' ').includes(tipp[0].attribute.id),
    );
    expect(beschrieben.map((i) => i.id)).toEqual(['ld-nutzbare_laenge_cm', 'ld-nutzbare_laenge_cm-zahl']);
  });

  it('the result: the sentence and the tiles Züge, Zündungen, Dauer for the default values; volume and mass only in "So rechnet der Rechner"', async () => {
    const inhalt = main(await rendern(fall.seite, fall.pfad));
    const sektion = lebensdauer(inhalt);
    const e = lebensdauerStandard(DATEN);
    const p = lebensdauerParameter(DATEN);
    const anzeige = soll.anzeige(e, berechneLebensdauer(e, p), p);
    const satz = elemente(sektion, 'p').filter((x) => x.attribute['data-feld'] === 'satz');
    expect(satz.map((x) => text(x.inhalt))).toEqual([anzeige.satz]);
    const kacheln = elemente(teil(sektion, /<dl class="kacheln[^"]*">/, 'dl'), 'div').map((k) => ({
      dt: text(elemente(k.inhalt, 'dt')[0]?.inhalt ?? ''),
      feld: tags(k.inhalt, 'dd')[0]?.['data-feld'],
      wert: text(elemente(k.inhalt, 'dd')[0]?.inhalt ?? ''),
    }));
    expect(kacheln).toEqual([
      { dt: soll.kacheln[0], feld: 'zuege', wert: anzeige.felder.zuege },
      { dt: soll.kacheln[1], feld: 'zuendungen', wert: anzeige.felder.zuendungen },
      { dt: soll.kacheln[2], feld: 'dauer', wert: anzeige.felder.dauer },
    ]);
    const [formel] = elemente(sektion, 'details').map((b) => b.inhalt);
    const ohneBloecke = sektion.replace(/<details\b[\s\S]*?<\/details>/g, '');
    for (const feld of ['volumen_cm3', 'masse_g'] as const) {
      expect(ohneBloecke, `${feld} outside the blocks`).not.toContain(`data-feld="${feld}"`);
      const wert = elemente(formel, 'span').filter((x) => x.attribute['data-feld'] === feld);
      expect(
        wert.map((x) => text(x.inhalt)),
        feld,
      ).toEqual([anzeige.felder[feld]]);
    }
  });

  it('one visible note „Grobe Schätzung“ / "Rough estimate" in the result, the only place of what it says; nothing of the former calculator', async () => {
    const inhalt = main(await rendern(fall.seite, fall.pfad));
    const sektion = lebensdauer(inhalt);
    const ohneBloecke = sektion.replace(/<details\b[\s\S]*?<\/details>/g, '');
    const notizen = elemente(sektion, 'p').filter((p) => p.attribute.role === 'note');
    expect(notizen.map((p) => text(p.inhalt))).toEqual([soll.hinweis]);
    expect(ohneBloecke).toContain(notizen[0].inhalt);
    // in the result box, after the tiles and before the collapsed blocks (the order: first test of this block)
    expect(sektion.indexOf(notizen[0].inhalt)).toBeGreaterThan(sektion.indexOf('class="ergebnis"'));
    // the words of the note once on the whole page (each statement once)
    for (const wort of soll.einmal) expect(text(inhalt).split(wort).length - 1, `„${wort}“ on the page`).toBe(1);
    // nothing of the former calculator
    for (const muster of soll.alt) expect(text(sektion), `${muster}`).not.toMatch(muster);
    expect(sektion).not.toMatch(
      /data-parameter="griff_laenge_mm"|id="ld-laenge_mm|data-feld="(wochen|jahre|nutzbare_laenge_mm)"/,
    );
    expect(tags(sektion, 'div').filter((d) => /\bbox-warnung\b|\bvorlaeufig/.test(d.class ?? ''))).toEqual([]);
  });

  it('the parameters: wear 6 to 15 mg from the source with its link, density and rest diameter assumed, no handle length', async () => {
    const sektion = lebensdauer(main(await rendern(fall.seite, fall.pfad)));
    const [, parameter] = elemente(sektion, 'details').map((b) => b.inhalt);
    const zeilen = elemente(parameter, 'tr')
      .filter((z) => z.attribute['data-parameter'] !== undefined)
      .map((z) => ({
        key: z.attribute['data-parameter'],
        wert: text(elemente(z.inhalt, 'td')[0]?.inhalt ?? ''),
        html: z.inhalt,
      }));
    expect(zeilen.map((z) => [z.key, z.wert])).toEqual([
      ['abtrag_mg_pro_zug', soll.abtrag],
      ['dichte_g_cm3', '6 g/cm³'],
      ['rest_durchmesser_mm', '3 mm'],
    ]);
    const status = (html: string) => tags(html, 'span').find((x) => /\bstatus\b/.test(x.class ?? ''))?.class;
    expect(zeilen.map((z) => status(z.html))).toEqual([
      'status status-quelle',
      'status status-annahme',
      'status status-annahme',
    ]);
    expect(tags(zeilen[0].html, 'a').map((a) => a.href)).toEqual(['https://trueprepper.com/best-ferro-rod/']);
    expect(text(zeilen[0].html)).toContain(sprache === 'de' ? 'etwa 460 und 190 Schläge' : 'about 460 and 190 strikes');
  });

  it('a measured rod outside the range of a slider stops the build instead of being cut off silently', async () => {
    for (const [feld, wert] of [
      ['durchmesser_mm', 20.5],
      ['durchmesser_mm', 3.9],
      ['nutzbare_stablaenge_cm', 20.01],
      ['nutzbare_stablaenge_cm', 1.99],
    ] as const) {
      PRODUKTE.geaendert = produkteAusDateien().map((p) => {
        if (p.id === 'stab-bushmen-hardy-xl') p.data.messungen![feld] = wert;
        return p;
      });
      await expect(rendern(fall.seite, fall.pfad), `${feld} ${wert}`).rejects.toThrow(
        /stab-bushmen-hardy-xl.*outside the slider range/,
      );
    }
    // at the ends of the range it is built
    PRODUKTE.geaendert = produkteAusDateien().map((p) => {
      if (p.id === 'stab-bushmen-hardy-xl')
        Object.assign(p.data.messungen!, { durchmesser_mm: 20, nutzbare_stablaenge_cm: 2 });
      return p;
    });
    expect(await rendern(fall.seite, fall.pfad)).toContain('data-durchmesser_mm="20"');
  });
});

// --- The link to the cord calculator ---------------------------------------------------------------------------------

/** The article with the cord calculator and the anchor of its heading, written out (.claude/rules/rechner.md). */
const SCHNUR_ARTIKEL = 'verbindung-shockcord-worauf-achten';
const SCHNUR_ZIEL = `${seitenUrl(`blog/${SCHNUR_ARTIKEL}/`)}#rechner-schnur`;
/** Its English translation (docs/glossar.md), with the same anchor. */
const SCHNUR_ARTIKEL_EN = 'paracord-or-shock-cord';
const SCHNUR_ZIEL_EN = `${seitenUrl(`en/blog/${SCHNUR_ARTIKEL_EN}/`)}#rechner-schnur`;

describe('calculators page: link to the cord calculator in its article', () => {
  afterEach(() => {
    ENTWURF.ids = [];
  });

  it('German: one paragraph after both calculators links the cord calculator, its text with the title of the published article, which has the calculator', async () => {
    const artikel = sammlungAusDateien('blog').find((a) => a.id === SCHNUR_ARTIKEL);
    expect(artikel, SCHNUR_ARTIKEL).toBeDefined();
    expect(artikel!.data.draft, 'the article is published').toBe(false);
    // the mark as a paragraph of its own: there the article page sets the calculator with its heading #rechner-schnur
    expect(artikel!.body, 'mark of the cord calculator').toMatch(/^<!--[ \t]*rechner-schnur[ \t]*-->[ \t]*$/m);

    const inhalt = main(await rendern(Rechner, FALL.de.pfad));
    const zumArtikel = links(inhalt, FALL.de.pfad).filter((h) => h.split('#')[0] === SCHNUR_ZIEL.split('#')[0]);
    expect(zumArtikel, 'links to the article').toEqual([SCHNUR_ZIEL]);
    const absatz = elemente(inhalt, 'p').filter((p) => links(p.inhalt, FALL.de.pfad).includes(SCHNUR_ZIEL));
    expect(absatz, 'paragraph with the link').toHaveLength(1);
    const link = elemente(absatz[0].inhalt, 'a');
    expect(link, 'links in the paragraph').toHaveLength(1);
    expect(text(link[0].inhalt), 'text of the link').toContain(`„${artikel!.data.title}“`);
    // below both calculators: after the end of the last calculator section, outside every section
    const nachRechnern = inhalt.slice(inhalt.lastIndexOf('</section>'));
    expect(nachRechnern, 'after the calculators').toContain(absatz[0].inhalt);
  });

  it('German: is the article a draft, there is no paragraph and no link to it', async () => {
    ENTWURF.ids = [SCHNUR_ARTIKEL];
    const inhalt = main(await rendern(Rechner, FALL.de.pfad));
    expect(inhalt, 'link to the article').not.toContain(SCHNUR_ARTIKEL);
    expect(inhalt, 'anchor of the cord calculator').not.toContain('rechner-schnur');
    const titelDesArtikels = sammlungAusDateien('blog').find((a) => a.id === SCHNUR_ARTIKEL)!.data.title;
    expect(text(inhalt), 'title of the article').not.toContain(titelDesArtikels);
    // after the calculators only the paragraph on the set finder (2 January 2027), not even an empty one besides it
    expect(
      elemente(inhalt.slice(inhalt.lastIndexOf('</section>')), 'p').map((p) => genau(p.inhalt)),
      'paragraphs after the calculators',
    ).toEqual([SET_ABSATZ.de.text]);
  });

  it('English: one paragraph after both calculators links the cord calculator in the translation, its text with the English title; no German article', async () => {
    const artikel = sammlungAusDateien('blog-en').find((a) => a.id === SCHNUR_ARTIKEL_EN)!;
    expect(artikel, SCHNUR_ARTIKEL_EN).toBeDefined();
    expect([artikel.data.draft, (artikel.data as { original?: string }).original]).toEqual([false, SCHNUR_ARTIKEL]);
    expect(artikel.body, 'mark of the cord calculator').toMatch(/^<!--[ \t]*rechner-schnur[ \t]*-->[ \t]*$/m);

    const inhalt = main(await rendern(Calculators, FALL.en.pfad));
    const hrefs = links(inhalt, FALL.en.pfad);
    expect(
      hrefs.filter((h) => h.includes('#rechner-schnur')),
      'links to #rechner-schnur',
    ).toEqual([SCHNUR_ZIEL_EN]);
    expect(
      hrefs.filter((h) => new URL(h).pathname.startsWith(url('blog/'))),
      'links to German articles',
    ).toEqual([]);
    const absatz = elemente(inhalt, 'p').filter((p) => links(p.inhalt, FALL.en.pfad).includes(SCHNUR_ZIEL_EN));
    expect(absatz, 'paragraph with the link').toHaveLength(1);
    const link = elemente(absatz[0].inhalt, 'a');
    expect(link, 'links in the paragraph').toHaveLength(1);
    expect(text(link[0].inhalt), 'text of the link').toBe(`cord calculator in the article ‘${artikel.data.title}’`);
    expect(text(absatz[0].inhalt)).toBe(
      `How long does the cord need to be? The cord calculator in the article ‘${artikel.data.title}’ will tell you.`,
    );
    expect(inhalt.slice(inhalt.lastIndexOf('</section>')), 'after the calculators').toContain(absatz[0].inhalt);
  });

  it('English: is the translation a draft (with its original), there is no paragraph and no link to it', async () => {
    ENTWURF.ids = [SCHNUR_ARTIKEL];
    const inhalt = main(await rendern(Calculators, FALL.en.pfad));
    expect(inhalt, 'link to the article').not.toContain(SCHNUR_ARTIKEL_EN);
    expect(inhalt, 'anchor of the cord calculator').not.toContain('rechner-schnur');
    expect(
      elemente(inhalt.slice(inhalt.lastIndexOf('</section>')), 'p').map((p) => genau(p.inhalt)),
      'paragraphs after the calculators',
    ).toEqual([SET_ABSATZ.en.text]);
  });

  it.each(SPRACHEN)(
    '%s: the link to the cord calculator carries data-schnur-link, delivered with the anchor alone',
    async (sprache) => {
      const inhalt = main(await rendern(FALL[sprache].seite, FALL[sprache].pfad));
      expect(
        tags(inhalt, 'a')
          .filter((a) => 'data-schnur-link' in a)
          .map((a) => new URL(a.href, seitenUrl(FALL[sprache].pfad)).href),
      ).toEqual([sprache === 'de' ? SCHNUR_ZIEL : SCHNUR_ZIEL_EN]);
    },
  );
});

// --- The paragraph on the set finder and the article on buying (2 January 2027) -------------------------------------

/** Text of a piece of HTML as shown: tags dropped without a space, entities decoded, white space collapsed. */
const genau = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();

/** The paragraph, written out (German as the operator approved it, English as in docs/glossar.md), and its links. */
const SET_ABSATZ = {
  de: {
    text: 'Welches Set passt zu dir? Das zeigt der Set-Finder. Worauf du beim Kauf achtest, steht im Artikel Feuerstahl kaufen: Worauf du achten solltest.',
    ohneKauf: 'Welches Set passt zu dir? Das zeigt der Set-Finder.',
    links: [
      ['Set-Finder', 'set-finder/'],
      ['Feuerstahl kaufen: Worauf du achten solltest', 'blog/feuerstahl-worauf-achten/'],
    ],
    sammlung: 'blog',
    kauf: 'feuerstahl-worauf-achten',
    alt: [] as string[],
  },
  en: {
    text: 'Which set suits you? The set finder will show you. What to look for when buying is covered in the article Buying a ferro rod: what to look for.',
    ohneKauf: 'Which set suits you? The set finder will show you.',
    links: [
      ['set finder', 'en/set-finder/'],
      ['Buying a ferro rod: what to look for', 'en/blog/buying-a-ferro-rod/'],
    ],
    sammlung: 'blog-en',
    kauf: 'buying-a-ferro-rod',
    /** The earlier English wording (until 2 January 2027). */
    alt: ['What to look out for when buying', 'when buying is in the article'],
  },
} as const;

describe('calculators page: the paragraph on the set finder and the article on buying (operator, 2 January 2027)', () => {
  afterEach(() => {
    ENTWURF.ids = [];
  });

  /** The content of <main> of the rendered calculators page. */
  const inhaltVon = async (sprache: Sprache) => main(await rendern(FALL[sprache].seite, FALL[sprache].pfad));
  /** The paragraphs after the calculators in that content, as shown, each with its links (text, address). */
  const danach = (sprache: Sprache, inhalt: string) =>
    elemente(inhalt.slice(inhalt.lastIndexOf('</section>')), 'p').map((p) => ({
      text: genau(p.inhalt),
      links: elemente(p.inhalt, 'a').map((a) => [
        genau(a.inhalt),
        new URL(a.attribute.href, seitenUrl(FALL[sprache].pfad)).href,
      ]),
    }));

  it.each(SPRACHEN)(
    '%s: the last paragraph of the page, after the one on the cord calculator, word for word, with its two links; the title that of the article',
    async (sprache) => {
      const soll = SET_ABSATZ[sprache];
      const artikel = sammlungAusDateien(soll.sammlung).find((a) => a.id === soll.kauf);
      expect([artikel?.data.title, artikel?.data.draft], 'the article on buying, published').toEqual([
        soll.links[1][0],
        false,
      ]);
      const inhalt = await inhaltVon(sprache);
      const absaetze = danach(sprache, inhalt);
      expect(absaetze.map((a) => a.text)).toHaveLength(2);
      expect(
        absaetze[0].links.map(([, h]) => h),
        'first the paragraph on the cord calculator',
      ).toEqual([sprache === 'de' ? SCHNUR_ZIEL : SCHNUR_ZIEL_EN]);
      expect(absaetze[1]).toEqual({ text: soll.text, links: soll.links.map(([t, p]) => [t, seitenUrl(p)]) });
      for (const alt of soll.alt) expect(genau(inhalt), 'the earlier wording').not.toContain(alt);
    },
  );

  it.each(SPRACHEN)(
    '%s: is the article on buying a draft, the second sentence and its link go, the first stays',
    async (sprache) => {
      ENTWURF.ids = ['feuerstahl-worauf-achten'];
      const soll = SET_ABSATZ[sprache];
      const inhalt = await inhaltVon(sprache);
      expect(danach(sprache, inhalt).at(-1)).toEqual({
        text: soll.ohneKauf,
        links: [[soll.links[0][0], seitenUrl(soll.links[0][1])]],
      });
      expect(inhalt, 'a link to the article on buying').not.toContain(url(soll.links[1][1]));
    },
  );
});

// --- The comparison page ---------------------------------------------------------------------------------------------

describe.each(SPRACHEN)('comparison page (%s)', (sprache) => {
  const fall = FALL[sprache];
  const { pfad, anker } = fall.vergleich;
  // As before the calculators offered the measured rods: without products, so the page has no set cards (with their
  // collapsible blocks) and only the pointer is left to check.
  beforeEach(() => {
    PRODUKTE.geaendert = [];
  });
  afterEach(() => {
    PRODUKTE.geaendert = undefined;
  });

  it('keeps its title and its breadcrumbs with the name of the menu; its only H1 and the WebPage name the subject (26 December 2026)', async () => {
    const html = await rendern(fall.vergleich.seite, pfad);
    kopfPruefen(html, sprache, {
      pfad,
      lang: fall.lang,
      kopf: SEITENKOPF.vergleichstest[sprache],
      krumen: fall.vergleich.krumen,
    });
  });

  it(`keeps the section of the old anchor with its H2 as a short pointer to the calculators page, the old anchors of the calculators as empty spans at its start, and has no calculator any more`, async () => {
    const html = await rendern(fall.vergleich.seite, pfad);
    const inhalt = main(html);
    expect(inhalt.match(new RegExp(`\\sid="${anker}"`, 'g')), `id="${anker}"`).toHaveLength(1);
    const abschnitt = teil(inhalt, new RegExp(`<section\\b[^>]*\\sid="${anker}"[^>]*>`), 'section');
    const [kopf] = tags(abschnitt, 'section');
    const h2 = ueberschriften(abschnitt);
    expect(h2).toEqual([{ ebene: 2, text: fall.vergleich.titel, id: kopf['aria-labelledby'] }]);
    // Only the calculators page: the age calculator for children and teenagers on "Nach dem Feuerkurs" the page links
    // once, above the set cards (with the real measurements: messdaten.test.ts), not here.
    expect(links(abschnitt, pfad)).toEqual([absoluteUrl(fall.pfad)]);
    expect(links(abschnitt, pfad), 'no link to the age calculator here').not.toContain(
      absoluteUrl(fall.vergleich.altersrechner),
    );

    // The old anchors of the calculators stay, once each on the page: an empty span each at the start of this section,
    // before its H2, so that bookmarks land at the pointer (that they do in the browser: vergleichstest.spec.ts).
    for (const r of fall.rechner) {
      expect(inhalt.match(new RegExp(`\\sid="${r.id}"`, 'g')), `id="${r.id}"`).toHaveLength(1);
    }
    const anfang = abschnitt.slice(0, abschnitt.search(/<h2\b/));
    expect(elemente(anfang, 'span').map((s) => ({ ...s.attribute, inhalt: s.inhalt }))).toEqual(
      fall.rechner.map((r) => ({ id: r.id, inhalt: '' })),
    );
    expect(text(anfang), 'text before the H2').toBe('');

    // No calculator: no box, no slider or number field, no collapsible block, no heading of a calculator.
    expect(tags(inhalt, 'section').filter((s) => s['data-rechner'] !== undefined)).toEqual([]);
    expect(tags(inhalt, 'input')).toEqual([]);
    expect(tags(inhalt, 'details')).toEqual([]);
    for (const r of fall.rechner) expect(text(inhalt), r.titel).not.toContain(r.titel);
    for (const t of fall.aufklapp) expect(text(inhalt), t).not.toContain(t);
  });
});

// --- Links from other pages ------------------------------------------------------------------------------------------

describe('404 page', () => {
  it('lists the calculators page with a link', async () => {
    const inhalt = main(await rendern(NichtGefunden, 'seite-gibt-es-nicht/'));
    const eintraege = elemente(inhalt, 'li').map((li) => ({ text: text(li.inhalt), links: tags(li.inhalt, 'a') }));
    const rechner = eintraege.filter((e) => e.links.some((a) => a.href === url(FALL.de.pfad)));
    expect(rechner).toEqual([{ text: expect.stringMatching(/^Rechner\b/), links: [{ href: url(FALL.de.pfad) }] }]);
  });
});

describe('llms.txt', () => {
  it('names the calculators page in the list of pages, and not the anchor on the comparison page', async () => {
    const zeilen = (await (await llmsTxt({} as Parameters<typeof llmsTxt>[0])).text()).split('\n');
    const ziel = absoluteUrl(FALL.de.pfad);
    expect(zeilen.filter((z) => z.startsWith('- [Rechner]') && z.includes(`](${ziel})`))).toHaveLength(1);
    const alt = absoluteUrl(`${FALL.de.vergleich.pfad}#${FALL.de.vergleich.anker}`);
    expect(zeilen.filter((z) => z.includes(alt))).toEqual([]);
  });
});
