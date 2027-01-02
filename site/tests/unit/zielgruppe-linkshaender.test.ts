// The target group page for left-handers (src/pages/blog/zielgruppe/[zielgruppe].astro, /blog/zielgruppe/linkshaender/,
// and src/pages/en/blog/audience/[audience].astro, /en/blog/audience/left-handers/) after the operator's text of
// 1 January 2027 (M21, .claude/rules/artikel.md „Linkshänder-Seite“; English: docs/glossar.md), rendered in the Astro
// container with the real articles and products (source files, sammlungen.ts and produktquellen.ts) and with changed
// ones:
// - right after the lead a box with one paragraph, „Der Set-Finder für Linkshänder zeigt dir, welches gemessene Set am
//   besten passt.“ / "The set finder for left-handers shows you which measured set fits best.", its one link to the set
//   finder of the language with the choice „#alter=ab18&hand=links&zweck=anfaenger“ (written out);
// - below it the H2 „Diese Striker haben mindestens zwei scharfe Kanten“ / "These strikers have at least two sharp
//   edges", a list of the names of exactly the measured strikers with at least `linkshaender_min_kanten` sharp edges
//   (src/data/set-regeln.json, read here from the raw files; the English name where the file has one), sorted by name in
//   the language, then „Die Kanten sind unterschiedlich lang. Kantenlänge und Griff stehen in der Tabelle mit elf
//   Strikern.“ / "The edges differ in length. Edge length and handle are in the table of eleven strikers.", its one link
//   to that section of the striker article (the id of its heading in the article source); then the articles as before;
// - the number words follow the data: „zwei“ / "two" is the rule of the file, „elf“ / "eleven" the number of measured
//   strikers, and the heading of that section of the article names the same number (so a new striker or another rule
//   turns this red, and the texts have to follow: .claude/rules/artikel.md);
// - the list follows the products: a striker with more or fewer edges comes in or drops out, one without the value or
//   without measurements is not named;
// - while the striker article is a draft, the heading, the list and the paragraph are gone (no link to a draft), the box
//   stays;
// - no other target group page has the box or the section;
// - the sources mark the operator's text with the date of the approval.
// That the link opens the set finder with „Linkshänder“ chosen: tests/e2e/zielgruppen.spec.ts; that check-site accepts
// the fragment and still reports a missing anchor: tests/unit/check-site-finder-fragment.test.ts.
import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import ZielgruppeDe from '../../src/pages/blog/zielgruppe/[zielgruppe].astro';
import ZielgruppeEn from '../../src/pages/en/blog/audience/[audience].astro';
import { url } from '../../src/lib/url';
import { ZIELGRUPPE_EN, zielgruppenMitEnglischerSeite } from '../e2e/artikelquellen';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';
import { abschnitte, anker } from './abschnitte';
import { produkteAusDateien, type Produkt } from './produktquellen';
import { sammlungAusDateien } from './sammlungen';

type Sprache = 'de' | 'en';
const SPRACHEN: Sprache[] = ['de', 'en'];

/** What getCollection gives: the source files, or what a test sets (reset after each test). */
const stand = vi.hoisted(() => ({
  ersetzt: {} as Partial<Record<'blog' | 'blog-en', readonly unknown[]>>,
  produkte: undefined as readonly unknown[] | undefined,
}));

vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  const { sammlungAusDateien: ausDateien } = await import('./sammlungen');
  const { produkteAusDateien: produkte, produkttexteAusDateien: texte } = await import('./produktquellen');
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: readonly unknown[] =
        name === 'blog' || name === 'blog-en'
          ? (stand.ersetzt[name] ?? ausDateien(name))
          : name === 'produkte'
            ? (stand.produkte ?? produkte())
            : name === 'produkttexte' || name === 'produkttexte-en'
              ? texte(name)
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

/** The rules of the set finder as the file has them (read raw, not through the code under test). */
const REGELN = JSON.parse(readFileSync(new URL('../../src/data/set-regeln.json', import.meta.url), 'utf8')) as {
  linkshaender_min_kanten: number;
};

