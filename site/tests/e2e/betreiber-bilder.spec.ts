// The operator's pictures of 23 December 2026 in the browser, where the other specs do not look:
// (1) „Dein Feuerstahl-Set“ and "Your ferro rod set" (both FunkenSet.astro since 27 December 2026): heading, then the
//     lines striker, cord, rod in this order (the operator's order of 29 December 2026, before rod, cord, striker),
//     each its word, its question and its target as before. The striker leads to the section on choosing it in the
//     striker article of the language, to the point on the handle there. Cord and rod lead to the buying guide of the
//     language until their articles of their own are published (German verbindung-shockcord-worauf-achten and
//     feuerstahl-stablaenge, English paracord-or-shock-cord and ferro-rod-length, the translations of those two; then to
//     that article, its h1 its title): the cord to the point „Verbindung:“ / "Tether:" in the list of what you need
//     besides the rod (an empty span with the anchor at the start of that point, the only element with that id), the rod
//     to the section on buying. Read from the delivered HTML; that the set switches to an article once it is published,
//     and the label of its drawing: tests/unit/funken-set.test.ts; where the three parts lie in the drawing:
//     funken-set.spec.ts.
// (2) The three boxes, the card on „Über mich“ / "About me" (section.steckbrief), the set on the start pages
//     (section.dein-set) and „Wie viel Stab bleibt übrig?“ on the calculators pages (div.stab-uebrig), at 320 px with
//     larger type (browser font size 24 px, and 32 px as with 200 % text zoom): nothing inside a box reaches past its
//     inner edge (ueberlauf.ts, the box as a frame), apart from the list items of the two numbers on the card, which
//     reach into its padding on purpose so that their dividing line is cut off at the start of a row. On the card that
//     line shows only between two numbers side by side, never at the start of a row. Whether the page scrolls sideways,
//     reaches outside the viewport or cuts text off is checked for every page by schriftgroesse-alle-seiten.spec.ts
//     (320 and 360 px, 24 px) and seiten.spec.ts (360 px light, 1280 px dark, with axe in both colour schemes), so not
//     here.
// (3) The card on a phone (390 × 844, default type), German and English, laid out like the operator's picture without
//     its drawing (decision of 23 December 2026): the line above the name in capitals (CSS), the logo at the right
//     beside the name, below them a line across the whole width of the card (the lower border of the head; the drawing
//     separated head and text before), then heading, text, the line of the courses and the two numbers side by side
//     with the line between them. No image in the card, neither as an element nor as a background apart from the logo
//     (the drawing stands on the page once, as the band below the lead: ueber-mich-kontakt.test.ts). The whole card fits
//     into the screen of the phone, so it can be seen at once. The logo is the light file in the light colour scheme
//     and the dark one in the dark scheme, and the line between head and text has a colour of its own against the card
//     in both (emulated on the same page load).
// (4) The chart „Wie lang ist der Griff?“ / "How long is the handle?" in the buying article: at 320 px its smallest text
//     is drawn at least 12 px high (the image scales the SVG down), and in the SVG itself no text runs past the card it
//     draws or into the value of its row, in the fonts of the system and with each fallback font forced (an SVG in an
//     <img> cannot load the page font). With FONTCONFIG_FILE pointing to DejaVu Sans as system-ui this is the font of the
//     CI.
// Values, dates and texts of the boxes against the data: tests/unit/betreiber-grafiken.test.ts and
// ueber-mich-kontakt.test.ts; the order around the photo on the start pages: hero-wortlaut.spec.ts; the animation of
// the set and its links by tap, by keyboard and without JavaScript: funken-set.spec.ts.
// (2), (3) and (4) set the viewport and measure layout only, so they run in one project (projekte.ts); (1) loads no page.
import { expect, test, type Page } from '@playwright/test';
import { artikelPfad, veroeffentlichte } from './artikelquellen';
import { WORTLAUT_SCHRIFTEN } from './hero-funken';
import { STARTSEITEN, type Sprache } from './hilfen';
import { NUR_MOBIL_HELL, SCHMAL_GROSS } from './projekte';
import { browserSchrift, GROSSE_WURZEL, DOPPELTE_WURZEL, laden } from './schriftgroesse';
import { seitenlage } from './ueberlauf';

const SPRACHEN: Sprache[] = ['de', 'en'];
const entitaeten = (s: string) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
const text = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .replace(/ (?=[.,?:])/g, '')
    .trim();

