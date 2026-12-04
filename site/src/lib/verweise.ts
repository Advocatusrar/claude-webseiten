// Links from content to articles that are not published (drafts or not yet written).
// One rule for the HTML page (Ueberschriften.astro) and the Markdown version
// (markdown.ts): such a link becomes plain text with the note "(Artikel folgt)" and
// turns into a real link as soon as the article is published.
import { fehltInSprache, KEINE_WEITEREN, type WeitereSeiten } from './sprache';
import { BASE, pfade, url } from './url';

export const FOLGT = 'Artikel folgt';

const BLOG = url(pfade.blog);
const ZIELGRUPPEN = url(pfade.zielgruppen);

/**
 * Decoded path (with base path, without query and anchor) of `href` if it points to the same site
 * as the page `seitenUrl` (absolute URL); undefined for other sites and unparsable links. Resolving
 * against the page URL also handles "./../x/", missing trailing slashes and absolute own-site URLs.
 */
function eigenerPfad(href: string, seitenUrl: string): string | undefined {
  try {
    const ziel = new URL(href.trim(), seitenUrl);
    if (ziel.origin !== new URL(seitenUrl).origin) return undefined;
    return decodeURIComponent(ziel.pathname);
  } catch {
    return undefined;
  }
}

/**
 * True if `href`, found on the page `seitenUrl` (absolute URL), points to an article
 * page /blog/<id>/ (or its Markdown version /blog/<id>.md) whose id is not in
 * `veroeffentlicht`. Never true for the blog index, the target group pages, other
 * files (images etc.) or other sites. Nested ids are handled.
 */
export function zeigtAufFehlendenArtikel(
  href: string,
  seitenUrl: string,
  veroeffentlicht: ReadonlySet<string>,
): boolean {
  const pfad = eigenerPfad(href, seitenUrl);
  if (pfad === undefined || !pfad.startsWith(BLOG) || pfad.startsWith(ZIELGRUPPEN)) return false;
  let id = pfad.slice(BLOG.length).replace(/\/+$/, '');
  if (id === '') return false;
  if (id.endsWith('.md')) id = id.slice(0, -'.md'.length);
  else if (/\.[a-z0-9]+$/i.test(id.split('/').pop() ?? '')) return false;
  return !veroeffentlicht.has(id);
}

// --- HTML ----------------------------------------------------------------------------

const ENTITAETEN: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

function entitaeten(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === '#') {
      const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENTITAETEN[e.toLowerCase()] ?? m;
  });
}

/** Value of an attribute in the attribute part of a tag (any quoting), entities decoded. */
export function attribut(attrs: string, name: string): string | undefined {
  const m = attrs.match(new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>\`]+))`, 'i'));
  return m ? entitaeten(m[1] ?? m[2] ?? m[3] ?? '') : undefined;
}

/** <a ...>text</a>, independent of attribute order and quoting (quoted values may contain ">"). */
const A_TAG = /<a\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/a\s*>/gi;

/** Replaces every `<a href="mailto:...">` in rendered HTML by its inner HTML (the address stays readable text). */
export function htmlOhneMailtoLinks(html: string): string {
  return html.replace(A_TAG, (link: string, attrs: string, text: string) =>
    /^\s*mailto:/i.test(attribut(attrs, 'href') ?? '') ? text : link,
  );
}

/** Replaces every link whose `href` satisfies `fehlt` with <span class="folgt">text (hinweis)</span>. */
function htmlMitHinweis(html: string, fehlt: (href: string) => boolean, hinweis: string): string {
  return html.replace(A_TAG, (link: string, attrs: string, text: string) => {
    const href = attribut(attrs, 'href');
    return href !== undefined && fehlt(href) ? `<span class="folgt">${text} (${hinweis})</span>` : link;
  });
}

/** Replaces links to unpublished articles in rendered HTML with a marked <span>. */
export function htmlOhneFehlendeArtikel(html: string, seitenUrl: string, veroeffentlicht: Iterable<string>): string {
  const ids = new Set(veroeffentlicht);
  return htmlMitHinweis(html, (href) => zeigtAufFehlendenArtikel(href, seitenUrl, ids), FOLGT);
}

/**
 * True if `href`, found on the page `seitenUrl`, points into the area of a non-default language
 * (e.g. /en/contact/) at a page that is not published there yet (src/lib/sprache.ts). `weitere`
 * are the article and target group pairs from the collections (src/lib/artikelpaare.ts): without
 * them every article path of a non-default language counts as missing.
 */
export function zeigtAufFehlendeSeite(
  href: string,
  seitenUrl: string,
  weitere: WeitereSeiten = KEINE_WEITEREN,
): boolean {
  const pfad = eigenerPfad(href, seitenUrl);
  return pfad !== undefined && pfad.startsWith(BASE) && fehltInSprache(pfad.slice(BASE.length), weitere);
}

/**
 * Replaces links to pages that are not translated yet with a marked <span> "text (hinweis)", e.g.
 * "(coming soon)" on English pages. They become links once the page is in src/lib/sprache.ts (named
 * pages) or exists as an English article or target group page (`weitere`).
 */
