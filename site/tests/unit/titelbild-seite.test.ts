// The article page (src/pages/blog/[...slug].astro) with and without a title image, rendered with synthetic articles.
// With a title image the page shows it at the top (in the article header, before the text, loaded at once) and makes a
// 1200 × 630 JPEG of it the preview image: og:image with its type and size, and BlogPosting.image with the same address.
// Without one the page keeps the site's default preview image public/og-bild.png in both places, with its alt text
// (the logo, not the photo of the start pages' preview image), and shows no photo
// (apart from the band of the operator's drawing above the footer, which every page has).
// The built site has only articles with a title image so far, so the second case is checked here;
// tests/e2e/bilder.spec.ts checks the delivered pages and files.
//
// Where the title photo stands (operator, 18 December 2026: "Kurz gesagt" before the photo), on the German and the
// English page (src/pages/en/blog/[...slug].astro):
// - the Markdown text begins with the H2 "Kurz gesagt" ("In short") and the article has a title photo: the header has no
//   photo; the text stands in two div.prose, the first the section "Kurz gesagt", the second from the second H2 on, and
//   the photo directly between them, outside both (no .prose img styles), with nothing else between. The photo is the
//   one of the header (same picture: sources, sizes, width and height, alt, eager, fetchpriority high), only decoding
//   "async" instead of "sync". Every piece of text once. Tables are counted across both parts (md-tabelle-1 in the
//   first, md-tabelle-2 in the second), and no id of the page is doubled;
// - every other article as before: the photo in the header (decoding "sync"), one div.prose with the whole text;
// - without a title photo no photo, one div.prose, also with "Kurz gesagt";
// - fallback when the rendered text does not split (no second H2 on the top level, only one inside a blockquote, or a
//   text that does not begin with the H2 after all): no split, the photo before the one div.prose, outside the header and
//   the text, still loaded at once with high priority and, as in the header, decoding "sync" (the pages give it in the
//   slot ohne-teilung of Ueberschriften.astro, since 22 December 2026).
// Ueberschriften.astro refuses the slot nach-kurz-gesagt without the prop klasse; it puts the content of the slot
// ohne-teilung in place of nach-kurz-gesagt only when nothing is split, and the content of nach-kurz-gesagt when
// ohne-teilung is not given. The rule itself: kurz-gesagt.test.ts.
// FAQ (front matter `faq`, both pages): without entries no section.faq, no heading "Häufige Fragen" / "Frequently asked
// questions" and no FAQPage in the JSON-LD (the article on children has none since 22 December 2026); with entries the
// section with that heading and an FAQPage with one Question per entry.
// The author line under the H1 (decision of 31 December 2026, M44): the operator's name (`autor` as in SITE.betreiber)
// links his page in the language of the article, „Über mich“ (/ueber-mich/) or "About me" (/en/about/), and nothing
// else in that line is a link; any other author stands as plain text, without a link. The built articles: ich-form.spec.ts.
// In BlogPosting.author the operator names the same page as `url`, absolute (M45); another author has none.
// A preview image without a title image (M45, `vorschaubild`: a photo that already stands in the text): og:image and
// BlogPosting.image are the 1200 × 630 JPEG of that photo, the same file a title image of that photo gives, with its alt
// text; the page shows no photo for it (the photo in the text is part of the Markdown, not rendered here). Since
// round 2 of 31 December 2026 its og:image:alt says what it is, „Vorschaubild bei Funken & Stahl: …“ / "Preview image
// at Sparks & Steel: …"; a title image keeps „Titelbild bei Funken & Stahl: …“ / "Title image at Sparks & Steel: …".
// An article with both `titelbild` and `vorschaubild` stops the build: getStaticPaths of its page throws with a message
// that names the article and both fields (checked with the real articles, the striker article given a title image too).
// The real article (the striker article, German and English): tests/e2e/bilder.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { createComponent, markHTMLString, render as vorlage } from 'astro/runtime/server/index.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { VORSCHAUBILD, vorschaubildAlt } from '../../src/lib/jsonld';
import { absoluteUrl, url } from '../../src/lib/url';
import { SITE } from '../../src/site';
import { sammlungAusDateien } from './sammlungen';

const SITE_URL = 'https://www.example.org';
type Sprache = 'de' | 'en';

/** The article text: one paragraph, as render(eintrag) gives it. */
const ABSATZ = '<p>Ein Absatz im Artikel.</p>';

const FOTO = {
  bild: '../../assets/bilder/funken-ueber-glut.jpg',
  alt: 'Ein Funkenregen steigt aus glühender Kohle in die Dunkelheit auf.',
};

