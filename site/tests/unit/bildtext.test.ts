// Images in Markdown (src/lib/bildtext.ts) and the field titelbild of the article schema (src/content.config.ts).
// - MARKDOWN_BILD finds local images (./ and ../, also <in angle brackets> and with a "title"), nothing else.
// - markdownBilderErsetzen swaps their paths for the addresses of the built files, keeps alt text and title, and leaves
//   images without an address alone (the Markdown version must link to files that exist).
// - markdownBildGroessen sets width and height of an image in the text to its largest shown size: at most the text
//   column (640 px) wide and 576 px high, same proportions; `sizes` to match if it has a srcset.
// - titelbild.bild only takes a photo in src/assets/bilder, written relative to the article; alt is required and has
//   at least 10 characters besides spaces.
import { describe, expect, it } from 'vitest';
import { collections } from '../../src/content.config';
import {
  MARKDOWN_BILD,
  markdownBildGroessen,
  markdownBilderErsetzen,
  TEXTBILD_HOECHSTENS,
} from '../../src/lib/bildtext';

const pfade = (md: string) => [...md.matchAll(MARKDOWN_BILD)].map((m) => m[2]);

describe('MARKDOWN_BILD', () => {
  it('finds local images with ./ and ../, in angle brackets and with a title, with their alt text', () => {
    const md = [
      '![Holz-Tipi](../../assets/bilder/holz-tipi-rauch.jpg)',
      'Text ![Daneben](./nah.png) im Satz.',
      '![Spitz](<../x/spitz.webp>)',
      '![Mit Titel](../x/titel.jpg "Ein Titel")',
      '![](../x/ohne-alt.jpg)',
    ].join('\n\n');
    const funde = [...md.matchAll(MARKDOWN_BILD)].map((m) => [m[1], m[2]]);
    expect(funde).toEqual([
      ['Holz-Tipi', '../../assets/bilder/holz-tipi-rauch.jpg'],
      ['Daneben', './nah.png'],
      ['Spitz', '../x/spitz.webp'],
      ['Mit Titel', '../x/titel.jpg'],
      ['', '../x/ohne-alt.jpg'],
    ]);
  });

  it('leaves remote images, absolute paths, links and plain text alone', () => {
    const md = [
      '![Fremd](https://www.example.org/bild.jpg)',
      '![Wurzel](/bild.jpg)',
      '[Kein Bild](../anderer-artikel/)',
      'Ausrufezeichen! [Link](./x/)',
      '![Ohne Klammer]',
    ].join('\n\n');
    expect(pfade(md)).toEqual([]);
  });
});

describe('markdownBilderErsetzen', () => {
  const ADRESSE = 'https://www.example.org/_astro/holz-tipi-rauch.abc_123.webp';

  it('swaps every occurrence of a known path for its address and keeps alt text and title', () => {
    const md =
      'Vorher.\n\n![Tipi](../../assets/bilder/holz-tipi.jpg)\n\nMitte ![Tipi zwei](<../../assets/bilder/holz-tipi.jpg> "Titel").';
    expect(markdownBilderErsetzen(md, { '../../assets/bilder/holz-tipi.jpg': ADRESSE })).toBe(
      `Vorher.\n\n![Tipi](${ADRESSE})\n\nMitte ![Tipi zwei](${ADRESSE} "Titel").`,
    );
  });

  it('leaves images without an address, remote images and links unchanged', () => {
    const md = '![A](../unbekannt.jpg) ![B](https://www.example.org/b.jpg) [C](../c/)';
    expect(markdownBilderErsetzen(md, { '../anders.jpg': ADRESSE })).toBe(md);
    expect(markdownBilderErsetzen(md, {})).toBe(md);
  });
});

