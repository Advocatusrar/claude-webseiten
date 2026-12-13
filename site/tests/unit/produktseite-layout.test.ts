// The product page as rendered (src/layouts/Produktseite.astro, commit a0328d3 and the redesign after it), with the
// real product files and texts and with changed fixtures (astro:content mocked with the source files; the Markdown
// body of the text as a stub paragraph):
// - the manufacturer's specifications as cards (label, value, optional small note); the manufacturer's note on the rod
//   diameter (product text field `hersteller.durchmesser_hinweis`) is the note of the card "Durchmesser" / "Diameter"
//   and stands once on the page, not in the source line; the row "Durchmesser" of my own measurements (the same
//   12,7 mm, measured, in a definition list) has no note; without a manufacturer diameter of the rod (no
//   `herstellerangaben.durchmesser_mm`) there is no card for the diameter and the note is nowhere on the page; without
//   the note in the text the card holds label and value alone;
// - strengths and weaknesses (fields `vorteile`, `nachteile`, each optional, empty by default): a card per list that
//   has points, headed "Stärken" / "Schwächen", a point per item with an icon hidden from assistive technology; no
//   block at all without points; a link written as [text](address) becomes a link with that text and address, and
//   nothing else does (brackets without an address, round brackets, characters of HTML stay text); the operator's text
//   (the body) stands under "Ausführlich" in a details element that is closed, with or without points; the schema
//   refuses an empty point.
// The delivered page (real texts, layout, keyboard, axe): tests/e2e/produktseite.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import ProduktseiteEn from '../../src/pages/en/comparison/forest-fundamentals-beast-8.astro';
import ProduktseiteDe from '../../src/pages/vergleichstest/forest-fundamentals-beast-8-zoll.astro';
import { collections } from '../../src/content.config';
import { url } from '../../src/lib/url';
import { produkttexteAusQuellen } from '../e2e/produktquellen';
import { entitaeten } from '../e2e/ich-form';
import { produkteAusDateien, produkttexteAusDateien, type Produkttextsammlung } from './produktquellen';

type Sprache = 'de' | 'en';

/** What the mocked collections give: the source files, or what a test sets (reset after each test). */
const stand = vi.hoisted(() => ({
  produkte: undefined as readonly unknown[] | undefined,
  texte: {} as Partial<Record<'produkttexte' | 'produkttexte-en', readonly unknown[]>>,
}));

vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  const { sammlungAusDateien: ausDateien } = await import('./sammlungen');
  const { createComponent: komponente, render: html } = await import('astro/runtime/server/index.js');
  const Inhalt = komponente(() => html`<p>Text des Betreibers.</p>`);
  const sammlung = (name: string): readonly unknown[] =>
    name === 'blog' || name === 'blog-en'
      ? ausDateien(name)
      : name === 'produkte'
        ? (stand.produkte ?? produkteAusDateien())
        : name === 'produkttexte' || name === 'produkttexte-en'
          ? (stand.texte[name] ?? produkttexteAusDateien(name))
          : [];
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) =>
      sammlung(name).filter((e) => !filter || filter(e)),
    getEntry: async (name: string, id: string) => sammlung(name).find((e) => (e as { id: string }).id === id),
    render: async () => ({ Content: Inhalt, headings: [], remarkPluginFrontmatter: {} }),
  };
});

afterEach(() => {
  stand.produkte = undefined;
  stand.texte = {};
});

const SITE_URL = 'https://www.example.org';
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
});

/** The pages, their product text (collection, id) and the words of the page, written out. */
const SEITE = {
  de: {
    komponente: ProduktseiteDe,
    pfad: 'vergleichstest/forest-fundamentals-beast-8-zoll/',
    sammlung: 'produkttexte',
    text: 'forest-fundamentals-beast-8-zoll',
    durchmesser: 'Durchmesser',
    wert: '12,7 mm',
    hinweis: 'Der Hersteller nennt den Wert als Breite (W) des Stabs.',
    staerken: 'Stärken',
    schwaechen: 'Schwächen',
    ausfuehrlich: 'Ausführlich',
  },
  en: {
    komponente: ProduktseiteEn,
    pfad: 'en/comparison/forest-fundamentals-beast-8/',
    sammlung: 'produkttexte-en',
    text: 'forest-fundamentals-beast-8',
    durchmesser: 'Diameter',
    wert: '12.7 mm',
    hinweis: 'The manufacturer gives the value as the width (W) of the rod.',
    staerken: 'Strengths',
    schwaechen: 'Weaknesses',
    ausfuehrlich: 'In detail',
  },
} as const;
const ROD = 'stab-forest-fundamentals-beast-8-zoll';

