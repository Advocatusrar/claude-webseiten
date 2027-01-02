// Photos and logo as delivered (order of the operator, 3 December 2026: seven photos from Pexels and the operator's
// logo, docs/bildnachweise.md).
// (1) Title images: an article with `titelbild` in its front matter shows it in its header, before the text (one
//     div.prose), as <picture> with an AVIF source and a WebP img in several widths, with width and height in the
//     proportions of the photo, loaded at once (eager, fetchpriority high, decoding sync), alt text as in the front
//     matter. If its text begins with the H2 „Kurz gesagt“ / “In short” and has a second H2 (operator, 18 December
//     2026; the articles in FOTO_NACH_KURZ_GESAGT, since 23 December 2026 also the article on using a rod), the
//     same picture stands instead directly between that section (first div.prose) and the rest of the text from the
//     second H2 (second div.prose), with decoding async. Since then no published article keeps its photo in the header:
//     that case is checked in tests/unit/titelbild-seite.test.ts and here only for an article that has it. Its og:image is a JPEG of
//     exactly 1200 × 630 on the own address (og:image:type image/jpeg), and BlogPosting.image names the same address.
//     A product page of a set (produktquellen.ts) has the photo of the set it shows as og:image, a JPEG of exactly
//     1200 × 630 as well. Each start page has its own preview image (operator, 24 December 2026): og-start.jpg on /,
//     og-start-en.jpg on /en/ (public/, his photo of many ferro rods and strikers on a board with logo, site name and
//     claim below it), on the site address, declared as image/jpeg of 1200 × 630, with an og:image:alt in the language of
//     the page that describes that picture and names no maker. Every other page keeps og-bild.png, all of them in one
//     language with the same alt text, which is not that of the start page; on every page the declared type and size of
//     og:image are those of the file.
//     English articles (src/content/blog-en, /en/blog/<id>/) the same, with the alt text of their own front matter.
//     An article without a title image may name a photo of its text as `vorschaubild` (decision of 31 December 2026,
//     M45; the striker article, German and English, with the same photo; never together with a title image): its
//     og:image is then the 1200 × 630 JPEG of that photo with its alt text, BlogPosting.image the same, and the page
//     shows the photo only once, in the text, with word for word that alt text. Its og:image:alt begins „Vorschaubild
//     bei Funken & Stahl: “ / "Preview image at Sparks & Steel: ", that of a title image „Titelbild bei Funken & Stahl: “
//     / "Title image at Sparks & Steel: " (round 2 of 31 December 2026). Every other article without a title
//     image keeps og-bild.png (the cord article, German and English, among them).
//     The article on using a rod, German and since 28 December 2026 English, shows the operator's labelled set photo
//     (English: feuerstahl-set-en, labelled in English), with its own alt text, in a figure with a caption of two
//     paragraphs (since 29 December 2026: first the names of the rod with a bold lead, then the pointer that links the
//     preparation graphic further down; neither in the Markdown version), nothing else between the two div.prose, and
//     keeps the preview from its front matter (funken-ueber-glut, which no page shows any more). Its troubleshooting and
//     preparation images, German
//     and English, are checked separately from Markdown images.
// (2) Images in the article text (Markdown), photos and charts (SVG in src/assets/bilder): lazy, width and height in the
//     proportions of the source file, alt text as in the Markdown, every file built from that source (a chart stays SVG,
//     a photo becomes WebP); the Markdown version (/blog/<id>.md) links each to a built file under /_astro/ of the same
//     kind (SVG for a chart, WebP for a photo).
// (3) Site header on every page, German and English: logo and site name as one link to the start page of the
//     language, named exactly like the site; the logo a <picture> with an SVG source for prefers-color-scheme: dark
//     before any source without media (if it sets width and height, both; else those of the img apply, the two SVG
//     files have the same viewBox, tests/unit/bilddateien.test.ts), and an img of the light SVG with alt="" and width
//     and height; beside the picture one img.logo-druck of the same light file and size, alt="".
// (4) Favicons: every page links the same icons, each an existing file of the declared type and size, one of them an
//     ICO; apple-touch-icon.png is a square PNG of at least 180 px without transparency; favicon.svg is gone.
// (5) Where the photos are: each photo of the order on its pages (title images of three articles, the fire lay on the
//     comparison pages, German and English, the campfire on the blog overviews, German and English, of the target group
//     pages only Bushcraft, Survival and Selbstversorger, in English too once they have an English page). The operator's
//     own photos (5 December 2026): modelle-uebersicht on both start pages, as the only photo, directly below the safety
//     note and in no section (since the redesign of 11 December 2026, which removed the section "Themen" / "Topics";
//     hero-wortlaut.spec.ts checks that it follows the note directly; the hero stays as it was), and on
//     both comparison pages at the top of "Produkte im Vergleich" / "Products compared"; striker-vier (his photo of four
//     strikers, 2 January 2027, in place of striker-favoriten with three) in the striker article, German and English,
//     as the only photo of the page, in the text before its first H2, with a caption as an em right after the img in
//     the same paragraph, the caption naming the four from left as the photo shows them; his two photos of the angle of the striker (1 January 2027) in both articles on using a rod, after the
//     troubleshooting, the same files in both languages. The thumbnails of the set cards (src/lib/set-fotos.ts, approved
//     18 December 2026; read from its source,
//     so a new photo there needs no change here): only on the two comparison pages, each on the card of its set, as the
//     only photo of that card, and no other card with a photo; the photos of the order on those pages are counted
//     without the cards. On a start page the photo loads lazily when it is below the first screen, eagerly with high fetch
//     priority when it is on it (in the browser, (7) and the logo test, one page load each); the caption
//     is visible on every page (seiten.spec.ts, every .prose img + em). Every photo of
//     src/assets/bilder is shown somewhere, and the alt texts of the seven photos of the order name no ferro rod or
//     striker: none is in them; neither does the og:image:alt of a preview image built from one of them (the photo of a
//     product page shows the set, so its alt texts name rod and striker). The alt texts of the target group photos name neither tarp nor fireplace (Tarp, Kamin):
//     the narrow 4:3 crop does not show them. The operator's drawing (zeichnung-berge, 23 December 2026) is one of the
//     photos at the top of „Über mich“, Kontakt and the target group page Outdoor, German and English (ZEICHNUNG_OBEN);
//     on every other page it is the band above the footer (div.bergband), which these checks leave out like the logo:
//     bergzeichnung.spec.ts checks it on every page.
// (6) Every image of every page comes from /_astro/ of the own address (the favicons, og-bild.png and the preview
//     images of the start pages from public/),
//     every photo has an alt text (only the logo in the header and the band of the drawing above the footer are
//     decorative; bergzeichnung.spec.ts checks the empty alt of the band), every photo outside the article text is
//     a <picture> with AVIF and WebP in several widths; every image file the site delivers (all srcset widths, icons,
//     og:image, JSON-LD, Markdown) is of the format it is sent as and carries no EXIF or XMP (GPS positions); logo and
//     charts are SVG documents (bilddateien.ts), sent as image/svg+xml, without script, references to other servers or
//     files (svgFunde) or a metadata block. og:image and the favicons are never SVG.
// (7) In the browser: header, logo, title image and the photo in the text keep their place and size while the images
//     load (their files are held back until everything is measured once), and so does what follows the title image (the
//     text after the header, or the rest of the text behind „Kurz gesagt“: ARTIKEL_KURZ_GESAGT, in mobil-hell only).
//     The charts (SVG) in the text too: if the article of this check has none, the first article with a title image and
//     a chart (ARTIKEL_MIT_GRAFIK, since 1 January 2027 feuerstahl-worauf-achten), in mobil-hell only; a folded block of
//     the text with an image (its names chart since 2 January 2027) is opened first. The logo is 64 px high with the site name
//     beside it in the same line; from 48rem (768 px) 96 px with the name below it, centred to the logo; its width in
//     the proportions of the width and height of its version.
// (8) Print on a dark device: on screen the picture shows the dark SVG and the print logo is hidden but already loaded;
//     in print (emulated) the picture is hidden and the print logo shows the light SVG at the height of the screen logo.
//     One page load, in desktop-dunkel only (the light device shows the light file in both cases).
// (1) to (6) read the HTML of the crawl (crawl.ts) and fetch the image files; they load no page, and the HTML is the
// same in both projects, so they run in one. (7) runs in both for the article: the colour scheme picks the logo
// version, the viewport the size of the photos; the English start page adds only the English header and runs in one.
// Images in the article text come from Markdown as an img with srcset, WebP for a photo and SVG for a chart, without AVIF
// (no <picture>); (6) asks for AVIF only outside the text. The checks of (2) for each image, and of (6) for the files
// of a chart, run on the published articles with such an image (since 4 December 2026 the two charts of
// striker-worauf-achten); a draft is not built (tests/unit/bilder.test.ts and tests/unit/bilddateien.test.ts check
// every chart in src/assets/bilder, also one not yet in a published article). Nothing depends on what the images
// show, on file sizes in bytes or on the proportions of the logo, so logo and favicons can be exchanged as files. The horizontal scrolling of every page at 360 px (target group
// pages with photos included) is checked by seiten.spec.ts in mobil-hell.
import { readdirSync, readFileSync } from 'node:fs';
import { expect, type APIRequestContext, type Page, type Route } from '@playwright/test';
import { frontmatterVon, istEntwurf } from '../../entwurf.mjs';
import { BLOG_ORDNER, zielgruppenMitEnglischerSeite, zielgruppenPfad } from './artikelquellen';
import { bildformat, bildmasse, metadaten, MIME, pngDeckend, svgFunde, type Bildformat } from './bilddateien';
import { htmlSeiten, pfad, test, type Abruf, type Crawl } from './crawl';
import { produkttexteAusQuellen } from './produktquellen';
import { ohneBasisPfad, SEITENNAMEN, spracheAusPfad, STARTSEITEN, type Sprache } from './hilfen';
import { EIN_PROJEKT, NUR_DESKTOP_DUNKEL } from './projekte';

/** Target group pages that show a photo (order of the operator). */
const ZIELGRUPPEN_MIT_FOTO = ['bushcraft', 'selbstversorger', 'survival'];
/** Their English pages, where they exist (a target group has one once a published English article names it). */
const ZIELGRUPPEN_MIT_FOTO_EN = ZIELGRUPPEN_MIT_FOTO.filter((z) => zielgruppenMitEnglischerSeite().includes(z)).map(
  (z) => zielgruppenPfad(z, 'en'),
);
/** Target group pages of both languages, path without base. */
const ZIELGRUPPENSEITE = /^(?:blog\/zielgruppe|en\/blog\/audience)\/[^/]+\/$/;
/** The operator's drawing (decision of 23 December 2026), by the name of its source file. */
const ZEICHNUNG = 'zeichnung-berge';
/**
 * The pages with the drawing at the top, as one of their photos (path without base; Outdoor in English once it has a
 * page). Every other page has it as the band above the footer, left out here (ohneBand; bergzeichnung.spec.ts).
 */
const ZEICHNUNG_OBEN = [
  'ueber-mich/',
  'en/about/',
  'kontakt/',
  'en/contact/',
  zielgruppenPfad('outdoor', 'de'),
  ...(zielgruppenMitEnglischerSeite().includes('outdoor') ? [zielgruppenPfad('outdoor', 'en')] : []),
];
const FERRO_ROD_GUIDE = 'blog/feuerstahl-benutzen/';
const FERRO_ROD_GUIDE_EN = 'en/blog/how-to-use-a-ferro-rod/';
/**
 * The article on using a rod in both languages (since 28 December 2026 the English one too): the photo the page shows
 * instead of the title image of the front matter, its caption, and the files of the preparation graphic and of the
 * photo. The caption has two paragraphs since 29 December 2026 (operator): first the names of the rod, beginning with a
 * bold lead (`fett`; since 1 January 2027 the other names of the modern ferro rod, the text itself says „Feuerstahl“ or
 * „Stab“), then the pointer to the tinder with the link to the preparation graphic.
 */
const FERRO_ROD_GUIDES: Record<
  string,
  {
    sprache: Sprache;
    bild: string;
    alt: string;
    /** The paragraphs of the caption, in order. */
    unterschrift: [string, string];
    /** The bold start of the first paragraph. */
    fett: string;
    /** The one link of the caption, in its second paragraph. */
    link: { text: string; ziel: string };
    vorbereitung: { hell: string; dunkel: string };
    vorschauAlt: string;
  }
> = {
  [FERRO_ROD_GUIDE]: {
    sprache: 'de',
    bild: '../../assets/bilder/feuerstahl-set.webp',
    alt: 'Beschriftetes Feuerstahl-Set auf einer Baumscheibe: oben der flache Striker, darunter der Stab mit hellem Holzgriff, beide mit einer Schnur verbunden.',
    unterschrift: [
      'Ein Teil, viele Namen: Der moderne Feuerstahl heißt auch Feuerstab, Mischmetallstab oder Ferroceriumstab.',
      'Zum Feuermachen fehlt hier noch der Zunder. Ihn zeigt die Grafik zur Vorbereitung.',
    ],
    fett: 'Ein Teil, viele Namen:',
    link: { text: 'Grafik zur Vorbereitung', ziel: 'vorbereitung' },
    vorbereitung: { hell: 'vorbereitung-hell.svg', dunkel: 'vorbereitung-dunkel.svg' },
    vorschauAlt: 'Titelbild bei Funken & Stahl: ',
  },
  [FERRO_ROD_GUIDE_EN]: {
    sprache: 'en',
    bild: '../../assets/bilder/feuerstahl-set-en.webp',
    alt: 'Labelled ferro rod set on a log slice: the flat striker at the top, below it the rod with a light-coloured wooden handle, both joined by a cord.',
    unterschrift: [
      'One part, many names: the modern ferro rod is also called a spark rod, mischmetal rod or ferrocerium rod.',
      'The tinder you need to make a fire is still missing here. The preparation graphic shows it.',
    ],
    fett: 'One part, many names:',
    link: { text: 'preparation graphic', ziel: 'preparation' },
    vorbereitung: { hell: 'vorbereitung-hell-en.svg', dunkel: 'vorbereitung-dunkel-en.svg' },
    vorschauAlt: 'Title image at Sparks & Steel: ',
  },
};
/** The photo that is only the preview image (og:image) of both articles on using a rod, shown on no page. */
const NUR_VORSCHAU = 'funken-ueber-glut';
/**
 * The start of og:image:alt of an article before the alt text of its photo, per language: a title image, or a photo of
 * the text named as preview image only (`vorschaubild`, since round 2 of 31 December 2026). Written out.
 */
