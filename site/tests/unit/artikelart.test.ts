// The label of an article (src/lib/artikelart.ts, 5 December 2026): "Mit eigenen Testergebnissen" / "With my own test
// results" only for an article with results of my own ignition tests (`testbasiert`), "Mit eigenen Messungen" / "With
// my own measurements" for one with my own measurements but no ignition tests (`messungen`), otherwise the background
// label; with both fields set the test label wins. "Testergebnisse" never labels content without ignition tests.
// Checked here:
// - artikelart() and the defaults of the schema (both fields false, in both collections);
// - the real articles (source files through the schema, sammlungen.ts): while no product has a test of its own
//   (eigenerTest), llms.txt says no test results are published, so no published article may carry the test label; an
//   English article carries the fields of its original (site/CLAUDE.md, "Englischen Artikel anlegen"); the striker
//   article, with my measurements of eleven strikers, is published with a label of its own measurements;
// - the label on the article page, in the article list and in the Markdown version, German and English, for each kind
//   (synthetic articles, so every kind is checked whatever the real articles are);
// - llms.txt: explains the background label (neither measurements nor test results of my own) and the label of
//   measurements (my measurements, not called test results); its state line agrees with the data: no test results
//   while no product has a test of its own, and then no published article carries the test label; with a tested
//   product it never says there are none; the published German articles with measurements counted (drafts and English
//   translations not), never called test results, and listed; no word of measurements without such an article. The
//   real data conditional, so a product with a test of its own or an article with measurements more or less does not
//   break it, a contradiction between label and llms.txt does; synthetic data for the branches the real data do not
//   reach.
// Key facts only, not the wording of the sentences. The built site, all of these side by side:
// tests/e2e/artikelart.spec.ts.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import ArtikelListe from '../../src/components/ArtikelListe.astro';
import { collections } from '../../src/content.config';
import { artikelart, type Artikelart } from '../../src/lib/artikelart';
import type { Artikel, ArtikelAlle, ArtikelEn } from '../../src/lib/blog';
import { artikelAlsMarkdown } from '../../src/lib/markdown';
import { url } from '../../src/lib/url';
import ArtikelseiteDe from '../../src/pages/blog/[...slug].astro';
import ArtikelseiteEn from '../../src/pages/en/blog/[...slug].astro';
import { GET as llmsTxt } from '../../src/pages/llms.txt';
import { entitaeten } from '../e2e/ich-form';
import { sammlungAusDateien } from './sammlungen';

type Name = 'blog' | 'blog-en';

/**
 * What getCollection gives: by default the articles of the source files (sammlungen.ts) and the products of
 * src/content/produkte; a test may replace a collection (`ersetzt`, reset after each test). render() gives one paragraph.
 */
const stand = vi.hoisted(() => ({ ersetzt: {} as Partial<Record<string, readonly unknown[]>> }));

vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  const { createComponent, render: vorlage } = await import('astro/runtime/server/index.js');
  const Inhalt = createComponent(() => vorlage`<p>Ein Absatz im Artikel.</p>`);
  const { sammlungAusDateien: ausDateien } = await import('./sammlungen');
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege =
        stand.ersetzt[name] ??
        (name === 'blog' || name === 'blog-en'
          ? ausDateien(name)
          : name === 'produkte'
            ? produkteAusDateien()
            : await echt.getCollection(name as never));
      return eintraege.filter((e) => !filter || filter(e));
    },
    render: async () => ({ Content: Inhalt, headings: [], remarkPluginFrontmatter: {} }),
  };
});

/** The products as the collection reads them (src/content.config.ts: **\/[^_]*.json below src/content/produkte). */
function produkteAusDateien(): { id: string; data: Record<string, unknown> }[] {
  const ordner = new URL('../../src/content/produkte/', import.meta.url);
  return readdirSync(fileURLToPath(ordner), { recursive: true, encoding: 'utf8' })
    .filter((p) => p.endsWith('.json') && !p.split(/[\\/]/).at(-1)!.startsWith('_'))
    .map((p) => ({ id: p.replace(/\.json$/, ''), data: JSON.parse(readFileSync(new URL(p, ordner), 'utf8')) }));
}

const SITE_URL = 'https://www.example.org';
const STRIKER = 'striker-worauf-achten';

/** The word the German background label begins with, as llms.txt quotes it. */
const GRUNDLAGEN = 'Grundlagenartikel';