/** The text of an HTML fragment: tags removed, character references decoded, white space collapsed. */
const text = (fragment: string) =>
  entitaeten(fragment.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
/** The same, but tags removed without a space, so that a missing space between text and link shows. */
const rein = (fragment: string) =>
  entitaeten(fragment.replace(/<[^>]+>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();
/** The inner HTML of the first element with exactly this class (attribute class="…" as Astro writes it), or null. */
const element = (html: string, tag: string, klasse: string) =>
  html.match(new RegExp(`<${tag}\\b[^>]*\\bclass="${klasse}"[^>]*>([\\s\\S]*?)</${tag}>`))?.[1] ?? null;

type Komponente = Parameters<AstroContainer['renderToString']>[0];

/** The page as rendered: the manufacturer cards, the rows of the definition lists, the source line, the whole text. */
async function seite(sprache: Sprache) {
  const s = SEITE[sprache];
  const html = await container.renderToString(s.komponente as Komponente, {
    request: new Request(new URL(url(s.pfad), SITE_URL)),
  });
  const karten = [...html.matchAll(/<li\b[^>]*\bclass="karte"[^>]*>([\s\S]*?)<\/li>/g)].map(([, li]) => {
    const notiz = element(li, 'small', 'karte-notiz');
    return {
      label: text(element(li, 'span', 'karte-label') ?? ''),
      wert: text(element(li, 'span', 'karte-wert') ?? ''),
      notiz: notiz === null ? null : text(notiz),
    };
  });
  const reihen = [...html.matchAll(/<dt\b[^>]*>([\s\S]*?)<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/g)].map(([, dt, dd]) => [
    text(dt),
    text(dd),
  ]);
  const absaetze = [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(([, p]) => text(p));
  const main = text(html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? '');
  // the section "Eigenschaften und Einschränkungen": its cards of points, its details elements
  const abschnitt = html.match(/<section\b[^>]*aria-labelledby="eigenschaften"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? '';
  const eigenschaften = {
    block: /\bclass="staerken-schwaechen"/.test(abschnitt),
    karten: [...abschnitt.matchAll(/<div\b[^>]*\bclass="karte-eig\b[^"]*"[^>]*>([\s\S]*?)<\/ul>/g)].map(([, k]) => ({
      titel: text(k.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/)?.[1] ?? ''),
      punkte: [...k.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(([, li]) => ({
        text: rein(li),
        links: [...li.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(([, href, t]) => [
          entitaeten(href),
          rein(t),
        ]),
        // every element of the point, by tag name, and the icons that assistive technology does not see
        tags: [...li.matchAll(/<([a-z][a-z0-9]*)\b/g)].map(([, t]) => t),
        icons: [...li.matchAll(/<svg\b[^>]*>/g)].map(([svg]) => /\baria-hidden="true"/.test(svg)),
      })),
    })),
    details: [...abschnitt.matchAll(/<details\b([^>]*)>([\s\S]*?)<\/details>/g)].map(([, attr, d]) => ({
      offen: /\bopen\b/.test(attr),
      titel: text(d.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/)?.[1] ?? ''),
      inhalt: text(d.replace(/<summary\b[\s\S]*?<\/summary>/, '')),
    })),
    text: text(abschnitt),
    html: abschnitt,
  };
  return { karten, reihen, quellzeile: absaetze.filter((p) => /^(?:Quelle|Source):/.test(p)), main, eigenschaften };
}

/** Occurrences of a text in another. */
const anzahl = (inhalt: string, teil: string) => inhalt.split(teil).length - 1;

/** The product texts of a language, the strengths and weaknesses of the page's text set (undefined: an empty list). */
function mitPunkten(sprache: Sprache, vorteile: string[] | undefined, nachteile: string[] | undefined) {
  const s = SEITE[sprache];
  const texte = produkttexteAusDateien(s.sammlung as Produkttextsammlung);
  const t = texte.find((x) => x.id === s.text)! as unknown as { data: Record<string, unknown> };
  expect(t.data.vorteile, 'the real text has strengths (control)').not.toEqual([]);
  // a missing field is an empty list (the schema's default, tested below)
  t.data.vorteile = vorteile ?? [];
  t.data.nachteile = nachteile ?? [];
  stand.texte = { [s.sammlung]: texte };
}

describe.each(['de', 'en'] as const)('manufacturer cards and the note on the rod diameter (%s)', (sprache) => {
  const s = SEITE[sprache];

  it('the real data: the note once, in the card of the diameter, not in the source line nor in my measurements', async () => {
    const { karten, reihen, quellzeile, main } = await seite(sprache);
    expect(karten.length, 'cards (control)').toBeGreaterThan(2);
    expect(karten.filter((k) => k.label === s.durchmesser)).toEqual([
      { label: s.durchmesser, wert: s.wert, notiz: s.hinweis },
    ]);
    expect(
      reihen.filter(([dt]) => dt === s.durchmesser),
      'my measurement, without the note',
    ).toEqual([[s.durchmesser, s.wert]]);
    expect(anzahl(main, s.hinweis), 'the note on the page').toBe(1);
    expect(quellzeile, 'the source line').toHaveLength(1);
    expect(quellzeile[0]).not.toContain(s.hinweis);
  });

  it('without a manufacturer diameter of the rod: no card for the diameter, the note nowhere', async () => {
    const produkte = produkteAusDateien();
    const stab = produkte.find((p) => p.id === ROD)!;
    expect(stab.data.herstellerangaben.durchmesser_mm, 'the rod has a manufacturer diameter (control)').toBe(12.7);
    delete stab.data.herstellerangaben.durchmesser_mm;
    stand.produkte = produkte;
    const { karten, reihen, quellzeile, main } = await seite(sprache);
    expect(karten.length, 'the other cards (control)').toBeGreaterThan(2);
    expect(karten.filter((k) => k.label === s.durchmesser)).toEqual([]);
    expect(
      reihen.filter(([dt]) => dt === s.durchmesser),
      'only my measurement',
    ).toEqual([[s.durchmesser, s.wert]]);
    expect(anzahl(main, s.hinweis), 'the note on the page').toBe(0);
    expect(quellzeile, 'the source line (control)').toHaveLength(1);
  });

  it('without the note in the text: the card of the diameter holds label and value alone', async () => {
    const texte = produkttexteAusDateien(s.sammlung as Produkttextsammlung);
    const t = texte.find((x) => x.id === s.text)! as unknown as { data: { hersteller: Record<string, unknown> } };
    expect(t.data.hersteller.durchmesser_hinweis, 'the text has the note (control)').toBe(s.hinweis);
    delete t.data.hersteller.durchmesser_hinweis;
    stand.texte = { [s.sammlung]: texte };
    const { karten, main } = await seite(sprache);
    expect(karten.filter((k) => k.label === s.durchmesser)).toEqual([
      { label: s.durchmesser, wert: s.wert, notiz: null },
    ]);
    expect(anzahl(main, s.hinweis)).toBe(0);
  });
});

describe('strengths and weaknesses', () => {
  /** A point with its links as the page has to show it: [text](address) gives the text, as a link to the address. */
  const erwartet = (punkt: string) => ({
    text: punkt.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1'),
    links: [...punkt.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(([, t, href]) => [href, t]),
  });

  it.each(['de', 'en'] as const)(
    'the real texts (%s): two cards, headed, with the points of the text in order, every icon hidden; details closed',
    async (sprache) => {
      const s = SEITE[sprache];
      const daten = produkttexteAusDateien(s.sammlung as Produkttextsammlung).find((x) => x.id === s.text)!
        .data as unknown as { vorteile: string[]; nachteile: string[] };
      const { eigenschaften: e } = await seite(sprache);
      expect(e.block).toBe(true);
      expect(
        e.karten.map((k) => ({
          titel: k.titel,
          punkte: k.punkte.map((p) => ({ text: p.text, links: p.links })),
          icons: k.punkte.map((p) => p.icons),
        })),
      ).toEqual([
        { titel: s.staerken, punkte: daten.vorteile.map(erwartet), icons: daten.vorteile.map(() => [true]) },
        { titel: s.schwaechen, punkte: daten.nachteile.map(erwartet), icons: daten.nachteile.map(() => [true]) },
      ]);
      expect(
        e.karten.flatMap((k) => k.punkte).filter((p) => p.links.length > 0).length,
        'a point with a link (control)',
      ).toBeGreaterThan(0);
      expect(e.details).toEqual([{ offen: false, titel: s.ausfuehrlich, inhalt: 'Text des Betreibers.' }]);
    },
  );

  it.each([
    ['only strengths', ['Erster Vorteil', 'Zweiter Vorteil'], undefined, ['Stärken']],
    ['only weaknesses', undefined, ['Ein Nachteil'], ['Schwächen']],
  ] as const)('%s: one card, the other heading nowhere', async (_fall, vorteile, nachteile, titel) => {
    mitPunkten('de', vorteile ? [...vorteile] : undefined, nachteile ? [...nachteile] : undefined);
    const { eigenschaften: e } = await seite('de');
    expect(e.block).toBe(true);
    expect(e.karten.map((k) => [k.titel, k.punkte.map((p) => p.text)])).toEqual([
      [titel[0], [...(vorteile ?? nachteile ?? [])]],
    ]);
    const andere = titel[0] === 'Stärken' ? 'Schwächen' : 'Stärken';
    expect(anzahl(e.text, andere), `"${andere}" in the section`).toBe(0);
    expect(e.details.map((d) => [d.offen, d.titel, d.inhalt])).toEqual([
      [false, 'Ausführlich', 'Text des Betreibers.'],
    ]);
  });

  it('no points at all: no block, no heading of one, the operator text under the closed details all the same', async () => {
    mitPunkten('de', undefined, undefined);
    const { eigenschaften: e } = await seite('de');
    expect(e.text, 'the section (control)').toContain('Eigenschaften und Einschränkungen');
    expect(e.block).toBe(false);
    expect(e.karten).toEqual([]);
    expect(/<svg\b/.test(e.html), 'an icon').toBe(false);
    expect(anzahl(e.text, 'Stärken') + anzahl(e.text, 'Schwächen')).toBe(0);
    expect(e.details.map((d) => [d.offen, d.titel, d.inhalt])).toEqual([
      [false, 'Ausführlich', 'Text des Betreibers.'],
    ]);
  });

  it('links in a point: [text](address) becomes a link, with the spaces around it; nothing else does', async () => {
    const punkte = [
      '[Anfang](../a/) Mitte [zwei](../b/#x) Ende',
      'Text (mit Klammer) und [eckig] ohne Link, [auch] (nicht)',
      'Zeichen a < b & "c" <b>fett</b>',
      'nur am Ende [Link](../c/)',
    ];
    mitPunkten('de', punkte, ['Kein Link hier']);
    const { eigenschaften: e } = await seite('de');
    expect(e.karten.map((k) => k.punkte.map((p) => ({ text: p.text, links: p.links })))).toEqual([
      [
        {
          text: 'Anfang Mitte zwei Ende',
          links: [
            ['../a/', 'Anfang'],
            ['../b/#x', 'zwei'],
          ],
        },
        { text: punkte[1], links: [] },
        { text: punkte[2], links: [] },
        { text: 'nur am Ende Link', links: [['../c/', 'Link']] },
      ],
      [{ text: 'Kein Link hier', links: [] }],
    ]);
    // the characters of HTML are text, not an element: only the icon, its path, the span and the links
    expect(e.karten[0]!.punkte.map((p) => p.tags)).toEqual([
      ['svg', 'path', 'span', 'a', 'a'],
      ['svg', 'path', 'span'],
      ['svg', 'path', 'span'],
      ['svg', 'path', 'span', 'a'],
    ]);
  });

  it('the schema: a missing list is empty, an empty point is refused', () => {
    const schema = collections.produkttexte.schema as unknown as {
      safeParse: (w: unknown) => { success: boolean; data?: { vorteile: string[]; nachteile: string[] } };
    };
    const quelle = produkttexteAusQuellen('de').find((t) => t.id === SEITE.de.text)!;
    const ohne = { ...quelle.daten };
    delete ohne.vorteile;
    delete ohne.nachteile;
    const ergebnis = schema.safeParse(ohne);
    expect(ergebnis.success).toBe(true);
    expect([ergebnis.data!.vorteile, ergebnis.data!.nachteile]).toEqual([[], []]);
    expect(schema.safeParse({ ...quelle.daten, vorteile: ['Gut', '  '] }).success, 'an empty strength').toBe(false);
    expect(schema.safeParse({ ...quelle.daten, nachteile: [''] }).success, 'an empty weakness').toBe(false);
  });
});