const VORSCHAU_ALT: Record<Sprache, { titelbild: string; vorschaubild: string }> = {
  de: { titelbild: 'Titelbild bei Funken & Stahl: ', vorschaubild: 'Vorschaubild bei Funken & Stahl: ' },
  en: { titelbild: 'Title image at Sparks & Steel: ', vorschaubild: 'Preview image at Sparks & Steel: ' },
};
const TROUBLESHOOTING_CLASS = /(?:^|\s)fs-hilfe-praxis(?:\s|$)/;
const PREPARATION_CLASS = /(?:^|\s)fs-vorbereitung(?:\s|$)/;
const TROUBLESHOOTING_IMAGES = ['blanke-spur.webp', 'treffpunkt.svg', 'watte.svg', 'anzuendholz.svg'];
/**
 * The operator's photos of the angle of the striker (1 January 2027) in the text of both articles on using a rod, under
 * the H3 „Welcher Winkel passt zu deinem Striker?“ / "Which angle suits your striker?", in this order: the flat striker,
 * the striker with a 90° edge. As Markdown images they get the checks of (2); their place on a phone:
 * winkel-striker.spec.ts.
 */
const WINKEL_FOTOS = ['winkel-flacher-striker', 'winkel-90-grad-kante'];
/**
 * Where the order puts each photo: page (path without base) -> the photos outside the site header, in the order of the
 * page, by the name of their source file in src/assets/bilder. Pages not named here may have photos of their own later
 * (a new article with a title image); the start pages are checked to have none.
 */
const VERTEILUNG: Record<string, string[]> = {
  [STARTSEITEN.de]: ['modelle-uebersicht'],
  [STARTSEITEN.en]: ['modelle-uebersicht'],
  'blog/': ['lagerfeuer-nacht'],
  'en/blog/': ['lagerfeuer-nacht'],
  // since 1 January 2027 with the operator's two photos of the angle of the striker, in both languages the same files
  [FERRO_ROD_GUIDE]: ['feuerstahl-set', 'blanke-spur', ...WINKEL_FOTOS],
  [FERRO_ROD_GUIDE_EN]: ['feuerstahl-set-en', 'blanke-spur', ...WINKEL_FOTOS],
  'blog/feuerstahl-mit-kindern/': ['feuerschale'],
  'blog/feuerstahl-worauf-achten/': ['funkenstreifen'],
  'blog/striker-worauf-achten/': ['striker-vier'],
  'en/blog/buying-a-striker/': ['striker-vier'],
  'blog/zielgruppe/bushcraft/': ['feuer-vor-tarp'],
  'blog/zielgruppe/selbstversorger/': ['kaminfeuer'],
  'blog/zielgruppe/survival/': ['feuer-vor-tarp'],
  'vergleichstest/': ['holz-tipi-rauch', 'modelle-uebersicht'],
  'en/comparison/': ['holz-tipi-rauch', 'modelle-uebersicht'],
  ...Object.fromEntries(ZEICHNUNG_OBEN.map((p) => [p, [ZEICHNUNG]])),
};
/**
 * The thumbnails of the set cards on the comparison pages (src/lib/set-fotos.ts; approved by the operator on
 * 18 December 2026): set id -> name of the source file of its photo. Read from the source, as the module imports image
 * files, which the tests cannot load: each entry `'<set id>': { bild: <name>,` and the import of that name. A new photo
 * there needs no change here.
 */
const SET_FOTOS: Record<string, string> = (() => {
  const quelle = readFileSync(new URL('../../src/lib/set-fotos.ts', import.meta.url), 'utf8');
  const importe = new Map(
    [...quelle.matchAll(/^import (\w+) from '\.\.\/assets\/bilder\/([^'/]+)\.(?:jpe?g|png|webp|avif)';$/gm)].map(
      (m) => [m[1], m[2]],
    ),
  );
  const eintraege = [...quelle.matchAll(/^\s*'(set-[a-z0-9-]+)':\s*\{\s*bild:\s*(\w+),/gm)].map((m) => {
    const datei = importe.get(m[2]);
    if (!datei)
      throw new Error(`src/lib/set-fotos.ts: no import of an image of src/assets/bilder for ${m[2]} (${m[1]})`);
    return [m[1], datei] as const;
  });
  if (eintraege.length === 0) throw new Error('src/lib/set-fotos.ts: no photo of a set read (pattern out of date?)');
  return Object.fromEntries(eintraege);
})();
/** The pages with the set cards, which carry those thumbnails. */
const SET_KARTEN_SEITEN = ['vergleichstest/', 'en/comparison/'];
/** The HTML of a page without the list of set cards (ul.set-karten), and the photos of each card (li.set-karte, by its id). */
function setKarten(html: string): { ohne: string; karten: Record<string, string[]> } {
  let ohne = html;
  const karten: Record<string, string[]> = {};
  for (const liste of elemente(html, 'ul', /(?:^|\s)set-karten(?:\s|$)/)) {
    ohne = ohne.replace(liste.inhalt, '');
    for (const karte of elemente(liste.inhalt, 'li', /^set-karte$/))
      karten[karte.attr.id] = tags(karte.inhalt, ['img'])
        .filter((t) => !SVG.test(t.attr.src ?? ''))
        .map((t) => quellname(t.attr.src ?? ''));
  }
  return { ohne, karten };
}
/** The section of a page that holds the photo (aria-labelledby of the section; its h2 text). */
const ABSCHNITT_DES_FOTOS: { seite: string; foto: string; abschnitt: string; ueberschrift: string }[] = [
  // Start pages: the photo stands on its own below the safety note, in no section (abschnitt ''; hero-wortlaut.spec.ts
  // checks that it follows the note directly).
  { seite: STARTSEITEN.de, foto: 'modelle-uebersicht', abschnitt: '', ueberschrift: '' },
  { seite: STARTSEITEN.en, foto: 'modelle-uebersicht', abschnitt: '', ueberschrift: '' },
  {
    seite: 'vergleichstest/',
    foto: 'modelle-uebersicht',
    abschnitt: 'produkte',
    ueberschrift: 'Produkte im Vergleich',
  },
  { seite: 'en/comparison/', foto: 'modelle-uebersicht', abschnitt: 'products', ueberschrift: 'Products compared' },
];
/** The photos with a caption in an article (page, photo, caption text; operator, 2 January 2027). */
const FOTO_MIT_UNTERSCHRIFT = [
  {
    seite: 'blog/striker-worauf-achten/',
    foto: 'striker-vier',
    unterschrift:
      'Vier meiner Striker, von links: Wildo, Tungsten Striker von The Bear Essentials, Sharpal 129N und Forest Fundamentals',
  },
  {
    seite: 'en/blog/buying-a-striker/',
    foto: 'striker-vier',
    unterschrift:
      'Four of my strikers, from left: Wildo, the Tungsten Striker from The Bear Essentials, Sharpal 129N and Forest Fundamentals',
  },
];
/** Name of the source file of a built image: /_astro/funken-ueber-glut.CD8gJDV2_Zht68r.webp -> funken-ueber-glut. */
const quellname = (adresse: string) => new URL(adresse, 'http://x/').pathname.split('/').at(-1)!.split('.')[0];
/**
 * The seven photos of the order (Pexels, docs/bildnachweise.md). None shows a ferro rod or a striker, so their alt
 * texts must not name one (they describe only what is in the picture).
 */
const FOTOS_OHNE_FEUERSTAHL = [
  'feuer-vor-tarp',
  'feuerschale',
  'funken-ueber-glut',
  'funkenstreifen',
  'holz-tipi-rauch',
  'kaminfeuer',
  'lagerfeuer-nacht',
];
/** Words for the tools themselves, in an alt text of a photo that shows none of them. */
const WERKZEUG = /feuerst(?:ahl|ab|arter)|ferro|zündstab|magnesium|striker|schaber|messerrücken/i;
const FOTO_ORDNER = new URL('../../src/assets/bilder/', import.meta.url);
/** Size of the preview image of an article. */
const OG = { breite: 1200, hoehe: 630 };
/**
 * The preview image of each start page (operator, 24 December 2026), path without base: a JPEG in public/ with his
 * photo of many ferro rods and strikers on a board and, below it, logo, site name and claim of the language.
 */
const START_VORSCHAU: Record<Sprache, string> = { de: 'og-start.jpg', en: 'og-start-en.jpg' };
/**
 * What the og:image:alt of a start page says, in its language: logo, many ferro rods and strikers side by side on a
 * weathered wooden board (the site name: seitenname.spec.ts). The other language's words must not be in it.
 */
const START_ALT: Record<Sprache, RegExp[]> = {
  de: [/\bLogo\b/, /\bFeuerstähle\b/, /\bStriker\b/, /\bnebeneinander\b/, /\bverwittert/, /\bHolzbrett\b/],
  en: [/\blogo\b/, /\bferro rods\b/, /\bstrikers\b/, /\bside by side\b/, /\bweathered\b/, /\bwooden board\b/],
};
/**
 * Makers of the rods and strikers on the photo of the start pages (the names the product data begin with, and The Bear
 * Essentials and Morakniv from the articles): the alt text of their preview image names none of them.
 */
