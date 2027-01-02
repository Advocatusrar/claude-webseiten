// "Über mich" / "About me" and "Kontakt" / "Contact" after the operator's decisions of 23 December 2026, rendered with
// the Astro container in German and English. Texts in quotation marks of the decision are written out; the English
// ones are the translations on the pages (docs/glossar.md: "Wie alles angefangen hat" / "How it all started", "the
// supplied striker").
// - About, top to bottom and nothing else in the main content after the breadcrumbs: the H1 and the lead as before; the
//   new section "Wie alles angefangen hat" with exactly the two paragraphs of the operator, marked in the source with
//   the comment TEXT VOM BETREIBER (freigegeben am 2026-12-23, Absatz 2 gekürzt am 2026-12-24, Absatz 2 Satz 2
//   korrigiert am 2026-12-29) right after its heading (the English page marks them as the translation of that text,
//   with the same three dates; the second paragraph cut to its first two sentences by the operator on 24 December
//   2026, its second sentence „Was mir inzwischen leichtfiel, kostete einigen richtig viel Kraft.“ as he corrected it
//   on 29 December 2026, the wording before, „kostete einige richtig Kraft“, gone; the English one unchanged, "took
//   some of them a lot of strength", and in the lead „Schnur“ / "cord" instead of „Shockcord“ / "shock cord"); "Was
//   ich teste" as one paragraph, with the links to the test method page and the set finder; "Unabhängig" with two
//   paragraphs (no sentence on links without commission, none on stating whether a product was bought or provided any
//   more); "Nach dem Feuerkurs" since 1 January 2027 for everyone after a course with me (operator: „Du oder dein Kind
//   habt einen Feuerkurs bei mir besucht?“ / "Have you or your child taken part …?"), its sentence marked in the
//   frontmatter as the operator's text for participants and parents (TEXT VOM BETREIBER, freigegeben am 2027-01-02; the
//   English page: the translation of it), no longer backed by the goal statement of docs/zieldefinition.md, so the
//   source has two marks, that one and the one of "Wie alles angefangen hat"; "So erreichst du mich" as before.
//   The sections
//   "Herstellerangaben und eigene Messwerte" and "Womit ich messe" are gone, and with them the list of the instruments
//   and the sentence on naming the tester (the instruments: tests/unit/testmethode.test.ts).
// - The operator's pictures (decisions of 23 December 2026): his drawing (zeichnung-berge.jpg) as a band between the
//   lead and "Wie alles angefangen hat", with an alt text, and nowhere else on the page; and between "Unabhängig" and
//   "Nach dem Feuerkurs" his card, rebuilt in HTML (Steckbrief.astro) without the drawing: a section labelled by its
//   only heading, the H2 „Warum ich genauer hinsehe“ / "Why I look more closely"; in its head above that heading „Hinter
//   Funken & Stahl“ / "Behind Sparks & Steel" and the operator's name, which is no heading anywhere on the page, the logo
//   beside them as decoration only (aria-hidden, the light and the dark file); below the heading the operator's text as
//   approved (TEXT VOM BETREIBER, freigegeben am 2026-12-23, marked in Steckbrief.astro; „manche“ instead of „viele“ and
//   „Striker“ instead of „Schaber“ of his picture, in English "some" and "striker"), the courses and the two numbers,
//   written out. The capitals of the line above the name and the line between head and text come from CSS
//   (tests/e2e/betreiber-bilder.spec.ts).
// - Contact: the section "Unabhängig" is gone; its sentence on deciding what to test stands, once, at the end of the
//   item "Produktvorschläge", the same sentence as on the about page. The other items and sections stay. Since
//   1 January 2027 (operator) the last item is „Hersteller“ / "Manufacturers", its one link „So teste ich“ / "How I
//   test" to the section on the origin of the test products of the test method page (the id of that heading in the
//   source of the page, src/texte/testmethodik.md and src/texte/en/testmethodik.md), marked as the operator's text in
//   the source; the page names no course (no course enquiries, operator 23 December 2026).
// - llms.txt describes the about page by the sections it has.
// The delivered pages (layout, axe, units, every page with larger type): tests/e2e/seiten.spec.ts,
// schriftgroesse-alle-seiten.spec.ts, einheiten.spec.ts; the address on the contact page: tests/unit/email.test.ts.
import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import { absoluteUrl, url } from '../../src/lib/url';
import type { Sprache } from '../../src/lib/sprache';
import { SITE, SITE_EN } from '../../src/site';
import UeberMich from '../../src/pages/ueber-mich.astro';
import About from '../../src/pages/en/about.astro';
import Kontakt from '../../src/pages/kontakt.astro';
import Contact from '../../src/pages/en/contact.astro';
import { GET as llmsTxt } from '../../src/pages/llms.txt';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';

