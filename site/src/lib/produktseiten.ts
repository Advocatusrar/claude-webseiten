// Product pages of single sets (/vergleichstest/<id>/, /en/comparison/<id>/): which sets have one and the pairs of German
// and English pages. A set has a product page exactly when it has an entry in the collection produkttexte (German) or
// produkttexte-en (English). Read by the set cards of the comparison pages (a link on the set name only where a page exists), by
// src/lib/artikelpaare.ts (page pairs: switcher and hreflang as soon as neither page is noindex) and by the page layout.
import { getCollection, type CollectionEntry } from 'astro:content';
import { pfade, pfadeEn } from './url';
import type { Sprache } from './sprache';

export type Produkttext = CollectionEntry<'produkttexte'>;
export type ProdukttextEn = CollectionEntry<'produkttexte-en'>;

export interface Produktseitenpaar {
  de: Produkttext;
  en: ProdukttextEn;
}

/**
 * Pairs the English product texts with their German originals. Throws if an English text names no German one, if the two
 * are about different sets, or if two English texts translate the same original; a translation must not hang in the air.
 */
export function produktseitenPaareAus(de: readonly Produkttext[], en: readonly ProdukttextEn[]): Produktseitenpaar[] {
  const jeId = new Map(de.map((t) => [t.id, t]));
  const vergeben = new Map<string, string>();
  return en.map((e) => {
    const original = jeId.get(e.data.original);
    if (!original)
      throw new Error(
        `English product text "${e.id}" (src/content/produkttexte-en): original "${e.data.original}" is not a German product text.`,
      );
    if (original.data.produkt.id !== e.data.produkt.id)
      throw new Error(
        `English product text "${e.id}" is about "${e.data.produkt.id}", its original "${original.id}" about "${original.data.produkt.id}".`,
      );
    const schon = vergeben.get(original.id);
    if (schon !== undefined)
      throw new Error(`English product texts "${schon}" and "${e.id}" both translate "${original.id}".`);
    vergeben.set(original.id, e.id);
    return { de: original, en: e };
  });
}

/** All German and English product texts of the collections, as getCollection gives them. */
export async function produkttexte(): Promise<{ de: Produkttext[]; en: ProdukttextEn[] }> {
  return { de: await getCollection('produkttexte'), en: await getCollection('produkttexte-en') };
}

/** The pairs of product pages of both languages. */
export async function produktseitenPaare(): Promise<Produktseitenpaar[]> {
  const { de, en } = await produkttexte();
  return produktseitenPaareAus(de, en);
}

/** The pairs as paths without base, for `WeitereSeiten` (src/lib/sprache.ts). */
export async function produktseitenPfade(): Promise<Record<Sprache, string>[]> {
  return (await produktseitenPaare()).map((p) => ({ de: pfade.produkt(p.de.id), en: pfadeEn.produkt(p.en.id) }));
}

/** Display name of each set that has a product page in the language (the `name` of its product text): product id -> name. */
export async function produktseitenNamen(sprache: Sprache): Promise<Record<string, string>> {
  const { de, en } = await produkttexte();
  return Object.fromEntries((sprache === 'en' ? en : de).map((t) => [t.data.produkt.id, t.data.name]));
}

/**
 * Path (without base) of the product page of each set that has one in the language: product id of the set -> path. The
 * set cards of the comparison pages link the set name only for the sets in this list.
 */
export async function produktseitenAdressen(sprache: Sprache): Promise<Record<string, string>> {
  const { de, en } = await produkttexte();
  const eintraege = sprache === 'en' ? en : de;
  const pfad = sprache === 'en' ? pfadeEn.produkt : pfade.produkt;
  return Object.fromEntries(eintraege.map((t) => [t.data.produkt.id, pfad(t.id)]));
}

/**
 * Like `produktseitenAdressen`, but only the pages the operator has released (`noindex: false` in the product text of
 * the language). A page that is still `noindex` is not a place to send a reader to, so the set finder links to the card of
 * the set on the comparison page until it is released.
 */
export async function freigegebeneProduktseitenAdressen(sprache: Sprache): Promise<Record<string, string>> {
  const { de, en } = await produkttexte();
  const eintraege = (sprache === 'en' ? en : de).filter((t) => !t.data.noindex);
  const pfad = sprache === 'en' ? pfadeEn.produkt : pfade.produkt;
  return Object.fromEntries(eintraege.map((t) => [t.data.produkt.id, pfad(t.id)]));
}
