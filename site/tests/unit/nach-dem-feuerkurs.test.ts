// The page for parents after the fire-lighting course (src/pages/nach-dem-feuerkurs.astro, /nach-dem-feuerkurs/, and
// its translation src/pages/en/after-the-fire-lighting-course.astro, /en/after-the-fire-lighting-course/), rendered in
// the Astro container with the real articles (source files, sammlungen.ts) and with changed ones:
// - one H1; breadcrumbs (start page, the page) the same as the BreadcrumbList, and one WebPage in the JSON-LD; the
//   hreflang pair and the language switcher to the other page; not in the main navigation;
// - the age calculator exactly once (no lifetime calculator), every id of the page unique;
// - links to the article on children ("Feuerstahl mit Kindern", "Ferro rods with children") and to the comparison; the
//   English page links no German page; without the (English) article there is no link to it and no German one instead;
// - no set recommended: the page says the suitability of the measured sets for children is not checked, every sentence
//   on recommending is a negation, and no product of the collection is named;
// - nothing about the course (its content, ages): "Kurs" / "course" only in the trail, the H1 and the neutral first
//   sentence, written out here; no age (in years, or "ab 8", "from 8") in the text outside the calculator. The
//   operator's text about the course is to come (marked spot in the source); when it does, this expectation changes;
// - every item of the safety points and of the checklist is a statement of the article on children, verbatim (a whole
//   list item or a whole sentence of its Markdown source), so that no new claim comes in; German against
//   feuerstahl-mit-kindern.md, English against ferro-rods-with-children.md; both languages have as many items;
// - linked from the target group page "Eltern und Kinder" / "Parents and children" (and from no other), from "Über
//   mich" / "About me", and listed in llms.txt.
// Hreflang targets, the switcher in the browser, the sitemap and "no horizontal scrolling at 360 px" are checked for
// every page pair and page in tests/e2e/sprachen.spec.ts and tests/e2e/seiten.spec.ts; the calculator working on the
// page in tests/e2e/nach-dem-feuerkurs.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { absoluteUrl, url } from '../../src/lib/url';
import ZielgruppeDe from '../../src/pages/blog/zielgruppe/[zielgruppe].astro';
import About from '../../src/pages/en/about.astro';
import AfterTheCourse from '../../src/pages/en/after-the-fire-lighting-course.astro';
import ZielgruppeEn from '../../src/pages/en/blog/audience/[audience].astro';
import { GET as llmsTxt } from '../../src/pages/llms.txt';
import NachDemFeuerkurs from '../../src/pages/nach-dem-feuerkurs.astro';
import UeberMich from '../../src/pages/ueber-mich.astro';
import { ZIELGRUPPE_EN, zielgruppenMitEnglischerSeite } from '../e2e/artikelquellen';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';
import { produkteAusDateien } from './produktquellen';
import { sammlungAusDateien } from './sammlungen';

type Sprache = 'de' | 'en';
const SPRACHEN: Sprache[] = ['de', 'en'];

/** What getCollection gives: the source files, or what a test sets in `ersetzt` (reset after each test). */
const stand = vi.hoisted(() => ({ ersetzt: {} as Partial<Record<'blog' | 'blog-en', readonly unknown[]>> }));

vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  const { sammlungAusDateien: ausDateien } = await import('./sammlungen');
  const dateien: Partial<Record<'blog' | 'blog-en', readonly unknown[]>> = {};
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: readonly unknown[] =
        name === 'blog' || name === 'blog-en'
          ? (stand.ersetzt[name] ?? (dateien[name] ??= ausDateien(name)))
          : name === 'produkte'
            ? produkteAusDateien()
            : [];
      return eintraege.filter((e) => !filter || filter(e));
    },
  };
});

afterEach(() => {
  stand.ersetzt = {};
});

const SITE_URL = 'https://www.example.org';
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
});

type Komponente = Parameters<AstroContainer['renderToString']>[0];

function rendern(komponente: unknown, pfad: string, params?: Record<string, string>): Promise<string> {
  return container.renderToString(komponente as Komponente, {
    params,
    request: new Request(new URL(url(pfad), SITE_URL)),
  });
}

