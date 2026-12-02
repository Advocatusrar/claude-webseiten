// Feed of the published articles of one language: collects the data for the pure builder in rss.ts.
// Used by the endpoint src/pages/rss.xml.ts (German). Which languages have a feed: hatFeed().
import { alleArtikel } from './blog';
import { rssFeed } from './rss';
import { feedPfad, hatFeed, seitenPfad, SPRACHEN, type Sprache } from './sprache';
import { UI } from './ui';
import { absoluteUrl, pfade } from './url';

/** The RSS document for the published articles of `sprache`, newest first. */
export async function feedFuerSprache(sprache: Sprache): Promise<string> {
  const blog = seitenPfad('blog', sprache);
  // Articles and their paths exist for German only (see FEED_SPRACHEN in sprache.ts).
  if (!hatFeed(sprache) || blog === undefined) throw new Error(`feed: no feed for language "${sprache}"`);
  const info = SPRACHEN[sprache];
  return rssFeed({
    title: info.seite.name,
    link: absoluteUrl(blog),
    description: UI[sprache].feed.beschreibung,
    language: info.code,
    selfLink: absoluteUrl(feedPfad(sprache)),
    eintraege: (await alleArtikel()).map((a) => ({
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