const HERSTELLER = [
  'Bushmen',
  'Ember Rock',
  'Exotac',
  'Forest Fundamentals',
  'Lebe die Wildnis',
  'Light My Fire',
  'Newaner',
  'Ödland',
  'Oedland',
  'Ours',
  'Outdoor Ninja',
  'Sharpal',
  'Silent Bushcraft',
  'Wildo',
  'The Bear Essentials',
  'Morakniv',
  'Mora',
];
const HERSTELLER_RE = new RegExp(`(?<![\\p{L}\\p{N}])(?:${HERSTELLER.join('|')})(?![\\p{L}\\p{N}])`, 'iu');
/** Names of the products in src/content/produkte (German and English): each begins with a maker of HERSTELLER. */
const PRODUKTNAMEN = (() => {
  const ordner = new URL('../../src/content/produkte/', import.meta.url);
  return readdirSync(ordner)
    .filter((n) => n.endsWith('.json') && !n.startsWith('_'))
    .flatMap((n) => {
      const { name, name_en } = JSON.parse(readFileSync(new URL(n, ordner), 'utf8')) as {
        name: string;
        name_en?: string;
      };
      return name_en ? [name, name_en] : [name];
    });
})();
const DUNKEL = /\(\s*prefers-color-scheme\s*:\s*dark\s*\)/;
/** Address of an SVG file. */
const SVG = /\.svg(?:[?#]|$)/i;
const GANZZAHL = /^[1-9]\d*$/;

// --- article sources ---------------------------------------------------------------------------------------------------

interface Artikelquelle {
  id: string;
  /** Path without base of its page and of its Markdown version (/blog/<id>/, /en/blog/<id>/). */
  pfad: string;
  md: string;
  datei: URL;
  titelbild?: { bild: string; alt: string };
  /** A photo of the text named for the preview only (`vorschaubild`, M45). */
  vorschaubild?: { bild: string; alt: string };
  /** Local images in the text: alt text and path as written. */
  bilder: { alt: string; pfad: string }[];
  /**
   * Whether the title photo stands behind the first section instead of in the header: the article has one, its text
   * begins with the H2 „Kurz gesagt“ / “In short” (KURZ_GESAGT) and has a second H2 (operator, 18 December 2026).
   */
  fotoNachKurzGesagt: boolean;
  /**
   * Whether the text has the mark of the cord calculator, <!-- rechner-schnur --> as a paragraph of its own (outside
   * code): the page splits the text there into two div.prose with the calculator between them (rechner-marke.ts,
   * 27 December 2026). Written out here, not taken from src/lib.
   */
  rechnerMarke: boolean;
}

/**
 * The first line of an article text that puts the title photo behind this section, per language: an H2 whose text
 * begins with „Kurz gesagt“ / “In short” as whole words. Written out here, not taken from src/lib/kurz-gesagt.ts, which
 * is under test (tests/unit/kurz-gesagt.test.ts).
 */
const KURZ_GESAGT: Record<Sprache, RegExp> = {
  de: /^##[ \t]+Kurz gesagt(?![\p{L}\p{N}])/u,
  en: /^##[ \t]+In short(?![\p{L}\p{N}])/u,
};
/**
 * Articles named in the outline of the change whose title photo stands behind „Kurz gesagt“ (control for the rule
 * above): the four of 18 December 2026 and the article on using a rod, which begins with „Kurz gesagt“ since
 * 23 December 2026 (operator's approval, package 10 no. 14).
 */
const FOTO_NACH_KURZ_GESAGT = [
  FERRO_ROD_GUIDE,
  'blog/feuerstahl-mit-kindern/',
  'blog/feuerstahl-worauf-achten/',
  'en/blog/ferro-rods-with-children/',
  'en/blog/buying-a-ferro-rod/',
  'en/blog/how-to-use-a-ferro-rod/',
];

/** A scalar of YAML as the front matter writes it: "double", 'single' or plain (comment removed). */
function yamlWert(roh: string): string {
  const w = roh.trim();
  if (w.startsWith('"')) return JSON.parse(w.slice(0, w.lastIndexOf('"') + 1)) as string;
  if (w.startsWith("'")) return w.slice(1, w.lastIndexOf("'")).replace(/''/g, "'");
  return w.replace(/\s+#.*$/, '');
}

/**
 * The published articles of a language (no file starting with "_", no draft as entwurf.mjs decides it, the one
 * definition the collections, vite-bilder.mjs and check-site follow), with title image and images in the text.
 */
function artikelquellen(sprache: Sprache): Artikelquelle[] {
  const BLOG = BLOG_ORDNER[sprache];
  const vor = sprache === 'en' ? 'en/blog/' : 'blog/';
  return readdirSync(BLOG)
    .filter((n) => n.endsWith('.md') && !n.startsWith('_'))
    .sort()
    .flatMap((name) => {
      const datei = new URL(name, BLOG);
      const text = readFileSync(datei, 'utf8');
      if (istEntwurf(frontmatterVon(text))) return [];
      const m = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
      if (!m) throw new Error(`${name}: kein Frontmatter`);
      const zeilen = m[1].split(/\r?\n/);
      /** A block of the front matter with `bild` and `alt` (titelbild, vorschaubild), undefined without it. */
      const bildBlock = (name: string): { bild: string; alt: string } | undefined => {
        const start = zeilen.findIndex((z) => new RegExp(`^${name}:\\s*(?:#.*)?$`).test(z));
        if (start < 0) return undefined;
        const werte: Record<string, string> = {};
        for (const z of zeilen.slice(start + 1)) {
          const feld = /^\s+([a-z_]+):\s*(.*)$/.exec(z);
          if (feld) werte[feld[1]] = yamlWert(feld[2]);
          else if (!/^\s*(?:#.*)?$/.test(z)) break;
        }
        return { bild: werte.bild, alt: werte.alt };
      };
      const titelbild = bildBlock('titelbild');
      const vorschaubild = bildBlock('vorschaubild');
      const rumpf = text.slice(m[0].length);
      const bilder = [...rumpf.matchAll(/!\[([^\]]*)\]\(\s*<?(\.\.?\/[^)\s>]+)/g)].map((b) => ({
        alt: b[1],
        pfad: b[2],
      }));
      const textzeilen = rumpf.split(/\r?\n/);
      const erste = textzeilen.findIndex((z) => z.trim() !== '');
      const fotoNachKurzGesagt =
        titelbild !== undefined &&
        erste >= 0 &&
        KURZ_GESAGT[sprache].test(textzeilen[erste]) &&
        textzeilen.slice(erste + 1).some((z) => /^##[ \t]/.test(z));
      const id = name.replace(/\.md$/, '');
      // a line of its own with the mark, not inside a fenced code block
      let imCode = false;
      const rechnerMarke = textzeilen.some((z) => {
        if (/^\s*(```|~~~)/.test(z)) imCode = !imCode;
        return !imCode && /^<!--[ \t]*rechner-schnur[ \t]*-->\s*$/.test(z);
      });
      return [
        {
          id,
          pfad: `${vor}${id}/`,
          md: `${vor}${id}.md`,
          datei,
          titelbild,
          vorschaubild,
          bilder,
          fotoNachKurzGesagt,
          rechnerMarke,
        },
      ];
    });
}

/** The published articles, German and English. */
const ARTIKEL = [...artikelquellen('de'), ...artikelquellen('en')];
/** The div.prose of the text of an article: one, one more for the title photo after „Kurz gesagt“ and for the mark. */
const prosaAnzahl = (a: Artikelquelle) => 1 + (a.fotoNachKurzGesagt ? 1 : 0) + (a.rechnerMarke ? 1 : 0);
/** The product pages of sets, both languages (path without base): their preview image is the photo of the set. */
const PRODUKTSEITEN = [...produkttexteAusQuellen('de'), ...produkttexteAusQuellen('en')].map((t) => t.pfad);

/**
 * Address of a file built from an image of the article text: a chart (SVG) stays SVG (as WebP it would lose its colours
 * for the dark scheme and its fonts), a photo becomes WebP.
 */
const gebautWie = (quelle: string) => (SVG.test(quelle) ? /\.svg(?:[?#]|$)/i : /\.webp(?:[?#]|$)/i);

/** Proportions (width / height) of a photo or chart (SVG) of the repository, by its path relative to the article. */
function seitenverhaeltnis(a: Artikelquelle, bild: string): number {
  const [{ breite, hoehe }] = bildmasse(readFileSync(new URL(bild, a.datei)));
  return breite / hoehe;
}

// --- HTML ---------------------------------------------------------------------------------------------------------------

const ENTITAETEN: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const dekodiert = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) =>
    e[0] === '#'
      ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1)))
      : (ENTITAETEN[e.toLowerCase()] ?? m),
  );
/** Visible text of an HTML fragment: tags removed, entities decoded, white space collapsed. */
const text = (html: string) =>
  dekodiert(html.replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();

type Attribute = Record<string, string>;

function attribute(roh: string): Attribute {
  const a: Attribute = {};
  for (const m of roh.matchAll(/([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
    a[m[1].toLowerCase()] = dekodiert(m[2] ?? m[3] ?? m[4] ?? '');
  }
  return a;
}

/** Opening tags of the given element names, with their attributes and position. */
function tags(html: string, namen: string[]): { name: string; attr: Attribute; index: number }[] {
  const re = new RegExp(`<(${namen.join('|')})\\b((?:"[^"]*"|'[^']*'|[^'">])*)>`, 'gi');
  return [...html.matchAll(re)].map((m) => ({ name: m[1].toLowerCase(), attr: attribute(m[2]), index: m.index }));
}

/**
 * Elements of one name whose class attribute matches, with nested elements of the same name; their attributes, content,
 * start (of the opening tag) and end (after the closing tag).
 */
function elemente(
  html: string,
  name: string,
  klasse?: RegExp,
): { attr: Attribute; inhalt: string; start: number; ende: number }[] {
  const funde: { attr: Attribute; inhalt: string; start: number; ende: number }[] = [];
  const re = new RegExp(`<(/?)${name}\\b((?:"[^"]*"|'[^']*'|[^'">])*)>`, 'gi');
  const offen: { attr: Attribute; ende: number; start: number }[] = [];
  for (const m of html.matchAll(re)) {
    if (!m[1]) offen.push({ attr: attribute(m[2]), ende: m.index + m[0].length, start: m.index });
    else {
      const o = offen.pop();
      if (o && (!klasse || klasse.test(o.attr.class ?? ''))) {
        funde.push({ attr: o.attr, inhalt: html.slice(o.ende, m.index), start: o.start, ende: m.index + m[0].length });
      }
    }
  }
  return funde.sort((a, b) => a.start - b.start);
}

/** The URLs of a srcset with their descriptors. */
const kandidaten = (srcset = '') =>
  srcset
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean)
    .map((k) => {
      const [url, beschreibung = ''] = k.split(/\s+/);
      return { url, beschreibung };
    });

/** Every image address of an img or source tag: src and the srcset candidates. */
const adressen = (attr: Attribute) => [...(attr.src ? [attr.src] : []), ...kandidaten(attr.srcset).map((k) => k.url)];

/** The HTML without the logo in the site header (the colour-scheme picture and the print logo). */
const ohneLogo = (html: string) =>
  html
    .replace(/<picture\b[^>]*class="[^"]*\bsite-logo\b[^"]*"[\s\S]*?<\/picture>/, '')
    .replace(/<img\b[^>]*class="[^"]*\blogo-druck\b[^"]*"[^>]*>/, '');
/** The HTML without the text blocks (every div whose classes include prose, with what is nested in it). */
function ohneProsa(html: string): string {
  let rest = '';
  let bis = 0;
  for (const block of elemente(html, 'div', /(?:^|\s)prose(?:\s|$)/)) {
    if (block.start < bis) continue;
    rest += html.slice(bis, block.start);
    bis = block.ende;
  }
  return rest + html.slice(bis);
}
/** The HTML without the site header. */
const ohneKopf = (html: string) =>
  html.replace(/<header\b[^>]*class="[^"]*\bsite-header\b[^"]*"[\s\S]*?<\/header>/, '');
/** The HTML without the band of the drawing above the footer (div.bergband, with what is in it). */
function ohneBand(html: string): string {
  let rest = '';
  let bis = 0;
  for (const band of elemente(html, 'div', /(?:^|\s)bergband(?:\s|$)/)) {
    rest += html.slice(bis, band.start);
    bis = band.ende;
  }
  return rest + html.slice(bis);
}

const metaWert = (html: string, eigenschaft: string) =>
  tags(html, ['meta'])
    .filter((t) => t.attr.property === eigenschaft)
    .map((t) => t.attr.content);

const LD = /<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi;
type Knoten = Record<string, unknown>;
function knoten(wert: unknown): Knoten[] {
  if (Array.isArray(wert)) return wert.flatMap(knoten);
  if (wert === null || typeof wert !== 'object') return [];
  return [wert as Knoten, ...Object.values(wert).flatMap(knoten)];
}
const jsonLd = (html: string) => [...html.matchAll(LD)].flatMap((m) => knoten(JSON.parse(m[1])));
/** URL of an image in JSON-LD: a string or an ImageObject. */
const ldBild = (wert: unknown) =>
  typeof wert === 'string' ? wert : ((wert as Knoten | undefined)?.url as string | undefined);

// --- addresses and files ---------------------------------------------------------------------------------------------------

/**
 * The configured site address (origin), as the sitemap index names it; absolute links to it count as own like those
 * of the test server (crawl.ts does the same).
 */
function siteAdresse(crawl: Crawl): string {
  const index = crawl.abrufe.find((a) => pfad(a.url).endsWith('/sitemap-index.xml'));
  const loc = index?.text?.match(/<loc>([^<]+)<\/loc>/)?.[1];
  if (!loc) throw new Error('sitemap-index.xml ohne <loc>');
  return new URL(loc).origin;
}

/** An address found in a file of the site, on the test server; undefined for a foreign address. */
function eigeneAdresse(adresse: string, von: Abruf, site: string): URL | undefined {
  const u = new URL(adresse, von.url);
  if (u.origin === site) return new URL(u.pathname + u.search, von.url);
  return u.origin === new URL(von.url).origin ? u : undefined;
}

interface Datei {
  status: number;
  typ: string;
  bytes: Buffer;
}
const dateien = new Map<string, Promise<Datei>>();
/** A file of the test server, fetched once per worker. */
function holen(request: APIRequestContext, url: string): Promise<Datei> {
  if (!dateien.has(url)) {
    dateien.set(
      url,
      request
        .get(url)
        .then(async (r) => ({ status: r.status(), typ: r.headers()['content-type'] ?? '', bytes: await r.body() })),
    );
  }
  return dateien.get(url)!;
}

test.describe('Photos and logo', { tag: NUR_DESKTOP_DUNKEL }, () => {
  test('title images: picture at the top of the article (behind „Kurz gesagt“ if the text begins with it), og:image a 1200 × 630 JPEG, the same in BlogPosting.image', async ({
    crawl,
    request,
    baseURL,
  }) => {
    const site = siteAdresse(crawl);
    const mitBild = ARTIKEL.filter((a) => a.titelbild);
    expect(mitBild.length, 'Artikel mit Titelbild').toBeGreaterThan(0);
    expect(
      ARTIKEL.filter((a) => a.fotoNachKurzGesagt).map((a) => a.pfad),
      'Artikel mit dem Foto hinter „Kurz gesagt“',
    ).toEqual(expect.arrayContaining(FOTO_NACH_KURZ_GESAGT));
    // the preview image without a title image: today the striker article in both languages, with the same photo; never
    // beside a title image; the cord article keeps the logo
    const mitVorschau = ARTIKEL.filter((a) => a.vorschaubild);
    expect(
      mitVorschau.map((a) => a.pfad),
      'Artikel mit Vorschaubild',
    ).toEqual(['blog/striker-worauf-achten/', 'en/blog/buying-a-striker/']);
    expect(new Set(mitVorschau.map((a) => a.vorschaubild!.bild)).size, 'dasselbe Foto in beiden Sprachen').toBe(1);
    expect(
      ARTIKEL.filter((a) => a.vorschaubild && a.titelbild).map((a) => a.pfad),
      'Vorschaubild neben einem Titelbild',
    ).toEqual([]);
    expect(
      ARTIKEL.filter((a) => !a.titelbild && !a.vorschaubild).map((a) => a.pfad),
      'Artikel mit dem Logo als Vorschau',
    ).toEqual(expect.arrayContaining(['blog/verbindung-shockcord-worauf-achten/', 'en/blog/paracord-or-shock-cord/']));
    const seiten = htmlSeiten(crawl);
    for (const a of ARTIKEL) {
      await test.step(a.pfad, async () => {
        const seite = seiten.find((s) => ohneBasisPfad(s.url, baseURL!) === a.pfad);
        expect(seite?.status, a.pfad).toBe(200);
        const html = seite!.text ?? '';
        const kopf = elemente(html, 'header', /(?:^|\s)artikel-kopf(?:\s|$)/);
        expect(kopf, 'header.artikel-kopf').toHaveLength(1);
        const imKopf = elemente(kopf[0].inhalt, 'picture');
        const prosa = elemente(html, 'div', /^prose$/);
        const [ogBild] = metaWert(html, 'og:image');
        const posting = jsonLd(html).filter((k) => k['@type'] === 'BlogPosting');
        expect(posting, 'BlogPosting').toHaveLength(1);
        expect(ldBild(posting[0].image), 'BlogPosting.image ist die Adresse von og:image').toBe(ogBild);

        if (!a.titelbild) {
          expect(imKopf, 'kein Foto im Artikelkopf').toHaveLength(0);
          expect(prosa, 'ein div.prose (zwei mit dem Schnur-Rechner)').toHaveLength(prosaAnzahl(a));
          if (!a.vorschaubild) {
            expect(ohneBasisPfad(ogBild, baseURL!), 'og:image').toBe('og-bild.png');
            expect(metaWert(html, 'og:image:type')).toEqual(['image/png']);
            return;
          }
          // a preview image only: a photo of the text, word for word with its alt text there, shown once on the page
          // (in the text, not a second time as a title image), and its 1200 × 630 JPEG in og:image and BlogPosting
          const vorschau = a.vorschaubild;
          const name = quellname(vorschau.bild);
          expect(
            a.bilder.filter((b) => quellname(b.pfad) === name).map((b) => b.alt),
            'das Foto im Text der Quelle, mit diesem Alt-Text',
          ).toEqual([vorschau.alt]);
          const aufDerSeite = tags(ohneLogo(ohneKopf(html)), ['img']).filter(
            (t) => quellname(t.attr.src ?? '') === name,
          );
          expect(
            aufDerSeite.map((t) => t.attr.alt),
            'das Foto einmal auf der Seite, im Text',
          ).toEqual([vorschau.alt]);
          expect(
            prosa.some((p) => tags(p.inhalt, ['img']).some((t) => quellname(t.attr.src ?? '') === name)),
            'das Foto im Text',
          ).toBe(true);
          expect(metaWert(html, 'og:image'), 'ein og:image').toHaveLength(1);
          expect(quellname(ogBild), 'og:image aus dem Foto').toBe(name);
          expect(metaWert(html, 'og:image:type')).toEqual(['image/jpeg']);
          expect(metaWert(html, 'og:image:width')).toEqual([String(OG.breite)]);
          expect(metaWert(html, 'og:image:height')).toEqual([String(OG.hoehe)]);
          expect(metaWert(html, 'og:image:alt'), 'og:image:alt: „Vorschaubild …“ und der Alt-Text des Fotos').toEqual([
            `${VORSCHAU_ALT[spracheAusPfad(a.pfad)].vorschaubild}${vorschau.alt}`,
          ]);
          expect(new URL(ogBild).origin, 'og:image auf der Adresse der Website').toBe(site);
          const ziel = eigeneAdresse(ogBild, seite!, site)!;
          expect(ohneBasisPfad(ziel.href, baseURL!)).toMatch(/^_astro\/[^/]+\.jpe?g$/);
          const datei = await holen(request, ziel.href);
          expect(datei.status, ogBild).toBe(200);
          expect(datei.typ, 'Content-Type').toMatch(/^image\/jpeg\b/);
          expect(bildformat(datei.bytes), 'Format').toBe('jpeg');
          expect(bildmasse(datei.bytes), 'Größe').toEqual([OG]);
          expect(posting[0].image, 'BlogPosting.image').toMatchObject({ width: OG.breite, height: OG.hoehe });
          return;
        }

        // the picture: in the article header, before the text (one div.prose); or, if the text begins with „Kurz
        // gesagt“, directly between that section (first div.prose, its only H2 the summary, with its points) and the
        // rest of the text from the second H2 (second div.prose), and nothing else between them
        let bild: (typeof imKopf)[number];
        if (a.fotoNachKurzGesagt) {
          expect(imKopf, 'kein Foto im Artikelkopf').toHaveLength(0);
          expect(prosa, 'zwei div.prose: „Kurz gesagt“ und der Rest').toHaveLength(prosaAnzahl(a));
          expect(kopf[0].ende, 'Artikelkopf vor dem Text').toBeLessThanOrEqual(prosa[0].start);
          const zwischen = html.slice(prosa[0].ende, prosa[1].start);
          const dazwischen = elemente(zwischen, 'picture');
          expect(dazwischen, 'Foto zwischen den beiden Teilen').toHaveLength(1);
          const guide = FERRO_ROD_GUIDES[a.pfad];
          if (guide) {
            // the article on using a rod: the photo in a figure with its caption, and nothing else between the parts
            const figur = elemente(zwischen, 'figure', /(?:^|\s)fs-praxis-foto(?:\s|$)/);
            expect(figur, 'figure mit dem Foto').toHaveLength(1);
            expect(
              zwischen.slice(0, figur[0].start).trim() + zwischen.slice(figur[0].ende).trim(),
              'sonst nichts',
            ).toBe('');
            const unterschrift = elemente(figur[0].inhalt, 'figcaption');
            expect(unterschrift, 'figcaption').toHaveLength(1);
            expect(figur[0].inhalt.indexOf('<figcaption'), 'die Bildunterschrift nach dem Foto').toBeGreaterThan(
              figur[0].inhalt.indexOf('</picture>'),
            );
            // two paragraphs in this order and nothing beside them, the first beginning with its bold lead; the one
            // link (below) is then in the second
            const absaetze = elemente(unterschrift[0].inhalt, 'p');
            expect(
              absaetze.map((p) => text(p.inhalt)),
              'Absätze der Bildunterschrift, in dieser Reihenfolge',
            ).toEqual(guide.unterschrift);
            expect(
              absaetze
                .reduceRight((rest, p) => rest.slice(0, p.start) + rest.slice(p.ende), unterschrift[0].inhalt)
                .trim(),
              'nichts neben den Absätzen',
            ).toBe('');
            const fett = elemente(absaetze[0].inhalt, 'strong');
            expect(
              fett.map((s) => [text(s.inhalt), s.start === absaetze[0].inhalt.search(/\S/)]),
              'fetter Anfang des ersten Absatzes',
            ).toEqual([[guide.fett, true]]);
            const links = tags(unterschrift[0].inhalt, ['a']);
            expect(
              links.map((l) => [l.attr.href, text(elemente(unterschrift[0].inhalt, 'a')[0]?.inhalt ?? '')]),
              'Link der Bildunterschrift',
            ).toEqual([[`#${guide.link.ziel}`, guide.link.text]]);
            // its target: the preparation graphic, once on the page, behind the photo
            const ziel = [...html.matchAll(new RegExp(`\\bid="${guide.link.ziel}"`, 'g'))];
            expect(ziel, `id="${guide.link.ziel}"`).toHaveLength(1);
            expect(ziel[0].index, 'das Ziel hinter dem Foto').toBeGreaterThan(prosa[1].start);
            expect(
              elemente(html, 'picture', PREPARATION_CLASS).map((b) => b.attr.id),
              'das Ziel ist die Grafik zur Vorbereitung',
            ).toEqual([guide.link.ziel]);
          } else
            expect(
              (zwischen.slice(0, dazwischen[0].start) + zwischen.slice(dazwischen[0].ende)).trim(),
              'sonst nichts zwischen den Teilen',
            ).toBe('');
          const h2 = (teil: string) => [...teil.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => text(m[1]));
          const sprache = spracheAusPfad(a.pfad);
          expect(prosa[0].inhalt.trimStart(), 'Teil 1 beginnt mit der H2').toMatch(/^<h2\b/);
          expect(h2(prosa[0].inhalt), 'die eine H2 von Teil 1').toHaveLength(1);
          expect(`## ${h2(prosa[0].inhalt)[0]}`, 'H2 von Teil 1').toMatch(KURZ_GESAGT[sprache]);
          expect(prosa[0].inhalt, 'Punkte von „Kurz gesagt“').toMatch(/<li\b/);
          expect(prosa[1].inhalt.trimStart(), 'Teil 2 beginnt mit der zweiten H2').toMatch(/^<h2\b/);
          bild = dazwischen[0];
        } else {
          expect(imKopf, 'Foto im Artikelkopf').toHaveLength(1);
          expect(prosa, 'ein div.prose').toHaveLength(prosaAnzahl(a));
          expect(kopf[0].ende, 'Artikelkopf vor dem Text').toBeLessThanOrEqual(prosa[0].start);
          bild = imKopf[0];
        }
        const quellen = tags(bild.inhalt, ['source']);
        const imgs = tags(bild.inhalt, ['img']);
        expect(imgs, 'img im picture').toHaveLength(1);
        const avif = quellen.filter((q) => q.attr.type === 'image/avif');
        expect(avif, 'AVIF-Quelle').toHaveLength(1);
        const avifUrls = kandidaten(avif[0].attr.srcset);
        expect(avifUrls.length, 'AVIF in mehreren Breiten').toBeGreaterThan(1);
        expect(avifUrls.filter((k) => !/\.avif$/.test(k.url) || !/^\d+w$/.test(k.beschreibung))).toEqual([]);
        const img = imgs[0].attr;
        const webp = kandidaten(img.srcset);
        expect(webp.length, 'WebP in mehreren Breiten').toBeGreaterThan(1);
        expect([img.src, ...webp.map((k) => k.url)].filter((u) => !/\.webp$/.test(u ?? ''))).toEqual([]);
        const displayedTitle = FERRO_ROD_GUIDES[a.pfad] ?? a.titelbild;
        expect(img.alt, 'Displayed title image alt text').toBe(displayedTitle.alt);
        const sourceName = quellname(displayedTitle.bild);
        expect(
          [img.src, ...webp.map((k) => k.url), ...avifUrls.map((k) => k.url)].filter(
            (u) => quellname(u) !== sourceName,
          ),
          `Files built from ${displayedTitle.bild}`,
        ).toEqual([]);
        expect(img.loading).toBe('eager');
        expect(img.fetchpriority).toBe('high');
        // behind „Kurz gesagt“ (on the phone usually below the first screen) it does not hold up the text
        expect(img.decoding, 'decoding').toBe(a.fotoNachKurzGesagt ? 'async' : 'sync');
        expect(img.class, 'class').toBe('titelbild');
        expect(img.sizes, 'sizes').toBe('(min-width: 49rem) 47rem, calc(100vw - 32px)');
        expect(img.width ?? '', 'width').toMatch(/^[1-9]\d*$/);
        expect(img.height ?? '', 'height').toMatch(/^[1-9]\d*$/);
        expect(Number(img.width) / Number(img.height), 'Seitenverhältnis von width/height wie das Foto').toBeCloseTo(
          seitenverhaeltnis(a, displayedTitle.bild),
          2,
        );

        // og:image: a JPEG of exactly 1200 × 630 on the own address, its alt text „Titelbild …“ and that of the title image
        expect(metaWert(html, 'og:image'), 'ein og:image').toHaveLength(1);
        expect(metaWert(html, 'og:image:alt'), 'og:image:alt: „Titelbild …“ und der Alt-Text des Titelbilds').toEqual([
          `${VORSCHAU_ALT[spracheAusPfad(a.pfad)].titelbild}${a.titelbild.alt}`,
        ]);
        expect(metaWert(html, 'og:image:type')).toEqual(['image/jpeg']);
        expect(metaWert(html, 'og:image:width')).toEqual([String(OG.breite)]);
        expect(metaWert(html, 'og:image:height')).toEqual([String(OG.hoehe)]);
        expect(new URL(ogBild).origin, 'og:image auf der Adresse der Website').toBe(site);
        const adresse = eigeneAdresse(ogBild, seite!, site)!;
        expect(ohneBasisPfad(adresse.href, baseURL!)).toMatch(/^_astro\/[^/]+\.jpe?g$/);
        if (FERRO_ROD_GUIDES[a.pfad]) {
          expect(quellname(ogBild), 'The guide keeps its original preview photo').toBe(NUR_VORSCHAU);
          expect(quellname(a.titelbild.bild), 'the title image of its front matter').toBe(NUR_VORSCHAU);
          expect(metaWert(html, 'og:image:alt')).toEqual([`${FERRO_ROD_GUIDES[a.pfad].vorschauAlt}${a.titelbild.alt}`]);
          expect(FERRO_ROD_GUIDES[a.pfad].vorschauAlt).toContain(SEITENNAMEN[FERRO_ROD_GUIDES[a.pfad].sprache]);
        }
        const datei = await holen(request, adresse.href);
        expect(datei.status, ogBild).toBe(200);
        expect(datei.typ, 'Content-Type').toMatch(/^image\/jpeg\b/);
        expect(bildformat(datei.bytes), 'Format').toBe('jpeg');
        expect(bildmasse(datei.bytes), 'Größe').toEqual([OG]);
        if (typeof posting[0].image === 'object') {
          expect(posting[0].image, 'BlogPosting.image').toMatchObject({ width: OG.breite, height: OG.hoehe });
        }
      });
    }
  });

  test('og:image of every page: on the start pages their own photo with logo, else og-bild.png unless the article has a title image or the page is a product page (its own photo); type and size as declared', async ({
    crawl,
    request,
    baseURL,
  }) => {
    const site = siteAdresse(crawl);
    // pages with a photo of their own as preview: articles with a title image or a preview image (M45), product pages
    const mitTitelbild = new Set([
      ...ARTIKEL.filter((a) => a.titelbild || a.vorschaubild).map((a) => a.pfad),
      ...PRODUKTSEITEN,
    ]);
    let produktseiten = 0;
    const funde: string[] = [];
    /** og:image:alt of the start page and of the pages with og-bild.png, per language. */
    const startAlt: Partial<Record<Sprache, string>> = {};
    const logoAlt: Record<Sprache, Set<string>> = { de: new Set(), en: new Set() };
    // every product name begins with a maker the alt text of the start pages is checked against
    expect(PRODUKTNAMEN.length, 'Produkte').toBeGreaterThan(0);
    expect(
      PRODUKTNAMEN.filter((n) => !HERSTELLER.some((h) => n.startsWith(`${h} `))),
      'Produktnamen ohne Hersteller in HERSTELLER',
    ).toEqual([]);
    for (const seite of htmlSeiten(crawl)) {
      const html = seite.text ?? '';
      const pfadOhneBasis = ohneBasisPfad(seite.url, baseURL!);
      const sprache = spracheAusPfad(pfadOhneBasis);
      const istStart = pfadOhneBasis === STARTSEITEN[sprache];
      /** The page in the findings ('/' for the German start page). */
      const p = pfadOhneBasis || '/';
      const [ogBild, ...mehr] = metaWert(html, 'og:image');
      if (!ogBild || mehr.length > 0) {
        funde.push(`${p}: ${mehr.length + (ogBild ? 1 : 0)} og:image`);
        continue;
      }
      const adresse = eigeneAdresse(ogBild, seite, site);
      if (!adresse) {
        funde.push(`${p}: og:image fremd ${ogBild}`);
        continue;
      }
      const ziel = ohneBasisPfad(adresse.href, baseURL!);
      const alts = metaWert(html, 'og:image:alt');
      if (alts.length !== 1) funde.push(`${p}: ${alts.length} og:image:alt`);
      if (istStart) {
        // the start page: its own JPEG of 1200 × 630 on the site address, with an alt text of its language that
        // describes the picture and names no maker
        startAlt[sprache] = alts[0];
        if (ziel !== START_VORSCHAU[sprache]) funde.push(`${p}: og:image ${ziel} statt ${START_VORSCHAU[sprache]}`);
        if (new URL(ogBild).origin !== site) funde.push(`${p}: og:image ${ogBild} nicht auf ${site}`);
        const angaben = ['og:image:type', 'og:image:width', 'og:image:height'].map((e) => metaWert(html, e));
        if (JSON.stringify(angaben) !== JSON.stringify([['image/jpeg'], [String(OG.breite)], [String(OG.hoehe)]]))
          funde.push(`${p}: og:image angegeben als ${JSON.stringify(angaben)}`);
        const alt = alts[0] ?? '';
        const andere: Sprache = sprache === 'de' ? 'en' : 'de';
        for (const wort of START_ALT[sprache]) if (!wort.test(alt)) funde.push(`${p}: og:image:alt ohne ${wort}`);
        for (const wort of START_ALT[andere]) if (wort.test(alt)) funde.push(`${p}: og:image:alt mit ${wort}`);
        const hersteller = HERSTELLER_RE.exec(alt);
        if (hersteller) funde.push(`${p}: og:image:alt nennt den Hersteller ${hersteller[0]}`);
      } else if (!mitTitelbild.has(pfadOhneBasis) && ziel !== 'og-bild.png')
        funde.push(`${p}: og:image ${ziel} statt og-bild.png`);
      if (mitTitelbild.has(pfadOhneBasis) && ziel === 'og-bild.png')
        funde.push(`${p}: og:image og-bild.png trotz Titelbild`);
      if (!istStart && Object.values(START_VORSCHAU).includes(ziel))
        funde.push(`${p}: og:image ${ziel}, das Vorschaubild einer Startseite`);
      if (ziel === 'og-bild.png') logoAlt[sprache].add(alts[0] ?? '');
      // a product page: a JPEG of exactly 1200 × 630 under /_astro/, built from the photo the page shows
      if (PRODUKTSEITEN.includes(pfadOhneBasis)) {
        produktseiten += 1;
        const fotos = tags(ohneLogo(ohneKopf(html)), ['img']).map((t) => quellname(t.attr.src ?? ''));
        if (!/^_astro\/[^/]+\.jpe?g$/.test(ziel)) funde.push(`${p}: og:image ${ziel} ist kein JPEG unter /_astro/`);
        if (!fotos.includes(quellname(ogBild)))
          funde.push(`${p}: og:image ${ziel} aus keinem Foto der Seite (${fotos})`);
        if (
          metaWert(html, 'og:image:width')[0] !== String(OG.breite) ||
          metaWert(html, 'og:image:height')[0] !== String(OG.hoehe)
        )
          funde.push(`${p}: og:image nicht ${OG.breite} × ${OG.hoehe}`);
      }
      const datei = await holen(request, adresse.href);
      const format = bildformat(datei.bytes);
      const [typ] = metaWert(html, 'og:image:type');
      const masse = format ? bildmasse(datei.bytes) : [];
      const erklaert = {
        breite: Number(metaWert(html, 'og:image:width')[0]),
        hoehe: Number(metaWert(html, 'og:image:height')[0]),
      };
      if (datei.status !== 200) funde.push(`${p}: og:image ${ziel} ${datei.status}`);
      else if (format === 'svg') funde.push(`${p}: og:image ${ziel} ist SVG, das zeigen Linkvorschauen nicht`);
      else if (!format || !MIME[format].includes(typ)) funde.push(`${p}: og:image:type ${typ}, Datei ${format}`);
      else if (masse[0].breite !== erklaert.breite || masse[0].hoehe !== erklaert.hoehe) {
        funde.push(`${p}: og:image ${JSON.stringify(masse[0])}, angegeben ${JSON.stringify(erklaert)}`);
      }
    }
    expect(funde).toEqual([]);
    expect(produktseiten, 'Produktseiten im Crawl').toBe(PRODUKTSEITEN.length);
    // both start pages were seen; the pages with og-bild.png share one alt text per language, not that of the start page
    expect(Object.keys(startAlt).sort(), 'Startseiten im Crawl').toEqual(['de', 'en']);
    for (const s of ['de', 'en'] as const) {
      expect([...logoAlt[s]], `og:image:alt der Seiten mit og-bild.png (${s})`).toHaveLength(1);
      expect([...logoAlt[s]][0], `og:image:alt mit og-bild.png (${s})`).not.toBe(startAlt[s]);
    }
  });

  test('images in the article text: as in the Markdown source (none if it has none), lazy, width and height in the proportions of the photo or chart, a chart stays SVG and a photo becomes WebP; the Markdown version links to a built file of the same kind', async ({
    crawl,
    request,
    baseURL,
  }) => {
    const site = siteAdresse(crawl);
    // every article, also those without an image in the text (none in the page, none in the Markdown version); since
    // 4 December 2026 the published striker-worauf-achten has two charts (SVG) in its text, which get the checks of
    // each image, the other articles have none
    expect(ARTIKEL.length, 'Artikel').toBeGreaterThan(0);
    // control: the article with the cord calculator (27 December 2026) is found as one
    expect(
      ARTIKEL.filter((a) => a.rechnerMarke).map((a) => a.pfad),
      'Artikel mit dem Schnur-Rechner',
    ).toContain('blog/verbindung-shockcord-worauf-achten/');
    for (const a of ARTIKEL) {
      await test.step(a.pfad, async () => {
        const seite = crawl.abrufe.find((s) => ohneBasisPfad(s.url, baseURL!) === a.pfad);
        // the text in one div.prose, one more when the title photo stands between „Kurz gesagt“ and the rest and one
        // more where the cord calculator splits it
        const prosa = elemente(seite?.text ?? '', 'div', /^prose$/);
        expect(prosa, 'div.prose').toHaveLength(prosaAnzahl(a));
        const articleText = prosa.map((p) => p.inhalt).join('\n');
        // Only these two HTML components are covered by the separate guide test.
        const guideComponents =
          FERRO_ROD_GUIDES[a.pfad] !== undefined
            ? [
                ...elemente(articleText, 'section', TROUBLESHOOTING_CLASS),
                ...elemente(articleText, 'picture', PREPARATION_CLASS),
              ]
            : [];
        const imgs = tags(articleText, ['img'])
          .filter(
            (img) => !guideComponents.some((component) => img.index >= component.start && img.index < component.ende),
          )
          .map((t) => t.attr);
        expect(
          imgs.map((i) => i.alt),
          'Bilder im Text mit dem Alt-Text aus dem Markdown',
        ).toEqual(a.bilder.map((b) => b.alt));
        imgs.forEach((img, n) => {
          const { pfad: quelle } = a.bilder[n];
          expect(img.loading, `${quelle}: loading`).toBe('lazy');
          expect(img.width ?? '', `${quelle}: width`).toMatch(/^[1-9]\d*$/);
          expect(img.height ?? '', `${quelle}: height`).toMatch(/^[1-9]\d*$/);
          expect(Number(img.width) / Number(img.height), `${quelle}: Seitenverhältnis`).toBeCloseTo(
            seitenverhaeltnis(a, quelle),
            2,
          );
          // every file of the img (src and srcset) built from this source, as SVG for a chart, as WebP for a photo
          // (where they come from and what the files hold: (6))
          const dateien = adressen(img);
          expect(dateien.length, `${quelle}: src`).toBeGreaterThan(0);
          expect(
            dateien.filter((u) => quellname(u) !== quellname(quelle) || !gebautWie(quelle).test(u)),
            `${quelle}: Dateien im Text`,
          ).toEqual([]);
        });

        // the Markdown version: the same images, each an absolute link to a built image file
        const md = crawl.abrufe.find((s) => ohneBasisPfad(s.url, baseURL!) === a.md);
        expect(md?.status, a.md).toBe(200);
        const links = [...(md!.text ?? '').matchAll(/!\[([^\]]*)\]\(\s*<?([^)\s>]+)/g)].map((m) => ({
          alt: m[1],
          url: m[2],
        }));
        expect(
          links.map((l) => l.alt),
          'Bilder in der Markdown-Fassung',
        ).toEqual(a.bilder.map((b) => b.alt));
        for (const [n, { url }] of links.entries()) {
          const { pfad: quelle } = a.bilder[n];
          expect(url, 'absolute Adresse').toMatch(/^https?:\/\//);
          const adresse = eigeneAdresse(url, md!, site);
          expect(adresse, `${url}: eigene Adresse`).toBeDefined();
          expect(ohneBasisPfad(adresse!.href, baseURL!), url).toMatch(/^_astro\/[^/]+$/);
          expect(quellname(url), `${url}: gebaut aus ${quelle}`).toBe(quellname(quelle));
          expect(url, `${url}: Endung zu ${quelle}`).toMatch(gebautWie(quelle));
          const datei = await holen(request, adresse!.href);
          expect(datei.status, url).toBe(200);
          // the file itself: an SVG stays an SVG document, a photo is a WebP, each sent as what it is
          const format = bildformat(datei.bytes);
          expect(format, `${url}: Bilddatei aus ${quelle}`).toBe(SVG.test(quelle) ? 'svg' : 'webp');
          expect(
            MIME[format!].some((m) => datei.typ.startsWith(m)),
            `${url}: Content-Type ${datei.typ}`,
          ).toBe(true);
        }
      });
    }
  });

  test('the ferro rod guide, German and English, shows the troubleshooting images and both preparation variants in HTML only', async ({
    crawl,
    baseURL,
  }) => {
    for (const [pfad, soll] of Object.entries(FERRO_ROD_GUIDES))
      await test.step(pfad, async () => {
        const guide = ARTIKEL.find((article) => article.pfad === pfad)!;
        expect(guide, `published article ${pfad}`).toBeDefined();
        const page = htmlSeiten(crawl).find((entry) => ohneBasisPfad(entry.url, baseURL!) === guide.pfad);
        const html = page?.text ?? '';
        const prose = elemente(html, 'div', /^prose$/);
        expect(prose).toHaveLength(2);
        const troubleshooting = elemente(html, 'section', TROUBLESHOOTING_CLASS);
        const preparation = elemente(html, 'picture', PREPARATION_CLASS);
        expect(troubleshooting).toHaveLength(1);
        expect(preparation).toHaveLength(1);
        for (const component of [troubleshooting[0], preparation[0]]) {
          expect(component.start).toBeGreaterThan(prose[1].start);
          expect(component.ende).toBeLessThan(prose[1].ende);
          // in the language of the page
          expect(component.attr.lang, 'lang').toBe(soll.sprache);
        }

        const checkImage = (image: Attribute, file: string) => {
          expect(image.src, file).toMatch(gebautWie(file));
          expect(quellname(image.src), file).toBe(quellname(file));
          expect(image.alt?.trim(), file).toBeTruthy();
          expect(image.loading, file).toBe('lazy');
          expect(image.width, file).toMatch(GANZZAHL);
          expect(image.height, file).toMatch(GANZZAHL);
          expect(Number(image.width) / Number(image.height), file).toBeCloseTo(
            seitenverhaeltnis(guide, `../../assets/bilder/${file}`),
            2,
          );
          for (const url of adressen(image)) {
            expect(quellname(url), url).toBe(quellname(file));
            expect(url, file).toMatch(gebautWie(file));
          }
        };

        const details = elemente(troubleshooting[0].inhalt, 'details');
        expect(details).toHaveLength(TROUBLESHOOTING_IMAGES.length);
        expect(tags(troubleshooting[0].inhalt, ['img'])).toHaveLength(TROUBLESHOOTING_IMAGES.length);
        for (const [index, file] of TROUBLESHOOTING_IMAGES.entries()) {
          const images = tags(details[index].inhalt, ['img']);
          expect(images, file).toHaveLength(1);
          checkImage(images[0].attr, file);
        }
        const spurPicture = elemente(details[0].inhalt, 'picture');
        expect(spurPicture).toHaveLength(1);
        const spurImages = tags(spurPicture[0].inhalt, ['img']);
        expect(spurImages).toHaveLength(1);
        expect(quellname(spurImages[0].attr.src)).toBe('blanke-spur');
        expect(kandidaten(spurImages[0].attr.srcset).length).toBeGreaterThan(1);
        const spurSources = tags(spurPicture[0].inhalt, ['source']);
        expect(spurSources).toHaveLength(1);
        expect(spurSources[0].attr.type).toBe('image/avif');
        const avif = kandidaten(spurSources[0].attr.srcset);
        expect(avif.length).toBeGreaterThan(1);
        for (const { url, beschreibung } of avif) {
          expect(quellname(url)).toBe('blanke-spur');
          expect(url).toMatch(/\.avif$/);
          expect(beschreibung).toMatch(/^\d+w$/);
        }

        const preparationImages = tags(preparation[0].inhalt, ['img']);
        expect(preparationImages).toHaveLength(1);
        checkImage(preparationImages[0].attr, soll.vorbereitung.hell);
        const preparationSources = tags(preparation[0].inhalt, ['source']);
        expect(preparationSources).toHaveLength(1);
        expect(preparationSources[0].attr.media).toMatch(DUNKEL);
        const darkUrls = kandidaten(preparationSources[0].attr.srcset);
        expect(darkUrls).toHaveLength(1);
        expect(quellname(darkUrls[0].url)).toBe(quellname(soll.vorbereitung.dunkel));
        expect(darkUrls[0].url).toMatch(SVG);

        const markdown = crawl.abrufe.find((entry) => ohneBasisPfad(entry.url, baseURL!) === guide.md);
        expect(markdown?.status).toBe(200);
        expect(markdown?.text).not.toMatch(/\b(?:fs-hilfe-praxis|fs-vorbereitung)\b/);
        for (const file of [
          ...TROUBLESHOOTING_IMAGES,
          soll.vorbereitung.hell,
          soll.vorbereitung.dunkel,
          soll.bild.split('/').at(-1)!,
        ]) {
          expect(markdown?.text).not.toMatch(
            new RegExp(`\\b${quellname(file)}(?:\\.[\\w-]+){0,2}\\.(?:svg|webp|avif)\\b`, 'i'),
          );
        }
        // nor the caption of the photo, nor a link to a target only the page has (troubleshooting, preparation graphic)
        for (const teil of [soll.fett, soll.unterschrift[0].slice(soll.fett.length).trim(), soll.unterschrift[1]])
          expect(markdown?.text, 'Bildunterschrift').not.toContain(teil);
        for (const ziel of [troubleshooting[0].attr.id, preparation[0].attr.id]) {
          expect(ziel, 'id').toBeTruthy();
          expect(markdown?.text, `link to #${ziel}`).not.toMatch(new RegExp(`\\(#${ziel}\\)|href="#${ziel}"`));
        }
      });
  });

  test('site header on every page, German and English: logo as picture with a dark SVG source and a light SVG img (alt="", width and height), a light print logo, link named exactly like the site', async ({
    crawl,
    baseURL,
  }) => {
    const site = siteAdresse(crawl);
    const funde: string[] = [];
    const sprachen = new Set<string>();
    const seiten = htmlSeiten(crawl);
    for (const seite of seiten) {
      const p = ohneBasisPfad(seite.url, baseURL!);
      const sprache = spracheAusPfad(p);
      sprachen.add(sprache);
      const melde = (s: string) => funde.push(`${p || '/'}: ${s}`);
      const kopf = elemente(seite.text ?? '', 'header', /(?:^|\s)site-header(?:\s|$)/);
      if (kopf.length !== 1) {
        melde(`${kopf.length} header.site-header`);
        continue;
      }
      const links = elemente(kopf[0].inhalt, 'a', /(?:^|\s)site-name(?:\s|$)/);
      if (links.length !== 1) {
        melde(`${links.length} a.site-name`);
        continue;
      }
      const [link] = links;
      const ziel = eigeneAdresse(link.attr.href ?? '', seite, site);
      if (!ziel || ohneBasisPfad(ziel.href, baseURL!) !== STARTSEITEN[sprache]) melde(`Link auf ${link.attr.href}`);
      if (text(link.inhalt) !== SEITENNAMEN[sprache]) melde(`Linktext ${JSON.stringify(text(link.inhalt))}`);
      // The menu button (below 48rem, kopf-menue.spec.ts) carries an icon of its own: an SVG hidden from assistive
      // technology, no picture of the site. Every other picture in the header is the logo in the link.
      const menueKnoepfe = elemente(kopf[0].inhalt, 'button', /(?:^|\s)menue-knopf(?:\s|$)/);
      const imKnopf = menueKnoepfe.flatMap((k) => tags(k.inhalt, ['img', 'picture', 'svg']));
      for (const t of imKnopf) {
        if (t.name !== 'svg' || t.attr['aria-hidden'] !== 'true')
          melde(`Bild im Menü-Knopf, nicht nur Schmuck: ${t.name}`);
      }
      if (
        tags(kopf[0].inhalt, ['img', 'picture', 'svg']).length - imKnopf.length !==
        tags(link.inhalt, ['img', 'picture', 'svg']).length
      ) {
        melde('Bild im Kopf außerhalb des Links');
      }

      const bilder = elemente(link.inhalt, 'picture');
      if (bilder.length !== 1) {
        melde(`${bilder.length} picture im Link`);
        continue;
      }
      const quellen = tags(bilder[0].inhalt, ['source']).map((t) => t.attr);
      const dunkel = quellen.filter((q) => DUNKEL.test(q.media ?? ''));
      if (dunkel.length === 0) melde('keine Quelle für prefers-color-scheme: dark');
      for (const q of dunkel) {
        const k = kandidaten(q.srcset);
        if (k.length === 0) melde(`dunkle Quelle ohne srcset (${q.type})`);
        if (k.some((c) => !SVG.test(c.url))) melde(`dunkle Quelle nicht SVG: ${q.srcset}`);
        // the dark version has the viewBox of the light one (tests/unit/bilddateien.test.ts), so the width and height
        // of the img apply to it; a source that sets its own size sets both
        if (
          (q.width !== undefined || q.height !== undefined) &&
          !(GANZZAHL.test(q.width ?? '') && GANZZAHL.test(q.height ?? ''))
        ) {
          melde(`dunkle Quelle mit unvollständiger Größe (${q.type}: ${q.width}×${q.height})`);
        }
      }
      if (quellen.some((q) => q.media && !DUNKEL.test(q.media))) melde('Quelle mit anderer media-Bedingung');
      // the browser takes the first source that fits: one without media before a dark one would hide the dark version
      const ersteOhne = quellen.findIndex((q) => !q.media);
      if (ersteOhne >= 0 && quellen.slice(ersteOhne).some((q) => DUNKEL.test(q.media ?? ''))) {
        melde('dunkle Quelle hinter einer Quelle ohne media');
      }
      const imgs = tags(bilder[0].inhalt, ['img']).map((t) => t.attr);
      if (imgs.length !== 1) {
        melde(`${imgs.length} img im picture`);
        continue;
      }
      const [img] = imgs;
      if (img.alt !== '') melde(`img alt=${JSON.stringify(img.alt ?? null)}`);
      if (!img.src) melde('img ohne src');
      else if (!SVG.test(img.src)) melde(`img nicht SVG: ${img.src}`);
      if (!GANZZAHL.test(img.width ?? '') || !GANZZAHL.test(img.height ?? '')) {
        melde(`img ohne width/height (${img.width}×${img.height})`);
      }
      if (dunkel.some((q) => kandidaten(q.srcset).some((c) => c.url === img.src))) melde('dunkle Quelle = helles img');

      // the print logo: one img.logo-druck in the link, outside the picture, the light file with the same size
      const druck = tags(link.inhalt, ['img']).filter((t) => /(?:^|\s)logo-druck(?:\s|$)/.test(t.attr.class ?? ''));
      if (druck.length !== 1) {
        melde(`${druck.length} img.logo-druck im Link`);
        continue;
      }
      const d = druck[0].attr;
      if (/logo-druck/.test(bilder[0].inhalt)) melde('img.logo-druck im picture');
      if (d.alt !== '') melde(`img.logo-druck alt=${JSON.stringify(d.alt ?? null)}`);
      if (d.src !== img.src) melde(`img.logo-druck src=${d.src}, helles Logo ${img.src}`);
      if (d.srcset !== undefined) melde(`img.logo-druck mit srcset ${d.srcset}`);
      if (d.width !== img.width || d.height !== img.height) {
        melde(`img.logo-druck ${d.width}×${d.height}, helles Logo ${img.width}×${img.height}`);
      }
    }
    expect(seiten.length, 'Seiten').toBeGreaterThan(5);
    expect([...sprachen].sort(), 'geprüfte Sprachen').toEqual(['de', 'en']);
    expect(funde).toEqual([]);
  });

  test('favicons: the same icons on every page, existing files of the declared type and size; apple-touch-icon square and opaque; favicon.svg gone', async ({
    crawl,
    request,
  }) => {
    const site = siteAdresse(crawl);
    const funde: string[] = [];
    const muster = new Map<string, string[]>();
    const verweise = new Map<string, { rel: string; type?: string; sizes?: string; url: string }>();
    for (const seite of htmlSeiten(crawl)) {
      const kopf = (seite.text ?? '').split(/<\/head>/i)[0];
      const icons = tags(kopf, ['link'])
        .map((t) => t.attr)
        .filter((a) => /(?:^|\s)(?:icon|apple-touch-icon)(?:\s|$)/i.test(a.rel ?? ''));
      const p = pfad(seite.url);
      const rels = icons.map((a) => a.rel.toLowerCase());
      if (!rels.some((r) => r.split(/\s+/).includes('icon'))) funde.push(`${p}: kein rel=icon`);
      if (rels.filter((r) => r === 'apple-touch-icon').length !== 1)
        funde.push(`${p}: nicht genau ein apple-touch-icon`);
      const liste: string[] = [];
      for (const a of icons) {
        const adresse = eigeneAdresse(a.href ?? '', seite, site);
        if (!adresse) {
          funde.push(`${p}: Icon fremd oder ohne href: ${a.href}`);
          continue;
        }
        const schluessel = JSON.stringify([a.rel, adresse.pathname, a.type ?? '', a.sizes ?? '']);
        liste.push(schluessel);
        verweise.set(schluessel, { rel: a.rel.toLowerCase(), type: a.type, sizes: a.sizes, url: adresse.href });
      }
      muster.set(p, liste.sort());
    }
    // the same icons on every page
    const [erste, ...andere] = [...muster.entries()];
    for (const [p, liste] of andere)
      if (JSON.stringify(liste) !== JSON.stringify(erste[1])) funde.push(`${p}: andere Icons als ${erste[0]}`);

    const formate: Bildformat[] = [];
    for (const v of verweise.values()) {
      const name = `${v.rel} ${new URL(v.url).pathname}`;
      const datei = await holen(request, v.url);
      const format = bildformat(datei.bytes);
      if (datei.status !== 200 || !format) {
        funde.push(`${name}: ${datei.status} ${datei.typ}, kein Bild`);
        continue;
      }
      if (format === 'svg') {
        funde.push(`${name}: SVG, als Icon nicht vorgesehen (favicon.svg ist entfernt)`);
        continue;
      }
      formate.push(format);
      if (!MIME[format].some((m) => datei.typ.startsWith(m)))
        funde.push(`${name}: als ${datei.typ} ausgeliefert, ist ${format}`);
      if (v.type && !MIME[format].includes(v.type)) funde.push(`${name}: type ${v.type}, ist ${format}`);
      const masse = bildmasse(datei.bytes);
      if (v.sizes && v.sizes !== 'any') {
        const erklaert = v.sizes.toLowerCase().split(/\s+/).sort();
        const echt = masse.map((m) => `${m.breite}x${m.hoehe}`).sort();
        if (JSON.stringify(erklaert) !== JSON.stringify(echt))
          funde.push(`${name}: sizes ${v.sizes}, Datei ${echt.join(' ')}`);
      }
      if (v.rel === 'apple-touch-icon') {
        const [{ breite, hoehe }] = masse;
        if (format !== 'png') funde.push(`${name}: ${format} statt PNG`);
        else if (!pngDeckend(datei.bytes)) funde.push(`${name}: hat durchsichtige Pixel`);
        if (breite !== hoehe || breite < 180) funde.push(`${name}: ${breite}×${hoehe}, nicht quadratisch ab 180 px`);
      }
    }
    expect(formate, 'ein Icon ist eine ICO-Datei').toContain('ico');

    // favicon.svg is named nowhere in what the site delivers
    for (const a of crawl.abrufe) if (a.text?.includes('favicon.svg')) funde.push(`${pfad(a.url)}: nennt favicon.svg`);
    expect(funde).toEqual([]);
  });

  test('photos where the order puts them: each photo on its pages, of the target groups only Bushcraft, Survival and Selbstversorger (Outdoor the drawing), the band of the drawing left out, on the start pages only the model overview in its section, the four strikers with a caption before the first H2 in both languages', async ({
    crawl,
    baseURL,
  }) => {
    /**
     * Photos (charts in SVG left out, (2) checks them) outside the site header and outside the set cards of each page,
     * by source file; the photos of the set cards by page and card.
     */
    const fotos = new Map<string, string[]>();
    const kartenFotos = new Map<string, Record<string, string[]>>();
    const html = new Map<string, string>();
    for (const seite of htmlSeiten(crawl)) {
      const { ohne, karten } = setKarten(ohneBand(ohneKopf(seite.text ?? '')));
      const namen = tags(ohne, ['img'])
        .filter((t) => !SVG.test(t.attr.src ?? ''))
        .map((t) => quellname(t.attr.src ?? ''));
      fotos.set(ohneBasisPfad(seite.url, baseURL!), namen);
      if (Object.keys(karten).length > 0) kartenFotos.set(ohneBasisPfad(seite.url, baseURL!), karten);
      html.set(ohneBasisPfad(seite.url, baseURL!), seite.text ?? '');
    }
    const zielgruppen = [...fotos.keys()].filter((p) => ZIELGRUPPENSEITE.test(p));
    const mitFoto = [
      ...ZIELGRUPPEN_MIT_FOTO.map((z) => `blog/zielgruppe/${z}/`),
      ...ZIELGRUPPEN_MIT_FOTO_EN,
      ...ZEICHNUNG_OBEN.filter((p) => ZIELGRUPPENSEITE.test(p)),
    ].sort();
    expect(zielgruppen, 'Zielgruppenseiten mit Foto im Crawl').toEqual(expect.arrayContaining(mitFoto));
    expect(zielgruppen.filter((p) => fotos.get(p)!.length > 0).sort(), 'Zielgruppenseiten mit Foto').toEqual(mitFoto);
    const verteilung = Object.fromEntries(Object.keys(VERTEILUNG).map((p) => [p, fotos.get(p)]));
    expect(verteilung, 'Fotos je Seite').toEqual(VERTEILUNG);
    expect(fotos.get(STARTSEITEN.de), 'Fotos auf der deutschen Startseite').toEqual(['modelle-uebersicht']);
    expect(fotos.get(STARTSEITEN.en), 'Fotos auf der englischen Startseite').toEqual(['modelle-uebersicht']);
    // The set cards only on the comparison pages; there each set of src/lib/set-fotos.ts shows its photo on its own
    // card, as the only photo of the card, and every other card none.
    expect([...kartenFotos.keys()].sort(), 'Seiten mit Set-Karten').toEqual([...SET_KARTEN_SEITEN].sort());
    for (const seite of SET_KARTEN_SEITEN) {
      const karten = kartenFotos.get(seite) ?? {};
      expect(Object.keys(karten).length, `${seite}: Set-Karten (Kontrolle)`).toBeGreaterThan(
        Object.keys(SET_FOTOS).length,
      );
      expect(
        Object.fromEntries(Object.entries(karten).filter(([, namen]) => namen.length > 0)),
        `${seite}: Fotos der Set-Karten`,
      ).toEqual(Object.fromEntries(Object.entries(SET_FOTOS).map(([id, datei]) => [id, [datei]])));
    }

    // the section that holds the photo: its heading, and the photo a picture with AVIF and WebP and an alt text
    for (const { seite, foto, abschnitt, ueberschrift } of ABSCHNITT_DES_FOTOS) {
      const teil =
        abschnitt === ''
          ? [{ inhalt: ohneKopf(html.get(seite) ?? '') }]
          : elemente(html.get(seite) ?? '', 'section').filter((s) => s.attr['aria-labelledby'] === abschnitt);
      expect(teil, `${seite || '/'}: section ${abschnitt}`).toHaveLength(1);
      if (abschnitt !== '')
        expect(text(elemente(teil[0].inhalt, 'h2')[0]?.inhalt ?? ''), `${seite || '/'}: Überschrift`).toBe(
          ueberschrift,
        );
      const bilder = elemente(teil[0].inhalt, 'picture').filter((b) =>
        tags(b.inhalt, ['img']).some((t) => quellname(t.attr.src ?? '') === foto),
      );
      expect(bilder, `${seite || '/'}: ${foto} als picture in ${abschnitt}`).toHaveLength(1);
      const [img] = tags(bilder[0].inhalt, ['img']);
      const avif = tags(bilder[0].inhalt, ['source'])
        .filter((q) => q.attr.type === 'image/avif')
        .flatMap((q) => kandidaten(q.attr.srcset))
        .filter((k) => /\.avif$/.test(k.url));
      const webp = kandidaten(img.attr.srcset).filter((k) => /\.webp$/.test(k.url));
      expect(
        { alt: (img.attr.alt ?? '').trim().length > 0, avif: avif.length >= 2, webp: webp.length >= 2 },
        `${seite || '/'}: ${foto}`,
      ).toEqual({ alt: true, avif: true, webp: true });
    }

    // the photo in the article text: before the first H2, the caption an em right after the img in the same paragraph
    for (const { seite, foto, unterschrift } of FOTO_MIT_UNTERSCHRIFT) {
      const prosa = elemente(html.get(seite) ?? '', 'div', /^prose$/)[0]?.inhalt ?? '';
      const absatz = elemente(prosa, 'p').filter((p) =>
        tags(p.inhalt, ['img']).some((t) => quellname(t.attr.src ?? '') === foto),
      );
      expect(absatz, `${seite}: Absatz mit ${foto}`).toHaveLength(1);
      const ersteH2 = prosa.search(/<h2\b/i);
      expect(ersteH2, `${seite}: H2 im Text`).toBeGreaterThan(0);
      expect(absatz[0].start, `${seite}: ${foto} vor der ersten H2`).toBeLessThan(ersteH2);
      expect(
        absatz[0].inhalt.replace(/^\s*<img\b(?:"[^"]*"|'[^']*'|[^'">])*>\s*/i, '').trim(),
        `${seite}: Bildunterschrift direkt nach dem Bild`,
      ).toBe(`<em>${unterschrift}</em>`);
    }
  });

  test('target group photos (not the drawing): the alt texts name neither tarp nor fireplace, which the narrow crop does not show', async ({
    crawl,
    baseURL,
  }) => {
    const alts = htmlSeiten(crawl)
      .filter((seite) => ZIELGRUPPENSEITE.test(ohneBasisPfad(seite.url, baseURL!)))
      .flatMap((seite) =>
        tags(ohneBand(ohneKopf(seite.text ?? '')), ['img'])
          .filter((t) => quellname(t.attr.src ?? '') !== ZEICHNUNG)
          .map((t) => `${ohneBasisPfad(seite.url, baseURL!)}: ${t.attr.alt}`),
      );
    expect(alts, 'Fotos der Zielgruppenseiten').toHaveLength(
      ZIELGRUPPEN_MIT_FOTO.length + ZIELGRUPPEN_MIT_FOTO_EN.length,
    );
    expect(alts.filter((a) => /tarp|kamin|fireplace/i.test(a.split(': ').slice(1).join(': ')))).toEqual([]);
  });

  test('every photo of src/assets/bilder is on the site; the alt texts of the seven photos of the order name no ferro rod', async ({
    crawl,
  }) => {
    /** Alt texts by photo (the name of the source file without extension, also the start of the built file names). */
    const alts = new Map<string, Set<string>>();
    /** og:image:alt by the photo the preview image is built from (the name of its source file). */
    const vorschau = new Map<string, Set<string>>();
    for (const seite of htmlSeiten(crawl)) {
      for (const t of tags(ohneLogo(seite.text ?? ''), ['img'])) {
        const name = quellname(t.attr.src ?? '');
        alts.set(name, (alts.get(name) ?? new Set()).add(t.attr.alt ?? ''));
      }
      // the preview image of an article repeats the alt text of its title image, that of a product page the alt text of
      // its photo (og-bild.png shows the logo instead): counted for the photo it is built from
      for (const bild of metaWert(seite.text ?? '', 'og:image').filter((u) => u.includes('/_astro/'))) {
        const name = quellname(bild);
        for (const alt of metaWert(seite.text ?? '', 'og:image:alt'))
          vorschau.set(name, (vorschau.get(name) ?? new Set()).add(alt));
      }
    }
    const fotos = readdirSync(FOTO_ORDNER)
      .filter((n) => /\.(?:jpe?g|png|webp|avif)$/i.test(n))
      .map((n) => n.replace(/\.[^.]+$/, ''))
      .sort();
    expect(fotos, 'die sieben Fotos des Auftrags liegen in src/assets/bilder').toEqual(
      expect.arrayContaining(FOTOS_OHNE_FEUERSTAHL),
    );
    // since 28 December 2026 one photo is only the preview image of the articles on using a rod (docs/bildnachweise.md)
    expect(
      fotos.filter((f) => !alts.has(f)),
      'Fotos, die auf keiner Seite stehen',
    ).toEqual([NUR_VORSCHAU]);
    expect(vorschau.has(NUR_VORSCHAU), `${NUR_VORSCHAU} ist ein Vorschaubild`).toBe(true);
    const werkzeug = FOTOS_OHNE_FEUERSTAHL.flatMap((f) => [
      ...[...(alts.get(f) ?? [])].filter((alt) => WERKZEUG.test(alt)).map((alt) => `${f}: ${alt}`),
      ...[...(vorschau.get(f) ?? [])].filter((alt) => WERKZEUG.test(alt)).map((alt) => `${f} og:image:alt: ${alt}`),
    ]);
    expect(
      FOTOS_OHNE_FEUERSTAHL.filter((f) => vorschau.has(f)).length,
      'Vorschaubilder aus Titelbildern der sieben Fotos',
    ).toBeGreaterThan(0);
    expect(werkzeug, 'Alt-Texte, die ein Werkzeug nennen, das nicht im Bild ist').toEqual([]);
  });

  test('every image comes from /_astro/ of the own address, every photo has an alt text, outside the text as AVIF and WebP; no image file carries EXIF or XMP', async ({
    crawl,
    request,
    baseURL,
  }) => {
    const site = siteAdresse(crawl);
    const funde: string[] = [];
    /** Image files to fetch: address on the test server -> where it was found. */
    const alle = new Map<string, string>();
    const merke = (url: URL, von: string) => (alle.has(url.href) ? undefined : alle.set(url.href, von));
    for (const seite of htmlSeiten(crawl)) {
      const html = seite.text ?? '';
      const p = ohneBasisPfad(seite.url, baseURL!) || '/';
      // every img and source of the page, the logo included: own address, under /_astro/
      for (const t of tags(html, ['img', 'source'])) {
        for (const a of adressen(t.attr)) {
          const u = eigeneAdresse(a, seite, site);
          if (!u) funde.push(`${p}: ${t.name} von fremder Adresse ${a}`);
          else if (!ohneBasisPfad(u.href, baseURL!).startsWith('_astro/'))
            funde.push(`${p}: ${t.name} nicht unter /_astro/: ${a}`);
          else merke(u, p);
        }
      }
      // every photo has an alt text (the logo in the header and the band of the drawing are decorative)
      for (const t of tags(ohneBand(ohneLogo(html)), ['img'])) {
        if (!(t.attr.alt ?? '').trim()) funde.push(`${p}: Foto ohne Alt-Text: ${t.attr.src}`);
      }
      // photos outside the article text: picture with AVIF and WebP in several widths (also the title photo of an
      // article between its two div.prose, and everything after the text)
      const ohneText = ohneProsa(ohneKopf(html));
      for (const bild of elemente(ohneText, 'picture')) {
        const avif = tags(bild.inhalt, ['source']).filter((q) => q.attr.type === 'image/avif');
        const [img] = tags(bild.inhalt, ['img']);
        const avifBreiten = avif.flatMap((q) => kandidaten(q.attr.srcset)).filter((k) => /\.avif$/.test(k.url));
        const webpBreiten = kandidaten(img?.attr.srcset).filter((k) => /\.webp$/.test(k.url));
        if (avifBreiten.length < 2 || webpBreiten.length < 2) {
          funde.push(`${p}: Foto ${img?.attr.src}: ${avifBreiten.length} AVIF, ${webpBreiten.length} WebP`);
        }
      }
      if (tags(ohneText, ['img']).length !== elemente(ohneText, 'picture').length)
        funde.push(`${p}: Foto außerhalb von picture`);
      // preview image, icons and images in JSON-LD
      for (const a of [
        ...metaWert(html, 'og:image'),
        ...tags(html.split(/<\/head>/i)[0], ['link'])
          .filter((t) => /icon/i.test(t.attr.rel ?? ''))
          .map((t) => t.attr.href),
        ...jsonLd(html).flatMap((k) => [ldBild(k.image), ldBild(k.logo)]),
      ]) {
        if (!a) continue;
        const u = eigeneAdresse(a, seite, site);
        if (!u) funde.push(`${p}: Bild von fremder Adresse ${a}`);
        else merke(u, p);
      }
    }
    // images in the Markdown versions
    for (const md of crawl.abrufe.filter((a) => pfad(a.url).endsWith('.md'))) {
      for (const m of (md.text ?? '').matchAll(/!\[[^\]]*\]\(\s*<?([^)\s>]+)/g)) {
        const u = eigeneAdresse(m[1], md, site);
        if (!u) funde.push(`${pfad(md.url)}: Bild von fremder Adresse ${m[1]}`);
        else merke(u, pfad(md.url));
      }
    }

    // every file: delivered, of the format it is sent as, without EXIF or XMP; an SVG (logo, charts) is an SVG document
    // under a name ending in .svg, a drawing of its own (no script, nothing from another server or file) without a
    // metadata block
    const formate = new Set<string>();
    await Promise.all(
      [...alle].map(async ([url, von]) => {
        const datei = await holen(request, url);
        const name = `${new URL(url).pathname} (von ${von})`;
        const format = bildformat(datei.bytes);
        if (datei.status !== 200 || !format) return funde.push(`${name}: ${datei.status} ${datei.typ}, kein Bild`);
        formate.add(format);
        if (SVG.test(new URL(url).pathname) !== (format === 'svg'))
          funde.push(`${name}: Endung passt nicht zu ${format}`);
        if (!MIME[format].some((m) => datei.typ.startsWith(m)))
          funde.push(`${name}: als ${datei.typ} ausgeliefert, ist ${format}`);
        if (format === 'svg') for (const f of svgFunde(datei.bytes.toString('utf8'))) funde.push(`${name}: ${f}`);
        const meta = metadaten(datei.bytes);
        if (meta.length > 0) funde.push(`${name}: enthält ${meta.join(', ')}`);
      }),
    );
    expect(alle.size, 'Bilddateien').toBeGreaterThan(20);
    expect([...formate].sort(), 'Formate').toEqual(
      expect.arrayContaining(['avif', 'ico', 'jpeg', 'png', 'svg', 'webp']),
    );
    expect(funde).toEqual([]);
  });
});

