// Images that only drafts use stay out of the build (vite-bilder.mjs, decision of 3 December 2026): otherwise the source
// file of a draft chart or photo would be public under /_astro/ although no page links it.
// - bilderVeroeffentlichterArtikel: the file names of the images in src/assets/bilder that published articles name, in
//   the front matter (titelbild.bild) and in the text, in every form Markdown and HTML write an image. An article is a
//   draft exactly when the content collection says so: the front matter is read with Astro's own parser (astro/markdown,
//   which the glob loader uses) and checked with the draft field of the real schema (src/content.config.ts), and for
//   every spelling the collection accepts the function must come to the same result (draft: True, a comment behind the
//   value, Windows line ends, a key of the same name further in, "draft: true" in a comment or in the text). Spellings
//   the schema refuses (draft: "true") stop the build anyway; the function treats them as drafts. Files the collection
//   does not load (name starting with _, not .md) count as nothing; an article in a subfolder counts.
// - nurVeroeffentlichteBilder (the plugin): in `astro build` the glob in src/lib/bilder.ts and the articles (Astro imports
//   the images of every article text, drafts included) get an empty module (a virtual one, no image in it) for an image no
//   published article names; images of published articles, pages and components that import an image themselves, other
//   imports of bilder.ts and paths outside src/assets/bilder stay as they are, and so does `astro dev`, where drafts keep
//   their images for the preview. The import paths are those of a real build (glob: ../assets/bilder/x.svg from
//   src/lib/bilder.ts; article: ../../assets/bilder/x.svg from src/content/blog/x.md, 3 December 2026).
// That nothing of a draft reaches dist/_astro in the real build is checked by scripts/check-site.mjs (i) in `npm test`
// (its rules: tests/unit/check-site-bilder.test.ts); that a published article keeps its images, by the build itself
// (fotoAusArtikel stops it for a missing one) and tests/e2e/bilder.spec.ts.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { parseFrontmatter } from 'astro/markdown';
import { afterAll, describe, expect, it } from 'vitest';
import { collections } from '../../src/content.config';
import { bilderVeroeffentlichterArtikel, nurVeroeffentlichteBilder } from '../../vite-bilder.mjs';

const ORDNER: string[] = [];
afterAll(() => {
  for (const o of ORDNER) rmSync(o, { recursive: true, force: true });
});

/** A project root with the given files in src/content/blog (path relative to it -> content). */
function projekt(artikel: Record<string, string>): string {
  const wurzel = mkdtempSync(join(tmpdir(), 'vite-bilder-'));
  ORDNER.push(wurzel);
  const blog = join(wurzel, 'src', 'content', 'blog');
  mkdirSync(blog, { recursive: true });
  for (const [name, text] of Object.entries(artikel)) {
    mkdirSync(dirname(join(blog, name)), { recursive: true });
    writeFileSync(join(blog, name), text);
  }
  return wurzel;
}

/** An article as the template writes it: comment lines, the given front matter lines, then the text. */
function artikel(zeilen: string[], text = '', nl = '\n'): string {
  return [
    '---',
    '# ENTWURF: draft bleibt true, bis unter quellen eine echte Quelle steht.',
    'title: "Ein Testartikel"',
    ...zeilen,
    '---',
    '',
    text,
    '',
  ].join(nl);
}

const sortiert = (namen: Set<string>) => [...namen].sort();

/** The draft field of the blog collection, as src/content.config.ts defines it. */
const schema = collections.blog.schema;
if (!schema || typeof schema === 'function')
  throw new Error('The blog schema is no longer a Zod object: adapt this test.');
const DRAFT_FELD = schema.pick({ draft: true });

/** How the content collection takes an article: draft, published, or refused (the build stops). */
function sammlung(text: string): 'entwurf' | 'veroeffentlicht' | 'abgelehnt' {
  let daten: unknown;
  try {
    daten = parseFrontmatter(text).frontmatter;
  } catch {
    return 'abgelehnt';
  }
  const ergebnis = DRAFT_FELD.safeParse(daten);
  if (!ergebnis.success) return 'abgelehnt';
  return ergebnis.data.draft ? 'entwurf' : 'veroeffentlicht';
}

/** How bilderVeroeffentlichterArtikel takes the article: are its images in? */
function plugin(text: string): 'entwurf' | 'veroeffentlicht' {
  const namen = bilderVeroeffentlichterArtikel(projekt({ 'artikel.md': text }));
  return namen.has('bild.svg') ? 'veroeffentlicht' : 'entwurf';
}

