// The articles of both content collections as their source files give them, for the browser tests that need to know
// which article and target group pages exist and which German page belongs to which English one: German articles in
// src/content/blog, English ones in src/content/blog-en (site/CLAUDE.md, "Englischen Artikel anlegen"). Read from the
// files with the parser of the collections (entwurf.mjs), never from src/lib/artikelpaare.ts, which is under test
// (tests/unit/artikelpaare.test.ts): a wrong pairing there must fail the tests, not become their expectation.
//
// Rules, as the collections and the pages apply them:
// - an article is every .md file whose name does not start with "_" (src/content.config.ts, **/[^_]*.md); its id is
//   `slug` from the front matter or the path without .md, in lower case;
// - a draft is what entwurf.mjs says (the one definition the collections, vite-bilder.mjs and check-site follow);
// - a published English article names the slug of its published German original in `original`; the pair is
//   blog/<original>/ <-> en/blog/<id>/;
// - a target group has an English page for every target group with at least one published English article; the pair is
//   blog/zielgruppe/<id>/ <-> en/blog/audience/<english id>/ (English ids from docs/glossar.md, written out below);
// - a source (`quellen`) whose title is not in the language of the article names that language in `sprache`;
// - only the target groups of ZIELGRUPPEN_IN_SUCHE stay in search (operator's decision of 1 January 2027, written out
//   here, not read from `inSuche` in src/lib/labels.ts); every other target group page is noindex in both languages.
//   Those with published articles in both languages keep the language switcher, without hreflang
//   (zielgruppenAusDerSuche).
// Pure functions only: vitest may import this file as well.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { frontmatterVon, istEntwurf } from '../../entwurf.mjs';
import type { Sprache } from './hilfen';

export const BLOG_ORDNER: Record<Sprache, URL> = {
  de: new URL('../../src/content/blog/', import.meta.url),
  en: new URL('../../src/content/blog-en/', import.meta.url),
};

/**
 * English ids of the target groups for /en/blog/audience/<id>/ (docs/glossar.md, "Zielgruppen und ihre englischen
 * Adressen"), written out instead of read from ZIELGRUPPEN_EN in src/lib/labels.ts.
 */
export const ZIELGRUPPE_EN: Readonly<Record<string, string>> = {
  einsteiger: 'beginners',
  outdoor: 'outdoor',
  bushcraft: 'bushcraft',
  selbstversorger: 'smallholders',
  survival: 'survival',
  'eltern-kinder': 'parents-and-children',
  linkshaender: 'left-handers',
  hersteller: 'manufacturers',
};

export interface Quellartikel {
  /** Id (slug) as the collection gives it: the URL segment of /blog/<id>/ or /en/blog/<id>/. */
  id: string;
  /** File name relative to the folder of the collection, with forward slashes. */
  datei: string;
  /** Absolute address of the file. */
  url: URL;
  sprache: Sprache;
  entwurf: boolean;
  /** Front matter as the collection reads it; empty if there is none or the parser fails (`lesbar`). */
  daten: Record<string, unknown>;
  /** False if the parser cannot read the front matter (the collection refuses the file, it counts as a draft). */
  lesbar: boolean;
}

/** Files below a folder, relative to it with forward slashes, sorted; none if the folder does not exist. */
function dateien(ordner: URL): string[] {
  const wurzel = fileURLToPath(ordner);
  try {
    return readdirSync(wurzel, { recursive: true, withFileTypes: true })
      .filter((d) => d.isFile())
      .map((d) => relative(wurzel, join(d.parentPath, d.name)).replace(/\\/g, '/'))
      .sort();
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw e;
  }
}

/** All articles of a language, drafts included (`entwurf`), sorted by file name. */
export function quellartikel(sprache: Sprache, ordner: URL = BLOG_ORDNER[sprache]): Quellartikel[] {
  return dateien(ordner)
    .filter((p) => p.endsWith('.md') && !p.split('/').at(-1)!.startsWith('_'))
    .map((datei) => {
      const url = new URL(datei, ordner);
      const frontmatter = frontmatterVon(readFileSync(url, 'utf8'));
      const daten = frontmatter ?? {};
      const slug = typeof daten.slug === 'string' && daten.slug.trim() !== '' ? daten.slug : undefined;
      return {
        id: slug ?? datei.replace(/\.md$/, '').toLowerCase(),
        datei,
        url,
        sprache,
        entwurf: istEntwurf(frontmatter),
        daten,
        lesbar: frontmatter !== null,
      };
    });
}

/** The published articles of a language (no drafts). */
export const veroeffentlichte = (sprache: Sprache, ordner?: URL) =>
  quellartikel(sprache, ordner).filter((a) => !a.entwurf);

/** The target groups (German ids) of an article. */
export const zielgruppenVon = (a: Quellartikel): string[] =>
  Array.isArray(a.daten.zielgruppen) ? a.daten.zielgruppen.map(String) : [];

