// The HTML pages the site delivers, read from the source when the tests are loaded, so that each page can get tests
// of its own and the work spreads over the shards of the CI. Playwright fixes the list of tests before any test runs,
// and with --list it starts no server at all, and the CI tests the image without a dist/ folder; so the list cannot
// come from the sitemap or the crawler (crawl.ts) and is derived from src/ instead: every page of src/pages, the
// published articles of src/content/blog for blog/[...slug].astro, the target groups of src/lib/labels.ts for
// blog/zielgruppe/[zielgruppe].astro, the published English articles of src/content/blog-en for en/blog/[...slug].astro,
// the target groups with at least one of them for en/blog/audience/[audience].astro (artikelquellen.ts), and the 404
// page under an unknown path. A route this file does not know stops
// the loading with an error; schriftgroesse-alle-seiten.spec.ts checks against the crawler that the list holds exactly
// the HTML pages the site delivers, with their status. Nothing is written out, so a new article or page is in the list
// as soon as it is in src/.
//
// The same way, each page is marked if it has stacked tables (tabellen, TABELLEN_SEITEN): its source file, every file
// it imports from src/ (.astro, .md, .mdx; again for those), and for an article its Markdown file. Stacked tables come
// from the markup of a page or component (the class tabelle-stapel in a class attribute outside the frontmatter: the
// calculators) and from Markdown tables, which Ueberschriften.astro turns into stacked ones (site/CLAUDE.md, Technik;
// its own class attribute stands in its frontmatter and does not count); a table in Markdown is found by its delimiter
// row ("| --- | --- |"). A table a page shows only under a condition of the data (the general product table of the
// comparison pages, only with rows) counts only when the condition holds (BEDINGT). schriftgroesse-alle-seiten.spec.ts
// checks against the crawler that these are exactly the pages the site delivers with stacked tables.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ZIELGRUPPEN_IDS } from '../../src/lib/labels';
import { artikelPfad, quellartikel, zielgruppenMitEnglischerSeite, zielgruppenPfad } from './artikelquellen';
import { UNBEKANNT } from './crawl';
import { spracheAusPfad, type Sprache } from './hilfen';

export type Listenseite = {
  /** Path without base, as page.goto() takes it ('' for the start page, 'en/privacy/' ...). */
  pfad: string;
  /** Status the server answers with: 404 for the 404 page under an unknown path. */
  status: 200 | 404;
  sprache: Sprache;
  /** Whether the page has stacked tables (.tabelle-stapel), from its source. */
  tabellen: boolean;
};

const SEITEN_ORDNER = new URL('../../src/pages/', import.meta.url);

/** Files below a folder, as paths relative to it with forward slashes, sorted. */
function dateien(ordner: URL): string[] {
  const wurzel = fileURLToPath(ordner);
  return readdirSync(wurzel, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => relative(wurzel, join(d.parentPath, d.name)).replace(/\\/g, '/'))
    .sort();
}

/** The frontmatter of an .astro, .md or .mdx file (between the fences "---" at its start) and the rest of it. */
function teile(text: string): { kopf: string | undefined; rumpf: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  return m ? { kopf: m[1], rumpf: text.slice(m[0].length) } : { kopf: undefined, rumpf: text };
}

/**
 * The published articles of a language with their files, as the content collection gives them (src/content.config.ts:
 * every .md file whose name does not start with "_", the path without extension) and blog/[...slug].astro or
 * en/blog/[...slug].astro build them (no draft as entwurf.mjs decides it, the one definition the collections,
 * vite-bilder.mjs and check-site follow, so "draft": true, draft : true and draft: True are drafts here as well).
 */
function artikel(sprache: Sprache): { pfad: string; datei: URL }[] {
  return quellartikel(sprache)
    .filter((a) => {
      if (a.lesbar && Object.keys(a.daten).length === 0)
        throw new Error(`src/content/${sprache === 'en' ? 'blog-en' : 'blog'}/${a.datei}: no frontmatter`);
      return !a.entwurf;
    })
    .map((a) => ({ pfad: artikelPfad(a), datei: a.url }));
}

/** A page of a dynamic route, with the file its content comes from, if it has one of its own. */
type Dynamisch = { pfad: string; inhalt?: URL };

/** The pages of each dynamic route. A route not listed here stops the loading. */
const DYNAMISCH: Record<string, () => Dynamisch[]> = {
  'blog/[...slug].astro': () => artikel('de').map(({ pfad, datei }) => ({ pfad, inhalt: datei })),
  'blog/zielgruppe/[zielgruppe].astro': () => ZIELGRUPPEN_IDS.map((z) => ({ pfad: `blog/zielgruppe/${z}/` })),
  'en/blog/[...slug].astro': () => artikel('en').map(({ pfad, datei }) => ({ pfad, inhalt: datei })),
  'en/blog/audience/[audience].astro': () =>
    zielgruppenMitEnglischerSeite().map((z) => ({ pfad: zielgruppenPfad(z, 'en') })),
};

/** Imports of local files ("./", "../"), whatever is imported from them. */
const IMPORT = /^\s*import\s+(?:[^'"]*?\s+from\s+)?['"](\.\.?\/[^'"]+)['"]/gm;
/** Files whose imports are followed and whose content may make stacked tables. */
const QUELLE = /\.(?:astro|md|mdx)$/;
/**
 * A delimiter row of a Markdown table, the line below its header row: cells of hyphens, maybe with colons, and pipes.
 */
const TRENNZEILE = /^ {0,3}(?=[^\n]*\|)\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/m;
/** A fenced code block in Markdown, whose content is no table. */
const CODEBLOCK = /^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\1[ \t]*$/gm;
/** The class tabelle-stapel in the markup (class="…" or class:list={…}), not in a style sheet or the frontmatter. */
const STAPEL_KLASSE = /\bclass(?::list)?\s*=\s*(?:"[^"]*|'[^']*|\{[^}]*)(?<![\w-])tabelle-stapel(?![\w-])/;

