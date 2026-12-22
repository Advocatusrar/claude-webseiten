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
  | 'start'
  | 'vergleichstest'
  | 'testmethode'
  | 'rechner'
  | 'setFinder'
  | 'blog'
  | 'ueberMich'
  | 'nachFeuerkurs'
  | 'unnuetzesWissen'
  | 'kontakt'
  | 'impressum'
  | 'datenschutz'
  | 'llms';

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
  testmethode: { de: pfade.testmethode, en: pfadeEn.testmethode },
  rechner: { de: pfade.rechner, en: pfadeEn.rechner },
  setFinder: { de: pfade.setFinder, en: pfadeEn.setFinder },
  blog: { de: pfade.blog, en: pfadeEn.blog },
  ueberMich: { de: pfade.ueberMich, en: pfadeEn.ueberMich },
  nachFeuerkurs: { de: pfade.nachFeuerkurs, en: pfadeEn.nachFeuerkurs },
  kontakt: { de: pfade.kontakt, en: pfadeEn.kontakt },
  impressum: { de: pfade.impressum, en: pfadeEn.impressum },
  datenschutz: { de: pfade.datenschutz, en: pfadeEn.datenschutz },
  // German only for now: no English path, so no switcher, hreflang or English navigation entry; links from English
  // pages would show "(coming soon)" (like llms.txt).
  unnuetzesWissen: { de: pfade.unnuetzesWissen },
  llms: { de: 'llms.txt' },
};

/**
 * Page pairs that are not named in SEITEN because they come from the content collections: an
 * article and its English translation, a target group page and its English page. One entry per
 * pair, path per language without base. src/lib/artikelpaare.ts derives them from the collections
 * (the English article names its German original, the target groups from ZIELGRUPPEN_EN); the
 * pure functions below take them as an argument, so unit tests can use synthetic data.
 */
export interface WeitereSeiten {
  paare: readonly Record<Sprache, string>[];
}

/** No further pairs: only the named pages of SEITEN. */
export const KEINE_WEITEREN: WeitereSeiten = { paare: [] };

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
 * All language versions of the page at `pfadOhneBasis`, if it exists in more than one language: a
 * named page of SEITEN or a pair of `weitere` (articles, target groups).
 * Entries with an anchor in the table are no pages of their own and never match.
 */
export function seitenpaar(
  pfadOhneBasis: string,
  weitere: WeitereSeiten = KEINE_WEITEREN,
): Record<Sprache, string> | undefined {
  const p = normiert(pfadOhneBasis);
  const kandidaten = [...Object.values(SEITEN), ...weitere.paare];
  for (const pfadeJeSprache of kandidaten) {
    const werte = SPRACH_IDS.map((s) => pfadeJeSprache[s]);
    if (werte.some((w) => w === undefined || w.includes('#'))) continue;
    if (werte.includes(p)) return pfadeJeSprache as Record<Sprache, string>;
  }
  return undefined;
}

/** The counterpart of a page in the other language(s), or an empty list without counterpart. */
export function gegenstuecke(
  pfadOhneBasis: string,
  weitere: WeitereSeiten = KEINE_WEITEREN,
): { sprache: Sprache; pfad: string }[] {
  const paar = seitenpaar(pfadOhneBasis, weitere);
  if (!paar) return [];
  const eigene = spracheVon(pfadOhneBasis);
  return SPRACH_IDS.filter((s) => s !== eigene).map((s) => ({ sprache: s, pfad: paar[s] }));
}

/**
 * True if `pfadOhneBasis` lies in the area of a non-default language (e.g. en/...) but is no
 * published page or file there. Used to turn links to pages that are not translated yet into
 * text with "(coming soon)". Paths of the default language are never reported here. The Markdown
 * version of an article (en/blog/<slug>.md) exists exactly when its page does.
 */
export function fehltInSprache(pfadOhneBasis: string, weitere: WeitereSeiten = KEINE_WEITEREN): boolean {
  const p = normiert(pfadOhneBasis);
  const sprache = spracheVon(p);
  if (sprache === STANDARDSPRACHE) return false;
  const seite = p.endsWith('.md') ? `${p.slice(0, -'.md'.length)}/` : p;
  const vorhanden = (pfad: string | undefined) => pfad !== undefined && normiert(pfad) === seite;
  return !(
    Object.values(SEITEN).some((s) => vorhanden(s[sprache])) || weitere.paare.some((s) => vorhanden(s[sprache]))
  );
}

/**
 * Languages that have an RSS feed, each with its own feed of the articles in that language. The
 * single source for the feed endpoints (src/pages/rss.xml.ts, src/pages/en/rss.xml.ts), the <link
 * rel="alternate"> in the head (Base.astro) and the visible link (FeedLink.astro). check-site
 * finds the feed announced in the page heads.
 */
export const FEED_SPRACHEN: readonly Sprache[] = ['de', 'en'];

export function hatFeed(sprache: Sprache): boolean {
  return FEED_SPRACHEN.includes(sprache);
}

/** Path of the RSS feed of a language (without base): rss.xml, en/rss.xml. */
export function feedPfad(sprache: Sprache): string {
  return `${SPRACHEN[sprache].praefix}rss.xml`;
}
