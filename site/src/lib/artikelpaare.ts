// The pairs of German and English pages that come from the content collections: articles
// (blog <-> blog-en) and target group pages. The one place that derives them; Base.astro
// (switcher, hreflang), Ueberschriften.astro (links to English pages that do not exist yet), the
// English start page and the target group pages read the result, and src/lib/sprache.ts
// (seitenpaar, gegenstuecke, fehltInSprache) takes it as `WeitereSeiten`.
//
// Rules (docs/spec-englisch.md, items 2 to 4 and 10):
// - An English article names its German original (`original`, the slug of the German article). Only
//   published articles count: a draft is no page. An English article whose original is missing or a
//   draft stops the build, and so do two English articles for one original; the translation must not
//   go online before the original (nor next to a second translation of it).
// - A German article without an English counterpart has no pair: no switcher, no hreflang.
// - Product pages of sets (src/lib/produktseiten.ts) are pairs as well: a German product text and the English one that
//   names it as `original`.
// - The English page of a target group exists for every target group with at least one published
//   English article (src/pages/en/blog/audience/[audience].astro), under its English id from
//   ZIELGRUPPEN_EN. The German page exists for every target group (it is noindex while empty, which
//   the pages handle with gegenstueckNoindex). A group without `inSuche` (labels.ts) is noindex in both languages and
//   keeps the switcher (sprachwahlTrotzNoindex in Base.astro).
import { alleArtikel, alleArtikelEn, fuerZielgruppe, type Artikel, type ArtikelEn } from './blog';
import { ZIELGRUPPEN_EN, ZIELGRUPPEN_IDS } from './labels';
import { produktseitenPfade } from './produktseiten';
import type { WeitereSeiten } from './sprache';
import { pfade, pfadeEn } from './url';

export interface Artikelpaar {
  de: Artikel;
  en: ArtikelEn;
}

/**
 * Pairs the published English articles with their German originals. Throws if an original is not a
 * published German article or is named by two English articles.
 * @param de published German articles
 * @param en published English articles
 */
export function artikelPaareAus(de: readonly Artikel[], en: readonly ArtikelEn[]): Artikelpaar[] {
  const jeId = new Map(de.map((a) => [a.id, a]));
  const vergeben = new Map<string, string>();
  return en.map((e) => {
    const original = jeId.get(e.data.original);
    if (!original) {
      throw new Error(
        `English article "${e.id}" (src/content/blog-en): original "${e.data.original}" is not a published German article ` +
          `(missing, a draft, or a typo). An English article goes online only together with its original.`,
      );
    }
    const schon = vergeben.get(original.id);
    if (schon !== undefined) {
      throw new Error(`English articles "${schon}" and "${e.id}" both translate the German article "${original.id}".`);
    }
    vergeben.set(original.id, e.id);
    return { de: original, en: e };
  });
}

/** The pairs of the published articles of both collections. */
export async function artikelpaare(): Promise<Artikelpaar[]> {
  return artikelPaareAus(await alleArtikel(), await alleArtikelEn());
}

/**
 * The pairs of article pages and target group pages as paths without base. Target group pairs only
 * for the target groups that have an English page (at least one published English article).
 */
export function weitereSeitenAus(paare: readonly Artikelpaar[]): WeitereSeiten {
  const en = paare.map((p) => p.en);
  return {
    paare: [
      ...paare.map((p) => ({ de: pfade.artikel(p.de.id), en: pfadeEn.artikel(p.en.id) })),
      ...ZIELGRUPPEN_IDS.filter((z) => fuerZielgruppe(en, z).length > 0).map((z) => ({
        de: pfade.zielgruppe(z),
        en: pfadeEn.zielgruppe(ZIELGRUPPEN_EN[z].id),
      })),
    ],
  };
}

/**
 * The pairs of article, target group and product pages (src/lib/produktseiten.ts) for `seitenpaar()`, `gegenstuecke()` and
 * `fehltInSprache()`. A product page that is noindex still has its pair; Base.astro leaves out switcher and hreflang then.
 */
export async function weitereSeiten(): Promise<WeitereSeiten> {
  const artikel = weitereSeitenAus(await artikelpaare());
  return { paare: [...artikel.paare, ...(await produktseitenPfade())] };
}
