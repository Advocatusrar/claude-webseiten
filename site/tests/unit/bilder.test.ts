// Photos for articles (src/lib/bilder.ts): the path of a photo relative to the article leads to the file in
// src/assets/bilder or stops the build with a clear error; a title image needs at least 1200 px width for its
// 1200 × 630 preview image (so does a photo that is only the preview image, `vorschaubild`: its alt text and its error
// call it „Vorschaubild“ / "Preview image", since 31 December 2026); the images of the article text get the addresses
// of built files for the Markdown version (/blog/<id>.md), each path once, absolute on the site address, and an image
// outside src/assets/bilder stops the build instead of shipping a dead link. Charts (SVG in src/assets/bilder) are
// found like photos, with the size of their file, and stay SVG in the Markdown version while a photo becomes WebP.
// This checks every chart, also one that is not yet in a published article (since 4 December 2026 the charts of
// striker-worauf-achten are published).
// tests/e2e/bilder.spec.ts checks the built pages and files.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { artikelVorschau, fotoAusArtikel, markdownBildAdressen } from '../../src/lib/bilder';
import { bildmasse } from '../e2e/bilddateien';

const SITE_URL = new URL('https://www.example.org/');
const BLOG = new URL('../../src/content/blog/', import.meta.url);
/** The charts (SVG) in src/assets/bilder, by their path relative to an article. */
const DIAGRAMME = readdirSync(new URL('../../assets/bilder/', BLOG))
  .filter((n) => /\.svg$/i.test(n))
  .sort()
  .map((n) => `../../assets/bilder/${n}`);
/**
 * Format of a built image address: the parameter f of the image endpoint (the tests run like astro dev) or the extension
 * of the file (build).
 */
const ausgabeformat = (adresse: string) => {
  const u = new URL(adresse);
  return u.searchParams.get('f') ?? u.pathname.split('.').at(-1);
};

describe('fotoAusArtikel', () => {
  it('finds a photo of src/assets/bilder by its path relative to the article', () => {
    const bild = fotoAusArtikel('../../assets/bilder/funken-ueber-glut.jpg');
    expect(bild.width).toBeGreaterThan(0);
    expect(bild.height).toBeGreaterThan(0);
    expect(bild.src).toContain('funken-ueber-glut');
  });

  it.each([
    '../../assets/bilder/gibt-es-nicht.jpg',
    '../../assets/bilder/gibt-es-nicht.svg',
    '../../assets/logo-hell.svg',
    './funken-ueber-glut.jpg',
  ])('stops with an error naming the path for %s', (pfad) => {
    expect(() => fotoAusArtikel(pfad)).toThrow(
      new RegExp(`nicht gefunden: ${pfad.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`),
    );
  });
});

describe('artikelVorschau', () => {
  it('refuses a title image narrower than 1200 px', async () => {
    const schmal = { ...fotoAusArtikel('../../assets/bilder/funken-ueber-glut.jpg'), width: 1199 };
    await expect(artikelVorschau(schmal, 'Ein Foto mit Funken.', SITE_URL)).rejects.toThrow(/1200/);
  });

  it('makes a 1200 × 630 JPEG on the site address, its alt text names the site and what the photo shows', async () => {
    const alt = 'Ein Funkenregen steigt aus glühender Kohle auf.';
    const vorschau = await artikelVorschau(fotoAusArtikel('../../assets/bilder/funken-ueber-glut.jpg'), alt, SITE_URL);
    expect(vorschau).toMatchObject({ breite: 1200, hoehe: 630, typ: 'image/jpeg' });
    expect(vorschau.url.startsWith(SITE_URL.href), vorschau.url).toBe(true);
    expect(vorschau.alt).toContain(alt);
    expect(vorschau.alt).toContain('Funken & Stahl');
  });

  // Round 2 of 31 December 2026 (M45): a photo that is only the preview image (`vorschaubild`) is called so in the alt
  // text and in the error, a title image keeps its words; the file is the same for both.
  it.each([
    ['de', 'titelbild', 'Titelbild bei Funken & Stahl: '],
    ['de', 'vorschaubild', 'Vorschaubild bei Funken & Stahl: '],
    ['en', 'titelbild', 'Title image at Sparks & Steel: '],
    ['en', 'vorschaubild', 'Preview image at Sparks & Steel: '],
  ] as const)(
    '%s, %s: the alt text begins „%s“, then that of the photo; the same file',
    async (sprache, art, anfang) => {
      const foto = fotoAusArtikel('../../assets/bilder/funken-ueber-glut.jpg');
      const alt = 'Ein Funkenregen steigt aus glühender Kohle auf.';
      const vorschau = await artikelVorschau(foto, alt, SITE_URL, sprache, art);
      expect(vorschau.alt).toBe(`${anfang}${alt}`);
      expect(vorschau).toMatchObject({ breite: 1200, hoehe: 630, typ: 'image/jpeg' });
      expect(vorschau.url, 'the same file as without art (title image)').toBe(
        (await artikelVorschau(foto, alt, SITE_URL, sprache)).url,
      );
    },
  );

  it.each([
    ['titelbild', /^Titelbild \S+: mindestens 1200 px breit nötig$/],
    ['vorschaubild', /^Vorschaubild \S+: mindestens 1200 px breit nötig$/],
  ] as const)('a %s narrower than 1200 px: the error calls it so', async (art, meldung) => {
    const schmal = { ...fotoAusArtikel('../../assets/bilder/funken-ueber-glut.jpg'), width: 1199 };
    await expect(artikelVorschau(schmal, 'Ein Foto mit Funken.', SITE_URL, 'de', art)).rejects.toThrow(meldung);
  });
});