// --- (1) The links of „Dein Feuerstahl-Set“ ---------------------------------------------------------------------------

/**
 * Where the set answers a line by an article of its own once that is published, and until then in the buying guide of
 * its language: a section (the h2 with the anchor and this heading), or a point of a list in a section (the anchor on
 * an empty span at the start of the point, its bold word this, in the section with that heading).
 */
type Thema = {
  /** Id of the article of its own: the German slug, or the slug FunkenSet.astro links for the English translation. */
  slug: string;
  /** English only: the German article that translation translates (its `original`). */
  original?: string;
  anker: string;
  ueberschrift: string;
  punkt?: string;
};

const SET: Record<
  Sprache,
  {
    titel: string;
    /** Word and question of each line, in order: striker, cord, rod. */
    zeilen: [string, string][];
    /** The buying guide of the language. */
    ratgeber: string;
    /** Cord and rod. */
    themen: [Thema, Thema];
    /** The striker article (published in both languages) and the point on the handle in the section on choosing. */
    striker: { original: string; anker: string; ueberschrift: string; punkt: string };
  }
> = {
  de: {
    titel: 'Dein Feuerstahl-Set',
    zeilen: [
      ['Striker', 'Welcher Schaber passt zu dir?'],
      ['Schnur', 'Wozu dient die Schnur?'],
      ['Stab', 'Wie wichtig sind Länge und Dicke?'],
    ],
    ratgeber: 'blog/feuerstahl-worauf-achten/',
    themen: [
      {
        slug: 'verbindung-shockcord-worauf-achten',
        anker: 'verbindung',
        ueberschrift: 'Was brauchst du außer dem Stab?',
        punkt: 'Verbindung:',
      },
      {
        slug: 'feuerstahl-stablaenge',
        anker: 'worauf-solltest-du-beim-kauf-achten',
        ueberschrift: 'Worauf solltest du beim Kauf achten?',
      },
    ],
    striker: {
      original: 'striker-worauf-achten',
      anker: 'worauf-solltest-du-bei-der-auswahl-deines-strikers-achten',
      ueberschrift: 'Worauf solltest du bei der Auswahl deines Strikers achten?',
      punkt: 'Grifflänge.',
    },
  },
  en: {
    titel: 'Your ferro rod set',
    zeilen: [
      ['Striker', 'Which scraper suits you?'],
      ['Cord', 'What is the cord for?'],
      ['Rod', 'How much do length and thickness matter?'],
    ],
    ratgeber: 'en/blog/buying-a-ferro-rod/',
    themen: [
      {
        slug: 'paracord-or-shock-cord',
        original: 'verbindung-shockcord-worauf-achten',
        anker: 'tether',
        ueberschrift: 'What do you need besides the rod?',
        punkt: 'Tether:',
      },
      {
        slug: 'ferro-rod-length',
        original: 'feuerstahl-stablaenge',
        anker: 'what-should-you-look-for-when-buying',
        ueberschrift: 'What should you look for when buying?',
      },
    ],
    striker: {
      original: 'striker-worauf-achten',
      anker: 'what-should-you-look-for-when-choosing-your-striker',
      ueberschrift: 'What should you look for when choosing your striker?',
      punkt: 'Handle length.',
    },
  },
};

/** The published article of its own of a line in the language, if any (German by its slug, English by `original`). */
function eigenerArtikel(sprache: Sprache, { slug, original }: Thema) {
  const beitrag =
    sprache === 'de'
      ? veroeffentlichte('de').find(({ id }) => id === slug)
      : veroeffentlichte('en').find((a) => a.id === slug || a.daten.original === original);
  // The set finds the English article by its slug: a translation published under another one, or another article
  // under that slug, would not be linked as its line promises.
  if (beitrag && sprache === 'en')
    expect([beitrag.id, beitrag.daten.original], `the English article of ${slug}: slug and original`).toEqual([
      slug,
      original,
    ]);
  return beitrag;
}

