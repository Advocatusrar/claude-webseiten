// The product page as rendered (src/layouts/Produktseite.astro, commit a0328d3 and the redesign after it), with the
// real product files and texts and with changed fixtures (astro:content mocked with the source files; the Markdown
// body of the text as a stub paragraph):
// - the manufacturer's claims of the product text (`hersteller.angaben`) as a list like my own measurements above them
//   (M24 of package 2, 31 December 2026, in place of the cards that scrolled sideways): one definition list
//   (dl.hersteller-angaben) and in it nothing but one row per claim, in order (div.mess-reihe.mess-text), with the
//   label as term (dt) and the value as its definition (dd), white space between the parts, so that they stay apart
//   without styles too; the real texts classify no claim any more (the classification of "Anschläge 20.000" /
//   "Strikes 20,000" and its link are gone, operator's release of 18 December 2026), so a classification, which the
//   list still supports, is checked with a changed text: in the dd after the value, as span.klein.mess-einordnung
//   ("<text> Mehr dazu: <article>.") with the only link of the row, to the section of the article in the language of
//   the page; the source line stays below the list; none of the classes of the former cards (karten-scroll, karten,
//   karte, karte-label, karte-wert, karte-notiz, karten-quelle) on the page, in the layout or in global.css, whose
//   rules for them are gone; no row for the manufacturer's length or diameter of the rod,
//   although the rod file has them (my own measurements give them), none of their values in the manufacturer block, no
//   note on the width "(W)" anywhere; my own measurement of the diameter stays, without a note; the product texts no
//   longer carry the field `durchmesser_hinweis` (operator decision of 13 December 2026), and the schema drops it;
// - the assessment box: the operator's own judgement as its title („Mein persönliches Urteil: Platz 2 von 13 gemessenen
//   Sets“ / "My personal verdict: 2nd place out of 13 measured sets", operator, 30 December 2026; the rank from the text,
//   also when it changes), under it only the sentence on the ranks ("Die berechneten Plätze je Messwert stehen weiter
//   unten." / "The calculated ranks by measurement are further down."), a link to #plaetze, the id of the heading of the
//   ranks, once on the page (operator's release of 18 December 2026); the former „Das ist mein eigenes Urteil.“ and
//   „Meine Gesamteinschätzung“ nowhere, nor a set ahead of it or a word on an ideal set;
// - the ranks table: a row per measurement, then as the last row (a row header) "Gesamtplatzierung (berechnet)" /
//   "Overall rank (calculated)" (names of the release of 18 December 2026) with the mean of the places ("Ø 3,8" / "avg. 3.8", one decimal) and its rank as
//   mittlerePlatz() computes them from the product files, also when the measurements change; no asterisk and no line on
//   shared places, although the set shares places; the note on the method the only paragraph of the section, word for
//   word the sentence of the comparison pages, its first sentence naming the five values of the rows in their order;
//   the sentences the comparison pages add after it since 24 December 2026 (no rating of quality, origin, set finder)
//   nowhere on the page; a rod diameter from a photo (`durchmesser_herkunft: 'foto'`, none in the real data since the
//   operator's confirmation of 2 January 2027, so with changed data): „aus Foto“ / "from photo" in brackets after my
//   diameter and as the mark after its value in the ranks, nowhere with the real data;
// - release for search engines (`noindex`, the operator released both texts on 13 December 2026): a text with
//   `noindex: true`, and one without the line (the schema's default is true), gives a page with
//   <meta name="robots" content="noindex"> (what keeps it out of the sitemap: the filter in astro.config.mjs and
//   scripts/check-site.mjs (e) go by it), without canonical, og:url, hreflang or language switcher, and its counterpart
//   has neither hreflang nor switcher; llms.txt lists under "## Produktseiten" only released German texts, each with
//   the link to its English version only when that one is released too, and has no such section without one;
// - strengths and weaknesses (fields `vorteile`, `nachteile`, each optional, empty by default): a card per list that
//   has points, headed "Stärken" / "Schwächen", a point per item with an icon hidden from assistive technology; no
//   block at all without points; a link written as [text](address) becomes a link with that text and address, and
//   nothing else does (brackets without an address, round brackets, characters of HTML stay text); the operator's text
//   (the body) stands under "Ausführlich" in a details element that is closed, with or without points; the schema
//   refuses an empty point;
// - further reading: the articles the text names (`weiterfuehrend`), in order, then the comparison; the article on
//   children is linked once on the page, under the strengths (the set is rated for children), and no longer under
//   further reading (operator's release of 18 December 2026).
// - the page title (operator's approval of 1 January 2027, M28b), written out: „Beast 8: Feuerstahl-Set mit Messwerten“ /
//   "Beast 8: ferro rod set with measurements" in both product texts (`title`), so in <title> with the site name after
//   " | " (at most 60 characters) and in og:title without it; the H1 (`h1`, „… das Beast unter den Feuerstartern“ /
//   "… the beast among fire starters") and the name of the WebPage stay as they were; the description approved with it
//   („Forest Fundamentals Beast 8: das Beast unter den Feuerstartern. Ein Alleskönner, für Anfänger wie für Kinder sehr
//   gut geeignet.“ / "Forest Fundamentals Beast 8: the beast among fire starters. An all-rounder, very well suited to
//   beginners as well as to children."), written out, in both product texts (`description`) and word for word, once
//   each, in the meta description, og:description and the description of the WebPage, for search results and sharing
//   only (decision of 1 January 2027): it repeats the H1, so it is nowhere in the main content; the lead under the H1
//   stays word for word the sentence it was before („Forest Fundamentals Beast 8: der Alleskönner unter den
//   Feuerstarter-Sets. Für Anfänger wie für Kinder sehr gut geeignet.“ / "Forest Fundamentals Beast 8: the all-rounder
//   among fire-starter sets. Very well suited to beginners as well as to children."), written out, the optional field
//   `einleitung` of both product texts; a text without that field shows its `description` as the lead, the head
//   unchanged; the schema of both collections takes a text without it and refuses an empty one.
// The delivered page (real texts, layout, keyboard, axe): tests/e2e/produktseite.spec.ts.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import ProduktseiteEn from '../../src/pages/en/comparison/forest-fundamentals-beast-8.astro';
import ProduktseiteDe from '../../src/pages/vergleichstest/forest-fundamentals-beast-8-zoll.astro';
import { collections } from '../../src/content.config';
import { messdaten, mittlerePlatz, plaetzeJeMesswert } from '../../src/lib/messdaten';
import { absoluteUrl, url } from '../../src/lib/url';
import { GET as llmsTxt } from '../../src/pages/llms.txt';
import { artikelPfad, veroeffentlichte } from '../e2e/artikelquellen';
import { produkttexteAusQuellen } from '../e2e/produktquellen';
import { entitaeten } from '../e2e/ich-form';
import { PLATZ_EINLEITUNG, PLATZ_SATZ, PLATZ_WERTE, SETS_SAETZE } from './platz-hinweis';
import { produkteAusDateien, produkttexteAusDateien, type Produkttextsammlung } from './produktquellen';

type Sprache = 'de' | 'en';

/** What the mocked collections give: the source files, or what a test sets (reset after each test). */
const stand = vi.hoisted(() => ({
  produkte: undefined as readonly unknown[] | undefined,
  texte: {} as Partial<Record<'produkttexte' | 'produkttexte-en', readonly unknown[]>>,
}));

vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  const { sammlungAusDateien: ausDateien } = await import('./sammlungen');
  const { createComponent: komponente, render: html } = await import('astro/runtime/server/index.js');
  const Inhalt = komponente(() => html`<p>Text des Betreibers.</p>`);
  const sammlung = (name: string): readonly unknown[] =>
    name === 'blog' || name === 'blog-en'
      ? ausDateien(name)
      : name === 'produkte'
        ? (stand.produkte ?? produkteAusDateien())
        : name === 'produkttexte' || name === 'produkttexte-en'
          ? (stand.texte[name] ?? produkttexteAusDateien(name))
          : [];
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) =>
      sammlung(name).filter((e) => !filter || filter(e)),
    getEntry: async (name: string, id: string) => sammlung(name).find((e) => (e as { id: string }).id === id),
    render: async () => ({ Content: Inhalt, headings: [], remarkPluginFrontmatter: {} }),
  };
});

afterEach(() => {
  stand.produkte = undefined;
  stand.texte = {};
});

const SITE_URL = 'https://www.example.org';
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
});

/** The pages, their product text (collection, id) and the words of the page, written out. */
const SEITE = {
  de: {
    komponente: ProduktseiteDe,
    pfad: 'vergleichstest/forest-fundamentals-beast-8-zoll/',
    sammlung: 'produkttexte',
    text: 'forest-fundamentals-beast-8-zoll',
    hersteller: 'Herstellerangaben',
    mehr: 'Mehr dazu:',
    // the last row of the ranks table: its label, and what stands before the mean in its value cell
    mittelZeile: 'Gesamtplatzierung (berechnet)',
    mittelVor: 'Ø ',
    von: 'von',
    methode: 'Bei jedem Wert bekommt der größte Wert Platz 1',
    // the row of my own measurement of the diameter; the manufacturer's length and diameter have no row in his list
    durchmesser: 'Durchmesser',
    wert: '12,7 mm',
    ohneKarte: ['Länge', 'Durchmesser'],
    herstellerMasse: ['203,2', '12,7'],
    staerken: 'Stärken',
    schwaechen: 'Schwächen',
    ausfuehrlich: 'Ausführlich',
    // the assessment box: its title (the rank of the text), the sentence under it the link to the ranks, the old words
    titel: (platz: number) => `Mein persönliches Urteil: Platz ${platz} von 13 gemessenen Sets`,
    zuDenPlaetzen: 'Die berechneten Plätze je Messwert stehen weiter unten.',
    nichtMehr: ['Das ist mein eigenes Urteil', 'Gesamteinschätzung', 'Davor liegt', 'Ideal'],
    plaetze: 'Plätze je Messwert',
    // the claim whose classification the operator removed on 18 December 2026, and a classification for a changed text
    anschlaege: 'Anschläge',
    einordnung: { text: 'Eine Einordnung zum Test.', anker: 'wie-lange-hält-ein-feuerstahl' },
    weiterfuehrend: 'Weiterführende Artikel',
    zumVergleich: 'Zum Vergleichstest mit allen gemessenen Sets',
    vergleich: 'vergleichstest/',
  },
  en: {
    komponente: ProduktseiteEn,
    pfad: 'en/comparison/forest-fundamentals-beast-8/',
    sammlung: 'produkttexte-en',
    text: 'forest-fundamentals-beast-8',
    hersteller: 'Manufacturer specifications',
    mehr: 'More on this:',
    mittelZeile: 'Overall rank (calculated)',
    mittelVor: 'avg. ',
    von: 'of',
    methode: 'For each value the largest value gets rank 1',
    durchmesser: 'Diameter',
    wert: '12.7 mm',
    ohneKarte: ['Length', 'Diameter'],
    herstellerMasse: ['203.2', '12.7'],
    staerken: 'Strengths',
    schwaechen: 'Weaknesses',
    ausfuehrlich: 'In detail',
    titel: (platz: number) =>
      `My personal verdict: ${({ 1: '1st', 2: '2nd', 3: '3rd' } as Record<number, string>)[platz]} place out of 13 measured sets`,
    zuDenPlaetzen: 'The calculated ranks by measurement are further down.',
    nichtMehr: ['This is my own judgement', 'overall assessment', 'is ahead of it', 'ideal'],
    plaetze: 'Ranks by measurement',
    anschlaege: 'Strikes',
    einordnung: { text: 'A classification for the test.', anker: 'how-long-does-a-ferro-rod-last' },
    weiterfuehrend: 'Further reading',
    zumVergleich: 'To the comparison with all measured sets',
    vergleich: 'en/comparison/',
  },
} as const;
const ROD = 'stab-forest-fundamentals-beast-8-zoll';
const SET = 'set-forest-fundamentals-beast-8-zoll';
const STRIKER = 'striker-forest-fundamentals-beast-8-zoll';