describe('markdownBildAdressen', () => {
  it('gives every local image of the text one absolute address on the site, each path once', async () => {
    const body = [
      '![Tipi](../../assets/bilder/holz-tipi-rauch.jpg)',
      'Text ![Tipi noch einmal](../../assets/bilder/holz-tipi-rauch.jpg "Titel")',
      '![Glut](<../../assets/bilder/funken-ueber-glut.jpg>)',
      '![Fremd](https://www.example.com/bild.jpg)',
    ].join('\n\n');
    const adressen = await markdownBildAdressen(body, SITE_URL);
    expect(Object.keys(adressen).sort()).toEqual([
      '../../assets/bilder/funken-ueber-glut.jpg',
      '../../assets/bilder/holz-tipi-rauch.jpg',
    ]);
    for (const [pfad, adresse] of Object.entries(adressen)) {
      expect(adresse.startsWith(SITE_URL.href), `${pfad}: ${adresse}`).toBe(true);
      expect(adresse, pfad).toContain(
        pfad
          .split('/')
          .at(-1)!
          .replace(/\.jpg$/, ''),
      );
    }
    expect(adressen['../../assets/bilder/funken-ueber-glut.jpg']).not.toBe(
      adressen['../../assets/bilder/holz-tipi-rauch.jpg'],
    );
  });

  it('a text without local images needs no address', async () => {
    expect(
      await markdownBildAdressen(
        'Nur Text, [ein Link](../anderer-artikel/) und ![Fremd](https://x.example/a.jpg).',
        SITE_URL,
      ),
    ).toEqual({});
  });

  it.each(['../../assets/fotos/funken.jpg', './funken.jpg', '../../assets/bilder/gibt-es-nicht.jpg'])(
    'stops the build for an image outside src/assets/bilder or missing: %s',
    async (pfad) => {
      await expect(markdownBildAdressen(`![Bild](${pfad})`, SITE_URL)).rejects.toThrow(/nicht gefunden/);
    },
  );
});

describe('charts (SVG) in src/assets/bilder', () => {
  it('there is one (the charts of striker-worauf-achten): the tests below need it; if the last chart goes, they go too', () => {
    expect(DIAGRAMME.length).toBeGreaterThan(0);
  });

  it.each(DIAGRAMME)('fotoAusArtikel finds %s as SVG with the width and height of the file', (pfad) => {
    const bild = fotoAusArtikel(pfad);
    expect(bild.format).toBe('svg');
    const [{ breite, hoehe }] = bildmasse(readFileSync(new URL(pfad, BLOG)));
    expect([bild.width, bild.height]).toEqual([Math.round(breite), Math.round(hoehe)]);
  });

  it('markdownBildAdressen: a chart stays SVG, a photo beside it becomes WebP, each from its own file', async () => {
    const foto = '../../assets/bilder/funken-ueber-glut.jpg';
    const body = [...DIAGRAMME.map((pfad, n) => `![Diagramm ${n + 1}](${pfad})`), `![Foto](${foto})`].join('\n\n');
    const adressen = await markdownBildAdressen(body, SITE_URL);
    expect(Object.keys(adressen).sort()).toEqual([...DIAGRAMME, foto].sort());
    for (const [pfad, adresse] of Object.entries(adressen)) {
      expect(adresse.startsWith(SITE_URL.href), `${pfad}: ${adresse}`).toBe(true);
      expect(adresse, pfad).toContain(
        pfad
          .split('/')
          .at(-1)!
          .replace(/\.[^.]+$/, ''),
      );
      expect(ausgabeformat(adresse), `${pfad}: ${adresse}`).toBe(pfad.endsWith('.svg') ? 'svg' : 'webp');
    }
  });
});