/** The page per language, written out (not read from src/lib/url.ts, SEITEN or the page). */
const SEITE = {
  de: {
    komponente: NachDemFeuerkurs,
    pfad: 'nach-dem-feuerkurs/',
    gegenstueck: 'en/after-the-fire-lighting-course/',
    h1: 'Nach dem Feuerkurs',
    start: { name: 'Start', pfad: '' },
    lang: 'de-DE',
    lead: 'Diese Seite ist für Eltern, deren Kind einen Feuerkurs bei mir besucht hat, und für alle, die mit ihrem Kind weiter üben wollen.',
    kurs: /kurs/i,
    artikel: { id: 'feuerstahl-mit-kindern', sammlung: 'blog', pfad: 'blog/feuerstahl-mit-kindern/' },
    vergleich: 'vergleichstest/',
    ungeprueft: 'Ob die gemessenen Sets für Kinder geeignet sind, ist noch nicht geprüft.',
    keinSet: 'Deshalb empfiehlt diese Seite kein Set für Kinder.',
    empfehlen: /empf(?:ehl|iehl)/i,
    verneint: /\bkein|\bnicht\b/i,
    alter: /\bjahr|jährig|\b(?:ab|unter|über|bis)\s+\d/i,
    listen: { sicherheit: 'Die wichtigsten Sicherheitspunkte', checkliste: 'Checkliste vor dem ersten Funken' },
    ohneArtikel: 'Die vollständige Checkliste folgt.',
  },
  en: {
    komponente: AfterTheCourse,
    pfad: 'en/after-the-fire-lighting-course/',
    gegenstueck: 'nach-dem-feuerkurs/',
    h1: 'After the fire-lighting course',
    start: { name: 'Home', pfad: 'en/' },
    lang: 'en-GB',
    lead: 'This page is for parents whose child has taken part in a fire-lighting course with me, and for anyone who wants to keep practising with their child.',
    kurs: /course/i,
    artikel: { id: 'ferro-rods-with-children', sammlung: 'blog-en', pfad: 'en/blog/ferro-rods-with-children/' },
    vergleich: 'en/comparison/',
    ungeprueft: 'Whether the measured sets suit children has not been checked yet.',
    keinSet: 'That is why this page does not recommend any set for children.',
    empfehlen: /recommend/i,
    verneint: /\bnot\b|\bno\b/i,
    alter: /\byears?\b|\baged\b|\b(?:from|under|over|up to)\s+\d/i,
    listen: { sicherheit: 'The key safety points', checkliste: 'Checklist before the first spark' },
    ohneArtikel: 'The full checklist is coming soon.',
  },
} as const;

const seite = (sprache: Sprache) => rendern(SEITE[sprache].komponente, SEITE[sprache].pfad);

// --- HTML helpers ----------------------------------------------------------------------------------------------------

/** Text of a piece of HTML: no tags, entities decoded, white space collapsed. */
const text = (html: string | undefined) =>
  entitaeten((html ?? '').replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,:;])/g, '$1')
    .trim();

/** The element that starts with the first match of `start` (an opening tag of `name`), up to its own closing tag. */
function element(html: string, start: RegExp, name: string): string | undefined {
  const m = start.exec(html);
  if (!m) return undefined;
  const re = new RegExp(`<(/?)${name}\\b[^>]*>`, 'gi');
  re.lastIndex = m.index;
  let tiefe = 0;
  for (let t = re.exec(html); t; t = re.exec(html)) {
    tiefe += t[1] ? -1 : 1;
    if (tiefe === 0) return html.slice(m.index, t.index + t[0].length);
  }
  return undefined;
}

/** Links of a piece of HTML with their attributes and text. */
const links = (html: string): (Partial<Record<string, string>> & { text: string })[] =>
  [...html.matchAll(/<a\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/a>/g)].map(([, attrs, inhalt]) => ({
    ...tags(`<a${attrs}>`, 'a')[0],
    text: text(inhalt),
  }));

const hauptteil = (html: string) => {
  const main = element(html, /<main\b[^>]*>/, 'main');
  expect(main, '<main>').toBeDefined();
  return main!;
};

/** The path of an absolute URL of the site. */
const pfadVon = (adresse: unknown) => new URL(String(adresse)).pathname;

/** Every JSON-LD node of the page (arrays flattened). */
const jsonLd = (html: string) =>
  [...html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].flatMap(
    ([, json]) => [JSON.parse(json)].flat() as Record<string, unknown>[],
  );

/** The items (text) of the list right after the h2 with this text. */
function liste(html: string, ueberschrift: string): string[] {
  const h2 = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].find(([, t]) => text(t) === ueberschrift);
  expect(h2, `h2 „${ueberschrift}“`).toBeDefined();
  const danach = html.slice(h2!.index + h2![0].length);
  expect(danach.trimStart().startsWith('<ul'), `a list right after „${ueberschrift}“`).toBe(true);
  const ul = element(danach, /<ul\b[^>]*>/, 'ul')!;
  return [...ul.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(([, li]) => text(li));
}