/** The page per language, written out. */
const SEITE = {
  de: {
    komponente: ZielgruppeDe,
    pfad: 'blog/zielgruppe/linkshaender/',
    params: { zielgruppe: 'linkshaender' },
    quelle: 'src/pages/blog/zielgruppe/[zielgruppe].astro',
    kasten: 'Der Set-Finder für Linkshänder zeigt dir, welches gemessene Set am besten passt.',
    finder: ['Set-Finder für Linkshänder', 'set-finder/#alter=ab18&hand=links&zweck=anfaenger'],
    h2: (kanten: string) => `Diese Striker haben mindestens ${kanten} scharfe Kanten`,
    absatz: (anzahl: string) =>
      `Die Kanten sind unterschiedlich lang. Kantenlänge und Griff stehen in der Tabelle mit ${anzahl} Strikern.`,
    linktext: (anzahl: string) => `Tabelle mit ${anzahl} Strikern`,
    artikel: {
      sammlung: 'blog',
      id: 'striker-worauf-achten',
      pfad: 'blog/striker-worauf-achten/',
      ueberschrift: (anzahl: string) => `Was zeigen meine Messungen an ${anzahl} Strikern?`,
    },
    zahlwort: { 2: 'zwei', 3: 'drei', 4: 'vier', 10: 'zehn', 11: 'elf', 12: 'zwölf', 13: 'dreizehn' },
    ort: 'de',
  },
  en: {
    komponente: ZielgruppeEn,
    pfad: 'en/blog/audience/left-handers/',
    params: { audience: 'left-handers' },
    quelle: 'src/pages/en/blog/audience/[audience].astro',
    kasten: 'The set finder for left-handers shows you which measured set fits best.',
    finder: ['set finder for left-handers', 'en/set-finder/#alter=ab18&hand=links&zweck=anfaenger'],
    h2: (kanten: string) => `These strikers have at least ${kanten} sharp edges`,
    absatz: (anzahl: string) =>
      `The edges differ in length. Edge length and handle are in the table of ${anzahl} strikers.`,
    linktext: (anzahl: string) => `table of ${anzahl} strikers`,
    artikel: {
      sammlung: 'blog-en',
      id: 'buying-a-striker',
      pfad: 'en/blog/buying-a-striker/',
      ueberschrift: (anzahl: string) => `What do my measurements of ${anzahl} strikers show?`,
    },
    zahlwort: { 2: 'two', 3: 'three', 4: 'four', 10: 'ten', 11: 'eleven', 12: 'twelve', 13: 'thirteen' },
    ort: 'en-GB',
  },
} as const;

const zahlwort = (sprache: Sprache, n: number) => (SEITE[sprache].zahlwort as Record<number, string>)[n] ?? String(n);

// --- HTML helpers ----------------------------------------------------------------------------------------------------

