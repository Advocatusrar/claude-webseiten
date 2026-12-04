// @ts-check
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { BASE_PATH, SITE_URL } from './adresse.mjs';
import { nurVeroeffentlichteBilder } from './vite-bilder.mjs';

const DIST = fileURLToPath(new URL('./dist/', import.meta.url));

// Address and base path come from the environment (see adresse.mjs).
/** @type {import('astro').AstroUserConfig} */
const config = defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  trailingSlash: 'always',
  // Images (astro:assets, built with sharp). Components pass their own widths and sizes; the
  // defaults below are for images in Markdown, which get a srcset only with a layout. No
  // responsive styles: the sizes of images are set in src/styles/global.css.
  image: {
    // AVIF effort 2 instead of 4: about half the encoding time on a fresh build (CI, Docker), files
    // a few per cent larger.
    service: { entrypoint: 'astro/assets/services/sharp', config: { avif: { effort: 2 } } },
    layout: 'constrained',
    breakpoints: [360, 540, 720, 1080, 1440],
    responsiveStyles: false,
  },
  // Scripts of components are never inlined into the HTML, however small (the menu button, src/lib/menue.ts): the
  // Content-Security-Policy allows scripts from the site itself only (script-src 'self', no inline scripts). Every
  // other asset keeps the default limit (undefined: Vite decides as before).
  vite: {
    // Images that only drafts use stay out of dist (vite-bilder.mjs, checked by scripts/check-site.mjs).
    plugins: [nurVeroeffentlichteBilder()],
    build: {
      assetsInlineLimit: (/** @type {string} */ datei) => (datei.endsWith('.js') ? false : undefined),
    },
  },
  integrations: [
    sitemap({
      // Only indexable HTML pages: no .md/.txt endpoints, no 404 page, no page with
      // <meta name="robots" content="noindex"> (e.g. a target group without articles).
      filter: (page) =>
        !/\.(md|txt)$/.test(page) &&
        !/\/404\/?$/.test(page) &&
        !/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(gebauteSeite(page)),
      // lastmod for articles: the date of the last change (the later of updatedDate ?? stand and pubDate,
      // zuletztGeaendert in src/lib/blog.ts), taken from article:modified_time of the page. Other pages get no lastmod.
      serialize: (eintrag) => {
        /** @type {RegExpMatchArray | null} */
        const m = gebauteSeite(eintrag.url).match(/<meta\s+property="article:modified_time"\s+content="([^"]+)"/i);
        return m ? { ...eintrag, lastmod: m[1] } : eintrag;
      },
    }),
  ],
});

export default config;

/**
 * The built HTML of a page. The sitemap is written after all pages exist, so it can
 * follow what the pages themselves say (noindex, article:modified_time).
 * @param {string} seite absolute URL of the page
 * @returns {string}
 */
function gebauteSeite(seite) {
  /** @type {string} */
  const base = (config.base ?? '/').replace(/\/+$/, '');
  const pfad = decodeURIComponent(new URL(seite).pathname).slice(base.length).replace(/^\/+/, '');
  const datei = `${DIST}${pfad}${pfad === '' || pfad.endsWith('/') ? 'index.html' : ''}`;
  return existsSync(datei) ? readFileSync(datei, 'utf8') : '';
}
