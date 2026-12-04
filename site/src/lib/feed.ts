// Feed of the published articles of one language: collects the data for the pure builder in rss.ts.
// Used by the endpoints src/pages/rss.xml.ts (German) and src/pages/en/rss.xml.ts (English). Which
// languages have a feed: hatFeed().
import { artikelDerSprache } from './blog';
import { rssFeed } from './rss';
import { feedPfad, hatFeed, seitenPfad, SPRACHEN, type Sprache } from './sprache';
import { UI } from './ui';
import { absoluteUrl, pfade, pfadeEn } from './url';

/** The RSS document for the published articles of `sprache`, newest first. */
export async function feedFuerSprache(sprache: Sprache): Promise<string> {
  const blog = seitenPfad('blog', sprache);
  if (!hatFeed(sprache) || blog === undefined) throw new Error(`feed: no feed for language "${sprache}"`);
  const info = SPRACHEN[sprache];
  return rssFeed({
    title: info.seite.name,
    link: absoluteUrl(blog),
    description: UI[sprache].feed.beschreibung,
    language: info.code,
    selfLink: absoluteUrl(feedPfad(sprache)),
    eintraege: (await artikelDerSprache(sprache)).map((a) => ({
      title: a.data.title,
      link: absoluteUrl((sprache === 'en' ? pfadeEn : pfade).artikel(a.id)),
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
