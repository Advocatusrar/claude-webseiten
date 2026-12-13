// The manufacturer's note on the rod diameter of a product page (src/layouts/Produktseite.astro, product text field
// `hersteller.durchmesser_hinweis`, commit a0328d3), rendered with the real product files and texts and with changed
// fixtures (astro:content mocked with the source files; the Markdown body of the text as a stub paragraph):
// - with the real data the note stands once on the page, in the manufacturer row "Durchmesser" / "Diameter" right after
//   the value and a space ("12,7 mm Der Hersteller nennt …"), and not in the source line; the row "Durchmesser" of my
//   own measurements (the same 12,7 mm, measured) comes first and has no note;
// - without a manufacturer diameter of the rod (no `herstellerangaben.durchmesser_mm`) there is no manufacturer row for
//   the diameter (only the one of my measurements) and the note is nowhere on the page, also not in the source line;
// - without the note in the text the manufacturer row holds the value alone.
// The delivered page: tests/e2e/produktseite.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import ProduktseiteEn from '../../src/pages/en/comparison/forest-fundamentals-beast-8.astro';
import ProduktseiteDe from '../../src/pages/vergleichstest/forest-fundamentals-beast-8-zoll.astro';
import { url } from '../../src/lib/url';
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

/** The pages, their product text (collection, id) and the label of the diameter row, written out. */
const SEITE = {
  de: {
    komponente: ProduktseiteDe,
    pfad: 'vergleichstest/forest-fundamentals-beast-8-zoll/',
    sammlung: 'produkttexte',
    text: 'forest-fundamentals-beast-8-zoll',
    durchmesser: 'Durchmesser',
    wert: '12,7 mm',
    hinweis: 'Der Hersteller nennt den Wert als Breite (W) des Stabs.',
  },
  en: {
    komponente: ProduktseiteEn,
    pfad: 'en/comparison/forest-fundamentals-beast-8/',
    sammlung: 'produkttexte-en',
    text: 'forest-fundamentals-beast-8',
    durchmesser: 'Diameter',
    wert: '12.7 mm',
    hinweis: 'The manufacturer gives the value as the width (W) of the rod.',
  },
} as const;
const ROD = 'stab-forest-fundamentals-beast-8-zoll';

/** The text of an HTML fragment: tags removed, character references decoded, white space collapsed. */
const text = (fragment: string) =>
  entitaeten(fragment.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();

type Komponente = Parameters<AstroContainer['renderToString']>[0];

/** The page as rendered: every row of a definition list (term, value as text), the source line, the whole text. */
async function seite(sprache: Sprache) {
  const s = SEITE[sprache];
  const html = await container.renderToString(s.komponente as Komponente, {
    request: new Request(new URL(url(s.pfad), SITE_URL)),
  });
  const reihen = [...html.matchAll(/<dt\b[^>]*>([\s\S]*?)<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/g)].map(([, dt, dd]) => [
    text(dt),
    text(dd),
  ]);
  const absaetze = [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(([, p]) => text(p));
  const main = text(html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? '');
  return { reihen, quellzeile: absaetze.filter((p) => /^(?:Quelle|Source):/.test(p)), main };
}

/** Occurrences of a text in another. */
const anzahl = (inhalt: string, teil: string) => inhalt.split(teil).length - 1;

describe.each(['de', 'en'] as const)('manufacturer note on the rod diameter (%s)', (sprache) => {
  const s = SEITE[sprache];

  it('the real data: the note once, right after the diameter value and a space, not in the source line', async () => {
    const { reihen, quellzeile, main } = await seite(sprache);
    // my measurement, then the manufacturer's value with the note
    expect(reihen.filter(([dt]) => dt === s.durchmesser)).toEqual([
      [s.durchmesser, s.wert],
      [s.durchmesser, `${s.wert} ${s.hinweis}`],
    ]);
    expect(anzahl(main, s.hinweis), 'the note on the page').toBe(1);
    expect(quellzeile.length, 'the source line (control)').toBeGreaterThan(0);
    expect(quellzeile.filter((p) => p.includes(s.hinweis))).toEqual([]);
  });

  it('without a manufacturer diameter of the rod: no manufacturer row for the diameter, the note nowhere', async () => {
    const produkte = produkteAusDateien();
    const stab = produkte.find((p) => p.id === ROD)!;
    expect(stab.data.herstellerangaben.durchmesser_mm, 'the rod has a manufacturer diameter (control)').toBe(12.7);
    delete stab.data.herstellerangaben.durchmesser_mm;
    stand.produkte = produkte;
    const { reihen, quellzeile, main } = await seite(sprache);
    expect(
      reihen.filter(([dt]) => dt === s.durchmesser),
      'only my measurement',
    ).toEqual([[s.durchmesser, s.wert]]);
    expect(anzahl(main, s.hinweis), 'the note on the page').toBe(0);
    expect(quellzeile.length, 'the source line (control)').toBeGreaterThan(0);
  });

  it('without the note in the text: the manufacturer row of the diameter holds the value alone', async () => {
    const texte = produkttexteAusDateien(s.sammlung as Produkttextsammlung);
    const t = texte.find((x) => x.id === s.text)! as unknown as { data: { hersteller: Record<string, unknown> } };
    expect(t.data.hersteller.durchmesser_hinweis, 'the text has the note (control)').toBe(s.hinweis);
    delete t.data.hersteller.durchmesser_hinweis;
    stand.texte = { [s.sammlung]: texte };
    const { reihen, main } = await seite(sprache);
    expect(reihen.filter(([dt]) => dt === s.durchmesser)).toEqual([
      [s.durchmesser, s.wert],
      [s.durchmesser, s.wert],
    ]);
    expect(anzahl(main, s.hinweis)).toBe(0);
  });
});