// --- (7) in the browser -------------------------------------------------------------------------------------------------

/** Holds back every image file of /_astro/ until released; afterwards they load normally. */
async function bilderZurueckhalten(page: Page) {
  const gehalten: Route[] = [];
  const urls: string[] = [];
  let frei = false;
  await page.route(/\/_astro\/[^/?#]+\.(?:avif|webp|jpe?g|png|svg)(?:[?#]|$)/, (route) => {
    if (frei) return route.continue();
    urls.push(route.request().url());
    gehalten.push(route);
  });
  return {
    urls,
    freigeben: async () => {
      frei = true;
      await Promise.all(gehalten.splice(0).map((r) => r.continue()));
    },
  };
}

type Box = { x: number; y: number; breite: number; hoehe: number };
interface Lage {
  boxen: Record<string, Box>;
  /** Images of the measurement that are loaded (complete with a natural size). */
  geladen: string[];
  /** Size the logo has to have: width and height of the source that applies (dark), if it sets them, or of the img. */
  logoSoll: { breite: number; hoehe: number };
  /** Candidates of the logo version that applies, and the file the browser took. */
  logoKandidaten: string[];
  logoDatei: string;
  /** Natural and shown proportions of the photos, once loaded. */
  verhaeltnisse: Record<string, { natuerlich: number; gezeigt: number }>;
}

