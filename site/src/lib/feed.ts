// Feed of the published articles of one language: collects the data for the pure builder in rss.ts.
// Used by the endpoints src/pages/rss.xml.ts and src/pages/en/rss.xml.ts.
import { artikelFuerSprache } from './blog';
import { rssFeed } from './rss';
import { feedPfad, feedSeitenPfad, SPRACHEN, STANDARDSPRACHE, type Sprache } from './sprache';
import { UI } from './ui';
import { absoluteUrl, pfade } from './url';

/** The RSS document for the published articles of `sprache`, newest first. */
export async function feedFuerSprache(sprache: Sprache): Promise<string> {
  const info = SPRACHEN[sprache];
  const artikel = await artikelFuerSprache(sprache);
  // Article paths exist for German only. English articles get /en/blog/<english-slug>/ (spec item 2)
  // together with their own mapping; until then fail the build instead of linking German paths.
  if (sprache !== STANDARDSPRACHE && artikel.length > 0) {
    throw new Error(`feed: no article path defined for language "${sprache}"`);
  }
  return rssFeed({
    title: info.seite.name,
    link: absoluteUrl(feedSeitenPfad(sprache)),
    description: UI[sprache].feed.beschreibung,
    language: info.code,
    selfLink: absoluteUrl(feedPfad(sprache)),
    eintraege: artikel.map((a) => ({
      title: a.data.title,
      link: absoluteUrl(pfade.artikel(a.id)),
      pubDate: a.data.pubDate,
      description: a.data.description,
    })),
  });
}

/** Response of a feed endpoint. (Static hosting decides the content type of the built file.) */
export async function feedAntwort(sprache: Sprache): Promise<Response> {
  return new Response(await feedFuerSprache(sprache), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
