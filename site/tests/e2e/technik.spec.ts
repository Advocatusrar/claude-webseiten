// The technique of striking sparks on every delivered page (operator's decision of 23 December 2026, site/CLAUDE.md,
// "Stil", for all texts in both languages): children and beginners hold the striker still and pull the rod back, the
// rod hangs in the air; only experienced users push. So no page (HTML text, text attributes and JSON-LD), no Markdown
// version of an article, no llms.txt and no feed names the direction of the strike („Zugrichtung“ / "direction of the
// strike"), pushing the striker or a movement away from the body (also the tinder pushed away with the striker, decision
// of 28 December 2026), the rod on the ground, or the tip of the rod right at the tinder at the start (decision of 30
// December 2026: the hand with the striker lies there), except for experienced users (patterns and exceptions in
// technik.ts, checked with synthetic sentences in tests/unit/technik.test.ts). Each page in
// the patterns of its language (English under /en/). Words, not the wording: the texts are the operator's.
// Control: the check reaches the text of the two articles for beginners and children in both languages (using a rod,
// ferro rods with children), which name the technique of the decision: pulling the rod back, the rod in the air. A
// draft is not delivered and not checked (the article for left-handers is to be rewritten by the operator before it is
// published, 23 December 2026).
// Reads the HTML of the crawl (crawl.ts), loads no page, so it runs in one project.
import { expect } from '@playwright/test';
import { htmlSeiten, pfad, test } from './crawl';
import { ohneBasisPfad, spracheAusPfad, type Sprache } from './hilfen';
import { NUR_DESKTOP_DUNKEL } from './projekte';
import { htmlBloecke, markdownBloecke, technikFunde } from './technik';

/** The articles for beginners and children (path without base) that describe the technique, per language. */
const KONTROLLE: { pfad: string; sprache: Sprache }[] = [
  { pfad: 'blog/feuerstahl-benutzen/', sprache: 'de' },
  { pfad: 'blog/feuerstahl-mit-kindern/', sprache: 'de' },
  { pfad: 'en/blog/how-to-use-a-ferro-rod/', sprache: 'en' },
  { pfad: 'en/blog/ferro-rods-with-children/', sprache: 'en' },
];
/** Words of the decided technique: pulling the rod back, the rod hanging in the air. */
const TECHNIK: Record<Sprache, { zurueck: RegExp; luft: RegExp }> = {
  de: { zurueck: /zurück(?:zu)?zieh|zurückgezogen/iu, luft: /\bin der Luft\b/iu },
  en: { zurueck: /\bpull(?:s|ed|ing)?\s+(?:the\s+rod\s+)?back\b/i, luft: /\bin the air\b/i },
};

test(
  'no page, Markdown version, llms.txt or feed names the direction of the strike, pushing, the rod on the ground or the rod tip right at the tinder, except for experienced users',
  { tag: NUR_DESKTOP_DUNKEL },
  async ({ crawl, baseURL }) => {
    const ohneBasis = (adresse: string) => ohneBasisPfad(adresse, baseURL!);
    const html = htmlSeiten(crawl);
    const dateien = crawl.abrufe.filter(
      (a) =>
        a.status === 200 &&
        a.text !== null &&
        (a.typ.startsWith('text/markdown') || /\/(?:llms\.txt|rss\.xml)$/.test(pfad(a.url))),
    );
    // every page and file of this kind is read: all sitemap pages, every article's Markdown version, llms.txt, both feeds
    const gelesen = new Set([...html, ...dateien].map((a) => ohneBasis(a.url)));
    expect(
      crawl.sitemap.map(ohneBasis).filter((p) => !gelesen.has(p)),
      'sitemap pages not read',
    ).toEqual([]);
    expect(
      crawl.sitemap
        .map(ohneBasis)
        .filter((p) => /^(?:en\/)?blog\/(?!zielgruppe\/|audience\/)[^/]+\/$/.test(p))
        .map((p) => p.replace(/\/$/, '.md'))
        .filter((p) => !gelesen.has(p)),
      'articles whose Markdown version was not read',
    ).toEqual([]);
    expect(
      ['llms.txt', 'rss.xml', 'en/rss.xml'].filter((p) => !gelesen.has(p)),
      'llms.txt and the feeds',
    ).toEqual([]);

    const funde: string[] = [];
    const bloeckeVon = new Map<string, string[]>();
    for (const a of html) {
      const p = ohneBasis(a.url);
      const bloecke = htmlBloecke(a.text ?? '');
      bloeckeVon.set(p, bloecke);
      for (const f of technikFunde(bloecke, spracheAusPfad(p))) funde.push(`/${p}: ${f.art}: „${f.satz}“`);
    }
    for (const a of dateien) {
      const p = ohneBasis(a.url);
      for (const f of technikFunde(markdownBloecke(a.text ?? ''), spracheAusPfad(p)))
        funde.push(`/${p}: ${f.art}: „${f.satz}“`);
    }
    expect(funde).toEqual([]);

    // Control: the text of the articles for beginners and children is reached and names the decided technique.
    for (const { pfad: p, sprache } of KONTROLLE) {
      const text = (bloeckeVon.get(p) ?? []).join('\n');
      expect(text, `/${p}: read`).not.toBe('');
      expect(text, `/${p}: pulling the rod back`).toMatch(TECHNIK[sprache].zurueck);
      expect(text, `/${p}: the rod in the air`).toMatch(TECHNIK[sprache].luft);
    }
  },
);
