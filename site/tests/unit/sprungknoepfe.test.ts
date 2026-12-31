// The two buttons under the title of four articles (operator, 30 December 2026; src/lib/sprungknoepfe.ts,
// src/components/Sprungknoepfe.astro), without a build or a browser:
// - pruefeSprungknoepfe(): every key of SPRUNGKNOEPFE has to be the id of a published German article, else it throws and
//   names every such key (not the real ones); without any article there is nothing to check. The German article page
//   calls it in getStaticPaths, so a key of a removed or unpublished (draft) article stops the build of the article
//   pages; the real articles pass.
// - The component: an id without an entry renders nothing; the German page and the English page (by `original`) render
//   the two links of the entry in the language, the first `.knopf`, the second `.knopf.knopf-zweit`, an anchor as it is
//   and a path through url(); the tight spacing (`sprungknoepfe-eng`) only on „Feuerstahl richtig benutzen“.
// Texts, targets, size, keyboard, spacing and layout on the delivered pages: tests/e2e/sprungknoepfe.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import Sprungknoepfe from '../../src/components/Sprungknoepfe.astro';
import { pruefeSprungknoepfe, SPRUNGKNOEPFE, type Sprungknoepfe as Eintrag } from '../../src/lib/sprungknoepfe';
import { url } from '../../src/lib/url';
import { tags } from '../e2e/sprachen';
import { sammlungAusDateien } from './sammlungen';

/** The four articles of the operator's order, by their German id. */
const ARTIKEL = [
  'feuerstahl-benutzen',
  'feuerstahl-worauf-achten',
  'striker-worauf-achten',
  'verbindung-shockcord-worauf-achten',
];
const veroeffentlicht = () =>
  sammlungAusDateien('blog')
    .filter((a) => !a.data.draft)
    .map((a) => a.id);

/** SPRUNGKNOEPFE changed in place for a test, restored after it. */
const tabelle = SPRUNGKNOEPFE as Record<string, Eintrag>;
const echt = { ...SPRUNGKNOEPFE };
afterEach(() => {
  for (const id of Object.keys(tabelle)) if (!(id in echt)) delete tabelle[id];
  Object.assign(tabelle, echt);
});

describe('pruefeSprungknoepfe()', () => {
  it('passes for the published articles and without any article; the four keys are published', () => {
    expect(Object.keys(SPRUNGKNOEPFE).sort(), 'keys (control)').toEqual([...ARTIKEL].sort());
    expect(
      ARTIKEL.filter((id) => !veroeffentlicht().includes(id)),
      'keys that are no published article',
    ).toEqual([]);
    expect(() => pruefeSprungknoepfe(veroeffentlicht())).not.toThrow();
    expect(() => pruefeSprungknoepfe([])).not.toThrow();
  });

  it('throws for the key of an article that is not among the published ones, and names every such key', () => {
    const ohne = veroeffentlicht().filter((id) => id !== 'striker-worauf-achten');
    expect(() => pruefeSprungknoepfe(ohne)).toThrow('"striker-worauf-achten"');
    expect(() => pruefeSprungknoepfe(ohne)).not.toThrow('"feuerstahl-benutzen"');
    // a key with a typo, and the English slug instead of the German id
    tabelle['feuerstahl-benutzten'] = echt['feuerstahl-benutzen'];
    tabelle['how-to-use-a-ferro-rod'] = echt['feuerstahl-benutzen'];
    expect(() => pruefeSprungknoepfe(veroeffentlicht())).toThrow('"feuerstahl-benutzten", "how-to-use-a-ferro-rod"');
    expect(() => pruefeSprungknoepfe(ohne)).toThrow(
      '"striker-worauf-achten", "feuerstahl-benutzten", "how-to-use-a-ferro-rod"',
    );
  });
});

describe('the German article page stops the build for a key that is no published article', () => {
  afterEach(() => {
    vi.doUnmock('astro:content');
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  /** getStaticPaths of a fresh German article page, the collections the source files changed by `aendern`. */
  async function pfade(aendern: (blog: ReturnType<typeof sammlungAusDateien<'blog'>>) => unknown[]) {
    vi.resetModules();
    vi.stubEnv('DEV', false);
    vi.doMock('astro:content', async (original) => ({
      ...(await original<typeof import('astro:content')>()),
      getCollection: async (name: string, filter?: (e: unknown) => unknown) =>
        (name === 'blog'
          ? aendern(sammlungAusDateien('blog'))
          : name === 'blog-en'
            ? sammlungAusDateien('blog-en')
            : []
        ).filter((e) => !filter || filter(e)),
    }));
    const seite = await import('../../src/pages/blog/[...slug].astro');
    return seite.getStaticPaths();
  }

  it('the real articles: built, the four among them (control)', async () => {
    const ids = (await pfade((blog) => blog)).map((p) => p.params.slug);
    expect(ARTIKEL.filter((id) => !ids.includes(id))).toEqual([]);
  });

  it.each([
    [
      'removed',
      (blog: ReturnType<typeof sammlungAusDateien<'blog'>>) => blog.filter((a) => a.id !== 'striker-worauf-achten'),
    ],
    [
      'a draft',
      (blog: ReturnType<typeof sammlungAusDateien<'blog'>>) =>
        blog.map((a) => (a.id === 'striker-worauf-achten' ? { ...a, data: { ...a.data, draft: true } } : a)),
    ],
  ])('the striker article %s: getStaticPaths throws and names it', async (_, aendern) => {
    await expect(pfade(aendern)).rejects.toThrow(/src\/lib\/sprungknoepfe\.ts: "striker-worauf-achten" is not/);
  });
});

describe('Sprungknoepfe.astro', () => {
  let container: AstroContainer;
  beforeAll(async () => {
    container = await AstroContainer.create();
  });
  const rendern = (id: string, sprache?: 'de' | 'en') =>
    container.renderToString(Sprungknoepfe, { props: sprache ? { id, sprache } : { id } });

  it('renders nothing for an id without an entry', async () => {
    for (const sprache of ['de', 'en'] as const)
      expect((await rendern('feuerstahl-mit-kindern', sprache)).trim(), sprache).not.toMatch(/<(?:div|a)\b/);
  });

  it.each(ARTIKEL.flatMap((id) => (['de', 'en'] as const).map((sprache) => [id, sprache] as const)))(
    '%s (%s): one row with the two links of its entry, the first a button, the second the secondary one; tight only on the article on using a rod',
    async (id, sprache) => {
      const html = await rendern(id, sprache);
      const reihe = tags(html, 'div');
      expect(reihe, 'one row').toHaveLength(1);
      expect(reihe[0].class.split(/\s+/).sort()).toEqual(
        id === 'feuerstahl-benutzen' ? ['sprungknoepfe', 'sprungknoepfe-eng'] : ['sprungknoepfe'],
      );
      const links = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([tag, , innen]) => ({
        klasse: tags(tag, 'a')[0].class,
        href: tags(tag, 'a')[0].href,
        text: innen.replace(/\s+/g, ' ').trim(),
      }));
      const soll = SPRUNGKNOEPFE[id][sprache];
      expect(links).toEqual(
        soll.map((k, i) => ({
          klasse: i === 0 ? 'knopf' : 'knopf knopf-zweit',
          href: k.ziel.startsWith('#') ? k.ziel : url(k.ziel),
          text: k.text,
        })),
      );
    },
  );

  it('the German page without a language: German', async () => {
    expect(await rendern('feuerstahl-worauf-achten')).toBe(await rendern('feuerstahl-worauf-achten', 'de'));
  });
});
