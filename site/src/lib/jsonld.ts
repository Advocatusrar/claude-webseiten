import { SITE } from '../site';
import { SPRACHEN, seitenPfad, type Sprache } from './sprache';
import { absoluteUrl } from './url';

/** Preview image for link previews and structured data (public/og-bild.png, 1200 × 630). */
export const VORSCHAUBILD = {
  pfad: 'og-bild.png',
  breite: 1200,
  hoehe: 630,
  alt: `Logo von ${SITE.name}: ein Feuerstahl, von dem Funken springen`,
} as const;

/** Alternative text of the preview image in the language of the page. */
export function vorschaubildAlt(sprache: Sprache): string {
  return sprache === 'en'
    ? `Logo of ${SPRACHEN.en.seite.name}: a ferro rod with sparks flying from it`
    : VORSCHAUBILD.alt;
}

/** The site as publisher, under its name in the given language and with that language's start page. */
export function organisation(sprache: Sprache) {
  return {
    '@type': 'Organization',
    name: SPRACHEN[sprache].seite.name,
    url: absoluteUrl(seitenPfad('start', sprache) ?? ''),
    logo: absoluteUrl('logo.png'),
  } as const;
}

export const ORGANISATION = organisation('de');

/** Author for BlogPosting JSON-LD, matching the visible "Autor" line: always a person. */
export function autorLd(autor: string) {
  return { '@type': 'Person', name: autor.trim() };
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
