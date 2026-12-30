// Guard: no page says that the ignition tests are not published yet (operator's decision of 17 December 2026, answer 5
// to the outline of package 2: no sentence on the site reports the state of the ignition tests). Rendered with the Astro
// container in every branch the pages have, also those the real data do not show today: the comparison pages and the
// set finder (German and English) with the product files as they are (measurements alone), with one product given a
// test of its own and, for the comparison pages, without any product; the start pages and the test method pages with
// the product files; llms.txt in the same three states. Checked: the text of each page (scripts left out) and its meta
// description, against the patterns of tests/e2e/zuendtest-stand.ts; on the comparison pages and the set finder also no
// "ohne Zündtests" / "without ignition tests" (the test method keeps those words for its section on measurements).
// The patterns also find sentences that there are no test results yet or that they are being prepared ("noch keine
// eigenen Testergebnisse veröffentlicht" in llms.txt, "Die ersten Testergebnisse werden gerade erarbeitet." in the
// status box without products; follow-up decision of 17 December 2026) and that something follows with the first test
// results (the empty Hersteller page until the same decision, now „Inhalte für Hersteller folgen.“), not that something
// is no test result or the label of a background article.
// Control: the patterns find every such sentence that stood on main at c85bc06, and not the sentences the site keeps
// (those of the test method, the labels and the state line of llms.txt with tested products). Every delivered text of the built site
// (all pages, Markdown versions, llms.txt): tests/e2e/messdaten.spec.ts, with the same patterns.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { absoluteUrl, url } from '../../src/lib/url';
import Vergleichstest from '../../src/pages/vergleichstest.astro';
import Comparison from '../../src/pages/en/comparison.astro';
import SetFinder from '../../src/pages/set-finder.astro';
import SetFinderEn from '../../src/pages/en/set-finder.astro';
import Startseite from '../../src/pages/index.astro';
import StartseiteEn from '../../src/pages/en/index.astro';
import Testmethode from '../../src/pages/testmethode.astro';
import TestMethod from '../../src/pages/en/test-method.astro';
import { GET as llmsTxt } from '../../src/pages/llms.txt';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';
import { ALTE_SAETZE, OHNE_ZUENDTESTS, zuendtestStand } from '../e2e/zuendtest-stand';

/** The products the pages get: the files as they are, none, or the files with one test of its own added. */
type Daten = 'dateien' | 'keine' | 'getestet';
const zustand = vi.hoisted(() => ({ daten: 'dateien' as 'dateien' | 'keine' | 'getestet' }));
/** The set that gets a test of its own in the state "getestet" (any measured set would do). */
const MIT_TEST = 'set-light-my-fire-army';

vi.mock('astro:content', async (original) => {
  const { sammlungAusDateien } = await import('./sammlungen');
  const { produkteAusDateien, produkttexteAusDateien } = await import('./produktquellen');
  const produkte = () => {
    if (zustand.daten === 'keine') return [];
    const liste = produkteAusDateien();
    if (zustand.daten === 'getestet') {
      const p = liste.find((x) => x.id === MIT_TEST);
      if (!p) throw new Error(`${MIT_TEST} is not in the product files`);
      (p.data as Record<string, unknown>).eigenerTest = {
        getestet_am: new Date('2026-12-14T00:00:00Z'),
        tester: 'Test Person',
        gemessen: {},
        bewertung: {},
      };
    }
    return liste;
  };
  return {
    ...(await original<typeof import('astro:content')>()),
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: unknown[] =
        name === 'blog' || name === 'blog-en'
          ? sammlungAusDateien(name)
          : name === 'produkte'
            ? produkte()
            : name === 'produkttexte' || name === 'produkttexte-en'
              ? produkttexteAusDateien(name)
              : [];
      return eintraege.filter((e) => !filter || filter(e));
    },
  };
});

const ORIGIN = new URL(absoluteUrl('')).origin;
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: ORIGIN } });
});

type Komponente = typeof Vergleichstest;
/** The pages, the states of the data they are rendered in, and whether "ohne Zündtests" is checked too. */
const SEITEN: { seite: Komponente; pfad: string; daten: Daten[]; ohne: boolean }[] = [
  { seite: Vergleichstest, pfad: 'vergleichstest/', daten: ['dateien', 'keine', 'getestet'], ohne: true },
  { seite: Comparison, pfad: 'en/comparison/', daten: ['dateien', 'keine', 'getestet'], ohne: true },
  { seite: SetFinder, pfad: 'set-finder/', daten: ['dateien', 'getestet'], ohne: true },
  { seite: SetFinderEn, pfad: 'en/set-finder/', daten: ['dateien', 'getestet'], ohne: true },
  { seite: Startseite, pfad: '', daten: ['dateien'], ohne: false },
  { seite: StartseiteEn, pfad: 'en/', daten: ['dateien'], ohne: false },
  { seite: Testmethode, pfad: 'testmethode/', daten: ['dateien'], ohne: false },
  { seite: TestMethod, pfad: 'en/test-method/', daten: ['dateien'], ohne: false },
];

/** The text of a page as read (scripts and styles left out, tags as spaces, entities decoded) and its meta description. */
function lesbar(html: string): string {
  const ohne = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ');
  const beschreibung = tags(html, 'meta').find((m) => m.name === 'description')?.content ?? '';
  return `${entitaeten(ohne.replace(/<[^>]*>/g, ' '))} ${beschreibung}`.replace(/\s+/g, ' ');
}