test.describe(
  '„Dein Feuerstahl-Set“: the three lines lead where the site answers them',
  { tag: NUR_MOBIL_HELL },
  () => {
    for (const sprache of SPRACHEN) {
      test(`${sprache}: set links and their destination headings`, async ({ request, baseURL }) => {
        const soll = SET[sprache];
        const startseite = await request.get(STARTSEITEN[sprache]);
        const html = await startseite.text();
        const set = /<section class="dein-set"[^>]*>([\s\S]*?)<\/section>/.exec(html)?.[1] ?? '';
        expect(text(/<h2\b[^>]*>([\s\S]*?)<\/h2>/.exec(set)?.[1] ?? ''), 'heading').toBe(soll.titel);
        const zeilen = [...set.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(([, li]) => ({
          teil: text(/<strong\b[^>]*>([\s\S]*?)<\/strong>/.exec(li)?.[1] ?? ''),
          frage: text(li.replace(/<strong\b[^>]*>[\s\S]*?<\/strong>/, '')),
          ziel: /<a\b[^>]*\shref="([^"]*)"/.exec(li)?.[1],
        }));
        // The striker article of the language: the German one, or its published translation.
        const strikerArtikel = veroeffentlichte(sprache).find((a) =>
          sprache === 'de' ? a.id === soll.striker.original : a.daten.original === soll.striker.original,
        );
        expect(strikerArtikel, `the published striker article (${sprache})`).toBeDefined();
        const artikel = artikelPfad(strikerArtikel!);
        const themen = soll.themen.map((thema) => {
          const beitrag = eigenerArtikel(sprache, thema);
          return beitrag
            ? { pfad: artikelPfad(beitrag), anker: undefined, ueberschrift: beitrag.daten.title, punkt: undefined }
            : { pfad: soll.ratgeber, anker: thema.anker, ueberschrift: thema.ueberschrift, punkt: thema.punkt };
        });
        // In the order of the lines: the striker, then cord and rod.
        const ziele = [
          `${artikel}#${soll.striker.anker}`,
          ...themen.map(({ pfad, anker }) => pfad + (anker ? '#' + anker : '')),
        ];
        const basis = baseURL!.replace(/\/?$/, '/');
        expect(
          zeilen.map(({ teil, frage, ziel }) => [teil, frage, ziel && new URL(ziel, startseite.url()).href]),
        ).toEqual(soll.zeilen.map(([teil, frage], i) => [teil, frage, new URL(ziele[i], basis).href]));

        // Each target: the page answers, and the element of the anchor is what the line promises.
        const seite = async (pfad: string) => {
          const antwort = await request.get(pfad);
          expect(antwort.status(), `/${pfad}`).toBe(200);
          return antwort.text();
        };
        for (const { pfad, anker, ueberschrift, punkt } of themen) {
          const html = await seite(pfad);
          if (!anker) {
            expect(text(/<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? ''), pfad).toBe(ueberschrift);
            continue;
          }
          expect(
            html.match(new RegExp(`\\sid="${anker}"`, 'g')) ?? [],
            `elements with the id ${anker} on /${pfad}`,
          ).toHaveLength(1);
          if (!punkt) {
            const ueberschriftHtml = new RegExp(`<h2\\b[^>]*\\sid="${anker}"[^>]*>([\\s\\S]*?)</h2>`).exec(html)?.[1];
            expect(text(ueberschriftHtml ?? ''), `${pfad}#${anker}`).toBe(ueberschrift);
            continue;
          }
          // The point: the anchor on an empty span at its very start, then its bold word; in the section of the heading.
          const anfang = new RegExp(
            `<li\\b[^>]*>\\s*(?:<p>\\s*)?<span id="${anker}"></span>\\s*<strong>([\\s\\S]*?)</strong>`,
          );
          const abschnitte = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2\b|$)/g)];
          expect(
            abschnitte
              .filter(([, , inhalt]) => new RegExp(`\\sid="${anker}"`).test(inhalt))
              .map(([, kopf, inhalt]) => ({ abschnitt: text(kopf), punkt: text(anfang.exec(inhalt)?.[1] ?? '') })),
            `${pfad}#${anker}: the section it is in, and the point it starts`,
          ).toEqual([{ abschnitt: ueberschrift, punkt }]);
        }
        const a = await seite(artikel);
        const h2 = new RegExp(`<h2 id="${soll.striker.anker}">([\\s\\S]*?)</h2>([\\s\\S]*?)<h2\\b`).exec(a);
        expect(text(h2?.[1] ?? ''), 'heading of the striker article').toBe(soll.striker.ueberschrift);
        expect(
          [...(h2?.[2] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)]
            .map((m) => text(m[1]))
            .filter((p) => p.startsWith(soll.striker.punkt)),
          'the point on the handle in that section',
        ).toHaveLength(1);
      });
    }
  },
);

// --- (2) The boxes at 320 px with larger type ---------------------------------------------------------------------------

