// The product pages of single sets as the source files of their texts give them, for the browser tests that need to know
// which product pages exist, which German one belongs to which English one and which are noindex: German texts in
// src/content/produkttexte (page /vergleichstest/<id>/), English ones in src/content/produkttexte-en (page
// /en/comparison/<id>/), the English one naming its German text in `original` (src/content.config.ts). Read from the
// files with the parser of the collections (entwurf.mjs), never from src/lib/produktseiten.ts, which is under test
// (tests/unit/produktseiten.test.ts): a wrong pairing there must fail the tests, not become their expectation.
//
// Rules, as the collections and the pages apply them:
// - a product text is every .md file whose name does not start with "_" (**/[^_]*.md); its id is `slug` from the front
//   matter or the path without .md, in lower case; it is the last segment of the address;
// - there are no drafts: every product text has its page, online; the page is noindex unless the front matter says
//   `noindex: false` (the schema's default is true; the operator releases a page by writing false in both files), and
//   such a page stays out of the sitemap and has neither switcher nor hreflang, nor has its counterpart;
// - an English text names its German text in `original`; the pair is vergleichstest/<id>/ <-> en/comparison/<id-en>/.
// Pure functions only: vitest may import this file as well.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { frontmatterVon } from '../../entwurf.mjs';
import type { Paar } from './artikelquellen';
import type { Sprache } from './hilfen';

export const PRODUKTTEXT_ORDNER: Record<Sprache, URL> = {
  de: new URL('../../src/content/produkttexte/', import.meta.url),
  en: new URL('../../src/content/produkttexte-en/', import.meta.url),
};

export interface Produkttextquelle {
  /** Id as the collection gives it: the last segment of the address of the page. */
  id: string;
  /** File name relative to the folder of the collection, with forward slashes. */
  datei: string;
  url: URL;
  sprache: Sprache;
  /** Path without base of the product page. */
  pfad: string;
  /** Front matter as the collection reads it (empty if the parser fails). */
  daten: Record<string, unknown>;
  /** True unless the front matter says `noindex: false` (the schema's default is noindex). */
  noindex: boolean;
}

/** Path without base of a product page, by the id of its text. */
export const produktseitenPfad = (id: string, sprache: Sprache) =>
  sprache === 'en' ? `en/comparison/${id}/` : `vergleichstest/${id}/`;

/** The product texts of a language, sorted by file name; none if the folder does not exist. */
export function produkttexteAusQuellen(
  sprache: Sprache,
  ordner: URL = PRODUKTTEXT_ORDNER[sprache],
): Produkttextquelle[] {
  let namen: string[];
  try {
    namen = readdirSync(fileURLToPath(ordner), { recursive: true, encoding: 'utf8' }).map((n) => n.replace(/\\/g, '/'));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw e;
  }
  return namen
    .filter((n) => n.endsWith('.md') && !n.split('/').at(-1)!.startsWith('_'))
    .sort()
    .map((datei) => {
      const url = new URL(datei, ordner);
      const daten = frontmatterVon(readFileSync(url, 'utf8')) ?? {};
      const slug = typeof daten.slug === 'string' && daten.slug.trim() !== '' ? daten.slug : undefined;
      const id = slug ?? datei.replace(/\.md$/, '').toLowerCase();
      return { id, datei, url, sprache, pfad: produktseitenPfad(id, sprache), daten, noindex: daten.noindex !== false };
    });
}

/**
 * The pairs of product pages: each English text with the German one it names in `original`. Throws if an English text
 * names no German one or two name the same, as the build stops for both.
 */
export function produktPaareAusQuellen(
  de: readonly Produkttextquelle[] = produkttexteAusQuellen('de'),
  en: readonly Produkttextquelle[] = produkttexteAusQuellen('en'),
): Paar[] {
  const vergeben = new Map<string, string>();
  return en.map((e) => {
    const original = typeof e.daten.original === 'string' ? e.daten.original.trim() : '';
    const deutsch = de.find((d) => d.id === original);
    if (!deutsch) throw new Error(`src/content/produkttexte-en/${e.datei}: original "${original}" is no German text`);
    if (vergeben.has(original))
      throw new Error(
        `src/content/produkttexte-en/${e.datei}: original "${original}" already has ${vergeben.get(original)}`,
      );
    vergeben.set(original, e.datei);
    return { de: deutsch.pfad, en: e.pfad };
  });
}
