// The article page (src/pages/blog/[...slug].astro) with and without a title image, rendered with synthetic articles.
// With a title image the page shows it at the top (in the article header, before the text, loaded at once) and makes a
// 1200 × 630 JPEG of it the preview image: og:image with its type and size, and BlogPosting.image with the same address.
// Without one the page keeps the site's default preview image public/og-bild.png in both places and shows no photo.
// The built site has only articles with a title image so far, so the second case is checked here;
// tests/e2e/bilder.spec.ts checks the delivered pages and files.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { createComponent, render as vorlage } from 'astro/runtime/server/index.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { VORSCHAUBILD } from '../../src/lib/jsonld';
import { absoluteUrl } from '../../src/lib/url';

const SITE_URL = 'https://www.example.org';

/** The article text: one paragraph, as render(eintrag) gives it. */
const Inhalt = createComponent(() => vorlage`<p>Ein Absatz im Artikel.</p>`);

function artikel(titelbild?: { bild: string; alt: string }) {
  return {
    id: 'synthetischer-artikel',
    collection: 'blog',
    body: 'Ein Absatz im Artikel.',
    data: {
      title: 'Ein synthetischer Artikel',
      description: 'Eine Beschreibung mit genug Zeichen für das Schema, damit die Seite sie zeigt.',
      pubDate: new Date('2026-11-30T00:00:00Z'),
      stand: new Date('2026-12-01T00:00:00Z'),
      autor: 'Andreas Bauer',
      themen: ['feuerstahl'],
      zielgruppen: ['outdoor'],
      testbasiert: false,
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/quelle/', abgerufen: new Date('2026-11-30') }],
      faq: [],
      draft: false,
      ...(titelbild ? { titelbild } : {}),
    },
  };
}

afterEach(() => {
  vi.doUnmock('astro:content');
  vi.resetModules();
});

async function seite(eintrag: ReturnType<typeof artikel>) {
  vi.resetModules();
  vi.doMock('astro:content', async (original) => ({
    ...(await original<typeof import('astro:content')>()),
    getCollection: async () => [],
    render: async () => ({ Content: Inhalt, headings: [], remarkPluginFrontmatter: {} }),
  }));
  const { default: Artikelseite } = await import('../../src/pages/blog/[...slug].astro');
  const container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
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
    const html = await seite(artikel());
    const vorschau = absoluteUrl(VORSCHAUBILD.pfad);
    expect(meta(html, 'og:image')).toEqual([vorschau]);
    expect(meta(html, 'og:image:type')).toEqual(['image/png']);
    expect(meta(html, 'og:image:width')).toEqual(['1200']);
    expect(meta(html, 'og:image:height')).toEqual(['630']);
    expect(bildAdresse(blogPosting(html).image)).toBe(vorschau);
    // the only image of the page is the logo in the site header
    const ohneKopf = html.replace(/<header class="site-header"[\s\S]*?<\/header>/, '');
    expect(ohneKopf).not.toMatch(/<(?:img|picture)\b/);
  });

  it('with a title image: picture at the top of the article, og:image a 1200 × 630 JPEG, BlogPosting.image the same address', async () => {
    const alt = 'Ein Funkenregen steigt aus glühender Kohle in die Dunkelheit auf.';
    const html = await seite(artikel({ bild: '../../assets/bilder/funken-ueber-glut.jpg', alt }));

    const kopf = artikelKopf(html);
    const bilder = [...kopf.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
    expect(bilder, 'img im Artikelkopf').toHaveLength(1);
    expect(kopf).toMatch(/<picture\b[\s\S]*<source\b[^>]*type="image\/avif"[\s\S]*<\/picture>/);
    const img = bilder[0];
    expect(img).toContain(`alt="${alt}"`);
    expect(img).toMatch(/\sloading="eager"/);
    expect(img).toMatch(/\sfetchpriority="high"/);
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
