// Image files in the repository and the readers for them (tests/e2e/bilddateien.ts).
// - The readers, on small synthetic files: format, size, metadata blocks (EXIF, XMP) in PNG, JPEG, WebP, AVIF and ICO,
//   and whether a PNG is opaque (every filter type of PNG decoded).
// - Every image file in src/assets and public/ is of the format its name says and carries no EXIF or XMP: the files
//   in the repository are public, a GPS position in a source file would be public even if the build drops it
//   (site/CLAUDE.md: photos "ohne Metadaten"). public/apple-touch-icon.png is opaque (iOS fills transparency black).
// - Every photo in src/assets/bilder is listed in docs/bildnachweise.md, and every photo listed there exists.
// - The header logo is two SVG files (src/assets/logo-hell.svg, logo-dunkel.svg) and no raster file beside them: not
//   empty, the same viewBox, no script and no reference to another server (the site loads nothing from elsewhere).
//   public/og-bild.png is 1200 × 630, public/logo.png 512 × 512 with transparency.
// Nothing here depends on what an image shows or how big its file is, so logo and favicons can be exchanged as files
// (as long as their format and pixel size stay).
// tests/e2e/bilder.spec.ts checks the files the site delivers.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { bildformat, bildmasse, metadaten, pngDeckend, type Bildformat } from '../e2e/bilddateien';

const SITE = fileURLToPath(new URL('../../', import.meta.url));

// --- synthetic files ---------------------------------------------------------------------------------------------------

const bytes = (...teile: (number[] | Uint8Array | string)[]) =>
  Uint8Array.from(teile.flatMap((t) => (typeof t === 'string' ? [...t].map((c) => c.charCodeAt(0)) : [...t])));
const be32 = (n: number) => [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];
const be16 = (n: number) => [(n >>> 8) & 0xff, n & 0xff];
const le32 = (n: number) => [n & 0xff, (n >>> 8) & 0xff, (n >>> 16) & 0xff, (n >>> 24) & 0xff];
const le16 = (n: number) => [n & 0xff, (n >>> 8) & 0xff];

const pngChunk = (typ: string, daten: Uint8Array | number[] = []) =>
  bytes(be32(daten.length), typ, [...daten], [0, 0, 0, 0]);

/**
 * A PNG of the given pixels (rows of samples), colour type 6 (RGBA) or 4 (grey and alpha), 8 or 16 bits per sample; row
 * y is filtered with filter y % 5, so every filter type is used.
 */
function png(zeilen: number[][], { farbtyp = 6, tiefe = 8, extra = [] as Uint8Array[] } = {}) {
  const kanaele = farbtyp === 6 ? 4 : farbtyp === 4 ? 2 : farbtyp === 2 ? 3 : 1;
  const bpp = (kanaele * tiefe) / 8;
  const breite = zeilen[0].length / kanaele;
  const roh = zeilen.map((z) => (tiefe === 16 ? z.flatMap((s) => [s >> 8, s & 0xff]) : z));
  const gefiltert: number[] = [];
  roh.forEach((z, y) => {
    const f = y % 5;
    const oben = y > 0 ? roh[y - 1] : z.map(() => 0);
    gefiltert.push(f);
    z.forEach((v, x) => {
      const a = x >= bpp ? z[x - bpp] : 0;
      const b = oben[x];
      const c = x >= bpp ? oben[x - bpp] : 0;
      const p = a + b - c;
      const paeth =
        Math.abs(p - a) <= Math.abs(p - b) && Math.abs(p - a) <= Math.abs(p - c)
          ? a
          : Math.abs(p - b) <= Math.abs(p - c)
            ? b
            : c;
      const vorhersage = [0, a, b, (a + b) >> 1, paeth][f];
      gefiltert.push((v - vorhersage) & 0xff);
    });
  });
  return bytes(
    [0x89],
    'PNG\r\n\x1a\n',
    pngChunk('IHDR', [...be32(breite), ...be32(zeilen.length), tiefe, farbtyp, 0, 0, 0]),
    ...extra,
    pngChunk('IDAT', deflateSync(Uint8Array.from(gefiltert))),
    pngChunk('IEND'),
  );
}

/** 3 × 5 RGBA pixels with varied colours, all opaque unless one alpha is set. */
function rgba(alpha?: { x: number; y: number; wert: number }) {
  return Array.from({ length: 5 }, (_, y) =>
    Array.from({ length: 3 }, (_, x) => [
      (x * 70 + y * 30) % 256,
      (y * 90 + 17) % 256,
      (x * y * 40 + 200) % 256,
      255,
    ]).flatMap((p, x) => (alpha && alpha.x === x && alpha.y === y ? [...p.slice(0, 3), alpha.wert] : p)),
  );
}

