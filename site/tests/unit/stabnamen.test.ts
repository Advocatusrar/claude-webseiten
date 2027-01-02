// The names of the rod in the article on using a rod (operator's decision of 1 January 2027, .claude/rules/artikel.md,
// „Namen des Stabs“: the texts say „Feuerstahl“ or „Stab“ as a rule; the other names stay where they are explained, in
// the caption of the labelled photo in this article (PraxisFoto.astro), in the chart of the names and in the buying
// article; the English version shows English names of its own). The article was revised on that day, so:
// (1) the caption as rendered in the Astro container: its first paragraph after the bold lead is „Der moderne <main
//     name> heißt auch <names>.“ / "the modern <main name> is also called a <names>."; the main name the main name of
//     the chart of the names (namen-grafik.ts), the other names, at least three, each a name the chart says means the
//     same, the English ones the English names of the chart in the same rows and order as the German ones;
// (2) the text of the article of each language (src/content/blog/feuerstahl-benutzen.md and the published English
//     article whose `original` it is; the Markdown body and every string of the front matter but the sources, whose
//     titles are those of others) gives none of the other names of the chart nor „Ferro-Stab“, as a word stem (the
//     name at the start of a word, any case, any ending, "…stab" also as "…stäb"), with one exception: the operator's
//     item „Den Feuerstab möglichst nah am Zunder ansetzen.“ (.claude/rules/artikel.md: his text, it stays), once, in
//     the German article only;
// (3) the main name itself („Feuerstahl“ / "ferro rod") is in the text of the article (control: the check reads it);
// (4) the buying article of each language (blog/feuerstahl-worauf-achten.md and its translation, revised on 2 January
//     2027): the other names of the chart, and in German „Ferro-Stab“ and „Ferrocerium-Stab“, stand only in its section
//     „Was ist ein Feuerstahl und woraus besteht er?“ / "What is a ferro rod and what is it made of?", where they are
//     explained, not in another section, not before the first one and not in the front matter but the sources; the
//     product name „Swedish FireSteel“ of Light My Fire is no name of the rod. Control: that section gives every one of
//     them.
// The caption on the page, word for word and in its place: tests/e2e/bilder.spec.ts and feuerstahl-praxis.spec.ts (also
// that no other text on the page gives the names).
import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { parseFrontmatter } from 'astro/markdown';
import { beforeAll, describe, expect, it } from 'vitest';
import setfotoDe from '../../src/assets/bilder/feuerstahl-set.webp';
import setfotoEn from '../../src/assets/bilder/feuerstahl-set-en.webp';
import PraxisFoto from '../../src/components/feuerstahl/PraxisFoto.astro';
import { veroeffentlichte } from '../e2e/artikelquellen';
import { entitaeten } from '../e2e/ich-form';
import { abschnitte } from './abschnitte';
import { EIGENE_NAMEN } from './namen-grafik';

type Sprache = 'de' | 'en';
const ORIGINAL = 'feuerstahl-benutzen';

const FASSUNG: Record<
  Sprache,
  {
    foto: ImageMetadata;
    /** The sentence of the caption: main name, then the other names. */
    satz: RegExp;
    oder: string;
    /** The place of the name in a row of EIGENE_NAMEN.namen. */
    spalte: 0 | 1;
    /** Names of the rule not in the chart. */
    auchNicht: string[];
    /** The operator's item that keeps a name, once in the article (German only). */
    ausnahme: string | null;
  }
