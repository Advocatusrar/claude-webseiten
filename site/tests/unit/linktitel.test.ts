// Links that name an article by its title, after the new title of the striker article (operator's approval of
// 1 January 2027, M28 28a: „Striker für Feuerstahl: worauf achten?“ / "Ferro rod striker: what to look for", before
// „Was gibt es beim Striker zu beachten?“ / "Buying a striker: what to look for"; together with all visible links and
// mentions of the old title; German spelling with a capital „Worauf“ since 2 January 2027, as the other articles write
// it after the colon, in every link with this title):
// - the titles of the two articles, written out;
// - every Markdown link in an article (both collections, drafts included, as they go online later) to another article
//   of its collection whose text reads as a title (it has a colon or ends with a question mark) is exactly the current
//   title of that article, so renaming an article cannot leave its old title on a link. A link with an anchor whose
//   text reads as a title names the heading it leads to (the striker article links „Welcher Winkel passt zu deinem
//   Striker?“ / "Which angle suits your striker?" in „Feuerstahl richtig benutzen“): its text is exactly that heading
//   of the target article (the heading whose id is the anchor) or the title of the article, so renaming a heading
//   cannot leave its old wording on a link either. Other link texts („guten Striker“, „Striker-Artikel“) are no
//   titles; links to articles that do not exist yet turn into text with „(Artikel folgt)“ (src/lib/verweise.ts) and
//   have no title to compare;
// - the old titles of the striker article, including the even older „Striker kaufen: Worauf du achten solltest“ that
//   the left-handers' draft still linked and the spelling with a small „worauf“ of 1 January 2027, stand in no source
//   of the site, in no rule file and not in the glossary.
// The button on the start pages: startseite-hauptakteur.test.ts; llms.txt, the lists and the JSON-LD take the title
// from the article.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { anker } from './abschnitte';
import { sammlungAusDateien, type Sammlung } from './sammlungen';

const SAMMLUNGEN: Sammlung[] = ['blog', 'blog-en'];

/** The striker article in both languages and its title since 1 January 2027 (German spelling of 2 January 2027). */
const STRIKER = {
  blog: { id: 'striker-worauf-achten', titel: 'Striker für Feuerstahl: Worauf achten?' },
  'blog-en': { id: 'buying-a-striker', titel: 'Ferro rod striker: what to look for' },
} as const;

/** Former titles of the striker article and the one the left-handers' draft linked, written out. */
const ALTE_TITEL = [
  'Was gibt es beim Striker zu beachten?',
  'Buying a striker: what to look for',
  'Striker kaufen: Worauf du achten solltest',
  'Striker für Feuerstahl: worauf achten?',
];

/** A link text that reads as a title: with a colon, or ending with a question mark. */
const WIE_EIN_TITEL = /:|\?$/;

/** Markdown links of a text to another article of the same collection (../<slug>/ with an optional anchor). */
function artikelLinks(text: string): { text: string; slug: string; anker?: string }[] {
  return [...text.matchAll(/\[([^\]]+)\]\(\.\.\/([a-z0-9-]+)\/(?:#([^)\s]*))?\)/g)].map((m) => ({
    text: m[1].replace(/\s+/g, ' ').trim(),
    slug: m[2],
    anker: m[3] === undefined ? undefined : decodeURIComponent(m[3]),
  }));
}

