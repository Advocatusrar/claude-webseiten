// „Dein Feuerstahl-Set“ / "Your ferro rod set" (FunkenSet.astro, on both start pages since 27 December 2026), rendered
// with the Astro container: where its three lines lead, depending on the published articles the start page passes.
// Since the operator's order of 29 December 2026 drawing and lines go from left to right: striker, cord, rod. The
// striker always leads to the start of the striker article of the language, without an anchor (its question „Warum ist
// der Schaber so wichtig?“ / "Why does the scraper matter so much?", operator, 30 December 2026). Cord and rod lead to the
// buying guide of the language (the cord to the empty span at its point on the cord, the rod to its section on buying)
// until their article of their own is in that list, then to that article: German verbindung-shockcord-worauf-achten and
// feuerstahl-stablaenge, English paracord-or-shock-cord and ferro-rod-length. Any other article, also one whose slug
// differs from those by a letter, changes nothing. The label of the drawing (role img) names the three parts in that
// order too: „Ein Striker, eine orange Schnur und ein Feuerstahl mit Holzgriff.“ (operator, 29 December 2026: „Schnur“
// instead of „Verbindungsschnur“) / "A striker, joined by an orange cord to a ferro rod with a wooden handle.", once,
// whatever articles are published. Right after its heading stands the operator's sentence from the old hero (his order
// of 29 December 2026), word for word, as a paragraph of its own without markup and once in the set, whatever articles
// are published: „Geh raus und sei vorbereitet: mit dem Set, das zu deinem Einsatz passt.“ / "Head outdoors prepared,
// with the set that suits your needs." (where it lies on the start page: tests/e2e/hero-wortlaut.spec.ts). Heading,
// words and questions as delivered, in their order, the targets and what they say: tests/e2e/betreiber-bilder.spec.ts
// (1); where the parts lie in the drawing and which part each link replays: tests/e2e/funken-set.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import FunkenSet from '../../src/components/FunkenSet.astro';
import type { Sprache } from '../e2e/hilfen';
import { url } from '../../src/lib/url';

/**
 * Per language: its articles of their own for cord and rod, and the three targets without them, in the order of the
 * lines (striker, cord, rod).
 */
const ZIELE: Record<Sprache, { eigene: [string, string]; ohne: [string, string, string] }> = {
  de: {
    eigene: ['verbindung-shockcord-worauf-achten', 'feuerstahl-stablaenge'],
    ohne: [
      'blog/striker-worauf-achten/',
      'blog/feuerstahl-worauf-achten/#verbindung',
      'blog/feuerstahl-worauf-achten/#worauf-solltest-du-beim-kauf-achten',
    ],
  },
  en: {
    eigene: ['paracord-or-shock-cord', 'ferro-rod-length'],
    ohne: [
      'en/blog/buying-a-striker/',
      'en/blog/buying-a-ferro-rod/#tether',
      'en/blog/buying-a-ferro-rod/#what-should-you-look-for-when-buying',
    ],
  },
};

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

/** The href of each link of the set, in order. */
async function ziele(sprache: Sprache, artikel: string[]): Promise<string[]> {
  const html = await container.renderToString(FunkenSet, {
    props: { sprache, artikel: artikel.map((id) => ({ id })) },
  });
  const liste = /<ul\b[^>]*>([\s\S]*?)<\/ul>/.exec(html)?.[1] ?? '';
  return [...liste.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)].map((m) => m[1]);
}

/** The label of the drawing, per language: striker, cord and rod in the order of the lines. */
const ZEICHNUNG: Record<Sprache, string> = {
  de: 'Ein Striker, eine orange Schnur und ein Feuerstahl mit Holzgriff.',
  en: 'A striker, joined by an orange cord to a ferro rod with a wooden handle.',
};

/** The operator's sentence below the heading, per language. */
const SATZ: Record<Sprache, string> = {
  de: 'Geh raus und sei vorbereitet: mit dem Set, das zu deinem Einsatz passt.',
  en: 'Head outdoors prepared, with the set that suits your needs.',
};

describe('FunkenSet.astro: the operator’s sentence right after the heading', () => {
  for (const sprache of ['de', 'en'] as const) {
    it(`${sprache}: one paragraph right after the h2, word for word, no markup inside, with or without articles`, async () => {
      for (const artikel of [[], ZIELE[sprache].eigene]) {
        const html = await container.renderToString(FunkenSet, {
          props: { sprache, artikel: artikel.map((id) => ({ id })) },
        });
        const absaetze = [...html.matchAll(/<p\b[^>]*\bclass="funken-set-satz"[^>]*>([\s\S]*?)<\/p>/g)];
        expect(
          {
            anzahl: absaetze.length,
            nachTitel: /<\/h2>\s*<p\b[^>]*\bclass="funken-set-satz"/.test(html),
            text: absaetze[0]?.[1].replace(/\s+/g, ' ').trim(),
            markup: /</.test(absaetze[0]?.[1] ?? ''),
          },
          `articles: ${artikel.join(', ') || 'none'}`,
        ).toEqual({ anzahl: 1, nachTitel: true, text: SATZ[sprache], markup: false });
      }
    });
  }
});

describe('FunkenSet.astro: the label of the drawing names striker, cord and rod in this order', () => {
  for (const sprache of ['de', 'en'] as const) {
    it(`${sprache}: one drawing with role img and its label, with or without articles`, async () => {
      for (const artikel of [[], ZIELE[sprache].eigene]) {
        const html = await container.renderToString(FunkenSet, {
          props: { sprache, artikel: artikel.map((id) => ({ id })) },
        });
        const bilder = [...html.matchAll(/<svg\b[^>]*\brole="img"[^>]*>/g)].map(([tag]) => ({
          klasse: /\bclass="([^"]*)"/.exec(tag)?.[1],
          label: /\baria-label="([^"]*)"/.exec(tag)?.[1],
        }));
        expect(bilder, `articles: ${artikel.join(', ') || 'none'}`).toEqual([
          { klasse: 'fs-zeichnung', label: ZEICHNUNG[sprache] },
        ]);
      }
    });
  }
});

describe('FunkenSet.astro: the targets of its lines follow the published articles', () => {
  for (const sprache of ['de', 'en'] as const) {
    it(`${sprache}: striker first, then cord and rod: the buying guide until they have an article of their own, then that article`, async () => {
      const { eigene, ohne } = ZIELE[sprache];
      const [schnur, stab] = eigene;
      const artikelPfad = (id: string) => `${sprache === 'en' ? 'en/' : ''}blog/${id}/`;
      const andere = sprache === 'en' ? ['buying-a-ferro-rod', 'buying-a-striker'] : ['feuerstahl-worauf-achten'];
      const faelle: [string, string[], string[]][] = [
        ['no article', [], ohne],
        // Other articles, and slugs one letter off, change nothing.
        ['other articles', [...andere, `${stab}s`, schnur.slice(0, -1)], ohne],
        ['the rod article', [...andere, stab], [ohne[0], ohne[1], artikelPfad(stab)]],
        ['the cord article', [schnur], [ohne[0], artikelPfad(schnur), ohne[2]]],
        ['both', [stab, schnur], [ohne[0], artikelPfad(schnur), artikelPfad(stab)]],
      ];
      const ist = await Promise.all(faelle.map(async ([name, artikel]) => [name, await ziele(sprache, artikel)]));
      expect(ist).toEqual(faelle.map(([name, , soll]) => [name, soll.map((p) => url(p))]));
    });
  }
});