const BOXEN = [
  { pfad: 'ueber-mich/', box: 'section.steckbrief' },
  { pfad: 'en/about/', box: 'section.steckbrief' },
  { pfad: STARTSEITEN.de, box: 'section.dein-set' },
  { pfad: STARTSEITEN.en, box: 'section.dein-set' },
  { pfad: 'rechner/', box: 'div.stab-uebrig' },
  { pfad: 'en/calculators/', box: 'div.stab-uebrig' },
];
const GROSS = [browserSchrift(GROSSE_WURZEL), browserSchrift(DOPPELTE_WURZEL, ' (200 % text zoom)')];
/** The list items of the two numbers on the card: they reach into its padding on purpose (their dividing line). */
const ZAHLEN_LI = /^<li> in <ul class="steckbrief-zahlen">/;

/** On the card: per number its row (top) and whether its dividing line lies inside the list (visible) or left of it. */
const trennlinien = (page: Page) =>
  page.locator('.steckbrief-zahlen').evaluate((ul) => {
    const links = ul.getBoundingClientRect().left;
    return [...ul.children].map((li) => {
      const r = li.getBoundingClientRect();
      return { oben: Math.round(r.top), linie: r.left + parseFloat(getComputedStyle(li).borderLeftWidth) / 2 > links };
    });
  });

/** What the dividing lines should be: visible exactly on a number that is not the first of its row. */
const trennSoll = (zahlen: { oben: number }[]) =>
  zahlen.map((z, i) => ({ oben: z.oben, linie: i > 0 && zahlen[i - 1].oben === z.oben }));

test.describe('the boxes of the pictures at 320 px with larger type', SCHMAL_GROSS, () => {
  for (const { pfad, box } of BOXEN) {
    test(`/${pfad}: nothing in ${box} past its inner edge`, async ({ page }) => {
      for (const schrift of GROSS) {
        await laden(page, schrift, { pfad, breite: 320 });
        const wann = `with ${schrift.name}`;
        const l = await page.evaluate(seitenlage, { rahmen: box });
        // Control: the viewport has the width and the type the size of this case.
        expect([l.viewport, l.wurzel], `viewport and root font size ${wann}`).toEqual([320, schrift.wurzel]);
        expect(l.rahmen, `${box} measured ${wann}`).toHaveLength(1);
        expect(
          l.rahmen[0].ueberRand.filter((f) => !ZAHLEN_LI.test(f)),
          `past the inner edge of ${box} ${wann}`,
        ).toEqual([]);
        if (box === 'section.steckbrief') {
          const zahlen = await trennlinien(page);
          expect(zahlen, `dividing lines of the numbers ${wann}`).toEqual(trennSoll(zahlen));
        }
      }
    });
  }
});

// --- (3) The card on a phone -------------------------------------------------------------------------------------------

const KARTE: Record<Sprache, { pfad: string; hinter: string }> = {
  de: { pfad: 'ueber-mich/', hinter: 'HINTER FUNKEN & STAHL' },
  en: { pfad: 'en/about/', hinter: 'BEHIND SPARKS & STEEL' },
};