/** The start of og:image:alt before the alt text of the photo, per language and kind of photo, written out. */
const VORSCHAU_ALT = {
  de: { titelbild: 'Titelbild bei Funken & Stahl: ', vorschaubild: 'Vorschaubild bei Funken & Stahl: ' },
  en: { titelbild: 'Title image at Sparks & Steel: ', vorschaubild: 'Preview image at Sparks & Steel: ' },
} as const;

function artikel(
  sprache: Sprache,
  {
    titelbild,
    body = 'Ein Absatz im Artikel.',
    faq = [],
    autor = 'Andreas Bauer',
    vorschaubild,
  }: {
    titelbild?: { bild: string; alt: string };
    vorschaubild?: { bild: string; alt: string };
    body?: string;
    faq?: { frage: string; antwort: string }[];
    autor?: string;
  } = {},
) {
  return {
    id: sprache === 'de' ? 'synthetischer-artikel' : 'synthetic-article',
    collection: sprache === 'de' ? 'blog' : 'blog-en',
    body,
    data: {
      title: 'Ein synthetischer Artikel',
      description: 'Eine Beschreibung mit genug Zeichen für das Schema, damit die Seite sie zeigt.',
      pubDate: new Date('2026-11-30T00:00:00Z'),
      stand: new Date('2026-12-01T00:00:00Z'),
      autor,
      themen: ['feuerstahl'],
      zielgruppen: ['outdoor'],
      testbasiert: false,
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/quelle/', abgerufen: new Date('2026-11-30') }],
      faq,
      draft: false,
      ...(sprache === 'en' ? { original: 'synthetischer-artikel' } : {}),
      ...(titelbild ? { titelbild } : {}),
      ...(vorschaubild ? { vorschaubild } : {}),
    },
  };
}

afterEach(() => {
  vi.doUnmock('astro:content');
  vi.resetModules();
});

/** The article page of the language for the entry, with `html` as the rendered Markdown text. */
async function seite(eintrag: ReturnType<typeof artikel>, html = ABSATZ) {
  const sprache: Sprache = eintrag.collection === 'blog' ? 'de' : 'en';
  const Inhalt = createComponent(() => vorlage`${markHTMLString(html)}`);
  vi.resetModules();
  vi.doMock('astro:content', async (original) => ({
    ...(await original<typeof import('astro:content')>()),
    getCollection: async () => [],
    render: async () => ({ Content: Inhalt, headings: [], remarkPluginFrontmatter: {} }),
  }));
  const container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
  if (sprache === 'en') {
    const { default: Artikelseite } = await import('../../src/pages/en/blog/[...slug].astro');
    return container.renderToString(Artikelseite, {
      props: { eintrag, verwandte: [] },
      params: { slug: eintrag.id },
      request: new Request(`${SITE_URL}/en/blog/${eintrag.id}/`),
    });
  }
  const { default: Artikelseite } = await import('../../src/pages/blog/[...slug].astro');
  return container.renderToString(Artikelseite, {
    props: { eintrag, verwandte: [], ids: [eintrag.id] },
    params: { slug: eintrag.id },
    request: new Request(`${SITE_URL}/blog/${eintrag.id}/`),
  });
}

