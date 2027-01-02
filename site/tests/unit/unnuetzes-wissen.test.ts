// The page "Unnützes Wissen für Nerds" (src/pages/unnuetzes-wissen.astro, /unnuetzes-wissen/) and, since 28 December
// 2026, its translation "Useless knowledge for nerds" (src/pages/en/useless-knowledge.astro, /en/useless-knowledge/),
// both src/components/UnnuetzesWissen.astro with the entries of src/data/unnuetzes-wissen.ts (EINTRAEGE, EINTRAEGE_EN),
// rendered in the Astro container with the real articles (sammlungen.ts):
// - per page one H1 ("Unnützes Wissen für Nerds", "Useless knowledge for nerds"); in the main content one H2 per entry of
//   its language, in their order, with the id of the entry, and no other H2; under each H2 the paragraphs of the entry,
//   in order; the examples of an entry, if it has any, after their lead-in as a list: per example the term in quotes, a
//   link to the shop with its title, and the access date as <time> in the language of the page;
// - the data: ids unique, lower case words joined by hyphens, none the same as an id of the layout (Base.astro with
//   header and footer, rendered here: inhalt, hauptmenue ...), and every id of the rendered page unique; access dates
//   real dates in the form YYYY-MM-DD, not after today (Europe/Berlin, as check-site counts it); every example address
//   an absolute https address of another host than the site;
// - the translation follows the original: the same entries with the same ids in the same order, as many paragraphs,
//   the same examples (term, address, access date), a table with as many columns and rows, each row with the same
//   source address and the same set (its English name where the product data has one, name_en), and a sentence after
//   the table where the original has one;
// - language markup of the English page (WCAG 3.1.2, operator's order of 28 December 2026): every German trade name a
//   paragraph of the original quotes („…“) is a <q lang="de"> in the same paragraph of the translation, in the same order,
//   as is the term of every example; the German product titles of the examples (field `deutsch`) are <cite lang="de">
//   inside their link, the others unmarked; nothing else in the main content carries lang, and the page writes no
//   quotation marks of its own around a <q> (the browser draws them; that they are English single ones:
//   tests/e2e/sprachen.spec.ts);
// - the pair: SEITEN has both paths; each page has the hreflang alternates of the pair (x-default the German one), the
//   language switcher to the other, breadcrumbs (start page, the page under its menu name) the same as the
//   BreadcrumbList, and one WebPage in the JSON-LD in its language; which navigation entry is marked current:
//   kopf-fuss.test.ts;
// - llms.txt lists the German page once, under the name of its H1 (llms.txt stays German only).
// - the trade name „Multifunktionsschaber“ (order of 28 December 2026: at 390 px the browser hyphenated it
//   „Multifunkti-onsschaber“): wherever a page shows it, it has a soft hyphen (U+00AD) after „Multifunktions“, and the
//   main content has no other one; the data, the head (title, descriptions) and the JSON-LD have none. The texts are
//   compared without soft hyphens, as a reader sees them on one line. Where the browser then breaks the word:
//   tests/e2e/sprachen.spec.ts.
// - an entry with a table (since 27 December 2026, „Welches Feuerstahl-Set hat FireCord?“): after its paragraphs a table
//   in the scroll region of the site (tabelle-scroll tabelle-stapel, focusable, a region named „Tabelle: “ / "Table: "
//   and the H2), its head as column headers, the first cell of each row as the row header, every other cell with the
//   heading of its column as data-label (the stacked view on small screens), number and unit kept together; the source
//   of a row, if it has one, a link on the text of its last cell, an https address of another host, a proof and never a
//   shop search, an affiliate address or Amazon; then the sentence after the table. The data: as many cells per row as
//   headings. The FireCord table names each of the twelve measured sets once (src/content/produkte), and what its
//   paragraphs say follows from its rows (one set with FireCord, the Exotac; three more with extras).
// - the page title (operator's approval of 1 January 2027, M28 28c), written out: „Unnützes Wissen zu Feuerstahl und
//   Striker“ / "Useless knowledge: ferro rods and strikers" in <title> (with the site name after " | ", at most 60
//   characters) and og:title (without it); the H1, the WebPage, the menu name and llms.txt keep theirs.
// - the text column (operator, 2 January 2027): in both languages the main content stands in the narrow frame of the
//   articles, one <div class="container schmal"> right inside <main> that holds the breadcrumbs and the text, as on the
//   article pages (their template, the control); no wide frame besides it. Where that puts the text on the screen:
//   tests/e2e/aufklapper.spec.ts.
// The rest of the wording of the frame (meta description, the lead-in of the examples) is left to the page: the texts of
// the entries are compared with the data, not written out here. Only the length of the meta description is checked (50 to
// 155 characters, as for the other pages with a description of their own; og:description the same). That the English
// page has no German running text outside its marked elements (and the product name „Ödland XXL“, AUSNAHMEN in
// sprachen.ts), the switcher and hreflang of the delivered pair, and the date format of every <time>:
// tests/e2e/sprachen.spec.ts; that both are in the sitemap, accessible and do not scroll sideways: seiten.spec.ts; no
// external resource (script, stylesheet, image ...): check-site (b) for every page in dist/ (npm test).
import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { SITE_URL as GEBAUTE_ADRESSE } from '../../adresse.mjs';
import { EINTRAEGE, EINTRAEGE_EN, type Eintrag } from '../../src/data/unnuetzes-wissen';
import Base from '../../src/layouts/Base.astro';
import { SEITEN } from '../../src/lib/sprache';
import { absoluteUrl, url } from '../../src/lib/url';
import { GET as llmsTxt } from '../../src/pages/llms.txt';
import UnnuetzesWissenEn from '../../src/pages/en/useless-knowledge.astro';
import UnnuetzesWissen from '../../src/pages/unnuetzes-wissen.astro';
import type { Sprache } from '../e2e/hilfen';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';

vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  const { sammlungAusDateien } = await import('./sammlungen');
  const { produkteAusDateien: produkte } = await import('./produktquellen');
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: readonly unknown[] =
        name === 'blog' || name === 'blog-en' ? sammlungAusDateien(name) : name === 'produkte' ? produkte() : [];
      return eintraege.filter((e) => !filter || filter(e));
    },
  };
});

/** The pages, written out (not read from src/lib/url.ts, SEITEN, src/lib/ui.ts or the page). */
const PFAD = 'unnuetzes-wissen/';
const H1 = 'Unnützes Wissen für Nerds';
const SEITE = {
  de: {
    komponente: UnnuetzesWissen,
    pfad: PFAD,
    h1: H1,
    seitentitel: 'Unnützes Wissen zu Feuerstahl und Striker',
    seitenname: 'Funken & Stahl',
    menuename: 'Unnützes Wissen',
    start: 'Start',
    lang: 'de-DE',
    tabelle: 'Tabelle',
    eintraege: EINTRAEGE,
  },
  en: {
    komponente: UnnuetzesWissenEn,
    pfad: 'en/useless-knowledge/',
    h1: 'Useless knowledge for nerds',
    // since 1 January 2027 (operator's approval, M28 28c); the H1 stays
    seitentitel: 'Useless knowledge: ferro rods and strikers',
    seitenname: 'Sparks & Steel',
    // the menu name since 28 December 2026 (operator's decision); H1 and address stay
    menuename: 'Trivia',
    start: 'Home',
    lang: 'en-GB',
    tabelle: 'Table',
    eintraege: EINTRAEGE_EN,
  },
} as const;
const SPRACHEN: Sprache[] = ['de', 'en'];
/** Hosts of the site itself: the address of the build (adresse.mjs) and the domain of the operators. */
const EIGENE_HOSTS = [new URL(GEBAUTE_ADRESSE).hostname, 'funkenundstahl.de', 'www.funkenundstahl.de'];

const SITE_URL = 'https://www.example.org';
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
});

const anfrage = (pfad: string) => ({ request: new Request(new URL(url(pfad), SITE_URL)) });
const seite = (sprache: Sprache = 'de') =>
  container.renderToString(SEITE[sprache].komponente, anfrage(SEITE[sprache].pfad));
/** The layout alone (header, footer, head) around an empty main content, at a path of either language. */
const rahmen = (pfad: string) =>
  container.renderToString(Base, {
    ...anfrage(pfad),
    props: { title: 'Titel', description: 'Beschreibung' },
    slots: { default: '<h1>Titel</h1>' },
  });

/** A soft hyphen (U+00AD): the browser draws it only at a line break. */
const SHY = '\u00ad';
/** A soft hyphen as the HTML may write it: the character or a character reference. */
const SHY_IM_HTML = /\u00ad|&shy;|&#0*173;|&#x0*ad;/i;