test.describe('the card on „Über mich“ on a phone', { tag: NUR_MOBIL_HELL }, () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const sprache of SPRACHEN) {
    test(`${sprache}: laid out like the operator’s picture without the drawing, on one screen, logo and line in the colour scheme`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: 'light' });
      await page.goto(KARTE[sprache].pfad);
      await page.evaluate(() => document.fonts.ready);
      const karte = page.locator('section.steckbrief');
      const lage = await karte.evaluate((k) => {
        const kasten = (sel: string) => {
          const r = (sel === ':scope' ? k : k.querySelector(sel)!).getBoundingClientRect();
          return { links: r.left, rechts: r.right, oben: r.top, unten: r.bottom, breite: r.width };
        };
        const name = k.querySelector('.steckbrief-name')!;
        const bereich = document.createRange();
        bereich.selectNodeContents(name);
        const zeilen = [...bereich.getClientRects()];
        const stil = getComputedStyle(k);
        const kopf = getComputedStyle(k.querySelector('.steckbrief-kopf')!);
        return {
          karte: kasten(':scope'),
          bildschirm: window.innerHeight,
          innen: k.clientWidth,
          rand: parseFloat(stil.borderLeftWidth),
          hinter: {
            ...kasten('.steckbrief-hinter'),
            text: (k.querySelector('.steckbrief-hinter') as HTMLElement).innerText,
          },
          name: {
            ...kasten('.steckbrief-name'),
            textRechts: Math.max(...zeilen.map((z) => z.right)),
            zeilen: zeilen.length,
          },
          logo: kasten('.steckbrief-logo'),
          kopf: {
            ...kasten('.steckbrief-kopf'),
            linie: [kopf.borderBottomStyle, parseFloat(kopf.borderBottomWidth)] as [string, number],
          },
          // images in the card: elements, and backgrounds of anything but the logo
          bilder: [k, ...k.querySelectorAll('*')]
            .filter(
              (el) =>
                el.matches('img, picture, svg, canvas, video, object, embed, iframe') ||
                (!el.matches('.steckbrief-logo') && getComputedStyle(el).backgroundImage !== 'none'),
            )
            .map((el) => el.outerHTML.slice(0, 80)),
          h2: kasten('h2'),
          absatz: kasten('.steckbrief-text > p:not(.steckbrief-kurse)'),
          kurse: {
            ...kasten('.steckbrief-kurse'),
            linie: getComputedStyle(k.querySelector('.steckbrief-kurse')!).borderTopStyle,
          },
          zahlen: kasten('.steckbrief-zahlen'),
        };
      });
      const { karte: k } = lage;
      expect(lage.hinter.text, 'the line above the name, in capitals').toBe(KARTE[sprache].hinter);
      expect(lage.hinter.unten, 'that line above the name').toBeLessThanOrEqual(lage.name.oben + 0.5);
      expect(lage.name.zeilen, 'lines of the name').toBe(1);
      expect(lage.bilder, 'images in the card').toEqual([]);
      // the line between head and text: solid, across the whole card inside its border
      const [linienStil, linienBreite] = lage.kopf.linie;
      expect(linienStil, 'line below the head').toBe('solid');
      expect(linienBreite, 'width of that line (px)').toBeGreaterThanOrEqual(1);
      expect([lage.kopf.links, lage.kopf.breite], 'the line inside the border of the card').toEqual([
        k.links + lage.rand,
        lage.innen,
      ]);
      const linie = { oben: lage.kopf.unten - linienBreite, unten: lage.kopf.unten };
      // the logo at the right beside the name, in the head above the line
      expect(lage.logo.links, 'logo right of the name').toBeGreaterThanOrEqual(lage.name.textRechts);
      expect(k.rechts - lage.logo.rechts, 'logo at the right edge (px)').toBeLessThanOrEqual(17);
      expect(lage.logo.breite, 'logo width').toBeGreaterThan(0);
      expect(lage.logo.unten, 'logo above the line').toBeLessThanOrEqual(linie.oben + 0.5);
      expect(lage.logo.oben, 'logo in the head').toBeLessThan(lage.name.unten);
      // top to bottom: name, the line, heading, text, courses with their line, the numbers
      const reihe = [lage.name, linie, lage.h2, lage.absatz, lage.kurse, lage.zahlen];
      for (const [i, teil] of reihe.entries())
        if (i > 0) expect(teil.oben, `part ${i + 1} below part ${i}`).toBeGreaterThanOrEqual(reihe[i - 1].unten - 0.5);
      expect(lage.kurse.linie, 'line above the courses').toBe('solid');
      const zahlen = await trennlinien(page);
      expect(
        zahlen.map((z) => z.oben),
        'the two numbers side by side',
      ).toEqual([zahlen[0].oben, zahlen[0].oben]);
      expect(
        zahlen.map((z) => z.linie),
        'the line only between them',
      ).toEqual([false, true]);
      // the whole card can be seen at once on the phone
      expect(k.unten - k.oben, 'height of the card (px)').toBeLessThanOrEqual(lage.bildschirm);
      // in the colour scheme: the light logo file, then the dark one; the line between head and text in a colour
      // other than the card behind it
      const farben = () =>
        karte.evaluate((k) => ({
          logo: getComputedStyle(k.querySelector('.steckbrief-logo')!).backgroundImage,
          linie: getComputedStyle(k.querySelector('.steckbrief-kopf')!).borderBottomColor,
          karte: getComputedStyle(k).backgroundColor,
        }));
      const hell = await farben();
      expect(hell.logo, 'logo, light').toMatch(/\/logo-hell\.[^/]*svg/);
      expect(hell.linie, `line below the head, light (card ${hell.karte})`).not.toBe(hell.karte);
      await page.emulateMedia({ colorScheme: 'dark' });
      const dunkel = await farben();
      expect(dunkel.logo, 'logo, dark').toMatch(/\/logo-dunkel\.[^/]*svg/);
      expect(dunkel.linie, `line below the head, dark (card ${dunkel.karte})`).not.toBe(dunkel.karte);
    });
  }
});