describe('bilderVeroeffentlichterArtikel', () => {
  it('names the title image and every image of the text of published articles, in every form, also in subfolders', () => {
    const wurzel = projekt({
      'titel.md': artikel(['titelbild:', '  bild: ../../assets/bilder/titel.jpg', '  alt: Ein Foto.']),
      'titel-anders.md': artikel([
        'titelbild:',
        '  bild: "../../assets/bilder/titel-in-anfuehrung.jpg" # Foto vom Betreiber',
        '  alt: Ein Foto.',
      ]),
      'text.md': artikel(
        ['draft: false'],
        [
          '![Eins](../../assets/bilder/eins.svg) und ![Zwei](../../assets/bilder/zwei.png "Titel") in einer Zeile',
          '',
          '![Drei](<../../assets/bilder/drei.webp>)',
          '',
          '<img src="../../assets/bilder/vier.jpeg" alt="Vier">',
          '',
          '![Fünf][fuenf]',
          '',
          '[fuenf]: ../../assets/bilder/fuenf.jpg',
        ].join('\n'),
      ),
      'reihe/teil-1.md': artikel([], '![Sechs](../../../assets/bilder/sechs.svg)'),
      // the collection loads every .md whose name does not start with _ (**/[^_]*.md), whatever the folder is called
      '_reihe/teil-2.md': artikel([], '![Sieben](../../../assets/bilder/sieben.svg)'),
    });
    expect(sortiert(bilderVeroeffentlichterArtikel(wurzel))).toEqual(
      [
        'drei.webp',
        'eins.svg',
        'fuenf.jpg',
        'sechs.svg',
        'sieben.svg',
        'titel-in-anfuehrung.jpg',
        'titel.jpg',
        'vier.jpeg',
        'zwei.png',
      ].sort(),
    );
  });

  it('leaves out drafts, templates (_name.md, also in subfolders) and files the collection does not load', () => {
    const wurzel = projekt({
      'veroeffentlicht.md': artikel([], '![Geteilt](../../assets/bilder/geteilt.svg)'),
      'entwurf.md': artikel(
        ['titelbild:', '  bild: ../../assets/bilder/entwurf-titel.jpg', '  alt: Ein Foto.', 'draft: true'],
        '![Entwurf](../../assets/bilder/entwurf.svg) ![Geteilt](../../assets/bilder/geteilt.svg)',
      ),
      '_vorlage.md': artikel([], '![Vorlage](../../assets/bilder/vorlage.jpg)'),
      'reihe/_notiz.md': artikel([], '![Notiz](../../../assets/bilder/notiz.jpg)'),
      'reihe/entwurf.md': artikel(['draft: true'], '![Reihe](../../../assets/bilder/reihe-entwurf.svg)'),
      'notiz.txt': '![Text](../../assets/bilder/txt.svg)',
      'artikel.mdx': artikel([], '![MDX](../../assets/bilder/mdx.svg)'),
    });
    // an image a draft and a published article both use stays: the published article needs it
    expect(sortiert(bilderVeroeffentlichterArtikel(wurzel))).toEqual(['geteilt.svg']);
  });

  it('a folder with only drafts and templates names no image', () => {
    const wurzel = projekt({
      'a.md': artikel(['draft: true'], '![A](../../assets/bilder/a.svg)'),
      '_vorlage.md': artikel([], '![B](../../assets/bilder/b.svg)'),
    });
    expect(sortiert(bilderVeroeffentlichterArtikel(wurzel))).toEqual([]);
  });

  // [case, front matter lines, how the collection takes the article, line ends]
  const SCHREIBWEISEN: [string, string[], 'entwurf' | 'veroeffentlicht', string?][] = [
    ['draft: true', ['draft: true'], 'entwurf'],
    ['draft: True', ['draft: True'], 'entwurf'],
    ['draft: TRUE', ['draft: TRUE'], 'entwurf'],
    ['draft: true with a comment', ['draft: true                  # auf false setzen, wenn fertig'], 'entwurf'],
    ['draft: true with spaces and a tab', ['draft:\t true  '], 'entwurf'],
    ['draft: true before other keys', ['draft: true', 'themen: [striker]'], 'entwurf'],
    ['draft: true, Windows line ends', ['draft: true'], 'entwurf', '\r\n'],
    ['draft: true with a comment, Windows line ends', ['draft: true # fertig?'], 'entwurf', '\r\n'],
    ['draft: false', ['draft: false'], 'veroeffentlicht'],
    ['draft: False', ['draft: False'], 'veroeffentlicht'],
    ['draft: false, Windows line ends', ['draft: false'], 'veroeffentlicht', '\r\n'],
    ['no draft line', ['themen: [striker]'], 'veroeffentlicht'],
    [
      'a comment that names draft: true',
      ['# draft: true setzen, falls der Artikel zurückgezogen wird'],
      'veroeffentlicht',
    ],
    [
      'draft: true further in, under another key',
      ['titelbild:', '  draft: true', '  alt: Ein Foto.'],
      'veroeffentlicht',
    ],
  ];

  it.each(SCHREIBWEISEN)('%s: the same as the content collection', (_fall, zeilen, erwartet, nl = '\n') => {
    const text = artikel(zeilen, '![Bild](../../assets/bilder/bild.svg)', nl);
    expect(sammlung(text), 'content collection').toBe(erwartet);
    expect(plugin(text), 'bilderVeroeffentlichterArtikel').toBe(erwartet);
  });

  it('"draft: true" in the text of a published article does not make it a draft', () => {
    const text = artikel([], 'So sieht es im Kopf aus:\n\ndraft: true\n\n![Bild](../../assets/bilder/bild.svg)');
    expect(sammlung(text), 'content collection').toBe('veroeffentlicht');
    expect(plugin(text), 'bilderVeroeffentlichterArtikel').toBe('veroeffentlicht');
  });

  it.each([["draft: 'true'"], ['draft: "true"'], ['draft: yes']])(
    '%s: refused by the schema (the build stops), its images stay out',
    (zeile) => {
      const text = artikel([zeile], '![Bild](../../assets/bilder/bild.svg)');
      expect(sammlung(text), 'content collection').toBe('abgelehnt');
      expect(plugin(text), 'bilderVeroeffentlichterArtikel').toBe('entwurf');
    },
  );
});

