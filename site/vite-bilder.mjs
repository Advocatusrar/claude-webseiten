// Vite plugin: images in src/assets/bilder that no published article uses stay out of the build.
//
// Why: src/lib/bilder.ts reads every file in src/assets/bilder with import.meta.glob (eager), so
// Astro emits the source file of each one to dist/_astro. Astro deletes that copy only when it made
// WebP/AVIF variants of it (<Picture>, getImage). A chart (SVG) is never converted, and an image that
// only a draft uses is never processed at all: the original stays in dist/_astro, unlinked but
// reachable, and with it the data of an unpublished draft. scripts/check-site.mjs (i) fails the build
// if such a file is left.
//
// What: in the build, an image that the glob in bilder.ts imports, or that an article text imports,
// and that no published article (src/content/blog/*.md and src/content/blog-en/*.md without draft: true) names under
// assets/bilder/ resolves to an empty module, so it is never emitted. Astro imports the images in
// an article text for every article, drafts included, hence the second importer. Articles are those
// of both collections: src/content/blog (German) and src/content/blog-en (English translations). Images that pages
// import themselves (import x from '../assets/bilder/x.jpg') are not affected, and neither is
// `astro dev` (drafts keep their images for the preview). A published article never loses an image:
// the file names come from its own text, and fotoAusArtikel fails the build for a missing one.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { frontmatterVon, istEntwurf } from './entwurf.mjs';

const LEER = '\0kein-entwurfsbild';
/**
 * Who imports the images: the glob in src/lib/bilder.ts, and the articles themselves (Astro imports
 * the images in an article text for every article, drafts included). Pages that import an image
 * themselves are not listed.
 */
const IMPORTEUR = /[\\/](?:src[\\/]lib[\\/]bilder\.ts|src[\\/]content[\\/]blog(?:-en)?[\\/][^?]*\.md)$/;

/**
 * File names (x.svg) of all images in src/assets/bilder that a published article, German or
 * English, names, in the frontmatter (titelbild.bild) or in the text. Same rules as the blog
 * collections in src/content.config.ts: files starting with _ are templates, a draft is what
 * entwurf.mjs says.
 * @param {string} wurzel project root
 * @returns {Set<string>}
 */
export function bilderVeroeffentlichterArtikel(wurzel) {
  /** @type {Set<string>} */
  const namen = new Set();
  for (const ordnername of ['blog', 'blog-en']) {
    const ordner = join(wurzel, 'src', 'content', ordnername);
    if (!existsSync(ordner)) continue;
    for (const datei of readdirSync(ordner, { recursive: true, encoding: 'utf8' })) {
      if (!datei.endsWith('.md') || /(^|[\\/])_[^\\/]*$/.test(datei)) continue;
      const text = readFileSync(join(ordner, datei), 'utf8');
      // a draft exactly as the collection decides it (entwurf.mjs), not by a pattern of our own
      if (istEntwurf(frontmatterVon(text))) continue;
      // the file name only: a #anchor or ?query behind it is not part of it
      for (const m of text.matchAll(/assets\/bilder\/([^\s)"'>#?]+)/g)) namen.add(m[1]);
    }
  }
  return namen;
}

/** @returns {import('vite').Plugin} */
export function nurVeroeffentlichteBilder() {
  /** @type {string} */
  let wurzel = process.cwd();
  /** @type {boolean} */
  let bauen = false;
  /** @type {Set<string>} */
  let benutzt = new Set();
  return {
    name: 'nur-veroeffentlichte-bilder',
    enforce: 'pre',
    configResolved(config) {
      wurzel = config.root;
      bauen = config.command === 'build';
    },
    buildStart() {
      if (bauen) benutzt = bilderVeroeffentlichterArtikel(wurzel);
    },
    resolveId(quelle, importer) {
      if (!bauen || !importer || !IMPORTEUR.test(importer)) return null;
      // x.svg from ../assets/bilder/x.svg (glob), ../../assets/bilder/x.svg?astroContentImageFlag=... (articles)
      const name = quelle.match(/(?:^|\/)assets\/bilder\/([^/?]+)(?:\?|$)/)?.[1];
      return name && !benutzt.has(name) ? LEER : null;
    },
    load(id) {
      return id.startsWith(LEER) ? 'export default undefined;' : null;
    },
  };
}