type Komponente = typeof UeberMich;

const ORIGIN = new URL(absoluteUrl('')).origin;
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: ORIGIN } });
});
const rendern = (seite: Komponente, pfad: string) =>
  container.renderToString(seite, { request: new Request(new URL(url(pfad), ORIGIN)) });

/** Text of a piece of HTML: every tag a space, entities decoded, white space collapsed, no space before . , ? : */
const text = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .replace(/ (?=[.,?:])/g, '')
    .trim();

/** The main content from its H1 on (the breadcrumbs left out). */
function inhalt(html: string): string {
  const main = /<main\b[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1];
  expect(main, '<main>').toBeDefined();
  const h1 = main!.indexOf('<h1');
  expect(h1, 'H1 in <main>').toBeGreaterThanOrEqual(0);
  return main!.slice(h1);
}

/** The block elements of a piece of HTML in their order, as their tag names (with the class of a paragraph or section). */
const bloecke = (html: string) =>
  [...html.matchAll(/<(h[1-6]|p|ul|ol|li|dl|table|details|figure|picture|blockquote|section|aside)\b([^>]*)>/g)].map(
    ([, tag, attr]) => {
      const klasse = /\bclass="([^"]*)"/.exec(attr)?.[1];
      return klasse && (tag === 'p' || tag === 'section') ? `${tag}.${klasse.split(/\s+/).join('.')}` : tag;
    },
  );

/** The operator's card (Steckbrief.astro): the whole section, and the page with the card emptied. */
const KARTE = /<section class="steckbrief"[^>]*>[\s\S]*?<\/section>/;
const karte = (html: string) => KARTE.exec(html)?.[0] ?? '';
const ohneKarte = (html: string) => html.replace(KARTE, '<section class="steckbrief"></section>');

