// Operator decision 4 (docs/zieldefinition.md): the site speaks in the first person of the
// operator; the default author is the operator. Runs in "npm test" (pre-push hook). Here: the
// patterns of tests/e2e/ich-form.ts with synthetic data, the default author of the article schema
// and the sentences only the calculators' script shows (other inputs than the initial state).
// tests/e2e/ich-form.spec.ts checks every delivered page.
import { describe, expect, it } from 'vitest';
import daten from '../../src/data/rechner.json';
import { collections } from '../../src/content.config';
import { istPlatzhalter, SITE } from '../../src/site';
import {
  altersAnzeige,
  berechneLebensdauer,
  lebensdauerAnzeige,
  lebensdauerParameter,
  lebensdauerStandard,
  type RechnerDaten,
} from '../../src/lib/rechner';
import { lebensdauerAnzeigeEn } from '../../src/lib/rechner-en';
import { entitaeten, fundstellen, fundstellenEn, htmlTextstellen, markdownText, NAMEN_EN } from '../e2e/ich-form';

const DATEN = daten as RechnerDaten;
const woerter = (text: string) => fundstellen(text).map((f) => f.slice(1, f.indexOf('“')));
const htmlFunde = (html: string) =>
  htmlTextstellen(html).flatMap(({ wo, text }) => woerter(text).map((w) => `${wo}: ${w}`));

describe('pattern for wir, uns, unser… and Redaktion', () => {
  it.each([
    'wir',
    'Wir',
    'WIR',
    'uns',
    'Uns',
    'unser',
    'Unsere',
    'unserem',
    'unseren',
    'unserer',
    'unseres',
    'unserm',
    'unsre',
    'unsrem',
    'unsrige',
    'unsereins',
    'unsererseits',
    'unseretwegen',
    'unsertwegen',
    'Redaktion',
    'redaktion',
    'Redaktionen',
    'Redaktionsteam',
  ])('finds "%s" as a word', (wort) => {
    expect(woerter(`Davor ${wort} danach.`)).toEqual([wort]);
  });

  it.each([
    ['at the start and end of a sentence', 'Wir testen. Das zeigen wir', ['Wir', 'wir']],
    ['in typographic quotes and brackets', '„Wir“ und (uns) und ‚unser‘', ['Wir', 'uns', 'unser']],
    ['in hyphenated compounds and anchors written as text', 'Wir-Gefühl, so-testen-wir', ['Wir', 'wir']],
    ['behind a soft hyphen or zero-width space', 'Redak\u00adtion und w\u200bir', ['Redaktion', 'wir']],
    ['across line breaks', 'Das\nwir\tuns', ['wir', 'uns']],
  ])('finds the words %s', (_, text, erwartet) => {
    expect(woerter(text)).toEqual(erwartet);
  });

  it.each([
    'Wirkung',
    'wird',
    'Bewirtung',
    'Gewirr',
    'Zwirn',
    'unsicher',
    'unseriös',
    'Kunst',
    'Bunsenbrenner',
    'redaktionell',
    'Ich teste selbst, schreib mir.',
    'mein Rat, meine Messungen',
  ])('leaves "%s" alone', (text) => {
    expect(fundstellen(text)).toEqual([]);
  });

  it('decodes character references', () => {
    expect(entitaeten('W&#105;r &amp; W&#x69;r|&shy;|&nbsp;|&lt;|&unbekannt;')).toBe(
      'Wir & Wir|\u00ad| |<|&unbekannt;',
    );
  });
});