// --- (4) The chart in the buying article --------------------------------------------------------------------------------

const KAUF: Record<Sprache, string> = { de: 'feuerstahl-worauf-achten', en: 'buying-a-ferro-rod' };
/** Smallest height in px of the text of the chart at 320 px. */
const MIN_PX = 12;
/** Room in the units of the SVG kept between a name and the value of its row. */
const ABSTAND = 4;

test.describe('the chart „Wie lang ist der Griff?“ in the buying article', { tag: NUR_MOBIL_HELL }, () => {
  test.use({ viewport: { width: 320, height: 800 } });

  for (const sprache of SPRACHEN) {
    test(`${sprache}: readable at 320 px, and no text past the card or into a value, in every fallback font`, async ({
      page,
    }) => {
      const artikel = veroeffentlichte(sprache).find((a) => a.id === KAUF[sprache] || a.daten.original === KAUF.de);
      expect(artikel, KAUF[sprache]).toBeDefined();
      await page.goto(artikelPfad(artikel!));
      const img = page.locator('img[src*="striker-griff-auswahl"]');
      await expect(img).toHaveCount(1);
      const { breite, adresse } = await img.evaluate((el: HTMLImageElement) => ({
        breite: el.getBoundingClientRect().width,
        adresse: el.currentSrc || el.src,
      }));

      // The SVG as a document of its own: its texts measured in its own units, with each font.
      await page.goto(adresse);
      const messen = (schrift: string | null) =>
        page.evaluate(
          async ({ schrift, ABSTAND }) => {
            const svg = document.documentElement as unknown as SVGSVGElement;
            let stil: Element | null = null;
            if (schrift) {
              stil = document.createElementNS('http://www.w3.org/2000/svg', 'style');
              stil.textContent = `text, tspan { font-family: '${schrift}' !important }`;
              svg.appendChild(stil);
            }
            await document.fonts.ready;
            const flaeche = svg.querySelector<SVGRectElement>('rect.flaeche')!.getBBox();
            const links = flaeche.x + 8;
            const rechts = flaeche.x + flaeche.width - 8;
            const fehler: string[] = [];
            const texte = [...svg.querySelectorAll('text')];
            let kleinste = Infinity;
            for (const [i, t] of texte.entries()) {
              kleinste = Math.min(kleinste, parseFloat(getComputedStyle(t).fontSize));
              const teile = t.querySelector('tspan') ? [...t.querySelectorAll('tspan')] : [t];
              for (const teil of teile) {
                const b = (teil as SVGGraphicsElement).getBBox();
                const was = `${t.getAttribute('class')} „${teil.textContent}“ ${b.x.toFixed(1)} to ${(b.x + b.width).toFixed(1)}`;
                if (b.x < links - 0.01 || b.x + b.width > rechts + 0.01)
                  fehler.push(`${was}, room ${links.toFixed(1)} to ${rechts.toFixed(1)}`);
              }
              const wert = texte[i + 1];
              if (t.classList.contains('name') && wert?.classList.contains('wert')) {
                const [n, w] = [t.getBBox(), wert.getBBox()];
                if (n.x + n.width > w.x - ABSTAND)
                  fehler.push(
                    `name „${t.textContent}“ ends at ${(n.x + n.width).toFixed(1)}, value „${wert.textContent}“ starts at ${w.x.toFixed(1)}`,
                  );
              }
            }
            stil?.remove();
            return { fehler, kleinste, breite: svg.viewBox.baseVal.width, texte: texte.length };
          },
          { schrift, ABSTAND },
        );

      const gemessen = await messen(null);
      expect(gemessen.texte, 'texts in the chart').toBeGreaterThan(5);
      const wirksam = (gemessen.kleinste * breite) / gemessen.breite;
      expect(
        wirksam,
        `smallest text at 320 px: ${gemessen.kleinste} of ${gemessen.breite} units at ${breite} px`,
      ).toBeGreaterThanOrEqual(MIN_PX);
      expect(gemessen.fehler, 'in the fonts of the system').toEqual([]);
      for (const schrift of WORTLAUT_SCHRIFTEN) expect((await messen(schrift)).fehler, schrift).toEqual([]);
    });
  }
});
