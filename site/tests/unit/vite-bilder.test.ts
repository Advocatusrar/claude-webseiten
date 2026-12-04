// Images that only drafts use stay out of the build (vite-bilder.mjs, decision of 3 December 2026): otherwise the source
// file of a draft chart or photo would be public under /_astro/ although no page links it.
// - bilderVeroeffentlichterArtikel: the file names of the images in src/assets/bilder that published articles name, in
//   the front matter (titelbild.bild) and in the text, in every form Markdown and HTML write an image, without a #anchor
//   or ?query behind the name. Which article is a draft decides entwurf.mjs exactly as the content collection does
//   (case by case in tests/unit/entwurf.test.ts); here one folder with an article for every spelling of
//   tests/unit/entwurf-schreibweisen.ts checks that the function uses that answer: the images of the published ones are
//   in, those of drafts and of articles the collection refuses are not. Files the collection does not load (name starting
//   with _, not .md) count as nothing; an article in a subfolder counts.
// - nurVeroeffentlichteBilder (the plugin): in `astro build` the glob in src/lib/bilder.ts and the articles (Astro imports
//   the images of every article text, drafts included) get an empty module (a virtual one, no image in it) for an image no
//   published article names; images of published articles, pages and components that import an image themselves, other
//   imports of bilder.ts and paths outside src/assets/bilder stay as they are, and so does `astro dev`, where drafts keep
//   their images for the preview. The import paths are those of a real build (glob: ../assets/bilder/x.svg from
//   src/lib/bilder.ts; article: ../../assets/bilder/x.svg from src/content/blog/x.md, 3 December 2026).
// - English articles (src/content/blog-en, 4 December 2026) count the same way: the images of published English
//   articles stay (also through the glob, when no German article uses them), those of English drafts do not, and an
//   English draft that imports its own image gets the empty module.
// That nothing of a draft reaches dist/_astro in the real build is checked by scripts/check-site.mjs (i) in `npm test`
// (its rules: tests/unit/check-site-bilder.test.ts); that a published article keeps its images, by the build itself
// (fotoAusArtikel stops it for a missing one) and tests/e2e/bilder.spec.ts.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { bilderVeroeffentlichterArtikel, nurVeroeffentlichteBilder } from '../../vite-bilder.mjs';
import { artikel, SCHREIBWEISEN } from './entwurf-schreibweisen';

const ORDNER: string[] = [];
afterAll(() => {
  for (const o of ORDNER) rmSync(o, { recursive: true, force: true });
});

/**
 * A project root with the given files in src/content/blog (path relative to it -> content), and with `englisch` in
 * src/content/blog-en (that folder only if given).
 */
function projekt(artikel: Record<string, string>, englisch?: Record<string, string>): string {
  const wurzel = mkdtempSync(join(tmpdir(), 'vite-bilder-'));
  ORDNER.push(wurzel);
  for (const [ordnername, dateien] of [
    ['blog', artikel],
    ['blog-en', englisch],
  ] as const) {
    if (dateien === undefined) continue;
    const ordner = join(wurzel, 'src', 'content', ordnername);
    mkdirSync(ordner, { recursive: true });
    for (const [name, text] of Object.entries(dateien)) {
      mkdirSync(dirname(join(ordner, name)), { recursive: true });
      writeFileSync(join(ordner, name), text);
    }
  }
  return wurzel;
}

const sortiert = (namen: Set<string>) => [...namen].sort();