/** Each H2 with the text of every paragraph and list item up to the next H2, and its links as [text, address]. */
function abschnitte(html: string) {
  const treffer = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)];
  return treffer.map((m, i) => {
    const teil = html.slice(m.index + m[0].length, treffer[i + 1]?.index ?? html.length);
    return {
      h2: text(m[1]),
      absaetze: [...teil.matchAll(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/g)].map((a) => text(a[2])),
      links: [...teil.matchAll(/<a\b[^>]*\shref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(
        ([, href, inhalt]) => [text(inhalt), new URL(entitaeten(href), ORIGIN).href] as [string, string],
      ),
    };
  });
}

type Abschnitt = { h2: string; absaetze: string[]; links: [string, string][] };

/** A link of the page as [text, absolute address]. */
const ziel = (linktext: string, pfad: string): [string, string] => [linktext, absoluteUrl(pfad)];

/** The about page per language, written out: source, H1, lead and its sections in their order. */
const UEBER: Record<
  Sprache,
  {
    seite: Komponente;
    pfad: string;
    quelle: string;
    h1: string;
    lead: string;
    beschreibung: string;
    abschnitte: Abschnitt[];
    /** The mark of the operator's text right after the heading of "Wie alles angefangen hat", in the source. */
    marke: RegExp;
    /**
     * The mark of the sentence of the pointer to the page after the course (2 January 2027), in the frontmatter; in
     * German with the quoted start of that sentence (group 1).
     */
    zeiger: RegExp;
    /** Headings and sentences that are gone. */
    entfallen: RegExp[];
    /** The alt text of the drawing as a band below the lead. */
    band: string;
    /** The operator's card, its texts written out; `nicht`: words of his picture the card does not use. */
    karte: {
      hinter: string;
      titel: string;
      absatz: string;
      kurse: string;
      zahlen: [string, string][];
      woerter: RegExp[];
      nicht: RegExp;
    };
  }
> = {
  de: {
    seite: UeberMich,
    pfad: 'ueber-mich/',
    quelle: '../../src/pages/ueber-mich.astro',
    h1: 'Über mich',
    lead: `Ich bin ${SITE.betreiber.name} und betreibe ${SITE.name}. Hier findest du unabhängige Infos und einen eigenen Vergleichstest zu Feuerstahl, Striker und Schnur.`,
    beschreibung: `Wer hinter ${SITE.name} steht: ${SITE.betreiber.name} testet Feuerstahl, Striker und Verbindung selbst. Ohne Werbung, ohne Affiliate-Links, ohne Tracking.`,
    abschnitte: [
      {
        h2: 'Wie alles angefangen hat',
        absaetze: [
          'Bei meinem ersten Feuerstarter war ich froh, als überhaupt Funken kamen. Wie daraus ein Feuer werden sollte, war mir ein Rätsel. Wie viel Zunder brauche ich? Was muss vorher bereitliegen? Und wie bereite ich den Untergrund vor?',
          'Später stand ich in meinem ersten Wildniskurs mit Jugendlichen auf der anderen Seite. Was mir inzwischen leichtfiel, kostete einigen richtig viel Kraft.',
        ],
        links: [],
      },
      {
        h2: 'Was ich teste',
        absaetze: [
          'Ich teste Feuerstähle, Striker, Verbindungen und Sets selbst, nach einem festen Protokoll. Solange ich ein Produkt nicht getestet habe, zeigt der Vergleichstest höchstens meine Maße dazu oder „Noch nicht getestet“. Herstellerangaben und eigene Messwerte stehen getrennt. Womit ich messe und wie ich teste, steht auf der Seite So teste ich. Welches Set zu dir passt, zeigt dir der Set-Finder.',
        ],
        links: [ziel('So teste ich', 'testmethode/'), ziel('Set-Finder', 'set-finder/')],
      },
      {
        h2: 'Unabhängig',
        absaetze: [
          'Diese Seite enthält keine Werbung und keine Affiliate-Links. Was ich teste und wie ich bewerte, entscheide ich selbst.',
          'Es gibt kein Tracking: keine Tracker, keine Cookies, keine Analyse-Dienste.',
        ],
        links: [],
      },
      {
        h2: 'Nach dem Feuerkurs',
        absaetze: [
          'Du oder dein Kind habt einen Feuerkurs bei mir besucht? Auf der Seite Nach dem Feuerkurs geht es weiter.',
        ],
        links: [ziel('Nach dem Feuerkurs', 'nach-dem-feuerkurs/')],
      },
      {
        h2: 'So erreichst du mich',
        absaetze: [
          'Am schnellsten erreichst du mich per E-Mail. Die Adresse und wofür du mir schreiben kannst, stehen auf der Seite Kontakt. Meine Anschrift steht im Impressum.',
        ],
        links: [ziel('Kontakt', 'kontakt/'), ziel('Impressum', 'impressum/')],
      },
    ],
    marke:
      /<h2>Wie alles angefangen hat<\/h2> \{\/\* TEXT VOM BETREIBER \(freigegeben am 2026-12-23, Absatz 2 gekürzt am 2026-12-24, Absatz 2 Satz 2 korrigiert am 2026-12-29\): [^*]*\*\/\} <p>/,
    zeiger:
      /\bpointer to \/nach-dem-feuerkurs\/ for participants and parents\b[^*]*TEXT VOM BETREIBER \(freigegeben am 2027-01-02\): the sentence of that pointer addressing participants and parents \("([^".]+) \.\.\."\)/,
    entfallen: [
      /Herstellerangaben und eigene Messwerte(?! stehen getrennt)/,
      /Womit ich messe(?! und wie ich teste)/,
      /Den Tester nenne ich/,
      /ohne Provision/,
      /gekauft habe oder ob es gestellt wurde/,
      /Spalte „Eigene Messwerte“/,
      // the second sentence of the operator's second paragraph before his correction of 29 December 2026
      /kostete einige\b/,
      /richtig Kraft/,
    ],
    band: 'Gezeichnete Landschaft: Ein Mensch mit orangefarbenem Rucksack steht auf einem Felsen und blickt über bewaldete Hügel auf Berggipfel. Links eine orangefarbene Sonne und orangefarbene Funken zwischen Tannen.',
    karte: {
      hinter: `Hinter ${SITE.name}`,
      titel: 'Warum ich genauer hinsehe',
      absatz:
        'Mit dem mitgelieferten Striker bekamen manche Jugendliche im Kurs kaum Funken. Da wurde mir klar, wie sehr mir meine Handkraft hilft. Seitdem achte ich darauf, wie gut sich der Striker greifen lässt.',
      kurse: 'Feuerkurse von September bis Dezember 2026',
      zahlen: [
        ['Rund 170', 'Menschen begleitet'],
        ['5 bis 45', 'Jahre alt'],
      ],
      woerter: [/\bmanche\b/, /\bStriker\b/],
      nicht: /\bviele\b|Schaber/i,
    },
  },
  en: {
    seite: About,
    pfad: 'en/about/',
    quelle: '../../src/pages/en/about.astro',
    h1: 'About me',
    lead: `I am ${SITE.betreiber.name} and I run ${SITE_EN.name}. Here you will find independent information and my own comparison of ferro rods, strikers and cord.`,
    beschreibung: `Who is behind ${SITE_EN.name}: ${SITE.betreiber.name} tests ferro rods, strikers and tethers himself. No advertising, no affiliate links, no tracking.`,
    abschnitte: [
      {
        h2: 'How it all started',
        absaetze: [
          'With my first fire starter, I was happy to get any sparks at all. How they were supposed to turn into a fire was a mystery to me. How much tinder do I need? What has to be ready beforehand? And how do I prepare the ground?',
          'Later, on my first wilderness course with teenagers, I found myself on the other side. What had become easy for me by then took some of them a lot of strength.',
        ],
        links: [],
      },
      {
        h2: 'What I test',
        absaetze: [
          'I test ferro rods, strikers, tethers and sets myself, following a fixed procedure. Until I have tested a product, the comparison shows at most my dimensions for it, or ‘Not tested yet’. Manufacturer specifications and my own measurements are kept separate. What I measure with and how I test is explained on the page How I test. The set finder shows you which set suits you.',
        ],
        links: [ziel('How I test', 'en/test-method/'), ziel('set finder', 'en/set-finder/')],
      },
      {
        h2: 'Independent',
        absaetze: [
          'This site contains no advertising and no affiliate links. I decide for myself what I test and how I rate it.',
          'There is no tracking: no trackers, no cookies, no analytics services.',
        ],
        links: [],
      },
      {
        h2: 'After the fire-lighting course',
        absaetze: [
          'Have you or your child taken part in a fire-lighting course with me? The page After the fire-lighting course takes it from there.',
        ],
        links: [ziel('After the fire-lighting course', 'en/after-the-fire-lighting-course/')],
      },
      {
        h2: 'How to reach me',
        absaetze: [
          'The quickest way to reach me is by email. The address and what you can write to me about are on the Contact page. My postal address is in the legal notice.',
        ],
        links: [ziel('Contact', 'en/contact/'), ziel('legal notice', 'en/legal-notice/')],
      },
    ],
    // The translation names its German original and the approval of the operator's text with its dates, the correction
    // of 29 December 2026 too (which leaves the English wording as it was).
    marke:
      /<h2>How it all started<\/h2> \{\/\* [^*]*\btranslate[^*]*ueber-mich\.astro[^*]*TEXT VOM BETREIBER, freigegeben am 2026-12-23, Absatz 2 gekürzt am 2026-12-24, Absatz 2 Satz 2 korrigiert am 2026-12-29\)[^*]*\*\/\} <p>/,
    zeiger:
      /\bpointer to the page after the fire-lighting course addresses participants and parents\. TEXT VOM BETREIBER \(freigegeben am 2027-01-02\): translation of the sentence of that pointer\./,
    entfallen: [
      /Manufacturer specifications and my own measurements(?! are kept separate)/,
      /What I measure with(?! and how I test)/,
      /name the tester/i,
      /without commission/,
      /purchased it or it was provided/,
      /‘My own measurements’ column/,
    ],
    band: 'Drawn landscape: a person with an orange rucksack stands on a rock and looks across wooded hills towards mountain peaks. On the left an orange sun and orange sparks between fir trees.',
    karte: {
      hinter: `Behind ${SITE_EN.name}`,
      titel: 'Why I look more closely',
      absatz:
        'With the supplied striker, some teenagers on the course could barely get any sparks. That was when I realised how much my hand strength helps me. Since then, I have paid attention to how well the striker can be gripped.',
      kurse: 'Fire-lighting courses from September to December 2026',
      zahlen: [
        ['Around 170', 'people supported'],
        ['5 to 45', 'years old'],
      ],
      woerter: [/\bsome\b/, /\bstriker\b/],
      nicht: /\bmany\b|scraper/i,
    },
  },
};

