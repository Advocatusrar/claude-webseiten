// Languages of the site and the pairs of pages that exist in both (docs/spec-englisch.md).
// German lives at the root, British English under /en/. Pure functions on paths without base
// (as ohneBasis() returns them), so components, endpoints and unit tests can share them.
//
// Astro's built-in i18n routing is not used: it cannot translate slugs (/impressum/ is
// /en/legal-notice/), knows nothing about pages without a counterpart (no hreflang, no switcher
// there), and its sitemap option would write alternates for identical paths only. What is left,
// the language from the path prefix, is one line here.
import { SITE, SITE_EN } from '../site';
import { ohneBasis, pfade, pfadeEn, pfadNormiert } from './url';

export type Sprache = 'de' | 'en';

export const STANDARDSPRACHE = 'de' satisfies Sprache;

export interface SprachInfo {
  /** Value of <html lang>, e.g. 'de-DE'. */
  code: string;
  /** Value of hreflang on alternates and links, e.g. 'de'. */
  hreflang: string;
  /** Value of og:locale, e.g. 'de_DE'. */
  ogLocale: string;
  /** Path prefix without base, '' for the default language. */
  praefix: string;
  /** Short label in the language switcher. */
  kurz: string;
  /** Name of the language in that language (switcher, screen readers). */
  name: string;
  /** Name, claim and language of the site on pages in this language. */
  seite: { name: string; claim: string; sprache: string };
}

export const SPRACHEN: Record<Sprache, SprachInfo> = {
  de: {
    code: SITE.sprache,
    hreflang: 'de',
    ogLocale: 'de_DE',
    praefix: '',
    kurz: 'DE',
    name: 'Deutsch',
    seite: SITE,
  },
  en: {
    code: SITE_EN.sprache,
    hreflang: 'en',
    ogLocale: 'en_GB',
    praefix: 'en/',
    kurz: 'EN',
    name: 'English',
    seite: SITE_EN,
  },
};

export const SPRACH_IDS = Object.keys(SPRACHEN) as Sprache[];

/** Pages addressed by name in navigation, footer and links. Every page has a path in the default language. */
export type SeitenName =
  'start' | 'vergleichstest' | 'rechner' | 'blog' | 'ueberMich' | 'kontakt' | 'impressum' | 'datenschutz' | 'llms';

/**
 * The central table of page pairs: path of each page per language (without base). A page has a
 * path in a language only once it is published there (spec item 10). Adding the English path of a
 * page here makes its switcher, hreflang alternates, navigation entry and every link to it on
 * English pages appear; until then links to it show "(coming soon)" or are left out.
 */
export type SeitenPfade = Record<typeof STANDARDSPRACHE, string> & Partial<Record<Sprache, string>>;

export const SEITEN: Record<SeitenName, SeitenPfade> = {
  start: { de: pfade.start, en: pfadeEn.start },
  vergleichstest: { de: pfade.vergleichstest, en: pfadeEn.vergleichstest },
  rechner: { de: pfade.rechner, en: pfadeEn.rechner },
  blog: { de: pfade.blog },
  ueberMich: { de: pfade.ueberMich, en: pfadeEn.ueberMich },
  kontakt: { de: pfade.kontakt, en: pfadeEn.kontakt },
  impressum: { de: pfade.impressum, en: pfadeEn.impressum },
  datenschutz: { de: pfade.datenschutz, en: pfadeEn.datenschutz },
  llms: { de: 'llms.txt' },
};

/** Path of a page in a language, or undefined if the page does not exist in it (yet). */
export function seitenPfad(seite: SeitenName, sprache: Sprache): string | undefined {
  return SEITEN[seite][sprache];
}

/** Language of a page from its path without base: everything under en/ is English. */
export function spracheVon(pfadOhneBasis: string): Sprache {
  const p = pfadOhneBasis.replace(/^\/+/, '');
  for (const s of SPRACH_IDS) {
    const praefix = SPRACHEN[s].praefix;
    if (praefix && (p === praefix.slice(0, -1) || p.startsWith(praefix))) return s;
  }
  return STANDARDSPRACHE;
}

/** Language of the page at `pathname` (as Astro.url.pathname, base path still included). */
export function spracheVonUrl(pathname: string): Sprache {
  return spracheVon(ohneBasis(pathname));
}

/** Path without anchor and with a trailing slash for pages (files such as llms.txt stay as they are). */
function normiert(pfad: string): string {
  return pfadNormiert(pfad.replace(/#.*$/, ''));
}

/**
 * All language versions of the page at `pfadOhneBasis`, if it exists in more than one language.
 * Pages with an anchor in the table (rechner) are no pages of their own and never match.
 */
export function seitenpaar(pfadOhneBasis: string): Record<Sprache, string> | undefined {
  const p = normiert(pfadOhneBasis);
  for (const pfadeJeSprache of Object.values(SEITEN)) {
    const werte = SPRACH_IDS.map((s) => pfadeJeSprache[s]);
    if (werte.some((w) => w === undefined || w.includes('#'))) continue;
    if (werte.includes(p)) return pfadeJeSprache as Record<Sprache, string>;
  }
  return undefined;
}

/** The counterpart of a page in the other language(s), or an empty list without counterpart. */
export function gegenstuecke(pfadOhneBasis: string): { sprache: Sprache; pfad: string }[] {
  const paar = seitenpaar(pfadOhneBasis);
  if (!paar) return [];
  const eigene = spracheVon(pfadOhneBasis);
  return SPRACH_IDS.filter((s) => s !== eigene).map((s) => ({ sprache: s, pfad: paar[s] }));
}

/**
 * True if `pfadOhneBasis` lies in the area of a non-default language (e.g. en/...) but is no
 * published page or file there. Used to turn links to pages that are not translated yet into
 * text with "(coming soon)". Paths of the default language are never reported here.
 */
export function fehltInSprache(pfadOhneBasis: string): boolean {
  const p = normiert(pfadOhneBasis);
  const sprache = spracheVon(p);
  if (sprache === STANDARDSPRACHE) return false;
  return !Object.values(SEITEN).some((s) => s[sprache] !== undefined && normiert(s[sprache]!) === p);
}

/**
 * Languages that have an RSS feed. The single source for the feed endpoints, the <link
 * rel="alternate"> in the head (Base.astro) and the visible link (FeedLink.astro). English has
 * none: it appears only once English articles and the English blog overview exist
 * (docs/spec-englisch.md, item 10). To start it: add 'en' here, add src/pages/en/rss.xml.ts
 * (a copy of src/pages/rss.xml.ts with 'en'), add the English blog path to SEITEN, give
 * feedFuerSprache (src/lib/feed.ts) the English articles and their paths, put <FeedLink /> on
 * the English blog overview. check-site then finds the feed announced in the page heads.
 */
export const FEED_SPRACHEN: readonly Sprache[] = ['de'];

export function hatFeed(sprache: Sprache): boolean {
  return FEED_SPRACHEN.includes(sprache);
}

/** Path of the RSS feed of a language (without base): rss.xml, en/rss.xml. */
export function feedPfad(sprache: Sprache): string {
  return `${SPRACHEN[sprache].praefix}rss.xml`;
}
