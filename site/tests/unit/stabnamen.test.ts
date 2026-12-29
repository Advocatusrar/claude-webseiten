// The names of the rod in the caption of the labelled photo of the article on using a rod (PraxisFoto.astro; operator's
// decision of 29 December 2026, .claude/rules/artikel.md: the names change in the texts on purpose and are explained
// once, in that caption). Every name the caption gives, German and English, occurs in the text of the article of its
// language (src/content/blog/feuerstahl-benutzen.md and the published English article whose `original` it is): as a
// word stem, that is the name at the start of a word, any case, with any ending (Feuerstahls, rods), "…stab" also as
// "…stäb" (Stäbe). The text is the Markdown body without the front matter, so titles and addresses of sources do not
// count. The names are read from the component rendered in the Astro container (the part of its first paragraph after
// the bold lead, up to the verb); the wording and order of the caption on the page: tests/e2e/bilder.spec.ts.
import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { parseFrontmatter } from 'astro/markdown';
import { beforeAll, describe, expect, it } from 'vitest';
import setfotoDe from '../../src/assets/bilder/feuerstahl-set.webp';
import setfotoEn from '../../src/assets/bilder/feuerstahl-set-en.webp';
import PraxisFoto from '../../src/components/feuerstahl/PraxisFoto.astro';
import { veroeffentlichte } from '../e2e/artikelquellen';
import { entitaeten } from '../e2e/ich-form';

type Sprache = 'de' | 'en';
const ORIGINAL = 'feuerstahl-benutzen';

const FASSUNG: Record<Sprache, { foto: ImageMetadata; verb: RegExp; und: string }> = {
  de: { foto: setfotoDe, verb: /\s+meinen\s/, und: 'und' },
  en: { foto: setfotoEn, verb: /\s+all\s+mean\s/, und: 'and' },
};

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

/** Text of a piece of HTML: no tags, entities decoded, white space collapsed. */
const text = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();

/** The names of the rod in the rendered caption: the first paragraph without its bold lead, up to the verb. */
async function namenDerUnterschrift(sprache: Sprache): Promise<string[]> {
  const f = FASSUNG[sprache];
  const html = await container.renderToString(PraxisFoto, {
    props: { bild: f.foto, alt: 'Foto', sizes: '100vw', sprache },
  });
  const absatz = /<figcaption\b[^>]*>\s*<p\b[^>]*>([\s\S]*?)<\/p>/.exec(html)?.[1];
  expect(absatz, 'first paragraph of the caption').toBeDefined();
  expect(absatz!, 'its bold lead').toMatch(/^\s*<strong\b[^>]*>[\s\S]*?<\/strong>/);
  const satz = text(absatz!.replace(/^\s*<strong\b[^>]*>[\s\S]*?<\/strong>/, ''));
  const ende = satz.search(f.verb);
  expect(ende, `the verb in „${satz}“`).toBeGreaterThan(0);
  return satz
    .slice(0, ende)
    .split(new RegExp(`\\s*,\\s*|\\s+${f.und}\\s+`))
    .filter(Boolean);
}

/** The Markdown body of the article on using a rod in a language, without the front matter. */
function artikeltext(sprache: Sprache): string {
  const artikel = veroeffentlichte(sprache).find((a) => (sprache === 'de' ? a.id : a.daten.original) === ORIGINAL);
  expect(artikel, `published article on using a rod (${sprache})`).toBeDefined();
  return parseFrontmatter(readFileSync(artikel!.url, 'utf8')).content;
}

/** A name as a word stem: at the start of a word, any case, any ending, "stab" also as "stäb". */
const stamm = (name: string) =>
  new RegExp(
    `(?<!\\p{L})${name
      .split(/\s+/)
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('\\s+')
      .replace(/stab$/i, 'st[aä]b')}\\p{L}*`,
    'iu',
  );

describe.each(['de', 'en'] as const)('%s: the names of the rod in the caption of the labelled photo', (sprache) => {
  it('each occurs in the text of the article of that language', async () => {
    const namen = await namenDerUnterschrift(sprache);
    expect(namen.length, `names in the caption: ${namen.join(' | ')}`).toBeGreaterThanOrEqual(3);
    const rumpf = artikeltext(sprache);
    expect(
      namen.filter((n) => !stamm(n).test(rumpf)),
      `names of the caption (${namen.join(', ')}) not in the article text`,
    ).toEqual([]);
  });
});