// English pages (docs/spec-englisch.md, item 9): first person of the operator, readers are "you".
describe('pattern for we, us, our… and editorial team on English pages', () => {
  const woerterEn = (text: string) => fundstellenEn(text).map((f) => f.slice(1, f.indexOf('“')));

  it.each([
    'we',
    'We',
    'WE',
    'us',
    'Us',
    'our',
    'Our',
    'ours',
    'Ours',
    'ourselves',
    'editorial team',
    'Editorial Team',
    'editorial-team',
    'editorial staff',
    'editorial office',
  ])('finds "%s" as a word', (wort) => {
    expect(woerterEn(`Before ${wort} after.`)).toEqual([wort]);
  });

  it.each([
    ['with an apostrophe', "We're testing, we\u2019ve tested, we'll see", ['We', 'we', 'we']],
    ['in quotes and brackets', '‘we’ and (us) and “our”', ['we', 'us', 'our']],
    ['at the start and end of a sentence', 'Our test. Write to us', ['Our', 'us']],
    ['behind a soft hyphen or zero-width space', 'o\u00adur and w\u200be', ['our', 'we']],
    ['across line breaks', 'editorial\nteam', ['editorial team']],
  ])('finds the words %s', (_, text, erwartet) => {
    expect(woerterEn(text)).toEqual(erwartet);
  });

  // false alarms: words that contain the letters, the country and the first person singular
  it.each([
    'US',
    'a US standard and the U.S. market',
    'your rod, yours, you',
    'hours, four, tour, pour, flour, Ouse',
    'user, use, used, focus, status, bus, campus, USB',
    'web, week, west, went, weather, sweet, owe, wet',
    'an editorial, the editor, my team',
    'I test the rods myself. Write to me.',
    'Sparks & Steel: independent ferro rod and striker guide',
  ])('leaves "%s" alone', (text) => {
    expect(fundstellenEn(text)).toEqual([]);
  });

  // product names and source titles that contain one of the words (NAMEN_EN, since 6 December 2026: the rod "Ours
  // Furtif XL"; since 28 December 2026: the German product title of an example on useless-knowledge)
  it('leaves exactly the product names of NAMEN_EN alone, each with a reason, and nothing around them', () => {
    expect(NAMEN_EN.map((n) => n.text)).toEqual(['Ours Furtif XL', 'Ours Furtif, Feuerstahl-XL-Set mit Juteleine']);
    for (const n of NAMEN_EN) {
      expect(n.grund.trim(), n.text).not.toBe('');
      expect(fundstellenEn(`I noted it for the ${n.text}, the Exotac polySTRIKER XL.`), n.text).toEqual([]);
    }
    expect(fundstellenEn('The rods from Ours\nFurtif XL, Exotac')).toEqual([]);
    expect(woerterEn('We tested the Ours Furtif XL with us.')).toEqual(['We', 'us']);
  });

  it.each([
    ['alone', 'This rod is ours.', ['ours']],
    ['before another name', 'Ours Furtif L and Ours Furtif', ['Ours', 'Ours']],
    ['in another spelling', 'ours furtif XL, OURS FURTIF XL', ['ours', 'OURS']],
    ['inside a longer word', 'Ours Furtif XLR', ['Ours']],
    ['before the name', 'Ours: Ours Furtif XL', ['Ours']],
    ['with only part of the title', 'Ours Furtif, Feuerstahl-XL-Set and Ours Furtif, a set', ['Ours', 'Ours']],
    ['in a longer title', 'Ours Furtif, Feuerstahl-XL-Set mit Juteleinen', ['Ours']],
    ['before the title', 'ours: Ours Furtif, Feuerstahl-XL-Set\nmit Juteleine', ['ours']],
  ])('still finds "Ours" %s', (_, text, erwartet) => {
    expect(woerterEn(text)).toEqual(erwartet);
  });

  it('works on the text of an English HTML page, also in attributes and JSON-LD', () => {
    const html =
      '<p>I test.</p><img alt="Our logo" src="/our.png"><a href="https://www.example.org/we/">Link</a>' +
      '<script type="application/ld+json">{"description":"What we measure"}</script>';
    const funde = htmlTextstellen(html).flatMap(({ wo, text }) => woerterEn(text).map((w) => `${wo}: ${w}`));
    expect(funde).toEqual(['JSON-LD: we', 'Attribut alt: Our']);
  });
});

describe('text of an HTML page', () => {
  it('ignores technical attributes: the anchor so-testen-wir may stay', () => {
    const html =
      '<section aria-labelledby="so-testen-wir"><h2 id="so-testen-wir">So teste ich</h2>' +
      '<a href="#so-testen-wir" class="uns" data-feld="unser">wie ich teste</a>' +
      '<a href="https://www.example.org/wir/">Link</a><input name="wir" value="1"></section>';
    expect(htmlFunde(html)).toEqual([]);
  });

  it('finds the words in the text, also split by tags, entities and comments around them', () => {
    expect(htmlFunde('<p>Das testen <b>wir</b>.</p>')).toEqual(['Text: wir']);
    expect(htmlFunde('<ul><li>Kontakt</li><li>Uns</li></ul>')).toEqual(['Text: Uns']);
    expect(htmlFunde('<p>W&#105;r testen</p>')).toEqual(['Text: Wir']);
    expect(htmlFunde('<title>Unsere Tests | Seite</title>')).toEqual(['Text: Unsere']);
    expect(htmlFunde('<p hidden>Wir</p><template><p>Redaktion</p></template>')).toEqual([
      'Text: Wir',
      'Text: Redaktion',
    ]);
    expect(htmlFunde('<p title="a > b">Text</p><p>wir</p>')).toEqual(['Text: wir']);
  });

  it('finds the words in text attributes', () => {
    const html =
      '<meta name="description" content="Wir testen selbst."><meta property="og:url" content="https://example.org/wir/">' +
      '<img alt="Unser Logo" src="/wir.png"><td data-label="Was wir messen">5</td>' +
      '<button aria-label="Uns schreiben" title="Redaktion">x</button>';
    expect(htmlFunde(html)).toEqual([
      'Attribut content: Wir',
      'Attribut alt: Unser',
      'Attribut data-label: wir',
      'Attribut aria-label: Uns',
      'Attribut title: Redaktion',
    ]);
  });

  it('finds the words in JSON-LD strings, but not in addresses, scripts, styles or comments', () => {
    const html =
      '<script type="application/ld+json">{"author":{"@type":"Organization","name":"Redaktion Funken & Stahl"},' +
      '"url":"https://www.example.org/vergleichstest/#so-testen-wir"}</script>' +
      '<script>const wir = 1;</script><style>.uns { color: red }</style><!-- wir --><!-- a > b, wir -->';
    expect(htmlFunde(html)).toEqual(['JSON-LD: Redaktion']);
  });
});