/** The contact page per language: the sections in their order, the items of its list, the section that is gone. */
const KONTAKT: Record<
  Sprache,
  {
    seite: Komponente;
    pfad: string;
    h2: string[];
    punkte: string[];
    satz: string;
    entfallen: RegExp;
    /** The link of the item for manufacturers: its text, the page and the heading of the section it points to. */
    hersteller: { text: string; pfad: string; quelle: string; ueberschrift: string };
    quelldatei: string;
    kurs: RegExp;
  }
> = {
  de: {
    seite: Kontakt,
    pfad: 'kontakt/',
    hersteller: {
      text: 'So teste ich',
      pfad: 'testmethode/',
      quelle: 'src/texte/testmethodik.md',
      ueberschrift: 'Unabhängigkeit: Herkunft der Testprodukte',
    },
    quelldatei: 'src/pages/kontakt.astro',
    kurs: /kurs/i,
    h2: ['Wofür du mir schreiben kannst', 'Datenschutz'],
    punkte: [
      'Fehlerhinweise: Ein Fakt stimmt nicht, eine Quelle ist veraltet oder ein Link kaputt.',
      'Produktvorschläge: Welchen Feuerstahl, Striker oder welche Verbindung soll ich testen? Was ich teste und wie ich bewerte, entscheide ich selbst.',
      'Fragen: Zu Ausrüstung, Technik oder Sicherheit, gern auch für einen künftigen Artikel.',
      'Hersteller: Fragen zu meinen Messwerten oder zum Testverfahren. Wie ich mit gestellten Mustern umgehe, steht unter So teste ich.',
    ],
    satz: 'Was ich teste und wie ich bewerte, entscheide ich selbst.',
    entfallen: /Unabhängig|Affiliate/,
  },
  en: {
    seite: Contact,
    pfad: 'en/contact/',
    hersteller: {
      text: 'How I test',
      pfad: 'en/test-method/',
      quelle: 'src/texte/en/testmethodik.md',
      ueberschrift: 'Independence: origin of test products',
    },
    quelldatei: 'src/pages/en/contact.astro',
    kurs: /course/i,
    h2: ['What you can write to me about', 'Privacy'],
    punkte: [
      'Corrections: A fact is wrong, a source is out of date or a link is broken.',
      'Product suggestions: Which ferro rod, striker or tether should I test? I decide for myself what I test and how I rate it.',
      'Questions: About equipment, technique or safety, including for a future article.',
      'Manufacturers: Questions about my measurements or the test method. How I deal with provided samples is explained under How I test.',
    ],
    satz: 'I decide for myself what I test and how I rate it.',
    entfallen: /Independent|affiliate/i,
  },
};