/** The labels decided for this step (and the background label, by its first words only). */
const LABEL = {
  de: {
    tests: 'Mit eigenen Testergebnissen',
    messungen: 'Mit eigenen Messungen',
    grundlagen: new RegExp(`^${GRUNDLAGEN}\\b`),
  },
  en: { tests: 'With my own test results', messungen: 'With my own measurements', grundlagen: /^Background article\b/ },
} as const;

/** Field values and the kind they must give; both fields set: the test label. */
const FAELLE: { fall: string; felder: Record<string, boolean>; art: Artikelart }[] = [
  { fall: 'neither field', felder: {}, art: 'grundlagen' },
  { fall: 'testbasiert', felder: { testbasiert: true }, art: 'tests' },
  { fall: 'messungen', felder: { messungen: true }, art: 'messungen' },
  { fall: 'both fields', felder: { testbasiert: true, messungen: true }, art: 'tests' },
];

/** An entry as getCollection gives it: the data through the schema of the collection. */
function eintrag<N extends Name>(
  name: N,
  id: string,
  felder: Record<string, unknown> = {},
): N extends 'blog' ? Artikel : ArtikelEn {
  const schema = collections[name].schema as unknown as { parse: (wert: unknown) => unknown };
  return {
    id,
    collection: name,
    body: 'Ein Absatz im Artikel.',
    filePath: `src/content/${name}/${id}.md`,
    data: schema.parse({
      title: `Titel ${id}`,
      description: 'Ein synthetischer Artikel für den Test der Kennzeichnung, lang genug für das Schema der Sammlung.',
      pubDate: '2026-11-30',
      stand: '2026-11-30',
      themen: ['striker'],
      zielgruppen: ['outdoor'],
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/quelle/', abgerufen: '2026-11-30' }],
      ...(name === 'blog-en' ? { original: 'ein-original' } : {}),
      ...felder,
    }),
  } as unknown as N extends 'blog' ? Artikel : ArtikelEn;
}

const veroeffentlicht = (name: Name): ArtikelAlle[] => sammlungAusDateien(name).filter((a) => !a.data.draft);

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
});

async function rendern(
  komponente: Parameters<AstroContainer['renderToString']>[0],
  pfad: string,
  props: Record<string, unknown> = {},
  ersetzt: Partial<Record<string, readonly unknown[]>> = {},
): Promise<string> {
  stand.ersetzt = ersetzt;
  try {
    return await container.renderToString(komponente, {
      props,
      request: new Request(new URL(url(pfad), SITE_URL)),
    });
  } finally {
    stand.ersetzt = {};
  }
}

/** The text of an HTML piece: tags removed, entities decoded, white space collapsed. */
const text = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();