/** The product files, as the collection reads them (every .json whose name does not start with _). */
const PRODUKTE_ORDNER = new URL('../../src/content/produkte/', import.meta.url);
/**
 * Whether the general product table of the comparison pages has rows: produkttabelle() in src/lib/messdaten.ts takes
 * the products with a test of their own and those without measurements. None on 18 December 2026 (every product has
 * measurements alone), so the pages show no such table.
 */
function produkttabelleMitZeilen(): boolean {
  return readdirSync(fileURLToPath(PRODUKTE_ORDNER))
    .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
    .some((f) => {
      const p = JSON.parse(readFileSync(new URL(f, PRODUKTE_ORDNER), 'utf8')) as Record<string, unknown>;
      return Boolean(p.eigenerTest) || !p.messungen;
    });
}
/**
 * Files of src/pages whose own stacked table stands on the page only under a condition of the data, with that
 * condition: the general product table of the comparison pages, shown only with rows. Since the sets became cards
 * (18 December 2026) it is the only stacked table these pages could have. Such a file counts as making stacked tables
 * only when its condition holds; it must still have the class, else its entry here is stale and the loading stops.
 */
const BEDINGT: Record<string, () => boolean> = {
  'vergleichstest.astro': produkttabelleMitZeilen,
  'en/comparison.astro': produkttabelleMitZeilen,
};

/** Whether a file of the source makes stacked tables itself (not through the files it imports). */
function machtTabellen(datei: URL): boolean {
  const { rumpf } = teile(readFileSync(datei, 'utf8'));
  if (/\.mdx?$/.test(datei.pathname)) return TRENNZEILE.test(rumpf.replace(CODEBLOCK, ''));
  const klasse = STAPEL_KLASSE.test(rumpf);
  const seite = relative(fileURLToPath(SEITEN_ORDNER), fileURLToPath(datei)).replace(/\\/g, '/');
  const bedingung = BEDINGT[seite];
  if (!bedingung) return klasse;
  if (!klasse) throw new Error(`src/pages/${seite}: listed in BEDINGT of seitenliste.ts, but has no stacked table`);
  return bedingung();
}

const tabellenJeDatei = new Map<string, boolean>();

/** Whether a file of the source or one it imports, directly or not, makes stacked tables. */
function mitTabellen(datei: URL, unterwegs = new Set<string>()): boolean {
  const bekannt = tabellenJeDatei.get(datei.href);
  if (bekannt !== undefined) return bekannt;
  if (unterwegs.has(datei.href)) return false;
  unterwegs.add(datei.href);
  const { kopf, rumpf } = teile(readFileSync(datei, 'utf8'));
  // Imports stand in the frontmatter of an .astro file and in the text of an .mdx file.
  const importe = [...`${kopf ?? ''}\n${datei.pathname.endsWith('.mdx') ? rumpf : ''}`.matchAll(IMPORT)]
    .map((m) => new URL(m[1], datei))
    .filter((u) => QUELLE.test(u.pathname));
  const ergebnis = machtTabellen(datei) || importe.some((u) => mitTabellen(u, unterwegs));
  tabellenJeDatei.set(datei.href, ergebnis);
  return ergebnis;
}

/** Files of src/pages that give an HTML page; the others are endpoints (llms.txt.ts, rss.xml.ts, blog/[slug].md.ts). */
const SEITE = /\.(?:astro|md|mdx|html)$/;

function seitenAusQuelltext(): Listenseite[] {
  const pfade: { pfad: string; status: 200 | 404; tabellen: boolean }[] = [];
  for (const datei of dateien(SEITEN_ORDNER).filter((p) => SEITE.test(p))) {
    const tabellen = mitTabellen(new URL(datei, SEITEN_ORDNER));
    if (datei.includes('[')) {
      const route = DYNAMISCH[datei];
      if (!route) {
        throw new Error(`src/pages/${datei}: a route seitenliste.ts does not know; add how its pages come about there`);
      }
      for (const { pfad, inhalt } of route()) {
        pfade.push({ pfad, status: 200, tabellen: tabellen || (inhalt !== undefined && mitTabellen(inhalt)) });
      }
    } else if (datei === '404.astro') {
      pfade.push({ pfad: UNBEKANNT, status: 404, tabellen });
    } else {
      const ohne = datei.replace(SEITE, '').replace(/(?:^|\/)index$/, '');
      pfade.push({ pfad: ohne ? `${ohne}/` : '', status: 200, tabellen });
    }
  }
  return pfade
    .map((s) => ({ ...s, sprache: spracheAusPfad(s.pfad) }))
    .sort((a, b) => (a.pfad < b.pfad ? -1 : a.pfad > b.pfad ? 1 : 0));
}

/** Every HTML page the site delivers, sorted by path. */
export const ALLE_SEITEN: readonly Listenseite[] = seitenAusQuelltext();

/** Paths of the pages with stacked tables, sorted. */
export const TABELLEN_SEITEN: readonly string[] = ALLE_SEITEN.filter((s) => s.tabellen).map((s) => s.pfad);
