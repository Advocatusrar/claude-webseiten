// The HTML pages the site delivers, read from the source when the tests are loaded, so that each page can get tests
// of its own and the work spreads over the shards of the CI. Playwright fixes the list of tests before any test runs,
// and with --list it starts no server at all, and the CI tests the image without a dist/ folder; so the list cannot
// come from the sitemap or the crawler (crawl.ts) and is derived from src/ instead: every page of src/pages, the
// published articles of src/content/blog for blog/[...slug].astro, the target groups of src/lib/labels.ts for
// blog/zielgruppe/[zielgruppe].astro, and the 404 page under an unknown path. A route this file does not know stops
// the loading with an error; schriftgroesse-alle-seiten.spec.ts checks against the crawler that the list holds exactly
// the HTML pages the site delivers, with their status. Nothing is written out, so a new article or page is in the list
// as soon as it is in src/.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ZIELGRUPPEN_IDS } from '../../src/lib/labels';
import { UNBEKANNT } from './crawl';
import { spracheAusPfad, type Sprache } from './hilfen';

export type Listenseite = {
  /** Path without base, as page.goto() takes it ('' for the start page, 'en/privacy/' ...). */
  pfad: string;
  /** Status the server answers with: 404 for the 404 page under an unknown path. */
  status: 200 | 404;
  sprache: Sprache;
};

const SEITEN_ORDNER = new URL('../../src/pages/', import.meta.url);
const BLOG_ORDNER = new URL('../../src/content/blog/', import.meta.url);

/** Files below a folder, as paths relative to it with forward slashes, sorted. */
function dateien(ordner: URL): string[] {
  const wurzel = fileURLToPath(ordner);
  return readdirSync(wurzel, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => relative(wurzel, join(d.parentPath, d.name)).replace(/\\/g, '/'))
    .sort();
}

/**
 * Ids of the published articles, as the content collection gives them (src/content.config.ts: every .md file whose
 * name does not start with "_", the path without extension) and blog/[...slug].astro builds them (draft not true).
 */
function artikel(): string[] {
  return dateien(BLOG_ORDNER)
    .filter((p) => p.endsWith('.md') && !p.split('/').at(-1)!.startsWith('_'))
    .filter((p) => {
      const kopf = readFileSync(new URL(p, BLOG_ORDNER), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
      if (kopf === undefined) throw new Error(`src/content/blog/${p}: no frontmatter`);
      return !/^draft:\s*true\b/m.test(kopf);
    })
    .map((p) => p.replace(/\.md$/, '').toLowerCase());
}

/** The pages of each dynamic route. A route not listed here stops the loading. */
const DYNAMISCH: Record<string, () => string[]> = {
  'blog/[...slug].astro': () => artikel().map((id) => `blog/${id}/`),
  'blog/zielgruppe/[zielgruppe].astro': () => ZIELGRUPPEN_IDS.map((z) => `blog/zielgruppe/${z}/`),
};

/** Files of src/pages that give an HTML page; the others are endpoints (llms.txt.ts, rss.xml.ts, blog/[slug].md.ts). */
const SEITE = /\.(?:astro|md|mdx|html)$/;

function seitenAusQuelltext(): Listenseite[] {
  const pfade: { pfad: string; status: 200 | 404 }[] = [];
  for (const datei of dateien(SEITEN_ORDNER).filter((p) => SEITE.test(p))) {
    if (datei.includes('[')) {
      const route = DYNAMISCH[datei];
      if (!route) {
        throw new Error(`src/pages/${datei}: a route seitenliste.ts does not know; add how its pages come about there`);
      }
      for (const pfad of route()) pfade.push({ pfad, status: 200 });
    } else if (datei === '404.astro') {
      pfade.push({ pfad: UNBEKANNT, status: 404 });
    } else {
      const ohne = datei.replace(SEITE, '').replace(/(?:^|\/)index$/, '');
      pfade.push({ pfad: ohne ? `${ohne}/` : '', status: 200 });
    }
  }
  return pfade
    .map((s) => ({ ...s, sprache: spracheAusPfad(s.pfad) }))
    .sort((a, b) => (a.pfad < b.pfad ? -1 : a.pfad > b.pfad ? 1 : 0));
}

/** Every HTML page the site delivers, sorted by path. */
export const ALLE_SEITEN: readonly Listenseite[] = seitenAusQuelltext();
