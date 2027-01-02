// Builds the plain Markdown version of an article (for /blog/<id>.md and AI agents).
import type { ArtikelAlle } from './blog';
import { artikelart } from './artikelart';
import { markdownBilderErsetzen } from './bildtext';
import { datumText, quellenHinweis } from './format';
import { THEMEN, THEMEN_EN, ZIELGRUPPEN, ZIELGRUPPEN_EN } from './labels';
import { markdownMitErsatzFuerSchnurMarke, SCHNUR_ANKER } from './rechner-marke';
import { SCHNUR_TEXTE } from './rechner-schnur-texte';
import { KEINE_WEITEREN, STANDARDSPRACHE, type Sprache, type WeitereSeiten } from './sprache';
import { UI } from './ui';
import { absoluteUrl, pfade, pfadeEn } from './url';
import { ausserhalbVonCode, markdownOhneFehlendeArtikel, markdownOhneFehlendeSeiten } from './verweise';

/**
 * Relative links in an article are written for the HTML page /blog/<id>/.
 * In the .md file they would resolve differently, so they become absolute URLs:
 * Markdown links and images (also with <angle brackets>), reference definitions
 * and href/src/poster attributes in raw HTML. Code stays untouched.
 */
function linksAbsolut(body: string, seitenUrl: string): string {
  const absolut = (ziel: string) => {
    if (/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(ziel)) return ziel;
    try {
      return new URL(ziel, seitenUrl).href;
    } catch {
      return ziel;
    }
  };
  const ersetzen = (anfang: string, ziel: string) =>
    ziel.startsWith('<') && ziel.endsWith('>')
      ? `${anfang}<${absolut(ziel.slice(1, -1))}>`
      : `${anfang}${absolut(ziel)}`;
  return ausserhalbVonCode(body, (text) =>
    text
      .replace(/(\]\(\s*)(<[^>\n]*>|[^)\s]+)/g, (_, anfang: string, ziel: string) => ersetzen(anfang, ziel))
      .replace(/^(\s{0,3}\[[^\]]+\]:\s*)(<[^>\n]*>|\S+)/gm, (_, anfang: string, ziel: string) => ersetzen(anfang, ziel))
      .replace(/<[a-zA-Z][a-zA-Z0-9-]*\b(?:[^>"']|"[^"]*"|'[^']*')*>/g, (tag: string) =>
        tag.replace(
          /(\s(?:href|src|poster)\s*=\s*)(?:"([^"]*)"|'([^']*)')/gi,
          (_, anfang: string, doppelt: string | undefined, einfach: string | undefined) =>
            doppelt !== undefined ? `${anfang}"${absolut(doppelt)}"` : `${anfang}'${absolut(einfach ?? '')}'`,
        ),
      ),
  );
}

/**
 * The wrapper <div class="aufklapp-inhalt"> inside a <details> only gives the block its padding on the HTML page.
 * The Markdown version leaves it out, with its closing tag.
 */
function ohneAufklappHuelle(body: string): string {
  return ausserhalbVonCode(body, (text) =>
    text.replace(/^<div class="aufklapp-inhalt">\n/gm, '').replace(/^<\/div>\n(?=<\/details>)/gm, ''),
  );
}

