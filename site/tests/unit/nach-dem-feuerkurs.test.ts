// The page for parents after the fire-lighting course (src/pages/nach-dem-feuerkurs.astro, /nach-dem-feuerkurs/, and
// its translation src/pages/en/after-the-fire-lighting-course.astro, /en/after-the-fire-lighting-course/), rendered in
// the Astro container with the real articles (source files, sammlungen.ts) and with changed ones:
// - one H1; breadcrumbs (start page, the page) the same as the BreadcrumbList, and one WebPage in the JSON-LD; the
//   hreflang pair and the language switcher to the other page; not in the main navigation;
// - the age calculator exactly once (no lifetime calculator), every id of the page unique;
// - links to the article on children ("Feuerstahl mit Kindern", "Ferro rods with children") and to the comparison; the
//   English page links no German page; without the (English) article there is no link to it and no German one instead;
// - no set recommended: the page says the suitability of the measured sets for children is not checked and, in the
//   words of the article, that I recommend no particular product for children until then; every sentence on
//   recommending is a negation, and no product of the collection is named;
// - two sentences follow the data: the one on the calculator says the ranges are assumptions for all, some or none of
//   the age groups as src/data/rechner.json marks them (and as the note of the calculator says), and the one on the
//   sets switches to the column "Kinderfreundlich" / "Child-friendly" of the product table once a product in that
//   table that has measurements (a measured product with a test of its own) has a value there other than "ungeprueft"
//   (the product table of the comparison then shows it); a product with measurements only (not in that table), one
//   without measurements and one with a test of its own but without measurements change nothing (src/lib/messdaten.ts,
//   kinderEignungGemessenerInTabelle(), tested in produkttabelle.test.ts);
// - no fallback text of the checklist ("Die vollständige Checkliste …", "folgt", "The full checklist …"), in no state
//   of the articles, and no placeholder comment of the operator's text in the delivered HTML;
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
import rechnerDaten from '../../src/data/rechner.json';
import { absoluteUrl, url } from '../../src/lib/url';
import ZielgruppeDe from '../../src/pages/blog/zielgruppe/[zielgruppe].astro';
import About from '../../src/pages/en/about.astro';
import AfterTheCourse from '../../src/pages/en/after-the-fire-lighting-course.astro';
import Comparison from '../../src/pages/en/comparison.astro';
import ZielgruppeEn from '../../src/pages/en/blog/audience/[audience].astro';
import { GET as llmsTxt } from '../../src/pages/llms.txt';
import NachDemFeuerkurs from '../../src/pages/nach-dem-feuerkurs.astro';
import UeberMich from '../../src/pages/ueber-mich.astro';
import Vergleichstest from '../../src/pages/vergleichstest.astro';
import { ZIELGRUPPE_EN, zielgruppenMitEnglischerSeite } from '../e2e/artikelquellen';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';
import { produkteAusDateien, type Produkt } from './produktquellen';
import { sammlungAusDateien } from './sammlungen';

type Sprache = 'de' | 'en';
const SPRACHEN: Sprache[] = ['de', 'en'];

/** What getCollection gives: the source files, or what a test sets in `ersetzt` (reset after each test). */
const stand = vi.hoisted(() => ({
  ersetzt: {} as Partial<Record<'blog' | 'blog-en', readonly unknown[]>>,
  produkte: undefined as readonly unknown[] | undefined,
}));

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
            ? (stand.produkte ?? produkteAusDateien())
            : [];
      return eintraege.filter((e) => !filter || filter(e));
    },
  };
});

