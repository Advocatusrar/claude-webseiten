import { getCollection, type CollectionEntry } from 'astro:content';
import type { Sprache } from './sprache';
import { ZIELGRUPPEN, type Thema, type Zielgruppe } from './labels';

/** A German article (collection `blog`). */
export type Artikel = CollectionEntry<'blog'>;
/** An English article (collection `blog-en`): the same fields plus `original`, the slug of the German article. */
export type ArtikelEn = CollectionEntry<'blog-en'>;
/** An article of either language: the helpers below work on both. */
export type ArtikelAlle = Artikel | ArtikelEn;

function neuesteZuerst<T extends ArtikelAlle>(artikel: T[], sprache: Sprache = 'de'): T[] {
  const ort = sprache === 'en' ? 'en-GB' : 'de';
  return artikel.sort(
    (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime() || a.data.title.localeCompare(b.data.title, ort),
  );
}

/** All published articles (no drafts), newest first. Used for lists, llms.txt, sitemap and .md. */
export async function alleArtikel(): Promise<Artikel[]> {
  return neuesteZuerst(await getCollection('blog', ({ data }) => !data.draft));
}

/** All published English articles (no drafts), newest first. */
export async function alleArtikelEn(): Promise<ArtikelEn[]> {
  return neuesteZuerst(await getCollection('blog-en', ({ data }) => !data.draft), 'en');
}

/**
 * An article has a title image or a preview-only image, not both: the preview-only one would silently take the place of
 * the title image in the link previews. Checked here and not in the schema, which stays a plain object.
 */
function mitEinemFoto<T extends ArtikelAlle>(artikel: T[]): T[] {
  for (const { collection, id, data } of artikel)
    if (data.titelbild && data.vorschaubild)
      throw new Error(
        `${collection}/${id}: „titelbild“ und „vorschaubild“ schließen sich aus. Ein Titelbild ist schon das Vorschaubild, also „vorschaubild“ entfernen.`,
      );
  return artikel;
}

/**
 * Articles that get an HTML page: in `astro dev` also drafts (so authors can
 * preview them, marked as draft and noindex), in the build only published ones.
 */
export async function artikelSeiten(): Promise<Artikel[]> {
  return mitEinemFoto(import.meta.env.DEV ? neuesteZuerst(await getCollection('blog')) : await alleArtikel());
}

/** Same for English articles: drafts only in `astro dev`. */
export async function artikelSeitenEn(): Promise<ArtikelEn[]> {
  return mitEinemFoto(
    import.meta.env.DEV ? neuesteZuerst(await getCollection('blog-en'), 'en') : await alleArtikelEn(),
  );
}

/** The articles of one language: German or English. */
export async function artikelDerSprache(sprache: Sprache): Promise<ArtikelAlle[]> {
  return sprache === 'en' ? alleArtikelEn() : alleArtikel();
}

export function mitThema<T extends ArtikelAlle>(artikel: T[], thema: Thema): T[] {
  return artikel.filter((a) => a.data.themen.includes(thema));
}

export function fuerZielgruppe<T extends ArtikelAlle>(artikel: T[], zielgruppe: Zielgruppe): T[] {
  return artikel.filter((a) => a.data.zielgruppen.includes(zielgruppe));
}

/** The slug of the German article an article is or translates (`original`). */
const slugDeutsch = (a: ArtikelAlle): string => ('original' in a.data ? a.data.original : a.id);

/**
 * The articles of a target group page: those of `fuerZielgruppe`, but the articles named by `zuerst` in
 * ZIELGRUPPEN (labels.ts) first, in the order of that list, as far as they are in it. An English article counts
 * as the article it translates (`original`). All others keep their order. It is only for the target group
 * pages; counts and other lists use `fuerZielgruppe`.
 */
export function zielgruppenArtikel<T extends ArtikelAlle>(artikel: T[], zielgruppe: Zielgruppe): T[] {
  const zuerst = ZIELGRUPPEN[zielgruppe].zuerst ?? [];
  const platz = (a: ArtikelAlle) => {
    const i = zuerst.findIndex((z) => z.slug === slugDeutsch(a));
    return i === -1 ? zuerst.length : i;
  };
  // the sort is stable: articles without a place of their own stay newest first
  return [...fuerZielgruppe(artikel, zielgruppe)].sort((a, b) => platz(a) - platz(b));
}

/** The sentence on the card of an article on a target group page (`zuerst` in ZIELGRUPPEN), if it has one. */
export function zielgruppenSatz(a: ArtikelAlle, zielgruppe: Zielgruppe, sprache: Sprache): string | undefined {
  return ZIELGRUPPEN[zielgruppe].zuerst?.find((z) => z.slug === slugDeutsch(a))?.satz[sprache];
}

/**
 * Date of the last change: the later of `updatedDate ?? stand` and `pubDate`. It is used as dateModified, as
 * article:modified_time and as lastmod in the sitemap, so it is never earlier than datePublished (an English
 * translation is published later than the check date it takes over from the German original). The page footer
 * "Page last checked" does not use it: it stays `updatedDate ?? stand`.
 */
export function zuletztGeaendert(a: ArtikelAlle): Date {
  const geaendert = a.data.updatedDate ?? a.data.stand;
  return geaendert.getTime() < a.data.pubDate.getTime() ? a.data.pubDate : geaendert;
}

/**
 * The date behind "Updated" in the meta line of an article: `zuletztGeaendert()` if it is later than the publication
 * date, otherwise none (the publication date is then the date of the last change). So the last date of the line is
 * always dateModified.
 */
export function aktualisiertAm(a: ArtikelAlle): Date | undefined {
  const geaendert = zuletztGeaendert(a);
  return geaendert.getTime() > a.data.pubDate.getTime() ? geaendert : undefined;
}

/**
 * Related articles (up to 3): first those sharing a topic, sorted by the number of
 * shared topics, then shared target groups, then newest first. If fewer than 2
 * share a topic, the list is filled up to 2 with articles for the same target groups.
 */
export function verwandteArtikel<T extends ArtikelAlle>(aktuell: T, alle: T[], anzahl = 3, mindestens = 2): T[] {
  const gemeinsam = <U>(a: readonly U[], b: readonly U[]) => a.filter((x) => b.includes(x)).length;
  const bewertet = alle
    .filter((a) => a.id !== aktuell.id)
    .map((a) => ({
      a,
      themen: gemeinsam(a.data.themen, aktuell.data.themen),
      gruppen: gemeinsam(a.data.zielgruppen, aktuell.data.zielgruppen),
    }))
    .sort(
      (x, y) => y.themen - x.themen || y.gruppen - x.gruppen || y.a.data.pubDate.getTime() - x.a.data.pubDate.getTime(),
    );
  const gleichesThema = bewertet.filter((x) => x.themen > 0).slice(0, anzahl);
  const auffuellen = bewertet
    .filter((x) => x.themen === 0 && x.gruppen > 0)
    .slice(0, Math.max(0, mindestens - gleichesThema.length));
  return [...gleichesThema, ...auffuellen].map((x) => x.a);
}

/** Articles with a single-segment id get a Markdown version under /blog/<id>.md (/en/blog/<id>.md). */
export function hatMarkdownFassung(a: ArtikelAlle): boolean {
  return !a.id.includes('/');
}