describe('nurVeroeffentlichteBilder (Vite plugin)', () => {
  type Haken = (...argumente: unknown[]) => unknown;
  /** Calls a hook of the plugin, written as a function or as { handler }. */
  function rufe(plugin: object, name: string, ...argumente: unknown[]): unknown {
    const haken = (plugin as Record<string, unknown>)[name];
    const f = (typeof haken === 'function' ? haken : (haken as { handler?: unknown } | undefined)?.handler) as
      Haken | undefined;
    return f?.call({}, ...argumente) ?? null;
  }

  /** The plugin after Vite set it up for the root (`astro build`: build, `astro dev`: serve). */
  function eingerichtet(wurzel: string, command: 'build' | 'serve') {
    const plugin = nurVeroeffentlichteBilder();
    rufe(plugin, 'configResolved', { root: wurzel, command });
    rufe(plugin, 'buildStart', {});
    return {
      aufloesen: (quelle: string, importer: string | undefined) =>
        rufe(plugin, 'resolveId', quelle, importer, { isEntry: false }) as string | null | undefined,
      laden: (id: string) => rufe(plugin, 'load', id) as string | null | undefined,
    };
  }

  const wurzel = projekt({
    'veroeffentlicht.md': artikel(
      ['titelbild:', '  bild: ../../assets/bilder/titel.jpg', '  alt: Ein Foto.'],
      '![Diagramm](../../assets/bilder/diagramm.svg)',
    ),
    'entwurf.md': artikel(['draft: true'], '![Entwurf](../../assets/bilder/entwurf.svg)'),
  });
  const BILDER_TS = join(wurzel, 'src', 'lib', 'bilder.ts');
  const ENTWURF_MD = join(wurzel, 'src', 'content', 'blog', 'entwurf.md');
  const VEROEFFENTLICHT_MD = join(wurzel, 'src', 'content', 'blog', 'veroeffentlicht.md');

  /** Runs the module the plugin loads for an id and returns its default export. */
  async function standardExport(code: string): Promise<unknown> {
    const modul = (await import(`data:text/javascript,${encodeURIComponent(code)}`)) as { default?: unknown };
    return modul.default;
  }

  it('in the build: an empty module (no image in its default export) for the glob and the articles if no published article names the image', async () => {
    const bau = eingerichtet(wurzel, 'build');
    const faelle: [string, string][] = [
      ['../assets/bilder/entwurf.svg', BILDER_TS], // the glob of bilder.ts, as Vite passes it
      ['/src/assets/bilder/entwurf.svg', BILDER_TS], // the glob written from the root
      ['../assets/bilder/ungenutzt.jpg', BILDER_TS], // an image no article uses
      ['../../assets/bilder/entwurf.svg', ENTWURF_MD], // the draft imports its own image
      ['../../assets/bilder/entwurf.svg?astroContentImageFlag=&importer=src%2Fcontent%2Fblog%2Fentwurf.md', ENTWURF_MD],
      ['../../../assets/bilder/entwurf.svg', join(wurzel, 'src', 'content', 'blog', 'reihe', 'teil.md')],
      ['../assets/bilder/entwurf.svg', 'C:\\projekt\\site\\src\\lib\\bilder.ts'], // Windows
    ];
    const ids = faelle.map(([quelle, importer]) => bau.aufloesen(quelle, importer));
    for (const [n, id] of ids.entries()) {
      expect(typeof id, `${faelle[n][0]} from ${faelle[n][1]}`).toBe('string');
      // a virtual module (\0): no other plugin reads it as a file, so nothing is emitted for it
      expect(id!.startsWith('\0'), `${faelle[n][0]}: ${JSON.stringify(id)}`).toBe(true);
      const code = bau.laden(id!);
      expect(typeof code, `module for ${faelle[n][0]}`).toBe('string');
      // fotoAusArtikel and Astro's Markdown images then find no image (falsy), and no file is imported
      expect(await standardExport(code!), `default export for ${faelle[n][0]}`).toBeFalsy();
    }
  });

  it('in the build: images of published articles stay, from the glob and from the articles', () => {
    const bau = eingerichtet(wurzel, 'build');
    for (const [quelle, importer] of [
      ['../assets/bilder/titel.jpg', BILDER_TS],
      ['../assets/bilder/diagramm.svg', BILDER_TS],
      ['/src/assets/bilder/diagramm.svg', BILDER_TS],
      ['../../assets/bilder/diagramm.svg', VEROEFFENTLICHT_MD],
      ['../../assets/bilder/diagramm.svg?astroContentImageFlag=', VEROEFFENTLICHT_MD],
    ]) {
      expect(bau.aufloesen(quelle, importer), `${quelle} from ${importer}`).toBeNull();
    }
  });

  it('in the build: other importers, other imports of bilder.ts and paths outside src/assets/bilder stay as they are', () => {
    const bau = eingerichtet(wurzel, 'build');
    const s = (...teile: string[]) => join(wurzel, 'src', ...teile);
    for (const [quelle, importer] of [
      // pages and components that import an image themselves
      ['../assets/bilder/entwurf.svg', s('pages', 'vergleichstest.astro')],
      ['../../../assets/bilder/entwurf.svg', s('pages', 'blog', 'zielgruppe', '[zielgruppe].astro')],
      ['../../assets/bilder/entwurf.svg', s('pages', 'blog', '[slug].md.ts')],
      ['../assets/bilder/entwurf.svg', s('components', 'Foto.astro')],
      ['../assets/bilder/entwurf.svg', s('lib', 'bilder-test.ts')],
      ['../../assets/bilder/entwurf.svg', s('texte', 'impressum.md')],
      ['../../assets/bilder/entwurf.svg', s('content', 'blog-alt', 'a.md')],
      ['../assets/bilder/entwurf.svg', undefined],
      // the other imports of bilder.ts and of an article
      ['astro:assets', BILDER_TS],
      ['../site', BILDER_TS],
      ['./bildtext', BILDER_TS],
      ['../assets/logo-hell.svg', BILDER_TS],
      ['../../assets/logo-hell.svg', ENTWURF_MD],
      ['../../assets/bilder/unterordner/entwurf.svg', ENTWURF_MD],
    ] as [string, string | undefined][]) {
      expect(bau.aufloesen(quelle, importer), `${quelle} from ${importer}`).toBeNull();
    }
    expect(bau.laden(join(wurzel, 'src', 'assets', 'bilder', 'entwurf.svg'))).toBeNull();
    expect(bau.laden(BILDER_TS)).toBeNull();
  });

  it('astro dev: nothing changes, drafts keep their images for the preview', () => {
    const entwicklung = eingerichtet(wurzel, 'serve');
    for (const [quelle, importer] of [
      ['../assets/bilder/entwurf.svg', BILDER_TS],
      ['../assets/bilder/ungenutzt.jpg', BILDER_TS],
      ['../../assets/bilder/entwurf.svg', ENTWURF_MD],
      ['../../assets/bilder/entwurf.svg?astroContentImageFlag=', ENTWURF_MD],
    ]) {
      expect(entwicklung.aufloesen(quelle, importer), `${quelle} from ${importer}`).toBeNull();
    }
  });

  it('reads the articles of the root Vite names, not of the working directory', () => {
    // the site itself (working directory of the tests) publishes funken-ueber-glut.jpg; the test root does not
    const bau = eingerichtet(projekt({ 'a.md': artikel([], '![A](../../assets/bilder/a.svg)') }), 'build');
    expect(bau.aufloesen('../assets/bilder/funken-ueber-glut.jpg', BILDER_TS)).toEqual(expect.any(String));
    expect(bau.aufloesen('../assets/bilder/a.svg', BILDER_TS)).toBeNull();
  });
});