afterEach(() => {
  stand.ersetzt = {};
  stand.produkte = undefined;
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
    bisDahin: 'Bis dahin empfehle ich kein bestimmtes Produkt für Kinder.',
    spalte: 'Zur Eignung für Kinder gibt es Angaben in der Spalte „Kinderfreundlich“ der Produkttabelle.',
    empfehlen: /empf(?:ehl|iehl)/i,
    verneint: /\bkein|\bnicht\b/i,
    alter: /\bjahr|jährig|\b(?:ab|unter|über|bis)\s+\d/i,
    listen: { sicherheit: 'Die wichtigsten Sicherheitspunkte', checkliste: 'Checkliste vor dem ersten Funken' },
    ersatztext: /vollständige Checkliste|Checkliste (?:steht|folgt)|\bfolgt\b/i,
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
    bisDahin: 'Until then, I do not recommend any particular product for children.',
    spalte: 'Information on suitability for children is in the ‘Child-friendly’ column of the product table.',
    empfehlen: /recommend/i,
    verneint: /\bnot\b|\bno\b/i,
    alter: /\byears?\b|\baged\b|\b(?:from|under|over|up to)\s+\d/i,
    listen: { sicherheit: 'The key safety points', checkliste: 'Checklist before the first spark' },
    ersatztext: /full checklist|checklist is (?:in|coming)|coming soon/i,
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

/** The statements of the article on children in the language of the page (its Markdown source, see aussagen()). */
function artikelAussagen(sprache: Sprache): Set<string> {
  const { id, sammlung } = SEITE[sprache].artikel;
  const a = sammlungAusDateien(sammlung).find((x) => x.id === id);
  expect(a, `${sammlung}/${id}`).toBeDefined();
  return aussagen(a!.body ?? '');
}

/** The main content without the calculator: no fallback text of the checklist, no placeholder of the course text. */
function ohneErsatztext(main: string, sprache: Sprache) {
  const ohneRechner = main.replace(element(main, /<section\b[^>]*\bdata-rechner="alter"[^>]*>/, 'section') ?? '', '');
  expect(text(ohneRechner).match(SEITE[sprache].ersatztext), 'fallback text of the checklist').toBeNull();
  expect(main, 'placeholder of the course text').not.toMatch(/KURSTEXT|<!--/i);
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

  it('no fallback text of the checklist and no placeholder comment anywhere in the page', async () => {
    const html = await seite(sprache);
    ohneErsatztext(hauptteil(html), sprache);
    expect(html).not.toMatch(/KURSTEXT|<!--/i);
  });

  it('recommends no set: says the suitability of the sets for children is not checked and, as the article does, that I recommend no product for children until then; recommends only in the negative, names no product', async () => {
    const inhalt = text(hauptteil(await seite(sprache)));
    expect(inhalt).toContain(`${soll.ungeprueft} ${soll.bisDahin}`);
    expect(artikelAussagen(sprache).has(soll.bisDahin), `„${soll.bisDahin}“ in the article`).toBe(true);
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
  describe.each(SPRACHEN)('%s', (sprache) => {
    it.each(['sicherheit', 'checkliste'] as const)('%s: every item stands in the article', async (welche) => {
      const punkte = liste(await seite(sprache), SEITE[sprache].listen[welche]);
      expect(punkte.length, 'items').toBeGreaterThan(0);
      const imArtikel = artikelAussagen(sprache);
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

  it('German: no link to it and no fallback text; the comparison and the target group page stay linked', async () => {
    stand.ersetzt = { blog: alsEntwurf('blog', 'feuerstahl-mit-kindern'), 'blog-en': [] };
    const main = hauptteil(await seite('de'));
    const ziele = links(main).map((l) => l.href);
    expect(ziele).not.toContain(url('blog/feuerstahl-mit-kindern/'));
    expect(ziele).toEqual(expect.arrayContaining([url('vergleichstest/'), url('blog/zielgruppe/eltern-kinder/')]));
    ohneErsatztext(main, 'de');
  });

  it('English, translation a draft: no link to it and none to the German article; the audience page stays linked', async () => {
    stand.ersetzt = { 'blog-en': alsEntwurf('blog-en', 'ferro-rods-with-children') };
    const main = hauptteil(await seite('en'));
    const ziele = links(main).map((l) => l.href);
    expect(ziele).not.toContain(url('en/blog/ferro-rods-with-children/'));
    expect(ziele.filter((h) => h?.startsWith(url('')) && !h.startsWith(url('en/')))).toEqual([]);
    expect(ziele).toContain(url('en/blog/audience/parents-and-children/'));
    ohneErsatztext(main, 'en');
  });

  it('English, no English article at all: no link to an article, to the audience page or to a German page', async () => {
    stand.ersetzt = { 'blog-en': [] };
    const main = hauptteil(await seite('en'));
    const ziele = links(main).map((l) => l.href);
    expect(ziele.filter((h) => /\/blog\//.test(h ?? ''))).toEqual([]);
    expect(ziele.filter((h) => h?.startsWith(url('')) && !h.startsWith(url('en/')))).toEqual([]);
    expect(ziele).toContain(url('en/comparison/'));
    ohneErsatztext(main, 'en');
  });
});

// --- sentences computed from the data -------------------------------------------------------------------------------

/** The age groups of the calculator (src/data/rechner.json); a test sets their status, the real one is restored. */
const ALTERSGRUPPEN = (rechnerDaten as unknown as { stablaenge_nach_alter: { altersgruppen: { status?: string }[] } })
  .stablaenge_nach_alter.altersgruppen;
const STATUS_ECHT = ALTERSGRUPPEN.map((g) => g.status);
afterEach(() => {
  ALTERSGRUPPEN.forEach((g, i) => (g.status = STATUS_ECHT[i]));
});

type Anteil = 'alle' | 'einige' | 'keine';
/** The sentence on the calculator by the share of assumptions, written out. */
const RECHNER_SATZ: Record<Sprache, Record<Anteil, string>> = {
  de: {
    alle: 'Der Rechner darunter zeigt für ein Alter eine Spanne für Stablänge und Durchmesser. Diese Spannen sind Faustregeln und im Rechner als „Annahme“ gekennzeichnet. Die Spannen sagen nichts darüber aus, ob ein Kind schon Funken schlagen sollte. Das entscheidet die Aufsicht.',
    einige:
      'Der Rechner darunter zeigt für ein Alter eine Spanne für Stablänge und Durchmesser. Einige dieser Spannen sind Faustregeln und im Rechner als „Annahme“ gekennzeichnet. Die Spannen sagen nichts darüber aus, ob ein Kind schon Funken schlagen sollte. Das entscheidet die Aufsicht.',
    keine:
      'Der Rechner darunter zeigt für ein Alter eine Spanne für Stablänge und Durchmesser. Die Spannen sagen nichts darüber aus, ob ein Kind schon Funken schlagen sollte. Das entscheidet die Aufsicht.',
  },
  en: {
    alle: 'The calculator below shows a range of rod length and diameter for an age. These ranges are rules of thumb and are marked ‘Assumption’ in the calculator. The ranges say nothing about whether a child should strike sparks yet. That is decided by supervision.',
    einige:
      'The calculator below shows a range of rod length and diameter for an age. Some of these ranges are rules of thumb and are marked ‘Assumption’ in the calculator. The ranges say nothing about whether a child should strike sparks yet. That is decided by supervision.',
    keine:
      'The calculator below shows a range of rod length and diameter for an age. The ranges say nothing about whether a child should strike sparks yet. That is decided by supervision.',
  },
};
/** What the note of the calculator says on its assumptions (none without assumptions). */
const RECHNER_HINWEIS: Record<Sprache, Record<Exclude<Anteil, 'keine'>, string>> = {
  de: {
    alle: 'Alle Werte dieses Rechners sind derzeit meine Annahmen',
    einige: 'Einige Altersgruppen beruhen noch auf meinen Annahmen',
  },
  en: {
    alle: 'All values in this calculator are currently my assumptions',
    einige: 'Some age groups still rest on my assumptions',
  },
};
/** The value of the column "Kinderfreundlich" / "Child-friendly" in the product table, written out. */
const EIGNUNG: Record<Sprache, Record<string, string>> = {
  de: { ja: 'Ja', nein: 'Nein' },
  en: { ja: 'Yes', nein: 'No' },
};
const VERGLEICH: Record<Sprache, { komponente: unknown; pfad: string; spalte: string }> = {
  de: { komponente: Vergleichstest, pfad: 'vergleichstest/', spalte: 'Kinderfreundlich' },
  en: { komponente: Comparison, pfad: 'en/comparison/', spalte: 'Child-friendly' },
};

/** A measured product of the real files with a test of its own, so that the product table of the comparison lists it. */
function getestetMitEignung(liste: Produkt[], id: string, wert: string): Produkt {
  const p = liste.find((x) => x.id === id);
  expect(p?.data.messungen, `${id}: measured`).toBeDefined();
  Object.assign(p!.data, {
    kinderfreundlich: wert,
    eigenerTest: {
      getestet_am: new Date('2026-12-01T00:00:00Z'),
      tester: 'Test Person',
      gemessen: { laenge_mm: 100 },
      bewertung: { funken: 4 },
    },
  });
  return p!;
}

describe.each(SPRACHEN)('%s: sentences computed from the data', (sprache) => {
  const soll = SEITE[sprache];
  /** The paragraph on the calculator (the one that starts like each variant). */
  const rechnerAbsatz = (main: string) => {
    const anfang = RECHNER_SATZ[sprache].keine.split('. ')[0];
    const absaetze = [...main.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(([, t]) => text(t));
    const funde = absaetze.filter((t) => t.startsWith(anfang));
    expect(funde, 'the paragraph on the calculator').toHaveLength(1);
    return funde[0];
  };

  it.each([
    ['alle', ['annahme', 'annahme', 'annahme', 'annahme']],
    ['einige', ['gemessen', 'annahme', 'annahme', 'annahme']],
    ['keine', ['gemessen', 'gemessen', 'gemessen', 'gemessen']],
  ] as const)(
    'calculator, assumptions for %s age groups: the sentence says so, as the note of the calculator does',
    async (anteil, status) => {
      expect(ALTERSGRUPPEN.length, 'age groups of the calculator').toBe(status.length);
      ALTERSGRUPPEN.forEach((g, i) => (g.status = status[i]));
      const main = hauptteil(await seite(sprache));
      expect(rechnerAbsatz(main)).toBe(RECHNER_SATZ[sprache][anteil]);
      const rechner = element(main, /<section\b[^>]*\bdata-rechner="alter"[^>]*>/, 'section') ?? '';
      const hinweis = [...rechner.matchAll(/<p\b[^>]*role="note"[^>]*>([\s\S]*?)<\/p>/g)].map(([, t]) => text(t));
      if (anteil === 'keine') expect(hinweis, 'note of the calculator').toEqual([]);
      else expect(hinweis.join(' '), 'note of the calculator').toContain(RECHNER_HINWEIS[sprache][anteil]);
    },
  );

  it('sets, every measured product unchecked for children: not checked, no product recommended until then', async () => {
    const liste = produkteAusDateien();
    for (const p of liste) Object.assign(p.data, { kinderfreundlich: 'ungeprueft' });
    stand.produkte = liste;
    const inhalt = text(hauptteil(await seite(sprache)));
    expect(inhalt).toContain(`${soll.ungeprueft} ${soll.bisDahin}`);
    expect(inhalt).not.toContain(soll.spalte);
  });

  /** The rows of the product table of the comparison (the table with the column on children): name and that value. */
  async function produkttabelle(): Promise<[string, string][]> {
    const v = VERGLEICH[sprache];
    const vergleich = await rendern(v.komponente, v.pfad);
    return [...vergleich.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)]
      .map(([, z]) => z)
      .filter((z) => z.includes(`data-label="${v.spalte}"`))
      .map((z) => [
        text(/<th\b[^>]*scope="row"[^>]*>([\s\S]*?)<\/th>/.exec(z)?.[1]),
        text(new RegExp(`<td\\b[^>]*data-label="${v.spalte}"[^>]*>([\\s\\S]*?)</td>`).exec(z)?.[1]),
      ]);
  }
  const TEST = {
    getestet_am: new Date('2026-12-01T00:00:00Z'),
    tester: 'Test Person',
    gemessen: { laenge_mm: 100 },
    bewertung: { funken: 4 },
  };
  const synthetisch = (name: string, eigenerTest?: unknown) =>
    ({
      id: 'synthetisch',
      collection: 'produkte',
      data: {
        name,
        kategorie: 'set',
        herstellerangaben: {},
        linkshaender: 'ungeprueft',
        kinderfreundlich: 'ja',
        ...(eigenerTest ? { eigenerTest } : {}),
      },
    }) as unknown as Produkt;

  // Only a product in the product table (a test of its own, or no measurements) that has measurements switches the
  // sentence on the measured sets. Each case says what the product table of the comparison shows for the product.
  it.each([
    {
      fall: 'with measurements only (no test of its own, so not in the product table)',
      name: 'Light My Fire Army',
      produkte: () => {
        const liste = produkteAusDateien();
        const p = liste.find((x) => x.id === 'set-light-my-fire-army');
        expect(p?.data.messungen, 'measured').toBeDefined();
        expect(p?.data.eigenerTest, 'no test of its own').toBeUndefined();
        Object.assign(p!.data, { kinderfreundlich: 'ja' });
        return liste;
      },
      inTabelle: false,
    },
    {
      fall: 'without measurements (in the product table)',
      name: 'Synthetisch nur Hersteller',
      produkte: () => [...produkteAusDateien(), synthetisch('Synthetisch nur Hersteller')],
      inTabelle: true,
    },
    {
      fall: 'with a test of its own but without measurements (in the product table)',
      name: 'Synthetisch getestet ohne Messungen',
      produkte: () => [...produkteAusDateien(), synthetisch('Synthetisch getestet ohne Messungen', TEST)],
      inTabelle: true,
    },
  ])(
    'sets, a product $fall suitable for children: changes nothing, the suitability of the measured sets stays unchecked',
    async ({ name, produkte, inTabelle }) => {
      stand.produkte = produkte();
      const inhalt = text(hauptteil(await seite(sprache)));
      expect(inhalt).toContain(`${soll.ungeprueft} ${soll.bisDahin}`);
      expect(inhalt).not.toContain(soll.spalte);
      const zeilen = await produkttabelle();
      expect(
        zeilen.filter(([n]) => n === name),
        `${name} in the product table of the comparison`,
      ).toEqual(inTabelle ? [[name, EIGNUNG[sprache].ja]] : []);
    },
  );

  it.each(['ja', 'nein'])(
    'sets, a measured and tested product with "%s": the sentence points to the column, and the product table of the comparison shows that value for it',
    async (wert) => {
      const liste = produkteAusDateien();
      const p = getestetMitEignung(liste, 'set-light-my-fire-army', wert);
      stand.produkte = liste;
      const inhalt = text(hauptteil(await seite(sprache)));
      expect(inhalt).toContain(soll.spalte);
      expect(inhalt).not.toContain(soll.ungeprueft);
      expect(inhalt).not.toContain(soll.bisDahin);
      // what the sentence points to: the column of the product table, with this product in it
      const v = VERGLEICH[sprache];
      const vergleich = await rendern(v.komponente, v.pfad);
      const zeilen = [...vergleich.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map(([, z]) => z);
      expect(
        zeilen.some((z) => new RegExp(`<th\\b[^>]*>\\s*${v.spalte}\\s*</th>`).test(z)),
        'column',
      ).toBe(true);
      // the product table is the one with that column; the measurement tables list the product as well
      const zeile = zeilen.filter(
        (z) =>
          z.includes(`data-label="${v.spalte}"`) &&
          text(/<th\b[^>]*scope="row"[^>]*>([\s\S]*?)<\/th>/.exec(z)?.[1]) === p.data.name,
      );
      expect(zeile, `row of ${p.data.name} in the product table`).toHaveLength(1);
      expect(text(new RegExp(`<td\\b[^>]*data-label="${v.spalte}"[^>]*>([\\s\\S]*?)</td>`).exec(zeile[0])?.[1])).toBe(
        EIGNUNG[sprache][wert],
      );
    },
  );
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