/** The text of an HTML fragment: tags removed, character references decoded, white space collapsed. */
const text = (fragment: string) =>
  entitaeten(fragment.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
/** The same, but tags removed without a space, so that a missing space between text and link shows. */
const rein = (fragment: string) =>
  entitaeten(fragment.replace(/<[^>]+>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();

type Komponente = Parameters<AstroContainer['renderToString']>[0];

/** The classes of the former cards of the manufacturer claims (until M24 of package 2, 31 December 2026). */
const KARTEN_KLASSEN = [
  'karten-scroll',
  'karten',
  'karte',
  'karte-label',
  'karte-wert',
  'karte-notiz',
  'karten-quelle',
];
/** A class attribute that holds one of them (other classes such as karte-eig do not count). */
const KARTEN_KLASSE = new RegExp(`\\bclass="(?:[^"]*\\s)?(?:${KARTEN_KLASSEN.join('|')})(?:\\s[^"]*)?"`);

/** The page as rendered: the manufacturer block and the rows of its list, the rows of the definition lists, the source
 * line, the whole text, the section of strengths and weaknesses. */
async function seite(sprache: Sprache) {
  const s = SEITE[sprache];
  const html = await container.renderToString(s.komponente as Komponente, {
    request: new Request(new URL(url(s.pfad), SITE_URL)),
  });
  // the manufacturer block: from its heading to the end of its section
  const block = html.match(new RegExp(`<h3\\b[^>]*>${s.hersteller}</h3>([\\s\\S]*?)</section>`))?.[1] ?? '';
  // the definition lists of the block (their class attributes) and what the first one holds
  const listen = [...block.matchAll(/<dl\b([^>]*)>([\s\S]*?)<\/dl>/g)];
  const liste = listen[0]?.[2] ?? '';
  const zeilenMuster = /<div\b([^>]*)>([\s\S]*?)<\/div>/g;
  const zeilen = [...liste.matchAll(zeilenMuster)].map(([, attr, zeile]) => {
    // the classification, if any: a span in the dd after the value
    const span = zeile.match(/<span\b([^>]*)>([\s\S]*?)<\/span>\s*<\/dd>/);
    return {
      klasse: attr.match(/\bclass="([^"]*)"/)?.[1] ?? '',
      // the row holds a dt and a dd and nothing else; tag, class and text of each, the dd without its classification
      teile: [...zeile.matchAll(/<(dt|dd)\b([^>]*)>([\s\S]*?)<\/\1>/g)].map(([, tag, a, inhalt]) => [
        tag,
        a!.match(/\bclass="([^"]*)"/)?.[1] ?? '',
        rein(inhalt.replace(/<span\b[\s\S]*<\/span>/, '')),
      ]),
      sonst: rein(zeile.replace(/<(dt|dd)\b[^>]*>[\s\S]*?<\/\1>/g, '')),
      einordnung: span ? { klasse: span[1].match(/\bclass="([^"]*)"/)?.[1] ?? '', text: rein(span[2]) } : null,
      // its text with the tags removed without a space: the parts stay apart only by the white space of the page
      rein: rein(zeile),
      links: (zeile.match(/<a\b/g) ?? []).length,
      // the links of the row, and those inside its classification
      hrefs: [...zeile.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)].map(([, h]) => entitaeten(h)),
      hrefsEinordnung: [...(span?.[2] ?? '').matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)].map(([, h]) => entitaeten(h)),
    };
  });
  const angabenListe = {
    klassen: listen.map(([, attr]) => attr.match(/\bclass="([^"]*)"/)?.[1] ?? ''),
    zeilen,
    // what the list holds besides its rows (only white space)
    sonst: liste.replace(zeilenMuster, '').trim(),
    // the paragraphs after the list: the source line comes last
    danach: [...block.slice(block.indexOf('</dl>')).matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/g)].map(([, a, p]) => ({
      klasse: a.match(/\bclass="([^"]*)"/)?.[1] ?? '',
      text: text(p),
    })),
    // classes of the former cards anywhere on the page
    kartenKlassen: html.match(new RegExp(KARTEN_KLASSE.source, 'g')) ?? [],
  };
  // the box of the operator's assessment: its paragraphs (text, and without spaces from tags), its links
  const box = html.match(/<aside\b[^>]*\bclass="[^"]*\beinschaetzung\b[^"]*"[^>]*>([\s\S]*?)<\/aside>/)?.[1] ?? '';
  const einschaetzung = {
    absaetze: [...box.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/g)].map(([, a, p]) => ({
      klasse: a.match(/\bclass="([^"]*)"/)?.[1] ?? '',
      text: text(p),
      rein: rein(p),
    })),
    links: [...box.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, a, t]) => [
      entitaeten(a.match(/\bhref="([^"]*)"/)?.[1] ?? ''),
      text(t),
    ]),
  };
  // every element with the id "plaetze" (tag, text), and the links in the main content with their place
  const plaetzeIds = [...html.matchAll(/<([a-z0-9]+)\b[^>]*\bid="plaetze"[^>]*>([\s\S]*?)<\/\1>/g)].map(
    ([, tag, t]) => [tag, text(t)],
  );
  const mainHtml = html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? '';
  const abschnittVon = (id: string) =>
    mainHtml.match(new RegExp(`<section\\b[^>]*aria-labelledby="${id}"[^>]*>([\\s\\S]*?)</section>`))?.[1] ?? '';
  const linksIn = (fragment: string) =>
    [...fragment.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(([, h, t]) => [
      entitaeten(h),
      text(t),
    ]);
  const reihen = [...html.matchAll(/<dt\b[^>]*>([\s\S]*?)<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/g)].map(([, dt, dd]) => [
    text(dt),
    text(dd),
  ]);
  const absaetze = [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(([, p]) => text(p));
  const main = text(html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? '');
  // the section "Eigenschaften und Einschränkungen": its cards of points, its details elements
  const abschnitt = html.match(/<section\b[^>]*aria-labelledby="eigenschaften"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? '';
  const eigenschaften = {
    block: /\bclass="staerken-schwaechen"/.test(abschnitt),
    karten: [...abschnitt.matchAll(/<div\b[^>]*\bclass="karte-eig\b[^"]*"[^>]*>([\s\S]*?)<\/ul>/g)].map(([, k]) => ({
      titel: text(k.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/)?.[1] ?? ''),
      punkte: [...k.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(([, li]) => ({
        text: rein(li),
        links: [...li.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(([, href, t]) => [
          entitaeten(href),
          rein(t),
        ]),
        // every element of the point, by tag name, and the icons that assistive technology does not see
        tags: [...li.matchAll(/<([a-z][a-z0-9]*)\b/g)].map(([, t]) => t),
        icons: [...li.matchAll(/<svg\b[^>]*>/g)].map(([svg]) => /\baria-hidden="true"/.test(svg)),
      })),
    })),
    details: [...abschnitt.matchAll(/<details\b([^>]*)>([\s\S]*?)<\/details>/g)].map(([, attr, d]) => ({
      offen: /\bopen\b/.test(attr),
      titel: text(d.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/)?.[1] ?? ''),
      inhalt: text(d.replace(/<summary\b[\s\S]*?<\/summary>/, '')),
    })),
    text: text(abschnitt),
    html: abschnitt,
  };
  // the section of the ranks: the rows of its table (cells as text, the scope of the row header), its paragraphs
  const plaetze = html.match(/<section\b[^>]*aria-labelledby="plaetze"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? '';
  const rang = {
    zeilen: [
      ...(plaetze.match(/<tbody\b[^>]*>([\s\S]*?)<\/tbody>/)?.[1] ?? '').matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g),
    ].map(([, tr]) => [...tr.matchAll(/<(th|td)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(([, , c]) => rein(c))),
    kopf: [...plaetze.matchAll(/<th\b([^>]*)>/g)].map(([, attr]) => attr.match(/\bscope="([^"]*)"/)?.[1] ?? ''),
    absaetze: [...plaetze.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(([, p]) => text(p)),
    text: text(plaetze),
  };
  // what search engines go by: robots, canonical, og:url, hreflang alternates, the links of the language switcher
  const attr = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
  const links = [...html.matchAll(/<link\b[^>]*>/g)].map(([l]) => l);
  const index = {
    robots: [...html.matchAll(/<meta\b[^>]*\bname="robots"[^>]*>/g)].map(([m]) => attr(m, 'content')),
    canonical: links.filter((l) => attr(l, 'rel') === 'canonical').map((l) => attr(l, 'href')),
    ogUrl: [...html.matchAll(/<meta\b[^>]*\bproperty="og:url"[^>]*>/g)].map(([m]) => attr(m, 'content')),
    hreflang: links
      .filter((l) => attr(l, 'rel') === 'alternate' && attr(l, 'hreflang'))
      .map((l) => [attr(l, 'hreflang'), attr(l, 'href')]),
    umschalter: [...html.matchAll(/<a\b[^>]*\bhreflang="[^"]*"[^>]*>/g)].map(([a]) => attr(a, 'href')),
  };
  return {
    index,
    rang,
    block: text(block),
    angabenListe,
    reihen,
    quellzeile: absaetze.filter((p) => /^(?:Quelle|Source):/.test(p)),
    main,
    eigenschaften,
    einschaetzung,
    plaetzeIds,
    // the links of the main content, of the section of strengths and weaknesses (outside its details) and of further reading
    linksMain: linksIn(mainHtml),
    linksEigenschaften: linksIn(abschnittVon('eigenschaften').replace(/<details\b[\s\S]*?<\/details>/g, '')),
    weiterfuehrend: {
      titel: text(abschnittVon('weiterfuehrend').match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/)?.[1] ?? ''),
      links: linksIn(abschnittVon('weiterfuehrend')),
    },
  };
}

/** A published article by its German id, in the language of a page (from the source files): its path and title. */
function artikelIn(sprache: Sprache, deutscheId: string) {
  const a = veroeffentlichte(sprache).find((x) => (sprache === 'de' ? x.id : x.daten.original) === deutscheId);
  expect(a, `${deutscheId} published in ${sprache} (control)`).toBeDefined();
  return { pfad: artikelPfad(a!), titel: String(a!.daten.title) };
}

type Angabe = { merkmal: string; wert: string; einordnung?: { text: string; artikel: string; anker: string } };
/** The manufacturer's claims of the product text of a page (a test may change the entries it gets). */
function angabenVon(texte: ReturnType<typeof produkttexteAusDateien>, sprache: Sprache): Angabe[] {
  return (texte.find((x) => x.id === SEITE[sprache].text)!.data as unknown as { hersteller: { angaben: Angabe[] } })
    .hersteller.angaben;
}

/** A text as a literal part of a regular expression. */
const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Occurrences of a text in another. */
const anzahl = (inhalt: string, teil: string) => inhalt.split(teil).length - 1;

/** The product texts of a language, the strengths and weaknesses of the page's text set (undefined: an empty list). */
function mitPunkten(sprache: Sprache, vorteile: string[] | undefined, nachteile: string[] | undefined) {
  const s = SEITE[sprache];
  const texte = produkttexteAusDateien(s.sammlung as Produkttextsammlung);
  const t = texte.find((x) => x.id === s.text)! as unknown as { data: Record<string, unknown> };
  expect(t.data.vorteile, 'the real text has strengths (control)').not.toEqual([]);
  // a missing field is an empty list (the schema's default, tested below)
  t.data.vorteile = vorteile ?? [];
  t.data.nachteile = nachteile ?? [];
  stand.texte = { [s.sammlung]: texte };
}

describe.each(['de', 'en'] as const)('manufacturer claims as a list (%s)', (sprache) => {
  const s = SEITE[sprache];

  it('the real text: one list, a row per claim in order, a dt with its dd and nothing else, spaces between; no classification, no link; the source line below; no class of the former cards', async () => {
    const angaben = angabenVon(produkttexteAusDateien(s.sammlung as Produkttextsammlung), sprache);
    expect(angaben.length, 'claims (control)').toBeGreaterThan(1);
    // The claim of the strikes stays, without the classification it had until 18 December 2026 (operator's release).
    expect(
      angaben.filter((a) => a.merkmal === s.anschlaege).map((a) => a.einordnung ?? null),
      `"${s.anschlaege}": once, without a classification`,
    ).toEqual([null]);
    const { angabenListe: l, quellzeile } = await seite(sprache);
    expect(l.klassen, 'the definition lists of the manufacturer block').toEqual(['hersteller-angaben']);
    expect(l.sonst, 'what the list holds besides its rows').toBe('');
    expect(
      l.zeilen.map((z) => ({ klasse: z.klasse, teile: z.teile, sonst: z.sonst, einordnung: z.einordnung })),
    ).toEqual(
      angaben.map((a) => ({
        klasse: 'mess-reihe mess-text',
        teile: [
          ['dt', '', a.merkmal],
          ['dd', '', a.wert],
        ],
        sonst: '',
        einordnung: null,
      })),
    );
    expect(
      l.zeilen.map((z) => z.rein),
      'the parts apart by white space',
    ).toEqual(angaben.map((a) => `${a.merkmal} ${a.wert}`));
    expect(
      l.zeilen.map((z) => z.links),
      'links in the rows',
    ).toEqual(angaben.map(() => 0));
    // the source line, with its date, is the last paragraph of the block, after the list
    expect(quellzeile, 'the source line (control)').toHaveLength(1);
    expect(l.danach.at(-1), 'the source line after the list').toEqual({
      klasse: 'klein hersteller-quelle',
      text: quellzeile[0],
    });
    expect(l.kartenKlassen, 'classes of the former cards on the page').toEqual([]);
  });

  it('a claim with a classification (changed text): in the dd after the value a span "<text> Mehr dazu: <article>.", the only link of the row, to the section of the article', async () => {
    const texte = produkttexteAusDateien(s.sammlung as Produkttextsammlung);
    const angaben = angabenVon(texte, sprache);
    expect(angaben.length, 'claims (control)').toBeGreaterThan(2);
    // The second claim, so that the order of the rows shows; the German id of the article, as the text names it.
    const einordnung = { text: s.einordnung.text, artikel: 'feuerstahl-worauf-achten', anker: s.einordnung.anker };
    angaben[1] = { ...angaben[1]!, einordnung };
    stand.texte = { [s.sammlung]: texte };
    const ziel = artikelIn(sprache, einordnung.artikel);
    const notiz = `${einordnung.text} ${s.mehr} ${ziel.titel}.`;
    const { angabenListe: l } = await seite(sprache);
    expect(l.sonst, 'what the list holds besides its rows').toBe('');
    expect(
      l.zeilen.map((z) => ({ klasse: z.klasse, teile: z.teile, sonst: z.sonst, einordnung: z.einordnung })),
    ).toEqual(
      angaben.map((a, i) => ({
        klasse: 'mess-reihe mess-text',
        teile: [
          ['dt', '', a.merkmal],
          ['dd', '', a.wert],
        ],
        sonst: '',
        einordnung: i === 1 ? { klasse: 'klein mess-einordnung', text: notiz } : null,
      })),
    );
    expect(
      l.zeilen.map((z) => z.rein),
      'the parts apart by white space',
    ).toEqual(angaben.map((a, i) => `${a.merkmal} ${a.wert}${i === 1 ? ` ${notiz}` : ''}`));
    const link = [`${url(ziel.pfad)}#${einordnung.anker}`];
    expect(
      l.zeilen.map((z) => [z.hrefs, z.hrefsEinordnung]),
      'the link of the classification, to the section of the article in the language of the page, inside it',
    ).toEqual(angaben.map((_, i) => (i === 1 ? [link, link] : [[], []])));
  });

  it("no row for the manufacturer's length or diameter of the rod, none of their values, the width note nowhere", async () => {
    const stab = produkteAusDateien().find((p) => p.id === ROD)!;
    expect(
      [stab.data.herstellerangaben.laenge_mm, stab.data.herstellerangaben.durchmesser_mm],
      'the rod has them (control)',
    ).toEqual([203.2, 12.7]);
    const { block, angabenListe, reihen, quellzeile, main } = await seite(sprache);
    expect(block, 'the manufacturer block (control)').toContain(quellzeile[0]);
    expect(angabenListe.zeilen.length, 'rows of the manufacturer claims (control)').toBeGreaterThan(0);
    expect(angabenListe.zeilen.map((z) => z.teile[0]?.[2]).filter((l) => s.ohneKarte.includes(l as never))).toEqual([]);
    expect(s.herstellerMasse.filter((m) => block.includes(m))).toEqual([]);
    expect(main.match(/\(W\)/g), 'the note on the width').toBeNull();
    expect(
      reihen.filter(([dt]) => dt === s.durchmesser),
      'my measurement of the diameter, without a note',
    ).toEqual([[s.durchmesser, s.wert]]);
  });
});

it('the rules of the former cards are gone from global.css, and the layout no longer uses their classes', () => {
  const css = readFileSync(new URL('../../src/styles/global.css', import.meta.url), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );
  // a selector with one of the classes (other classes that start alike, such as .karte-eig, do not count)
  const selektor = new RegExp(`\\.(?:${KARTEN_KLASSEN.join('|')})(?![\\w-])`, 'g');
  expect(css.match(selektor), 'selectors of the former cards in global.css').toBeNull();
  expect(css, 'the list of the manufacturer claims has its rules (control)').toMatch(/\.hersteller-angaben\b/);
  const layout = readFileSync(new URL('../../src/layouts/Produktseite.astro', import.meta.url), 'utf8');
  expect(layout.match(new RegExp(KARTEN_KLASSE.source, 'g')), 'classes of the former cards in the layout').toBeNull();
  expect(layout, 'the layout renders the list (control)').toMatch(/class="hersteller-angaben"/);
});

it('the product texts carry no durchmesser_hinweis any more, and the schema drops it', () => {
  for (const sprache of ['de', 'en'] as const) {
    const texte = produkttexteAusQuellen(sprache);
    expect(texte.length, `${sprache}: texts (control)`).toBeGreaterThan(0);
    for (const t of texte)
      expect(Object.keys(t.daten.hersteller as object), t.datei).not.toContain('durchmesser_hinweis');
  }
  const quelle = produkttexteAusQuellen('de').find((t) => t.id === SEITE.de.text)!;
  const geprueft = (
    collections.produkttexte.schema as unknown as {
      safeParse: (w: unknown) => { success: boolean; data?: { hersteller: object } };
    }
  ).safeParse({
    ...quelle.daten,
    hersteller: { ...(quelle.daten.hersteller as object), durchmesser_hinweis: 'Breite (W)' },
  });
  expect(geprueft.success).toBe(true);
  expect(Object.keys(geprueft.data!.hersteller)).not.toContain('durchmesser_hinweis');
});

describe.each(['de', 'en'] as const)('ranks table (%s)', (sprache) => {
  const s = SEITE[sprache];
  /** The mean as the page has to show it: one decimal, with a decimal comma in German. */
  const zahl = (x: number) => (sprache === 'de' ? x.toFixed(1).replace('.', ',') : x.toFixed(1));
  /** The last row the page has to show for these products, by mittlerePlatz(). */
  const mittelZeile = (produkte: ReturnType<typeof produkteAusDateien>) => {
    const m = mittlerePlatz(messdaten(produkte, sprache).sets, SET);
    return [s.mittelZeile, `${s.mittelVor}${zahl(m.mittel)}`, `${m.platz} ${s.von} ${m.von}`];
  };

  it('the mean as the last row, from mittlerePlatz(); no asterisk, no line on shared places, the method below', async () => {
    const { sets } = messdaten(produkteAusDateien(), sprache);
    const plaetze = plaetzeJeMesswert(sets, SET);
    expect(
      plaetze.filter((z) => z.gleichauf.length > 0).length,
      'places shared with other sets (control)',
    ).toBeGreaterThan(0);
    const { rang, main } = await seite(sprache);
    expect(rang.zeilen.length, 'a row per measurement and the mean').toBe(plaetze.length + 1);
    expect(
      rang.zeilen.slice(0, -1).map((z) => z[2]),
      'the places',
    ).toEqual(plaetze.map((z) => `${z.platz} ${s.von} ${z.von}`));
    expect(rang.zeilen.at(-1), 'the mean row').toEqual(mittelZeile(produkteAusDateien()));
    expect(rang.kopf.slice(-1), 'its header a row header').toEqual(['row']);
    expect(rang.text.includes('*'), 'an asterisk').toBe(false);
    expect(rang.absaetze.length, 'paragraphs').toBe(1);
    expect(rang.absaetze[0]).toContain(s.methode);
    // Word for word the sentence the comparison pages say after the order of the cards (one source, PLATZ_HINWEIS).
    expect(rang.absaetze[0], 'the method, as on the comparison page').toBe(PLATZ_SATZ[sprache]);
    // The sentences the comparison pages add under "Sets (13)" (24 December 2026) stand there only, not on this page.
    const { keineBewertung, herkunft, setFinder } = SETS_SAETZE[sprache];
    // the sentence with the link by its longest part outside the link (the text of the page has spaces for tags)
    const ohneLink = setFinder.satz
      .split(setFinder.link)
      .map((t) => t.trim())
      .sort((a, b) => b.length - a.length)[0];
    expect(
      [keineBewertung, herkunft, ohneLink].filter((satz) => main.includes(satz)),
      'sentences of the comparison page',
    ).toEqual([]);
    // Its first sentence says that the overall rank comes from the average of the ranks for five values and names them, in the
    // order of the rows above (operator's decision 5 of 18 December 2026, wording of change 1.4 of docs/spec-daten.md):
    // a row renamed or added has to change the sentence too (PLATZ_WERTE pairs each row with its words).
    const werte = PLATZ_WERTE[sprache];
    expect(
      rang.zeilen.slice(0, -1).map((z) => z[0]),
      'the rows of the values',
    ).toEqual(werte.map(([zeile]) => zeile));
    const genannt = werte.map(([, wort]) => wort);
    expect(rang.absaetze[0].split(/(?<=\.) /)[0], 'the values named by the method').toBe(
      `${PLATZ_EINLEITUNG[sprache]} ${genannt.slice(0, -1).join(', ')} ${sprache === 'de' ? 'und' : 'and'} ${genannt.at(-1)}.`,
    );
  });

  it('with other measurements the mean row follows mittlerePlatz()', async () => {
    const produkte = produkteAusDateien();
    const vorher = mittelZeile(produkte);
    const striker = produkte.find((p) => p.id === STRIKER)! as unknown as {
      data: { messungen: Record<string, unknown> };
    };
    expect(striker.data.messungen.nutzbarer_griff_cm, 'the striker handle (control)').toBe(3.5);
    // the longest handle of all: place 1 instead of 8
    striker.data.messungen.nutzbarer_griff_cm = 100;
    stand.produkte = produkte;
    const nachher = mittelZeile(produkte);
    expect(nachher, 'another mean (control)').not.toEqual(vorher);
    const { rang } = await seite(sprache);
    expect(rang.zeilen.at(-1)).toEqual(nachher);
  });

  it('a rod diameter from a photo (changed data, none in the real data since 2 January 2027): "aus Foto" after my diameter and after its value in the ranks, nowhere else', async () => {
    const foto = { de: 'aus Foto', en: 'from photo' }[sprache];
    const zeile = PLATZ_WERTE[sprache][3][0];
    const echt = await seite(sprache);
    expect(echt.main, 'the real data').not.toContain(foto);
    const produkte = produkteAusDateien();
    const stab = produkte.find((p) => p.id === ROD)! as unknown as { data: { messungen: Record<string, unknown> } };
    expect(stab.data.messungen.durchmesser_herkunft, 'the real rod (control)').toBe('eigene-messung');
    stab.data.messungen.durchmesser_herkunft = 'foto';
    stand.produkte = produkte;
    const { reihen, rang, main } = await seite(sprache);
    expect(
      reihen.filter(([dt]) => dt === s.durchmesser),
      'my measurement of the diameter',
    ).toEqual([[s.durchmesser, `${s.wert} (${foto})`]]);
    // In the ranks the mark is a span right after the value, a line of its own (.tabelle-plaetze .mess-marke).
    expect(
      rang.zeilen.filter((z) => z[0] === zeile).map((z) => z[1]),
      'its row in the ranks',
    ).toEqual([`${s.wert}${foto}`]);
    expect(main.split(foto).length - 1, 'the mark on the page').toBe(2);
  });
});

describe.each(['de', 'en'] as const)('assessment box and further reading (%s)', (sprache) => {
  const s = SEITE[sprache];

  it('the box: "my personal verdict" with the rank as its title, under it only the sentence on the ranks as a link to #plaetze, the heading of the ranks, once', async () => {
    const daten = produkttexteAusDateien(s.sammlung as Produkttextsammlung).find((x) => x.id === s.text)!
      .data as unknown as { einschaetzung: Record<string, number> };
    // the operator's verdict of 30 December 2026, in both files
    expect(daten.einschaetzung, 'the verdict of the text').toEqual({ platz: 2, von: 13 });
    const { einschaetzung: e, plaetzeIds, main } = await seite(sprache);
    expect(
      e.absaetze.map((p) => [p.klasse, p.text]),
      'the title of the box and the paragraph under it',
    ).toEqual([
      ['box-titel', s.titel(2)],
      ['klein', s.zuDenPlaetzen],
    ]);
    expect(e.absaetze[1]?.rein, 'nothing but the link under the title').toBe(s.zuDenPlaetzen);
    expect(e.links, 'the link in the box').toEqual([['#plaetze', s.zuDenPlaetzen]]);
    // The target: the heading of the section of the ranks, the only element with that id.
    expect(plaetzeIds, 'the elements with the id "plaetze"').toEqual([['h2', s.plaetze]]);
    // The former words, a set ahead of it, an ideal set: nowhere on the page.
    expect(s.nichtMehr.filter((w) => main.includes(w))).toEqual([]);
  });

  it('the box: the rank in its title is the one of the text, also when it changes', async () => {
    const texte = produkttexteAusDateien(s.sammlung as Produkttextsammlung);
    const t = texte.find((x) => x.id === s.text)! as unknown as { data: { einschaetzung: { platz: number } } };
    for (const platz of [1, 3]) {
      t.data.einschaetzung.platz = platz;
      stand.texte[s.sammlung] = texte;
      const { einschaetzung: e } = await seite(sprache);
      expect(e.absaetze[0], `rank ${platz}`).toMatchObject({ klasse: 'box-titel', text: s.titel(platz) });
    }
  });

  it('further reading: the articles of the text in order, then the comparison; the article on children once on the page, under the strengths', async () => {
    const daten = produkttexteAusDateien(s.sammlung as Produkttextsammlung).find((x) => x.id === s.text)!
      .data as unknown as { weiterfuehrend: string[] };
    // Operator's release of 18 December 2026: the article on children is no longer named under further reading.
    expect(daten.weiterfuehrend, 'further reading of the text').not.toContain('feuerstahl-mit-kindern');
    expect(daten.weiterfuehrend.length, 'further reading of the text (control)').toBeGreaterThan(0);
    const { weiterfuehrend: w, linksMain, linksEigenschaften } = await seite(sprache);
    expect(w.titel).toBe(s.weiterfuehrend);
    expect(w.links, 'the links of further reading').toEqual([
      ...daten.weiterfuehrend.map((id) => {
        const a = artikelIn(sprache, id);
        return [url(a.pfad), a.titel];
      }),
      [url(s.vergleich), s.zumVergleich],
    ]);
    // The set is rated for children, so the page links the article on children: once, beside the strengths.
    const kinder = artikelIn(sprache, 'feuerstahl-mit-kindern');
    const zumArtikel = ([href]: string[]) => href === url(kinder.pfad);
    expect(linksMain.filter(zumArtikel), 'links to the article on children on the page').toEqual([
      [url(kinder.pfad), kinder.titel],
    ]);
    expect(linksEigenschaften.filter(zumArtikel), 'the link beside the strengths').toEqual([
      [url(kinder.pfad), kinder.titel],
    ]);
  });
});

describe('release for search engines (noindex)', () => {
  const PFAD = { de: SEITE.de.pfad, en: SEITE.en.pfad };
  const absolut = (sprache: Sprache) => new URL(url(PFAD[sprache]), SITE_URL).href;
  const schema = (name: Produkttextsammlung) =>
    collections[name].schema as unknown as {
      safeParse: (w: unknown) => { success: boolean; data?: { noindex: boolean } };
    };
  /** noindex of a text without the line, as the schema gives it. */
  function standardwert(sprache: Sprache): boolean {
    const quelle = produkttexteAusQuellen(sprache).find((t) => t.id === SEITE[sprache].text)!;
    const ohne = { ...quelle.daten };
    delete ohne.noindex;
    const geprueft = schema(SEITE[sprache].sammlung).safeParse(ohne);
    expect(geprueft.success, `${sprache}: the text without the line (control)`).toBe(true);
    return geprueft.data!.noindex;
  }
  /** The texts with noindex set per language ('standard': as the schema gives it without the line). */
  function freigabe(noindex: Record<Sprache, boolean | 'standard'>) {
    for (const sprache of ['de', 'en'] as const) {
      const s = SEITE[sprache];
      const texte = produkttexteAusDateien(s.sammlung as Produkttextsammlung);
      const t = texte.find((x) => x.id === s.text)! as unknown as { data: { noindex: boolean } };
      t.data.noindex = noindex[sprache] === 'standard' ? standardwert(sprache) : noindex[sprache];
      stand.texte[s.sammlung] = texte;
    }
  }
  const llms = async () => (await (await llmsTxt({} as Parameters<typeof llmsTxt>[0])).text()).split('\n');
  const ZEILE_DE = `- [Forest Fundamentals Beast 8](${absoluteUrl(PFAD.de)}): `;
  const ENGLISCH = ` [English version](${absoluteUrl(PFAD.en)})`;
  /** The section of the product pages in llms.txt: its lines up to the next heading, or null. */
  const abschnitt = (zeilen: string[]) => {
    const start = zeilen.indexOf('## Produktseiten');
    if (start < 0) return null;
    const ende = zeilen.findIndex((z, i) => i > start && z.startsWith('## '));
    return zeilen.slice(start + 1, ende < 0 ? undefined : ende).filter(Boolean);
  };
  /** Not indexable: robots noindex, nothing that names the page as the one to index or as part of a pair. */
  const NICHT = { robots: ['noindex'], canonical: [], ogUrl: [], hreflang: [], umschalter: [] };
  /** Indexable, but without a counterpart to name: canonical and og:url to itself, no hreflang, no switcher. */
  const allein = (sprache: Sprache) => ({
    robots: [],
    canonical: [absolut(sprache)],
    ogUrl: [absolut(sprache)],
    hreflang: [],
    umschalter: [],
  });

  it('the real texts are released, written in both files; llms.txt lists the German page with its English version', async () => {
    expect(produkttexteAusQuellen('de').map((t) => t.daten.noindex)).toEqual([false]);
    expect(produkttexteAusQuellen('en').map((t) => t.daten.noindex)).toEqual([false]);
    const zeilen = abschnitt(await llms());
    const beschreibung = String(produkttexteAusQuellen('de')[0]!.daten.description);
    expect(zeilen).toEqual([
      `${ZEILE_DE}${beschreibung} Mit meinen eigenen Messungen, Plätzen je Messwert und getrennt davon den Herstellerangaben. Stand: 2027-01-01.${ENGLISCH}`,
    ]);
    const { index } = await seite('de');
    expect(index).toEqual({
      robots: [],
      canonical: [absolut('de')],
      ogUrl: [absolut('de')],
      // Base.astro builds the alternates with absoluteUrl() (import.meta.env.SITE, the SITE_URL of the build), canonical
      // and og:url from Astro.site (here the container's SITE_URL): in the CI the two differ
      hreflang: [
        ['de', absoluteUrl(PFAD.de)],
        ['en', absoluteUrl(PFAD.en)],
        ['x-default', absoluteUrl(PFAD.de)],
      ],
      umschalter: [url(PFAD.de), url(PFAD.en)],
    });
  });

  it('the schema: a text without the line is noindex, and so says the helper of the browser tests', () => {
    expect([standardwert('de'), standardwert('en')]).toEqual([true, true]);
    const ordner = mkdtempSync(join(tmpdir(), 'produkttexte-'));
    try {
      const quelle = readFileSync(produkttexteAusQuellen('de')[0]!.url, 'utf8');
      expect(quelle, 'the line in the file (control)').toMatch(/^noindex: false$/m);
      writeFileSync(join(ordner, 'ohne.md'), quelle.replace(/^noindex: false\n/m, ''));
      writeFileSync(join(ordner, 'mit.md'), quelle);
      expect(
        produkttexteAusQuellen('de', pathToFileURL(`${ordner}/`)).map((t) => [t.id, t.daten.noindex, t.noindex]),
      ).toEqual([
        ['mit', false, false],
        ['ohne', undefined, true],
      ]);
    } finally {
      rmSync(ordner, { recursive: true, force: true });
    }
  });

  it.each([
    ['noindex: true in both', { de: true, en: true }],
    ['no line in both (the schema default)', { de: 'standard', en: 'standard' }],
  ] as const)(
    '%s: both pages noindex, no hreflang, no switcher; no product section in llms.txt',
    async (_, noindex) => {
      freigabe(noindex);
      expect((await seite('de')).index).toEqual(NICHT);
      expect((await seite('en')).index).toEqual(NICHT);
      const zeilen = await llms();
      expect(zeilen.length, 'llms.txt (control)').toBeGreaterThan(20);
      expect(abschnitt(zeilen)).toBeNull();
      expect(zeilen.filter((z) => z.includes('forest-fundamentals-beast-8'))).toEqual([]);
    },
  );

  it('the German text noindex, the English one released: the English page alone, nothing in llms.txt', async () => {
    freigabe({ de: true, en: false });
    expect((await seite('de')).index).toEqual(NICHT);
    expect((await seite('en')).index).toEqual(allein('en'));
    expect(abschnitt(await llms())).toBeNull();
  });

  it('the German text released, the English one noindex: the German page alone, listed without the English version', async () => {
    freigabe({ de: false, en: 'standard' });
    expect((await seite('de')).index).toEqual(allein('de'));
    expect((await seite('en')).index).toEqual(NICHT);
    const zeilen = abschnitt(await llms());
    expect(zeilen).toHaveLength(1);
    expect(zeilen![0]).toMatch(new RegExp(`^${esc(ZEILE_DE)}.*Stand: 2027-01-01\\.$`));
  });
});

describe('strengths and weaknesses', () => {
  /** A point with its links as the page has to show it: [text](address) gives the text, as a link to the address. */
  const erwartet = (punkt: string) => ({
    text: punkt.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1'),
    links: [...punkt.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(([, t, href]) => [href, t]),
  });

  it.each(['de', 'en'] as const)(
    'the real texts (%s): two cards, headed, with the points of the text in order, every icon hidden; details closed',
    async (sprache) => {
      const s = SEITE[sprache];
      const daten = produkttexteAusDateien(s.sammlung as Produkttextsammlung).find((x) => x.id === s.text)!
        .data as unknown as { vorteile: string[]; nachteile: string[] };
      const { eigenschaften: e } = await seite(sprache);
      expect(e.block).toBe(true);
      expect(
        e.karten.map((k) => ({
          titel: k.titel,
          punkte: k.punkte.map((p) => ({ text: p.text, links: p.links })),
          icons: k.punkte.map((p) => p.icons),
        })),
      ).toEqual([
        { titel: s.staerken, punkte: daten.vorteile.map(erwartet), icons: daten.vorteile.map(() => [true]) },
        { titel: s.schwaechen, punkte: daten.nachteile.map(erwartet), icons: daten.nachteile.map(() => [true]) },
      ]);
      expect(
        e.karten.flatMap((k) => k.punkte).filter((p) => p.links.length > 0).length,
        'a point with a link (control)',
      ).toBeGreaterThan(0);
      expect(e.details).toEqual([{ offen: false, titel: s.ausfuehrlich, inhalt: 'Text des Betreibers.' }]);
    },
  );

  it.each([
    ['only strengths', ['Erster Vorteil', 'Zweiter Vorteil'], undefined, ['Stärken']],
    ['only weaknesses', undefined, ['Ein Nachteil'], ['Schwächen']],
  ] as const)('%s: one card, the other heading nowhere', async (_fall, vorteile, nachteile, titel) => {
    mitPunkten('de', vorteile ? [...vorteile] : undefined, nachteile ? [...nachteile] : undefined);
    const { eigenschaften: e } = await seite('de');
    expect(e.block).toBe(true);
    expect(e.karten.map((k) => [k.titel, k.punkte.map((p) => p.text)])).toEqual([
      [titel[0], [...(vorteile ?? nachteile ?? [])]],
    ]);
    const andere = titel[0] === 'Stärken' ? 'Schwächen' : 'Stärken';
    expect(anzahl(e.text, andere), `"${andere}" in the section`).toBe(0);
    expect(e.details.map((d) => [d.offen, d.titel, d.inhalt])).toEqual([
      [false, 'Ausführlich', 'Text des Betreibers.'],
    ]);
  });

  it('no points at all: no block, no heading of one, the operator text under the closed details all the same', async () => {
    mitPunkten('de', undefined, undefined);
    const { eigenschaften: e } = await seite('de');
    expect(e.text, 'the section (control)').toContain('Eigenschaften und Einschränkungen');
    expect(e.block).toBe(false);
    expect(e.karten).toEqual([]);
    expect(/<svg\b/.test(e.html), 'an icon').toBe(false);
    expect(anzahl(e.text, 'Stärken') + anzahl(e.text, 'Schwächen')).toBe(0);
    expect(e.details.map((d) => [d.offen, d.titel, d.inhalt])).toEqual([
      [false, 'Ausführlich', 'Text des Betreibers.'],
    ]);
  });

  it('links in a point: [text](address) becomes a link, with the spaces around it; nothing else does', async () => {
    const punkte = [
      '[Anfang](../a/) Mitte [zwei](../b/#x) Ende',
      'Text (mit Klammer) und [eckig] ohne Link, [auch] (nicht)',
      'Zeichen a < b & "c" <b>fett</b>',
      'nur am Ende [Link](../c/)',
    ];
    mitPunkten('de', punkte, ['Kein Link hier']);
    const { eigenschaften: e } = await seite('de');
    expect(e.karten.map((k) => k.punkte.map((p) => ({ text: p.text, links: p.links })))).toEqual([
      [
        {
          text: 'Anfang Mitte zwei Ende',
          links: [
            ['../a/', 'Anfang'],
            ['../b/#x', 'zwei'],
          ],
        },
        { text: punkte[1], links: [] },
        { text: punkte[2], links: [] },
        { text: 'nur am Ende Link', links: [['../c/', 'Link']] },
      ],
      [{ text: 'Kein Link hier', links: [] }],
    ]);
    // the characters of HTML are text, not an element: only the icon, its path, the span and the links
    expect(e.karten[0]!.punkte.map((p) => p.tags)).toEqual([
      ['svg', 'path', 'span', 'a', 'a'],
      ['svg', 'path', 'span'],
      ['svg', 'path', 'span'],
      ['svg', 'path', 'span', 'a'],
    ]);
  });

  it('the schema: a missing list is empty, an empty point is refused', () => {
    const schema = collections.produkttexte.schema as unknown as {
      safeParse: (w: unknown) => { success: boolean; data?: { vorteile: string[]; nachteile: string[] } };
    };
    const quelle = produkttexteAusQuellen('de').find((t) => t.id === SEITE.de.text)!;
    const ohne = { ...quelle.daten };
    delete ohne.vorteile;
    delete ohne.nachteile;
    const ergebnis = schema.safeParse(ohne);
    expect(ergebnis.success).toBe(true);
    expect([ergebnis.data!.vorteile, ergebnis.data!.nachteile]).toEqual([[], []]);
    expect(schema.safeParse({ ...quelle.daten, vorteile: ['Gut', '  '] }).success, 'an empty strength').toBe(false);
    expect(schema.safeParse({ ...quelle.daten, nachteile: [''] }).success, 'an empty weakness').toBe(false);
  });
});

describe('page title, description and lead of the Beast 8 pages (M28b, 1 January 2027)', () => {
  /**
   * The approved title and description, the H1 that stays and the lead that stays (the former description, now
   * `einleitung`), per language, written out.
   */
  const SOLL = {
    de: {
      title: 'Beast 8: Feuerstahl-Set mit Messwerten',
      description:
        'Forest Fundamentals Beast 8: das Beast unter den Feuerstartern. Ein Alleskönner, für Anfänger wie für Kinder sehr gut geeignet.',
      einleitung:
        'Forest Fundamentals Beast 8: der Alleskönner unter den Feuerstarter-Sets. Für Anfänger wie für Kinder sehr gut geeignet.',
      h1: 'Forest Fundamentals Beast 8: das Beast unter den Feuerstartern',
      seitenname: 'Funken & Stahl',
    },
    en: {
      title: 'Beast 8: ferro rod set with measurements',
      description:
        'Forest Fundamentals Beast 8: the beast among fire starters. An all-rounder, very well suited to beginners as well as to children.',
      einleitung:
        'Forest Fundamentals Beast 8: the all-rounder among fire-starter sets. Very well suited to beginners as well as to children.',
      h1: 'Forest Fundamentals Beast 8: the beast among fire starters',
      seitenname: 'Sparks & Steel',
    },
  } as const;

  /** The page as rendered: its head and main content, and the WebPage objects of its JSON-LD. */
  async function gerendert(sprache: Sprache) {
    const html = await container.renderToString(SEITE[sprache].komponente as Komponente, {
      request: new Request(new URL(url(SEITE[sprache].pfad), SITE_URL)),
    });
    const kopf = html.match(/<head>([\s\S]*?)<\/head>/)?.[1] ?? '';
    const main = html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? '';
    // word for word: only character references decoded, white space not collapsed
    const inhalt = (muster: RegExp) =>
      [...kopf.matchAll(muster)].map((m) => entitaeten(m[0].match(/\bcontent="([^"]*)"/)?.[1] ?? ''));
    return {
      kopf,
      main,
      description: inhalt(/<meta\b[^>]*name="description"[^>]*>/g),
      ogDescription: inhalt(/<meta\b[^>]*property="og:description"[^>]*>/g),
      ogTitle: inhalt(/<meta\b[^>]*property="og:title"[^>]*>/g),
      // every paragraph with the class lead in the main content, word for word (it holds no tags)
      lead: [...main.matchAll(/<p\b[^>]*\bclass="lead"[^>]*>([\s\S]*?)<\/p>/g)].map((m) => entitaeten(m[1])),
      webseiten: [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
        .flatMap((m) => [JSON.parse(m[1]) as Record<string, unknown>].flat())
        .filter((k) => k['@type'] === 'WebPage'),
    };
  }

  it.each(['de', 'en'] as const)(
    '%s: the product text has the approved title and description, its H1 and the former sentence as einleitung',
    (sprache) => {
      const quelle = produkttexteAusQuellen(sprache).find((t) => t.id === SEITE[sprache].text);
      expect(quelle, SEITE[sprache].text).toBeDefined();
      const d = quelle!.daten;
      expect({ title: d.title, description: d.description, einleitung: d.einleitung, h1: d.h1 }).toEqual({
        title: SOLL[sprache].title,
        description: SOLL[sprache].description,
        einleitung: SOLL[sprache].einleitung,
        h1: SOLL[sprache].h1,
      });
    },
  );

  it.each(['de', 'en'] as const)(
    '%s: <title> with the site name (at most 60 characters) and og:title the new title; meta description, og:description and WebPage the approved description, nowhere in the main content; the lead the former sentence; the H1 and the WebPage keep the H1',
    async (sprache) => {
      const g = await gerendert(sprache);
      const titel = [...g.kopf.matchAll(/<title>([\s\S]*?)<\/title>/g)].map((m) => text(m[1]));
      expect(titel).toEqual([`${SOLL[sprache].title} | ${SOLL[sprache].seitenname}`]);
      expect([...titel[0]].length, titel[0]).toBeLessThanOrEqual(60);
      expect(g.ogTitle, 'og:title').toEqual([SOLL[sprache].title]);
      expect(
        { description: g.description, ogDescription: g.ogDescription },
        'meta description and og:description, once each',
      ).toEqual({ description: [SOLL[sprache].description], ogDescription: [SOLL[sprache].description] });
      expect(
        [...g.main.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => text(m[1])),
        'H1',
      ).toEqual([SOLL[sprache].h1]);
      expect(g.lead, 'lead under the H1, word for word the former sentence').toEqual([SOLL[sprache].einleitung]);
      // the description only for search results and sharing: nowhere in the main content
      expect(anzahl(text(g.main), SOLL[sprache].description), 'the description in the main content').toBe(0);
      expect(
        g.webseiten.map((k) => ({ name: k.name, description: k.description })),
        'WebPage',
      ).toEqual([{ name: SOLL[sprache].h1, description: SOLL[sprache].description }]);
    },
  );

  it.each(['de', 'en'] as const)(
    '%s: a text without einleitung shows its description as the lead; head and JSON-LD unchanged',
    async (sprache) => {
      const s = SEITE[sprache];
      const texte = produkttexteAusDateien(s.sammlung as Produkttextsammlung);
      const t = texte.find((x) => x.id === s.text)! as unknown as { data: Record<string, unknown> };
      expect(t.data.einleitung, 'the real text has einleitung (control)').toBe(SOLL[sprache].einleitung);
      delete t.data.einleitung;
      stand.texte = { [s.sammlung]: texte };
      const g = await gerendert(sprache);
      expect({
        lead: g.lead,
        description: g.description,
        ogDescription: g.ogDescription,
        webPage: g.webseiten.map((k) => k.description),
      }).toEqual({
        lead: [SOLL[sprache].description],
        description: [SOLL[sprache].description],
        ogDescription: [SOLL[sprache].description],
        webPage: [SOLL[sprache].description],
      });
      expect(anzahl(g.main, SOLL[sprache].einleitung), 'the former sentence in the main content').toBe(0);
    },
  );

  it.each(['produkttexte', 'produkttexte-en'] as const)(
    '%s, the schema: einleitung optional, trimmed, an empty one refused',
    (name) => {
      const schema = collections[name].schema as unknown as {
        safeParse: (w: unknown) => { success: boolean; data?: { einleitung?: string } };
      };
      const sprache = name === 'produkttexte-en' ? 'en' : 'de';
      const quelle = produkttexteAusQuellen(sprache).find((t) => t.id === SEITE[sprache].text)!;
      const ohne = { ...quelle.daten };
      delete ohne.einleitung;
      const ergebnis = schema.safeParse(ohne);
      expect(ergebnis.success, 'without einleitung').toBe(true);
      expect('einleitung' in ergebnis.data!, 'einleitung without a default').toBe(false);
      expect(schema.safeParse({ ...quelle.daten, einleitung: '  Ein Satz.  ' }).data?.einleitung, 'trimmed').toBe(
        'Ein Satz.',
      );
      expect(schema.safeParse({ ...quelle.daten, einleitung: '   ' }).success, 'an empty einleitung').toBe(false);
      expect(schema.safeParse({ ...quelle.daten, einleitung: '' }).success, 'an empty einleitung').toBe(false);
    },
  );
});
