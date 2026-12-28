// „Dein Feuerstahl-Set“ / "Your ferro rod set" (FunkenSet.astro, on both start pages since 27 December 2026), rendered
// with the Astro container: where its three lines lead, depending on the published articles the start page passes.
// Rod and cord lead to the buying guide of the language (the rod to its section on buying, the cord to the empty span
// at its point on the cord) until their article of their own is in that list, then to that article: German
// feuerstahl-stablaenge and verbindung-shockcord-worauf-achten, English ferro-rod-length and paracord-or-shock-cord. The
// striker always leads to the section on choosing in the striker article of the language. Any other article, also one
// whose slug differs from those by a letter, changes nothing. Heading, words and questions as delivered, the targets
// and what they say: tests/e2e/betreiber-bilder.spec.ts (1).
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import FunkenSet from '../../src/components/FunkenSet.astro';
import type { Sprache } from '../e2e/hilfen';
import { url } from '../../src/lib/url';

/** Per language: its articles of their own for rod and cord, and the three targets without them. */
const ZIELE: Record<Sprache, { eigene: [string, string]; ohne: [string, string, string] }> = {
  de: {
    eigene: ['feuerstahl-stablaenge', 'verbindung-shockcord-worauf-achten'],
    ohne: [
      'blog/feuerstahl-worauf-achten/#worauf-solltest-du-beim-kauf-achten',
      'blog/feuerstahl-worauf-achten/#verbindung',
      'blog/striker-worauf-achten/#worauf-solltest-du-bei-der-auswahl-deines-strikers-achten',
    ],
  },
  en: {
    eigene: ['ferro-rod-length', 'paracord-or-shock-cord'],
    ohne: [
      'en/blog/buying-a-ferro-rod/#what-should-you-look-for-when-buying',
      'en/blog/buying-a-ferro-rod/#tether',
      'en/blog/buying-a-striker/#what-should-you-look-for-when-choosing-your-striker',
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

describe('FunkenSet.astro: the targets of its lines follow the published articles', () => {
  for (const sprache of ['de', 'en'] as const) {
    it(`${sprache}: the buying guide until rod and cord have an article of their own, then that article`, async () => {
      const { eigene, ohne } = ZIELE[sprache];
      const [stab, schnur] = eigene;
      const artikelPfad = (id: string) => `${sprache === 'en' ? 'en/' : ''}blog/${id}/`;
      const andere = sprache === 'en' ? ['buying-a-ferro-rod', 'buying-a-striker'] : ['feuerstahl-worauf-achten'];
      const faelle: [string, string[], string[]][] = [
        ['no article', [], ohne],
        // Other articles, and slugs one letter off, change nothing.
        ['other articles', [...andere, `${stab}s`, schnur.slice(0, -1)], ohne],
        ['the rod article', [...andere, stab], [artikelPfad(stab), ohne[1], ohne[2]]],
        ['the cord article', [schnur], [ohne[0], artikelPfad(schnur), ohne[2]]],
        ['both', [schnur, stab], [artikelPfad(stab), artikelPfad(schnur), ohne[2]]],
      ];
      const ist = await Promise.all(faelle.map(async ([name, artikel]) => [name, await ziele(sprache, artikel)]));
      expect(ist).toEqual(faelle.map(([name, , soll]) => [name, soll.map((p) => url(p))]));
    });
  }
});
