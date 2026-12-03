// Readers for image files as bytes, shared by tests/unit/bilddateien.test.ts (the files in the repository and the
// readers themselves, on small synthetic files) and tests/e2e/bilder.spec.ts (the files the site delivers). Pure
// functions only: vitest imports this file, so it must not load Playwright.
//
// Written out here on purpose instead of using a package (none is approved for images in the tests, site/CLAUDE.md; sharp
// only builds the site): the format by its magic number (an SVG by its root element), the pixel size (of an SVG from
// width and height, else its viewBox), metadata blocks that carry EXIF or XMP (where GPS positions, camera and dates
// live) and whether a PNG is opaque; for an SVG also what would make it more than a drawing of its own (script, a
// reference to another server or file, svgFunde). Nothing here looks at what an image shows, so the logo, favicons,
// photos and charts can be exchanged as files.
import { inflateSync } from 'node:zlib';

export type Bildformat = 'png' | 'jpeg' | 'webp' | 'avif' | 'ico' | 'svg';

/** Width and height in pixels (of an SVG in CSS pixels, not necessarily whole numbers). */
export interface Masse {
  breite: number;
  hoehe: number;
}

/** MIME type of each format, as the server should send it and as link tags name it. */
export const MIME: Record<Bildformat, string[]> = {
  png: ['image/png'],
  jpeg: ['image/jpeg'],
  webp: ['image/webp'],
  avif: ['image/avif'],
  ico: ['image/x-icon', 'image/vnd.microsoft.icon'],
  svg: ['image/svg+xml'],
};

const ascii = (b: Uint8Array, start: number, laenge: number) =>
  String.fromCharCode(...b.subarray(start, Math.min(b.length, start + laenge)));
const u16be = (b: Uint8Array, i: number) => (b[i] << 8) | b[i + 1];
const u32be = (b: Uint8Array, i: number) => ((b[i] << 24) >>> 0) + (b[i + 1] << 16) + (b[i + 2] << 8) + b[i + 3];
const u16le = (b: Uint8Array, i: number) => b[i] | (b[i + 1] << 8);
const u32le = (b: Uint8Array, i: number) => (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16)) + ((b[i + 3] << 24) >>> 0);
const u24le = (b: Uint8Array, i: number) => b[i] | (b[i + 1] << 8) | (b[i + 2] << 16);

/**
 * The format by its magic number, an SVG by its root element; undefined for anything else (HTML of an error page, an SVG
 * without its namespace or cut off, text ...).
 */
export function bildformat(b: Uint8Array): Bildformat | undefined {
  if (b.length >= 8 && ascii(b, 1, 3) === 'PNG' && b[0] === 0x89 && u32be(b, 4) === 0x0d0a1a0a) return 'png';
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg';
  if (b.length >= 12 && ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'WEBP') return 'webp';
  if (b.length >= 16 && ascii(b, 4, 4) === 'ftyp') {
    const ende = Math.min(b.length, u32be(b, 0));
    for (let i = 8; i + 4 <= ende; i += 4) if (i !== 12 && ['avif', 'avis'].includes(ascii(b, i, 4))) return 'avif';
  }
  if (b.length >= 6 && u16le(b, 0) === 0 && u16le(b, 2) === 1 && u16le(b, 4) > 0) return 'ico';
  if (svgWurzel(b)) return 'svg';
  return undefined;
}

// --- SVG -------------------------------------------------------------------------------------------------------------

const KOMMENTARE = String.raw`(?:\s*<!--[\s\S]*?-->)*\s*`;
/**
 * Start of an SVG document up to its root element (a byte order mark is dropped by TextDecoder): XML declaration, comments
 * and a doctype svg without an internal subset (no entities that could hide what svgFunde looks for), then <svg ...> or
 * <svg .../>.
 */
const SVG_ANFANG = new RegExp(
  String.raw`^\s*(?:<\?xml\b[^>]*\?>)?${KOMMENTARE}(?:<!DOCTYPE\s+svg\b[^>[]*>${KOMMENTARE})?<svg\b((?:"[^"]*"|'[^']*'|[^'">])*?)(\/?)>`,
);
const SVG_NS = 'http://www.w3.org/2000/svg';

