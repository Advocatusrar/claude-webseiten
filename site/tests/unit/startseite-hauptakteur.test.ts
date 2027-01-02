// The section „Der Striker ist der Hauptakteur“ on both start pages (src/pages/index.astro, src/pages/en/index.astro;
// operator's decision of 30 December 2026, his German text approved that day word for word), rendered in the Astro
// container with the real collections (source files, sammlungen.ts and produktquellen.ts) and with synthetic ones:
// - Place: the first child of the container right after the hero (div.startseite > section.hero + div.container), so
//   directly below the hero with the card „Dein Feuerstahl-Set“ and before the proof strip „Selbst gemessen“
//   (section.nachweis); without measured products, when there is no strip, before the safety note. Nothing of it stands
//   in the hero.
// - Markup: a section of the existing info box (class exactly "box box-info hauptakteur", no other component), named by
//   its H2 through aria-labelledby, not collapsed (no details around or inside it, no hidden, inert or aria-hidden), no
//   image. Its children in order: the H2, one paragraph without markup, a list of three points, each a strong part and
//   the rest of the point after it (nothing before the strong part), and a paragraph holding the link and nothing else,
//   the link a secondary button ("knopf knopf-zweit") like the hero buttons. Nothing else in the section, and its H2
//   the only heading in it. The headings of the page never skip a level, the H2 of the section comes right after the
//   headings of the hero.
// - Wording, written out here: German, the operator's text, the link „Striker für Feuerstahl: Worauf achten?“ (the
//   title of the striker article since the operator's approval of 1 January 2027, M28 28a, with a capital „Worauf“
//   since 2 January 2027; before „Was gibt es beim Striker zu beachten?“) to blog/striker-worauf-achten/, whatever the collections hold (the page does not look the
//   article up; that it exists is the site check's job after the build, scripts/check-site.mjs, as for the hero
//   buttons), and that link text is the title in the source file of the article, so a new title cannot leave the old
//   one on the button. English, the same structure
//   with its translation (docs/glossar.md, 30 December 2026); the link only to the published translation of that
//   article, found by `original` (not by slug or date), its title as the link text with numbers and units kept together
//   (einheitenSchuetzen), and left out otherwise, never a link to a German page. Heading and first sentence stand once on
//   the page.
// - Source: the operator's marker right above the German section (TEXT VOM BETREIBER with the date of the approval), and
//   the rules of global.css that name .hauptakteur use no colour, image or font of their own.
// What only the browser shows (visible on the screen between hero and proof strip, the colours of the box in light and
// dark, the button as a touch target like the hero buttons, nothing outside the box from 320 px): tests/e2e/
// startseite-hauptakteur.spec.ts. The order of all sections below the hero: tests/e2e/hero-wortlaut.spec.ts.
import { readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { collections } from '../../src/content.config';
import type { Artikel, ArtikelEn } from '../../src/lib/blog';
import { url } from '../../src/lib/url';
import StartEn from '../../src/pages/en/index.astro';
import StartDe from '../../src/pages/index.astro';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';
import { produkteAusDateien } from './produktquellen';
import { sammlungAusDateien } from './sammlungen';

type Sprache = 'de' | 'en';
type Name = 'blog' | 'blog-en';
const SPRACHEN: Sprache[] = ['de', 'en'];

/**
 * What getCollection gives: the articles from their source files and the products from theirs, or what a test sets in
 * `ersetzt` and `produkte` (reset after each test).
 */
const stand = vi.hoisted(() => ({
  ersetzt: {} as Partial<Record<'blog' | 'blog-en', readonly unknown[]>>,
  produkte: undefined as readonly unknown[] | undefined,
}));

vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  const { sammlungAusDateien: ausDateien } = await import('./sammlungen');
  const dateien: Partial<Record<'blog' | 'blog-en', readonly unknown[]>> = {};
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: readonly unknown[] =
        name === 'blog' || name === 'blog-en'
          ? (stand.ersetzt[name] ?? (dateien[name] ??= ausDateien(name)))
          : name === 'produkte'
            ? (stand.produkte ?? produkteAusDateien())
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
const START_PFAD: Record<Sprache, string> = { de: '', en: 'en/' };

/** A start page rendered with the collections of the test. */
function startseite(sprache: Sprache): Promise<string> {
  return container.renderToString((sprache === 'en' ? StartEn : StartDe) as Komponente, {
    request: new Request(new URL(url(START_PFAD[sprache]), SITE_URL)),
  });
}

/**
 * The section as written out here: the operator's German text and its English translation. The points in the order the
 * operator set on 30 December 2026: the sharp edges first, then the long handle, then the narrow handle.
 */
const SOLL: Record<
  Sprache,
  { id: string; titel: string; satz: string; punkte: [string, string][]; link: { text: string; href: string } }
> = {
  de: {
    id: 'striker-hauptakteur',
    titel: 'Der Striker ist der Hauptakteur',
    satz: 'Für Funken, die auch zünden, kommt es nach meiner Erfahrung vor allem auf ihn an. Achte auf:',
    punkte: [
      ['mindestens zwei scharfe Kanten,', 'damit Links- und Rechtshänder ihn nutzen können'],
      ['einen ausreichend langen Griff,', 'damit du genug Druck aufbauen kannst'],
      [
        'einen Griff, der schmaler ist als die Schabkanten,',
        'damit du mit der längeren Fläche auch Zunder aufrauen kannst',
      ],
    ],
    link: { text: 'Striker für Feuerstahl: Worauf achten?', href: url('blog/striker-worauf-achten/') },
  },
  en: {
    id: 'striker-leading-role',
    titel: 'The striker plays the leading role',
    satz: 'In my experience, the striker matters most if you want sparks that actually light something. Look for:',
    punkte: [
      ['at least two sharp edges,', 'so both left- and right-handers can use it'],
      ['a handle that is long enough,', 'so you can apply enough pressure'],
      [
        'a handle that is narrower than the scraping edges,',
        'so you can also use the longer surface to roughen tinder',
      ],
    ],
    link: { text: 'Ferro rod striker: what to look for', href: url('en/blog/buying-a-striker/') },
  },
};
/** The German article the link stands for (English: its translation). */
const STRIKER_ARTIKEL = 'striker-worauf-achten';
const KNOPF = 'knopf knopf-zweit';

// --- HTML helpers ----------------------------------------------------------------------------------------------------

/**
 * Text of a piece of HTML as it reads: tags dropped without a space (so a missing space after </strong> shows), entities
 * decoded, a no-break space kept, other white space collapsed.
 */
const text = (html: string | undefined) =>
  entitaeten((html ?? '').replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;|&#xa0;/gi, '\u00a0'))
    .replace(/[ \t\r\n]+/g, ' ')
    .trim();
/** The same, each tag a space: for the text of several blocks. */
const blocktext = (html: string | undefined) => text((html ?? '').replace(/<[^>]*>/g, ' '));

/** The element that starts with the first match of `start` (an opening tag of `name`), up to its own closing tag. */
function element(html: string, start: RegExp, name: string): string | undefined {
  const m = start.exec(html);
  if (!m) return undefined;
  const re = new RegExp(`<(/?)${name}\\b[^>]*>`, 'gi');
  re.lastIndex = m.index;
  let tiefe = 0;
  for (let t = re.exec(html); t; t = re.exec(html)) {
    tiefe += t[1] ? -1 : 1;
    if (tiefe === 0) return html.slice(m.index, t.index + t[0].length);
  }
  return undefined;
}

/** All elements of a name whose opening tag matches `start` (not nested in each other). */
function elemente(html: string, start: RegExp, name: string): string[] {
  const funde: string[] = [];
  let rest = html;
  for (;;) {
    const teil = element(rest, start, name);
    if (teil === undefined) return funde;
    funde.push(teil);
    rest = rest.slice(rest.indexOf(teil) + teil.length);
  }
}

type Kind = { name: string; attr: Record<string, string>; html: string };
const LEER = /^(?:area|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i;

/** The top-level children of an element (its own tags stripped), and the text that stands loose between them. */
function kinder(el: string): { liste: Kind[]; lose: string } {
  const ohneKommentare = el.replace(/<!--[\s\S]*?-->/g, '');
  const kopf = /^<[a-z][a-z0-9]*\b(?:[^>"']|"[^"]*"|'[^']*')*>/i.exec(ohneKommentare);
  if (!kopf) throw new Error(`no element: ${el.slice(0, 60)}`);
  const innen = ohneKommentare.slice(kopf[0].length, ohneKommentare.lastIndexOf('</'));
  const liste: Kind[] = [];
  let lose = '';
  let tiefe = 0;
  let anfang = 0;
  let ende = 0;
  let oeffner = '';
  for (const m of innen.matchAll(/<(\/?)([a-z][a-z0-9]*)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)) {
    const [ganz, zu, name, attrs] = m;
    const bis = m.index + ganz.length;
    if (zu) {
      tiefe--;
      if (tiefe === 0) {
        const n = oeffner.toLowerCase();
        liste.push({ name: n, attr: tags(innen.slice(anfang), n)[0], html: innen.slice(anfang, bis) });
        ende = bis;
      }
      continue;
    }
    if (tiefe === 0) {
      lose += innen.slice(ende, m.index);
      anfang = m.index;
      oeffner = name;
    }
    if (LEER.test(name) || attrs.endsWith('/')) {
      if (tiefe === 0) {
        liste.push({ name: name.toLowerCase(), attr: tags(ganz, name)[0], html: ganz });
        ende = bis;
      }
      continue;
    }
    tiefe++;
  }
  lose += innen.slice(ende);
  return { liste, lose: text(lose) };
}

/** Links of a piece of HTML: class, href and text. */
const links = (html: string) =>
  [...html.matchAll(/<a\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/a>/g)].map(([, attrs, inhalt]) => {
    const a = tags(`<a${attrs}>`, 'a')[0];
    return { klasse: a.class ?? null, href: a.href ?? null, text: text(inhalt) };
  });

/** Headings of a piece of HTML in document order: level, id and text. */
const ueberschriften = (html: string) =>
  [...html.matchAll(/<h([1-6])\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/h\1>/g)].map(([, stufe, attrs, inhalt]) => ({
    stufe: Number(stufe),
    id: tags(`<h${stufe}${attrs}>`, `h${stufe}`)[0].id ?? null,
    text: blocktext(inhalt),
  }));

/** The section on a rendered start page and the parts around it. */
function lesen(html: string, sprache: Sprache) {
  const main = element(html, /<main\b[^>]*>/, 'main');
  expect(main, '<main>').toBeDefined();
  const abschnitte = elemente(main!, /<section\b[^>]*\bclass="[^"]*\bhauptakteur\b[^"]*"[^>]*>/, 'section');
  const startseite = element(main!, /<div\b[^>]*\bclass="startseite"[^>]*>/, 'div');
  expect(startseite, 'div.startseite').toBeDefined();
  const oben = kinder(startseite!).liste;
  const hero = oben.find((k) => k.name === 'section' && k.attr.class === 'hero');
  const nachHero = hero ? oben[oben.indexOf(hero) + 1] : undefined;
  return {
    main: main!,
    abschnitte,
    abschnitt: abschnitte[0] ?? '',
    hero: hero?.html ?? '',
    /** The children of div.startseite: tag and class. */
    oben: oben.map((k) => `${k.name}.${k.attr.class ?? ''}`),
    /** The children of the container right after the hero: tag and the id that names it. */
    nachHero: nachHero ? kinder(nachHero.html).liste.map((k) => `${k.name}#${k.attr['aria-labelledby'] ?? ''}`) : [],
    soll: SOLL[sprache],
  };
}

/** Checks the section against its text; `link` is the link it has to end with, or null for none. */
function pruefen(html: string, sprache: Sprache, link: { text: string; href: string } | null) {
  const l = lesen(html, sprache);
  const { soll, abschnitt } = l;
  expect(l.abschnitte, 'sections of class hauptakteur in <main>').toHaveLength(1);

  // Its own tag: the existing info box, named by its heading, nothing that hides it.
  const [kopf] = tags(abschnitt, 'section');
  expect(kopf, 'attributes of the section').toEqual({
    class: 'box box-info hauptakteur',
    'aria-labelledby': soll.id,
  });

  // Children in order, and no loose text between them.
  const { liste, lose } = kinder(abschnitt);
  expect(
    liste.map((k) => k.name),
    'children of the section',
  ).toEqual(link ? ['h2', 'p', 'ul', 'p'] : ['h2', 'p', 'ul']);
  expect(lose, 'text outside its children').toBe('');
  const [h2, satz, ul, linkAbsatz] = liste;

  // The heading: an H2 with the id the section is named by, the only heading in the section, its id once on the page.
  expect({ id: h2.attr.id, text: text(h2.html) }, 'the heading').toEqual({ id: soll.id, text: soll.titel });
  expect(ueberschriften(abschnitt), 'headings in the section').toEqual([{ stufe: 2, id: soll.id, text: soll.titel }]);
  expect(l.main.match(new RegExp(`\\bid="${soll.id}"`, 'g')), `id ${soll.id} on the page`).toHaveLength(1);

  // The sentence: one paragraph, no markup inside.
  expect(kinder(satz.html).liste, 'markup in the sentence').toEqual([]);
  expect(text(satz.html), 'the sentence').toBe(soll.satz);

  // The list: three points, each its strong part first and then the rest, nothing else.
  const punkte = kinder(ul.html);
  expect(punkte.lose, 'text in the list outside its points').toBe('');
  expect(
    punkte.liste.map((li) => {
      const innen = kinder(li.html);
      const strong = innen.liste[0];
      const roh = li.html.replace(/<!--[\s\S]*?-->/g, '');
      return {
        element: li.name,
        kinder: innen.liste.map((k) => k.name),
        // nothing before the strong part
        davor: text(roh.slice(0, roh.indexOf('<strong'))),
        fett: text(strong?.html),
        ganz: text(li.html),
      };
    }),
    'the points',
  ).toEqual(
    soll.punkte.map(([fett, rest]) => ({
      element: 'li',
      kinder: ['strong'],
      davor: '',
      fett,
      ganz: `${fett} ${rest}`,
    })),
  );

  // The link: alone in its paragraph, a secondary button.
  if (link) {
    expect(kinder(linkAbsatz.html), 'the paragraph of the link').toMatchObject({ lose: '' });
    expect(
      kinder(linkAbsatz.html).liste.map((k) => k.name),
      'children of the paragraph of the link',
    ).toEqual(['a']);
  }
  expect(links(abschnitt), 'links in the section').toEqual(link ? [{ klasse: KNOPF, ...link }] : []);

  // Nothing else: heading, sentence, points and link, in this order.
  expect(blocktext(abschnitt), 'the whole text of the section').toBe(
    [soll.titel, soll.satz, ...soll.punkte.map(([f, r]) => `${f} ${r}`), ...(link ? [link.text] : [])].join(' '),
  );
  // No image of its own, nothing collapsed or hidden in it.
  expect(abschnitt, 'images in the section').not.toMatch(/<(?:img|picture|svg|video|iframe|object|embed|canvas)\b/i);
  expect(abschnitt, 'collapsed or hidden parts').not.toMatch(
    /<details\b|<summary\b|<[^>]*\s(?:hidden|inert|aria-hidden)\b[^>]*>/i,
  );

  // Not inside a details element, not in the hero.
  for (const d of elemente(l.main, /<details\b[^>]*>/, 'details'))
    expect(d.includes(abschnitt), 'the section inside a details element').toBe(false);
  expect(l.hero, 'the hero').not.toContain('hauptakteur');
  expect(blocktext(l.hero), 'the hero').not.toContain(soll.titel);
  // Heading and sentence once on the page.
  const seitentext = blocktext(l.main);
  expect(seitentext.split(soll.titel).length - 1, 'the heading on the page').toBe(1);
  expect(seitentext.split(soll.satz).length - 1, 'the sentence on the page').toBe(1);

  // The headings of the page: the h1 first, never a level skipped, and the H2 of the section right after the last
  // heading of the hero.
  const alle = ueberschriften(l.main);
  expect(alle[0]?.stufe, 'first heading').toBe(1);
  expect(
    alle.filter((h, i) => i > 0 && h.stufe > alle[i - 1].stufe + 1),
    'headings that skip a level',
  ).toEqual([]);
  const imHero = ueberschriften(l.hero).length;
  expect(alle[imHero], 'the heading after those of the hero').toEqual({ stufe: 2, id: soll.id, text: soll.titel });
  return l;
}

// --- the tests -------------------------------------------------------------------------------------------------------

describe('„Der Striker ist der Hauptakteur“: right below the hero, before the proof strip, in both languages', () => {
  it.each(SPRACHEN)(
    '%s, real collections: the info box with its H2, the sentence, the three points and the button to the striker article, first in the container right after the hero, the proof strip right after it',
    async (sprache) => {
      const html = await startseite(sprache);
      const l = pruefen(html, sprache, SOLL[sprache].link);
      expect(l.oben.slice(0, 2), 'the hero, then the container').toEqual(['section.hero', 'div.container']);
      expect(l.nachHero.slice(0, 3), 'first children of the container after the hero').toEqual([
        `section#${SOLL[sprache].id}`,
        'section#nachweis-titel',
        'aside#sicherheit-zuerst',
      ]);
    },
  );

  it('English, real collections: the link text is the title of the published translation of the striker article (read from its file), and the link leads to it', () => {
    const uebersetzung = sammlungAusDateien('blog-en').find(
      (a) => a.data.original === STRIKER_ARTIKEL && !a.data.draft,
    );
    expect(uebersetzung, 'published translation of the striker article').toBeDefined();
    expect({ text: uebersetzung!.data.title, href: url(`en/blog/${uebersetzung!.id}/`) }).toEqual(SOLL.en.link);
  });

  it.each(SPRACHEN)(
    '%s without measured products (no proof strip): the section stands all the same, the safety note right after it',
    async (sprache) => {
      stand.produkte = [];
      const html = await startseite(sprache);
      const l = pruefen(html, sprache, SOLL[sprache].link);
      expect(l.nachHero.slice(0, 2)).toEqual([`section#${SOLL[sprache].id}`, 'aside#sicherheit-zuerst']);
    },
  );

  it('German, real collections: the link text is the title of the striker article (read from its file), and the link leads to it', () => {
    const artikel = sammlungAusDateien('blog').find((a) => a.id === STRIKER_ARTIKEL);
    expect(artikel, 'the German striker article').toBeDefined();
    expect({ text: artikel!.data.title, href: url(`blog/${artikel!.id}/`) }).toEqual(SOLL.de.link);
  });

  it('German: the link to the striker article stands whatever the collections hold (the page does not look it up)', async () => {
    stand.ersetzt = { blog: [], 'blog-en': [] };
    pruefen(await startseite('de'), 'de', SOLL.de.link);
  });
});

/** An entry as getCollection gives it: the data through the schema of the collection. */
function eintrag<S extends Name>(
  name: S,
  id: string,
  daten: { pubDate: string; title?: string; draft?: boolean; original?: string },
): S extends 'blog' ? Artikel : ArtikelEn {
  const schema = collections[name].schema as unknown as { parse: (wert: unknown) => unknown };
  return {
    id,
    collection: name,
    body: 'Ein Absatz.',
    filePath: `src/content/${name}/${id}.md`,
    data: schema.parse({
      title: `Synthetischer Artikel ${id}`,
      description: 'Ein synthetischer Artikel für den Test des Striker-Abschnitts der Startseite, lang genug.',
      stand: '2026-11-01',
      themen: ['striker'],
      zielgruppen: ['einsteiger'],
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/quelle/', abgerufen: '2026-11-01' }],
      ...daten,
    }),
  } as unknown as S extends 'blog' ? Artikel : ArtikelEn;
}

const DEUTSCH = [
  eintrag('blog', STRIKER_ARTIKEL, { pubDate: '2026-11-10' }),
  eintrag('blog', 'feuerstahl-benutzen', { pubDate: '2026-11-20' }),
  eintrag('blog', 'anderer-artikel', { pubDate: '2026-11-05' }),
];
/** A translation of another article, newer than that of the striker article, so the date cannot stand in for the rule. */
const ANDERE_EN = eintrag('blog-en', 'using-it', {
  pubDate: '2026-12-09',
  original: 'feuerstahl-benutzen',
  title: 'Using it: a guide',
});

describe('English: the link only to the published translation of the striker article, its title as the link text', () => {
  it('translated with a slug and title of its own: the link to it, the title with the unit kept to its number', async () => {
    stand.ersetzt = {
      blog: DEUTSCH,
      'blog-en': [
        ANDERE_EN,
        eintrag('blog-en', 'choosing-a-striker', {
          pubDate: '2026-12-01',
          original: STRIKER_ARTIKEL,
          title: 'Choosing a striker: edges of 2 cm and more',
        }),
      ],
    };
    pruefen(await startseite('en'), 'en', {
      text: 'Choosing a striker: edges of 2\u00a0cm and more',
      href: url('en/blog/choosing-a-striker/'),
    });
  });

  it.each([
    [
      'the translation only as a draft',
      [
        ANDERE_EN,
        eintrag('blog-en', 'choosing-a-striker', { pubDate: '2026-12-01', original: STRIKER_ARTIKEL, draft: true }),
      ],
    ],
    // An English article whose own slug is that of the German striker article, but which translates another one.
    [
      'no translation, a slug that only looks like it',
      [eintrag('blog-en', STRIKER_ARTIKEL, { pubDate: '2026-12-02', original: 'anderer-artikel' })],
    ],
    ['no English article at all', []],
  ])('%s: heading, sentence and points without the link, and no link to a German page', async (_, englisch) => {
    stand.ersetzt = { blog: DEUTSCH, 'blog-en': englisch };
    const html = await startseite('en');
    const l = pruefen(html, 'en', null);
    expect(l.abschnitt).not.toMatch(/href="[^"]*striker-worauf-achten/);
  });
});

// --- source ----------------------------------------------------------------------------------------------------------

const QUELLE = {
  de: readFileSync(new URL('../../src/pages/index.astro', import.meta.url), 'utf8'),
  en: readFileSync(new URL('../../src/pages/en/index.astro', import.meta.url), 'utf8'),
};
const CSS = readFileSync(new URL('../../src/styles/global.css', import.meta.url), 'utf8');

describe('source: the operator’s marker and no colour or image of its own', () => {
  it('the German section has the marker of the operator’s text with the date of his approval right above it; the English one names its German original', () => {
    const vor = (quelle: string) => {
      const an = quelle.indexOf('<section class="box box-info hauptakteur"');
      expect(an, 'opening tag of the section').toBeGreaterThan(0);
      return quelle.slice(0, an).trimEnd().split('\n').at(-1)!.trim();
    };
    expect(vor(QUELLE.de)).toMatch(/^\{\/\* TEXT VOM BETREIBER \(freigegeben am 2026-12-30\)[^*]*\*\/\}$/);
    expect(vor(QUELLE.en)).toMatch(
      /^\{\/\*[^*]*German original: TEXT VOM BETREIBER, freigegeben am 2026-12-30[^*]*\*\/\}$/,
    );
  });

  it('the rules of global.css that name .hauptakteur set no colour, background, image, font or shadow of their own', () => {
    const ohneKommentare = CSS.replace(/\/\*[\s\S]*?\*\//g, '');
    const regeln = [...ohneKommentare.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter(([, selektor]) => /\.hauptakteur\b/.test(selektor))
      .map(([, selektor, inhalt]) => ({ selektor: selektor.trim(), inhalt: inhalt.trim() }));
    expect(regeln.length, 'rules for .hauptakteur').toBeGreaterThan(0);
    for (const r of regeln) {
      expect(r.inhalt, r.selektor).not.toMatch(
        /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|oklch\(|oklab\(|lab\(|lch\(|color-mix\(/i,
      );
      expect(r.inhalt, r.selektor).not.toMatch(
        /(?:^|;)\s*(?:color|background[\w-]*|border[\w-]*|outline[\w-]*|box-shadow|text-shadow|filter|font-family|font|fill|stroke)\s*:/i,
      );
      expect(r.inhalt, r.selektor).not.toMatch(/url\(|image-set\(|gradient\(/i);
    }
  });
});
