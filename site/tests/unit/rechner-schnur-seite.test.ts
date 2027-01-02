// The cord calculator „Wie lang muss die Schnur sein?“ on an article page (operator's decision of 27 December 2026,
// .claude/rules/rechner.md, "Schnur-Rechner"), rendered with synthetic articles and the real product files.
//
// The calculator (RechnerSchnur.astro), as delivered, so without JavaScript: the H2 with the anchor rechner-schnur and
// one sentence; „Welcher Stab?“ (native select: „Eigener Stab“ first and chosen, then the 11 measured rods with a cord
// hole, their values as data attributes from the product files); the overall length; „Welcher Striker?“ (the same with
// the 11 measured strikers); the sentence on how to measure; both handle extensions, side by side in div.regler-paar,
// the range below each field for screen readers only (part A 1 of 27 December 2026); the kind of cord (Shockcord
// chosen, Paracord); the field „Kleinstes Loch an Stab und Striker“ (mm, 1 to 15, step 0.01, empty, may stay empty) in
// a hidden block, shown by the script only with paracord, and its line of the result, hidden and empty (part A 3; every
// rod and striker offered carries its hole loch_mm from the product files); the result for the start values (15 / 5 / 7,
// shockcord): „Schneide 105 cm Shockcord ab.“ and the
// loop 47,4 cm, number and unit kept together, as large as a tile value by a class (no inline style); the visible hint
// (rough guide from own measurements, thread through both holes first, figure-eight knot, try a pull; nothing on wearing
// the set round the neck, operator's addendum of 27 December 2026); „So rechnet der Rechner“ closed, with the formula
// („Zuglänge“, not „Zug“), the twelve rods, reserve and knot, the mean length of a pull, the preset Wildo striker of
// the Ours Furtif XL (only while its set brings that striker), the rod without a hole (only there) and the holes as my
// own measurements (since 2 January 2027, operator; before „aus einem Foto vermessen“). Each
// statement once; „Griffverlängerung“ with „Paracordverlängerung“ in brackets once. Each choice is described by the line
// below it. A measured part outside the range of its field or finer than its step stops the
// build, its hole too. The logic and the parts themselves: rechner-schnur.test.ts; the behaviour in the browser: the spec
// that comes with the article.
//
// The mark <!-- rechner-schnur -->, a paragraph of its own in the Markdown (Ueberschriften.astro, src/lib/rechner-marke.ts):
// the calculator stands exactly there, outside every div.prose, the mark is gone, no text is lost, doubled or left in an
// empty div.prose, and it works together with the title photo after „Kurz gesagt“ (slot nach-kurz-gesagt, its fallback
// ohne-teilung, the photo in the header). Heading levels stay gap-free, ids unique. A mark only in code is text and
// changes nothing; without a mark the page has no calculator and loads none of its script. A mark inside a list, a
// quote or a paragraph, and two marks stop the build.
//
// In English (since 28 December 2026): the same component with sprache="en" (data-sprache="en" on the section, one
// script for both), every text in English with a decimal point (labels, ranges, result, the folded part), the English
// names of the products (schnurTeile in English: „Forest Fundamentals Beast 8 (8 inch)“), nothing German; a default
// with decimals stands in the field with a decimal point. The English article page puts it at the mark as the German
// one does, with the title photo after „In short“ and without a title photo; a mark only in code changes nothing.
import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { createComponent, markHTMLString, render as vorlage } from 'astro/runtime/server/index.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import daten from '../../src/data/rechner.json';
import { schnurTeile } from '../../src/lib/rechner-staebe';
import { deutscheStellen } from '../e2e/sprachen';
import { produkteAusDateien, type Produkt } from './produktquellen';

const SITE_URL = 'https://www.example.org';
const NB = '\u00a0';
const MARKE = '<!-- rechner-schnur -->';

const FOTO = {
  bild: '../../assets/bilder/funken-ueber-glut.jpg',
  alt: 'Ein Funkenregen steigt aus glühender Kohle in die Dunkelheit auf.',
};

type Sprache = 'de' | 'en';

function artikel(sprache: Sprache, { body, titelbild }: { body: string; titelbild?: typeof FOTO }) {
  return {
    id: sprache === 'de' ? 'synthetischer-artikel' : 'synthetic-article',
    collection: sprache === 'de' ? 'blog' : 'blog-en',
    body,
    data: {
      title: 'Ein synthetischer Artikel',
      description: 'Eine Beschreibung mit genug Zeichen für das Schema, damit die Seite sie zeigt.',
      pubDate: new Date('2026-11-30T00:00:00Z'),
      stand: new Date('2026-12-01T00:00:00Z'),
      autor: 'Andreas Bauer',
      themen: ['verbindung'],
      zielgruppen: ['outdoor'],
      testbasiert: false,
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/quelle/', abgerufen: new Date('2026-11-30') }],
      faq: [],
      draft: false,
      ...(sprache === 'en' ? { original: 'synthetischer-artikel' } : {}),
      ...(titelbild ? { titelbild } : {}),
    },
  };
}

afterEach(() => {
  vi.doUnmock('astro:content');
  vi.resetModules();
});

/** astro:content with the product files (or `produkte`) and `html` as the rendered Markdown of every article. */
function sammlungen(html: string, produkte: () => Produkt[] = produkteAusDateien) {
  const Inhalt = createComponent(() => vorlage`${markHTMLString(html)}`);
  vi.resetModules();
  vi.doMock('astro:content', async (original) => ({
    ...(await original<typeof import('astro:content')>()),
    getCollection: async (name: string) => (name === 'produkte' ? produkte() : []),
    render: async () => ({ Content: Inhalt, headings: [], remarkPluginFrontmatter: {} }),
  }));
}

/** The article page of the language for the entry, with `html` as its rendered Markdown text. */
async function seite(eintrag: ReturnType<typeof artikel>, html: string): Promise<string> {
  sammlungen(html);
  const container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
  if (eintrag.collection === 'blog-en') {
    const { default: Artikelseite } = await import('../../src/pages/en/blog/[...slug].astro');
    return container.renderToString(Artikelseite, {
      props: { eintrag, verwandte: [] },
      params: { slug: eintrag.id },
      request: new Request(`${SITE_URL}/en/blog/${eintrag.id}/`),
    });
  }
  const { default: Artikelseite } = await import('../../src/pages/blog/[...slug].astro');
  return container.renderToString(Artikelseite, {
    props: { eintrag, verwandte: [], ids: [eintrag.id] },
    params: { slug: eintrag.id },
    request: new Request(`${SITE_URL}/blog/${eintrag.id}/`),
  });
}

/** The calculator alone, as an article page of the language renders it, with the given products. */
async function rechner(produkte: () => Produkt[] = produkteAusDateien, sprache: Sprache = 'de'): Promise<string> {
  sammlungen('', produkte);
  const container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
  const { default: RechnerSchnur } = await import('../../src/components/RechnerSchnur.astro');
  return container.renderToString(RechnerSchnur, {
    props: sprache === 'en' ? { sprache } : {},
    request: new Request(
      sprache === 'en' ? `${SITE_URL}/en/blog/synthetic-article/` : `${SITE_URL}/blog/synthetischer-artikel/`,
    ),
  });
}

// --- the elements of the HTML ---------------------------------------------------------------------------------------