function attributeVon(roh: string): Record<string, string> {
  const a: Record<string, string> = {};
  for (const m of roh.matchAll(/([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
    a[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  }
  return a;
}

/**
 * The attributes of the root element if the file is an SVG document: root element svg in the SVG namespace (without it a
 * browser draws nothing), and the document is complete (</svg> at the end, or an empty root <svg/>).
 */
function svgWurzel(b: Uint8Array): Record<string, string> | undefined {
  // an SVG starts with text: a byte order mark, white space or "<"
  if (b.length === 0 || ![0xef, 0x3c, 0x20, 0x09, 0x0a, 0x0d].includes(b[0])) return undefined;
  const text = new TextDecoder('utf-8').decode(b);
  const wurzel = SVG_ANFANG.exec(text);
  if (!wurzel) return undefined;
  const attr = attributeVon(wurzel[1]);
  if (attr.xmlns !== SVG_NS) return undefined;
  const rest = text.slice(wurzel.index + wurzel[0].length);
  const ende = wurzel[2] === '/' ? new RegExp(`^${KOMMENTARE}$`) : new RegExp(String.raw`</svg\s*>${KOMMENTARE}$`);
  return ende.test(rest) ? attr : undefined;
}

/** CSS pixels per unit of an absolute length (CSS: 1in = 96px). */
const EINHEIT: Record<string, number> = { '': 1, px: 1, in: 96, cm: 96 / 2.54, mm: 96 / 25.4, pt: 4 / 3, pc: 16 };

/** An absolute length of a width or height attribute in CSS pixels; undefined if missing, relative (%, em) or not > 0. */
function svgLaenge(wert: string | undefined): number | undefined {
  const m = /^\s*\+?((?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(px|in|cm|mm|pt|pc)?\s*$/i.exec(wert ?? '');
  const n = m ? Number(m[1]) * EINHEIT[(m[2] ?? '').toLowerCase()] : NaN;
  return n > 0 && Number.isFinite(n) ? n : undefined;
}

/**
 * Size of an SVG as a browser takes it for <img>: width and height of the root element; if one is missing (or relative),
 * it follows from the other and the proportions of the viewBox; without both, the viewBox.
 */
function svgMasse(attr: Record<string, string>): Masse {
  const breite = svgLaenge(attr.width);
  const hoehe = svgLaenge(attr.height);
  if (breite && hoehe) return { breite, hoehe };
  const box = (attr.viewbox ?? '')
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  const [vb, vh] = box.length === 4 && box.every(Number.isFinite) && box[2] > 0 && box[3] > 0 ? box.slice(2) : [];
  if (!vb || !vh) throw new Error('SVG: keine Größe (width und height oder viewBox)');
  if (breite) return { breite, hoehe: (breite * vh) / vb };
  if (hoehe) return { breite: (hoehe * vb) / vh, hoehe };
  return { breite: vb, hoehe: vh };
}

/** An address on another server: http(s), protocol-relative or any other scheme with "//". */
const FREMD = /^\s*(?:[a-z][a-z0-9+.-]*:)?\/\//i;
/** An address inside the SVG itself: a fragment (#id) or a data: address. */
const EIGEN = /^\s*(?:#|data:)/i;

/**
 * What makes an SVG more than a drawing of its own, one finding each; empty for a plain drawing. Script: a script
 * element, an event attribute (on…), a javascript: address. A reference to another server: href, xlink:href (any
 * attribute ending in href) or src to one (also of a link), url() to one, @import. A reference to another file at all:
 * image, use or feImage with an href, url() to anything but a fragment (#id) or a data: address; shown as <img> an SVG
 * loads nothing, so that part would be missing, and opened on its own address it would load it. Metadata are
 * metadaten()'s.
 */
export function svgFunde(text: string): string[] {
  const funde = new Set<string>();
  if (/<script\b/i.test(text)) funde.add('Skript');
  if (/\son[a-z]+\s*=/i.test(text)) funde.add('Ereignis-Attribut (on…)');
  if (/javascript\s*:/i.test(text)) funde.add('javascript:');
  const wert = (m: RegExpMatchArray, i: number) => (m[i] ?? m[i + 1] ?? m[i + 2] ?? '').trim();
  for (const m of text.matchAll(/\s([\w:.-]*href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)) {
    if (FREMD.test(wert(m, 2))) funde.add(`Verweis nach außen: ${m[1]}="${wert(m, 2)}"`);
  }
  for (const m of text.matchAll(/<(image|use|feImage)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)) {
    const href = /\s(?:xlink:)?href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i.exec(m[2]);
    const ziel = href ? wert(href, 1) : '';
    if (ziel && !EIGEN.test(ziel) && !FREMD.test(ziel)) funde.add(`lädt eine andere Datei: <${m[1]} href="${ziel}">`);
  }
  for (const m of text.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*?))\s*\)/gi)) {
    const ziel = wert(m, 1);
    if (FREMD.test(ziel)) funde.add(`Verweis nach außen: url(${ziel})`);
    else if (!EIGEN.test(ziel)) funde.add(`lädt eine andere Datei: url(${ziel})`);
  }
  if (/@import\b/i.test(text)) funde.add('@import');
  return [...funde];
}

// --- PNG -------------------------------------------------------------------------------------------------------------

interface Chunk {
  typ: string;
  daten: Uint8Array;
}

function pngChunks(b: Uint8Array): Chunk[] {
  const chunks: Chunk[] = [];
  for (let i = 8; i + 8 <= b.length;) {
    const laenge = u32be(b, i);
    const typ = ascii(b, i + 4, 4);
    if (i + 12 + laenge > b.length) throw new Error(`PNG: Chunk ${typ} reicht über das Dateiende`);
    chunks.push({ typ, daten: b.subarray(i + 8, i + 8 + laenge) });
    i += 12 + laenge;
    if (typ === 'IEND') break;
  }
  if (chunks[0]?.typ !== 'IHDR') throw new Error('PNG: IHDR fehlt am Anfang');
  return chunks;
}

/** Text of a tEXt, zTXt or iTXt chunk: keyword and (decompressed) text. */
function pngText({ typ, daten }: Chunk): { schluessel: string; text: string } {
  const null1 = daten.indexOf(0);
  const schluessel = ascii(daten, 0, null1 < 0 ? daten.length : null1);
  let rest = daten.subarray(null1 + 1);
  if (typ === 'zTXt') rest = inflateSync(rest.subarray(1));
  if (typ === 'iTXt') {
    const komprimiert = rest[0] === 1;
    let i = 2;
    for (let n = 0; n < 2; n++) i = rest.indexOf(0, i) + 1; // language tag, translated keyword
    rest = komprimiert ? inflateSync(rest.subarray(i)) : rest.subarray(i);
  }
  return { schluessel, text: new TextDecoder('latin1').decode(rest) };
}

/**
 * Whether every pixel of a PNG is fully opaque. Colour types 0 and 2 without tRNS have no transparency; 4 and 6 are
 * decoded and every alpha value is checked (8 and 16 bits per sample, not interlaced); a palette (3) is opaque if its
 * tRNS entries are all 255. A colour key (tRNS with types 0 and 2) counts as transparency.
 */
export function pngDeckend(b: Uint8Array): boolean {
  const chunks = pngChunks(b);
  const ihdr = chunks[0].daten;
  const breite = u32be(ihdr, 0);
  const hoehe = u32be(ihdr, 4);
  const [tiefe, farbtyp, , , interlace] = ihdr.subarray(8, 13);
  const trns = chunks.find((c) => c.typ === 'tRNS');
  if (farbtyp === 0 || farbtyp === 2) return !trns;
  if (farbtyp === 3) return !trns || trns.daten.every((a) => a === 255);
  if (farbtyp !== 4 && farbtyp !== 6) throw new Error(`PNG: unbekannter Farbtyp ${farbtyp}`);
  if (interlace !== 0) throw new Error('PNG: Interlacing wird hier nicht gelesen');
  if (tiefe !== 8 && tiefe !== 16) throw new Error(`PNG: Bittiefe ${tiefe} wird hier nicht gelesen`);
  const kanaele = farbtyp === 6 ? 4 : 2;
  const bpp = (kanaele * tiefe) / 8;
  const zeile = breite * bpp;
  const roh = inflateSync(Buffer.concat(chunks.filter((c) => c.typ === 'IDAT').map((c) => c.daten)));
  if (roh.length < hoehe * (zeile + 1)) throw new Error('PNG: Bilddaten zu kurz');
  let vorher = new Uint8Array(zeile);
  for (let y = 0; y < hoehe; y++) {
    const filter = roh[y * (zeile + 1)];
    const z = Uint8Array.from(roh.subarray(y * (zeile + 1) + 1, (y + 1) * (zeile + 1)));
    for (let x = 0; x < zeile; x++) {
      const a = x >= bpp ? z[x - bpp] : 0;
      const o = vorher[x];
      const ao = x >= bpp ? vorher[x - bpp] : 0;
      if (filter === 1) z[x] = (z[x] + a) & 0xff;
      else if (filter === 2) z[x] = (z[x] + o) & 0xff;
      else if (filter === 3) z[x] = (z[x] + ((a + o) >> 1)) & 0xff;
      else if (filter === 4) {
        const p = a + o - ao;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - o);
        const pc = Math.abs(p - ao);
        z[x] = (z[x] + (pa <= pb && pa <= pc ? a : pb <= pc ? o : ao)) & 0xff;
      } else if (filter !== 0) throw new Error(`PNG: unbekannter Filter ${filter} in Zeile ${y}`);
    }
    // the alpha sample is the last one of each pixel
    for (let x = bpp - tiefe / 8; x < zeile; x += bpp) {
      if (z[x] !== 255 || (tiefe === 16 && z[x + 1] !== 255)) return false;
    }
    vorher = z;
  }
  return true;
}

// --- JPEG ------------------------------------------------------------------------------------------------------------

/** The marker segments of a JPEG up to the start of the image data (SOS). */
function jpegSegmente(b: Uint8Array): { marker: number; daten: Uint8Array }[] {
  const segmente: { marker: number; daten: Uint8Array }[] = [];
  for (let i = 2; i + 4 <= b.length;) {
    if (b[i] !== 0xff) throw new Error(`JPEG: kein Marker an Stelle ${i}`);
    const marker = b[i + 1];
    if (marker === 0xff) {
      i += 1; // fill byte
      continue;
    }
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      i += 2;
      continue;
    }
    if (marker === 0xd9 || marker === 0xda) break;
    const laenge = u16be(b, i + 2);
    segmente.push({ marker, daten: b.subarray(i + 4, i + 2 + laenge) });
    i += 2 + laenge;
  }
  return segmente;
}

// --- ISOBMFF (AVIF) ----------------------------------------------------------------------------------------------------

interface Box {
  typ: string;
  /** Start and end of the content, after the box header. */
  start: number;
  ende: number;
}

function boxen(b: Uint8Array, start: number, ende: number): Box[] {
  const liste: Box[] = [];
  for (let i = start; i + 8 <= ende;) {
    let groesse = u32be(b, i);
    let kopf = 8;
    if (groesse === 1) {
      groesse = u32be(b, i + 8) * 2 ** 32 + u32be(b, i + 12);
      kopf = 16;
    } else if (groesse === 0) groesse = ende - i;
    if (groesse < kopf || i + groesse > ende) throw new Error(`AVIF: Box ${ascii(b, i + 4, 4)} hat eine falsche Größe`);
    liste.push({ typ: ascii(b, i + 4, 4), start: i + kopf, ende: i + groesse });
    i += groesse;
  }
  return liste;
}

/** The children of the box `meta` (a full box: 4 bytes of version and flags before them). */
function metaKinder(b: Uint8Array): Box[] {
  const meta = boxen(b, 0, b.length).find((x) => x.typ === 'meta');
  if (!meta) throw new Error('AVIF: Box meta fehlt');
  return boxen(b, meta.start + 4, meta.ende);
}

/** Item types of an AVIF (iinf/infe), with the content type of 'mime' items. */
function avifEintraege(b: Uint8Array): { typ: string; inhalt: string }[] {
  const iinf = metaKinder(b).find((x) => x.typ === 'iinf');
  if (!iinf) return [];
  const version = b[iinf.start];
  const erste = iinf.start + 4 + (version === 0 ? 2 : 4);
  return boxen(b, erste, iinf.ende)
    .filter((x) => x.typ === 'infe')
    .map((infe) => {
      const v = b[infe.start];
      if (v < 2) return { typ: '', inhalt: '' };
      const i = infe.start + 4 + (v === 2 ? 2 : 4) + 2;
      const typ = ascii(b, i, 4);
      let inhalt = '';
      if (typ === 'mime') {
        const nameEnde = b.indexOf(0, i + 4);
        const typEnde = b.indexOf(0, nameEnde + 1);
        inhalt = ascii(b, nameEnde + 1, (typEnde < 0 ? infe.ende : typEnde) - nameEnde - 1);
      }
      return { typ, inhalt };
    });
}

// --- WebP ------------------------------------------------------------------------------------------------------------

function webpChunks(b: Uint8Array): { typ: string; daten: Uint8Array }[] {
  const chunks: { typ: string; daten: Uint8Array }[] = [];
  const ende = Math.min(b.length, 8 + u32le(b, 4));
  for (let i = 12; i + 8 <= ende;) {
    const laenge = u32le(b, i + 4);
    chunks.push({ typ: ascii(b, i, 4), daten: b.subarray(i + 8, i + 8 + laenge) });
    i += 8 + laenge + (laenge % 2);
  }
  return chunks;
}

// --- ICO -------------------------------------------------------------------------------------------------------------

/** The images in an ICO: their size from the directory and their bytes. */
function icoBilder(b: Uint8Array): { masse: Masse; daten: Uint8Array }[] {
  const anzahl = u16le(b, 4);
  return Array.from({ length: anzahl }, (_, n) => {
    const e = 6 + 16 * n;
    const groesse = u32le(b, e + 8);
    const start = u32le(b, e + 12);
    if (start + groesse > b.length) throw new Error(`ICO: Bild ${n + 1} reicht über das Dateiende`);
    return { masse: { breite: b[e] || 256, hoehe: b[e + 1] || 256 }, daten: b.subarray(start, start + groesse) };
  });
}

// --- size and metadata -----------------------------------------------------------------------------------------------

/**
 * Pixel size of the image; an ICO gives one size per image in it (an embedded PNG by its own header), an SVG the size a
 * browser gives it (width and height, else from the viewBox, svgMasse).
 */
export function bildmasse(b: Uint8Array): Masse[] {
  const format = bildformat(b);
  switch (format) {
    case 'png':
      return [{ breite: u32be(b, 16), hoehe: u32be(b, 20) }];
    case 'jpeg': {
      // SOF0 to SOF15 except DHT (C4), JPG (C8) and DAC (CC)
      const sof = jpegSegmente(b).find(
        (s) => s.marker >= 0xc0 && s.marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(s.marker),
      );
      if (!sof) throw new Error('JPEG: kein SOF-Segment');
      return [{ breite: u16be(sof.daten, 3), hoehe: u16be(sof.daten, 1) }];
    }
    case 'webp': {
      const [erster] = webpChunks(b);
      const d = erster?.daten;
      if (erster?.typ === 'VP8X') return [{ breite: u24le(d, 4) + 1, hoehe: u24le(d, 7) + 1 }];
      if (erster?.typ === 'VP8 ') return [{ breite: u16le(d, 6) & 0x3fff, hoehe: u16le(d, 8) & 0x3fff }];
      if (erster?.typ === 'VP8L') {
        const bits = u32le(d, 1);
        return [{ breite: (bits & 0x3fff) + 1, hoehe: ((bits >>> 14) & 0x3fff) + 1 }];
      }
      throw new Error(`WebP: unbekannter erster Chunk ${erster?.typ}`);
    }
    case 'avif': {
      const iprp = metaKinder(b).find((x) => x.typ === 'iprp');
      const ipco = iprp && boxen(b, iprp.start, iprp.ende).find((x) => x.typ === 'ipco');
      const ispe = ipco && boxen(b, ipco.start, ipco.ende).filter((x) => x.typ === 'ispe');
      if (!ispe?.length) throw new Error('AVIF: keine Box ispe');
      return ispe.map((x) => ({ breite: u32be(b, x.start + 4), hoehe: u32be(b, x.start + 8) }));
    }
    case 'ico':
      return icoBilder(b).map(({ masse, daten }) => (bildformat(daten) === 'png' ? bildmasse(daten)[0] : masse));
    case 'svg':
      return [svgMasse(svgWurzel(b)!)];
    default:
      throw new Error('kein bekanntes Bildformat');
  }
}

/**
 * Metadata blocks in the file that may carry camera data, dates or GPS positions: 'EXIF' (JPEG APP1 "Exif", PNG eXIf or
 * a raw EXIF profile in a text chunk, WebP EXIF, AVIF item Exif) and 'XMP' (JPEG APP1 of Adobe XMP, PNG text chunk
 * XML:com.adobe.xmp or a raw XMP profile as ImageMagick writes it, WebP "XMP ", AVIF mime item application/rdf+xml, SVG
 * x:xmpmeta or rdf:RDF) and 'metadata' (the SVG element metadata, where editors put author, dates and licence), each
 * named once. An ICO is read image by image, an SVG together with every image embedded in it as a data: address. Colour
 * profiles (ICC) are no metadata in this sense.
 */
export function metadaten(b: Uint8Array): string[] {
  const funde = new Set<string>();
  switch (bildformat(b)) {
    case 'png':
      for (const c of pngChunks(b)) {
        if (c.typ === 'eXIf') funde.add('EXIF');
        if (c.typ === 'tEXt' || c.typ === 'zTXt' || c.typ === 'iTXt') {
          const { schluessel, text } = pngText(c);
          if (/^Raw profile type (?:exif|APP1)$/i.test(schluessel)) funde.add('EXIF');
          if (/^(?:XML:com\.adobe\.xmp|Raw profile type xmp)$/i.test(schluessel) || /<x:xmpmeta\b/.test(text)) {
            funde.add('XMP');
          }
        }
      }
      break;
    case 'jpeg':
      for (const { marker, daten } of jpegSegmente(b)) {
        if (marker !== 0xe1) continue;
        if (ascii(daten, 0, 6) === 'Exif\0\0') funde.add('EXIF');
        if (/^http:\/\/ns\.adobe\.com\/(?:xap\/1\.0|xmp\/extension)\/\0/.test(ascii(daten, 0, 40))) funde.add('XMP');
      }
      break;
    case 'webp':
      for (const { typ } of webpChunks(b)) {
        if (typ === 'EXIF') funde.add('EXIF');
        if (typ === 'XMP ') funde.add('XMP');
      }
      break;
    case 'avif':
      for (const { typ, inhalt } of avifEintraege(b)) {
        if (typ === 'Exif') funde.add('EXIF');
        if (typ === 'mime' && inhalt === 'application/rdf+xml') funde.add('XMP');
      }
      break;
    case 'ico':
      for (const { daten } of icoBilder(b))
        if (bildformat(daten) === 'png') for (const f of metadaten(daten)) funde.add(f);
      break;
    case 'svg': {
      const text = new TextDecoder('utf-8').decode(b);
      if (/x:xmpmeta|rdf:RDF/i.test(text)) funde.add('XMP');
      if (/<(?:svg:)?metadata\b/i.test(text)) funde.add('metadata');
      // an image embedded as a data: address is read like a file of its own
      for (const m of text.matchAll(/data:image\/[\w.+-]+;base64,([A-Za-z0-9+/=\s]+)/g)) {
        const eingebettet = Buffer.from(m[1].replace(/\s+/g, ''), 'base64');
        if (bildformat(eingebettet)) for (const f of metadaten(eingebettet)) funde.add(f);
      }
      break;
    }
    default:
      throw new Error('kein bekanntes Bildformat');
  }
  return [...funde];
}
