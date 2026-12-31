// Photos of the site (src/assets/bilder, credits in docs/bildnachweise.md): preview images for
// link previews and JSON-LD, images in Markdown and the Markdown version of an article.
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import { SITE, SITE_EN } from '../site';
import type { Sprache } from './sprache';
import { MARKDOWN_BILD } from './bildtext';

/** Preview image of a page for og:image and JSON-LD (absolute URL). */
export interface Vorschau {
  url: string;
  breite: number;
  hoehe: number;
  typ: string;
  alt: string;
}

/** og:image size recommended by the large link previews (1.91:1). */
const OG = { breite: 1200, hoehe: 630 } as const;

/**
 * Preview image of an article or product page from its photo: 1200 × 630 JPEG (link previews do not all
 * show AVIF or WebP), cut from the middle. The photo is the title image of the page, or, with
 * `art: 'vorschaubild'`, one that only serves as preview (the page does not show it as title image).
 * The alt text names which of the two it is and the site (in the language of the page), like the
 * default preview image does.
 */
export async function artikelVorschau(
  bild: ImageMetadata,
  alt: string,
  site: URL | undefined,
  sprache: Sprache = 'de',
  art: 'titelbild' | 'vorschaubild' = 'titelbild',
): Promise<Vorschau> {
  const nurVorschau = art === 'vorschaubild';
  if (bild.width < OG.breite)
    throw new Error(
      `${nurVorschau ? 'Vorschaubild' : 'Titelbild'} ${bild.src}: mindestens ${OG.breite} px breit nötig`,
    );
  const bildDaten = await getImage({
    src: bild,
    width: OG.breite,
    height: OG.hoehe,
    fit: 'cover',
    format: 'jpg',
    quality: 80,
    layout: 'none',
  });
  return {
    url: new URL(bildDaten.src, site ?? 'http://localhost').href,
    breite: OG.breite,
    hoehe: OG.hoehe,
    typ: 'image/jpeg',
    alt:
      sprache === 'en'
        ? `${nurVorschau ? 'Preview' : 'Title'} image at ${SITE_EN.name}: ${alt}`
        : `${nurVorschau ? 'Vorschaubild' : 'Titelbild'} bei ${SITE.name}: ${alt}`,
  };
}

/**
 * All photos and charts (SVG) in src/assets/bilder, by their path from the project root
 * (/src/assets/bilder/x.jpg).
 */
const FOTOS = import.meta.glob<ImageMetadata>('/src/assets/bilder/*.{jpg,jpeg,png,webp,svg}', {
  eager: true,
  import: 'default',
});

/** A photo by its path relative to an article in src/content/blog (../../assets/bilder/x.jpg). */
export function fotoAusArtikel(pfad: string): ImageMetadata {
  const bild = FOTOS[new URL(pfad, 'file:///src/content/blog/').pathname];
  if (!bild) throw new Error(`Bild im Artikel nicht gefunden: ${pfad} (erwartet in src/assets/bilder/)`);
  return bild;
}

/**
 * Maps every local image of an article body (paths relative to src/content/blog/) to the absolute
 * URL of a built WebP, so the Markdown version (/blog/<id>.md) links to a file that exists.
 * Images outside src/assets/bilder are an error: the build should fail rather than ship a dead link.
 */
export async function markdownBildAdressen(body: string, site: URL | undefined): Promise<Record<string, string>> {
  const adressen: Record<string, string> = {};
  for (const m of body.matchAll(MARKDOWN_BILD)) {
    const pfad = m[2];
    if (adressen[pfad]) continue;
    const bild = fotoAusArtikel(pfad);
    // a chart (SVG) stays SVG: as WebP it would lose its dark colours and be drawn with other fonts
    const gebaut =
      bild.format === 'svg'
        ? await getImage({ src: bild, format: 'svg', layout: 'none' })
        : await getImage({ src: bild, width: Math.min(bild.width, 1080), format: 'webp', layout: 'none' });
    adressen[pfad] = new URL(gebaut.src, site ?? 'http://localhost').href;
  }
  return adressen;
}
