import { SITE } from '../site';
import { autorPfad } from './autor';
import type { Vorschau } from './bilder';
import { SPRACHEN, seitenPfad, type Sprache } from './sprache';
import { absoluteUrl } from './url';

/**
 * Default preview image for link previews and structured data (public/og-bild.png, 1200 × 630):
 * the logo on the page background. Articles with a title image or a `vorschaubild` use that photo instead
 * (src/lib/bilder.ts).
 */
export const VORSCHAUBILD = {
  pfad: 'og-bild.png',
  breite: 1200,
  hoehe: 630,
  alt: `Logo von ${SITE.name}: ein grünes F, ein oranges Und-Zeichen und ein graues S aus Metall, um das F fliegen Funken`,
} as const;

/** Alternative text of the preview image in the language of the page. */
export function vorschaubildAlt(sprache: Sprache): string {
  return sprache === 'en'
    ? `Logo of ${SPRACHEN.en.seite.name}: a green F, an orange ampersand and a grey metal S, with sparks flying around the F`
    : VORSCHAUBILD.alt;
}

/**
 * Preview image of the start pages (public/og-start.jpg and og-start-en.jpg, 1200 × 630): the operator's photo of many
 * ferro rods and strikers on a board, with logo, site name and claim below it. One file per language.
 */
export function startVorschaubild(sprache: Sprache): Vorschau {
  return {
    url: absoluteUrl(sprache === 'en' ? 'og-start-en.jpg' : 'og-start.jpg'),
    breite: 1200,
    hoehe: 630,
    typ: 'image/jpeg',
    alt:
      sprache === 'en'
        ? `Many ferro rods and strikers side by side on a weathered wooden board. Below the photo are the logo and the name ${SPRACHEN.en.seite.name}`
        : `Viele Feuerstähle und Striker nebeneinander auf einem verwitterten Holzbrett. Unter dem Foto stehen das Logo und der Name ${SITE.name}`,
  };
}

/** The site as publisher, under its name in the given language and with that language's start page. */
export function organisation(sprache: Sprache) {
  return {
    '@type': 'Organization',
    name: SPRACHEN[sprache].seite.name,
    url: absoluteUrl(seitenPfad('start', sprache) ?? ''),
    // public/logo.png: the logo, square, 512 × 512.
    logo: absoluteUrl('logo.png'),
  } as const;
}

export const ORGANISATION = organisation('de');

/**
 * Author for BlogPosting JSON-LD, matching the visible "Autor" line: always a person. The operator with the address of
 * his page in the given language, like the link in that line (src/lib/autor.ts).
 */
export function autorLd(autor: string, sprache: Sprache = 'de') {
  const pfad = autorPfad(autor, sprache);
  return { '@type': 'Person', name: autor.trim(), ...(pfad !== undefined && { url: absoluteUrl(pfad) }) };
}

export interface Krume {
  name: string;
  /** Internal path without base, e.g. 'blog/'. */
  pfad: string;
}

export function breadcrumbLd(krumen: Krume[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: krumen.map((k, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: k.name,
      item: absoluteUrl(k.pfad),
    })),
  };
}