describe('bilderVeroeffentlichterArtikel', () => {
  it('names the title image and every image of the text of published articles, in every form, without #anchor or ?query, also in subfolders', () => {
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
          '',
          '![Anker](../../assets/bilder/anker.svg#balken) und ![Frage](../../assets/bilder/frage.svg?v=2)',
        ].join('\n'),
      ),
      'reihe/teil-1.md': artikel([], '![Sechs](../../../assets/bilder/sechs.svg)'),
      // the collection loads every .md whose name does not start with _ (**/[^_]*.md), whatever the folder is called
      '_reihe/teil-2.md': artikel([], '![Sieben](../../../assets/bilder/sieben.svg)'),
    });
    expect(sortiert(bilderVeroeffentlichterArtikel(wurzel))).toEqual(
      [
        'anker.svg',
        'drei.webp',
        'eins.svg',
        'frage.svg',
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

  it('counts English articles (src/content/blog-en) the same way: published ones name their images, drafts and templates do not', () => {
    const wurzel = projekt(
      { 'deutsch.md': artikel([], '![De](../../assets/bilder/deutsch.svg)') },
      {
        'english.md': artikel(
          ['original: deutsch', 'titelbild:', '  bild: ../../assets/bilder/english-titel.jpg', '  alt: A photo.'],
          '![En](../../assets/bilder/english.svg)',
        ),
        'english-draft.md': artikel(['original: deutsch', 'draft: true'], '![Draft](../../assets/bilder/en-draft.svg)'),
        'english-quoted-draft.md': artikel(['"draft": true'], '![Quoted](../../assets/bilder/en-quoted.svg)'),
        '_vorlage.md': artikel([], '![Template](../../assets/bilder/en-template.svg)'),
      },
    );
    expect(sortiert(bilderVeroeffentlichterArtikel(wurzel))).toEqual(
      ['deutsch.svg', 'english-titel.jpg', 'english.svg'].sort(),
    );
    // a project with English articles only, and one without src/content/blog-en
    expect(
      sortiert(bilderVeroeffentlichterArtikel(projekt({}, { 'a.md': artikel([], '![A](../../assets/bilder/a.svg)') }))),
    ).toEqual(['a.svg']);
    expect(
      sortiert(bilderVeroeffentlichterArtikel(projekt({ 'b.md': artikel([], '![B](../../assets/bilder/b.svg)') }))),
    ).toEqual(['b.svg']);
  });

  it('a folder with only drafts and templates names no image', () => {
    const wurzel = projekt({
      'a.md': artikel(['draft: true'], '![A](../../assets/bilder/a.svg)'),
      '_vorlage.md': artikel([], '![B](../../assets/bilder/b.svg)'),
    });
    expect(sortiert(bilderVeroeffentlichterArtikel(wurzel))).toEqual([]);
  });

  it('every spelling of draft as the content collection takes it: the images of the published ones only', () => {
    // one article per spelling of tests/unit/entwurf-schreibweisen.ts, each with an image of its own
    const wurzel = projekt(
      Object.fromEntries(SCHREIBWEISEN.map((s) => [`${s.id}.md`, s.text(`![Bild](../../assets/bilder/${s.id}.svg)`)])),
    );
    expect(sortiert(bilderVeroeffentlichterArtikel(wurzel))).toEqual(
      SCHREIBWEISEN.filter((s) => s.sammlung === 'veroeffentlicht')
        .map((s) => `${s.id}.svg`)
        .sort(),
    );
  });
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

  it('in the build: English articles as German ones, the images of published ones stay, those of drafts get the empty module', async () => {
    const englisch = projekt(
      { 'deutsch.md': artikel([], 'Ein Absatz.') },
      {
        'english.md': artikel(['original: deutsch'], '![En](../../assets/bilder/english.svg)'),
        'english-draft.md': artikel(['original: deutsch', 'draft: true'], '![Draft](../../assets/bilder/en-draft.svg)'),
      },
    );
    const bau = eingerichtet(englisch, 'build');
    const blogEn = (name: string) => join(englisch, 'src', 'content', 'blog-en', name);
    const bilderTs = join(englisch, 'src', 'lib', 'bilder.ts');
    // an image only a published English article uses stays, from the glob and from the article
    for (const [quelle, importer] of [
      ['../assets/bilder/english.svg', bilderTs],
      ['../../assets/bilder/english.svg', blogEn('english.md')],
      ['../../assets/bilder/english.svg?astroContentImageFlag=', blogEn('english.md')],
    ]) {
      expect(bau.aufloesen(quelle, importer), `${quelle} from ${importer}`).toBeNull();
    }
    // the image of an English draft: from the glob and from the draft itself, an empty module
    for (const [quelle, importer] of [
      ['../assets/bilder/en-draft.svg', bilderTs],
      ['../../assets/bilder/en-draft.svg', blogEn('english-draft.md')],
      ['../../../assets/bilder/en-draft.svg', blogEn('reihe/teil.md')],
      ['../../assets/bilder/en-draft.svg', 'C:\\projekt\\site\\src\\content\\blog-en\\english-draft.md'], // Windows
    ]) {
      const id = bau.aufloesen(quelle, importer);
      expect(typeof id === 'string' && id.startsWith('\0'), `${quelle} from ${importer}: ${JSON.stringify(id)}`).toBe(
        true,
      );
      expect(await standardExport(bau.laden(id!)!), `default export for ${quelle}`).toBeFalsy();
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