export function htmlOhneFehlendeSeiten(
  html: string,
  seitenUrl: string,
  hinweis: string,
  weitere: WeitereSeiten = KEINE_WEITEREN,
): string {
  return htmlMitHinweis(html, (href) => zeigtAufFehlendeSeite(href, seitenUrl, weitere), hinweis);
}

// --- Markdown ------------------------------------------------------------------------

/**
 * Applies `fn` to Markdown outside of fenced code blocks and inline code. Code is
 * swapped for placeholders first, so links whose text contains inline code still match.
 */
export function ausserhalbVonCode(md: string, fn: (text: string) => string): string {
  const code: string[] = [];
  const merken = (s: string) => `\uE000${code.push(s) - 1}\uE001`;
  const zeilen = md.split('\n');
  const ohneBloecke: string[] = [];
  let zaun: string | null = null;
  let block: string[] = [];
  for (const zeile of zeilen) {
    const m = zeile.match(/^ {0,3}(`{3,}|~{3,})/);
    if (zaun === null && m) {
      zaun = m[1];
      block = [zeile];
    } else if (zaun !== null) {
      block.push(zeile);
      const ende = zeile.match(/^ {0,3}(`{3,}|~{3,})\s*$/);
      if (ende && ende[1][0] === zaun[0] && ende[1].length >= zaun.length) {
        ohneBloecke.push(merken(block.join('\n')));
        zaun = null;
      }
    } else {
      ohneBloecke.push(zeile);
    }
  }
  if (zaun !== null) ohneBloecke.push(merken(block.join('\n')));
  const geschuetzt = ohneBloecke.join('\n').replace(/(`+)(?!`)[\s\S]*?[^`]\1(?!`)/g, merken);
  return fn(geschuetzt).replace(/\uE000(\d+)\uE001/g, (_, i: string) => code[Number(i)]);
}

const TITEL = String.raw`(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?`;
/** Link destination: <in angle brackets> or without spaces, balanced parentheses allowed. */
const ZIEL = String.raw`<[^>\n]*>|[^\s()<>]*(?:\([^\s()]*\)[^\s()<>]*)*`;
/** Link text: no brackets, or one level of nested brackets (e.g. an image). */
const TEXT = String.raw`(?:[^\[\]\\]|\\.|\[[^\[\]]*\])*`;

const INLINE_LINK = new RegExp(String.raw`(?<!!)\[(${TEXT})\]\(\s*(${ZIEL})${TITEL}\s*\)`, 'g');
const REFERENZ = new RegExp(String.raw`^ {0,3}\[([^\]]+)\]:[ \t]*(${ZIEL})${TITEL}[ \t]*$`, 'gm');

const ohneKlammern = (ziel: string) => (ziel.startsWith('<') && ziel.endsWith('>') ? ziel.slice(1, -1) : ziel);
const marke = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase();

/**
 * Turns Markdown links whose target `fehlt` into plain text "text (hinweis)": inline links,
 * reference links with their definitions, and raw HTML <a> tags. Code stays untouched.
 */
function markdownMitHinweis(md: string, fehlt: (href: string) => boolean, hinweis: string): string {
  const ziel = (z: string) => fehlt(ohneKlammern(z));
  return ausserhalbVonCode(md, (text) => {
    const entfernt = new Set<string>();
    let ergebnis = text.replace(REFERENZ, (zeile: string, name: string, z: string) => {
      if (!ziel(z)) return zeile;
      entfernt.add(marke(name));
      return '';
    });
    ergebnis = ergebnis.replace(INLINE_LINK, (link: string, linkText: string, z: string) =>
      ziel(z) ? `${linkText} (${hinweis})` : link,
    );
    if (entfernt.size > 0) {
      // [text][name], [name][] and [name]
      ergebnis = ergebnis.replace(
        new RegExp(String.raw`(?<!!)\[(${TEXT})\](?:\[([^\]]*)\])?(?![(:\[])`, 'g'),
        (link: string, linkText: string, name: string | undefined) =>
          entfernt.has(marke(name ? name : linkText)) ? `${linkText} (${hinweis})` : link,
      );
    }
    return htmlMitHinweis(ergebnis, fehlt, hinweis);
  });
}

/**
 * Turns Markdown links to unpublished articles into plain text with "(Artikel folgt)":
 * inline links, reference links with their definitions, and raw HTML <a> tags.
 */
export function markdownOhneFehlendeArtikel(md: string, seitenUrl: string, veroeffentlicht: Iterable<string>): string {
  const ids = new Set(veroeffentlicht);
  return markdownMitHinweis(md, (href) => zeigtAufFehlendenArtikel(href, seitenUrl, ids), FOLGT);
}

/**
 * The same for the Markdown version of a page of another language than German: links to pages that
 * are not published in that language yet (an English article that does not exist, a page that is
 * not translated) become plain text "text (hinweis)", as on the HTML page (htmlOhneFehlendeSeiten).
 */
export function markdownOhneFehlendeSeiten(
  md: string,
  seitenUrl: string,
  hinweis: string,
  weitere: WeitereSeiten = KEINE_WEITEREN,
): string {
  return markdownMitHinweis(md, (href) => zeigtAufFehlendeSeite(href, seitenUrl, weitere), hinweis);
}