const SPRACHEN: Sprache[] = ['de', 'en'];

describe.each(SPRACHEN)('about page (%s, operator 23 December 2026)', (sprache) => {
  const soll = UEBER[sprache];

  it('has the H1, the lead, the band and the five sections in this order with the card before "Nach dem Feuerkurs", each paragraph and link as written, nothing else', async () => {
    const html = await rendern(soll.seite, soll.pfad);
    const teil = ohneKarte(inhalt(html));
    const vorKarte = soll.abschnitte.findIndex((a) => a.h2 === UEBER[sprache].abschnitte[3].h2);
    expect(bloecke(teil), 'block elements of the main content, the card emptied').toEqual([
      'h1',
      'p.lead',
      'picture',
      ...soll.abschnitte.flatMap((a, i) => [
        ...(i === vorKarte ? ['section.steckbrief'] : []),
        'h2',
        ...a.absaetze.map(() => 'p'),
      ]),
    ]);
    expect(vorKarte, 'the section after the card').toBe(3);
    expect(text(/<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(teil)![1])).toBe(soll.h1);
    expect(text(/<p class="lead">([\s\S]*?)<\/p>/.exec(teil)![1]), 'lead').toBe(soll.lead);
    expect(abschnitte(teil)).toEqual(soll.abschnitte);
    // The description of the page as before.
    expect(entitaeten(/<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? '')).toBe(soll.beschreibung);
  });

  it('shows the drawing as a band below the lead, with its alt text, loaded at once (it is on the first screen)', async () => {
    const teil = inhalt(await rendern(soll.seite, soll.pfad));
    const band = /<p class="lead">[\s\S]*?<\/p>\s*<picture>([\s\S]*?)<\/picture>\s*<h2>/.exec(teil)?.[1];
    expect(band, 'picture between the lead and the first H2').toBeDefined();
    const img = tags(band!, 'img')[0];
    expect(img.alt).toBe(soll.band);
    // the address of the built file (/_astro/zeichnung-berge.<hash>.webp), in the container one of the image service
    expect(decodeURIComponent(img.src)).toMatch(/\/zeichnung-berge\.(?:[^/]*\.webp$|jpg\b)/);
    expect([img.width, img.height, img.loading]).toEqual(['1200', '400', 'eager']);
  });

  it("has the operator's card as approved: a section labelled by its H2, his name no heading, the logo decoration only, his text, the courses and the two numbers, no drawing (the band is its only place on the page)", async () => {
    const html = await rendern(soll.seite, soll.pfad);
    const k = karte(inhalt(html));
    const w = soll.karte;
    expect(inhalt(html).match(new RegExp(KARTE, 'g')), 'cards on the page').toHaveLength(1);
    // the section and its only heading
    const ueberschriften = [...k.matchAll(/<h([1-6])\b([^>]*)>([\s\S]*?)<\/h\1>/g)];
    expect(
      ueberschriften.map(([, e, , t]) => [e, text(t)]),
      'headings in the card',
    ).toEqual([['2', w.titel]]);
    const id = /\bid="([^"]+)"/.exec(ueberschriften[0][2])?.[1];
    expect(id, 'id of the heading').toBeDefined();
    expect(/^<section class="steckbrief" aria-labelledby="([^"]*)">/.exec(k)?.[1], 'label of the card').toBe(id);
    // the line above the name and the name: no heading anywhere on the page
    expect(
      [...k.matchAll(/<span class="steckbrief-(hinter|name)">([\s\S]*?)<\/span>/g)].map(([, was, t]) => [was, text(t)]),
    ).toEqual([
      ['hinter', w.hinter],
      ['name', SITE.betreiber.name],
    ]);
    const alleUeberschriften = [...inhalt(html).matchAll(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/g)].map((m) =>
      text(m[1]),
    );
    expect(
      alleUeberschriften.filter((t) => t.includes(SITE.betreiber.name)),
      'headings with the name',
    ).toEqual([]);
    // the logo: decoration only, the light and the dark file as custom properties of the styles
    const logo = tags(k, 'span').find((s) => s.class === 'steckbrief-logo');
    expect(logo?.['aria-hidden']).toBe('true');
    expect(logo?.style).toMatch(
      /^--logo-hell: url\("[^"]*\/logo-hell\.[^"]*svg[^"]*"\); --logo-dunkel: url\("[^"]*\/logo-dunkel\.[^"]*svg[^"]*"\)$/,
    );
    expect(/<span class="steckbrief-logo"[^>]*><\/span>/.test(k), 'the logo without content').toBe(true);
    // no image in the card; the drawing stands on the whole page once: the band below the lead
    expect(k.match(/<(?:img|picture|source|svg)\b/g), 'images in the card').toBeNull();
    const band = /<p class="lead">[\s\S]*?(<picture>[\s\S]*?<\/picture>)/.exec(html)?.[1] ?? '';
    expect(decodeURIComponent(band), 'the band').toMatch(/\/zeichnung-berge\./);
    expect(decodeURIComponent(html.replace(band, '')), 'the drawing outside the band').not.toMatch(/zeichnung-berge/);
    // the text below the heading: the operator's paragraph, the courses, the two numbers
    const nachTitel = k.slice(k.indexOf('</h2>'));
    expect([...nachTitel.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map((m) => text(m[1]))).toEqual([w.absatz, w.kurse]);
    expect(nachTitel).toMatch(/<p class="steckbrief-kurse">/);
    expect(
      [...nachTitel.matchAll(/<li><strong>([\s\S]*?)<\/strong>\s*<span>([\s\S]*?)<\/span><\/li>/g)].map((m) => [
        text(m[1]),
        text(m[2]),
      ]),
      'the two numbers',
    ).toEqual(w.zahlen);
    for (const wort of w.woerter) expect(w.absatz, `${wort}`).toMatch(wort);
    expect(text(k), 'words of the picture the card does not use').not.toMatch(w.nicht);
    // top to bottom: the head with name and logo, then the text with heading, paragraph, courses, numbers
    const reihe = [
      '<div class="steckbrief-kopf">',
      'steckbrief-name',
      'steckbrief-logo',
      '<div class="steckbrief-text">',
      '<h2',
      w.absatz.slice(0, 20),
      'steckbrief-kurse',
      'steckbrief-zahlen',
    ].map((marke) => k.indexOf(marke));
    expect(
      reihe.every((stelle, i) => stelle >= 0 && (i === 0 || stelle > reihe[i - 1])),
      `order ${reihe.join(', ')}`,
    ).toBe(true);
  });

  it('has none of the removed sections and sentences', async () => {
    const t = text(inhalt(await rendern(soll.seite, soll.pfad)));
    expect(soll.entfallen.filter((re) => re.test(t)).map(String)).toEqual([]);
  });

  it('marks the two paragraphs of the operator in the source, right after the heading of their section, and in the frontmatter the sentence of the pointer to the page after the course (2 January 2027)', () => {
    const roh = readFileSync(new URL(soll.quelle, import.meta.url), 'utf8');
    const quelle = roh.replace(/\s+/g, ' ');
    expect(quelle).toMatch(soll.marke);
    // Two marks of the operator's text on the page: this section and the sentence of the pointer.
    expect(quelle.match(/TEXT VOM BETREIBER/g)).toHaveLength(2);
    // the comments of the frontmatter as one text, without their slashes
    const kopf = (roh.split('---')[1] ?? '')
      .split('\n')
      .map((z) => z.replace(/^\s*\/\/\s?/, ''))
      .join(' ')
      .replace(/\s+/g, ' ');
    expect(kopf.match(/TEXT VOM BETREIBER \(freigegeben am 2027-01-02\)/g), 'the mark of the pointer').toHaveLength(1);
    const zeiger = kopf.match(soll.zeiger);
    expect(zeiger, `${soll.zeiger}`).not.toBeNull();
    // the German mark quotes the start of the sentence as it stands on the page, the one paragraph of its section
    const ziel = absoluteUrl(sprache === 'de' ? 'nach-dem-feuerkurs/' : 'en/after-the-fire-lighting-course/');
    const abschnitt = soll.abschnitte.filter((a) => a.links.some(([, href]) => href === ziel));
    expect(
      abschnitt.map((a) => a.absaetze.length),
      'the section of the pointer',
    ).toEqual([1]);
    if (sprache === 'de') {
      expect(abschnitt[0].absaetze[0].startsWith(`${zeiger?.[1]} `), `${zeiger?.[1]}`).toBe(true);
    }
    // no longer backed by the goal statement of docs/zieldefinition.md
    expect(kopf).not.toMatch(/zieldefinition|goal statement|Eltern nach meinem Feuerkurs/);
  });

  it('marks the text of the card as the operator’s in its component, with the date of the approval', () => {
    const quelle = readFileSync(new URL('../../src/components/Steckbrief.astro', import.meta.url), 'utf8');
    expect(quelle.match(/TEXT VOM BETREIBER \(freigegeben am 2026-12-23\)/g)).toHaveLength(1);
    // the German text in the source is the one on the page
    expect(quelle).toContain(UEBER.de.karte.absatz);
  });
});