/** The attributes of the first <img> of an HTML fragment. */
function attribute(html: string): Record<string, string> {
  const tag = html.match(/<img\b[^>]*>/)?.[0] ?? '';
  return Object.fromEntries([...tag.matchAll(/\s([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
}

describe('markdownBildGroessen', () => {
  const SRCSET = 'srcset="/_astro/a_1.webp 360w, /_astro/a_2.webp 720w"';

  it('the limits are the text column and a height that leaves room around the image', () => {
    expect(TEXTBILD_HOECHSTENS).toEqual({ breite: 640, hoehe: 576 });
  });

  it.each([
    // [width, height of the file] -> [shown width, height]: portrait limited by the height, landscape by the column
    ['portrait 4:5 (the fire lay photo)', 1000, 1250, 460, 575],
    ['landscape 3:2', 1600, 1067, 640, 427],
    ['square', 1200, 1200, 576, 576],
    ['small image, smaller than both limits', 300, 200, 300, 200],
    ['narrow and tall', 400, 1600, 144, 576],
  ])('%s: %i × %i becomes %i × %i, same proportions', (_, breite, hoehe, zeigeBreite, zeigeHoehe) => {
    const neu = attribute(
      markdownBildGroessen(
        `<p><img alt="Foto" ${SRCSET} width="${breite}" height="${hoehe}" src="/_astro/a.webp"></p>`,
      ),
    );
    expect([Number(neu.width), Number(neu.height)]).toEqual([zeigeBreite, zeigeHoehe]);
    expect(Number(neu.width)).toBeLessThanOrEqual(640);
    expect(Number(neu.height)).toBeLessThanOrEqual(576);
    expect(Math.abs(Number(neu.width) / Number(neu.height) - breite / hoehe)).toBeLessThan(0.01);
    expect(neu.sizes).toBe(`(min-width: ${zeigeBreite + 32}px) ${zeigeBreite}px, calc(100vw - 32px)`);
    expect(neu.alt).toBe('Foto');
    expect(neu.src).toBe('/_astro/a.webp');
  });

  it('replaces an existing sizes and sets none without srcset', () => {
    const mit = attribute(markdownBildGroessen(`<img sizes="100vw" ${SRCSET} width="1000" height="1250" alt="">`));
    expect(mit.sizes).toBe('(min-width: 492px) 460px, calc(100vw - 32px)');
    const ohne = markdownBildGroessen('<img src="/_astro/a.webp" width="1000" height="1250" alt="">');
    expect(attribute(ohne)).toEqual({ src: '/_astro/a.webp', width: '460', height: '575', alt: '' });
  });

  it('leaves images without width or height and the rest of the HTML unchanged', () => {
    const html =
      '<p>Text <img src="https://www.example.org/a.jpg" alt="A"> <img data-width="5" width="900" alt=""></p>';
    expect(markdownBildGroessen(html)).toBe(html);
  });

  it('handles every image of the HTML and only width and height themselves, not data-width or min-width', () => {
    const html =
      '<img data-width="7" width="1000" height="1250" alt="a"><p>x</p><img width="1600" height="1067" alt="b" data-height="3">';
    const neu = markdownBildGroessen(html);
    expect(neu).toBe(
      '<img data-width="7" width="460" height="575" alt="a"><p>x</p><img width="640" height="427" alt="b" data-height="3">',
    );
  });
});

describe('field titelbild of the article schema', () => {
  const schema = collections.blog.schema as unknown as {
    safeParse: (wert: unknown) => { success: boolean; error?: { issues: { path: PropertyKey[] }[] } };
  };
  const ARTIKEL = {
    title: 'Titel',
    description: 'Eine Beschreibung mit genug Zeichen, damit das Schema sie annimmt, ganz sicher.',
    pubDate: '2026-11-30',
    stand: '2026-11-30',
    themen: ['feuerstahl'],
    zielgruppen: ['outdoor'],
    quellen: [{ titel: 'Quelle', url: 'https://www.example.org/', abgerufen: '2026-11-30' }],
  };
  const ALT = 'Ein Funkenregen steigt aus glühender Kohle auf.';
  const mit = (titelbild: unknown) => schema.safeParse({ ...ARTIKEL, titelbild });
  /** The paths of the fields the schema refuses, e.g. 'titelbild.bild'. */
  const fehler = (titelbild: unknown) => (mit(titelbild).error?.issues ?? []).map((i) => i.path.join('.'));

  it('is optional', () => {
    expect(schema.safeParse(ARTIKEL).success).toBe(true);
  });

  it.each([
    '../../assets/bilder/funken-ueber-glut.jpg',
    '../../assets/bilder/foto-2.jpeg',
    '../../assets/bilder/logo.png',
    '../../assets/bilder/a.webp',
  ])('takes a photo in src/assets/bilder: %s', (bild) => {
    expect(mit({ bild, alt: ALT }).success).toBe(true);
    expect(
      mit({ bild, alt: ALT, quelle: 'Pexels, Pexels-Lizenz', quelle_url: 'https://www.pexels.com/' }).success,
    ).toBe(true);
  });

  it.each([
    ['another folder in src/assets', '../../assets/fotos/funken.jpg'],
    ['a sub folder of bilder', '../../assets/bilder/neu/funken.jpg'],
    ['the folder of the article', './funken.jpg'],
    ['a folder bilder one level further up (site/assets)', '../../../assets/bilder/funken.jpg'],
    ['public/', '../../../public/funken.jpg'],
    ['a path from the project root', '/src/assets/bilder/funken.jpg'],
    ['a path without ../../', 'assets/bilder/funken.jpg'],
    ['a remote address', 'https://www.example.org/assets/bilder/funken.jpg'],
    ['upper case or spaces in the name', '../../assets/bilder/Funken Glut.jpg'],
    ['another format', '../../assets/bilder/funken.gif'],
    ['a second extension after it', '../../assets/bilder/funken.jpg.txt'],
    ['a path that leaves the folder again', '../../assets/bilder/../../pages/x.jpg'],
  ])('refuses %s: %s', (_, bild) => {
    expect(fehler({ bild, alt: ALT })).toEqual(['titelbild.bild']);
  });

  it('refuses a missing, empty or blank alt text', () => {
    const bild = '../../assets/bilder/funken-ueber-glut.jpg';
    expect(fehler({ bild })).toEqual(['titelbild.alt']);
    expect(fehler({ bild, alt: '' })).toEqual(['titelbild.alt']);
    expect(fehler({ bild, alt: '            ' })).toEqual(['titelbild.alt']);
  });

  it('refuses an alt text under 10 characters, also when padded with spaces; 10 are enough', () => {
    const bild = '../../assets/bilder/funken-ueber-glut.jpg';
    expect(fehler({ bild, alt: 'Feuer' })).toEqual(['titelbild.alt']);
    expect(fehler({ bild, alt: 'Neun Zeic' })).toEqual(['titelbild.alt']);
    expect(fehler({ bild, alt: '   Neun Zeic   ' })).toEqual(['titelbild.alt']);
    expect(mit({ bild, alt: 'Zehn Zeich' }).success).toBe(true);
  });

  it('refuses an alt text over 250 characters', () => {
    const bild = '../../assets/bilder/funken-ueber-glut.jpg';
    expect(mit({ bild, alt: 'a'.repeat(250) }).success).toBe(true);
    expect(fehler({ bild, alt: 'a'.repeat(251) })).toEqual(['titelbild.alt']);
  });

  it('refuses a title image without bild', () => {
    expect(fehler({ alt: ALT })).toEqual(['titelbild.bild']);
  });
});
