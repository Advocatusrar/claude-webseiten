// The German-only page "Unnützes Wissen für Nerds" (src/pages/unnuetzes-wissen.astro, /unnuetzes-wissen/, its entries in
// src/data/unnuetzes-wissen.ts), rendered in the Astro container with the real articles (sammlungen.ts):
// - one H1 "Unnützes Wissen für Nerds"; in the main content one H2 per entry of EINTRAEGE, in their order, with the id of
//   the entry, and no other H2; under each H2 the paragraphs of the entry, in order; the examples of an entry, if it has
//   any, after their lead-in as a list: per example the term in quotes, a link to the shop with its title, and the
//   access date as <time> in German;
// - the data: ids unique, lower case words joined by hyphens, none the same as an id of the layout (Base.astro with
//   header and footer, rendered here: inhalt, hauptmenue ...), and every id of the rendered page unique; access dates
//   real dates in the form YYYY-MM-DD, not after today (Europe/Berlin, as check-site counts it); every example address
//   an absolute https address of another host than the site;
// - German only: SEITEN has the German path only, the page has no hreflang alternate and no language switcher, the
//   German navigation lists it (marked current on the page), the English navigation does not, under no name;
// - llms.txt lists it once, under the name of its H1.
// The wording of the frame (meta description, title, the lead-in of the examples) is left to the page: the texts of the
// entries are compared with the data, not written out here. That no English page or file mentions the page:
// tests/e2e/sprachen.spec.ts; that it is in the sitemap, accessible and does not scroll sideways: seiten.spec.ts; the
// German date format of every <time>: sprachen.spec.ts; no external resource (script, stylesheet, image ...): check-site
// (b) for every page in dist/ (npm test).
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { SITE_URL as GEBAUTE_ADRESSE } from '../../adresse.mjs';
import { EINTRAEGE } from '../../src/data/unnuetzes-wissen';
import Base from '../../src/layouts/Base.astro';
import { SEITEN } from '../../src/lib/sprache';
import { absoluteUrl, url } from '../../src/lib/url';
import { GET as llmsTxt } from '../../src/pages/llms.txt';
import UnnuetzesWissen from '../../src/pages/unnuetzes-wissen.astro';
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

/** The page, written out (not read from src/lib/url.ts, SEITEN or the page). */
const PFAD = 'unnuetzes-wissen/';
const H1 = 'Unnützes Wissen für Nerds';
const MENUENAME = 'Unnützes Wissen';
/** Hosts of the site itself: the address of the build (adresse.mjs) and the domain of the operators. */
const EIGENE_HOSTS = [new URL(GEBAUTE_ADRESSE).hostname, 'funkenundstahl.de', 'www.funkenundstahl.de'];

const SITE_URL = 'https://www.example.org';
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
});

const anfrage = (pfad: string) => ({ request: new Request(new URL(url(pfad), SITE_URL)) });
const seite = () => container.renderToString(UnnuetzesWissen, anfrage(PFAD));
/** The layout alone (header, footer, head) around an empty main content, at a path of either language. */
const rahmen = (pfad: string) =>
  container.renderToString(Base, {
    ...anfrage(pfad),
    props: { title: 'Titel', description: 'Beschreibung' },
    slots: { default: '<h1>Titel</h1>' },
  });

/** Text of a piece of HTML: no tags, entities decoded, white space collapsed. */
const text = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ' '))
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
const hauptmenue = (html: string) => element(html, /<nav\b[^>]*\bid="hauptmenue"[^>]*>/, 'nav');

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

/** Today in Europe/Berlin as YYYY-MM-DD, as check-site (j) counts it. */
const heute = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date());

const BEISPIELE = EINTRAEGE.flatMap((e) => (e.beispiele?.liste ?? []).map((b) => ({ eintrag: e.id, ...b })));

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

