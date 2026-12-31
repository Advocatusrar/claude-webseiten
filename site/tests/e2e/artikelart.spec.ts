// The labels of the articles on the built site (astro preview of dist/, or the Docker image with E2E_BASE_URL), 5
// December 2026: blog lists, article pages, Markdown versions and llms.txt do not contradict each other, German and
// English, and "Testergebnisse" / "test results" never labels content without ignition tests.
// - Every published article page carries one label: "Mit eigenen Testergebnissen" / "With my own test results" with
//   testbasiert: true, "Mit eigenen Messungen" / "With my own measurements" with messungen: true (and no testbasiert),
//   otherwise the background label, the word alone since 30 December 2026 (operator: "Grundlagenartikel" /
//   "Background article"); its entry in the blog overview of its language and its Markdown version say the same.
// - While no product has a test of its own (eigenerTest), no article carries the test label and the state line of
//   llms.txt says nothing of test results, neither that there are none (operator's decision of 17 December 2026: no
//   sentence on the site reports the state of the ignition tests) nor that there are some; with tested products it
//   names their count. With published German articles with measurements llms.txt counts them and does not call them
//   test results; without one it says nothing of measurements. With nothing to say, no state line at all.
// Expected values come from the front matter of the source files (artikelquellen.ts) and the product files, never from
// src/lib; key facts only, not the wording of the sentences. Requests only, no browser page: the same in both projects,
// so it runs in one (EIN_PROJEKT.de). The logic with synthetic articles: tests/unit/artikelart.test.ts.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { artikelPfad, markdownPfad, veroeffentlichte, type Quellartikel } from './artikelquellen';
import { ohneBasisPfad, type Sprache } from './hilfen';
import { entitaeten } from './ich-form';
import { EIN_PROJEKT } from './projekte';
import { tags } from './sprachen';

type Art = 'tests' | 'messungen' | 'grundlagen';

const LABEL: Record<Sprache, Record<Art, string | RegExp>> = {
  de: { tests: 'Mit eigenen Testergebnissen', messungen: 'Mit eigenen Messungen', grundlagen: 'Grundlagenartikel' },
  en: { tests: 'With my own test results', messungen: 'With my own measurements', grundlagen: 'Background article' },
};
const ART_ZEILE: Record<Sprache, string> = { de: 'Art', en: 'Type' };

/** The kind of an article by its front matter: testbasiert wins over messungen. */
const artVon = (a: Quellartikel): Art =>
  a.daten.testbasiert === true ? 'tests' : a.daten.messungen === true ? 'messungen' : 'grundlagen';

/** Products with a test of their own (src/content/produkte, **\/[^_]*.json as the collection reads them). */
function getesteteProdukte(): string[] {
  const ordner = new URL('../../src/content/produkte/', import.meta.url);
  return readdirSync(fileURLToPath(ordner), { recursive: true, encoding: 'utf8' })
    .filter((p) => p.endsWith('.json') && !p.split(/[\\/]/).at(-1)!.startsWith('_'))
    .filter((p) => JSON.parse(readFileSync(new URL(p, ordner), 'utf8')).eigenerTest !== undefined);
}

const text = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();