/** Boxes (in the document, not the viewport) of the header, logo and photos and of what follows them. */
function vermessen(page: Page): Promise<Lage> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
    const box = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      return { x: r.left + scrollX, y: r.top + scrollY, breite: r.width, hoehe: r.height };
    };
    const boxen: Record<string, Box> = {};
    const geladen: string[] = [];
    const verhaeltnisse: Lage['verhaeltnisse'] = {};
    const bild = (name: string, img: HTMLImageElement | null, folgend?: Element | null) => {
      if (!img) return;
      boxen[name] = box(img);
      if (folgend) boxen[`${name}, danach`] = box(folgend);
      if (img.complete && img.naturalWidth > 0) {
        geladen.push(name);
        const r = img.getBoundingClientRect();
        verhaeltnisse[name] = { natuerlich: img.naturalWidth / img.naturalHeight, gezeigt: r.width / r.height };
      }
    };
    for (const [name, sel] of [
      ['Kopfzeile', '.site-header'],
      ['Seitenname', '.site-name span'],
      ['Navigation', '.site-nav'],
      ['Hauptteil', 'main'],
    ]) {
      const el = document.querySelector(sel);
      if (el) boxen[name] = box(el);
    }
    const logo = document.querySelector<HTMLImageElement>('.site-logo img');
    bild('Logo', logo);
    const titel = document.querySelector<HTMLImageElement>('img.titelbild');
    // what follows the title photo: the next element after its picture (the rest of the text behind „Kurz gesagt“),
    // or, at the end of the article header, the first element of the text
    bild('Titelbild', titel, titel?.closest('picture')?.nextElementSibling ?? document.querySelector('.prose > *'));
    document.querySelectorAll<HTMLImageElement>('.prose img').forEach((img, n) => {
      const block = img.closest('.prose > *');
      bild(`Bild ${n + 1} im Text`, img, block?.nextElementSibling);
    });

    // the logo version that applies: the first dark source if the colour scheme is dark, else the img
    const quellen = [...(logo?.parentElement?.querySelectorAll('source') ?? [])];
    const dunkel = quellen.filter((q) => q.media && matchMedia(q.media).matches);
    // a source without its own width and height takes those of the img (same viewBox, bilddateien.test.ts)
    const soll = dunkel[0]?.hasAttribute('width') ? dunkel[0] : logo;
    const absolut = (s: string) => new URL(s, location.href).href;
    const liste = (srcset: string | null) =>
      (srcset ?? '')
        .split(',')
        .map((k) => k.trim().split(/\s+/)[0])
        .filter(Boolean)
        .map(absolut);
    const logoKandidaten =
      dunkel.length > 0
        ? dunkel.flatMap((q) => liste(q.getAttribute('srcset')))
        : [
            ...quellen.filter((q) => !q.media).flatMap((q) => liste(q.getAttribute('srcset'))),
            ...liste(logo?.getAttribute('srcset') ?? null),
            ...(logo?.getAttribute('src') ? [absolut(logo.getAttribute('src')!)] : []),
          ];
    return {
      boxen,
      geladen,
      logoSoll: { breite: Number(soll?.getAttribute('width')), hoehe: Number(soll?.getAttribute('height')) },
      logoKandidaten,
      logoDatei: logo?.currentSrc ?? '',
      verhaeltnisse,
    };
  });
}

