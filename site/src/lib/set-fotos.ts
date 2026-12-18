// The photos of the sets, for the thumbnail on the card of the set on the comparison page (src/components/Messdaten.astro).
// ONE place for all of them: to give another set a thumbnail, put its photo in src/assets/bilder/ (cropped, scaled down,
// without metadata), import it here and add one entry under the id of the set (the product id, e.g.
// "set-wildo-fire-flash-pro-large"), with an alt text in both languages that says only what is in the picture. Then
// add the photo to docs/bildnachweise.md (source and place of use). A set without an entry has a card without a picture. An id that is no measured set stops the build
// (`pruefeSetFotos`, called by the two comparison pages with the sets of the whole collection).
import type { ImageMetadata } from 'astro';
import type { Sprache } from './sprache';
import beast8 from '../assets/bilder/beast-8-set.jpg';

export interface SetFoto {
  bild: ImageMetadata;
  /** What the photo shows, per language of the page. */
  alt: Record<Sprache, string>;
}

/** Photo of a set by the product id of the set. */
export const SET_FOTOS: Readonly<Record<string, SetFoto>> = {
  'set-forest-fundamentals-beast-8-zoll': {
    bild: beast8,
    // The same texts as `bild_alt` of the product texts of the set (src/content/produkttexte*), which show the same photo.
    alt: {
      de: 'Forest Fundamentals Beast 8 mit Original-Striker und schwarzem Paracord auf einer Baumscheibe im Wald',
      en: 'Forest Fundamentals Beast 8 with its original striker and black paracord on a log slice in the woods',
    },
  },
};

/**
 * Build-time guard: every key of `SET_FOTOS` has to be the id of a measured set, otherwise the photo would silently show
 * nowhere (a typo in the id). Called by the comparison pages with the sets of the whole collection (not by the component,
 * which is also rendered with a subset of the sets). Without any measured set (no cards at all) there is nothing to check.
 * Throws with the ids that are no set.
 */
export function pruefeSetFotos(setIds: readonly string[]): void {
  if (setIds.length === 0) return;
  const unbekannt = Object.keys(SET_FOTOS).filter((id) => !setIds.includes(id));
  if (unbekannt.length > 0)
    throw new Error(
      `src/lib/set-fotos.ts: ${unbekannt.map((id) => `"${id}"`).join(', ')} ${unbekannt.length === 1 ? 'is' : 'are'} not (a) measured set id(s); the photo would be shown nowhere. Use the product id of a set with measurements.`,
    );
}