const EXIF_TIFF = bytes('MM', [0, 42], be32(8), [0, 0]);
const XMP = '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF/></x:xmpmeta>';

function jpeg({ exif = false, xmp = false } = {}) {
  const segment = (marker: number, daten: Uint8Array) => bytes([0xff, marker], be16(daten.length + 2), daten);
  return bytes(
    [0xff, 0xd8],
    segment(0xe0, bytes('JFIF\0', [1, 1, 0], be16(1), be16(1), [0, 0])),
    exif ? segment(0xe1, bytes('Exif\0\0', EXIF_TIFF)) : [],
    xmp ? segment(0xe1, bytes('http://ns.adobe.com/xap/1.0/\0', XMP)) : [],
    segment(0xe2, bytes('ICC_PROFILE\0', [1, 1], 'kein echtes Profil')),
    segment(0xc0, bytes([8], be16(630), be16(1200), [3, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1])),
    segment(0xda, bytes([3, 1, 0, 2, 0x11, 3, 0x11, 0, 0x3f, 0])),
    [0x12, 0x34, 0xff, 0x00, 0x56],
    [0xff, 0xd9],
  );
}

function webp(chunks: [string, Uint8Array][]) {
  const inhalt = bytes('WEBP', ...chunks.map(([typ, d]) => bytes(typ, le32(d.length), d, d.length % 2 ? [0] : [])));
  return bytes('RIFF', le32(inhalt.length), inhalt);
}
const vp8x = (breite: number, hoehe: number, flags = 0) =>
  bytes([flags, 0, 0, 0], le32(breite - 1).slice(0, 3), le32(hoehe - 1).slice(0, 3));

const box = (typ: string, ...inhalt: (number[] | Uint8Array | string)[]) => {
  const d = bytes(...inhalt);
  return bytes(be32(d.length + 8), typ, d);
};
/** An AVIF with ftyp, meta (iinf with the given item types, ipco with one ispe) and mdat. */
function avif(eintraege: [typ: string, inhalt?: string][], breite = 1600, hoehe = 1067) {
  const infe = eintraege.map(([typ, inhalt], n) =>
    box('infe', [2, 0, 0, 0], be16(n + 1), be16(0), typ, 'Name\0', inhalt !== undefined ? `${inhalt}\0` : ''),
  );
  return bytes(
    box('ftyp', 'avif', be32(0), 'avifmif1miaf'),
    box(
      'meta',
      [0, 0, 0, 0],
      box('hdlr', [0, 0, 0, 0], be32(0), 'pict', be32(0), be32(0), be32(0), '\0'),
      box('iinf', [0, 0, 0, 0], be16(infe.length), ...infe),
      box('iprp', box('ipco', box('ispe', [0, 0, 0, 0], be32(breite), be32(hoehe)))),
    ),
    box('mdat', [1, 2, 3, 4]),
  );
}

/** An ICO of the given images (PNG bytes, or a size for a BMP entry). */
function ico(bilder: (Uint8Array | number)[]) {
  const daten = bilder.map((b) => (typeof b === 'number' ? bytes(le32(40), le32(b), le32(b * 2), [0, 0, 0, 0]) : b));
  let start = 6 + 16 * bilder.length;
  const eintraege = bilder.map((b, n) => {
    const groesse = typeof b === 'number' ? b : bildmasse(b)[0].breite;
    const e = bytes([groesse % 256, groesse % 256, 0, 0], le16(1), le16(32), le32(daten[n].length), le32(start));
    start += daten[n].length;
    return e;
  });
  return bytes(le16(0), le16(1), le16(bilder.length), ...eintraege, ...daten);
}