/** The headings (## to ######) of a Markdown body by their id, as Astro forms it (abschnitte.ts). */
function ueberschriften(body: string): Map<string, string> {
  return new Map(
    [...body.matchAll(/^#{2,6}[ \t]+(.+?)[ \t]*#*[ \t]*$/gm)].map((m) => [anker(m[1]), m[1].replace(/\s+/g, ' ')]),
  );
}

describe('the title of the striker article (1 January 2027)', () => {
  it.each(SAMMLUNGEN)('%s: the title of the striker article is the approved one', (name) => {
    const artikel = sammlungAusDateien(name).find((a) => a.id === STRIKER[name].id);
    expect(artikel, STRIKER[name].id).toBeDefined();
    expect(artikel!.data.title).toBe(STRIKER[name].titel);
  });
});

describe('links that name an article by its title', () => {
  it('the test finds title links: the links to the striker article in both buying guides and in the left-handers’ draft, and the links with an anchor to the heading on the angle', () => {
    const gefunden = SAMMLUNGEN.flatMap((name) =>
      sammlungAusDateien(name).flatMap((a) =>
        artikelLinks(a.body ?? '')
          .filter((l) => l.slug === STRIKER[name].id && WIE_EIN_TITEL.test(l.text))
          .map((l) => `${name}/${a.id}: ${l.text}`),
      ),
    );
    expect(gefunden).toEqual(
      expect.arrayContaining([
        `blog/feuerstahl-worauf-achten: ${STRIKER.blog.titel}`,
        `blog/feuerstahl-fuer-linkshaender: ${STRIKER.blog.titel}`,
        `blog-en/buying-a-ferro-rod: ${STRIKER['blog-en'].titel}`,
      ]),
    );
    const mitAnker = SAMMLUNGEN.flatMap((name) =>
      sammlungAusDateien(name).flatMap((a) =>
        artikelLinks(a.body ?? '')
          .filter((l) => l.anker !== undefined && WIE_EIN_TITEL.test(l.text))
          .map((l) => `${name}/${a.id} → ${l.slug}#${l.anker}: ${l.text}`),
      ),
    );
    expect(mitAnker).toEqual(
      expect.arrayContaining([
        'blog/striker-worauf-achten → feuerstahl-benutzen#welcher-winkel-passt-zu-deinem-striker: Welcher Winkel passt zu deinem Striker?',
        'blog-en/buying-a-striker → how-to-use-a-ferro-rod#which-angle-suits-your-striker: Which angle suits your striker?',
      ]),
    );
  });

  it.each(SAMMLUNGEN)(
    '%s: every link to another article whose text reads as a title is the current title of that article, with an anchor the heading it leads to',
    (name) => {
      const artikel = sammlungAusDateien(name);
      const titel = new Map(artikel.map((a) => [a.id, a.data.title]));
      const koepfe = new Map(artikel.map((a) => [a.id, ueberschriften(a.body ?? '')]));
      const funde: string[] = [];
      let geprueft = 0;
      let mitAnker = 0;
      for (const a of artikel)
        for (const l of artikelLinks(a.body ?? '')) {
          if (!WIE_EIN_TITEL.test(l.text) || !titel.has(l.slug) || l.slug === a.id) continue;
          geprueft += 1;
          if (l.anker === undefined) {
            if (l.text !== titel.get(l.slug))
              funde.push(`${a.id} → ${l.slug}: „${l.text}“ statt „${titel.get(l.slug)}“`);
            continue;
          }
          mitAnker += 1;
          const kopf = koepfe.get(l.slug)!.get(l.anker);
          if (l.text !== kopf && l.text !== titel.get(l.slug))
            funde.push(
              `${a.id} → ${l.slug}#${l.anker}: „${l.text}“ statt ${kopf === undefined ? 'einer Überschrift mit diesem Anker' : `„${kopf}“`}`,
            );
        }
      expect(geprueft, 'title links found').toBeGreaterThan(0);
      expect(mitAnker, 'title links with an anchor found').toBeGreaterThan(0);
      expect(funde).toEqual([]);
    },
  );
});

describe('the old titles of the striker article', () => {
  const WURZEL = fileURLToPath(new URL('../../../', import.meta.url));
  /** The text files under a folder of the repository, recursively. */
  const dateien = (ordner: string): string[] =>
    readdirSync(join(WURZEL, ordner)).flatMap((n) => {
      const pfad = join(ordner, n);
      return statSync(join(WURZEL, pfad)).isDirectory()
        ? dateien(pfad)
        : /\.(?:md|mdx|astro|ts|mjs|js|json|txt|css|svg|yml|yaml)$/.test(n)
          ? [pfad]
          : [];
    });

  it('stand in no source of the site, no rule file and not in the glossary', () => {
    const quellen = [...dateien('site/src'), ...dateien('site/public'), ...dateien('.claude/rules'), 'docs/glossar.md'];
    expect(quellen.length, 'files read').toBeGreaterThan(100);
    const funde = quellen.flatMap((pfad) => {
      const inhalt = readFileSync(join(WURZEL, pfad), 'utf8');
      return ALTE_TITEL.filter((t) => inhalt.includes(t)).map((t) => `${pfad}: „${t}“`);
    });
    expect(funde).toEqual([]);
  });
});