/**
 * The photo of a start page loads as its place on the first screen (as loaded, not scrolled) asks: below the first
 * screen loading="lazy" and no high fetch priority; on the first screen (its top edge above the bottom of the viewport)
 * loading="eager" with fetchpriority="high", like a photo that Foto.astro marks as `oben`. Both cases are checked, none
 * is skipped: whichever the layout gives at this viewport.
 */
async function startfotoLaedtSpaet(page: Page) {
  const foto = page.locator('main picture img[src*="/modelle-uebersicht."]');
  await expect(foto, 'Foto der Startseite').toHaveCount(1);
  const m = await foto.evaluate((img) => ({
    oben: img.getBoundingClientRect().top + scrollY,
    schirm: innerHeight,
    loading: img.getAttribute('loading'),
    prioritaet: img.getAttribute('fetchpriority'),
  }));
  const unten = m.oben >= m.schirm;
  expect(
    { loading: m.loading, prioritaet: m.prioritaet },
    `Foto der Startseite ${unten ? 'unter dem' : 'auf dem'} ersten Bildschirm (oben ${m.oben} px, Bildschirm ${m.schirm} px)`,
  ).toEqual(unten ? { loading: 'lazy', prioritaet: null } : { loading: 'eager', prioritaet: 'high' });
}

