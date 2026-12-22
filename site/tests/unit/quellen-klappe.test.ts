// The collapsed source list of an article (QuellenKlappe.astro; operator's decision of 22 December 2026, site/CLAUDE.md,
// "Stil"): in both languages and for every article,
// - more than five sources (QUELLEN_OFFEN_MAX in src/lib/format.ts, 5): section.quellen holds the H2 „Quellen“ /
//   "Sources" and, right after it, one closed <details class="aufklapp"> (no `open`); its <summary> names the number of
//   entries from the data („Alle 6 Quellen“, "All 6 sources"; 23 for 23) and is no heading; the list stands in
//   <div class="aufklapp-inhalt"> with every entry. The H2 stays outside the details, so it is visible as loaded;
// - five sources or fewer: the section is written as before the change, the H2 and the <ol> right after it, no
//   details, no summary;
// - the list itself does not change: the list of six is, character for character, the list of its first five with
//   the sixth entry added.
// Article pages rendered through the Astro container with synthetic articles of 1, 5, 6 and 23 sources (astro:content
// mocked, as in quellen-sprache.test.ts, which checks the entries themselves). The delivered page (closed as loaded,
// opens by click, every entry in print): tests/e2e/quellen-klappe.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { createComponent, render as vorlage } from 'astro/runtime/server/index.js';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Artikel, ArtikelEn } from '../../src/lib/blog';
import { QUELLEN_OFFEN_MAX } from '../../src/lib/format';

const SITE_URL = 'https://www.example.org';
type Sprache = 'de' | 'en';

/** The operator's threshold, written out: lists with more than this many sources are collapsed. */
const OFFEN_MAX = 5;

/** What the page says, per language, written out instead of taken from src/lib/ui.ts. */
const TEXT: Record<Sprache, { h2: string; summary: (n: number) => string }> = {
  de: { h2: 'Quellen', summary: (n) => `Alle ${n} Quellen` },
  en: { h2: 'Sources', summary: (n) => `All ${n} sources` },
};

/** `anzahl` distinct sources. */
const quellen = (anzahl: number) =>
  Array.from({ length: anzahl }, (_, i) => ({
    titel: `Quelle ${i + 1}`,
    url: `https://www.example.org/quelle-${i + 1}/`,
    abgerufen: new Date('2026-10-22T00:00:00Z'),
  }));

/** The article text: one paragraph, as render(eintrag) gives it. */
const Inhalt = createComponent(() => vorlage`<p>Ein Absatz.</p>`);

function artikel(sprache: Sprache, anzahl: number): Artikel | ArtikelEn {
  return {
    id: sprache === 'de' ? 'synthetischer-artikel' : 'synthetic-article',
    collection: sprache === 'de' ? 'blog' : 'blog-en',
    body: 'Ein Absatz.',
    data: {
      title: 'Synthetic article',
      description: 'A description long enough for the schema, so that the page shows it as it is.',
      pubDate: new Date('2026-11-30T00:00:00Z'),
      stand: new Date('2026-12-01T00:00:00Z'),
      autor: 'Andreas Bauer',
      themen: ['feuerstahl'],
      zielgruppen: ['outdoor'],
      testbasiert: false,
      quellen: quellen(anzahl),
      faq: [],
      draft: false,
      ...(sprache === 'en' ? { original: 'synthetischer-artikel' } : {}),
    },
  } as unknown as Artikel | ArtikelEn;
}

let seite: (sprache: Sprache, anzahl: number) => Promise<string>;

beforeAll(async () => {
  vi.resetModules();
  vi.doMock('astro:content', async (original) => ({
    ...(await original<typeof import('astro:content')>()),
    getCollection: async () => [],
    render: async () => ({ Content: Inhalt, headings: [], remarkPluginFrontmatter: {} }),
  }));
  const container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
  const { default: Deutsch } = await import('../../src/pages/blog/[...slug].astro');
  const { default: Englisch } = await import('../../src/pages/en/blog/[...slug].astro');
  seite = (sprache, anzahl) => {
    const eintrag = artikel(sprache, anzahl);
    const pfad = sprache === 'de' ? `/blog/${eintrag.id}/` : `/en/blog/${eintrag.id}/`;
    return container.renderToString(sprache === 'de' ? Deutsch : Englisch, {
      props: { eintrag, verwandte: [], ...(sprache === 'de' ? { ids: [eintrag.id] } : {}) },
      params: { slug: eintrag.id },
      request: new Request(`${SITE_URL}${pfad}`),
    });
  };
});