/** Text of a piece of HTML as shown: tags removed without a space, entities decoded, white space collapsed. */
const text = (html: string | undefined) =>
  entitaeten((html ?? '').replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();

/** Links of a piece of HTML as [text, href]. */
const links = (html: string) =>
  [...html.matchAll(/<a\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/a>/g)].map(([, attrs, inhalt]) => [
    text(inhalt),
    tags(`<a${attrs}>`, 'a')[0].href,
  ]);

function rendern(
  sprache: Sprache,
  pfad: string = SEITE[sprache].pfad,
  params: Record<string, string> = SEITE[sprache].params,
) {
  return container.renderToString(SEITE[sprache].komponente as unknown as Komponente, {
    params,
    request: new Request(new URL(url(pfad), SITE_URL)),
  });
}

/** The content of the page from the end of its lead up to its article list (or the end of the main content). */
async function kopf(sprache: Sprache): Promise<string> {
  const html = await rendern(sprache);
  const main = /<main\b[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1];
  expect(main, '<main>').toBeDefined();
  const lead = /<p class="lead"[^>]*>[\s\S]*?<\/p>/.exec(main!);
  expect(lead, 'the lead').not.toBeNull();
  const rest = main!.slice(lead!.index + lead![0].length);
  const liste = rest.search(/<ul class="artikel-liste"|<div class="box box-info"/);
  return liste < 0 ? rest : rest.slice(0, liste);
}

/**
 * The measured strikers with enough sharp edges, read from products here (not through messdaten()): the name in the
 * language (the English one where the file has one), sorted by name in the language.
 */
function erwarteteStriker(sprache: Sprache, produkte: readonly Produkt[]): string[] {
  return produkte
    .filter(
      (p) =>
        p.data.kategorie === 'striker' &&
        p.data.messungen &&
        (p.data.messungen.scharfe_kanten ?? -1) >= REGELN.linkshaender_min_kanten,
    )
    .map((p) => (sprache === 'en' ? (p.data.name_en ?? p.data.name) : p.data.name))
    .sort((a, b) => a.localeCompare(b, SEITE[sprache].ort));
}

/** The number of measured strikers in the products. */
const gemesseneStriker = (produkte: readonly Produkt[]) =>
  produkte.filter((p) => p.data.kategorie === 'striker' && p.data.messungen).length;

/** The section after the box: its H2, the items of its list and its paragraphs (HTML). */
function abschnitt(kopfteil: string) {
  const box = /<div class="box"[^>]*>[\s\S]*?<\/div>/.exec(kopfteil);
  expect(box, 'the box').not.toBeNull();
  const teil = kopfteil.slice(box!.index + box![0].length);
  const h2 = [...teil.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map(([, t]) => text(t));
  const ul = /<ul\b[^>]*>([\s\S]*?)<\/ul>/.exec(teil)?.[1];
  const namen = [...(ul ?? '').matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(([, t]) => text(t));
  const absaetze = [...teil.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(([, p]) => p);
  return { h2, namen, absaetze };
}

describe.each(SPRACHEN)('%s page for left-handers (operator, 1 January 2027)', (sprache) => {
  const soll = SEITE[sprache];

  it('right after the lead the box with the link to the set finder for left-handers, then the heading on the strikers, their list and the paragraph with the link to the table; nothing else before the articles', async () => {
    const teil = await kopf(sprache);
    expect(
      [...teil.matchAll(/<(div|p|h2|h3|ul|ol|li|details|section|aside|figure)\b([^>]*)>/g)].map(
        ([, name, attrs]) => `${name}${/class="box"/.test(attrs) ? '.box' : ''}`,
      ),
      'the blocks between the lead and the articles',
    ).toEqual(['div.box', 'p', 'h2', 'ul', ...erwarteteStriker(sprache, produkteAusDateien()).map(() => 'li'), 'p']);
    const kasten = /<div class="box"[^>]*>([\s\S]*?)<\/div>/.exec(teil)?.[1] ?? '';
    expect(text(kasten), 'the box').toBe(soll.kasten);
    expect(links(kasten), 'the link of the box').toEqual([[soll.finder[0], url(soll.finder[1])]]);
  });

  it('the heading, the names of the measured strikers with at least as many sharp edges as the rule asks (from the files), sorted by name, and the paragraph with its link to the section of the published striker article whose heading has that id; the number words follow the data', async () => {
    const produkte = produkteAusDateien();
    const { h2, namen, absaetze } = abschnitt(await kopf(sprache));
    const kanten = zahlwort(sprache, REGELN.linkshaender_min_kanten);
    const anzahl = zahlwort(sprache, gemesseneStriker(produkte));
    expect(h2, 'the heading').toEqual([soll.h2(kanten)]);
    const erwartet = erwarteteStriker(sprache, produkte);
    expect(namen, 'the strikers').toEqual(erwartet);
    // control of the data: some measured strikers have fewer edges and are left out; the Wildo and the Sharpal are in,
    // the Ödland (one edge) is not
    expect(erwartet.length, 'named').toBeGreaterThan(0);
    expect(erwartet.length, 'fewer than all measured strikers').toBeLessThan(gemesseneStriker(produkte));
    expect(namen).toEqual(expect.arrayContaining(['Wildo Fire-Flash Pro Large', 'Sharpal 129N']));
    expect(namen).not.toContain('Ödland XXL 20 cm');
    expect(absaetze.map(text), 'the paragraph after the list').toEqual([soll.absatz(anzahl)]);
    // the link: the heading of the section in the published article names the same number, and its id is the anchor
    const artikel = sammlungAusDateien(soll.artikel.sammlung).find((a) => a.id === soll.artikel.id);
    expect(artikel?.data.draft ?? true, `${soll.artikel.id} published`).toBe(false);
    const ueberschrift = soll.artikel.ueberschrift(anzahl);
    const titel = abschnitte(artikel!.body ?? '').map((a) => a.titel);
    expect(
      titel.filter((t) => t === ueberschrift),
      `## ${ueberschrift}`,
    ).toHaveLength(1);
    expect(links(absaetze[0]), 'the link of the paragraph').toEqual([
      [soll.linktext(anzahl), url(`${soll.artikel.pfad}#${anker(ueberschrift)}`)],
    ]);
  });

  it('the list follows the products: a striker given more edges comes in, one given fewer drops out, one without the value or without measurements is not named', async () => {
    const produkte = produkteAusDateien();
    const setzen = (id: string, aendern: (p: Produkt) => void) => {
      const p = produkte.find((x) => x.id === id);
      expect(p?.data.messungen, `${id}: measured`).toBeDefined();
      aendern(p!);
    };
    const mit = (id: string, kanten: number | undefined) =>
      setzen(id, (p) => Object.assign(p.data.messungen!, { scharfe_kanten: kanten }));
    mit('striker-ember-rock-xxl', REGELN.linkshaender_min_kanten);
    mit('striker-sharpal-129n', REGELN.linkshaender_min_kanten - 1);
    mit('striker-exotac-polystriker-xl', undefined);
    // two strikers of no set (synthetic): one with many edges but no measurements, one measured with one edge more
    // than the rule asks
    const vorlage = produkte.find((x) => x.id === 'striker-wildo-fire-flash-pro-large')!;
    const kopie = (id: string, name: string, messungen: Produkt['data']['messungen']) =>
      ({ ...vorlage, id, data: { ...vorlage.data, name, name_en: undefined, messungen } }) as Produkt;
    produkte.push(
      kopie('striker-ungemessen', 'Ungemessener Striker', undefined),
      kopie('striker-synthetisch', 'Aaa Synthetischer Striker', {
        ...vorlage.data.messungen!,
        scharfe_kanten: REGELN.linkshaender_min_kanten + 1,
      }),
    );
    stand.produkte = produkte;
    const { namen } = abschnitt(await kopf(sprache));
    expect(namen).toEqual(erwarteteStriker(sprache, produkte));
    expect(namen).toContain('Ember Rock XXL');
    expect(namen[0], 'sorted by name').toBe('Aaa Synthetischer Striker');
    for (const weg of ['Sharpal 129N', 'Exotac polySTRIKER XL', 'Ungemessener Striker'])
      expect(namen).not.toContain(weg);
  });

  it("marks the operator's text in the source with the date of the approval", () => {
    expect(readFileSync(new URL(`../../${soll.quelle}`, import.meta.url), 'utf8')).toContain(
      'TEXT VOM BETREIBER (freigegeben am 2027-01-01)',
    );
  });
});

describe('German page for left-handers with the striker article a draft', () => {
  it('has the box, but neither the heading on the strikers nor their list nor a link to the draft', async () => {
    stand.ersetzt = {
      blog: sammlungAusDateien('blog').map((a) =>
        a.id === 'striker-worauf-achten' ? { ...a, data: { ...a.data, draft: true } } : a,
      ),
      // a German draft has no published translation (artikelpaare.ts refuses one)
      'blog-en': sammlungAusDateien('blog-en').filter((a) => a.id !== 'buying-a-striker'),
    };
    const html = await rendern('de');
    const teil = await kopf('de');
    expect(text(/<div class="box"[^>]*>([\s\S]*?)<\/div>/.exec(teil)?.[1]), 'the box').toBe(SEITE.de.kasten);
    const { h2, namen } = abschnitt(teil);
    expect(h2, 'the heading on the strikers').toEqual([]);
    expect(namen, 'the list of strikers').toEqual([]);
    expect(
      links(html).filter(([, href]) => href?.startsWith(url(SEITE.de.artikel.pfad))),
      'links to the draft',
    ).toEqual([]);
  });
});

describe('the other target group pages', () => {
  const istFinderLink = ([, href]: string[]) => /set-finder\/#/.test(href ?? '');

  it('no other German target group page has the box or the section on the strikers', async () => {
    const andere = Object.keys(ZIELGRUPPE_EN).filter((z) => z !== 'linkshaender');
    expect(andere.length, 'other groups').toBeGreaterThan(5);
    for (const z of andere) {
      const html = await rendern('de', `blog/zielgruppe/${z}/`, { zielgruppe: z });
      expect(links(html).filter(istFinderLink), `${z}: link to the set finder with a choice`).toEqual([]);
      expect(html, z).not.toContain(SEITE.de.h2(zahlwort('de', REGELN.linkshaender_min_kanten)));
    }
  });

  it('no other English audience page has the box or the section on the strikers', async () => {
    const andere = zielgruppenMitEnglischerSeite().filter((z) => z !== 'linkshaender');
    expect(andere.length, 'other groups with an English page').toBeGreaterThan(3);
    for (const z of andere) {
      const id = ZIELGRUPPE_EN[z as keyof typeof ZIELGRUPPE_EN];
      const html = await rendern('en', `en/blog/audience/${id}/`, { audience: id });
      expect(links(html).filter(istFinderLink), `${z}: link to the set finder with a choice`).toEqual([]);
      expect(html, z).not.toContain(SEITE.en.h2(zahlwort('en', REGELN.linkshaender_min_kanten)));
    }
  });
});
