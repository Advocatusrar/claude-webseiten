// Languages and page pairs (src/lib/sprache.ts) against the approved specification
// docs/spec-englisch.md: German at the root, British English under /en/, the address table of item 2,
// pages with a counterpart only once both versions are published (item 10). Also the checks for
// German text and dates on English pages (tests/e2e/sprachen.ts) with synthetic data, and the English
// interface texts. The delivered pages are checked in tests/e2e/sprachen.spec.ts.
import { afterEach, describe, expect, it } from 'vitest';
import {
  fehltInSprache,
  gegenstuecke,
  KEINE_WEITEREN,
  SEITEN,
  seitenPfad,
  seitenpaar,
  SPRACH_IDS,
  SPRACHEN,
  spracheVon,
  STANDARDSPRACHE,
  type SeitenName,
  type WeitereSeiten,
} from '../../src/lib/sprache';
import { BASE, ohneBasis, url } from '../../src/lib/url';
import { UI } from '../../src/lib/ui';
import { THEMEN_EN, ZIELGRUPPEN_EN } from '../../src/lib/labels';
import { SITE_EN } from '../../src/site';
import { SEITENNAMEN, spracheAusPfad, STARTSEITEN } from '../e2e/hilfen';
import { fundstellenEn } from '../e2e/ich-form';
import { AUSNAHMEN, datumErwartet, deutscheStellen, nichtBritischeDaten, tags } from '../e2e/sprachen';

/** Address table of the specification (item 2) for the pages named in SEITEN, German -> English. */
const SPEZ_ADRESSEN: Record<string, string> = {
  '': 'en/',
  'vergleichstest/': 'en/comparison/',
  'testmethode/': 'en/test-method/',
  'rechner/': 'en/calculators/',
  'set-finder/': 'en/set-finder/',
  'blog/': 'en/blog/',
  'ueber-mich/': 'en/about/',
  'nach-dem-feuerkurs/': 'en/after-the-fire-lighting-course/',
  'unnuetzes-wissen/': 'en/useless-knowledge/',
  'kontakt/': 'en/contact/',
  'impressum/': 'en/legal-notice/',
  'datenschutz/': 'en/privacy/',
  'llms.txt': 'en/llms.txt',
};

const NAMEN = Object.keys(SEITEN) as SeitenName[];
const mitBeidenPfaden = NAMEN.filter((n) => SEITEN[n].en !== undefined && !SEITEN[n].de.includes('#'));

describe('languages', () => {
  it('are German as default and British English, with the codes of spec item 4', () => {
    expect(STANDARDSPRACHE).toBe('de');
    expect(SPRACH_IDS).toEqual(['de', 'en']);
    expect(SPRACHEN.de).toEqual(
      expect.objectContaining({ code: 'de-DE', hreflang: 'de', ogLocale: 'de_DE', praefix: '', kurz: 'DE' }),
    );
    expect(SPRACHEN.en).toEqual(
      expect.objectContaining({ code: 'en-GB', hreflang: 'en', ogLocale: 'en_GB', praefix: 'en/', kurz: 'EN' }),
    );
  });

  it('name the site "Funken & Stahl" in German and "Sparks & Steel" in English (spec item 5)', () => {
    expect(SPRACHEN.de.seite.name).toBe(SEITENNAMEN.de);
    expect(SPRACHEN.en.seite.name).toBe(SEITENNAMEN.en);
    expect(SITE_EN.name).toBe(SEITENNAMEN.en);
    expect(SPRACHEN.en.seite.sprache).toBe('en-GB');
  });
});