describe.each(SPRACHEN)('contact page (%s, operator 23 December 2026)', (sprache) => {
  const soll = KONTAKT[sprache];

  it('has no section "Unabhängig" any more; its sentence ends the item on product suggestions, once, as on the about page', async () => {
    const teil = inhalt(await rendern(soll.seite, soll.pfad));
    const teile = abschnitte(teil);
    expect(teile.map((a) => a.h2)).toEqual(soll.h2);
    expect(teile[0].absaetze, 'the items of the list').toEqual(soll.punkte);
    expect(bloecke(teile.length ? teil.slice(teil.indexOf('<h2')) : teil).filter((b) => b === 'ul')).toHaveLength(1);
    expect(text(teil).split(soll.satz).length - 1, 'the sentence on the page').toBe(1);
    expect(text(teil).match(soll.entfallen), 'words of the removed section').toBeNull();
    // The same sentence closes the first paragraph of "Unabhängig" / "Independent" on the about page.
    expect(UEBER[sprache].abschnitte[2].absaetze[0].endsWith(` ${soll.satz}`)).toBe(true);
  });

  it('the item for manufacturers (operator, 1 January 2027): its one link leads to the section on the origin of the test products of the test method page, whose heading has that id; the page names no course', async () => {
    const teil = inhalt(await rendern(soll.seite, soll.pfad));
    const h = soll.hersteller;
    // the id Astro gives the heading in the source of the test method page (github-slugger: lower case, punctuation
    // removed, umlauts kept, spaces to hyphens), the heading once there
    const quelle = readFileSync(new URL(`../../${h.quelle}`, import.meta.url), 'utf8');
    expect(
      quelle.split('\n').filter((z) => z.trim() === `## ${h.ueberschrift}`),
      `## ${h.ueberschrift}`,
    ).toHaveLength(1);
    const id = h.ueberschrift
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s_-]/gu, '')
      .replace(/\s/g, '-');
    const punkt = [...teil.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(([, li]) => li).at(-1) ?? '';
    expect(text(punkt), 'the last item').toBe(soll.punkte.at(-1));
    expect(/^\s*<strong>[^<]*<\/strong>/.test(punkt), 'its mark in bold').toBe(true);
    const verweise = [...punkt.matchAll(/<a\b[^>]*\shref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(([, href, t]) => [
      text(t),
      new URL(entitaeten(href), ORIGIN).href,
    ]);
    expect(verweise, 'the link of the item').toEqual([[h.text, new URL(url(`${h.pfad}#${id}`), ORIGIN).href]]);
    // the address stays text: no mailto link (the address itself: tests/unit/email.test.ts)
    expect(teil, 'e-mail link').not.toMatch(/href="mailto:/i);
    expect(text(teil).match(soll.kurs), 'a course on the contact page').toBeNull();
    expect(readFileSync(new URL(`../../${soll.quelldatei}`, import.meta.url), 'utf8')).toContain(
      'TEXT VOM BETREIBER (freigegeben am 2027-01-01)',
    );
  });
});

describe('llms.txt', () => {
  it('describes the about page by its sections: who runs the site, how it all started and what I test', async () => {
    const zeilen = (await (await llmsTxt({} as Parameters<typeof llmsTxt>[0])).text()).split('\n');
    expect(zeilen.filter((z) => z.includes(`](${absoluteUrl('ueber-mich/')})`))).toEqual([
      `- [Über mich](${absoluteUrl('ueber-mich/')}): wer die Website betreibt, wie alles angefangen hat und was ich selbst teste`,
    ]);
  });
});