/** The inner HTML of every element `name` whose class list contains `klasse`. */
const elemente = (html: string, name: string, klasse: string) =>
  [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>([\\s\\S]*?)</${name}>`, 'g'))]
    .filter(([, attribute]) => (/\bclass="([^"]*)"/.exec(attribute)?.[1] ?? '').split(/\s+/).includes(klasse))
    .map(([, , inhalt]) => inhalt);

const passt = (wert: string | undefined, label: string | RegExp, wo: string) =>
  typeof label === 'string' ? expect(wert, wo).toBe(label) : expect(wert, wo).toMatch(label);

test(
  'blog overviews, article pages, Markdown versions and llms.txt agree on the labels',
  EIN_PROJEKT.de,
  async ({ request, baseURL }) => {
    const holen = async (pfad: string) => {
      const antwort = await request.get(pfad);
      expect(antwort.status(), pfad).toBe(200);
      return antwort.text();
    };
    const pfadVon = (href: string) => ohneBasisPfad(href, baseURL!);
    const ohneTests = getesteteProdukte().length === 0;

    for (const sprache of ['de', 'en'] as const) {
      const artikel = veroeffentlichte(sprache);
      if (sprache === 'de') expect(artikel.length).toBeGreaterThan(0);
      if (artikel.length === 0) continue;
      // the meta line of each entry of the blog overview, by the path of its article (from an entry's <li> to the
      // first </li>: its title link and its meta line; the target group tags after them are lists of their own)
      const uebersicht = await holen(sprache === 'en' ? 'en/blog/' : 'blog/');
      const eintraege = new Map(
        [...uebersicht.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)]
          .map(([, li]) => li)
          .filter((li) => elemente(li, 'p', 'meta').length === 1)
          .map((li) => [pfadVon(tags(li, 'a')[0]?.href ?? ''), text(elemente(li, 'p', 'meta')[0])]),
      );
      for (const a of artikel) {
        const art = artVon(a);
        const label = LABEL[sprache][art];
        if (ohneTests) expect(art, `${a.datei}: test label, but no product has a test of its own`).not.toBe('tests');

        const kennzeichnungen = elemente(await holen(artikelPfad(a)), 'p', 'kennzeichnung').map(text);
        expect(kennzeichnungen, artikelPfad(a)).toHaveLength(1);
        passt(kennzeichnungen[0], label, artikelPfad(a));

        const meta = eintraege.get(artikelPfad(a));
        expect(meta, `${artikelPfad(a)} in the blog overview`).toBeDefined();
        for (const andere of ['tests', 'messungen'] as const)
          if (andere === art) expect(meta, `${artikelPfad(a)} in the blog overview`).toContain(LABEL[sprache][andere]);
          else expect(meta, `${artikelPfad(a)} in the blog overview`).not.toContain(LABEL[sprache][andere]);

        const md = markdownPfad(a);
        if (!md) continue;
        const artzeilen = (await holen(md)).split('\n').filter((z) => z.startsWith(`${ART_ZEILE[sprache]}: `));
        expect(artzeilen, md).toHaveLength(1);
        passt(artzeilen[0].slice(ART_ZEILE[sprache].length + 2).trimEnd(), label, md);
      }
    }

    // llms.txt
    const llms = await holen('llms.txt');
    const stand = llms.split('\n').filter((z) => z.startsWith('Stand '));
    const mitMessungen = veroeffentlichte('de').filter((a) => artVon(a) === 'messungen').length;
    expect(stand, 'state line').toHaveLength(ohneTests && mitMessungen === 0 ? 0 : 1);
    if (stand.length === 0) return;
    if (ohneTests) expect(stand[0], 'test results without a tested product').not.toMatch(/Testergebnis|Zündtest/);
    else {
      const n = getesteteProdukte().length;
      expect(stand[0]).toContain(`eigene Testergebnisse zu ${n} ${n === 1 ? 'Produkt' : 'Produkten'} veröffentlicht`);
    }
    if (mitMessungen > 0) {
      const anzahl = mitMessungen === 1 ? 'ein' : String(mitMessungen);
      expect(stand[0]).toMatch(new RegExp(`\\b${anzahl} Artikel\\b[^;]*Messungen`));
      // measurements are no test results: "Testergebnisse" only after keine, weder, noch, ohne or nicht
      for (const klausel of stand[0].split(';').filter((k) => /Messungen/.test(k)))
        expect(
          klausel.replace(/\b(?:kein\w*|weder|noch|ohne|nicht)\b[^,;.]*?Testergebniss?\w*/g, ''),
          klausel,
        ).not.toMatch(/Testergebnis/);
    } else expect(stand[0]).not.toMatch(/Messungen/);
  },
);
