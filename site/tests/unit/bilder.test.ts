// Photos for articles (src/lib/bilder.ts): the path of a photo relative to the article leads to the file in
// src/assets/bilder or stops the build with a clear error; a title image needs at least 1200 px width for its
// 1200 × 630 preview image; the images of the article text get the addresses of built files for the Markdown version
// (/blog/<id>.md), each path once, absolute on the site address, and an image outside src/assets/bilder stops the build
// instead of shipping a dead link. tests/e2e/bilder.spec.ts checks the built pages and files.
import { describe, expect, it } from 'vitest';
import { artikelVorschau, fotoAusArtikel, markdownBildAdressen } from '../../src/lib/bilder';

const SITE_URL = new URL('https://www.example.org/');

describe('fotoAusArtikel', () => {
  it('finds a photo of src/assets/bilder by its path relative to the article', () => {
    const bild = fotoAusArtikel('../../assets/bilder/funken-ueber-glut.jpg');
    expect(bild.width).toBeGreaterThan(0);
    expect(bild.height).toBeGreaterThan(0);
    expect(bild.src).toContain('funken-ueber-glut');
  });

  it.each(['../../assets/bilder/gibt-es-nicht.jpg', '../../assets/logo-hell.png', './funken-ueber-glut.jpg'])(
    'stops with an error naming the path for %s',
    (pfad) => {
      expect(() => fotoAusArtikel(pfad)).toThrow(
        new RegExp(`nicht gefunden: ${pfad.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`),
      );
    },
  );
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