describe('SEITEN, the table of page pairs', () => {
  it('follows the address table of the specification for every English path', () => {
    for (const n of NAMEN) {
      const { de, en } = SEITEN[n];
      if (en === undefined) continue;
      const [dePfad, deAnker] = de.split('#');
      expect(SPEZ_ADRESSEN[dePfad], `${n}: ${de} steht nicht in der Adresstabelle`).toBeDefined();
      // a section (an entry with "#", none at the moment) lies on the English page of its German page
      if (deAnker === undefined) expect(en, n).toBe(SPEZ_ADRESSEN[dePfad]);
      else expect(en, n).toMatch(new RegExp(`^${SPEZ_ADRESSEN[dePfad].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}#.+`));
    }
  });

  it('has German paths outside en/ and English paths inside, all without base and leading slash', () => {
    for (const n of NAMEN) {
      const { de, en } = SEITEN[n];
      expect(spracheAusPfad(de), n).toBe('de');
      expect(de, n).not.toMatch(/^\//);
      if (en !== undefined) {
        expect(spracheAusPfad(en), n).toBe('en');
        expect(en, n).not.toMatch(/^\//);
      }
    }
  });

  it('publishes start page, legal notice and privacy policy in English (spec item 10, step 1)', () => {
    expect(seitenPfad('start', 'en')).toBe(STARTSEITEN.en);
    expect(seitenPfad('impressum', 'en')).toBe('en/legal-notice/');
    expect(seitenPfad('datenschutz', 'en')).toBe('en/privacy/');
  });
});

describe('seitenPfad', () => {
  it.each([
    ['start', 'de', ''],
    ['start', 'en', 'en/'],
    ['impressum', 'de', 'impressum/'],
    ['impressum', 'en', 'en/legal-notice/'],
    ['datenschutz', 'en', 'en/privacy/'],
    ['ueberMich', 'de', 'ueber-mich/'],
    ['ueberMich', 'en', 'en/about/'],
    ['rechner', 'de', 'rechner/'],
    ['rechner', 'en', 'en/calculators/'],
    ['setFinder', 'de', 'set-finder/'],
    ['setFinder', 'en', 'en/set-finder/'],
    ['testmethode', 'de', 'testmethode/'],
    ['testmethode', 'en', 'en/test-method/'],
    ['llms', 'de', 'llms.txt'],
  ] as const)('%s in %s is %j', (seite, sprache, erwartet) => {
    expect(seitenPfad(seite, sprache)).toBe(erwartet);
  });

  it('is undefined for pages not published in English yet', () => {
    for (const n of NAMEN) expect(seitenPfad(n, 'en'), n).toBe(SEITEN[n].en);
    expect(NAMEN.filter((n) => seitenPfad(n, 'en') === undefined).length).toBeGreaterThan(0);
  });
});

describe('spracheVon', () => {
  it.each([
    ['', 'de'],
    ['/', 'de'],
    ['impressum/', 'de'],
    ['blog/zielgruppe/outdoor/', 'de'],
    ['llms.txt', 'de'],
    ['en/', 'en'],
    ['en', 'en'],
    ['/en/', 'en'],
    ['//en/privacy/', 'en'],
    ['en/legal-notice/', 'en'],
    ['en/blog/audience/beginners/', 'en'],
    ['en/llms.txt', 'en'],
    ['en/#inhalt', 'en'],
    // only the whole first segment "en" counts
    ['english/', 'de'],
    ['enten/', 'de'],
    ['en-gb/', 'de'],
    ['en.txt', 'de'],
    ['blog/en/', 'de'],
    ['EN/', 'de'],
    // a path that still carries a base path is no path without base: not English
    ['unterordner/en/', 'de'],
  ])('%j is %s', (pfad, erwartet) => {
    expect(spracheVon(pfad)).toBe(erwartet);
  });

  it('agrees with the rule of the specification on every path of SEITEN', () => {
    for (const n of NAMEN)
      for (const p of [SEITEN[n].de, SEITEN[n].en].filter((x): x is string => x !== undefined))
        expect(spracheVon(p), p).toBe(spracheAusPfad(p));
  });

  it('works on paths from ohneBasis() for the configured base path', () => {
    expect(spracheVon(ohneBasis(`${BASE}en/legal-notice/`))).toBe('en');
    expect(spracheVon(ohneBasis(`${BASE}en`))).toBe('en');
    expect(spracheVon(ohneBasis(BASE))).toBe('de');
    for (const n of NAMEN)
      for (const p of [SEITEN[n].de, SEITEN[n].en].filter((x): x is string => x !== undefined))
        expect(spracheVon(ohneBasis(url(p).replace(/#.*$/, ''))), p).toBe(spracheAusPfad(p));
  });
});

describe('seitenpaar', () => {
  const start = { de: '', en: 'en/' };
  const impressum = { de: 'impressum/', en: 'en/legal-notice/' };
  const datenschutz = { de: 'datenschutz/', en: 'en/privacy/' };
  const kontakt = { de: 'kontakt/', en: 'en/contact/' };
  const vergleich = { de: 'vergleichstest/', en: 'en/comparison/' };
  const ueberMich = { de: 'ueber-mich/', en: 'en/about/' };
  const blog = { de: 'blog/', en: 'en/blog/' };
  const rechner = { de: 'rechner/', en: 'en/calculators/' };

  it.each([
    ['', start],
    ['/', start],
    ['en/', start],
    ['en', start],
    ['/en/', start],
    ['impressum/', impressum],
    ['impressum', impressum],
    ['/impressum/', impressum],
    ['impressum/#verantwortlich', impressum],
    ['en/legal-notice/', impressum],
    ['en/legal-notice', impressum],
    ['datenschutz/', datenschutz],
    ['en/privacy/#hosting', datenschutz],
    ['kontakt/', kontakt],
    ['en/contact/', kontakt],
    ['vergleichstest/', vergleich],
    // the short section of the old anchor belongs to the comparison page, not to the calculators page
    ['vergleichstest/#rechner', vergleich],
    ['en/comparison/', vergleich],
    ['en/comparison/#calculators', vergleich],
    ['rechner/', rechner],
    ['rechner/#rechner-alter', rechner],
    ['/rechner', rechner],
    ['en/calculators/', rechner],
    ['en/calculators/#rechner-lebensdauer', rechner],
    ['ueber-mich/', ueberMich],
    ['en/about/', ueberMich],
    ['#inhalt', start],
    // the blog overview is published in English (with its English articles, src/content/blog-en)
    ['blog/', blog],
    ['en/blog/', blog],
    ['/en/blog', blog],
  ])('%j belongs to %j', (pfad, erwartet) => {
    expect(seitenpaar(pfad)).toEqual(erwartet);
  });

  it.each([
    // published in German only
    'llms.txt',
    // articles and target groups are no named pages: without `weitere` they never pair
    'blog/feuerstahl-benutzen/',
    'en/blog/how-to-use-a-ferro-rod/',
    'en/blog/audience/beginners/',
    // unknown paths, sub-paths and paths that only resemble a page
    'gibt-es-nicht/',
    'impressum/unterseite/',
    'en/legal-notice/x/',
    'en/en/',
    'english/',
    'blog/zielgruppe/outdoor/',
    'unterordner/impressum/',
  ])('%j has no counterpart', (pfad) => {
    expect(seitenpaar(pfad)).toBeUndefined();
  });

  it('finds every pair of SEITEN from both sides, for pages also with base path through ohneBasis()', () => {
    expect(mitBeidenPfaden.length).toBeGreaterThan(0);
    for (const n of mitBeidenPfaden) {
      const paar = { de: SEITEN[n].de, en: SEITEN[n].en };
      expect(seitenpaar(paar.de), n).toEqual(paar);
      expect(seitenpaar(paar.en!), n).toEqual(paar);
      // ohneBasis() is made for page addresses (Base.astro, Sprachwahl.astro); files have no switcher
      if (!paar.de.endsWith('/') && paar.de !== '') continue;
      expect(seitenpaar(ohneBasis(url(paar.de))), n).toEqual(paar);
      expect(seitenpaar(ohneBasis(url(paar.en!))), n).toEqual(paar);
    }
  });
});

describe('gegenstuecke', () => {
  it.each([
    ['', [{ sprache: 'en', pfad: 'en/' }]],
    ['en/', [{ sprache: 'de', pfad: '' }]],
    ['impressum/', [{ sprache: 'en', pfad: 'en/legal-notice/' }]],
    ['impressum/#anker', [{ sprache: 'en', pfad: 'en/legal-notice/' }]],
    ['en/legal-notice/', [{ sprache: 'de', pfad: 'impressum/' }]],
    ['en/privacy', [{ sprache: 'de', pfad: 'datenschutz/' }]],
    ['kontakt/', [{ sprache: 'en', pfad: 'en/contact/' }]],
    ['vergleichstest/#rechner', [{ sprache: 'en', pfad: 'en/comparison/' }]],
    ['rechner/#rechner-alter', [{ sprache: 'en', pfad: 'en/calculators/' }]],
    ['en/calculators/', [{ sprache: 'de', pfad: 'rechner/' }]],
    ['gibt-es-nicht/', []],
    ['en/contact/', [{ sprache: 'de', pfad: 'kontakt/' }]],
  ])('of %j is %j', (pfad, erwartet) => {
    expect(gegenstuecke(pfad)).toEqual(erwartet);
  });

  it('names exactly the other language for every pair of SEITEN', () => {
    for (const n of mitBeidenPfaden) {
      expect(gegenstuecke(SEITEN[n].de), n).toEqual([{ sprache: 'en', pfad: SEITEN[n].en }]);
      expect(gegenstuecke(SEITEN[n].en!), n).toEqual([{ sprache: 'de', pfad: SEITEN[n].de }]);
    }
  });
});

describe('fehltInSprache', () => {
  it.each([
    // German paths are never reported, known or not
    '',
    'kontakt/',
    'vergleichstest/#rechner',
    'gibt-es-nicht/',
    'english/',
    // published English pages, with and without trailing slash, anchor or leading slash
    'en/',
    'en',
    '/en/',
    'en/legal-notice/',
    'en/legal-notice',
    'en/privacy/#hosting',
    'en/contact/',
    'en/contact',
    '/en/contact/',
    'en/comparison/',
    'en/comparison/#calculators',
    'en/calculators/',
    'en/calculators/#rechner-alter',
    'en/blog/',
    'en/blog',
  ])('%j is not missing', (pfad) => {
    expect(fehltInSprache(pfad)).toBe(false);
  });

  it.each([
    // articles and target groups exist in English only through `weitere` (src/lib/artikelpaare.ts)
    'en/blog/audience/beginners/',
    'en/blog/how-to-use-a-ferro-rod/',
    'en/blog/how-to-use-a-ferro-rod.md',
    'en/llms.txt',
    'en/gibt-es-nicht/',
    'en/legal-notice/x/',
    'en/impressum/',
    // the German address of the calculators under en/ is no page
    'en/rechner/',
  ])('%j is missing in English', (pfad) => {
    expect(fehltInSprache(pfad)).toBe(true);
  });

  it('reports no published page of SEITEN, and the spec address of every unpublished one', () => {
    for (const n of NAMEN) {
      const { de, en } = SEITEN[n];
      expect(fehltInSprache(de), n).toBe(false);
      if (en !== undefined) expect(fehltInSprache(en), n).toBe(false);
      else if (SPEZ_ADRESSEN[de] !== undefined) expect(fehltInSprache(SPEZ_ADRESSEN[de]), n).toBe(true);
    }
  });
});

// The table grows with every translated page (spec item 10). Here SEITEN gets the remaining
// addresses of the spec for the duration of a test, as a later step will add them.
describe('future page pairs', () => {
  const vorher = structuredClone(SEITEN);
  afterEach(() => {
    for (const n of NAMEN) SEITEN[n] = { ...vorher[n] };
  });

  function allesUebersetzt() {
    SEITEN.vergleichstest.en = 'en/comparison/';
    SEITEN.rechner.en = 'en/calculators/';
    SEITEN.blog.en = 'en/blog/';
    SEITEN.kontakt.en = 'en/contact/';
    SEITEN.llms.en = 'en/llms.txt';
  }

  it('turn into pairs as soon as their English path is in SEITEN', () => {
    allesUebersetzt();
    expect(seitenpaar('kontakt/')).toEqual({ de: 'kontakt/', en: 'en/contact/' });
    expect(seitenpaar('en/contact/')).toEqual({ de: 'kontakt/', en: 'en/contact/' });
    expect(gegenstuecke('en/blog/')).toEqual([{ sprache: 'de', pfad: 'blog/' }]);
    expect(seitenpaar('en/llms.txt')).toEqual({ de: 'llms.txt', en: 'en/llms.txt' });
    expect(fehltInSprache('en/contact/')).toBe(false);
    expect(fehltInSprache('en/calculators/#rechner-alter')).toBe(false);
    expect(fehltInSprache('en/blog/audience/beginners/')).toBe(true);
  });

  it('of a section (an entry with "#", as the calculators were until 6 December 2026) never stand for the page itself: the comparison page pairs with its page', () => {
    allesUebersetzt();
    SEITEN.rechner = { de: 'vergleichstest/#rechner', en: 'en/comparison/#calculators' };
    expect(fehltInSprache('en/comparison/#calculators')).toBe(false);
    const vergleich = { de: 'vergleichstest/', en: 'en/comparison/' };
    expect(seitenpaar('vergleichstest/')).toEqual(vergleich);
    expect(seitenpaar('en/comparison/')).toEqual(vergleich);
    expect(seitenpaar('vergleichstest/#rechner')).toEqual(vergleich);
    expect(gegenstuecke('en/comparison/')).toEqual([{ sprache: 'de', pfad: 'vergleichstest/' }]);
  });

  it('are reset after each test', () => {
    expect(SEITEN.llms.en).toBeUndefined();
    expect(seitenpaar('llms.txt')).toBeUndefined();
  });
});

// Articles and target group pages are not in SEITEN: src/lib/artikelpaare.ts derives their pairs from the content
// collections and passes them as `weitere` (Base.astro, Ueberschriften.astro, markdown.ts). Synthetic pairs here; the
// pairs of the real collections are checked in tests/unit/artikelpaare.test.ts.
describe('further page pairs (weitere)', () => {
  const artikel = { de: 'blog/deutscher-artikel/', en: 'en/blog/english-article/' };
  const zielgruppe = { de: 'blog/zielgruppe/einsteiger/', en: 'en/blog/audience/beginners/' };
  const weitere: WeitereSeiten = { paare: [artikel, zielgruppe] };

  it('default to none', () => {
    expect(KEINE_WEITEREN.paare).toEqual([]);
    expect(seitenpaar(artikel.de)).toBeUndefined();
    expect(gegenstuecke(artikel.en)).toEqual([]);
    expect(fehltInSprache(artikel.en)).toBe(true);
  });

  it.each([
    ['blog/deutscher-artikel/', artikel],
    ['blog/deutscher-artikel', artikel],
    ['/blog/deutscher-artikel/#abschnitt', artikel],
    ['en/blog/english-article/', artikel],
    ['/en/blog/english-article', artikel],
    ['blog/zielgruppe/einsteiger/', zielgruppe],
    ['en/blog/audience/beginners/', zielgruppe],
    // the named pages of SEITEN still pair as before
    ['impressum/', { de: 'impressum/', en: 'en/legal-notice/' }],
    ['blog/', { de: 'blog/', en: 'en/blog/' }],
  ])('%j belongs to %j', (pfad, erwartet) => {
    expect(seitenpaar(pfad, weitere)).toEqual(erwartet);
  });

  it.each([
    // a German article without English version, an English slug that is no article, paths that only resemble one
    'blog/anderer-artikel/',
    'en/blog/deutscher-artikel/',
    'blog/english-article/',
    'en/blog/english-article/teil/',
    'en/en/blog/english-article/',
    'blog/zielgruppe/outdoor/',
    'en/blog/audience/einsteiger/',
    'blog/deutscher-artikel.md',
  ])('%j has no counterpart', (pfad) => {
    expect(seitenpaar(pfad, weitere)).toBeUndefined();
    expect(gegenstuecke(pfad, weitere)).toEqual([]);
  });

  it('name exactly the other language as counterpart', () => {
    expect(gegenstuecke(artikel.de, weitere)).toEqual([{ sprache: 'en', pfad: artikel.en }]);
    expect(gegenstuecke(artikel.en, weitere)).toEqual([{ sprache: 'de', pfad: artikel.de }]);
    expect(gegenstuecke(zielgruppe.en, weitere)).toEqual([{ sprache: 'de', pfad: zielgruppe.de }]);
  });

  it.each([
    'en/blog/english-article/',
    'en/blog/english-article',
    'en/blog/english-article/#faq',
    // the Markdown version of an English article exists exactly when its page does
    'en/blog/english-article.md',
    'en/blog/audience/beginners/',
  ])('%j is not missing in English', (pfad) => {
    expect(fehltInSprache(pfad, weitere)).toBe(false);
  });

  it.each([
    'en/blog/not-translated-yet/',
    'en/blog/not-translated-yet.md',
    'en/blog/audience/outdoor/',
    'en/blog/english-article/teil/',
    'en/blog/english-article.txt',
  ])('%j is missing in English', (pfad) => {
    expect(fehltInSprache(pfad, weitere)).toBe(true);
  });

  it('never report a German path as missing', () => {
    for (const p of ['blog/deutscher-artikel/', 'blog/anderer-artikel/', 'blog/anderer-artikel.md'])
      expect(fehltInSprache(p, weitere), p).toBe(false);
  });
});

describe('English interface texts', () => {
  const texte = (wert: unknown): string[] =>
    typeof wert === 'string'
      ? [wert]
      : wert !== null && typeof wert === 'object'
        ? Object.values(wert).flatMap(texte)
        : [];
  const englisch = [
    ...texte(UI.en),
    ...texte(ZIELGRUPPEN_EN).filter((t) => !Object.values(ZIELGRUPPEN_EN).some((z) => z.id === t)),
    ...texte(THEMEN_EN),
    SITE_EN.name,
    SITE_EN.claim,
  ];

  it('contain no German and no "we", "us" or "our"', () => {
    expect(englisch.length).toBeGreaterThan(20);
    expect(englisch.flatMap((t) => deutscheStellen(t))).toEqual([]);
    expect(englisch.flatMap(fundstellenEn)).toEqual([]);
  });

  it('show "coming soon" for pages that are not translated yet', () => {
    expect(UI.en.folgt).toBe('coming soon');
  });

  it('keep the claim short enough for the start page title (at most 60 characters)', () => {
    expect([...`${SITE_EN.name} | ${SITE_EN.claim}`].length).toBeLessThanOrEqual(60);
  });
});

describe('check for German text on English pages', () => {
  const woerter = (text: string) => deutscheStellen(text).map((f) => f.slice(f.indexOf('„') + 1, f.indexOf('“')));

  it.each([
    ['Zum Inhalt', ['Zum', 'Inhalt']],
    ['Stand dieser Seite:', ['dieser', 'Seite']],
    ['Keine Werbung. Keine Tracker. Keine Cookies.', ['Keine', 'Werbung', 'Keine', 'Keine']],
    ['Tabelle: Hosting', ['Tabelle']],
    ['Striker (Artikel folgt)', ['Artikel', 'folgt']],
    ['Ich teste die Produkte selbst', ['Ich']],
    ['Diese Seite ist neu', ['Diese', 'Seite', 'ist']],
    ['für', ['ü']],
    ['Straße', ['ß']],
    ['a „quote“ and a ‚quote‘', ['„', '‚']],
    ['Last checked: 30. November 2026', ['30. November']],
    ['Last checked: 30.11.2026', ['30.11.2026']],
    ['Datenschutzerklärung', ['Datenschutzerklärung', 'ä']],
  ])('finds German in %j', (text, erwartet) => {
    expect(woerter(text)).toEqual(erwartet);
  });

  it.each([
    'Skip to content',
    'Page last checked: 30 November 2026',
    'Information pursuant to Section 5 DDG',
    'the MIT licence and DAS',
    'Stand by, die hard: an art, so it was, man, I will also bin it',
    'a fox den, um, a gift for a kind hell of a fast war',
    'Hostinger International Ltd., 61 Lordou Vironos Street, 6023 Larnaca, Cyprus',
    'Posteo e.K., Methfesselstr. 38, 10965 Berlin',
    'Sparks & Steel | Independent ferro rod and striker guide',
    'Home, Blog, Outdoor, Bushcraft, Survival, Striker',
  ])('leaves %j alone', (text) => {
    expect(deutscheStellen(text)).toEqual([]);
  });

  it('allows the listed names and the address, each with a reason, and nothing around them', () => {
    expect(AUSNAHMEN.every((a) => a.text.trim() !== '' && a.grund.trim() !== '')).toBe(true);
    expect(deutscheStellen('The data centre is in Germany (Düsseldorf).')).toEqual([]);
    expect(
      deutscheStellen('the Bavarian Data Protection Authority (Bayerisches Landesamt für Datenschutzaufsicht, BayLDA)'),
    ).toEqual([]);
    for (const a of AUSNAHMEN) expect(deutscheStellen(`Address: ${a.text}`), a.text).toEqual([]);
    expect(woerter('Düsseldorfer Straße')).toEqual(['ß']);
    expect(woerter('Datenschutzaufsicht für alle')).toEqual(['Datenschutzaufsicht', 'alle', 'ü']);
  });

  // product names of buying-a-striker (6 December 2026): of them only "Ödland XXL 20 cm" has a character the
  // check finds; since 28 December 2026 its short name "Ödland XXL" as well, as the originals of useless-knowledge and
  // paracord-or-shock-cord write it
  it('allows the product name „Ödland XXL“, in full and as the short name, and the other German product names without an entry', () => {
    expect(AUSNAHMEN.filter((a) => /Ödland/.test(a.text)).map((a) => a.text)).toEqual(['Ödland XXL']);
    expect(deutscheStellen('| Ödland XXL 20 cm | 1 | 4.0 cm | 3.5 cm |')).toEqual([]);
    expect(deutscheStellen('The Ödland XXL with the Wildo striker needs the longest cord.')).toEqual([]);
    expect(deutscheStellen('on the Ödland XXL, a waxed wick, fishing line and a cotton thread')).toEqual([]);
    expect(deutscheStellen('Lebe die Wildnis XXL, Forest Fundamentals Beast 8 Zoll')).toEqual([]);
    // only the name: "Ödland" alone, in another name or in other words stays checked, and so does the text around it
    expect(woerter('Ödland')).toEqual(['Ö']);
    expect(woerter('the Ödland set')).toEqual(['Ö']);
    expect(woerter('Ödland XL')).toEqual(['Ö']);
    expect(woerter('Ödland-XXL')).toEqual(['Ö']);
    expect(woerter('Ödland XXL 20 cm für alle')).toEqual(['alle', 'ü']);
  });

  it('cannot be fooled by a soft hyphen or a zero-width space', () => {
    expect(woerter('Zum In­halt und​')).toEqual(['Zum', 'Inhalt', 'und']);
  });
});

describe('dates on English pages', () => {
  it.each([
    ['2026-11-30', 'en', '30 November 2026'],
    ['2026-01-01', 'en', '1 January 2026'],
    ['2026-03-09', 'en', '9 March 2026'],
    ['2026-11-30', 'de', '30. November 2026'],
    ['2026-03-01', 'de', '1. März 2026'],
  ] as const)('the expected text of %s in %s is %j', (iso, sprache, erwartet) => {
    expect(datumErwartet(iso, sprache)).toBe(erwartet);
  });

  it('rejects anything but an ISO date', () => {
    expect(() => datumErwartet('30.11.2026', 'en')).toThrow();
  });

  it.each(['November 30, 2026', 'November 30 2026', '30th November 2026', '1st of March', 'March 1st, 2026'])(
    'reports the non-British date %j',
    (text) => {
      expect(nichtBritischeDaten(`As of ${text}.`)).toHaveLength(1);
    },
  );

  it.each(['30 November 2026', 'As of 29 November 2026: no access log', '1 March 2026', 'November and March'])(
    'accepts %j',
    (text) => {
      expect(nichtBritischeDaten(text)).toEqual([]);
    },
  );
});

describe('tag attributes', () => {
  it('reads attributes in any order and quoting, with entities decoded', () => {
    const html =
      '<link rel="alternate" hreflang="de" href="https://www.example.org/impressum/">' +
      "<link href='https://www.example.org/en/?a=1&amp;b=2' hreflang=en rel=alternate>" +
      '<LINK REL="canonical" HREF="https://www.example.org/en/" />';
    expect(tags(html, 'link')).toEqual([
      { rel: 'alternate', hreflang: 'de', href: 'https://www.example.org/impressum/' },
      { href: 'https://www.example.org/en/?a=1&b=2', hreflang: 'en', rel: 'alternate' },
      { rel: 'canonical', href: 'https://www.example.org/en/' },
    ]);
    expect(tags('<html lang="en-GB"><head>', 'html')).toEqual([{ lang: 'en-GB' }]);
    expect(tags('<a title="a > b" href="/x/">', 'a')).toEqual([{ title: 'a > b', href: '/x/' }]);
  });
});