interface Element {
  name: string;
  attrs: string;
  start: number;
  /** After the end tag (or the tag itself for a void element). */
  ende: number;
  /** Start and end of the content. */
  innen: [number, number];
  eltern: Element | undefined;
}

const LEER = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr',
]);

/** Every element of the HTML with its place and parent. Throws on an end tag that closes nothing open. */
function elemente(html: string): Element[] {
  const alle: Element[] = [];
  const offen: Element[] = [];
  const tags = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/g;
  for (let m = tags.exec(html); m; m = tags.exec(html)) {
    if (m[2] === undefined) continue;
    const name = m[2].toLowerCase();
    if (m[1] === '/') {
      const i = offen.map((e) => e.name).lastIndexOf(name);
      if (i < 0) throw new Error(`</${name}> at ${m.index} closes nothing`);
      for (const e of offen.splice(i)) {
        e.ende = m.index + m[0].length;
        e.innen[1] = m.index;
      }
      continue;
    }
    const ende = m.index + m[0].length;
    const e: Element = { name, attrs: m[3], start: m.index, ende, innen: [ende, ende], eltern: offen.at(-1) };
    alle.push(e);
    if (LEER.has(name) || m[3].trimEnd().endsWith('/')) continue;
    if (name === 'script' || name === 'style') {
      const schluss = html.indexOf(`</${name}>`, ende);
      e.innen = [ende, schluss];
      e.ende = schluss + name.length + 3;
      tags.lastIndex = e.ende;
      continue;
    }
    offen.push(e);
  }
  if (offen.length > 0) throw new Error(`not closed: ${offen.map((e) => e.name).join(', ')}`);
  return alle;
}

const attr = (e: Element, name: string) => e.attrs.match(new RegExp(`\\s${name}(?:="([^"]*)")?(?=[\\s/]|$)`))?.[1];
const hatAttr = (e: Element, name: string) => new RegExp(`\\s${name}(?:=|\\s|$)`).test(e.attrs);
const klassen = (e: Element) => (attr(e, 'class') ?? '').split(/\s+/).filter(Boolean);
const vorfahren = (e: Element) => {
  const liste: Element[] = [];
  for (let p = e.eltern; p; p = p.eltern) liste.push(p);
  return liste;
};
const innen = (html: string, e: Element) => html.slice(e.innen[0], e.innen[1]);
/** Visible text: tags removed, entities of the site decoded, white space joined. */
const text = (html: string) =>
  html
    .replace(
      /<\/?(?:p|li|ol|ul|h[1-6]|div|section|summary|details|label|legend|option|select|blockquote)\b[^>]*>/g,
      ' ',
    )
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, NB)
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/[ \t\n]+/g, ' ')
    .trim();
const zaehle = (heu: string, nadel: string) => heu.split(nadel).length - 1;

/**
 * The article as a list of its blocks between the article header and what the page adds after the text (the FAQ,
 * sources, related articles): each a div.prose with its text, the photo or the calculator. Checks that nothing else
 * stands there and that the blocks are children of the article itself.
 */
function bloecke(html: string): { art: 'prose' | 'foto' | 'rechner'; text: string; html: string }[] {
  const alle = elemente(html);
  const artikelEl = alle.filter((e) => e.name === 'article');
  expect(artikelEl, 'one <article>').toHaveLength(1);
  // the module script of the calculator may stand next to it; it is no block of the text
  const kinder = alle.filter((e) => e.eltern === artikelEl[0] && e.name !== 'script');
  const kopf = kinder.findIndex((e) => e.name === 'header' && klassen(e).includes('artikel-kopf'));
  expect(kopf, 'header.artikel-kopf').toBeGreaterThanOrEqual(0);
  const danach = kinder.slice(kopf + 1);
  const schluss = danach.findIndex(
    (e) => !(e.name === 'div' && klassen(e).includes('prose')) && e.name !== 'picture' && !istRechner(e),
  );
  const teile = schluss < 0 ? danach : danach.slice(0, schluss);
  return teile.map((e) => ({
    art: e.name === 'picture' ? 'foto' : istRechner(e) ? 'rechner' : 'prose',
    text: text(innen(html, e)),
    html: innen(html, e),
  }));
}
const istRechner = (e: Element) => e.name === 'section' && attr(e, 'data-rechner') === 'schnur';

/** Markdown and rendered HTML of an article text: „Kurz gesagt“, a second section with the mark, a third one. */
function kurzGesagt(marke = 'zweiter') {
  const kurz = '<h2 id="kurz-gesagt">Kurz gesagt</h2>\n<p>Probetext eins.</p>\n';
  const kurzMitMarke = `<h2 id="kurz-gesagt">Kurz gesagt</h2>\n<p>Probetext eins.</p>\n${MARKE}\n<p>Probetext zwei.</p>\n`;
  const zweiter = '<h2 id="zweiter">Zweiter Abschnitt</h2>\n<p>Probetext drei.</p>\n';
  const zweiterMitMarke = `${zweiter}${MARKE}\n<p>Probetext vier.</p>\n`;
  const dritter = '<h2 id="dritter">Dritter Abschnitt</h2>\n<p>Probetext fünf.</p>\n';
  const md = (m: boolean) => (m ? `\n\n${MARKE}\n\n` : '\n\n');
  return {
    body: `## Kurz gesagt\n\nProbetext eins.${md(marke === 'kurz')}${marke === 'kurz' ? 'Probetext zwei.\n\n' : ''}## Zweiter Abschnitt\n\nProbetext drei.${md(marke === 'zweiter')}${marke === 'zweiter' ? 'Probetext vier.\n\n' : ''}## Dritter Abschnitt\n\nProbetext fünf.\n`,
    html: (marke === 'kurz' ? kurzMitMarke : kurz) + (marke === 'zweiter' ? zweiterMitMarke : zweiter) + dritter,
  };
}

/** The art of every block and, for the text blocks, the start of their text. */
const folge = (b: ReturnType<typeof bloecke>) => b.map((x) => (x.art === 'prose' ? `prose: ${x.text}` : x.art));