async function mit<T>(daten: Daten, f: () => Promise<T>): Promise<T> {
  zustand.daten = daten;
  try {
    return await f();
  } finally {
    zustand.daten = 'dateien';
  }
}

describe('no sentence on the state of the ignition tests', () => {
  it('the patterns find every such sentence that stood on main at c85bc06, and not the words the site keeps (control)', () => {
    for (const { satz, wo, muster } of ALTE_SAETZE) {
      expect(zuendtestStand(satz, muster === 'ohne').length, `${wo}: ${satz}`).toBeGreaterThan(0);
      if (muster === 'stand') expect(zuendtestStand(satz), `${wo}: ${satz}`).not.toEqual([]);
    }
    expect(ALTE_SAETZE.filter((s) => s.muster === 'ohne').every((s) => OHNE_ZUENDTESTS.test(s.satz))).toBe(true);
    for (const bleibt of [
      'Es sind keine Testergebnisse.',
      'They are not test results.',
      'Die Maße der Stäbe, Striker und Sets im Vergleichstest sind eigene Messungen ohne Zündtest.',
      'Einen Artikel für Linkshänder habe ich noch nicht veröffentlicht.',
      'I have not yet published an article for left-handed people.',
      'Ich messe Maße, Gewicht und Abtrag und mache die Zündtests mit meinem Referenz-Striker.',
      // the label of a background article, also followed by the date line of the article page (tags as spaces): since
      // 30 December 2026 the word alone (operator), before that with its clause
      'Grundlagenartikel Stand 1 Veröffentlicht 3',
      'Background article Last checked 1 December 2026 Published 3 December 2026',
      'Grundlagenartikel, enthält keine eigenen Testergebnisse Stand 1 Veröffentlicht 3',
      'Background article, contains no test results of my own Last checked 1 December 2026 Published 3 December 2026',
      // llms.txt: the labels, and the state line with tested products (operator's decision of 17 December 2026)
      'Messwerte und Testergebnisse stammen ausschließlich aus eigenen Messungen und Tests; Herstellerangaben sind als solche gekennzeichnet.',
      'Artikel mit der Kennzeichnung „Grundlagenartikel“ enthalten weder eigene Messwerte noch eigene Testergebnisse.',
      'Stand 2026-12-17: eigene Testergebnisse zu 1 Produkt veröffentlicht; ein Artikel enthält meine Messungen („Mit eigenen Messungen“).',
      // the status box with tested products, and the articles
      'Stand der Tests: 1 von 37 Produkten habe ich selbst getestet. Von weiteren habe ich nur Maße gemessen. Wie, steht in der Testmethode.',
      'Test status: I have tested 1 of 37 products myself. For others I have only measured dimensions. The test method explains how.',
      'Hier veröffentliche ich meine Testergebnisse zu den Produkten.',
      'This is where I publish my test results on the products.',
      // the empty Hersteller page since the decision of 17 December 2026 (src/lib/labels.ts)
      'Inhalte für Hersteller folgen. Bis dahin findest du alle bisherigen Artikel im Blog.',
      'Content for manufacturers will follow.',
      '„Linkshändig“ oder „für Linkshänder“ liest du als Herstellerangabe, nicht als Testergebnis.',
    ])
      expect(zuendtestStand(bleibt), bleibt).toEqual([]);
    // Control of the new patterns: variants of the sentences of 17 December 2026 are found too.
    for (const satz of [
      'Noch keine Testergebnisse.',
      'Testergebnisse habe ich bisher keine veröffentlicht.',
      'Bisher keine eigenen Zündtests.',
      'Testergebnisse gibt es noch nicht.',
      'Die Zündtests sind in Vorbereitung.',
      'No test results of my own have been published yet.',
      'There are no test results yet.',
      'Ignition tests are in progress.',
      'I have not published any test results yet.',
      'Inhalte folgen, sobald die ersten Testergebnisse vorliegen.',
      'Mehr dazu mit meinen ersten eigenen Zündtests.',
      'Content will follow once the first test results are in.',
      'More on this with my first ignition tests.',
    ])
      expect(zuendtestStand(satz), satz).not.toEqual([]);
  });

  for (const { seite, pfad, daten, ohne } of SEITEN)
    it.each(daten)(`/${pfad} (%s): no such sentence${ohne ? ', no "ohne Zündtests"' : ''}`, async (d) => {
      const html = await mit(d, () =>
        container.renderToString(seite, { request: new Request(new URL(url(pfad), ORIGIN)) }),
      );
      const text = lesbar(html);
      // Control: the page was rendered with its content.
      expect(text.length, 'text of the page').toBeGreaterThan(500);
      expect(zuendtestStand(text, ohne)).toEqual([]);
    });

  it.each(['dateien', 'keine', 'getestet'] as const)('llms.txt (%s): no such sentence', async (d) => {
    const text = await mit(d, async () => (await llmsTxt({} as Parameters<typeof llmsTxt>[0])).text());
    expect(text, 'control: the line of the comparison page').toContain(absoluteUrl('vergleichstest/'));
    expect(zuendtestStand(text, true)).toEqual([]);
  });
});