/** Text of a piece of HTML as a reader sees it in one line: no tags, entities decoded, no soft hyphens, white space collapsed. */
const text = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ' '))
    .replaceAll(SHY, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,:;)])/g, '$1')
    .replace(/([(„])\s+/g, '$1')
    .replace(/\s+“/g, '“')
    .trim();

/** The element that starts with the first match of `start` (an opening tag of `name`), up to its own closing tag. */
function element(html: string, start: RegExp, name: string): string {
  const m = start.exec(html);
  expect(m, `${start}`).not.toBeNull();
  const re = new RegExp(`<(/?)${name}\\b[^>]*>`, 'gi');
  re.lastIndex = m!.index;
  let tiefe = 0;
  for (let t = re.exec(html); t; t = re.exec(html)) {
    tiefe += t[1] ? -1 : 1;
    if (tiefe === 0) return html.slice(m!.index, t.index + t[0].length);
  }
  throw new Error(`no end of ${start}`);
}

/** Links of a piece of HTML: attributes and text. */
const links = (html: string): (Partial<Record<string, string>> & { text: string })[] =>
  [...html.matchAll(/<a\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/a>/g)].map(([, attrs, inhalt]) => ({
    ...tags(`<a${attrs}>`, 'a')[0],
    text: text(inhalt),
  }));

/** Inner HTML of every element `name` in a piece of HTML (not nested). */
const inhalte = (html: string, name: string) =>
  [...html.matchAll(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`, 'g'))].map(([, inhalt]) => inhalt);

const hauptteil = (html: string) => element(html, /<main\b[^>]*>/, 'main');

/** Every id attribute of a piece of HTML. */
const ids = (html: string) =>
  tags(html, '[a-z][a-z0-9-]*')
    .map((t) => t.id)
    .filter((id): id is string => id !== undefined);

/**
 * The main content cut at its H2s: per H2 its attributes, its text and the HTML up to the next H2 (or the end of the
 * main content).
 */
function abschnitte(main: string): { attrs: Record<string, string>; titel: string; rumpf: string }[] {
  const h2 = [...main.matchAll(/<h2\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/h2>/g)];
  return h2.map((m, i) => ({
    attrs: tags(`<h2${m[1]}>`, 'h2')[0],
    titel: text(m[2]),
    rumpf: main.slice(m.index + m[0].length, i + 1 < h2.length ? h2[i + 1].index : main.length),
  }));
}

/** A date YYYY-MM-DD as the German pages write it ("13. Dezember 2026"), written out with Intl, not with src/lib. */
const deutschesDatum = (iso: string) =>
  new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  );

/** The same in British English ("13 December 2026"). */
const englischesDatum = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  );

/** A <q lang="de"> of the English page as a reader sees it: the term in the English single quotation marks. */
const mitZeichen = (html: string) => html.replace(/<q lang="de">([^<]*)<\/q>/g, '‘$1’');

/** The German terms a text of the original quotes („…“), in order. */
const zitierteBegriffe = (absatz: string) => [...absatz.matchAll(/„([^“]*)“/g)].map(([, t]) => t);

const pfadVon = (adresse: unknown) => new URL(String(adresse)).pathname;

/** Every JSON-LD node of the page (arrays flattened). */
const jsonLd = (html: string) =>
  [...html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].flatMap(
    ([, json]) => [JSON.parse(json)].flat() as Record<string, unknown>[],
  );

/** Today in Europe/Berlin as YYYY-MM-DD, as check-site (j) counts it. */
const heute = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date());

const BEISPIELE = EINTRAEGE.flatMap((e) => (e.beispiele?.liste ?? []).map((b) => ({ eintrag: e.id, ...b })));
const MIT_TABELLE = EINTRAEGE.filter((e) => e.tabelle);
const NB = '\u00a0';

describe('the data of the page (src/data/unnuetzes-wissen.ts)', () => {
  it('has entries, each with a title and paragraphs; the ids are unique, lower case words joined by hyphens', () => {
    expect(EINTRAEGE.length, 'entries').toBeGreaterThan(0);
    for (const e of EINTRAEGE) {
      expect(e.titel.trim(), `title of ${e.id}`).not.toBe('');
      expect(e.absaetze.length, `paragraphs of ${e.id}`).toBeGreaterThan(0);
      expect(
        e.absaetze.filter((a) => a.trim() === ''),
        `empty paragraphs of ${e.id}`,
      ).toEqual([]);
      if (e.beispiele) expect(e.beispiele.liste.length, `examples of ${e.id}`).toBeGreaterThan(0);
    }
    const alle = EINTRAEGE.map((e) => e.id);
    expect(
      alle.filter((id) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)),
      'ids not lower case words with hyphens',
    ).toEqual([]);
    expect(
      alle.filter((id, i) => alle.indexOf(id) !== i),
      'ids used twice',
    ).toEqual([]);
  });

  it('no id of an entry is an id of the layout (header, footer, main content)', async () => {
    const layout = new Set(ids(await rahmen(PFAD)));
    expect([...layout], 'ids of the layout (control)').toEqual(expect.arrayContaining(['inhalt', 'hauptmenue']));
    expect(EINTRAEGE.map((e) => e.id).filter((id) => layout.has(id))).toEqual([]);
  });

  it('every access date is a real date YYYY-MM-DD and not after today (Europe/Berlin)', () => {
    expect(BEISPIELE.length, 'examples').toBeGreaterThan(0);
    const tag = heute();
    for (const b of BEISPIELE) {
      expect(b.abgerufen, `${b.eintrag}: ${b.url}`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const datum = new Date(`${b.abgerufen}T00:00:00Z`);
      expect(Number.isNaN(datum.getTime()), `${b.abgerufen} is a date`).toBe(false);
      expect(datum.toISOString().slice(0, 10), `${b.abgerufen} is a real calendar day`).toBe(b.abgerufen);
      expect(b.abgerufen <= tag, `${b.abgerufen} not after today (${tag}): ${b.url}`).toBe(true);
    }
  });

  it('every example address is an absolute https address of another host than the site', () => {
    for (const b of BEISPIELE) {
      expect(() => new URL(b.url), b.url).not.toThrow();
      const u = new URL(b.url);
      expect(b.url.startsWith('https://'), `${b.url} absolute https`).toBe(true);
      expect(u.protocol, b.url).toBe('https:');
      expect(u.hostname, `${b.url}: a host with a domain`).toMatch(/^(?!-)[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/);
      expect(EIGENE_HOSTS, `${b.url}: not the site itself`).not.toContain(u.hostname);
      expect([u.username, u.password], `${b.url}: no credentials`).toEqual(['', '']);
    }
  });
});

describe('the translation (EINTRAEGE_EN)', () => {
  it('has the entries of the original with the same ids in the same order, as many paragraphs each, the same examples and a sentence after the table where the original has one', () => {
    expect(EINTRAEGE_EN.map((e) => [e.id, e.absaetze.length])).toEqual(EINTRAEGE.map((e) => [e.id, e.absaetze.length]));
    for (const [i, e] of EINTRAEGE_EN.entries()) {
      const original = EINTRAEGE[i];
      expect(e.titel.trim(), `title of ${e.id}`).not.toBe('');
      expect(
        e.absaetze.filter((a) => a.trim() === ''),
        `empty paragraphs of ${e.id}`,
      ).toEqual([]);
      // the examples: the same term (German, as the shop writes it), address and access date, in the same order
      const beispiele = (x: Eintrag) => (x.beispiele?.liste ?? []).map((b) => [b.begriff, b.url, b.abgerufen]);
      expect(beispiele(e), `examples of ${e.id}`).toEqual(beispiele(original));
      expect(e.beispiele?.einleitung.trim() !== '', `lead-in of ${e.id}`).toBe(true);
      expect(e.nachsatz === undefined, `sentence after the table of ${e.id}`).toBe(original.nachsatz === undefined);
    }
  });

  it('every table has as many columns and rows as in the original, each row the same source address and the same set (its English name where the product data has one)', async () => {
    const { produkteAusDateien } = await import('./produktquellen');
    const sets = produkteAusDateien().filter((p) => p.data.kategorie === 'set');
    /** The English name of the set of this name, if the product data has one (name_en), else the name. */
    const englisch = (name: string) => sets.find((p) => p.data.name === name)?.data.name_en ?? name;
    let zeilen = 0;
    for (const [i, e] of EINTRAEGE_EN.entries()) {
      const original = EINTRAEGE[i].tabelle;
      expect(e.tabelle === undefined, `table of ${e.id}`).toBe(original === undefined);
      if (!e.tabelle || !original) continue;
      expect(e.tabelle.kopf.length, `columns of ${e.id}`).toBe(original.kopf.length);
      expect(
        e.tabelle.zeilen.map((z) => [z.zellen.length, z.url]),
        `rows of ${e.id}: cells and source`,
      ).toEqual(original.zeilen.map((z) => [original.kopf.length, z.url]));
      // the row header: the set of the original row, under its English name if it has one
      expect(
        e.tabelle.zeilen.map((z) => z.zellen[0]),
        `sets of ${e.id}`,
      ).toEqual(original.zeilen.map((z) => englisch(z.zellen[0])));
      zeilen += e.tabelle.zeilen.length;
    }
    // control: the FireCord table is compared, and one of its sets has an English name (Beast 8)
    expect(zeilen, 'rows compared').toBeGreaterThan(0);
    expect(
      EINTRAEGE.flatMap((e) => e.tabelle?.zeilen ?? []).filter((z) => englisch(z.zellen[0]) !== z.zellen[0]).length,
      'sets with an English name',
    ).toBeGreaterThan(0);
  });
});

describe.each(SPRACHEN)('the %s page', (sprache) => {
  const soll = SEITE[sprache];
  const eintraege: readonly Eintrag[] = soll.eintraege;

  it(`one H1; one H2 per entry, in order, with its id and its paragraphs, and no other H2`, async () => {
    const html = await seite(sprache);
    expect(inhalte(html, 'h1').map(text)).toEqual([soll.h1]);
    const teile = abschnitte(hauptteil(html));
    expect(teile.map((t) => [t.attrs.id, t.titel])).toEqual(eintraege.map((e) => [e.id, e.titel]));
    for (const [i, e] of eintraege.entries()) {
      // as a reader sees them: on the English page with the quotation marks the browser draws around a <q>
      const absaetze = inhalte(teile[i].rumpf, 'p').map((p) => text(mitZeichen(p)));
      expect(absaetze.slice(0, e.absaetze.length), `paragraphs under „${e.titel}“`).toEqual(
        e.absaetze.map((a) => text(a)),
      );
    }
  });

  it('shows the examples of each entry after their lead-in: the term, the link to the shop and the access date', async () => {
    const teile = abschnitte(hauptteil(await seite(sprache)));
    let gezeigt = 0;
    for (const [i, e] of eintraege.entries()) {
      const rumpf = teile[i].rumpf;
      const punkte = inhalte(rumpf, 'li');
      if (!e.beispiele) {
        expect(punkte, `no examples under „${e.titel}“`).toEqual([]);
        continue;
      }
      const einleitung = text(e.beispiele.einleitung);
      const stelle = text(rumpf).indexOf(einleitung);
      expect(stelle, `lead-in under „${e.titel}“`).toBeGreaterThanOrEqual(0);
      expect(stelle, `lead-in before the examples of „${e.titel}“`).toBeLessThan(text(rumpf).indexOf(text(punkte[0])));
      expect(punkte, `examples under „${e.titel}“`).toHaveLength(e.beispiele.liste.length);
      for (const [j, b] of e.beispiele.liste.entries()) {
        const punkt = punkte[j];
        const wo = `„${e.titel}“, example ${j + 1}`;
        // German: the title of the shop; English: the product, its title marked as German if it is, "at" the shop
        const titel = sprache === 'de' ? b.titel : `${b.produkt}${b.shop ? ` at ${b.shop}` : ''}`;
        expect(
          links(punkt).map((l) => [l.href, l.text]),
          `${wo}: one link to the shop`,
        ).toEqual([[b.url, titel]]);
        const zeit = tags(punkt, 'time');
        expect(
          zeit.map((t) => t.datetime),
          `${wo}: the access date as <time>`,
        ).toEqual([b.abgerufen]);
        const datum = sprache === 'de' ? deutschesDatum(b.abgerufen) : englischesDatum(b.abgerufen);
        expect(inhalte(punkt, 'time').map(text), `${wo}: date in the language of the page`).toEqual([datum]);
        expect(text(mitZeichen(punkt)), `${wo}: term, title and access date`).toBe(
          sprache === 'de'
            ? `„${b.begriff}“: ${b.titel}, abgerufen am ${datum}`
            : `‘${b.begriff}’: ${titel}, retrieved on ${datum}`,
        );
        if (sprache === 'en') {
          // the term is a German word, the title of a German product as well, inside its link
          expect(
            [...punkt.matchAll(/<q\b([^>]*)>([^<]*)<\/q>/g)].map(([, a, t]) => [a.trim(), t.replaceAll(SHY, '')]),
            `${wo}: the term as <q lang="de">`,
          ).toEqual([['lang="de"', b.begriff]]);
          const link = inhalte(punkt, 'a')[0];
          expect(
            [...link.matchAll(/<cite\b([^>]*)>([^<]*)<\/cite>/g)].map(([, a, t]) => [a.trim(), t]),
            `${wo}: the German product title as <cite lang="de"> in the link`,
          ).toEqual(b.deutsch ? [['lang="de"', b.produkt]] : []);
        }
        gezeigt += 1;
      }
    }
    expect(gezeigt, 'examples shown').toBe(BEISPIELE.length);
  });

  it('the page title of 1 January 2027 in <title> (with the site name, at most 60 characters) and og:title, the H1 unchanged', async () => {
    const html = await seite(sprache);
    const titel = inhalte(html, 'title').map(text);
    expect(titel).toEqual([`${soll.seitentitel} | ${soll.seitenname}`]);
    expect([...titel[0]].length, titel[0]).toBeLessThanOrEqual(60);
    expect(
      tags(html, 'meta')
        .filter((m) => m.property === 'og:title')
        .map((m) => m.content),
      'og:title',
    ).toEqual([soll.seitentitel]);
    expect(inhalte(html, 'h1').map(text), 'H1').toEqual([soll.h1]);
    expect(soll.seitentitel).not.toBe(soll.h1);
  });

  it('every id of the page is unique', async () => {
    const alle = ids(await seite(sprache));
    expect(alle.length, 'ids on the page').toBeGreaterThan(eintraege.length);
    expect(alle.filter((id, i) => alle.indexOf(id) !== i)).toEqual([]);
  });

  it('one meta description of 50 to 155 characters, og:description the same', async () => {
    const meta = tags(await seite(sprache), 'meta');
    const beschreibungen = meta.filter((m) => m.name === 'description').map((m) => m.content ?? '');
    expect(beschreibungen, 'meta descriptions').toHaveLength(1);
    expect([...beschreibungen[0]].length, beschreibungen[0]).toBeGreaterThanOrEqual(50);
    expect([...beschreibungen[0]].length, beschreibungen[0]).toBeLessThanOrEqual(155);
    expect(meta.filter((m) => m.property === 'og:description').map((m) => m.content)).toEqual(beschreibungen);
  });

  it('the pair: hreflang alternates and the switcher to the other page; breadcrumbs and BreadcrumbList; one WebPage in its language', async () => {
    const html = await seite(sprache);
    const [de, en] = [SEITE.de.pfad, SEITE.en.pfad];
    expect(
      tags(html, 'link')
        .filter((l) => l.rel === 'alternate' && l.hreflang !== undefined)
        .map((l) => [l.hreflang, pfadVon(l.href)]),
    ).toEqual([
      ['de', url(de)],
      ['en', url(en)],
      ['x-default', url(de)],
    ]);
    const umschalter = element(html, /<nav\b[^>]*\bclass="sprachwahl"[^>]*>/, 'nav');
    expect(links(umschalter).map((l) => [l.hreflang, l.href, l['aria-current']])).toEqual([
      ['de', url(de), sprache === 'de' ? 'page' : undefined],
      ['en', url(en), sprache === 'en' ? 'page' : undefined],
    ]);
    // the trail: the start page of the language under its menu name, then this page under its menu name, not linked
    const krumen = element(html, /<nav\b[^>]*\bclass="krumen"[^>]*>/, 'nav');
    expect(
      [...krumen.matchAll(/<li\b([^>]*)>([\s\S]*?)<\/li>/g)].map(([, attrs, inhalt]) => [
        text(inhalt),
        links(inhalt)[0]?.href,
        tags(`<li${attrs}>`, 'li')[0]['aria-current'],
      ]),
    ).toEqual([
      [soll.start, url(sprache === 'de' ? '' : 'en/'), undefined],
      [soll.menuename, undefined, 'page'],
    ]);
    const knoten = jsonLd(html);
    const liste = knoten.filter((k) => k['@type'] === 'BreadcrumbList');
    expect(liste).toHaveLength(1);
    expect(
      (liste[0].itemListElement as Record<string, unknown>[]).map((e) => [e.position, e.name, pfadVon(e.item)]),
    ).toEqual([
      [1, soll.start, url(sprache === 'de' ? '' : 'en/')],
      [2, soll.menuename, url(soll.pfad)],
    ]);
    const webseite = knoten.filter((k) => k['@type'] === 'WebPage');
    expect(webseite).toHaveLength(1);
    expect({
      ...webseite[0],
      url: pfadVon(webseite[0].url),
      publisher: (webseite[0].publisher as Record<string, unknown>).name,
    }).toMatchObject({
      name: soll.h1,
      url: url(soll.pfad),
      inLanguage: soll.lang,
      publisher: sprache === 'de' ? 'Funken & Stahl' : 'Sparks & Steel',
    });
  });
});

describe('the text column of the articles (2 January 2027)', () => {
  /** The class lists of the elements with the class „container“ in a piece of HTML. */
  const rahmen = (h: string) =>
    tags(h, 'div')
      .map((d) => d.class ?? '')
      .filter((k) => k.split(/\s+/).includes('container'));

  it('the article pages have it (control)', () => {
    for (const vorlage of ['blog/[...slug].astro', 'en/blog/[...slug].astro']) {
      const quelle = readFileSync(new URL(`../../src/pages/${vorlage}`, import.meta.url), 'utf8');
      expect(rahmen(quelle), vorlage).toEqual(['container schmal']);
    }
  });

  it.each(SPRACHEN)(
    '%s: one narrow frame right inside the main content, with the breadcrumbs and the text',
    async (sprache) => {
      const main = hauptteil(await seite(sprache));
      expect(rahmen(main), 'frames in the main content').toEqual(['container schmal']);
      const innen = element(main, /<div\b[^>]*class="container schmal"[^>]*>/, 'div');
      expect(main.replace(/^<main\b[^>]*>\s*/, '').startsWith(innen), 'right inside <main>').toBe(true);
      expect(innen, 'the breadcrumbs inside').toMatch(/<nav\b[^>]*class="krumen"/);
      expect(innen, 'the text inside').toContain('<div class="prose">');
    },
  );
});

describe('the pair of pages', () => {
  it('SEITEN has both paths', () => {
    expect(SEITEN.unnuetzesWissen).toEqual({ de: SEITE.de.pfad, en: SEITE.en.pfad });
  });
});

/**
 * The product titles of the examples that are German, written out: on the English page they are <cite lang="de">
 * (operator's order of 28 December 2026). The other one ("Light My Fire FireSteel 2.0 Scout") is an English product name;
 * the names of the shops after "at" are proper names and stay unmarked (WCAG 3.1.2).
 */
const DEUTSCHE_TITEL = [
  'Ours Furtif, Feuerstahl-XL-Set mit Juteleine',
  'Campfrei, Feuerstarter mit Pfeife',
  'Outdoor Ninja, Feuerstahl The Legend Tactical',
  'ATACAMA Feuerstahl Set 7 tlg.',
];

describe('language markup of the English page', () => {
  it('every German trade name a paragraph of the original quotes is a <q lang="de"> in the same paragraph of the translation, in order, with no quotation marks written around it', async () => {
    const teile = abschnitte(hauptteil(await seite('en')));
    let begriffe = 0;
    for (const [i, e] of EINTRAEGE.entries()) {
      const absaetze = inhalte(teile[i].rumpf, 'p');
      for (const [j, a] of e.absaetze.entries()) {
        const wo = `„${EINTRAEGE_EN[i].titel}“, paragraph ${j + 1}`;
        const soll = zitierteBegriffe(a);
        expect(
          [...absaetze[j].matchAll(/<q\b([^>]*)>([^<]*)<\/q>/g)].map(([, attr, t]) => [
            attr.trim(),
            t.replaceAll(SHY, ''),
          ]),
          wo,
        ).toEqual(soll.map((t) => ['lang="de"', t]));
        begriffe += soll.length;
      }
    }
    // control: the original quotes trade names (the entry on the striker in shops)
    expect(begriffe, 'quoted German trade names in the original').toBeGreaterThan(0);
    const main = hauptteil(await seite('en'));
    expect(main, 'quotation marks written around a <q>').not.toMatch(/[‘’'"„“”]\s*<q\b|<\/q>\s*[‘’'"„“”]/);
  });

  it('in the main content only the German trade names (<q>) and the German product titles (<cite>) carry lang, all lang="de"', async () => {
    const main = hauptteil(await seite('en'));
    const markiert = [...main.matchAll(/<([a-z][a-z0-9]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/g)]
      .filter(([, , attrs]) => /\slang\s*=/.test(attrs))
      .map(([, name, attrs]) => `${name} ${tags(`<${name}${attrs}>`, name)[0].lang}`);
    const begriffe = EINTRAEGE.flatMap((e) => e.absaetze.flatMap(zitierteBegriffe)).length + BEISPIELE.length;
    expect(markiert.sort()).toEqual(
      [...Array<string>(DEUTSCHE_TITEL.length).fill('cite de'), ...Array<string>(begriffe).fill('q de')].sort(),
    );
    expect(inhalte(main, 'cite').map(text), 'the German product titles').toEqual(DEUTSCHE_TITEL);
  });
});

/** The trade name, and as the pages write it, with the soft hyphen between its two words. */
const WORT = 'Multifunktionsschaber';
const GETRENNT = `Multifunktions${SHY}schaber`;
const anzahl = (s: string, teil: string) => s.split(teil).length - 1;

describe('the trade name „Multifunktionsschaber“', () => {
  it('the data have no soft hyphen', () => {
    expect(JSON.stringify([EINTRAEGE, EINTRAEGE_EN])).not.toMatch(SHY_IM_HTML);
  });

  it.each(SPRACHEN)(
    'the %s page: wherever it shows the word, a soft hyphen after „Multifunktions“, no other in the main content; none in the head or the JSON-LD',
    async (sprache) => {
      // how often the page shows the word: in the paragraphs and as the term of an example
      const soll = anzahl(
        SEITE[sprache].eintraege
          .flatMap((e) => [...e.absaetze, ...(e.beispiele?.liste ?? []).map((b) => b.begriff)])
          .join('\n'),
        WORT,
      );
      expect(soll, 'control: the data have the word').toBeGreaterThan(0);
      const html = await seite(sprache);
      const main = entitaeten(hauptteil(html));
      expect(
        {
          getrennt: anzahl(main, GETRENNT),
          gezeigt: anzahl(main.replaceAll(SHY, ''), WORT),
          trennstriche: anzahl(main, SHY),
        },
        'the word with the soft hyphen, the word as shown, soft hyphens in the main content',
      ).toEqual({ getrennt: soll, gezeigt: soll, trennstriche: soll });
      const kopf = element(html, /<head\b[^>]*>/, 'head');
      expect(kopf, 'control: the JSON-LD stands in the head').toMatch(/<script\b[^>]*application\/ld\+json/);
      expect(kopf, 'head (title, descriptions, JSON-LD)').not.toMatch(SHY_IM_HTML);
    },
  );
});

describe('llms.txt', () => {
  it(`lists the page once, under the name of its H1`, async () => {
    const inhalt = await (await llmsTxt({} as Parameters<typeof llmsTxt>[0])).text();
    const ziel = absoluteUrl(PFAD);
    expect(new URL(ziel).pathname, 'address of the page (control)').toBe(url(PFAD));
    const zeilen = inhalt.split('\n').filter((z) => z.includes(`(${ziel})`));
    expect(zeilen).toHaveLength(1);
    expect(zeilen[0].startsWith(`- [${H1}](${ziel})`), zeilen[0]).toBe(true);
  });
});

describe('an entry with a table', () => {
  it('the data: at least one entry has a table, each row as many cells as headings, every source a proof elsewhere', () => {
    expect(
      MIT_TABELLE.map((e) => e.id),
      'entries with a table',
    ).toContain('firecord-im-feuerstahl-set');
    for (const e of MIT_TABELLE) {
      const { kopf, zeilen } = e.tabelle!;
      expect(kopf.length, e.id).toBeGreaterThan(1);
      expect(zeilen.length, e.id).toBeGreaterThan(0);
      for (const z of zeilen) {
        expect(z.zellen, `${e.id}: ${z.zellen[0]}`).toHaveLength(kopf.length);
        expect(
          z.zellen.filter((c) => c.trim() === ''),
          `${e.id}: ${z.zellen[0]}`,
        ).toEqual([]);
        if (!z.url) continue;
        const u = new URL(z.url);
        expect(u.protocol, z.url).toBe('https:');
        expect(EIGENE_HOSTS, z.url).not.toContain(u.hostname);
        // a proof, no shop search, no affiliate address, no Amazon (site/CLAUDE.md; order of 27 December 2026)
        expect(u.hostname, z.url).not.toMatch(/(^|\.)amazon\.|(^|\.)amzn\./);
        expect(u.search, z.url).not.toMatch(/[?&](tag|ref|aff\w*|affiliate\w*|utm_\w+|partner\w*)=/i);
      }
      // a row that names Amazon as its source has no link
      for (const z of zeilen.filter((x) => /Amazon/.test(x.zellen.at(-1)!)))
        expect(z.url, `${e.id}: ${z.zellen[0]}`).toBeUndefined();
    }
  });

  it('the FireCord table names each of the twelve measured sets once; its paragraphs follow from its rows', async () => {
    const { produkteAusDateien } = await import('./produktquellen');
    const e = EINTRAEGE.find((x) => x.id === 'firecord-im-feuerstahl-set')!;
    const zeilen = e.tabelle!.zeilen.map((z) => z.zellen);
    const sets = produkteAusDateien().filter((p) => p.data.kategorie === 'set');
    // each row: the set of that name (a set with another striker: „… + …“; Bushmen: the one as delivered)
    const gefunden = zeilen.map((z) =>
      sets
        .filter(
          (p) =>
            p.data.name === z[0] || p.data.name.startsWith(`${z[0]}, ab Werk`) || p.data.name.startsWith(`${z[0]} +`),
        )
        .map((p) => p.data.messungen!.stab!.id),
    );
    expect(
      gefunden.map((g, i) => [zeilen[i][0], g.length]),
      'one set per row',
    ).toEqual(zeilen.map((z) => [z[0], 1]));
    const staebe = new Set(sets.map((p) => p.data.messungen!.stab!.id));
    expect(staebe.size, 'measured rods (control)').toBe(12);
    expect(new Set(gefunden.flat())).toEqual(staebe);
    expect(e.absaetze[0]).toMatch(/^Von meinen zwölf Sets/);
    // „nur eines mit FireCord: der Exotac polySTRIKER XL“
    expect(zeilen.filter((z) => /firecord/i.test(z[1])).map((z) => z[0])).toEqual(['Exotac polySTRIKER XL']);
    expect(e.absaetze[0]).toContain('nur eines mit FireCord: der Exotac polySTRIKER XL');
    // „Drei weitere Sets haben eine Schnur mit Extras“: Beast, Bushmen and Ödland
    const extras = zeilen.filter((z) => !/firecord/i.test(z[1]) && /Angelschnur/.test(z[1])).map((z) => z[0]);
    expect(extras).toEqual(['Forest Fundamentals Beast 8 Zoll', 'Bushmen Hardy XL', 'Ödland XXL 20 cm']);
    expect(e.absaetze[1]).toMatch(/^Drei weitere Sets/);
  });

  it.each(SPRACHEN)(
    'on the %s page: after the paragraphs a table region named after the H2, headers for columns and rows, labels for stacking, then the sentence after it',
    async (sprache) => {
      const teile = abschnitte(hauptteil(await seite(sprache)));
      const eintraege: readonly Eintrag[] = SEITE[sprache].eintraege;
      const mitTabelle = eintraege.filter((e) => e.tabelle);
      expect(mitTabelle.length, 'entries with a table').toBe(MIT_TABELLE.length);
      for (const e of mitTabelle) {
        const rumpf = teile[eintraege.indexOf(e)].rumpf;
        const wo = `„${e.titel}“`;
        const bereiche = tags(rumpf, 'div').filter((d) => /\btabelle-scroll\b/.test(d.class ?? ''));
        expect(bereiche, `${wo}: table region`).toHaveLength(1);
        expect(bereiche[0]).toMatchObject({
          class: 'tabelle-scroll tabelle-stapel',
          tabindex: '0',
          role: 'region',
          'aria-label': `${SEITE[sprache].tabelle}: ${e.titel}`,
        });
        const tabelle = element(rumpf, /<table\b[^>]*>/, 'table');
        // after the paragraphs, before the sentence after it
        const absaetze = inhalte(rumpf, 'p').map(text);
        const vor = rumpf.indexOf(tabelle);
        for (const a of e.absaetze)
          expect(text(rumpf.slice(0, vor)), `${wo}: paragraph before the table`).toContain(text(a));
        if (e.nachsatz) {
          expect(text(rumpf.slice(vor + tabelle.length)), `${wo}: sentence after the table`).toContain(
            text(e.nachsatz),
          );
          expect(
            absaetze.map((a) => a.replace(/\s+/g, ' ')),
            wo,
          ).toContain(text(e.nachsatz));
        }
        const kopf = element(tabelle, /<thead\b[^>]*>/, 'thead');
        expect(tags(kopf, 'th').map((t) => t.scope)).toEqual(e.tabelle!.kopf.map(() => 'col'));
        expect(inhalte(kopf, 'th').map(text)).toEqual(e.tabelle!.kopf);
        const reihen = inhalte(element(tabelle, /<tbody\b[^>]*>/, 'tbody'), 'tr');
        expect(reihen, `${wo}: rows`).toHaveLength(e.tabelle!.zeilen.length);
        for (const [i, z] of e.tabelle!.zeilen.entries()) {
          const reihe = reihen[i];
          const zeile = `${wo}, row ${i + 1}`;
          expect(
            tags(reihe, 'th').map((t) => t.scope),
            zeile,
          ).toEqual(['row']);
          expect(inhalte(reihe, 'th').map(text), zeile).toEqual([text(z.zellen[0])]);
          expect(
            tags(reihe, 'td').map((t) => t['data-label']),
            `${zeile}: labels`,
          ).toEqual(e.tabelle!.kopf.slice(1));
          expect(inhalte(reihe, 'td').map(text), zeile).toEqual(z.zellen.slice(1).map(text));
          // the source: a link on the text of the last cell, nothing else linked
          expect(
            links(reihe).map((l) => [l.href, l.text]),
            `${zeile}: link`,
          ).toEqual(z.url ? [[z.url, z.zellen.at(-1)]] : []);
          if (z.url) expect(inhalte(reihe, 'td').at(-1), zeile).toMatch(/^<a\b[^>]*>[^<]*<\/a>$/);
        }
      }
    },
  );

  it.each([
    ['de', [`Ödland XXL 20${NB}cm`, `Beast 8${NB}Zoll`, `27.12.2026`]],
    ['en', [`Ödland XXL 20${NB}cm`, `Beast 8 (8${NB}inch)`, `27 December 2026`]],
  ] as const)(
    'number and unit stay together in the table and its text (no-break space), also in the row headers (%s)',
    async (sprache, stellen) => {
      const teile = abschnitte(hauptteil(await seite(sprache)));
      const eintraege: readonly Eintrag[] = SEITE[sprache].eintraege;
      const e = eintraege.find((x) => x.id === 'firecord-im-feuerstahl-set')!;
      const rumpf = entitaeten(teile[eintraege.indexOf(e)].rumpf);
      for (const stelle of stellen) expect(rumpf, stelle).toContain(stelle);
      expect(rumpf).not.toMatch(/\d (?:cm|mm|Zoll|inch)\b/);
    },
  );
});