const meta = (html: string, eigenschaft: string) =>
  [...html.matchAll(/<meta\b[^>]*>/g)]
    .map((m) => m[0])
    .filter((t) => t.includes(`property="${eigenschaft}"`))
    .map((t) => (t.match(/\scontent="([^"]*)"/)?.[1] ?? '').replace(/&amp;/g, '&'));

function blogPosting(html: string): Record<string, unknown> {
  const knoten = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap((m) => [JSON.parse(m[1])].flat())
    .filter((k) => k['@type'] === 'BlogPosting');
  expect(knoten).toHaveLength(1);
  return knoten[0];
}

/** The URL of BlogPosting.image, given as a string or as an ImageObject. */
const bildAdresse = (bild: unknown) =>
  typeof bild === 'string' ? bild : ((bild as Record<string, unknown> | undefined)?.url as string | undefined);

const artikelKopf = (html: string) => html.match(/<header class="artikel-kopf"[^>]*>([\s\S]*?)<\/header>/)?.[1] ?? '';

describe('article page with and without a title image', () => {
  it('without a title image: og:image and BlogPosting.image are og-bild.png, no photo on the page', async () => {
    const html = await seite(artikel('de'));
    const vorschau = absoluteUrl(VORSCHAUBILD.pfad);
    expect(meta(html, 'og:image')).toEqual([vorschau]);
    expect(meta(html, 'og:image:type')).toEqual(['image/png']);
    expect(meta(html, 'og:image:width')).toEqual(['1200']);
    expect(meta(html, 'og:image:height')).toEqual(['630']);
    expect(meta(html, 'og:image:alt')).toEqual([vorschaubildAlt('de')]);
    expect(bildAdresse(blogPosting(html).image)).toBe(vorschau);
    // the only images of the page are the logo in the site header and the band of the operator's drawing between
    // <main> and the footer (Base.astro; on every page: tests/e2e/bergzeichnung.spec.ts)
    const ohneKopf = html.replace(/<header class="site-header"[\s\S]*?<\/header>/, '');
    const band = /<\/main>\s*<div class="bergband">\s*<picture>[\s\S]*?<\/picture>\s*<\/div>\s*<footer\b/.exec(
      ohneKopf,
    );
    expect(band, 'band of the drawing above the footer').not.toBeNull();
    expect(ohneKopf.replace(band![0], '')).not.toMatch(/<(?:img|picture)\b/);
  });

  it.each(['de', 'en'] as const)(
    'with a preview image only (%s): og:image and BlogPosting.image the 1200 × 630 JPEG of that photo, as for a title image of it; no photo on the page',
    async (sprache) => {
      const html = await seite(artikel(sprache, { vorschaubild: FOTO }));
      const [ogBild, ...mehr] = meta(html, 'og:image');
      expect(mehr, 'one og:image').toEqual([]);
      expect(ogBild).not.toMatch(/og-bild\.png$/);
      expect(ogBild.startsWith(`${SITE_URL}/`), ogBild).toBe(true);
      expect(meta(html, 'og:image:type')).toEqual(['image/jpeg']);
      expect(meta(html, 'og:image:width')).toEqual(['1200']);
      expect(meta(html, 'og:image:height')).toEqual(['630']);
      // the alt text says it is a preview image, not the title image of the page (round 2 of 31 December 2026)
      expect(meta(html, 'og:image:alt')).toEqual([`${VORSCHAU_ALT[sprache].vorschaubild}${FOTO.alt}`]);
      const bild = blogPosting(html).image;
      expect(bildAdresse(bild)).toBe(ogBild);
      expect(bild).toMatchObject({ width: 1200, height: 630 });
      // the same preview file as a title image of that photo gives; its alt text unchanged, „Titelbild …“
      const mitTitelbild = await seite(artikel(sprache, { titelbild: FOTO }));
      expect(meta(mitTitelbild, 'og:image')).toEqual([ogBild]);
      expect(meta(mitTitelbild, 'og:image:alt')).toEqual([`${VORSCHAU_ALT[sprache].titelbild}${FOTO.alt}`]);
      // not shown: no photo in the header nor anywhere else but the band of the drawing above the footer
      expect(artikelKopf(html), 'kein Foto im Artikelkopf').not.toMatch(/<(?:img|picture)\b/);
      const ohneKopf = html.replace(/<header class="site-header"[\s\S]*?<\/header>/, '');
      const band = /<\/main>\s*<div class="bergband">\s*<picture>[\s\S]*?<\/picture>\s*<\/div>\s*<footer\b/.exec(
        ohneKopf,
      );
      expect(band, 'band of the drawing above the footer').not.toBeNull();
      expect(ohneKopf.replace(band![0], '')).not.toMatch(/<(?:img|picture)\b/);
    },
  );

  it('with a title image: picture at the top of the article, og:image a 1200 × 630 JPEG, BlogPosting.image the same address', async () => {
    const { alt } = FOTO;
    const html = await seite(artikel('de', { titelbild: FOTO }));

    const kopf = artikelKopf(html);
    const bilder = [...kopf.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
    expect(bilder, 'img im Artikelkopf').toHaveLength(1);
    expect(kopf).toMatch(/<picture\b[\s\S]*<source\b[^>]*type="image\/avif"[\s\S]*<\/picture>/);
    const img = bilder[0];
    expect(img).toContain(`alt="${alt}"`);
    expect(img).toMatch(/\sloading="eager"/);
    expect(img).toMatch(/\sfetchpriority="high"/);
    expect(img).toMatch(/\sdecoding="sync"/);
    expect(img).toMatch(/\swidth="\d+"/);
    expect(img).toMatch(/\sheight="\d+"/);
    // before the text of the article
    expect(html.indexOf('<header class="artikel-kopf"')).toBeLessThan(html.indexOf('Ein Absatz im Artikel.'));

    const [ogBild] = meta(html, 'og:image');
    expect(ogBild).toBeDefined();
    expect(ogBild).not.toMatch(/og-bild\.png$/);
    expect(ogBild.startsWith(`${SITE_URL}/`), ogBild).toBe(true);
    expect(meta(html, 'og:image:type')).toEqual(['image/jpeg']);
    expect(meta(html, 'og:image:width')).toEqual(['1200']);
    expect(meta(html, 'og:image:height')).toEqual(['630']);
    expect(meta(html, 'og:image:alt')[0]).toContain(alt);

    const bild = blogPosting(html).image;
    expect(bildAdresse(bild)).toBe(ogBild);
    if (typeof bild === 'object') expect(bild).toMatchObject({ width: 1200, height: 630 });
  });
});

// --- where the title photo stands ----------------------------------------------------------------------------------

interface Block {
  start: number;
  ende: number;
  inhalt: string;
}

/** Every <div class="prose"> of the HTML with its nested divs: position of the opening tag, end after </div>, content. */
function prosaBloecke(html: string): Block[] {
  const bloecke: Block[] = [];
  const auf = /<div class="prose">/g;
  for (let m = auf.exec(html); m; m = auf.exec(html)) {
    const tags = /<\/?div\b[^>]*>/g;
    tags.lastIndex = m.index;
    let tiefe = 0;
    for (let t = tags.exec(html); t; t = tags.exec(html)) {
      tiefe += t[0].startsWith('</') ? -1 : 1;
      if (tiefe === 0) {
        bloecke.push({
          start: m.index,
          ende: t.index + t[0].length,
          inhalt: html.slice(m.index + m[0].length, t.index),
        });
        break;
      }
    }
  }
  return bloecke;
}

/** Every <picture> of the HTML (no nesting in a picture). */
const bilderIn = (html: string): Block[] =>
  [...html.matchAll(/<picture\b[^>]*>([\s\S]*?)<\/picture>/g)].map((m) => ({
    start: m.index,
    ende: m.index + m[0].length,
    inhalt: m[1],
  }));

/** The article (<article> … </article>) and the parts the tests look at, positions in the article. */
function aufbau(html: string) {
  const artikelHtml = html.match(/<article\b[^>]*>([\s\S]*)<\/article>/)?.[1] ?? '';
  const kopf = /<header class="artikel-kopf"[^>]*>[\s\S]*?<\/header>/.exec(artikelHtml);
  expect(kopf, 'header.artikel-kopf').not.toBeNull();
  return {
    artikel: artikelHtml,
    kopf: { start: kopf!.index, ende: kopf!.index + kopf![0].length, inhalt: kopf![0] },
    prosa: prosaBloecke(artikelHtml),
    bilder: bilderIn(artikelHtml),
  };
}

const innerhalb = (b: Block, aussen: Block) => b.start >= aussen.start && b.ende <= aussen.ende;
const img = (bild: Block) => bild.inhalt.match(/<img\b[^>]*>/)?.[0] ?? '';
const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

/** Per language: the phrase of the first H2, the word of a table caption, a heading id and its text. */
const SPRACHEN = {
  de: { kurz: 'Kurz gesagt', tabelle: 'Tabelle', id: 'kurz-gesagt' },
  en: { kurz: 'In short', tabelle: 'Table', id: 'in-short' },
} as const;

/** Markdown and rendered HTML of an article that begins with "Kurz gesagt" / "In short", then two more sections. */
function kurzGesagt(sprache: Sprache) {
  const { kurz, id } = SPRACHEN[sprache];
  const erster = `<h2 id="${id}">${kurz}</h2>\n<ul>\n<li>Erster Punkt.</li>\n<li>Zweiter Punkt.</li>\n</ul>\n`;
  const rest =
    '<h2 id="checkliste">Checkliste</h2>\n<p>Text der Checkliste.</p>\n<h2 id="dritter">Dritter Abschnitt</h2>\n<p>Ende.</p>\n';
  return {
    body: `## ${kurz}\n\n- Erster Punkt.\n- Zweiter Punkt.\n\n## Checkliste\n\nText der Checkliste.\n\n## Dritter Abschnitt\n\nEnde.\n`,
    erster,
    rest,
    html: erster + rest,
  };
}

/** The picture without its decoding hint, to compare the photo in both places. */
const ohneDecoding = (bild: Block) => bild.inhalt.replace(/\sdecoding="[^"]*"/, '');

describe.each(['de', 'en'] as const)('where the title photo stands (%s)', (sprache) => {
  const { kurz, tabelle } = SPRACHEN[sprache];

  it(`text begins with the H2 „${kurz}“ and the article has a title photo: section, photo, rest of the text, in that order`, async () => {
    const k = kurzGesagt(sprache);
    const html = await seite(artikel(sprache, { titelbild: FOTO, body: k.body }), k.html);
    const { artikel: a, kopf, prosa, bilder } = aufbau(html);

    expect(kopf.inhalt, 'kein Foto im Artikelkopf').not.toMatch(/<(?:img|picture)\b/);
    expect(prosa, 'zwei div.prose').toHaveLength(2);
    expect(bilder, 'ein Foto im Artikel').toHaveLength(1);
    const [bild] = bilder;
    expect(
      prosa.filter((p) => innerhalb(bild, p)),
      'Foto in keinem div.prose',
    ).toEqual([]);
    // header, "Kurz gesagt", photo, rest: one after the other, the photo directly between the two parts
    expect(kopf.ende).toBeLessThanOrEqual(prosa[0].start);
    expect(prosa[0].ende).toBeLessThanOrEqual(bild.start);
    expect(bild.ende).toBeLessThanOrEqual(prosa[1].start);
    expect(a.slice(prosa[0].ende, bild.start).trim(), 'zwischen Teil 1 und Foto').toBe('');
    expect(a.slice(bild.ende, prosa[1].start).trim(), 'zwischen Foto und Teil 2').toBe('');
    // the parts: exactly the section, and the text from the second H2 on, nothing doubled or lost
    expect(prosa[0].inhalt.trim()).toBe(k.erster.trim());
    expect(prosa[1].inhalt.trim()).toBe(k.rest.trim());
    for (const stelle of ['Erster Punkt.', 'Zweiter Punkt.', 'Text der Checkliste.', 'Ende.', `>${kurz}</h2>`]) {
      expect(html.split(stelle).length - 1, stelle).toBe(1);
    }

    // the photo as before: AVIF source, alt, size, sizes, loaded at once with high priority; decoding async
    const tag = img(bild);
    expect(bild.inhalt).toMatch(/<source\b[^>]*type="image\/avif"/);
    expect(attr(tag, 'alt')).toBe(FOTO.alt);
    expect(attr(tag, 'class')).toBe('titelbild');
    expect(attr(tag, 'loading')).toBe('eager');
    expect(attr(tag, 'fetchpriority')).toBe('high');
    expect(attr(tag, 'decoding')).toBe('async');
    expect(attr(tag, 'sizes')).toBe('(min-width: 49rem) 47rem, calc(100vw - 32px)');
    expect(attr(tag, 'width')).toMatch(/^[1-9]\d*$/);
    expect(attr(tag, 'height')).toMatch(/^[1-9]\d*$/);

    // the same picture as in the header of an article without "Kurz gesagt", apart from decoding
    const vorher = aufbau(await seite(artikel(sprache, { titelbild: FOTO }), k.html));
    expect(vorher.bilder).toHaveLength(1);
    expect(ohneDecoding(bild)).toBe(ohneDecoding(vorher.bilder[0]));
  });

  it('any other text with a title photo: photo in the header (decoding sync), one div.prose with the whole text', async () => {
    const k = kurzGesagt(sprache);
    // the same HTML, but the Markdown does not begin with the H2 (the page decides from the Markdown)
    const html = await seite(artikel(sprache, { titelbild: FOTO, body: `Einleitung.\n\n${k.body}` }), k.html);
    const { kopf, prosa, bilder } = aufbau(html);
    expect(bilder, 'ein Foto im Artikel').toHaveLength(1);
    expect(innerhalb(bilder[0], kopf), 'Foto im Artikelkopf').toBe(true);
    expect(attr(img(bilder[0]), 'decoding')).toBe('sync');
    expect(attr(img(bilder[0]), 'loading')).toBe('eager');
    expect(prosa, 'ein div.prose').toHaveLength(1);
    expect(prosa[0].inhalt.trim()).toBe(k.html.trim());
    expect(kopf.ende).toBeLessThanOrEqual(prosa[0].start);
  });

  it(`„${kurz}“ without a title photo: no photo, one div.prose`, async () => {
    const k = kurzGesagt(sprache);
    const html = await seite(artikel(sprache, { body: k.body }), k.html);
    const { prosa, bilder } = aufbau(html);
    expect(bilder).toEqual([]);
    expect(prosa, 'ein div.prose').toHaveLength(1);
    expect(prosa[0].inhalt.trim()).toBe(k.html.trim());
  });

  it("the other language's phrase does not count", async () => {
    const anders = kurzGesagt(sprache === 'de' ? 'en' : 'de');
    const html = await seite(artikel(sprache, { titelbild: FOTO, body: anders.body }), anders.html);
    const { kopf, prosa, bilder } = aufbau(html);
    expect(bilder).toHaveLength(1);
    expect(innerhalb(bilder[0], kopf), 'Foto im Artikelkopf').toBe(true);
    expect(prosa).toHaveLength(1);
  });

  it.each([
    ['no second H2', (k: ReturnType<typeof kurzGesagt>) => `${k.erster}<p>Nur noch ein Absatz.</p>\n`],
    [
      'a second H2 only inside a blockquote',
      (k: ReturnType<typeof kurzGesagt>) => `${k.erster}<blockquote>\n<h2 id="zitat">Zitat</h2>\n</blockquote>\n`,
    ],
    [
      'a text that does not begin with the H2 after all',
      (k: ReturnType<typeof kurzGesagt>) => `<p>Vorweg.</p>\n${k.html}`,
    ],
  ])('fallback, %s: nothing split, the photo before the one div.prose, outside header and text', async (_, text) => {
    const k = kurzGesagt(sprache);
    const inhalt = text(k);
    const html = await seite(artikel(sprache, { titelbild: FOTO, body: k.body }), inhalt);
    const { artikel: a, kopf, prosa, bilder } = aufbau(html);
    expect(prosa, 'ein div.prose').toHaveLength(1);
    expect(prosa[0].inhalt.trim()).toBe(inhalt.trim());
    expect(bilder, 'ein Foto im Artikel').toHaveLength(1);
    const [bild] = bilder;
    expect(innerhalb(bild, kopf), 'nicht im Artikelkopf').toBe(false);
    expect(innerhalb(bild, prosa[0]), 'nicht im Text').toBe(false);
    expect(kopf.ende).toBeLessThanOrEqual(bild.start);
    expect(bild.ende).toBeLessThanOrEqual(prosa[0].start);
    expect(a.slice(kopf.ende, bild.start).trim(), 'zwischen Kopf und Foto').toBe('');
    expect(attr(img(bild), 'loading')).toBe('eager');
    expect(attr(img(bild), 'fetchpriority')).toBe('high');
    expect(attr(img(bild), 'decoding'), 'decoding as in the header').toBe('sync');
    expect(attr(img(bild), 'alt')).toBe(FOTO.alt);
  });

  it('tables are counted across both parts (md-tabelle-1 in the first, md-tabelle-2 in the second), no id of the page doubled', async () => {
    const k = kurzGesagt(sprache);
    const zeilen = '<thead>\n<tr>\n<th>Spalte</th>\n</tr>\n</thead>\n<tbody>\n<tr>\n<td>1</td>\n</tr>\n</tbody>\n';
    const erster = `${k.erster}<p>${tabelle}: Erste Tabelle</p>\n<table>\n${zeilen}</table>\n`;
    const rest =
      `<h2 id="checkliste">Checkliste</h2>\n<p>${tabelle}: Zweite Tabelle</p>\n<table>\n${zeilen}</table>\n` +
      `<p>Absatz.</p>\n<table>\n${zeilen}</table>\n`;
    const html = await seite(artikel(sprache, { titelbild: FOTO, body: k.body }), erster + rest);
    const { prosa } = aufbau(html);
    expect(prosa).toHaveLength(2);
    const regionen = (p: Block) =>
      [...p.inhalt.matchAll(/<div class="tabelle-scroll[^"]*"[^>]*\s(aria-labelledby|aria-label)="([^"]*)"/g)].map(
        (m) => `${m[1]}=${m[2]}`,
      );
    expect(regionen(prosa[0])).toEqual(['aria-labelledby=md-tabelle-1']);
    expect(prosa[0].inhalt).toContain('<caption id="md-tabelle-1"><span class="caption-text">Erste Tabelle</span>');
    // the third table has no caption: named after the H2 before it, in its own part
    expect(regionen(prosa[1])).toEqual(['aria-labelledby=md-tabelle-2', `aria-label=${tabelle}: Checkliste`]);
    expect(prosa[1].inhalt).toContain('<caption id="md-tabelle-2"><span class="caption-text">Zweite Tabelle</span>');
    const ids = [...html.matchAll(/\sid="([^"]*)"/g)].map((m) => m[1]);
    expect(
      ids.filter((id, n) => ids.indexOf(id) !== n),
      'doppelte ids',
    ).toEqual([]);
  });
});

describe('Ueberschriften.astro with the slot nach-kurz-gesagt', () => {
  async function ueberschriften(
    props: Record<string, unknown>,
    slots: Record<string, string> = {
      default: kurzGesagt('de').html,
      'nach-kurz-gesagt': '<picture class="zwischen"></picture>',
    },
  ) {
    vi.resetModules();
    const { default: Ueberschriften } = await import('../../src/components/Ueberschriften.astro');
    const container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
    return container.renderToString(Ueberschriften, {
      props,
      slots,
      request: new Request(`${SITE_URL}/blog/synthetischer-artikel/`),
    });
  }

  it('needs the prop klasse: without it the page is not built', async () => {
    await expect(ueberschriften({ ab: 2 })).rejects.toThrow(/klasse/);
  });

  it('the slot ohne-teilung: in place of nach-kurz-gesagt when nothing is split, else not rendered', async () => {
    const k = kurzGesagt('de');
    const slots = {
      'nach-kurz-gesagt': '<picture class="zwischen"></picture>',
      'ohne-teilung': '<picture class="ersatz"></picture>',
    };
    const ohneTeilung = `${k.erster}<p>Nur noch ein Absatz.</p>\n`;
    const flach = (html: string) => html.replace(/\s+/g, ' ').trim();
    // split: the content of nach-kurz-gesagt between the parts, nothing of ohne-teilung
    expect(flach(await ueberschriften({ ab: 2, klasse: 'prose' }, { default: k.html, ...slots }))).toBe(
      flach(
        `<div class="prose">${k.erster}</div><picture class="zwischen"></picture><div class="prose">${k.rest}</div>`,
      ),
    );
    // not split: the content of ohne-teilung before the text, nothing of nach-kurz-gesagt
    expect(flach(await ueberschriften({ ab: 2, klasse: 'prose' }, { default: ohneTeilung, ...slots }))).toBe(
      flach(`<picture class="ersatz"></picture><div class="prose">${ohneTeilung}</div>`),
    );
    // not split and no ohne-teilung: the content of nach-kurz-gesagt before the text, as before
    expect(
      flach(
        await ueberschriften(
          { ab: 2, klasse: 'prose' },
          { default: ohneTeilung, 'nach-kurz-gesagt': slots['nach-kurz-gesagt'] },
        ),
      ),
    ).toBe(flach(`<picture class="zwischen"></picture><div class="prose">${ohneTeilung}</div>`));
  });

  it('with it: both parts in a div of that class, the slot content between them', async () => {
    const k = kurzGesagt('de');
    const html = await ueberschriften({ ab: 2, klasse: 'prose' });
    expect(html.replace(/\s+/g, ' ').trim()).toBe(
      `<div class="prose">${k.erster}</div><picture class="zwischen"></picture><div class="prose">${k.rest}</div>`
        .replace(/\s+/g, ' ')
        .trim(),
    );
  });
});

// --- FAQ -------------------------------------------------------------------------------------------------------------

/** Per language: the heading of the FAQ section, written out (not read from src/lib/ui.ts). */
const FAQ_TITEL = { de: 'Häufige Fragen', en: 'Frequently asked questions' } as const;

/** Every FAQPage node of the JSON-LD. */
const faqSeiten = (html: string) =>
  [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap((m) => [JSON.parse(m[1])].flat() as Record<string, unknown>[])
    .filter((k) => k['@type'] === 'FAQPage');

describe.each(['de', 'en'] as const)('FAQ of the article page (%s)', (sprache) => {
  it('without entries: no FAQ section, no heading, no FAQPage; with one: all three', async () => {
    const titel = FAQ_TITEL[sprache];
    const ohne = await seite(artikel(sprache));
    expect(ohne, 'section.faq').not.toMatch(/<section\b[^>]*class="faq"/);
    expect(ohne, 'id artikel-faq').not.toMatch(/\sid="artikel-faq"/);
    expect(ohne, titel).not.toContain(titel);
    expect(faqSeiten(ohne), 'FAQPage').toEqual([]);
    // with one entry, the same checks find the section, so their absence above means something
    const eintrag = { frage: 'Eine synthetische Frage?', antwort: 'Eine synthetische Antwort.' };
    const mit = await seite(artikel(sprache, { faq: [eintrag] }));
    expect(mit).toMatch(new RegExp(`<section\\b[^>]*class="faq"[^>]*>\\s*<h2 id="artikel-faq">${titel}</h2>`));
    const faq = faqSeiten(mit);
    expect(faq, 'FAQPage').toHaveLength(1);
    expect(faq[0].mainEntity).toMatchObject([{ '@type': 'Question', name: eintrag.frage }]);
  });
});

describe.each(['de', 'en'] as const)('author line of the article page (%s)', (sprache) => {
  const LABEL = { de: 'Autor', en: 'Author' }[sprache];
  const SEITE = { de: 'ueber-mich/', en: 'en/about/' }[sprache];

  /** The paragraph p.meta of the article header: its text and its links (target, text). */
  function metaZeile(html: string) {
    const zeilen = [...artikelKopf(html).matchAll(/<p class="meta">([\s\S]*?)<\/p>/g)];
    expect(zeilen, 'p.meta im Artikelkopf').toHaveLength(1);
    const inhalt = zeilen[0][1];
    return {
      text: inhalt
        .replace(/<[^>]*>/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
      links: [...inhalt.matchAll(/<a\b[^>]*\shref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => [m[1], m[2].trim()]),
    };
  }

  it(`the operator: his name links „${SEITE}“ in the language of the article, the only link of the line`, async () => {
    const zeile = metaZeile(await seite(artikel(sprache)));
    expect(zeile.links).toEqual([[url(SEITE), SITE.betreiber.name]]);
    expect(zeile.text).toMatch(new RegExp(`(?:^|· )${LABEL}: ${SITE.betreiber.name}(?: ·|$)`));
  });

  it('another author: the name as plain text, no link in the line', async () => {
    const zeile = metaZeile(await seite(artikel(sprache, { autor: 'Erika Musterfrau' })));
    expect(zeile.links).toEqual([]);
    expect(zeile.text).toMatch(new RegExp(`(?:^|· )${LABEL}: Erika Musterfrau(?: ·|$)`));
  });

  it(`BlogPosting.author: the operator with the address of „${SEITE}“, absolute; another author without one`, async () => {
    expect(blogPosting(await seite(artikel(sprache))).author).toEqual({
      '@type': 'Person',
      name: SITE.betreiber.name,
      url: absoluteUrl(SEITE),
    });
    expect(blogPosting(await seite(artikel(sprache, { autor: 'Erika Musterfrau' }))).author).toEqual({
      '@type': 'Person',
      name: 'Erika Musterfrau',
    });
  });
});

// --- title image and preview image together --------------------------------------------------------------------------

/** The striker article, the one with `vorschaubild`, per language. */
const STRIKER = { de: 'striker-worauf-achten', en: 'buying-a-striker' } as const;

describe.each(['de', 'en'] as const)('„titelbild“ and „vorschaubild“ together stop the build (%s)', (sprache) => {
  afterEach(() => {
    vi.doUnmock('astro:content');
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  /**
   * getStaticPaths of a fresh article page of the language, in the build (DEV false), with the articles of the source
   * files; the striker article with a title image beside its preview image if `beide`.
   */
  async function pfade(beide: boolean) {
    const sammlung = sprache === 'de' ? 'blog' : 'blog-en';
    vi.resetModules();
    vi.stubEnv('DEV', false);
    vi.doMock('astro:content', async (original) => ({
      ...(await original<typeof import('astro:content')>()),
      getCollection: async (name: string, filter?: (e: unknown) => unknown) =>
        (name === 'blog' || name === 'blog-en' ? sammlungAusDateien(name) : [])
          .map((e) =>
            beide && name === sammlung && e.id === STRIKER[sprache]
              ? { ...e, data: { ...e.data, titelbild: FOTO } }
              : e,
          )
          .filter((e) => !filter || filter(e)),
    }));
    const seite =
      sprache === 'de'
        ? await import('../../src/pages/blog/[...slug].astro')
        : await import('../../src/pages/en/blog/[...slug].astro');
    return seite.getStaticPaths();
  }

  it('the real articles: built, the striker article with its preview image among them (control)', async () => {
    const eintraege = await pfade(false);
    const striker = eintraege.find((p) => p.params.slug === STRIKER[sprache]);
    expect(striker, STRIKER[sprache]).toBeDefined();
    expect(striker!.props.eintrag.data.vorschaubild, 'vorschaubild').toBeDefined();
    expect(striker!.props.eintrag.data.titelbild, 'titelbild').toBeUndefined();
  });

  it('a title image beside the preview image: getStaticPaths throws, the message names the article and both fields', async () => {
    const sammlung = sprache === 'de' ? 'blog' : 'blog-en';
    await expect(pfade(true)).rejects.toThrow(
      new RegExp(`^${sammlung}/${STRIKER[sprache]}: „titelbild“ und „vorschaubild“ schließen sich aus\\.`),
    );
  });
});