describe('text of a Markdown file', () => {
  it('ignores link targets, reference definitions, autolinks and addresses', () => {
    const md = [
      '[So teste ich](https://www.example.org/vergleichstest/#so-testen-wir) und [hier](../../vergleichstest/#so-testen-wir).',
      '[ref]: https://www.example.org/wir/',
      '<https://www.example.org/uns/> und https://www.example.org/unser/.',
    ].join('\n');
    expect(fundstellen(markdownText(md))).toEqual([]);
  });

  it('finds the words in running text, link texts, headings and lists', () => {
    const md = '## Was wir testen\n\n- [Unsere Methode](../methode/)\n\nDas zeigt uns der Test.';
    expect(woerter(markdownText(md))).toEqual(['wir', 'Unsere', 'uns']);
  });
});

describe('default author of the articles', () => {
  it('is the operator from SITE.betreiber.name, a real name', () => {
    const schema = collections.blog.schema as unknown as { parse: (wert: unknown) => { autor: string } };
    const ohneAutor = {
      title: 'Titel',
      description: 'Eine Beschreibung mit genug Zeichen, damit das Schema sie annimmt, ganz sicher.',
      pubDate: '2026-11-30',
      stand: '2026-11-30',
      themen: ['feuerstahl'],
      zielgruppen: ['outdoor'],
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/', abgerufen: '2026-11-30' }],
    };
    expect(schema.parse(ohneAutor).autor).toBe(SITE.betreiber.name);
    expect(SITE.betreiber.name.trim()).not.toBe('');
    expect(istPlatzhalter(SITE.betreiber.name)).toBe(false);
    expect(fundstellen(SITE.betreiber.name)).toEqual([]);
  });
});

describe('sentences of the calculators for every input', () => {
  it('rod size by age: every age of both sliders (children on "Nach dem Feuerkurs", from 18 on /rechner/) and below', () => {
    const { kinder, erwachsene } = DATEN.stablaenge_nach_alter.regler;
    const funde: string[] = [];
    let saetze = 0;
    for (const { min, max } of [kinder, erwachsene])
      for (let alter = min - 1; alter <= max; alter++) {
        const anzeige = altersAnzeige(alter, DATEN.stablaenge_nach_alter.altersgruppen);
        for (const text of Object.values(anzeige)) if (typeof text === 'string') funde.push(...fundstellen(text));
        saetze++;
      }
    expect(saetze).toBeGreaterThan(kinder.max - kinder.min + erwachsene.max - erwachsene.min);
    expect(funde).toEqual([]);
  });

  it('service life: initial state, weeks, years, the shortest and the longest durations and every error case, in both languages', () => {
    // Since 22 December 2026 the sentence no longer differs with or without assumptions; instead each kind of duration
    // and each error case has a sentence of its own.
    const p = lebensdauerParameter(DATEN);
    const standard = lebensdauerStandard(DATEN);
    const r = DATEN.lebensdauer.regler;
    const kleinst = { ...standard, nutzbare_laenge_cm: r.nutzbare_laenge_cm.min, durchmesser_mm: r.durchmesser_mm.min };
    const groesst = { ...standard, nutzbare_laenge_cm: r.nutzbare_laenge_cm.max, durchmesser_mm: r.durchmesser_mm.max };
    const eingaben = [
      standard,
      { ...kleinst, zuege_pro_zuendung: 1, zuendungen_pro_woche: 1 }, // weeks
      { ...kleinst, zuege_pro_zuendung: 30, zuendungen_pro_woche: 3 }, // "bis zu 1 Woche"
      { ...kleinst, zuege_pro_zuendung: r.zuege_pro_zuendung.max, zuendungen_pro_woche: r.zuendungen_pro_woche.max },
      { ...groesst, zuege_pro_zuendung: 1, zuendungen_pro_woche: 5 }, // "… bis über 100 Jahre"
      { ...groesst, zuege_pro_zuendung: 1, zuendungen_pro_woche: 1 }, // "über 100 Jahre"
      { ...standard, nutzbare_laenge_cm: 0 },
      { ...standard, durchmesser_mm: p.rest_durchmesser_mm },
      { ...standard, zuege_pro_zuendung: 0 },
    ];
    const saetze = eingaben.map((e) => {
      const erg = berechneLebensdauer(e, p);
      return [lebensdauerAnzeige(e, erg, p).satz, lebensdauerAnzeigeEn(e, erg, p).satz];
    });
    // every input its own sentence (control that the cases differ)
    expect(new Set(saetze.map(([de]) => de)).size).toBe(eingaben.length);
    expect(new Set(saetze.map(([, en]) => en)).size).toBe(eingaben.length);
    expect(saetze.flatMap(([de]) => fundstellen(de))).toEqual([]);
    expect(saetze.flatMap(([, en]) => fundstellenEn(en))).toEqual([]);
  });
});