/** Height of the logo in the header: 64 px, from 48rem (768 px at the default font size) 96 px. */
const LOGO = { schmal: 64, breit: 96, grenze: 768 };
const logoHoehe = (breite: number) => (breite >= LOGO.grenze ? LOGO.breit : LOGO.schmal);

/** The article for the browser check: the first one with a title image and an image in the text (else with either). */
const ARTIKEL_IM_BROWSER =
  ARTIKEL.find((a) => a.titelbild && a.bilder.length > 0) ?? ARTIKEL.find((a) => a.titelbild || a.bilder.length > 0);
/**
 * The article runs in both projects (light logo and narrow photos, dark logo and wide photos); the English start page
 * adds only the English header, the same logo with another name, so it runs in one (EIN_PROJEKT).
 */
/**
 * An article whose title photo stands between „Kurz gesagt“ and the rest of the text (the first one, if that is not
 * already ARTIKEL_IM_BROWSER): the rest of the text must not move when the photo arrives. The logo is the same as in the
 * other article, so it runs in one project, the narrow one, where the photo is part of the text column.
 */
const ARTIKEL_KURZ_GESAGT = ARTIKEL.find((a) => a.fotoNachKurzGesagt);
/** The charts (SVG) among the images in the text of an article. */
const grafiken = (a: Artikelquelle) => a.bilder.filter((b) => SVG.test(b.pfad));
/**
 * An article with a title image and a chart (SVG) in its text, if ARTIKEL_IM_BROWSER has none (since 1 January 2027 that
 * is the article on using a rod, with photos in its text; the first with a chart is feuerstahl-worauf-achten, its two
 * charts): a chart must keep its place too. The same logo again, so one project, the narrow one, like the article above.
 */