// --- the page --------------------------------------------------------------------------------------------------------

describe.each(SPRACHEN)('%s page after the fire-lighting course', (sprache) => {
  const soll = SEITE[sprache];

  it('one H1; breadcrumbs, BreadcrumbList and WebPage; hreflang pair and switcher; not in the main navigation', async () => {
    const html = await seite(sprache);
    const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map(([, t]) => text(t));
    expect(h1).toEqual([soll.h1]);

    // the trail: the start page under its menu name, then this page as the current one, not linked
    const krumen = element(html, /<nav\b[^>]*\bclass="krumen"[^>]*>/, 'nav') ?? '';
    const eintraege = [...krumen.matchAll(/<li\b([^>]*)>([\s\S]*?)<\/li>/g)].map(([, attrs, inhalt]) => ({
      name: text(inhalt),
      ziel: links(inhalt)[0]?.href,
      aktuell: tags(`<li${attrs}>`, 'li')[0]['aria-current'],
    }));
    expect(eintraege).toEqual([
      { name: soll.start.name, ziel: url(soll.start.pfad), aktuell: undefined },
      { name: soll.h1, ziel: undefined, aktuell: 'page' },
    ]);

    const knoten = jsonLd(html);
    const brotkrumen = knoten.filter((k) => k['@type'] === 'BreadcrumbList');
    expect(brotkrumen).toHaveLength(1);
    expect(
      (brotkrumen[0].itemListElement as Record<string, unknown>[]).map((e) => [e.position, e.name, pfadVon(e.item)]),
    ).toEqual([
      [1, soll.start.name, url(soll.start.pfad)],
      [2, soll.h1, url(soll.pfad)],
    ]);
    const webseite = knoten.filter((k) => k['@type'] === 'WebPage');
    expect(webseite).toHaveLength(1);
    expect({ ...webseite[0], url: pfadVon(webseite[0].url) }).toMatchObject({
      name: soll.h1,
      url: url(soll.pfad),
      inLanguage: soll.lang,
    });

    // hreflang alternates of the pair, x-default the German page
    const alternativen = tags(html, 'link')
      .filter((l) => l.rel === 'alternate' && l.hreflang !== undefined)
      .map((l) => [l.hreflang, pfadVon(l.href)]);
    const [de, en] = sprache === 'de' ? [soll.pfad, soll.gegenstueck] : [soll.gegenstueck, soll.pfad];
    expect(alternativen).toEqual([
      ['de', url(de)],
      ['en', url(en)],
      ['x-default', url(de)],
    ]);
    // the switcher: both versions, the current one marked
    const umschalter = element(html, /<nav\b[^>]*\bclass="sprachwahl"[^>]*>/, 'nav') ?? '';
    expect(links(umschalter).map((l) => [l.hreflang, l.href, l['aria-current']])).toEqual([
      ['de', url(de), sprache === 'de' ? 'page' : undefined],
      ['en', url(en), sprache === 'en' ? 'page' : undefined],
    ]);

    // the main navigation neither lists the page nor marks an entry as current
    const menue = element(html, /<nav\b[^>]*\bid="hauptmenue"[^>]*>/, 'nav') ?? '';
    expect(menue, 'main navigation').not.toBe('');
    const menueLinks = links(menue);
    expect(menueLinks.length, 'entries of the main navigation').toBeGreaterThan(0);
    expect(menueLinks.filter((l) => [url(soll.pfad), url(soll.gegenstueck)].includes(l.href ?? ''))).toEqual([]);
    expect(menueLinks.filter((l) => l['aria-current'] !== undefined)).toEqual([]);
  });

  it('the age calculator once, no other calculator, every id unique', async () => {
    const html = await seite(sprache);
    expect([...html.matchAll(/\bdata-rechner="([^"]*)"/g)].map(([, r]) => r)).toEqual(['alter']);
    expect(html.match(/\bid="rechner-alter"/g)).toHaveLength(1);
    const ids = tags(html, '[a-z][a-z0-9-]*')
      .map((t) => t.id)
      .filter((id): id is string => id !== undefined);
    expect(ids.length, 'ids on the page').toBeGreaterThan(5);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it('links the article on children and the comparison; the English page links no German page', async () => {
    const main = hauptteil(await seite(sprache));
    const ziele = links(main).map((l) => l.href);
    expect(ziele).toContain(url(soll.artikel.pfad));
    expect(ziele).toContain(url(soll.vergleich));
    if (sprache === 'en') expect(ziele.filter((h) => h?.startsWith(url('')) && !h.startsWith(url('en/')))).toEqual([]);
  });

  it('recommends no set: says the suitability of the sets for children is not checked, recommends only in the negative, names no product', async () => {
    const inhalt = text(hauptteil(await seite(sprache)));
    expect(inhalt).toContain(soll.ungeprueft);
    expect(inhalt).toContain(soll.keinSet);
    const saetze = inhalt.split(/(?<=[.!?])\s+/);
    const empfehlungen = saetze.filter((s) => soll.empfehlen.test(s));
    expect(empfehlungen.length, 'sentences on recommending').toBeGreaterThan(0);
    expect(empfehlungen.filter((s) => !soll.verneint.test(s))).toEqual([]);
    const namen = produkteAusDateien().flatMap((p) => [p.data.name, p.data.name_en].filter((n): n is string => !!n));
    expect(namen.length, 'product names').toBeGreaterThan(30);
    expect(namen.filter((n) => inhalt.includes(n))).toEqual([]);
  });

  it('says nothing about the course: the word only in the trail, the H1 and the neutral first sentence; no age outside the calculator', async () => {
    const main = hauptteil(await seite(sprache));
    const ohneRechner = main.replace(element(main, /<section\b[^>]*\bdata-rechner="alter"[^>]*>/, 'section') ?? '', '');
    const bloecke = [...ohneRechner.matchAll(/<(h1|h2|h3|p|li|dt|dd|td|th|summary)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(
      ([, name, inhalt]) => [name, text(inhalt)],
    );
    expect(bloecke.length, 'blocks of text outside the calculator').toBeGreaterThan(10);
    expect(bloecke.filter(([, t]) => soll.kurs.test(t))).toEqual([
      ['li', soll.h1],
      ['h1', soll.h1],
      ['p', soll.lead],
    ]);
    const prosa = text(ohneRechner);
    expect(prosa.match(soll.alter), 'ages outside the calculator').toBeNull();
  });
});

// --- verbatim statements of the article ------------------------------------------------------------------------------

/** Markdown inline marks removed: bold, italics, links (their text), code. */
const ohneMarkdown = (s: string) =>
  s
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(?<![\w*])\*([^*]+)\*(?![\w*])/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * The statements of an article (Markdown source): each list item whole, and each sentence of its paragraphs and list
 * items (split after . ! ? before the next word).
 */
function aussagen(body: string): Set<string> {
  const zeilen = body.split('\n').map((z) => z.trim());
  const punkte = zeilen
    .map((z) => /^(?:[-*+]|\d+\.)\s+(.*)$/.exec(z)?.[1])
    .filter((z): z is string => z !== undefined)
    .map(ohneMarkdown);
  const absaetze = zeilen
    .filter((z) => z !== '' && !z.startsWith('#') && !z.startsWith('|'))
    .map((z) => ohneMarkdown(z.replace(/^(?:[-*+]|\d+\.)\s+/, '')));
  const saetze = absaetze.flatMap((a) => a.split(/(?<=[.!?])\s+(?=\S)/));
  return new Set([...punkte, ...saetze]);
}

describe('the safety points and the checklist are statements of the article on children, verbatim', () => {
  const artikel = (sprache: Sprache) => {
    const { id, sammlung } = SEITE[sprache].artikel;
    const a = sammlungAusDateien(sammlung).find((x) => x.id === id);
    expect(a, `${sammlung}/${id}`).toBeDefined();
    return aussagen(a!.body ?? '');
  };

  describe.each(SPRACHEN)('%s', (sprache) => {
    it.each(['sicherheit', 'checkliste'] as const)('%s: every item stands in the article', async (welche) => {
      const punkte = liste(await seite(sprache), SEITE[sprache].listen[welche]);
      expect(punkte.length, 'items').toBeGreaterThan(0);
      const imArtikel = artikel(sprache);
      expect(
        punkte.filter((p) => !imArtikel.has(p)),
        `items not in ${SEITE[sprache].artikel.id}`,
      ).toEqual([]);
    });
  });

  it.each(['sicherheit', 'checkliste'] as const)(
    '%s: the English page has as many items as the German one',
    async (welche) => {
      const [de, en] = await Promise.all(SPRACHEN.map(async (s) => liste(await seite(s), SEITE[s].listen[welche])));
      expect(en.length).toBe(de.length);
    },
  );
});

// --- without the article on children --------------------------------------------------------------------------------

describe('without the article on children (or its translation)', () => {
  /** The real articles of a collection, one of them as a draft. */
  const alsEntwurf = (sammlung: 'blog' | 'blog-en', id: string) =>
    sammlungAusDateien(sammlung).map((a) => (a.id === id ? { ...a, data: { ...a.data, draft: true } } : a));

  it('German: no link to it, the checklist "folgt"; the comparison and the target group page stay linked', async () => {
    stand.ersetzt = { blog: alsEntwurf('blog', 'feuerstahl-mit-kindern'), 'blog-en': [] };
    const main = hauptteil(await seite('de'));
    const ziele = links(main).map((l) => l.href);
    expect(ziele).not.toContain(url('blog/feuerstahl-mit-kindern/'));
    expect(ziele).toEqual(expect.arrayContaining([url('vergleichstest/'), url('blog/zielgruppe/eltern-kinder/')]));
    expect(text(main)).toContain(SEITE.de.ohneArtikel);
  });

  it('English, translation a draft: no link to it and none to the German article; the audience page stays linked', async () => {
    stand.ersetzt = { 'blog-en': alsEntwurf('blog-en', 'ferro-rods-with-children') };
    const main = hauptteil(await seite('en'));
    const ziele = links(main).map((l) => l.href);
    expect(ziele).not.toContain(url('en/blog/ferro-rods-with-children/'));
    expect(ziele.filter((h) => h?.startsWith(url('')) && !h.startsWith(url('en/')))).toEqual([]);
    expect(ziele).toContain(url('en/blog/audience/parents-and-children/'));
    expect(text(main)).toContain(SEITE.en.ohneArtikel);
  });

  it('English, no English article at all: no link to an article, to the audience page or to a German page', async () => {
    stand.ersetzt = { 'blog-en': [] };
    const main = hauptteil(await seite('en'));
    const ziele = links(main).map((l) => l.href);
    expect(ziele.filter((h) => /\/blog\//.test(h ?? ''))).toEqual([]);
    expect(ziele.filter((h) => h?.startsWith(url('')) && !h.startsWith(url('en/')))).toEqual([]);
    expect(ziele).toContain(url('en/comparison/'));
    expect(text(main)).toContain(SEITE.en.ohneArtikel);
  });
});

// --- links to the page -----------------------------------------------------------------------------------------------

/** The links in the main content of a page to a path. */
const linksAuf = (html: string, pfad: string) => links(hauptteil(html)).filter((l) => l.href === url(pfad));

describe('links to the page', () => {
  const GRUPPEN = Object.keys(ZIELGRUPPE_EN);

  it('the German target group page "Eltern und Kinder" links it, no other target group page does', async () => {
    expect(GRUPPEN).toContain('eltern-kinder');
    const funde: Record<string, number> = {};
    for (const z of GRUPPEN)
      funde[z] = linksAuf(
        await rendern(ZielgruppeDe, `blog/zielgruppe/${z}/`, { zielgruppe: z }),
        SEITE.de.pfad,
      ).length;
    expect(funde).toEqual(Object.fromEntries(GRUPPEN.map((z) => [z, z === 'eltern-kinder' ? 1 : 0])));
  });

  it('the English audience page "Parents and children" links the English page, no other audience page does', async () => {
    const mitSeite = zielgruppenMitEnglischerSeite();
    expect(mitSeite).toContain('eltern-kinder');
    const funde: Record<string, number> = {};
    for (const z of mitSeite) {
      const html = await rendern(ZielgruppeEn, `en/blog/audience/${ZIELGRUPPE_EN[z]}/`, { audience: ZIELGRUPPE_EN[z] });
      funde[z] = linksAuf(html, SEITE.en.pfad).length;
      expect(linksAuf(html, SEITE.de.pfad), `${z}: the German page`).toEqual([]);
    }
    expect(funde).toEqual(Object.fromEntries(mitSeite.map((z) => [z, z === 'eltern-kinder' ? 1 : 0])));
  });

  it('"Über mich" links the German page, "About me" the English one', async () => {
    expect(linksAuf(await rendern(UeberMich, 'ueber-mich/'), SEITE.de.pfad)).toHaveLength(1);
    const about = await rendern(About, 'en/about/');
    expect(linksAuf(about, SEITE.en.pfad)).toHaveLength(1);
    expect(linksAuf(about, SEITE.de.pfad)).toEqual([]);
  });

  it('llms.txt lists the German page under its name', async () => {
    const inhalt = await (await llmsTxt({} as Parameters<typeof llmsTxt>[0])).text();
    const zeilen = inhalt.split('\n').filter((z) => z.includes(`(${absoluteUrl(SEITE.de.pfad)})`));
    expect(zeilen).toHaveLength(1);
    expect(zeilen[0].startsWith(`- [Nach dem Feuerkurs](${absoluteUrl(SEITE.de.pfad)}): `), zeilen[0]).toBe(true);
  });
});