describe('the page /unnuetzes-wissen/', () => {
  it(`one H1 "${H1}"; one H2 per entry, in order, with its id and its paragraphs, and no other H2`, async () => {
    const html = await seite();
    expect(inhalte(html, 'h1').map(text)).toEqual([H1]);
    const teile = abschnitte(hauptteil(html));
    expect(teile.map((t) => [t.attrs.id, t.titel])).toEqual(EINTRAEGE.map((e) => [e.id, e.titel]));
    for (const [i, e] of EINTRAEGE.entries()) {
      const absaetze = inhalte(teile[i].rumpf, 'p').map(text);
      expect(absaetze.slice(0, e.absaetze.length), `paragraphs under „${e.titel}“`).toEqual(
        e.absaetze.map((a) => text(a)),
      );
    }
  });

  it('shows the examples of each entry after their lead-in: the term, the link to the shop and the access date', async () => {
    const teile = abschnitte(hauptteil(await seite()));
    let gezeigt = 0;
    for (const [i, e] of EINTRAEGE.entries()) {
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
        expect(
          links(punkt).map((l) => [l.href, l.text]),
          `${wo}: one link to the shop`,
        ).toEqual([[b.url, b.titel]]);
        const zeit = tags(punkt, 'time');
        expect(
          zeit.map((t) => t.datetime),
          `${wo}: the access date as <time>`,
        ).toEqual([b.abgerufen]);
        const datum = deutschesDatum(b.abgerufen);
        expect(inhalte(punkt, 'time').map(text), `${wo}: date in German`).toEqual([datum]);
        expect(text(punkt), `${wo}: term, title and access date`).toBe(
          `„${b.begriff}“: ${b.titel}, abgerufen am ${datum}`,
        );
        gezeigt += 1;
      }
    }
    expect(gezeigt, 'examples shown').toBe(BEISPIELE.length);
  });

  it('every id of the page is unique', async () => {
    const alle = ids(await seite());
    expect(alle.length, 'ids on the page').toBeGreaterThan(EINTRAEGE.length);
    expect(alle.filter((id, i) => alle.indexOf(id) !== i)).toEqual([]);
  });
});

describe('German only', () => {
  it('SEITEN has the German path only', () => {
    expect(SEITEN.unnuetzesWissen).toEqual({ de: PFAD });
  });

  it('the page has no hreflang alternate and no language switcher', async () => {
    const html = await seite();
    expect(tags(html, 'link').filter((l) => 'hreflang' in l)).toEqual([]);
    expect(tags(html, 'a').filter((a) => 'hreflang' in a)).toEqual([]);
    expect(tags(html, 'nav').map((n) => n.class ?? '')).not.toContain('sprachwahl');
    expect(html).not.toMatch(/\bclass="[^"]*\bsprachwahl\b/);
    // nothing on the page leads to an English page
    expect(links(html).filter((l) => (l.href ?? '').startsWith(url('en/')))).toEqual([]);
  });

  it(`the German navigation lists "${MENUENAME}" and marks it current on the page; on other German pages it is not current`, async () => {
    expect(links(hauptmenue(await seite())).filter((l) => l['aria-current'] !== undefined)).toEqual([
      expect.objectContaining({ text: MENUENAME, href: url(PFAD), 'aria-current': 'page' }),
    ]);
    const start = links(hauptmenue(await rahmen('')));
    expect(start.filter((l) => l.href === url(PFAD)).map((l) => [l.text, l['aria-current']])).toEqual([
      [MENUENAME, undefined],
    ]);
  });

  it.each(['en/', 'en/comparison/', 'en/blog/'])(
    'the English navigation on /%s does not list it, under no name',
    async (pfad) => {
      const html = await rahmen(pfad);
      const menue = links(hauptmenue(html));
      expect(menue.length, 'entries of the English navigation (control)').toBeGreaterThan(0);
      expect(menue.filter((l) => /unnuetz|unnütz|useless/i.test(`${l.href} ${l.text}`))).toEqual([]);
      expect(html).not.toMatch(/unnuetz|unnütz|useless knowledge/i);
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