afterAll(() => {
  vi.doUnmock('astro:content');
  vi.resetModules();
});

/** The inside of the one section.quellen of a page, without whitespace between tags. */
function quellenAbschnitt(html: string): string {
  const abschnitte = [...html.matchAll(/<section class="quellen"[^>]*>([\s\S]*?)<\/section>/g)];
  expect(abschnitte, 'section.quellen').toHaveLength(1);
  return abschnitte[0][1].replace(/>\s+</g, '><').trim();
}

/** As before the change: the H2 and the list right after it, nothing else. */
const OFFEN = /^<h2 id="artikel-quellen">([^<]*)<\/h2>(<ol>[\s\S]*<\/ol>)$/;
/** Collapsed: the H2, then one details with the summary first and the list in .aufklapp-inhalt, nothing else. */
const ZU =
  /^<h2 id="artikel-quellen">([^<]*)<\/h2><details([^>]*)><summary>([\s\S]*?)<\/summary><div class="aufklapp-inhalt">(<ol>[\s\S]*<\/ol>)<\/div><\/details>$/;

/** The entries of a list, as written. */
const eintraege = (ol: string) => [...ol.matchAll(/<li>[\s\S]*?<\/li>/g)].map((m) => m[0]);
/** The hrefs of the entries, in order. */
const ziele = (ol: string) => [...ol.matchAll(/<li><a href="([^"]*)"/g)].map((m) => m[1]);

/** The list of a page with `anzahl` sources, after checking the form of the section for that number. */
async function liste(sprache: Sprache, anzahl: number): Promise<string> {
  const inhalt = quellenAbschnitt(await seite(sprache, anzahl));
  const wo = `${sprache}, ${anzahl} sources: ${inhalt.slice(0, 300)}`;
  if (anzahl > OFFEN_MAX) {
    const [, h2, attribute, summary, ol] = inhalt.match(ZU) ?? [];
    expect(ol, wo).toBeDefined();
    expect(h2, wo).toBe(TEXT[sprache].h2);
    expect(attribute.trim(), `${wo}: attributes of details (closed, no open)`).toBe('class="aufklapp"');
    expect(summary.replace(/\s+/g, ' ').trim(), wo).toBe(TEXT[sprache].summary(anzahl));
    return ol;
  }
  const [, h2, ol] = inhalt.match(OFFEN) ?? [];
  expect(ol, wo).toBeDefined();
  expect(h2, wo).toBe(TEXT[sprache].h2);
  expect(inhalt, wo).not.toMatch(/<details|<summary|aufklapp/);
  return ol;
}

describe('the threshold', () => {
  it('QUELLEN_OFFEN_MAX is the operator’s 5: lists with more than five sources are collapsed', () => {
    expect(QUELLEN_OFFEN_MAX).toBe(OFFEN_MAX);
  });
});

describe.each(['de', 'en'] as const)('article page (%s): source list', (sprache) => {
  it.each([OFFEN_MAX + 1, 23])(
    '%i sources: H2 outside, then one closed details whose summary names the number, every entry in the list',
    async (anzahl) => {
      const ol = await liste(sprache, anzahl);
      expect(ziele(ol)).toEqual(quellen(anzahl).map((q) => q.url));
    },
  );

  it.each([1, OFFEN_MAX])('%i sources: H2 and list as before, no details', async (anzahl) => {
    const ol = await liste(sprache, anzahl);
    expect(ziele(ol)).toEqual(quellen(anzahl).map((q) => q.url));
  });

  it(`the list of ${OFFEN_MAX + 1} is the list of its first ${OFFEN_MAX} with the last entry added, character for character`, async () => {
    const offen = await liste(sprache, OFFEN_MAX);
    const zu = await liste(sprache, OFFEN_MAX + 1);
    const letzter = eintraege(zu).at(-1)!;
    expect(eintraege(zu)).toHaveLength(OFFEN_MAX + 1);
    expect(zu).toBe(offen.replace(/<\/ol>$/, `${letzter}</ol>`));
  });
});