/** A source of an article as its front matter gives it (`quellen`). */
export interface Quelle {
  titel: string;
  url: string;
  /** Language of the title where it differs from the article's (src/content.config.ts, `sprache`), as written. */
  sprache?: string;
  /**
   * The site's own label after the title (src/content.config.ts, `hinweis`), trimmed, in the page language. Not exempt
   * as a title is; only the German headwords it quotes for a source with sprache: de (HINWEIS_AUSNAHMEN, sprachen.ts).
   */
  hinweis?: string;
}

/** The sources of an article with title and URL, in the order of the front matter. */
export function quellenVon(a: Pick<Quellartikel, 'daten'>): Quelle[] {
  if (!Array.isArray(a.daten.quellen)) return [];
  return a.daten.quellen.flatMap((q: unknown) => {
    if (q === null || typeof q !== 'object') return [];
    const { titel, url, sprache, hinweis } = q as Record<string, unknown>;
    if (typeof titel !== 'string' || typeof url !== 'string') return [];
    return [
      {
        titel,
        url,
        ...(sprache === undefined ? {} : { sprache: String(sprache) }),
        ...(typeof hinweis === 'string' ? { hinweis: hinweis.trim() } : {}),
      },
    ];
  });
}

/**
 * The sources of an article whose title is in `sprache` according to the front matter (field `sprache`): on an English
 * article page the titles marked lang="de" (docs/spec-englisch.md, change 1.2).
 */
export const quellenInSprache = (a: Pick<Quellartikel, 'daten'>, sprache: Sprache): Quelle[] =>
  quellenVon(a).filter((q) => q.sprache === sprache);

/** Path without base of an article page. */
export const artikelPfad = (a: Pick<Quellartikel, 'id' | 'sprache'>) =>
  a.sprache === 'en' ? `en/blog/${a.id}/` : `blog/${a.id}/`;

/** Path without base of the Markdown version of an article (single-segment ids only have one). */
export const markdownPfad = (a: Pick<Quellartikel, 'id' | 'sprache'>) =>
  a.id.includes('/') ? undefined : `${a.sprache === 'en' ? 'en/' : ''}blog/${a.id}.md`;

/** Path without base of a target group page, by its German id. */
export const zielgruppenPfad = (zielgruppe: string, sprache: Sprache) =>
  sprache === 'en' ? `en/blog/audience/${ZIELGRUPPE_EN[zielgruppe]}/` : `blog/zielgruppe/${zielgruppe}/`;

/** Target groups (German ids) with an English page: at least one published English article names them. */
export function zielgruppenMitEnglischerSeite(en: readonly Quellartikel[] = veroeffentlichte('en')): string[] {
  return Object.keys(ZIELGRUPPE_EN).filter((z) => en.some((a) => zielgruppenVon(a).includes(z)));
}

export type Paar = Record<Sprache, string>;

/** The target groups whose pages stay in search (decision of 1 January 2027): Einsteiger and Linkshänder. */
export const ZIELGRUPPEN_IN_SUCHE: readonly string[] = ['einsteiger', 'linkshaender'];

/**
 * The target groups out of search whose pages have published articles in both languages (German ids): both pages are
 * online and noindex, and keep the language switcher in both directions without hreflang (.claude/rules/englisch.md).
 */
export function zielgruppenAusDerSuche(
  de: readonly Quellartikel[] = veroeffentlichte('de'),
  en: readonly Quellartikel[] = veroeffentlichte('en'),
): string[] {
  return zielgruppenMitEnglischerSeite(en).filter(
    (z) => !ZIELGRUPPEN_IN_SUCHE.includes(z) && de.some((a) => zielgruppenVon(a).includes(z)),
  );
}

/**
 * The page pairs that come from the collections: each published English article with its German original, and each
 * target group with an English page. Throws if an English article names no published German article as original or
 * two name the same one: the build stops for both, so the tests must not run against such a source.
 */
export function paareAusSammlungen(
  de: readonly Quellartikel[] = veroeffentlichte('de'),
  en: readonly Quellartikel[] = veroeffentlichte('en'),
): Paar[] {
  const vergeben = new Map<string, string>();
  const artikel = en.map((e) => {
    const original = typeof e.daten.original === 'string' ? e.daten.original.trim() : '';
    if (!de.some((d) => d.id === original))
      throw new Error(`src/content/blog-en/${e.datei}: original "${original}" is no published German article`);
    if (vergeben.has(original))
      throw new Error(`src/content/blog-en/${e.datei}: original "${original}" already has ${vergeben.get(original)}`);
    vergeben.set(original, e.datei);
    return { de: `blog/${original}/`, en: artikelPfad(e) };
  });
  const zielgruppen = zielgruppenMitEnglischerSeite(en).map((z) => ({
    de: zielgruppenPfad(z, 'de'),
    en: zielgruppenPfad(z, 'en'),
  }));
  return [...artikel, ...zielgruppen];
}