> = {
  de: {
    foto: setfotoDe,
    satz: /^Der moderne (.+?) heißt auch (.+)\.$/u,
    oder: 'oder',
    spalte: 0,
    auchNicht: ['Ferro-Stab'],
    ausnahme: '- Den Feuerstab möglichst nah am Zunder ansetzen.',
  },
  en: {
    foto: setfotoEn,
    satz: /^the modern (.+?) is also called an? (.+)\.$/u,
    oder: 'or',
    spalte: 1,
    auchNicht: [],
    ausnahme: null,
  },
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

/** The main name and the other names of the rendered caption: its first paragraph without its bold lead. */
async function namenDerUnterschrift(sprache: Sprache): Promise<{ haupt: string; namen: string[] }> {
  const f = FASSUNG[sprache];
  const html = await container.renderToString(PraxisFoto, {
    props: { bild: f.foto, alt: 'Foto', sizes: '100vw', sprache },
  });
  const absatz = /<figcaption\b[^>]*>\s*<p\b[^>]*>([\s\S]*?)<\/p>/.exec(html)?.[1];
  expect(absatz, 'first paragraph of the caption').toBeDefined();
  expect(absatz!, 'its bold lead').toMatch(/^\s*<strong\b[^>]*>[\s\S]*?<\/strong>/);
  const satz = text(absatz!.replace(/^\s*<strong\b[^>]*>[\s\S]*?<\/strong>/, ''));
  const m = f.satz.exec(satz);
  expect(m, `the sentence „${satz}“`).not.toBeNull();
  return {
    haupt: m![1],
    namen: m![2].split(new RegExp(`\\s*,\\s*|\\s+${f.oder}\\s+`)).filter(Boolean),
  };
}

/**
 * The text of an article in a language (by default the one on using a rod), the German one by its id, the English one by
 * its `original`: the Markdown body and the front matter without the sources.
 */
function artikeltext(sprache: Sprache, original: string = ORIGINAL): { rumpf: string; kopf: string[] } {
  const artikel = veroeffentlichte(sprache).find((a) => (sprache === 'de' ? a.id : a.daten.original) === original);
  expect(artikel, `published article ${original} (${sprache})`).toBeDefined();
  const { content, frontmatter } = parseFrontmatter(readFileSync(artikel!.url, 'utf8'));
  const texte = (wert: unknown): string[] =>
    typeof wert === 'string'
      ? [wert]
      : Array.isArray(wert)
        ? wert.flatMap(texte)
        : wert !== null && typeof wert === 'object' && !(wert instanceof Date)
          ? Object.values(wert).flatMap(texte)
          : [];
  const { quellen, ...rest } = frontmatter as Record<string, unknown>;
  expect(Array.isArray(quellen) && quellen.length > 0, 'its sources (control)').toBe(true);
  return { rumpf: content, kopf: texte(rest) };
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

/** The names of the chart in a language with their labels. */
const grafik = (sprache: Sprache) =>
  EIGENE_NAMEN.namen.map((zeile) => ({ name: zeile[FASSUNG[sprache].spalte] as string, einordnung: zeile[2] }));

describe('the names in the caption of the labelled photo', () => {
  it.each(['de', 'en'] as const)(
    '%s: the main name of the chart, then at least three names the chart says mean the same',
    async (sprache) => {
      const { haupt, namen } = await namenDerUnterschrift(sprache);
      expect(haupt, 'the main name').toBe(grafik(sprache).find((n) => n.einordnung === 'Hauptname')?.name);
      expect(namen.length, `names in the caption: ${namen.join(' | ')}`).toBeGreaterThanOrEqual(3);
      const gleich = grafik(sprache)
        .filter((n) => n.einordnung === 'meint dasselbe')
        .map((n) => n.name);
      expect(
        namen.filter((n) => !gleich.includes(n)),
        `names that the chart does not say mean the same (${gleich.join(', ')})`,
      ).toEqual([]);
    },
  );

  it('the English names are those of the chart in the same rows and order as the German ones', async () => {
    const de = (await namenDerUnterschrift('de')).namen;
    const en = (await namenDerUnterschrift('en')).namen;
    const zeile = (name: string, s: Sprache) => EIGENE_NAMEN.namen.findIndex((z) => z[FASSUNG[s].spalte] === name);
    expect(
      en.map((n) => zeile(n, 'en')),
      'rows of the English names',
    ).toEqual(de.map((n) => zeile(n, 'de')));
  });
});

describe.each(['de', 'en'] as const)('%s: the text of the article on using a rod', (sprache) => {
  it('gives none of the other names of the chart, except the operator’s item; the main name (control)', async () => {
    const f = FASSUNG[sprache];
    const { rumpf, kopf } = artikeltext(sprache);
    const andere = [
      ...grafik(sprache)
        .filter((n) => n.einordnung !== 'Hauptname')
        .map((n) => n.name),
      ...f.auchNicht,
    ];
    // the caption's names are among them (control)
    const { haupt, namen } = await namenDerUnterschrift(sprache);
    expect(andere, 'the names checked').toEqual(expect.arrayContaining(namen));

    const zeilen = rumpf
      .split(/\r?\n/)
      .map((z) => z.trim())
      .filter((z) => z !== '');
    if (f.ausnahme)
      expect(
        zeilen.filter((z) => z === f.ausnahme),
        `the operator’s item „${f.ausnahme}“`,
      ).toHaveLength(1);
    const funde = [...zeilen.filter((z) => z !== f.ausnahme), ...kopf].flatMap((z) =>
      andere.filter((n) => stamm(n).test(z)).map((n) => `${n}: „${z}“`),
    );
    expect(funde, 'other names of the rod in the text').toEqual([]);
    expect(stamm(haupt).test(rumpf), `the main name „${haupt}“ in the text`).toBe(true);
  });
});

/** The buying article, the section that explains the names in each language, and names that are no names of the rod. */
const KAUF = {
  original: 'feuerstahl-worauf-achten',
  erklaerung: {
    de: 'Was ist ein Feuerstahl und woraus besteht er?',
    en: 'What is a ferro rod and what is it made of?',
  },
  auchNicht: { de: ['Ferro-Stab', 'Ferrocerium-Stab'], en: [] as string[] },
  produktnamen: ['Swedish FireSteel'],
} as const;

describe.each(['de', 'en'] as const)('%s: the names of the rod in the buying article', (sprache) => {
  it('the other names of the chart only in the section that explains them, and every one of them there', () => {
    const { rumpf, kopf } = artikeltext(sprache, KAUF.original);
    const andere = [
      ...grafik(sprache)
        .filter((n) => n.einordnung !== 'Hauptname')
        .map((n) => n.name),
      ...KAUF.auchNicht[sprache],
    ];
    const teile = abschnitte(rumpf);
    const erklaerung = teile.filter((t) => t.titel === KAUF.erklaerung[sprache]);
    expect(erklaerung, `the section „${KAUF.erklaerung[sprache]}“`).toHaveLength(1);
    const ohneProdukte = (text: string) => KAUF.produktnamen.reduce((s, p) => s.split(p).join(''), text);
    const ausserhalb = [
      rumpf.split(/^##[ \t]/m)[0],
      ...teile.filter((t) => t !== erklaerung[0]).map((t) => `${t.titel}\n${t.text}`),
      ...kopf,
    ];
    const funde = ausserhalb.flatMap((text) =>
      ohneProdukte(text)
        .split(/\r?\n/)
        .flatMap((z) => andere.filter((n) => stamm(n).test(z)).map((n) => `${n}: „${z.trim()}“`)),
    );
    expect(funde, 'names of the rod outside the section that explains them').toEqual([]);
    expect(
      andere.filter((n) => !stamm(n).test(erklaerung[0].text)),
      'names the section does not give (control)',
    ).toEqual([]);
  });
});