/** Checks what every page with the calculator must hold: it once, the mark gone, ids unique, headings without gaps. */
function pruefeSeite(html: string): void {
  expect(zaehle(html, 'data-rechner="schnur"'), 'one calculator').toBe(1);
  expect(html, 'the mark is gone').not.toContain('rechner-schnur -->');
  const ids = [...html.matchAll(/\sid="([^"]*)"/g)].map((m) => m[1]);
  expect(
    ids.filter((id, i) => ids.indexOf(id) !== i),
    'doubled ids',
  ).toEqual([]);
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  const ebenen = [...main.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
  expect(ebenen[0], 'first heading').toBe(1);
  ebenen.forEach((n, i) => {
    if (i > 0) expect(n - ebenen[i - 1], `heading ${i}: h${ebenen[i - 1]} then h${n}`).toBeLessThanOrEqual(1);
  });
  // the calculator: no div.prose around it
  const r = elemente(html).find(istRechner)!;
  expect(vorfahren(r).filter((e) => klassen(e).includes('prose'))).toEqual([]);
}

/** The script of the calculator, as the page includes it (a module file, never inline). */
const SKRIPT = /<script\b[^>]*\ssrc="[^"]*RechnerSchnur[^"]*"/g;

// --- the calculator --------------------------------------------------------------------------------------------------

describe('the calculator as delivered (without JavaScript)', () => {
  it('its parts in the order of the operator, each part in the calculator once', async () => {
    const html = await rechner();
    const reihenfolge = [
      '<h2 id="rechner-schnur">Wie lang muss die Schnur sein?</h2>',
      'Der Rechner sagt dir, wie lang du die Schnur zuschneidest, damit du den Stab zurückziehen kannst.',
      '<label for="sr-stab">Welcher Stab?</label>',
      '<label for="sr-gesamtlaenge_cm"',
      '<label for="sr-striker">Welcher Striker?</label>',
      'Griffverlängerung (Paracordverlängerung): Miss von der Mitte des Lochs bis dorthin, wo die Schnur am kleinen Finger aus der Hand austritt.',
      '<label for="sr-stab_cm"',
      '<label for="sr-striker_cm"',
      '<legend>Schnur</legend>',
      'value="shockcord"',
      'value="paracord"',
      '<label for="sr-loch_mm"',
      'data-feld="satz"',
      'data-feld="schlaufe"',
      'data-loch-satz',
      'role="note"',
      '<details class="aufklapp">',
    ];
    const stellen = reihenfolge.map((s) => {
      expect(zaehle(html, s), s).toBe(1);
      return html.indexOf(s);
    });
    expect(stellen).toEqual([...stellen].sort((a, b) => a - b));
    const alle = elemente(html);
    expect(alle[0].name).toBe('section');
    expect(attr(alle[0], 'aria-labelledby')).toBe('rechner-schnur');
    // one sentence after the heading
    const einleitung = alle.find((e) => e.name === 'p')!;
    expect(
      text(innen(html, einleitung))
        .split(/[.!?](?:\s|$)/)
        .filter(Boolean),
    ).toHaveLength(1);
  });

  it('the result for the start values: 105 cm shockcord, loop 47,4 cm, number and unit together, own parts chosen', async () => {
    const html = await rechner();
    const alle = elemente(html);
    const feld = (name: string) =>
      text(
        innen(
          html,
          alle.find((e) => attr(e, 'data-feld') === name)!,
        ),
      );
    expect(feld('satz')).toBe(`Schneide 105${NB}cm Shockcord ab.`);
    expect(feld('schlaufe')).toBe(`Fertige Schlaufe von Loch zu Loch: 47,4${NB}cm`);
    // as large as a result: the class of the other calculators, and larger by a class of global.css, no inline style
    expect(klassen(alle.find((e) => attr(e, 'data-feld') === 'satz')!)).toEqual(['ergebnis-satz', 'ergebnis-gross']);
    expect(alle.filter((e) => hatAttr(e, 'style')).map((e) => `<${e.name}${e.attrs}>`)).toEqual([]);
    const css = readFileSync(new URL('../../src/styles/global.css', import.meta.url), 'utf8');
    // Every rule: the lookbehind leaves the closing brace of the rule before for the next match (without it, a match
    // that consumes it skips the rule right after, so only every other rule would be seen).
    const alleRegeln = [...css.matchAll(/(?<=^|\})\s*([^{}]*)\{([^{}]*)\}/g)];
    const regeln = alleRegeln.filter((m) => /\.ergebnis-gross\b/.test(m[1]));
    expect(regeln.map((m) => m[1].replace(/\/\*[\s\S]*?\*\//g, '').trim())).toEqual(['.ergebnis-gross']);
    expect(regeln[0][2]).toMatch(/font-size:\s*1\.5rem;/);
    expect(regeln[0][2]).toMatch(/font-weight:\s*700;/);
    // control: two rules right after each other are both found
    const paar = alleRegeln.map((m) => m[1].replace(/\/\*[\s\S]*?\*\//g, '').trim());
    expect(paar).toEqual(expect.arrayContaining(['.regler-paar', '.regler-paar > .regler', '.regler-paar label']));
    // the hint outside the measured range is there for the script, hidden at the start values
    const ungemessen = alle.find((e) => hatAttr(e, 'data-ungemessen'))!;
    expect(hatAttr(ungemessen, 'hidden')).toBe(true);
    expect(text(innen(html, ungemessen))).toBe(
      `Außerhalb von 9,5 bis 23,3${NB}cm Gesamtlänge habe ich nicht gemessen.`,
    );
    // fields at the defaults, own rod and striker chosen (the first option, nothing else selected), shockcord checked
    const werte = Object.fromEntries(
      alle
        .filter((e) => e.name === 'input' && attr(e, 'data-zahl'))
        .map((e) => [attr(e, 'data-zahl'), attr(e, 'value') ?? (hatAttr(e, 'value') ? '' : undefined)]),
    );
    expect(werte).toEqual({ gesamtlaenge_cm: '15', stab_cm: '5', striker_cm: '7', loch_mm: '' });
    for (const id of ['sr-stab', 'sr-striker']) {
      const wahl = alle.find((e) => e.name === 'select' && attr(e, 'id') === id)!;
      const optionen = alle.filter((e) => e.name === 'option' && e.eltern === wahl);
      expect(attr(optionen[0], 'value'), id).toBe('');
      expect(text(innen(html, optionen[0])), id).toBe(id === 'sr-stab' ? 'Eigener Stab' : 'Eigener Striker');
      expect(
        optionen.filter((o) => hatAttr(o, 'selected')),
        id,
      ).toEqual([]);
      // "back" shall not bring back a measured part next to the default values
      expect(attr(wahl, 'autocomplete'), id).toBe('off');
      // described by the line below it (the jump to the own part is said there), empty and hidden as delivered
      const zeilen = alle.filter((e) => attr(e, 'id') === `${id}-info`);
      expect(attr(wahl, 'aria-describedby'), id).toBe(`${id}-info`);
      expect(zeilen, id).toHaveLength(1);
      const zeile = zeilen[0];
      expect([zeile.name, zeile.eltern, hatAttr(zeile, 'hidden'), innen(html, zeile)], id).toEqual([
        'p',
        wahl.eltern,
        true,
        '',
      ]);
      expect(hatAttr(zeile, id === 'sr-stab' ? 'data-stab-info' : 'data-striker-info'), id).toBe(true);
      // right after the choice
      expect(alle.indexOf(zeile), id).toBe(alle.indexOf(optionen.at(-1)!) + 1);
    }
    const radios = alle.filter((e) => e.name === 'input' && attr(e, 'type') === 'radio');
    expect(radios.map((r) => [attr(r, 'name'), attr(r, 'value'), hatAttr(r, 'checked')])).toEqual([
      ['sr-art', 'shockcord', true],
      ['sr-art', 'paracord', false],
    ]);
    expect(radios.map((r) => text(innen(html, r.eltern!)))).toEqual(['Shockcord', 'Paracord']);
    // a live region for the announcement, empty as delivered; the sentence without JavaScript
    const ansage = alle.find((e) => hatAttr(e, 'data-ansage'))!;
    expect(attr(ansage, 'role')).toBe('status');
    expect(innen(html, ansage)).toBe('');
    expect(html).toMatch(
      /<noscript>\s*<p class="klein">Ohne JavaScript zeigt der Rechner das Ergebnis für die Startwerte\.<\/p>\s*<\/noscript>/,
    );
    expect(html).not.toMatch(/NaN|undefined|Infinity/);
  });

  it('offers the measured rods with a hole and the measured strikers of the product data, their values as data attributes', async () => {
    const html = await rechner();
    const alle = elemente(html);
    const optionen = (id: string) => {
      const wahl = alle.find((e) => e.name === 'select' && attr(e, 'id') === id)!;
      return alle.filter((e) => e.name === 'option' && e.eltern === wahl && attr(e, 'value'));
    };
    const { staebe, striker } = schnurTeile(produkteAusDateien(), 'de');
    expect(staebe).toHaveLength(11);
    expect(striker).toHaveLength(11);
    expect(
      optionen('sr-stab').map((o) => ({
        id: attr(o, 'value'),
        name: text(innen(html, o)),
        gesamtlaenge_cm: Number(attr(o, 'data-gesamtlaenge_cm')),
        stab_cm: Number(attr(o, 'data-stab_cm')),
        striker: attr(o, 'data-striker'),
      })),
    ).toEqual(staebe);
    expect(
      optionen('sr-striker').map((o) => ({
        id: attr(o, 'value'),
        name: text(innen(html, o)),
        striker_cm: Number(attr(o, 'data-striker_cm')),
      })),
    ).toEqual(striker);
    // every part offered carries the diameter of its hole, as in its product file (the script fills the field with it)
    const loecher = Object.fromEntries(
      produkteAusDateien().flatMap((p) =>
        p.data.messungen?.loch_mm === undefined ? [] : [[p.id, p.data.messungen.loch_mm]],
      ),
    );
    for (const o of [...optionen('sr-stab'), ...optionen('sr-striker')])
      expect(attr(o, 'data-loch_mm'), attr(o, 'value')).toBe(String(loecher[attr(o, 'value')!]));
    // the own parts carry none
    expect(html).not.toMatch(/<option value=""[^>]*data-loch_mm/);
    // the striker a rod brings is one of the choice
    const strikerIds = optionen('sr-striker').map((o) => attr(o, 'value'));
    for (const o of optionen('sr-stab')) expect(strikerIds, attr(o, 'value')).toContain(attr(o, 'data-striker'));
    expect(text(html)).not.toMatch(/Silent Bushcraft[\s\S]*Silent Bushcraft/);
  });

  it('the number fields: range, step and unit of rechner.json, the range below each for screen readers only, every control labelled', async () => {
    const html = await rechner();
    const alle = elemente(html);
    const ids = new Set(alle.map((e) => attr(e, 'id')).filter(Boolean));
    const r = { ...daten.schnur.regler, loch_mm: daten.schnur.loch.regler };
    for (const [name, bereich, einheit] of [
      ['gesamtlaenge_cm', `5 bis 30${NB}cm, Standard 15`, 'cm'],
      ['stab_cm', `0 bis 20${NB}cm, Standard 5`, 'cm'],
      ['striker_cm', `0 bis 20${NB}cm, Standard 7`, 'cm'],
      ['loch_mm', `1 bis 15${NB}mm`, 'mm'],
    ] as const) {
      const feld = alle.find((e) => e.name === 'input' && attr(e, 'data-zahl') === name)!;
      expect(feld, name).toBeDefined();
      expect(
        [attr(feld, 'data-min'), attr(feld, 'data-max'), attr(feld, 'data-step'), attr(feld, 'data-einheit')],
        name,
      ).toEqual([String(r[name].min), String(r[name].max), String(r[name].step), einheit]);
      expect([attr(feld, 'type'), attr(feld, 'inputmode'), attr(feld, 'autocomplete')], name).toEqual([
        'text',
        'decimal',
        'off',
      ]);
      // no slider: a number field only
      expect(html).not.toMatch(/type="range"/);
      const beschrieben = (attr(feld, 'aria-describedby') ?? '').split(/\s+/);
      for (const id of [...beschrieben, ...(attr(feld, 'aria-labelledby') ?? '').split(/\s+/)])
        expect(ids.has(id), `${name}: #${id}`).toBe(true);
      const bereichEl = alle.find((e) => attr(e, 'id') === `sr-${name}-bereich`)!;
      expect(text(innen(html, bereichEl)), name).toBe(bereich);
      // not visible: read by screen readers as the description of the field (part A 1 of 27 December 2026)
      expect(klassen(bereichEl), name).toEqual(['sr-only']);
      expect(beschrieben, name).toContain(`sr-${name}-bereich`);
      // the label and the unit name the field
      const label = alle.find((e) => e.name === 'label' && attr(e, 'for') === `sr-${name}`)!;
      expect(text(innen(html, label)), name).toBe(r[name].label);
      // the sentence on measuring describes both extensions, not the overall length or the hole
      expect(beschrieben.includes('sr-messen'), name).toBe(name === 'stab_cm' || name === 'striker_cm');
    }
    // nothing visible says the range or a default any more
    expect(alle.filter((e) => klassen(e).includes('regler-bereich'))).toEqual([]);
    const sichtbar = text(html.replace(/<p class="sr-only"[^>]*>[\s\S]*?<\/p>/g, ''));
    expect(sichtbar, 'visible text').not.toMatch(/Standard \d/);
    for (const b of [`5 bis 30${NB}cm`, `0 bis 20${NB}cm`, `1 bis 15${NB}mm`]) expect(sichtbar, b).not.toContain(b);
    for (const e of alle.filter((x) => x.name === 'select' || (x.name === 'input' && attr(x, 'type') !== 'radio'))) {
      const id = attr(e, 'id')!;
      expect(
        alle.filter((l) => l.name === 'label' && attr(l, 'for') === id),
        `label of #${id}`,
      ).toHaveLength(1);
    }
    const alleIds = alle.map((e) => attr(e, 'id')).filter(Boolean);
    expect(alleIds.filter((id, i) => alleIds.indexOf(id) !== i)).toEqual([]);
  });

  it('texts: each statement once, the hint visible, the derivation folded, the rod without hole only folded', async () => {
    const html = await rechner();
    const alle = elemente(html);
    const details = alle.find((e) => e.name === 'details')!;
    expect(hatAttr(details, 'open'), 'closed as delivered').toBe(false);
    expect(klassen(details)).toContain('aufklapp');
    expect(innen(html, details)).toMatch(
      /^<summary>\s*<h3 class="aufklapp-titel">So rechnet der Rechner<\/h3>\s*<\/summary>/,
    );
    const ausserhalb = text(html.slice(0, details.start));
    const eingeklappt = text(innen(html, details));
    // the hint: visible, a note, with the three steps (the sentence on the neck is gone, addendum of 27 December 2026)
    const hinweis = alle.find((e) => attr(e, 'role') === 'note')!;
    expect(text(innen(html, hinweis))).toBe(
      'Grobe Orientierung aus meinen eigenen Messungen. Fädle die Schnur erst durch beide Löcher, knote sie dann mit einem Sackstich und probiere einen Zug.',
    );
    expect(vorfahren(hinweis)).not.toContain(details);
    // folded: formula, twelve rods, mean pull, stretch of shockcord, reserve and knot as the operator's rule, the preset
    // striker of the Ours Furtif XL, no hole, the holes my own measurements (2 January 2027)
    expect(eingeklappt).toBe(
      [
        'So rechnet der Rechner',
        `Zuglänge in cm = 23,62 + 0,786 × Gesamtlänge des Stabs in cm.`,
        'Schlaufe = Zuglänge + Griffverlängerung am Stab + Griffverlängerung am Striker + Reserve.',
        `Zuschnitt = 2 × (Schlaufe + 5${NB}cm für den Knoten), auf ganze cm aufgerundet.`,
        'Die Formel für die Zuglänge ist aus zwölf Stäben berechnet. Sie ergibt eine mittlere Zuglänge, einzelne Züge waren länger. Bei Shockcord gleicht die Dehnung das aus.',
        `Reserve: bei Paracord 5${NB}cm, bei Shockcord keine. Reserve und Knoten sind meine Regel.`,
        'Beim Ours Furtif XL ist der Wildo-Striker voreingestellt, die Griffverlängerung am Originalstriker habe ich nicht gemessen.',
        'Zur Auswahl fehlt Silent Bushcraft XXXL: kein Schnurloch.',
        'Die Lochdurchmesser meiner Sets habe ich selbst gemessen.',
      ].join(' '),
    );
    const ganz = text(html);
    for (const [aussage, wo] of [
      ['Sackstich', ausserhalb],
      ['beide Löcher', ausserhalb],
      ['eigenen Messungen', ausserhalb],
      ['Paracordverlängerung', ausserhalb],
      ['kleinen Finger', ausserhalb],
      ['zwölf', eingeklappt],
      ['mittlere Zuglänge', eingeklappt],
      ['Dehnung', eingeklappt],
      ['meine Regel', eingeklappt],
      ['Silent Bushcraft', eingeklappt],
      ['kein Schnurloch', eingeklappt],
      ['23,62', eingeklappt],
      ['Originalstriker', eingeklappt],
      ['voreingestellt', eingeklappt],
      ['selbst gemessen', eingeklappt],
      ['Lochdurchmesser', eingeklappt],
    ] as const) {
      expect(zaehle(ganz, aussage), aussage).toBe(1);
      expect(wo, aussage).toContain(aussage);
    }
    // nothing on wearing the set round the neck; „Zug“ alone only in „probiere einen Zug“ (addendum of 27 December 2026)
    expect(ganz).not.toMatch(/Hals/);
    expect(ganz.match(/\bZug\b/g)).toEqual(['Zug']);
    expect(zaehle(ganz, 'probiere einen Zug.')).toBe(1);
    // „Griffverlängerung“ on the page, „Paracordverlängerung“ once, in brackets right after it
    expect(ganz).toContain('Griffverlängerung (Paracordverlängerung)');
    expect(ganz).toMatch(/Griffverlängerung am Stab/);
    // style of the site: no dashes, no "wir", typographic quotes
    expect(ganz).not.toMatch(/[–—]/);
    expect(ganz).not.toMatch(/\b(wir|uns|unser\w*)\b/i);
    expect(ganz).not.toMatch(/"/);
  });

  it('the two extensions side by side: one div.regler-paar with their two fields in order, nothing else in it', async () => {
    const html = await rechner();
    const alle = elemente(html);
    const paare = alle.filter((e) => klassen(e).includes('regler-paar'));
    expect(paare, 'div.regler-paar').toHaveLength(1);
    const kinder = alle.filter((e) => e.eltern === paare[0]);
    expect(kinder.map((e) => `${e.name}.${klassen(e).join('.')}`)).toEqual(['div.regler', 'div.regler']);
    expect(
      kinder.map((k) =>
        attr(
          alle.find((e) => e.name === 'input' && vorfahren(e).includes(k))!,
          'data-zahl',
        ),
      ),
    ).toEqual(['stab_cm', 'striker_cm']);
    // the sentence on measuring stands right before the pair
    expect(alle[alle.indexOf(paare[0]) - 1].attrs).toContain('id="sr-messen"');
  });

  it('the field for the hole: in a hidden block after the kind of cord, empty and allowed to stay empty, its line hidden and empty', async () => {
    const html = await rechner();
    const alle = elemente(html);
    const feld = alle.find((e) => e.name === 'input' && attr(e, 'data-zahl') === 'loch_mm')!;
    expect(attr(feld, 'value') ?? '', 'empty as delivered').toBe('');
    expect(hatAttr(feld, 'data-leer'), 'may stay empty').toBe(true);
    expect([attr(feld, 'type'), attr(feld, 'inputmode'), attr(feld, 'autocomplete')]).toEqual([
      'text',
      'decimal',
      'off',
    ]);
    // hidden as delivered (shockcord): the block with the field, shown by the script only with paracord
    const block = vorfahren(feld).find((e) => hatAttr(e, 'data-loch'))!;
    expect(block, 'div[data-loch]').toBeDefined();
    expect([block.name, hatAttr(block, 'hidden')]).toEqual(['div', true]);
    const fieldset = alle.find((e) => e.name === 'fieldset')!;
    expect(block.start, 'after the kind of cord').toBeGreaterThanOrEqual(fieldset.ende);
    const satz = alle.find((e) => attr(e, 'data-feld') === 'satz')!;
    expect(block.ende, 'before the result').toBeLessThan(satz.start);
    // the only fields that may be empty
    expect(alle.filter((e) => hatAttr(e, 'data-leer')).map((e) => attr(e, 'data-zahl'))).toEqual(['loch_mm']);
    // its label and unit
    const label = alle.find((e) => e.name === 'label' && attr(e, 'for') === 'sr-loch_mm')!;
    expect(text(innen(html, label))).toBe('Kleinstes Loch an Stab und Striker');
    expect(
      text(
        innen(
          html,
          alle.find((e) => attr(e, 'id') === 'sr-loch_mm-einheit')!,
        ),
      ),
    ).toBe('mm');
    // the line of the result: a paragraph in the result, after the loop, hidden and empty
    const zeilen = alle.filter((e) => hatAttr(e, 'data-loch-satz'));
    expect(zeilen).toHaveLength(1);
    expect([zeilen[0].name, hatAttr(zeilen[0], 'hidden'), innen(html, zeilen[0])]).toEqual(['p', true, '']);
    const schlaufe = alle.find((e) => attr(e, 'data-feld') === 'schlaufe')!;
    expect(zeilen[0].eltern).toBe(schlaufe.eltern);
    expect(alle.indexOf(zeilen[0])).toBe(alle.indexOf(schlaufe) + 1);
    // nothing of the check as delivered
    expect(text(html)).not.toMatch(/passt rechnerisch|Paracords|Miss das kleinste Loch/);
  });

  it('the sentence on the Ours Furtif XL only while its set brings the Wildo striker', async () => {
    const mitStriker = (striker: string) => () =>
      produkteAusDateien().map((p) => {
        if (p.id === 'set-ours-furtif-xl-wildo-striker')
          Object.assign(p.data.messungen!, { striker: { id: striker, collection: 'produkte' } });
        return p;
      });
    const satz = 'Beim Ours Furtif XL ist der Wildo-Striker voreingestellt';
    expect(text(await rechner())).toContain(satz);
    const ohne = await rechner(mitStriker('striker-sharpal-129n'));
    expect(ohne, 'control: the rod brings the Sharpal now').toMatch(
      /value="stab-ours-furtif-xl"[^>]*data-striker="striker-sharpal-129n"/,
    );
    expect(text(ohne)).not.toContain(satz);
  });

  it('a measured hole outside the field (1 to 15 mm) or finer than its step (0.01 mm) stops the build', async () => {
    const mit = (id: string, wert: number) => () =>
      produkteAusDateien().map((p) => {
        if (p.id === id) Object.assign(p.data.messungen!, { loch_mm: wert });
        return p;
      });
    for (const [id, wert] of [
      ['stab-ember-rock-xxl', 0.99],
      ['stab-ember-rock-xxl', 15.01],
      ['striker-sharpal-129n', 0.5],
    ] as const)
      await expect(rechner(mit(id, wert)), `${id} ${wert}`).rejects.toThrow(
        `Cord calculator: loch_mm of "${id}" is outside the range`,
      );
    await expect(rechner(mit('striker-sharpal-129n', 4.845))).rejects.toThrow(
      'Cord calculator: loch_mm of "striker-sharpal-129n" is finer than the step of its field',
    );
    // the ends and values on the step, also where floating point leaves a residue ((4.35 - 1) / 0.01 = 334.99999999999994)
    expect((4.35 - 1) / 0.01).not.toBe(335);
    const html = await rechner(() => {
      const alle = mit('stab-ember-rock-xxl', 1)();
      return alle.map((p) =>
        p.id === 'striker-sharpal-129n'
          ? (Object.assign(p.data.messungen!, { loch_mm: 15 }), p)
          : p.id === 'stab-bushmen-hardy-xl'
            ? (Object.assign(p.data.messungen!, { loch_mm: 4.35 }), p)
            : p,
      );
    });
    for (const stelle of [
      /value="stab-ember-rock-xxl"[^>]*data-loch_mm="1"/,
      /value="striker-sharpal-129n"[^>]*data-loch_mm="15"/,
      /value="stab-bushmen-hardy-xl"[^>]*data-loch_mm="4.35"/,
    ])
      expect(html).toMatch(stelle);
  });

  it('a measured part outside the range of its field stops the build, inside it does not', async () => {
    const mit = (id: string, feld: 'gesamtlaenge_cm' | 'paracord_max_cm' | 'paracord_cm', wert: number) => () =>
      produkteAusDateien().map((p) => {
        if (p.id === id) Object.assign(p.data.messungen!, { [feld]: wert });
        return p;
      });
    await expect(rechner(mit('stab-ember-rock-xxl', 'gesamtlaenge_cm', 30.1))).rejects.toThrow(/stab-ember-rock-xxl/);
    await expect(rechner(mit('stab-ember-rock-xxl', 'gesamtlaenge_cm', 4.9))).rejects.toThrow(/gesamtlaenge_cm/);
    await expect(rechner(mit('stab-ember-rock-xxl', 'paracord_max_cm', 20.5))).rejects.toThrow(/stab_cm/);
    await expect(rechner(mit('striker-sharpal-129n', 'paracord_cm', 21))).rejects.toThrow(/striker-sharpal-129n/);
    // the ends themselves are allowed
    expect(await rechner(mit('stab-ember-rock-xxl', 'gesamtlaenge_cm', 30))).toContain('data-gesamtlaenge_cm="30"');
    expect(await rechner(mit('striker-sharpal-129n', 'paracord_cm', 0))).toContain('data-striker_cm="0"');
  });

  it('a measured part finer than the step of its field (0.1 cm) stops the build, values on the step do not', async () => {
    type Feld = 'gesamtlaenge_cm' | 'paracord_max_cm' | 'paracord_cm';
    const mit = (werte: [string, Feld, number][]) => () =>
      produkteAusDateien().map((p) => {
        for (const [id, feld, wert] of werte) if (p.id === id) Object.assign(p.data.messungen!, { [feld]: wert });
        return p;
      });
    for (const [id, feld, wert, name] of [
      ['striker-sharpal-129n', 'paracord_cm', 7.35, 'striker_cm'],
      ['stab-ember-rock-xxl', 'gesamtlaenge_cm', 15.25, 'gesamtlaenge_cm'],
      ['stab-ember-rock-xxl', 'paracord_max_cm', 5.05, 'stab_cm'],
      ['stab-light-my-fire-army', 'gesamtlaenge_cm', 9.501, 'gesamtlaenge_cm'],
    ] as const)
      await expect(rechner(mit([[id, feld, wert]])), `${id} ${wert}`).rejects.toThrow(
        `Cord calculator: ${name} of "${id}" is finer than the step of its field`,
      );
    // on the step, where floating point leaves a residue ((12.7 - 5) / 0.1 = 76.99999999999999, 0.3 / 0.1 = 2.9999999999999996)
    expect((12.7 - 5) / 0.1).not.toBe(77);
    expect(0.3 / 0.1).not.toBe(3);
    const html = await rechner(
      mit([
        ['stab-ember-rock-xxl', 'gesamtlaenge_cm', 12.7],
        ['stab-ember-rock-xxl', 'paracord_max_cm', 0.3],
        ['stab-bushmen-hardy-xl', 'gesamtlaenge_cm', 29.9],
        ['stab-bushmen-hardy-xl', 'paracord_max_cm', 19.9],
        ['striker-sharpal-129n', 'paracord_cm', 0.7],
        ['striker-ember-rock-xxl', 'paracord_cm', 5.1],
      ]),
    );
    for (const stelle of [
      'value="stab-ember-rock-xxl" data-gesamtlaenge_cm="12.7" data-stab_cm="0.3"',
      'value="stab-bushmen-hardy-xl" data-gesamtlaenge_cm="29.9" data-stab_cm="19.9"',
      'value="striker-sharpal-129n" data-striker_cm="0.7"',
      'value="striker-ember-rock-xxl" data-striker_cm="5.1"',
    ])
      expect(html, stelle).toContain(stelle);
  });
});

// --- the mark in the article ----------------------------------------------------------------------------------------

describe('the mark <!-- rechner-schnur --> on the article page', () => {
  it('title photo, „Kurz gesagt“ and the mark in the second section: Kurz gesagt, photo, text, calculator, text', async () => {
    const k = kurzGesagt('zweiter');
    const html = await seite(artikel('de', { body: k.body, titelbild: FOTO }), k.html);
    pruefeSeite(html);
    const b = bloecke(html);
    expect(folge(b)).toEqual([
      'prose: Kurz gesagt Probetext eins.',
      'foto',
      'prose: Zweiter Abschnitt Probetext drei.',
      'rechner',
      'prose: Probetext vier. Dritter Abschnitt Probetext fünf.',
    ]);
    // every piece of text once, the photo once and not in the header
    for (const stelle of [
      'Probetext eins.',
      'Probetext drei.',
      'Probetext vier.',
      'Probetext fünf.',
      `alt="${FOTO.alt}"`,
    ])
      expect(zaehle(html, stelle), stelle).toBe(1);
    expect(html.match(/<header class="artikel-kopf"[\s\S]*?<\/header>/)![0]).not.toContain('<picture');
    // the script of the calculator: once, as a file
    expect(html.match(SKRIPT), 'script file').toHaveLength(1);
  });

  it('the mark inside „Kurz gesagt“: the calculator there, the photo still before the second section', async () => {
    const k = kurzGesagt('kurz');
    const html = await seite(artikel('de', { body: k.body, titelbild: FOTO }), k.html);
    pruefeSeite(html);
    expect(folge(bloecke(html))).toEqual([
      'prose: Kurz gesagt Probetext eins.',
      'rechner',
      'prose: Probetext zwei.',
      'foto',
      'prose: Zweiter Abschnitt Probetext drei. Dritter Abschnitt Probetext fünf.',
    ]);
  });

  it('without a title photo: text, calculator, text, no photo', async () => {
    const k = kurzGesagt('zweiter');
    const html = await seite(artikel('de', { body: k.body }), k.html);
    pruefeSeite(html);
    expect(folge(bloecke(html))).toEqual([
      'prose: Kurz gesagt Probetext eins. Zweiter Abschnitt Probetext drei.',
      'rechner',
      'prose: Probetext vier. Dritter Abschnitt Probetext fünf.',
    ]);
    expect(html.slice(html.indexOf('<main'))).not.toMatch(/<picture[^>]*>\s*<source[^>]*funken-ueber-glut/);
  });

  it('a title photo in the header (the text does not begin with „Kurz gesagt“): photo in the header, text, calculator, text', async () => {
    const body = `Einleitung.\n\n## Zweiter Abschnitt\n\nProbetext drei.\n\n${MARKE}\n\nProbetext vier.\n`;
    const html = await seite(
      artikel('de', { body, titelbild: FOTO }),
      `<p>Einleitung.</p>\n<h2 id="zweiter">Zweiter Abschnitt</h2>\n<p>Probetext drei.</p>\n${MARKE}\n<p>Probetext vier.</p>\n`,
    );
    pruefeSeite(html);
    expect(html.match(/<header class="artikel-kopf"[\s\S]*?<\/header>/)![0]).toMatch(/<img\b[^>]*decoding="sync"/);
    expect(folge(bloecke(html))).toEqual([
      'prose: Einleitung. Zweiter Abschnitt Probetext drei.',
      'rechner',
      'prose: Probetext vier.',
    ]);
  });

  it('„Kurz gesagt“ in the Markdown, but the rendered text does not split (no second H2 on the top level): photo first', async () => {
    const k = kurzGesagt('zweiter');
    const html = await seite(
      artikel('de', { body: k.body, titelbild: FOTO }),
      `<h2 id="kurz-gesagt">Kurz gesagt</h2>\n<p>Probetext eins.</p>\n${MARKE}\n<blockquote><h2 id="zitat">Im Zitat</h2></blockquote>\n`,
    );
    pruefeSeite(html);
    const b = bloecke(html);
    expect(folge(b)).toEqual(['foto', 'prose: Kurz gesagt Probetext eins.', 'rechner', 'prose: Im Zitat']);
    // the photo of the fallback (slot ohne-teilung): decoding sync, as in the header
    expect(b[0].html).toMatch(/decoding="sync"/);
  });

  it('the mark first or last in the text: no empty div.prose', async () => {
    for (const [html, soll] of [
      [`${MARKE}\n<p>Probetext danach.</p>\n`, ['rechner', 'prose: Probetext danach.']],
      [`<p>Probetext davor.</p>\n${MARKE}\n`, ['prose: Probetext davor.', 'rechner']],
    ] as const) {
      const body = html.replace(/<\/?p>/g, '');
      const seiteHtml = await seite(artikel('de', { body }), html);
      pruefeSeite(seiteHtml);
      expect(folge(bloecke(seiteHtml)), html).toEqual(soll);
      expect(seiteHtml, html).not.toMatch(/<div class="prose">\s*<\/div>/);
    }
  });

  it('heading levels without a gap: the calculator an H2 among the sections, its own headings H3', async () => {
    const k = kurzGesagt('zweiter');
    const html = await seite(artikel('de', { body: k.body, titelbild: FOTO }), k.html);
    const r = bloecke(html).find((b) => b.art === 'rechner')!;
    expect([...r.html.matchAll(/<h([1-6])\b[^>]*>/g)].map((m) => m[0])).toEqual([
      '<h2 id="rechner-schnur">',
      '<h3 class="sr-only">',
      '<h3 class="aufklapp-titel">',
    ]);
  });

  it('a mark only in code is text: nothing split, no calculator, no script; the code stays as written', async () => {
    const code = '<p>So geht die Marke: <code>&lt;!-- rechner-schnur --&gt;</code></p>\n';
    for (const titelbild of [undefined, FOTO]) {
      const html = await seite(
        artikel('de', { body: 'So geht die Marke: `<!-- rechner-schnur -->`\n', titelbild }),
        code,
      );
      expect(html, `photo: ${!!titelbild}`).not.toContain('data-rechner="schnur"');
      expect(html.match(SKRIPT), `photo: ${!!titelbild}`).toBeNull();
      const b = bloecke(html);
      expect(folge(b), `photo: ${!!titelbild}`).toEqual(['prose: So geht die Marke: <!-- rechner-schnur -->']);
    }
  });

  it('without the mark: one div.prose with the whole text, no calculator, no script of it', async () => {
    const k = kurzGesagt('keine');
    for (const titelbild of [undefined, FOTO]) {
      const html = await seite(artikel('de', { body: k.body, titelbild }), k.html);
      expect(html).not.toContain('data-rechner="schnur"');
      expect(html).not.toContain('rechner-schnur');
      expect(html.match(SKRIPT)).toBeNull();
      expect(folge(bloecke(html)), `photo: ${!!titelbild}`).toEqual(
        titelbild
          ? [
              'prose: Kurz gesagt Probetext eins.',
              'foto',
              'prose: Zweiter Abschnitt Probetext drei. Dritter Abschnitt Probetext fünf.',
            ]
          : ['prose: Kurz gesagt Probetext eins. Zweiter Abschnitt Probetext drei. Dritter Abschnitt Probetext fünf.'],
      );
    }
  });

  it('a mark inside a list, a quote or a paragraph, or two marks, stop the build', async () => {
    for (const [fall, html] of [
      ['list', `<ul>\n<li>Probetext.\n${MARKE}</li>\n</ul>\n`],
      ['quote', `<blockquote>\n${MARKE}\n<p>Probetext.</p>\n</blockquote>\n`],
      ['paragraph', `<p>Probetext ${MARKE} Probetext.</p>\n`],
      ['twice', `${MARKE}\n<p>Probetext.</p>\n${MARKE}\n`],
    ] as const) {
      for (const titelbild of [undefined, FOTO]) {
        const k = kurzGesagt('keine');
        const body = `${k.body}\n${MARKE}\n`;
        await expect(
          seite(artikel('de', { body, titelbild }), k.html.replace('<p>Probetext drei.</p>\n', html)),
          `${fall}, photo: ${!!titelbild}`,
        ).rejects.toThrow(/rechner-schnur/);
      }
    }
  });
});

// --- in English -------------------------------------------------------------------------------------------------------

describe('the calculator in English (28 December 2026)', () => {
  it('the same calculator with data-sprache="en": texts, ranges and results with a decimal point, English names, nothing German', async () => {
    const html = await rechner(produkteAusDateien, 'en');
    const alle = elemente(html);
    expect([alle[0].name, attr(alle[0], 'data-sprache')]).toEqual(['section', 'en']);
    // control: the German one carries none
    expect(hatAttr(elemente(await rechner())[0], 'data-sprache')).toBe(false);
    const von = (wo: (e: Element) => boolean) => text(innen(html, alle.find(wo)!));
    expect(von((e) => e.name === 'h2')).toBe('How long does the cord need to be?');
    const label = (id: string) => von((e) => e.name === 'label' && attr(e, 'for') === id);
    expect(['sr-stab', 'sr-striker'].map(label)).toEqual(['Which rod?', 'Which striker?']);
    for (const [name, beschriftung, bereich, wert] of [
      ['gesamtlaenge_cm', 'Overall length of the rod', `5 to 30${NB}cm, default 15`, '15'],
      ['stab_cm', 'Handle extension at the rod', `0 to 20${NB}cm, default 5`, '5'],
      ['striker_cm', 'Handle extension at the striker', `0 to 20${NB}cm, default 7`, '7'],
      ['loch_mm', 'Smallest hole in the rod and striker', `1 to 15${NB}mm`, ''],
    ] as const) {
      expect(label(`sr-${name}`), name).toBe(beschriftung);
      expect(
        von((e) => attr(e, 'id') === `sr-${name}-bereich`),
        name,
      ).toBe(bereich);
      expect(
        attr(
          alle.find((e) => e.name === 'input' && attr(e, 'data-zahl') === name)!,
          'value',
        ) ?? '',
        name,
      ).toBe(wert);
    }
    expect(von((e) => attr(e, 'data-feld') === 'satz')).toBe(`Cut 105${NB}cm of shock cord.`);
    expect(von((e) => attr(e, 'data-feld') === 'schlaufe')).toBe(`Finished loop from hole to hole: 47.4${NB}cm`);
    expect(von((e) => hatAttr(e, 'data-ungemessen'))).toBe(
      `I have not measured overall lengths outside 9.5 to 23.3${NB}cm.`,
    );
    expect(
      alle.filter((e) => e.name === 'input' && attr(e, 'type') === 'radio').map((r) => text(innen(html, r.eltern!))),
    ).toEqual(['Shock cord', 'Paracord']);
    // the parts by their English names: the same parts and values as in German
    const optionen = (id: string) => {
      const wahl = alle.find((e) => e.name === 'select' && attr(e, 'id') === id)!;
      return alle.filter((e) => e.name === 'option' && e.eltern === wahl).map((o) => text(innen(html, o)));
    };
    const teile = schnurTeile(produkteAusDateien(), 'en');
    expect(optionen('sr-stab')).toEqual(['Your own rod', ...teile.staebe.map((x) => x.name)]);
    expect(optionen('sr-striker')).toEqual(['Your own striker', ...teile.striker.map((x) => x.name)]);
    expect(optionen('sr-stab'), 'control: the English name of the Beast 8').toContain(
      'Forest Fundamentals Beast 8 (8 inch)',
    );
    expect(teile.staebe.map((x) => x.id)).toEqual(schnurTeile(produkteAusDateien(), 'de').staebe.map((x) => x.id));
    expect(von((e) => attr(e, 'role') === 'note')).toBe(
      'Rough guide from my own measurements. First thread the cord through both holes, then tie it with an overhand knot and try a strike.',
    );
    expect(von((e) => e.name === 'details')).toBe(
      [
        'How the calculator works',
        'Pull length in cm = 23.62 + 0.786 × overall length of the rod in cm.',
        'Loop = pull length + handle extension at the rod + handle extension at the striker + reserve.',
        `Cut length = 2 × (loop + 5${NB}cm for the knot), rounded up to whole cm.`,
        'The formula for the pull length is calculated from twelve rods. It gives an average pull length; individual strikes were longer. With shock cord, the stretch makes up for this.',
        `Reserve: 5${NB}cm with paracord, none with shock cord. The reserve and the knot allowance are my rule.`,
        'For the Ours Furtif XL, the Wildo striker is preset. I have not measured the handle extension on the original striker.',
        'Not offered as a choice: Silent Bushcraft XXXL (no cord hole).',
        'I measured the hole diameters of my sets myself.',
      ].join(' '),
    );
    expect(html).toMatch(
      /<noscript>\s*<p class="klein">Without JavaScript the calculator shows the result for the default values\.<\/p>\s*<\/noscript>/,
    );
    const ganz = text(html);
    expect(deutscheStellen(ganz)).toEqual([]);
    expect(ganz).not.toMatch(/NaN|undefined|Infinity|[–—"]/);
    expect(html).not.toMatch(/\d,\d/);
  });

  it('a default with decimals stands in its field with a decimal point in English, with a comma in German', async () => {
    const container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
    const { default: Feld } = await import('../../src/components/RechnerSchnurFeld.astro');
    const regler = { label: 'Probe', einheit: 'cm', min: 0, max: 20, step: 0.1, default: 12.5 };
    for (const [sprache, wert] of [
      ['en', '12.5'],
      ['de', '12,5'],
    ] as const) {
      const html = await container.renderToString(Feld, { props: { name: 'probe', regler, bereich: 'x', sprache } });
      expect(
        attr(
          elemente(html).find((e) => e.name === 'input')!,
          'value',
        ),
        sprache,
      ).toBe(wert);
    }
  });

  it('the English article page: the calculator at the mark, the photo after „In short“, the script once', async () => {
    const body = `## In short\n\nSample one.\n\n## Second section\n\nSample two.\n\n${MARKE}\n\nSample three.\n\n## Third section\n\nSample four.\n`;
    const gerendert = `<h2 id="in-short">In short</h2>\n<p>Sample one.</p>\n<h2 id="second-section">Second section</h2>\n<p>Sample two.</p>\n${MARKE}\n<p>Sample three.</p>\n<h2 id="third-section">Third section</h2>\n<p>Sample four.</p>\n`;
    const html = await seite(artikel('en', { body, titelbild: FOTO }), gerendert);
    pruefeSeite(html);
    const b = bloecke(html);
    expect(folge(b)).toEqual([
      'prose: In short Sample one.',
      'foto',
      'prose: Second section Sample two.',
      'rechner',
      'prose: Sample three. Third section Sample four.',
    ]);
    expect(attr(elemente(html).find(istRechner)!, 'data-sprache')).toBe('en');
    const r = b.find((x) => x.art === 'rechner')!;
    expect(r.text).toMatch(/^How long does the cord need to be\? /);
    expect(deutscheStellen(r.text)).toEqual([]);
    expect(html.match(SKRIPT), 'script file').toHaveLength(1);
  });

  it('the English article page without a title photo: text, calculator, text; a mark only in code changes nothing', async () => {
    const html = await seite(
      artikel('en', { body: `Sample one.\n\n${MARKE}\n\nSample two.\n` }),
      `<p>Sample one.</p>\n${MARKE}\n<p>Sample two.</p>\n`,
    );
    pruefeSeite(html);
    expect(folge(bloecke(html))).toEqual(['prose: Sample one.', 'rechner', 'prose: Sample two.']);
    expect(attr(elemente(html).find(istRechner)!, 'data-sprache')).toBe('en');
    const code = await seite(
      artikel('en', { body: 'The mark: `<!-- rechner-schnur -->`\n' }),
      '<p>The mark: <code>&lt;!-- rechner-schnur --&gt;</code></p>\n',
    );
    expect(code).not.toContain('data-rechner="schnur"');
    expect(code.match(SKRIPT)).toBeNull();
    expect(folge(bloecke(code))).toEqual(['prose: The mark: <!-- rechner-schnur -->']);
  });
});