describe('readers for image files (tests/e2e/bilddateien.ts)', () => {
  it('PNG: format and size; opaque only if every alpha value is 255, with every filter type and 16 bits', () => {
    const voll = png(rgba());
    expect(bildformat(voll)).toBe('png');
    expect(bildmasse(voll)).toEqual([{ breite: 3, hoehe: 5 }]);
    expect(pngDeckend(voll)).toBe(true);
    // one pixel in each row (filters None, Sub, Up, Average, Paeth) and at the edges
    for (const [x, y] of [
      [0, 0],
      [1, 1],
      [2, 2],
      [1, 3],
      [2, 4],
      [0, 4],
    ]) {
      expect(pngDeckend(png(rgba({ x, y, wert: 254 }))), `Pixel ${x}/${y}`).toBe(false);
      expect(pngDeckend(png(rgba({ x, y, wert: 0 }))), `Pixel ${x}/${y}`).toBe(false);
    }
    // grey and alpha, and 16 bits per sample (alpha 65535 is opaque, 65280 is not)
    expect(
      pngDeckend(
        png(
          [
            [10, 255, 20, 255],
            [30, 255, 40, 255],
          ],
          { farbtyp: 4 },
        ),
      ),
    ).toBe(true);
    expect(
      pngDeckend(
        png(
          [
            [10, 255, 20, 255],
            [30, 255, 40, 128],
          ],
          { farbtyp: 4 },
        ),
      ),
    ).toBe(false);
    expect(pngDeckend(png([[1000, 2000, 3000, 65535]], { tiefe: 16 }))).toBe(true);
    expect(pngDeckend(png([[1000, 2000, 3000, 65280]], { tiefe: 16 }))).toBe(false);
  });

  it('PNG: RGB without tRNS is opaque, with a colour key (tRNS) it is not', () => {
    const rgb = (extra: Uint8Array[] = []) => png([[1, 2, 3, 4, 5, 6]], { farbtyp: 2, extra });
    expect(pngDeckend(rgb())).toBe(true);
    expect(pngDeckend(rgb([pngChunk('tRNS', [0, 1, 0, 2, 0, 3])]))).toBe(false);
  });

  it('PNG: finds EXIF in eXIf and in a raw profile, XMP in iTXt and in a raw profile (ImageMagick); a plain text chunk is no metadata', () => {
    const mit = (...extra: Uint8Array[]) => metadaten(png(rgba(), { extra }));
    expect(mit()).toEqual([]);
    expect(mit(pngChunk('tEXt', bytes('Software\0Ein Werkzeug')))).toEqual([]);
    expect(mit(pngChunk('eXIf', EXIF_TIFF))).toEqual(['EXIF']);
    expect(
      mit(pngChunk('zTXt', bytes('Raw profile type exif\0', [0], deflateSync(bytes('exif\n 6\n4d4d002a'))))),
    ).toEqual(['EXIF']);
    expect(mit(pngChunk('iTXt', bytes('XML:com.adobe.xmp\0', [0, 0], '\0\0', XMP)))).toEqual(['XMP']);
    expect(mit(pngChunk('iTXt', bytes('XML:com.adobe.xmp\0', [1, 0], '\0\0', deflateSync(bytes(XMP)))))).toEqual([
      'XMP',
    ]);
    // an XMP packet under another keyword is found by its content, also compressed
    expect(mit(pngChunk('iTXt', bytes('Comment\0', [1, 0], '\0\0', deflateSync(bytes(XMP)))))).toEqual(['XMP']);
    expect(mit(pngChunk('tEXt', bytes('Comment\0', XMP)))).toEqual(['XMP']);
    // ImageMagick: the packet hex-encoded in a zTXt chunk
    const hex = [...XMP].map((c) => c.charCodeAt(0).toString(16).padStart(2, '0')).join('');
    expect(
      mit(
        pngChunk('zTXt', bytes('Raw profile type xmp\0', [0], deflateSync(bytes(`\nxmp\n ${XMP.length}\n${hex}\n`)))),
      ),
    ).toEqual(['XMP']);
  });

  it('JPEG: format and size from the SOF segment; finds EXIF and XMP in APP1, an ICC profile is no metadata', () => {
    expect(bildformat(jpeg())).toBe('jpeg');
    expect(bildmasse(jpeg())).toEqual([{ breite: 1200, hoehe: 630 }]);
    expect(metadaten(jpeg())).toEqual([]);
    expect(metadaten(jpeg({ exif: true }))).toEqual(['EXIF']);
    expect(metadaten(jpeg({ xmp: true }))).toEqual(['XMP']);
    expect(metadaten(jpeg({ exif: true, xmp: true })).sort()).toEqual(['EXIF', 'XMP']);
  });

  it('WebP: format and size (VP8X, VP8, VP8L); finds the chunks EXIF and XMP', () => {
    const bild = bytes([0, 0, 0, 0]);
    expect(
      bildformat(
        webp([
          ['VP8X', vp8x(800, 534)],
          ['VP8 ', bild],
        ]),
      ),
    ).toBe('webp');
    expect(
      bildmasse(
        webp([
          ['VP8X', vp8x(800, 534)],
          ['VP8 ', bild],
        ]),
      ),
    ).toEqual([{ breite: 800, hoehe: 534 }]);
    const vp8 = bytes([0x50, 0x2a, 0x00], [0x9d, 0x01, 0x2a], le16(480), le16(320), [0, 0]);
    expect(bildmasse(webp([['VP8 ', vp8]]))).toEqual([{ breite: 480, hoehe: 320 }]);
    // VP8L: signature 0x2f, then 14 bits width - 1 and 14 bits height - 1
    const vp8l = bytes([0x2f], le32((45 - 1) | ((40 - 1) << 14)), [0]);
    expect(bildmasse(webp([['VP8L', vp8l]]))).toEqual([{ breite: 45, hoehe: 40 }]);
    expect(
      metadaten(
        webp([
          ['VP8X', vp8x(800, 534)],
          ['VP8 ', bild],
        ]),
      ),
    ).toEqual([]);
    expect(
      metadaten(
        webp([
          ['VP8X', vp8x(800, 534, 0x08)],
          ['VP8 ', bild],
          ['EXIF', EXIF_TIFF],
        ]),
      ),
    ).toEqual(['EXIF']);
    expect(
      metadaten(
        webp([
          ['VP8X', vp8x(800, 534, 0x04)],
          ['VP8 ', bild],
          ['XMP ', bytes(XMP)],
        ]),
      ),
    ).toEqual(['XMP']);
  });

  it('AVIF: format and size from ispe; finds the items Exif and mime with XMP, not the image item', () => {
    expect(bildformat(avif([['av01']]))).toBe('avif');
    expect(bildmasse(avif([['av01']], 480, 320))).toEqual([{ breite: 480, hoehe: 320 }]);
    expect(metadaten(avif([['av01']]))).toEqual([]);
    expect(metadaten(avif([['av01'], ['Exif']]))).toEqual(['EXIF']);
    expect(metadaten(avif([['av01'], ['mime', 'application/rdf+xml']]))).toEqual(['XMP']);
    expect(metadaten(avif([['av01'], ['mime', 'text/plain']]))).toEqual([]);
  });

  it('ICO: one size per image (embedded PNG by its header, BMP by the directory); metadata of embedded PNGs', () => {
    const datei = ico([png(rgba()), 48]);
    expect(bildformat(datei)).toBe('ico');
    expect(bildmasse(datei)).toEqual([
      { breite: 3, hoehe: 5 },
      { breite: 48, hoehe: 48 },
    ]);
    expect(metadaten(datei)).toEqual([]);
    expect(metadaten(ico([png(rgba(), { extra: [pngChunk('eXIf', EXIF_TIFF)] }), 48]))).toEqual(['EXIF']);
  });

  it('knows no other format: HTML, SVG and text are no image', () => {
    for (const text of ['<!doctype html><html>', '<svg xmlns="http://www.w3.org/2000/svg"/>', 'GIF89a......']) {
      expect(bildformat(bytes(text)), text).toBeUndefined();
      expect(() => metadaten(bytes(text))).toThrow(/kein bekanntes Bildformat/);
    }
  });
});

