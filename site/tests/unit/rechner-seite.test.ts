// The calculators on a page of their own, /rechner/ and /en/calculators/ (docs/spec-englisch.md, change 1.4), rendered
// with the Astro container in German and English.
// - The page: one H1, a title and a description of its own (not those of the comparison page), canonical, breadcrumbs
//   Start › Rechner / Home › Calculators with the matching BreadcrumbList, a WebPage in JSON-LD, hreflang de, en and
//   x-default and the language switcher. Which entry of the main navigation is current is checked in kopf-fuss.test.ts.
// - Both calculators, each a section labelled by its H2 with the id rechner-lebensdauer or rechner-alter, the same in
//   both languages (texts link to them), and the headings below the only H1 without a skipped level.
// - "So rechnet der Rechner" and "Parameter" (English "How the calculator works", "Parameters") are collapsible blocks
//   (details class="aufklapp"), closed as delivered (no open attribute), each with its summary first, whose text is an H3
//   (class aufklapp-titel) and nothing else: the formula and the table of the fixed parameters. No formula and no table
//   stands outside them. The age calculator on this page covers only ages from 18 since 18 December 2026 (one group), so
//   it has no block "Alle Altersgruppen" and no table (that block stands on "Nach dem Feuerkurs"). That
//   they open by click and keyboard without JavaScript is checked in tests/e2e/rechner-seite.spec.ts.
// - The lifetime calculator calls the length it works with „Nutzbare Stablänge“ / "Usable rod length" (the term of its
//   value and the formula), the name of the test method and the comparison, and no longer „Nutzbare Länge“ / "Usable
//   length" (operator's decision of 22 December 2026).
// - The comparison page keeps the section #rechner / #calculators with its H2 as a short pointer with a link to the new
//   page, and the old anchors rechner-lebensdauer and rechner-alter as one empty span each at its start, before the
//   H2; it has no calculator any more. The age calculator for children on "Nach dem Feuerkurs" it links above the set
//   cards (since 18 December 2026, messdaten.test.ts), not in that section.
// - The 404 page lists the calculators page; llms.txt names it and no longer the anchor on the comparison page.
// The addresses are those of docs/spec-englisch.md, item 2, written out. The delivered pages (layout, axe, sitemap,
// hreflang of every pair) are checked by tests/e2e/seiten.spec.ts and sprachen.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it, vi } from 'vitest';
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
import { tags } from '../e2e/sprachen';

/**
 * getCollection() in vitest reads a stale or missing data store (tests/unit/sammlungen.ts): the articles come from their
 * source files (the age calculator links an article for left-handers if one is published), no products.
 */
vi.mock('astro:content', async (original) => {
  const { sammlungAusDateien } = await import('./sammlungen');
  return {
    ...(await original<typeof import('astro:content')>()),
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: unknown[] = name === 'blog' || name === 'blog-en' ? sammlungAusDateien(name) : [];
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
    /** The comparison page; `altersrechner`: the age calculator for children and teenagers it links once. */
    vergleich: { seite: Komponente; pfad: string; anker: string; titel: string; altersrechner: string };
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

// --- The page of its own ---------------------------------------------------------------------------------------------

describe.each(SPRACHEN)('calculators page (%s)', (sprache) => {
  const fall = FALL[sprache];
  const { pfad } = fall;

  it('has its own title and description, canonical, breadcrumbs and JSON-LD WebPage with BreadcrumbList', async () => {
    const html = await rendern(fall.seite, pfad);
    const vergleich = await rendern(fall.vergleich.seite, fall.vergleich.pfad);

    expect(tags(html, 'html')[0].lang).toBe(fall.lang);
    expect(titel(html)).toMatch(new RegExp(`^\\S.* \\| ${woertlich(SEITENNAMEN[sprache])}$`));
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

    const h1 = elemente(html, 'h1');
    expect(h1, 'H1 of the page').toHaveLength(1);
    expect(text(h1[0].inhalt)).toBe(fall.krumen.at(-1)![0]);
    const ld = jsonLd(html);
    expect(ld.filter((x) => x['@type'] === 'WebPage')).toEqual([
      expect.objectContaining({ name: text(h1[0].inhalt), url: absoluteUrl(pfad), inLanguage: fall.lang, description }),
    ]);
    const liste = ld.filter((x) => x['@type'] === 'BreadcrumbList');
    expect(liste).toHaveLength(1);
    expect(liste[0].itemListElement).toEqual(
      fall.krumen.map(([name, p], i) => expect.objectContaining({ position: i + 1, name, item: absoluteUrl(p) })),
    );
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
    expect(alle[0], 'first heading of <main>').toEqual({ ebene: 1, text: fall.krumen.at(-1)![0] });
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

  it('calls the length it works with the usable rod length, as the test method and the comparison do: the term of its value, the first step of the formula; no "nutzbare Länge" / "usable length" alone', async () => {
    const sektion =
      elemente(main(await rendern(fall.seite, pfad)), 'section').find(
        (s) => s.attribute['data-rechner'] === 'lebensdauer',
      )?.inhalt ?? '';
    expect(sektion, 'the lifetime calculator').not.toBe('');
    const name = STABLAENGE[sprache];
    // The term in front of the value of the field nutzbare_laenge_mm.
    const begriffe = [...sektion.matchAll(/<dt\b[^>]*>([\s\S]*?)<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/g)]
      .filter((m) => /data-feld="nutzbare_laenge_mm"/.test(m[2]))
      .map((m) => text(m[1]));
    expect(begriffe, 'term of the usable length in the result').toEqual([name]);
    const formel = elemente(sektion, 'ol').find((o) => o.attribute.class === 'formel')?.inhalt ?? '';
    expect(text(elemente(formel, 'li')[0]?.inhalt ?? ''), 'first step of the formula').toMatch(
      new RegExp(`^${woertlich(name)} in mm = `),
    );
    // The former name, anywhere in the calculator; "Nicht nutzbare Länge im Griff" / "Unusable length inside the handle"
    // is the parameter of the handle and stays.
    const alt = sprache === 'de' ? /(?<!nicht )(?<!\p{L})nutzbaren? Länge/giu : /(?<!\p{L})usable length/giu;
    expect(text(sektion).match(alt), 'the former name').toBeNull();
    expect(text(sektion).match(new RegExp(woertlich(name), 'gi'))?.length, `„${name}“`).toBeGreaterThanOrEqual(4);
  });
});

// --- The comparison page ---------------------------------------------------------------------------------------------

describe.each(SPRACHEN)('comparison page (%s)', (sprache) => {
  const fall = FALL[sprache];
  const { pfad, anker } = fall.vergleich;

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