/** Shifts ATX headings so the body starts at "##" (the title is the only "#"). Skips code fences. */
function ueberschriftenAb2(body: string): string {
  const zeilen = body.split('\n');
  let imCode = false;
  const ebenen: number[] = [];
  const istUeberschrift: boolean[] = zeilen.map((z) => {
    if (/^\s{0,3}(```|~~~)/.test(z)) imCode = !imCode;
    const m = !imCode && z.match(/^(#{1,6})\s/);
    if (m) ebenen.push(m[1].length);
    return Boolean(m);
  });
  const verschiebung = ebenen.length > 0 ? Math.max(0, 2 - Math.min(...ebenen)) : 0;
  if (verschiebung === 0) return body;
  return zeilen
    .map((z, i) =>
      istUeberschrift[i] ? z.replace(/^(#{1,6})/, (h) => '#'.repeat(Math.min(6, h.length + verschiebung))) : z,
    )
    .join('\n');
}

/**
 * @param veroeffentlicht ids of all published articles. Links to other articles
 *   (drafts, not yet written) become plain text, as on the HTML page.
 * @param bilder absolute addresses of the built images for the local image paths in the body
 *   (src/lib/bilder.ts, markdownBildAdressen); the source files in src/assets are not served.
 * @param sprache language of the article. English articles (`blog-en`) are written out in English
 *   (labels from src/lib/ui.ts, dates "22 October 2026"); there, links to pages that do not exist
 *   in English yet (including English articles that are not published) become "text (coming soon)",
 *   judged against `weitere` (src/lib/artikelpaare.ts) instead of `veroeffentlicht`.
 */
export function artikelAlsMarkdown(
  a: ArtikelAlle,
  veroeffentlicht: string[],
  bilder: Record<string, string> = {},
  sprache: Sprache = STANDARDSPRACHE,
  weitere: WeitereSeiten = KEINE_WEITEREN,
): string {
  const d = a.data;
  const ui = UI[sprache].artikel;
  const en = sprache === 'en';
  const themen = en ? THEMEN_EN : THEMEN;
  const zielgruppen = en ? ZIELGRUPPEN_EN : ZIELGRUPPEN;
  const datum = (wert: Date) => datumText(wert, sprache);
  const seitenUrl = absoluteUrl(en ? pfadeEn.artikel(a.id) : pfade.artikel(a.id));
  const zeilen: string[] = [];
  zeilen.push(`# ${d.title}`, '');
  zeilen.push(`${ui.stand}: ${datum(d.stand)}  `);
  if (d.updatedDate) zeilen.push(`${ui.aktualisiert}: ${datum(d.updatedDate)}  `);
  zeilen.push(`${ui.veroeffentlicht}: ${datum(d.pubDate)}  `);
  zeilen.push(`${ui.autor}: ${d.autor}  `);
  zeilen.push(`${ui.themen}: ${d.themen.map((t) => themen[t]?.name ?? t).join(', ')}  `);
  zeilen.push(`${ui.zielgruppen}: ${d.zielgruppen.map((z) => zielgruppen[z]?.name ?? z).join(', ')}  `);
  const art = artikelart(d);
  zeilen.push(`${ui.art}: ${art === 'tests' ? ui.mitTests : art === 'messungen' ? ui.mitMessungen : ui.grundlagen}  `);
  zeilen.push(`${ui.originalseite}: ${seitenUrl}`, '');
  zeilen.push(`> ${d.description}`, '');
  const rohtext = markdownBilderErsetzen((a.body ?? '').trim(), bilder);
  const text = en
    ? markdownOhneFehlendeSeiten(rohtext, seitenUrl, UI[sprache].folgt, weitere)
    : markdownOhneFehlendeArtikel(rohtext, seitenUrl, veroeffentlicht);
  // The cord calculator runs on the article page only: a sentence with a link stands at its mark.
  const ohneMarke = markdownMitErsatzFuerSchnurMarke(
    text,
    SCHNUR_TEXTE[sprache].markdown(`${seitenUrl}#${SCHNUR_ANKER}`),
  );
  zeilen.push(ueberschriftenAb2(linksAbsolut(ohneAufklappHuelle(ohneMarke), seitenUrl)), '');

  if (d.faq.length > 0) {
    zeilen.push(`## ${ui.faq}`, '');
    for (const f of d.faq) zeilen.push(`### ${f.frage}`, '', f.antwort, '');
  }

  zeilen.push(`## ${ui.quellen}`, '');
  d.quellen.forEach((q, i) => {
    zeilen.push(`${i + 1}. [${q.titel}${quellenHinweis(q)}](${q.url}), ${ui.abgerufenAm} ${datum(q.abgerufen)}`);
  });
  zeilen.push('');
  return zeilen.join('\n');
}