// --- files in the repository -------------------------------------------------------------------------------------------

/** Format each extension stands for. */
const ENDUNG: Record<string, Bildformat> = {
  png: 'png',
  jpg: 'jpeg',
  jpeg: 'jpeg',
  webp: 'webp',
  avif: 'avif',
  ico: 'ico',
};

/** Image files below a folder of site/, as paths relative to site/. */
function bilddateien(ordner: string): string[] {
  return readdirSync(join(SITE, ordner), { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile() && /\.(?:png|jpe?g|webp|avif|ico|gif)$/i.test(d.name))
    .map((d) => relative(SITE, join(d.parentPath, d.name)).replace(/\\/g, '/'))
    .sort();
}

const DATEIEN = [...bilddateien('src'), ...bilddateien('public')];
/** The header logo (Marke.astro): light version (also for print) and dark version. */
const LOGO_SVG = ['src/assets/logo-hell.svg', 'src/assets/logo-dunkel.svg'];

describe('image files in src/ and public/', () => {
  it('there are the photos, the favicons, the preview image and the logo for structured data; the header logo is SVG only', () => {
    expect(DATEIEN.filter((d) => d.startsWith('src/assets/bilder/')).length).toBeGreaterThan(0);
    expect(DATEIEN).toEqual(
      expect.arrayContaining([
        'public/favicon.ico',
        'public/icon-192.png',
        'public/apple-touch-icon.png',
        'public/og-bild.png',
        'public/logo.png',
      ]),
    );
    // the header logo is the two SVG files (Marke.astro); no raster logo is left beside them in src/assets
    for (const svg of LOGO_SVG) expect(existsSync(join(SITE, svg)), svg).toBe(true);
    expect(DATEIEN.filter((d) => /^src\/assets\/logo[^/]*$/.test(d))).toEqual([]);
  });

  it('public/og-bild.png is a 1200 × 630 PNG, public/logo.png a 512 × 512 PNG with transparency', () => {
    const og = readFileSync(join(SITE, 'public/og-bild.png'));
    expect(bildformat(og)).toBe('png');
    expect(bildmasse(og)).toEqual([{ breite: 1200, hoehe: 630 }]);
    const logo = readFileSync(join(SITE, 'public/logo.png'));
    expect(bildformat(logo)).toBe('png');
    expect(bildmasse(logo)).toEqual([{ breite: 512, hoehe: 512 }]);
    expect(pngDeckend(logo), 'transparent').toBe(false);
  });

  it.each(DATEIEN)('%s: format as its name says, no EXIF or XMP', (datei) => {
    const b = readFileSync(join(SITE, datei));
    const endung = datei.split('.').at(-1)!.toLowerCase();
    expect(bildformat(b), 'Format').toBe(ENDUNG[endung]);
    expect(metadaten(b), 'Metadaten').toEqual([]);
    expect(bildmasse(b).length, 'Größe lesbar').toBeGreaterThan(0);
  });

  it('public/apple-touch-icon.png is a square PNG of at least 180 px, without any transparent pixel', () => {
    const b = readFileSync(join(SITE, 'public/apple-touch-icon.png'));
    expect(bildformat(b)).toBe('png');
    const [{ breite, hoehe }] = bildmasse(b);
    expect(breite).toBe(hoehe);
    expect(breite).toBeGreaterThanOrEqual(180);
    expect(pngDeckend(b)).toBe(true);
  });
});

describe('header logo as SVG (src/assets/logo-hell.svg, logo-dunkel.svg)', () => {
  const svg = (datei: string) => readFileSync(join(SITE, datei), 'utf8');
  /** The viewBox of the root element, as numbers. */
  const viewBox = (text: string) =>
    /<svg\b[^>]*\sviewBox\s*=\s*["']([^"']+)["']/i
      .exec(text)?.[1]
      .trim()
      .split(/[\s,]+/)
      .map(Number);

  it.each(LOGO_SVG)('%s: an SVG document, not empty, with a viewBox', (datei) => {
    const text = svg(datei);
    expect(text.trim().length, 'Inhalt').toBeGreaterThan(100);
    expect(text, 'Wurzelelement svg').toMatch(/^\s*(?:<\?xml[^>]*\?>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg\b/);
    expect(text, 'schließt mit </svg>').toMatch(/<\/svg>\s*$/);
    const box = viewBox(text);
    expect(box, 'viewBox').toHaveLength(4);
    expect(box!.every(Number.isFinite), 'viewBox').toBe(true);
    expect(box![2] > 0 && box![3] > 0, 'viewBox mit Breite und Höhe').toBe(true);
  });

  it.each(LOGO_SVG)('%s: no script, no event handler, no reference to another server', (datei) => {
    const text = svg(datei);
    expect(text, '<script>').not.toMatch(/<script\b/i);
    expect(text, 'on…-Attribut').not.toMatch(/\son[a-z]+\s*=/i);
    expect(text, 'javascript:').not.toMatch(/javascript:/i);
    // href and xlink:href to http(s) or protocol-relative, url() and @import to another server
    expect(text, 'href nach außen').not.toMatch(/\b(?:xlink:)?href\s*=\s*["']?\s*(?:https?:)?\/\//i);
    expect(text, 'url() nach außen').not.toMatch(/url\(\s*["']?\s*(?:https?:)?\/\//i);
    expect(text, '@import').not.toMatch(/@import\b/i);
  });

  it('the dark version has the viewBox of the light one, and is not a copy of it', () => {
    const [hell, dunkel] = LOGO_SVG.map(svg);
    expect(viewBox(dunkel)).toEqual(viewBox(hell));
    expect(dunkel).not.toBe(hell);
  });
});

describe('docs/bildnachweise.md', () => {
  const nachweise = readFileSync(join(SITE, '../docs/bildnachweise.md'), 'utf8');
  /** Photos named in the credits as `bilder/<name>` (the folder site/src/assets/bilder). */
  const genannt = [...new Set([...nachweise.matchAll(/`bilder\/([^`]+)`/g)].map((m) => m[1]))].sort();
  const fotos = DATEIEN.filter((d) => d.startsWith('src/assets/bilder/'))
    .map((d) => d.slice('src/assets/bilder/'.length))
    .sort();

  it('lists every photo of src/assets/bilder, and every photo it lists exists', () => {
    expect(genannt.length).toBeGreaterThan(0);
    expect(genannt).toEqual(fotos);
  });
});