const ARTIKEL_MIT_GRAFIK =
  ARTIKEL_IM_BROWSER && grafiken(ARTIKEL_IM_BROWSER).length > 0
    ? undefined
    : ARTIKEL.find((a) => a.titelbild && grafiken(a).length > 0);
const IM_BROWSER: { ziel: string; details: { tag?: string } }[] = [
  ...(ARTIKEL_IM_BROWSER ? [{ ziel: ARTIKEL_IM_BROWSER.pfad, details: {} }] : []),
  // each further article once, in the narrow project, unless it is already above
  ...[ARTIKEL_KURZ_GESAGT, ARTIKEL_MIT_GRAFIK]
    .filter((a, n, alle): a is Artikelquelle => a !== undefined && a !== ARTIKEL_IM_BROWSER && alle.indexOf(a) === n)
    .map((a) => ({ ziel: a.pfad, details: EIN_PROJEKT.de })),
  { ziel: STARTSEITEN.en, details: EIN_PROJEKT.en },
];

test.describe('Logo and photos keep their place while loading', () => {
  for (const { ziel, details } of IM_BROWSER) {
    test(`${ziel}: header, logo and photos do not move or resize when the images arrive`, details, async ({ page }) => {
      const halter = await bilderZurueckhalten(page);
      await page.goto(ziel, { waitUntil: 'domcontentloaded' });
      if (ziel === STARTSEITEN.en) await startfotoLaedtSpaet(page);
      await page.waitForFunction(() =>
        [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].every((l) => l.sheet !== null),
      );
      if (FERRO_ROD_GUIDES[ziel]) {
        // Open the troubleshooting details so their lazy images can be measured with the other article images.
        await page.locator('.fs-hilfe-praxis details').evaluateAll((details: HTMLDetailsElement[]) => {
          for (const detail of details) detail.open = true;
        });
      }
      // An image in a folded block of the text (the names chart of the buying article since 2 January 2027) asks for its
      // file only when the block is open: open those blocks, so it is measured with the other images of the text.
      await page.locator('.prose details:has(img)').evaluateAll((details: HTMLDetailsElement[]) => {
        for (const detail of details) detail.open = true;
      });
      // the images in the text load lazily: bring them near the viewport so they ask for their files (held back too)
      const imText = page.locator('.prose img');
      for (let n = 0; n < (await imText.count()); n++) await imText.nth(n).scrollIntoViewIfNeeded();
      const erwartet = await page.evaluate(
        () => [...document.querySelectorAll<HTMLImageElement>('.site-logo img, img.titelbild, .prose img')].length,
      );
      await expect.poll(() => halter.urls.length, 'zurückgehaltene Bildanfragen').toBeGreaterThanOrEqual(erwartet);

      const vorher = await vermessen(page);
      expect(vorher.geladen, 'vor der Freigabe ist kein Bild geladen').toEqual([]);
      if (ARTIKEL_MIT_GRAFIK && ziel === ARTIKEL_MIT_GRAFIK.pfad) {
        // control: its charts are among the images of the text that are measured
        const svg = await page
          .locator('.prose img')
          .evaluateAll((imgs) => imgs.filter((i) => /\.svg(?:[?#]|$)/i.test(i.getAttribute('src') ?? '')).length);
        expect(svg, 'Diagramme im Text').toBe(grafiken(ARTIKEL_MIT_GRAFIK).length);
        expect(
          Object.keys(vorher.boxen).filter((k) => / im Text$/.test(k)).length,
          'Bilder im Text vermessen',
        ).toBeGreaterThanOrEqual(svg);
      }
      expect(Object.keys(vorher.boxen)).toEqual(expect.arrayContaining(['Kopfzeile', 'Seitenname', 'Logo']));
      if (ziel !== STARTSEITEN.en)
        expect(Object.keys(vorher.boxen)).toEqual(expect.arrayContaining(['Titelbild', 'Titelbild, danach']));

      await halter.freigeben();
      await page.waitForFunction(() =>
        [...document.querySelectorAll<HTMLImageElement>('.site-logo img, img.titelbild, .prose img')].every(
          (i) => i.complete && i.naturalWidth > 0,
        ),
      );
      const nachher = await vermessen(page);

      const verschoben = Object.entries(vorher.boxen).flatMap(([name, v]) => {
        const n = nachher.boxen[name];
        const abweichung = n
          ? Math.max(...(['x', 'y', 'breite', 'hoehe'] as const).map((k) => Math.abs(n[k] - v[k])))
          : Infinity;
        return abweichung > 1 ? [`${name}: ${JSON.stringify(v)} -> ${JSON.stringify(n)}`] : [];
      });
      expect(verschoben, 'beim Laden verschoben oder in der Größe geändert').toEqual([]);

      // the logo has the fixed height of the screen width and the proportions of its version (width and height),
      // before and after; the browser took a file of that version
      const hoehe = logoHoehe(page.viewportSize()!.width);
      for (const [wann, lage] of [
        ['vorher', vorher],
        ['nachher', nachher],
      ] as const) {
        expect(lage.logoSoll.hoehe, 'Logo: height').toBeGreaterThan(0);
        const breite = (hoehe * lage.logoSoll.breite) / lage.logoSoll.hoehe;
        expect(Math.abs(lage.boxen.Logo.breite - breite), `Logo ${wann}: Breite`).toBeLessThanOrEqual(1);
        expect(Math.abs(lage.boxen.Logo.hoehe - hoehe), `Logo ${wann}: Höhe`).toBeLessThanOrEqual(1);
      }
      expect(nachher.logoKandidaten, 'Logo: Datei der passenden Fassung').toContain(nachher.logoDatei);

      // the photos are shown in their own proportions
      for (const [name, { natuerlich, gezeigt }] of Object.entries(nachher.verhaeltnisse)) {
        if (name === 'Logo') continue;
        expect(Math.abs(gezeigt / natuerlich - 1), `${name}: verzerrt`).toBeLessThan(0.01);
      }
    });
  }
});

test(
  'logo in the header: 64 px high with the name beside it below 48rem, 96 px with the name centred below it from 48rem, width in the proportions of width and height',
  EIN_PROJEKT.de,
  async ({ page }) => {
    await page.setViewportSize({ width: LOGO.grenze - 1, height: 800 });
    await page.goto(STARTSEITEN.de);
    await startfotoLaedtSpaet(page);
    const funde: string[] = [];
    for (const breite of [LOGO.grenze - 1, LOGO.grenze]) {
      await page.setViewportSize({ width: breite, height: 800 });
      const hoehe = logoHoehe(breite);
      // the header resizes when the media query flips: wait for the height, then compare the width
      await expect
        .poll(() => page.locator('.site-logo img').evaluate((i) => i.getBoundingClientRect().height), `${breite} px`)
        .toBeCloseTo(hoehe, 0);
      const m = await page.locator('.site-logo img').evaluate((i) => {
        const r = i.getBoundingClientRect();
        const n = document.querySelector('.site-name span')?.getBoundingClientRect();
        return {
          box: r.width,
          breite: Number(i.getAttribute('width')),
          hoehe: Number(i.getAttribute('height')),
          logo: { links: r.left, rechts: r.right, oben: r.top, unten: r.bottom },
          name: n ? { links: n.left, rechts: n.right, oben: n.top, unten: n.bottom } : null,
        };
      });
      const soll = (hoehe * m.breite) / m.hoehe;
      if (!(m.hoehe > 0) || Math.abs(m.box - soll) > 1) funde.push(`${breite} px: Breite ${m.box} statt ${soll}`);
      // the site name: from 48rem below the logo and centred to it, below 48rem beside it in the same line
      const { logo, name } = m;
      if (!name) {
        funde.push(`${breite} px: kein Seitenname (.site-name span)`);
      } else if (breite >= LOGO.grenze) {
        if (name.oben < logo.unten - 0.5)
          funde.push(`${breite} px: Name nicht unter dem Logo (Name oben ${name.oben}, Logo unten ${logo.unten})`);
        const versatz = (name.links + name.rechts) / 2 - (logo.links + logo.rechts) / 2;
        if (Math.abs(versatz) > 3) funde.push(`${breite} px: Name ${versatz} px neben der Mitte des Logos`);
      } else {
        const mitte = (name.oben + name.unten) / 2;
        if (name.links < logo.rechts - 0.5)
          funde.push(
            `${breite} px: Name nicht rechts neben dem Logo (Name links ${name.links}, Logo rechts ${logo.rechts})`,
          );
        if (mitte < logo.oben || mitte > logo.unten)
          funde.push(
            `${breite} px: Name nicht in der Zeile des Logos (Mitte ${mitte}, Logo ${logo.oben}–${logo.unten})`,
          );
      }
    }
    expect(funde).toEqual([]);
  },
);

test(
  'logo on a dark device: the dark SVG on screen, the print logo hidden but already loaded; in print the light SVG instead',
  { tag: NUR_DESKTOP_DUNKEL },
  async ({ page }) => {
    await page.emulateMedia({ media: 'screen', colorScheme: 'dark' });
    await page.goto(STARTSEITEN.de);
    const logos = () =>
      page.evaluate(() => {
        const zustand = (img: HTMLImageElement | null) => {
          if (!img) return undefined;
          const r = img.getBoundingClientRect();
          const bild = img.closest('picture') ?? img;
          return {
            datei: img.currentSrc,
            geladen: img.complete && img.naturalWidth > 0,
            sichtbar: getComputedStyle(bild).display !== 'none' && r.width > 0 && r.height > 0,
            breite: r.width,
            hoehe: r.height,
          };
        };
        const absolut = (s: string | null | undefined) => (s ? new URL(s, location.href).href : '');
        const img = document.querySelector<HTMLImageElement>('.site-name picture.site-logo img');
        return {
          bildschirm: zustand(img),
          druck: zustand(document.querySelector<HTMLImageElement>('.site-name img.logo-druck')),
          dunkel: absolut(img?.parentElement?.querySelector('source[media]')?.getAttribute('srcset')?.trim()),
          hell: absolut(img?.getAttribute('src')),
        };
      });
    // both files have arrived before anything is printed (Chromium would fetch the light one too late for the print)
    await page.waitForFunction(() =>
      [...document.querySelectorAll<HTMLImageElement>('.site-name img')].every((i) => i.complete && i.naturalWidth > 0),
    );
    const bildschirm = await logos();
    expect(bildschirm.dunkel, 'dunkle Quelle').toMatch(/\.svg$/);
    expect(bildschirm.hell, 'helles img').toMatch(/\.svg$/);
    expect(bildschirm.dunkel).not.toBe(bildschirm.hell);
    expect(bildschirm.bildschirm, 'Bildschirm: Logo im picture').toMatchObject({
      datei: bildschirm.dunkel,
      geladen: true,
      sichtbar: true,
    });
    expect(bildschirm.druck, 'Bildschirm: Drucklogo').toMatchObject({
      datei: bildschirm.hell,
      geladen: true,
      sichtbar: false,
    });

    await page.emulateMedia({ media: 'print', colorScheme: 'dark' });
    await expect.poll(async () => (await logos()).druck?.sichtbar, 'Druck: Drucklogo sichtbar').toBe(true);
    const druck = await logos();
    expect(druck.bildschirm?.sichtbar, 'Druck: Logo im picture (dunkel) ausgeblendet').toBe(false);
    expect(druck.druck, 'Druck: Drucklogo').toMatchObject({ datei: druck.hell, geladen: true });
    // as high as the screen logo at this width, in the proportions of its width and height
    const hoehe = logoHoehe(page.viewportSize()!.width);
    const [b, h] = await page
      .locator('.site-name img.logo-druck')
      .evaluate((i) => [Number(i.getAttribute('width')), Number(i.getAttribute('height'))]);
    expect(Math.abs(druck.druck!.hoehe - hoehe), 'Druck: Höhe').toBeLessThanOrEqual(1);
    expect(Math.abs(druck.druck!.breite - (hoehe * b) / h), 'Druck: Breite').toBeLessThanOrEqual(1);
  },
);