/** The inner HTML of every element `name` whose class list contains `klasse`. */
const elemente = (html: string, name: string, klasse: string) =>
  [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>([\\s\\S]*?)</${name}>`, 'g'))]
    .filter(([, attribute]) => (/\bclass="([^"]*)"/.exec(attribute)?.[1] ?? '').split(/\s+/).includes(klasse))
    .map(([, , inhalt]) => inhalt);

describe('artikelart()', () => {
  it.each(FAELLE)('$fall gives $art', ({ felder, art }) => {
    expect(artikelart(felder)).toBe(art);
    expect(artikelart({ testbasiert: false, messungen: false, ...felder })).toBe(art);
  });

  it('the schema sets testbasiert and messungen to false where they are missing, in both collections, and takes no string', () => {
    for (const name of ['blog', 'blog-en'] as const) {
      const { data } = eintrag(name, 'ohne-felder');
      expect({ testbasiert: data.testbasiert, messungen: data.messungen }, name).toEqual({
        testbasiert: false,
        messungen: false,
      });
      expect(eintrag(name, 'mit-messungen', { messungen: true }).data.messungen, name).toBe(true);
      expect(() => eintrag(name, 'als-text', { messungen: 'true' }), name).toThrow();
    }
  });
});

describe('the real articles', () => {
  it('no published article carries the test label while no product has a test of its own (llms.txt: no test results)', () => {
    const getestet = produkteAusDateien().filter((p) => p.data.eigenerTest);
    const mitTestlabel = [...veroeffentlicht('blog'), ...veroeffentlicht('blog-en')]
      .filter((a) => artikelart(a.data) === 'tests')
      .map((a) => a.filePath);
    if (getestet.length === 0)
      expect(
        mitTestlabel,
        'testbasiert: true needs results of my own ignition tests; measurements alone are messungen: true',
      ).toEqual([]);
  });

  it('an English article carries testbasiert and messungen of its German original', () => {
    const originale = new Map(veroeffentlicht('blog').map((a) => [a.id, a]));
    const englische = veroeffentlicht('blog-en') as ArtikelEn[];
    expect(englische.length).toBeGreaterThan(0);
    const abweichend = englische.flatMap((e) => {
      const o = originale.get(e.data.original);
      const felder = (a: ArtikelAlle | undefined) =>
        `testbasiert ${a?.data.testbasiert}, messungen ${a?.data.messungen}`;
      return felder(e) === felder(o) ? [] : [`${e.filePath}: ${felder(e)}; ${o?.filePath}: ${felder(o)}`];
    });
    expect(abweichend).toEqual([]);
  });

  it('the striker article, with my measurements of eleven strikers, is published with a label of its own measurements', () => {
    const striker = veroeffentlicht('blog').find((a) => a.id === STRIKER);
    expect(striker, `${STRIKER} published`).toBeDefined();
    expect(artikelart(striker!.data)).not.toBe('grundlagen');
  });
});

describe.each(['de', 'en'] as const)('the label in %s', (sprache) => {
  it.each(FAELLE)('$fall: article page, article list and Markdown version', async ({ felder, art }) => {
    const name = sprache === 'en' ? 'blog-en' : 'blog';
    const a = eintrag(name, `artikel-${art}`, felder);
    const label = LABEL[sprache][art];
    const passt = (wert: string | undefined, wo: string) =>
      typeof label === 'string' ? expect(wert, wo).toBe(label) : expect(wert, wo).toMatch(label);
    const pfad = sprache === 'en' ? `en/blog/${a.id}/` : `blog/${a.id}/`;

    const seite = await rendern(sprache === 'en' ? ArtikelseiteEn : ArtikelseiteDe, pfad, {
      eintrag: a,
      verwandte: [],
      ids: [a.id],
    });
    const kennzeichnungen = elemente(seite, 'p', 'kennzeichnung').map(text);
    expect(kennzeichnungen, 'one label on the article page').toHaveLength(1);
    passt(kennzeichnungen[0], 'article page');

    const liste = await rendern(ArtikelListe, sprache === 'en' ? 'en/blog/' : 'blog/', { artikel: [a] });
    const meta = elemente(liste, 'p', 'meta').map(text);
    expect(meta).toHaveLength(1);
    for (const andere of ['tests', 'messungen'] as const)
      if (andere === art) expect(meta[0], 'article list').toContain(` · ${LABEL[sprache][andere]}`);
      else expect(meta[0], 'article list').not.toContain(LABEL[sprache][andere]);

    const md = artikelAlsMarkdown(a, [a.id], {}, sprache).split('\n');
    const artzeile = md.filter((z) => z.startsWith(sprache === 'en' ? 'Type: ' : 'Art: '));
    expect(artzeile, 'Markdown version').toHaveLength(1);
    passt(artzeile[0].replace(/^\w+: /, '').trimEnd(), 'Markdown version');
  });
});

describe('llms.txt', () => {
  async function llms(ersetzt: Partial<Record<string, readonly unknown[]>> = {}) {
    stand.ersetzt = ersetzt;
    try {
      const zeilen = (await (await llmsTxt({} as Parameters<typeof llmsTxt>[0])).text()).split('\n');
      const standZeilen = zeilen.filter((z) => z.startsWith('Stand '));
      expect(standZeilen).toHaveLength(1);
      return { zeilen, stand: standZeilen[0] };
    } finally {
      stand.ersetzt = {};
    }
  }

  /** Whether a piece of text claims test results: "Testergebnisse" not after keine, weder, noch, ohne or nicht. */
  const bejahtTestergebnisse = (teil: string) =>
    /Testergebnis/.test(teil.replace(/\b(?:kein\w*|weder|noch|ohne|nicht)\b[^,;.]*?Testergebniss?\w*/g, ''));

  /** The clauses of the state line that speak of measurements. */
  const messklauseln = (s: string) => s.split(';').filter((k) => /Messungen/.test(k));

  it('explains the labels: a background article has neither measurements nor test results of my own, one with measurements my measurements, not test results', async () => {
    // the sentences outside the state line (which names the label of measurements too, while such articles exist)
    const saetze = (await llms()).zeilen
      .filter((z) => !z.startsWith('Stand '))
      .flatMap((z) => z.split(/(?<=[.!?])\s+/));
    const ueber = (label: string) => saetze.filter((s) => s.includes(`„${label}“`));
    const grundlagen = ueber(GRUNDLAGEN);
    expect(grundlagen.length, `a sentence explains „${GRUNDLAGEN}“`).toBeGreaterThan(0);
    for (const s of grundlagen) {
      expect(s).toMatch(/\b(weder|keine)\b/);
      expect(s).toMatch(/Messungen/);
      expect(s).toMatch(/Testergebnisse/);
    }
    const messungen = ueber(LABEL.de.messungen);
    expect(messungen.length, `a sentence explains „${LABEL.de.messungen}“`).toBeGreaterThan(0);
    for (const s of messungen) {
      // the label names measurements itself: the sentence says so outside it
      expect(s.replaceAll(`„${LABEL.de.messungen}“`, ''), s).toMatch(/Messungen/);
      expect(bejahtTestergebnisse(s), `${s}: measurements are no test results`).toBe(false);
    }
  });

  it('the state line agrees with the products and the labels of the real articles, and the articles with measurements are listed', async () => {
    const { zeilen, stand: s } = await llms();
    const getestet = produkteAusDateien().filter((p) => p.data.eigenerTest).length;
    const mitTestlabel = [...veroeffentlicht('blog'), ...veroeffentlicht('blog-en')].filter(
      (a) => artikelart(a.data) === 'tests',
    );
    const mitMessungen = veroeffentlicht('blog').filter((a) => artikelart(a.data) === 'messungen');

    if (getestet === 0) expect(s).toMatch(/keine eigenen Testergebnisse/);
    else {
      expect(s).not.toMatch(/keine eigenen Testergebnisse/);
      expect(s).toMatch(new RegExp(`eigene Testergebnisse zu ${getestet} Produkt`));
    }
    // the contradiction: llms.txt says there are none, an article carries the test label
    if (/keine eigenen Testergebnisse/.test(s))
      expect(
        mitTestlabel.map((a) => a.filePath),
        'llms.txt says no test results are published',
      ).toEqual([]);

    if (mitMessungen.length === 0) expect(s, 'no article with measurements').not.toMatch(/Messungen/);
    else {
      const anzahl = mitMessungen.length === 1 ? 'ein' : String(mitMessungen.length);
      expect(s).toMatch(new RegExp(`\\b${anzahl} Artikel\\b[^;]*Messungen`));
      for (const k of messklauseln(s))
        expect(bejahtTestergebnisse(k), `${k}: measurements are no test results`).toBe(false);
    }
    for (const a of mitMessungen)
      expect(
        zeilen.some((z) => z.includes(`/blog/${a.id}/`)),
        a.filePath,
      ).toBe(true);
  });

  it('counts the published German articles with measurements, not drafts or translations, and says nothing of them without one', async () => {
    const zwei = await llms({
      blog: [
        eintrag('blog', 'messungen-eins', { messungen: true }),
        eintrag('blog', 'messungen-zwei', { messungen: true }),
        eintrag('blog', 'messungen-entwurf', { messungen: true, draft: true }),
        eintrag('blog', 'grundlagen'),
      ],
      'blog-en': [eintrag('blog-en', 'measurements-one', { original: 'messungen-eins', messungen: true })],
      produkte: [],
    });
    expect(zwei.stand).toMatch(/keine eigenen Testergebnisse/);
    expect(zwei.stand).toMatch(/\b2 Artikel\b[^;]*Messungen/);
    for (const k of messklauseln(zwei.stand)) expect(bejahtTestergebnisse(k), k).toBe(false);

    const einer = await llms({
      blog: [eintrag('blog', 'messungen-eins', { messungen: true }), eintrag('blog', 'grundlagen')],
      'blog-en': [],
      produkte: [],
    });
    expect(einer.stand).toMatch(/\bein Artikel\b[^;]*Messungen/);

    const keiner = await llms({ blog: [eintrag('blog', 'grundlagen')], 'blog-en': [], produkte: [] });
    expect(keiner.stand).toMatch(/keine eigenen Testergebnisse/);
    expect(keiner.stand).not.toMatch(/Messungen/);
  });

  it('with a product tested by me it never says no test results are published', async () => {
    const produkt = (id: string, eigenerTest?: Record<string, unknown>) => ({
      id,
      data: { name: id, ...(eigenerTest ? { eigenerTest } : {}) },
    });
    const { stand: s } = await llms({
      blog: [eintrag('blog', 'grundlagen')],
      'blog-en': [],
      produkte: [produkt('getestet', { getestet_am: new Date('2026-12-01') }), produkt('ungetestet')],
    });
    expect(s).not.toMatch(/keine eigenen Testergebnisse/);
    expect(s).toMatch(/\beigene Testergebnisse zu 1 Produkt\b/);
  });
});
