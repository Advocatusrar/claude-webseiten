// The operator's own measurements of dimensions (docs/spec-daten.md) on the delivered site; the values, headings,
// markings and wording of the two comparison pages are checked from the source in tests/unit/messdaten.test.ts.
//
// - Nothing the site delivers (every page, the 404 page, the Markdown versions, llms.txt, RSS, sitemaps, scripts,
//   styles) carries the internal provenance of the measurement file: program names (Notion), photo names (IMG_0824),
//   the file's own labels ("Datenbasis", "Legende, Datenstand", "laut Notiz", "laut Rangliste"), spreadsheet names
//   (.xlsx) or the key herkunft_intern. The product files keep it for traceability only. And no page has a schema.org
//   Product or Review for a product with measurements alone: only a product with a test of its own (`eigenerTest` in
//   src/content/produkte, none on 11 December 2026) may have one. Nor does any delivered text say that the ignition
//   tests are not published yet (operator's decision of 17 December 2026; the patterns, and the branches the real data
//   do not show: tests/e2e/zuendtest-stand.ts, tests/unit/zuendtest-stand.test.ts). Runs against the delivered site
//   (astro preview, in the CI the Docker image), because "npm test" runs the unit tests before the build. One project:
//   what the server delivers does not depend on viewport or colour scheme.
// - On a small screen (mobil-hell, 360 px, default font size) the table of the sets of each comparison page is stacked:
//   header row hidden, every body cell of a set row a block that shows its column name in front of the value (data-label,
//   through ::before in global.css), so the mark "berechnet" / "calculated" of a calculated column stays visible without
//   the header row; no table scrolls sideways. The row under each set holds the details element "Alle Maße", a cell
//   without a column name. The decorative bar of the usable share (one per set, for its rod) is drawn: visible, inside its cell, the overall length of the longest rod across the whole bar, the usable part
//   in another colour on top and never longer than the overall length; its widths on the scale are checked from the
//   source in the unit test. The unit of the stacked view (data-einheit, ::after in global.css) follows every value
//   that is a number, once, and nothing else (not "keine Schnur", not the share), and no cell text has one; a screen
//   reader gets short name, value, unit, then the share (accessibility tree, generated content included). The share is
//   its figure, then the bar, on one line in one inline-flex box, behind or below the value. Every "Alle Maße" is
//   closed as delivered, nothing of its blocks shown; Enter on the first summary opens it alone and shows its four
//   blocks, named by their titles (the fourth, "Eignung" / "Suitability", holds the ratings for children and
//   left-handers; its values are checked in the unit test); "Begriffe erklärt" is closed too, the space key shows all its
//   terms. Then the same page widened to 1280 px (the table of wide screens; measured here, not again in desktop-dunkel):
//   no unit after any value, each column head with its unit once, the share still figure then bar, and the block
//   "Eignung" of the open "Alle Maße" in a row of its own below the three blocks of values, across the whole grid. At twice the size with every block
//   open (tabellen-schriftgroesse.spec.ts, also: nothing in an open "Alle Maße" past its edge or cut off), page
//   overflow and focusable scroll areas at 320 and 360 px (schriftgroesse-alle-seiten.spec.ts) and axe
//   (seiten.spec.ts) these tables are checked with all others. One page load per page; the keyboard, not a click,
//   opens the blocks (a click waits for the smooth scroll of the page).
// - The marks of a value that rests on something else, in the same page load: "aus Foto" / "from photo" after the
//   diameter of a rod measured from a photo, "Annahme" / "assumption" after the free cord length of a set whose striker
//   extension is an assumption (striker_verlaengerung_annahme), exactly in the cells the product files say (five) and
//   in no other; shown, inside the cell, never broken (its text on exactly one line). Stacked: after the value and its
//   unit, with a gap, or, where it does not fit there, as a whole on the next line, starting at the left edge of the
//   content of the cell (where the label of the value starts); wide: on a line of its own under the number,
//   right-aligned with it, the numbers of the column in line. The stacked marks again at the end of the same page load
//   with DejaVu Sans forced as the page font (BREITE_SCHRIFT, breiteSchrift in tabellen.ts, checked to be drawn in the
//   marks and values) at 360 and 320 px, where some of them have to move to the next line (control): in the wider
//   font of the CI they broke across two lines at 360 px (December 2026), which the page font of a local run does not
//   show. Where DejaVu Sans is not installed that part is noted as an annotation and not run. A screen reader gets
//   value, unit, mark, one space between ("Durchmesser Stab: 12,79 mm aus Foto"; wide "12,79 aus Foto"). The four
//   block titles of an open "Alle Maße" and "Begriffe erklärt" are headings of level 4.
// - The jump link under the lead ("Zu den gemessenen Sets" / "To the measured sets", without a count since
//   17 December 2026), in the same page load, which starts in the first screen of a phone (390 × 844, light; CLAUDE.md,
//   "Übersichtlichkeit bei sichtbaren Änderungen") and then goes back to the viewport of the project for the table:
//   right after loading, the page not scrolled, the link wholly inside the screen and on top at its centre and at the
//   middle of each edge (nothing covers it), before the photo of the head in the document and above it on the screen;
//   its target #sets exactly once, the heading of the table with the count of the sets, shown. In the same measurement
//   the status box "Stand der Tests" / "Status of the tests" (approved outline of 17 December 2026): shown, after the
//   link in the document and below it on the screen, before the photo and above it (whether it ends inside the first
//   screen is noted as an annotation, not required). Their wording with changed data and without sets:
//   tests/unit/vergleichstest-sprung.test.ts.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, type Page } from '@playwright/test';
import { htmlSeiten, pfad, test } from './crawl';
import { NUR_DESKTOP_DUNKEL, NUR_MOBIL_HELL } from './projekte';
import { BREITE_SCHRIFT } from './schriftgroesse';
import { breiteSchrift } from './tabellen';
import { zuendtestStand } from './zuendtest-stand';

/** Internal provenance of the measurement file, which no delivered text may carry. */
const INTERN = [
  /\bNotion\b/,
  /\bIMG_\d+/,
  /\bDatenbasis\b/,
  /\.xlsx?\b/i,
  /herkunft_intern/,
  /Legende, Datenstand/,
  /laut (?:Notiz|Rangliste)/,
  /Feuerstahl_Messungen/,
];

/** The products of src/content/produkte (as the collection reads them: no file starting with _). */
const ORDNER = new URL('../../src/content/produkte/', import.meta.url);
/** The products by id (file name without .json). */
const DATEN: Record<string, Record<string, unknown>> = Object.fromEntries(
  readdirSync(fileURLToPath(ORDNER))
    .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
    .map((f) => [f.replace(/\.json$/, ''), JSON.parse(readFileSync(new URL(f, ORDNER), 'utf8'))]),
);
const PRODUKTE = Object.values(DATEN);
/** Names of the products with a test of their own: only they may have a Product or Review. */
const GETESTET = new Set(PRODUKTE.filter((x) => x.eigenerTest).map((x) => String(x.name)));
/** Names of the products with measurements alone. */
const NUR_GEMESSEN = PRODUKTE.filter((x) => x.messungen && !x.eigenerTest).map((x) => String(x.name));

const LD = /<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi;
type Knoten = Record<string, unknown>;
const knoten = (x: unknown): Knoten[] =>
  Array.isArray(x)
    ? x.flatMap(knoten)
    : x && typeof x === 'object'
      ? [x as Knoten, ...Object.values(x).flatMap(knoten)]
      : [];
const typVon = (k: Knoten) => [k['@type']].flat().map(String);

test.describe('Measurements on the delivered site', { tag: NUR_DESKTOP_DUNKEL }, () => {
  test('no delivered text carries the internal provenance; no Product or Review for products with measurements alone', async ({
    crawl,
  }) => {
    // Control: the measurements are there, the crawl has the pages, Markdown versions and llms.txt.
    expect(NUR_GEMESSEN.length, 'products with measurements alone').toBe(36);
    const texte = crawl.abrufe.filter((a) => a.text !== null && (a.status === 200 || a.url === crawl.unbekannt));
    const html = htmlSeiten(crawl);
    expect(html.map((a) => pfad(a.url))).toEqual(expect.arrayContaining(['/vergleichstest/', '/en/comparison/']));
    expect(texte.filter((a) => a.typ.startsWith('text/markdown')).length, 'Markdown versions').toBeGreaterThan(0);
    expect(texte.filter((a) => pfad(a.url).endsWith('/llms.txt')).length, 'llms.txt').toBe(1);
    const vergleich = html.find((a) => pfad(a.url) === '/vergleichstest/')!.text!;
    expect(vergleich, 'control: a measured value on the comparison page').toContain('−2,5');

    const funde = texte.flatMap((a) =>
      INTERN.flatMap((muster) => {
        const m = muster.exec(a.text!);
        return m ? [`${pfad(a.url)}: ${m[0]} (${a.text!.slice(Math.max(0, m.index - 40), m.index + 40)})`] : [];
      }),
    );
    expect(funde, 'internal provenance in delivered texts').toEqual([]);

    const falsch = html.flatMap((a) =>
      [...a.text!.matchAll(LD)]
        .flatMap((m) => knoten(JSON.parse(m[1])))
        .filter((k) => typVon(k).some((t) => /^(?:Product|Review|AggregateRating|Rating)$/.test(t)))
        .filter((k) => {
          const name = typVon(k).includes('Product') ? k.name : (k.itemReviewed as Knoten | undefined)?.name;
          return name === undefined ? GETESTET.size === 0 : !GETESTET.has(String(name));
        })
        .map((k) => `${pfad(a.url)}: ${typVon(k).join('/')} ${String(k.name ?? '')}`),
    );
    expect(falsch, 'Product or Review without a test of its own').toEqual([]);

    // No delivered text says that the ignition tests are not published yet (tags and scripts left out of HTML pages).
    const lesbar = (a: (typeof texte)[number]) =>
      a.typ.startsWith('text/html')
        ? a.text!.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ')
        : a.text!;
    const stand = texte
      .filter((a) => /^text\/(?:html|markdown|plain)/.test(a.typ))
      .flatMap((a) => zuendtestStand(lesbar(a).replace(/\s+/g, ' ')).map((t) => `${pfad(a.url)}: ${t}`));
    expect(stand, 'a sentence that the ignition tests are not published yet').toEqual([]);
  });
});

/** The sets with measurements in the product files: the count the heading of the table (the target of the jump link) names. */
const SETS = PRODUKTE.filter((x) => x.kategorie === 'set' && x.messungen).length;
/** The first screen of a phone, in which the jump link under the lead has to be (CLAUDE.md). */
const HANDY = { width: 390, height: 844 };

/**
 * The comparison pages with the wording of the jump link under the lead, the name of the status box, the id of their
 * table of the sets and the mark of a calculated column; the name of the summary "Alle Maße" of the first set (screen reader text included) and
 * of its four blocks.
 */
const SEITEN = [
  {
    pfad: 'vergleichstest/',
    sprung: 'Zu den gemessenen Sets' as string | RegExp,
    status: 'Stand der Tests',
    tabellen: ['sets'],
    berechnet: 'berechnet',
    alleMasse: 'Alle Maße zu Bushmen Hardy XL, ab Werk',
    bloecke: ['Stab: Bushmen Hardy XL', 'Striker: Bushmen Hardy XL', 'Schnur', 'Eignung'],
    begriffe: 'Begriffe erklärt',
    marken: { foto: 'aus Foto', annahme: 'Annahme' },
    markenNamen: {
      schmal: ['Durchmesser Stab: 12,79 mm aus Foto', 'Freie Schnur (berechnet): 36 cm Annahme'],
      breit: ['12,79 aus Foto', '36 Annahme'],
    },
  },
  {
    pfad: 'en/comparison/',
    // The English wording may still change in the review of the translation: no count, about the measured sets.
    sprung: /^\D*\bmeasured sets\b\D*$/ as string | RegExp,
    status: 'Status of the tests',
    tabellen: ['sets'],
    berechnet: 'calculated',
    alleMasse: 'All dimensions for Bushmen Hardy XL, as delivered',
    bloecke: ['Rod: Bushmen Hardy XL', 'Striker: Bushmen Hardy XL', 'Cord', 'Suitability'],
    begriffe: 'Terms explained',
    marken: { foto: 'from photo', annahme: 'assumption' },
    markenNamen: {
      schmal: ['Rod diameter: 12.79 mm from photo', 'Free cord (calculated): 36 cm assumption'],
      breit: ['12.79 from photo', '36 assumption'],
    },
  },
];

/** The unit of each value cell of a set row, in the order of the columns (for the usable length on its number). */
const EINHEITEN = ['cm', 'cm', 'mm', 'cm', 'cm'];
/** A value of the table that is a number, in either language, with the real minus sign. */
const ZAHL = /^\u2212?\d+(?:[.,]\d+)?$/;
/** How many terms "Begriffe erklärt" explains (which ones: tests/unit/messdaten.test.ts). */
const BEGRIFFE = 15;
/** The marks of the table of the sets. */
const MARKEN = 'table.tabelle-mess .mess-marke';
/** Widths at which the marks of the stacked view are checked in BREITE_SCHRIFT (the default font size). */
const MARKEN_BREITEN = [360, 320];
/** The cells of the spot checks of the accessible names of marked cells: [set, value cell 0 to 4]. */
const MARKEN_ZELLEN: [string, number][] = [
  ['set-ember-rock-xxl', 2],
  ['set-ours-furtif-xl-wildo-striker', 4],
];

/**
 * The mark each value cell of a set row must carry, from the product files: after the rod diameter (third value) the
 * word for a photo if the rod has a diameter measured from a photo; after the free cord length (fifth) the word for an
 * assumption if the set has a free cord length and striker_verlaengerung_annahme; null elsewhere.
 */
function markenSoll(woerter: { foto: string; annahme: string }): Record<string, (string | null)[]> {
  const sets = Object.entries(DATEN).filter(([, d]) => d.kategorie === 'set' && d.messungen);
  return Object.fromEntries(
    sets.map(([id, d]) => {
      const m = d.messungen as Record<string, unknown>;
      const stab = DATEN[String(m.stab)].messungen as Record<string, unknown>;
      const foto = stab.durchmesser_mm !== undefined && stab.durchmesser_herkunft === 'foto';
      const annahme = m.freie_laenge_cm !== undefined && m.striker_verlaengerung_annahme === true;
      return [id, [null, null, foto ? woerter.foto : null, null, annahme ? woerter.annahme : null]];
    }),
  );
}

/**
 * The value cells of the set rows as laid out: short column name, value (for the usable length its number, without the
 * share), text of the cell, unit attribute, the generated content after the value, after the cell and after the share,
 * the share with the display of its box, and the boxes of value, share and bar. Runs in the page.
 */
function zellenLage() {
  const kasten = (el: Element | null) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { links: r.left, rechts: r.right, oben: r.top, unten: r.bottom };
  };
  const nach = (el: Element | null) => (el ? getComputedStyle(el, '::after').content : null);
  // The box of the text of an element (a block as wide as its cell would say nothing about where its text stands).
  const textKasten = (el: Element | null) => {
    if (!el) return null;
    const bereich = document.createRange();
    bereich.selectNodeContents(el);
    const r = bereich.getBoundingClientRect();
    return { links: r.left, rechts: r.right, oben: r.top, unten: r.bottom };
  };
  // The lines the text of an element lies on: its text boxes (one per piece of a line), a box joining the line of an
  // earlier one whose height holds its vertical centre. A text broken across two lines has two.
  const textZeilen = (el: Element | null) => {
    if (!el) return null;
    const bereich = document.createRange();
    bereich.selectNodeContents(el);
    const zeilen: { oben: number; unten: number }[] = [];
    for (const r of bereich.getClientRects()) {
      const mitte = (r.top + r.bottom) / 2;
      if (!zeilen.some((z) => mitte >= z.oben && mitte <= z.unten)) zeilen.push({ oben: r.top, unten: r.bottom });
    }
    return zeilen.length;
  };
  return [...document.querySelectorAll<HTMLTableRowElement>('table.tabelle-mess tbody tr[id]')].map((tr) => ({
    id: tr.id,
    zellen: [...tr.querySelectorAll<HTMLElement>(':scope > td')].map((td) => {
      const zahl = td.querySelector<HTMLElement>('.mess-wert');
      const prozent = td.querySelector<HTMLElement>('.mess-prozent');
      const marke = td.querySelector<HTMLElement>('.mess-marke');
      return {
        label: td.dataset.label ?? '',
        wert: ((zahl ?? td).textContent ?? '').trim(),
        text: td.textContent ?? '',
        einheit: (zahl ?? td).dataset.einheit ?? null,
        nachWert: nach(zahl ?? td),
        nachZelle: nach(td),
        nachProzent: nach(prozent),
        // The unit sits on the span of the value where there is one (usable length; diameter and free cord, which may
        // carry a mark "aus Foto" / "Annahme" after the value), else on the cell.
        mitWert: zahl !== null,
        marke: (marke?.textContent ?? '').trim() || null,
        markeSichtbar: marke ? marke.checkVisibility() : null,
        markeZeilen: textZeilen(marke),
        // The left edge of the content of the cell (inside border and padding), where the label of the value starts.
        inhaltLinks: td.getBoundingClientRect().left + td.clientLeft + parseFloat(getComputedStyle(td).paddingLeft),
        prozent: prozent ? (prozent.textContent ?? '').trim() : null,
        anzeige: prozent ? getComputedStyle(prozent.parentElement!).display : null,
        kaesten: {
          wert: kasten(zahl),
          prozent: kasten(prozent),
          balken: kasten(td.querySelector('svg')),
          marke: textKasten(marke),
          zelle: kasten(td),
        },
      };
    }),
  }));
}
type Kasten = { links: number; rechts: number; oben: number; unten: number };
/** a on the same line as b (the boxes overlap vertically). */
const gleicheZeile = (a: Kasten, b: Kasten) => Math.min(a.unten, b.unten) - Math.max(a.oben, b.oben) > 0;
/** a comes before b as read: on the same line to its left, or on a line above it. */
const davor = (a: Kasten, b: Kasten) => (gleicheZeile(a, b) && a.rechts <= b.links + 0.5) || a.unten <= b.oben + 0.5;
type Lage = ReturnType<typeof zellenLage>;
/** The marked cells of the set rows, with the id of their row. */
const markiert = (lage: Lage) =>
  lage.flatMap((z) => z.zellen.filter((x) => x.marke !== null).map((x) => ({ id: z.id, ...x })));
/** The accessible names of the cells of MARKEN_ZELLEN. */
const markenNamen = (lage: Lage, namen: string[][]) =>
  MARKEN_ZELLEN.map(([id, j]) => namen[lage.findIndex((z) => z.id === id)]?.[j]);

/**
 * The marks of the stacked view (wann names width and font in messages): each in one piece, its text on exactly one
 * line; shown, inside its cell, after the value and its unit with a gap on the same line, or else as a whole on a line
 * below it, starting at the left edge of the content of the cell (where the label of the value starts). Soft checks,
 * so that a failure shows every width and font. Returns how many marks are below their value, so that a caller can
 * check the second case was measured.
 */
function pruefeMarkenGestapelt(lage: Lage, wann: string): number {
  const marken = markiert(lage);
  const zeigen = (x: (typeof marken)[number]) =>
    `${x.id}: ${x.markeZeilen} line(s), content from ${x.inhaltLinks.toFixed(1)} ${JSON.stringify(x.kaesten)}`;
  expect
    .soft(marken.filter((x) => x.markeZeilen !== 1).map(zeigen), `marks not on exactly one line ${wann}`)
    .toEqual([]);
  expect
    .soft(
      marken
        .filter(({ markeSichtbar, kaesten: { wert, marke, zelle } }) => {
          const [w, m, c] = [wert!, marke!, zelle!];
          const luecke = gleicheZeile(w, m) ? m.links - w.rechts >= 2 : m.oben >= w.unten - 0.5;
          return !markeSichtbar || !luecke || m.links < c.links - 0.5 || m.rechts > c.rechts + 0.5;
        })
        .map(zeigen),
      `marks not shown after value and unit, with a gap, in their cell ${wann}`,
    )
    .toEqual([]);
  const darunter = marken.filter(({ kaesten: { wert, marke } }) => !gleicheZeile(wert!, marke!));
  expect
    .soft(
      darunter.filter((x) => Math.abs(x.kaesten.marke!.links - x.inhaltLinks) > 0.5).map(zeigen),
      `marks below their value not starting at the left edge of the content of the cell ${wann}`,
    )
    .toEqual([]);
  return darunter.length;
}

/**
 * The accessible names of the value cells of every set row, as a screen reader gets them (the generated content of
 * ::before and ::after included), from the accessibility tree; the details rows have no named cell.
 */
async function zellenNamen(page: Page): Promise<string[][]> {
  const baum = await page.locator('table.tabelle-mess tbody').ariaSnapshot();
  const zeilen: string[][] = [];
  for (const z of baum.split('\n')) {
    const m = /^\s*- '?(rowheader|cell) "(.*)"'?:?$/.exec(z);
    if (!m) continue;
    if (m[1] === 'rowheader') zeilen.push([]);
    // White space as one space: the name of "60 %" has a space where the text has a no-break space.
    else zeilen.at(-1)!.push(m[2].replace(/''/g, "'").replace(/\s+/g, ' '));
  }
  return zeilen;
}

test.describe('Table of the measurements on a small screen', { tag: NUR_MOBIL_HELL }, () => {
  for (const seite of SEITEN) {
    test(`/${seite.pfad}: the jump link to the sets in the first screen of a phone; stacked, every cell with its column name, the calculated ones marked, none scrolling sideways, the bars drawn; units only there, the share before its bar, every block closed until opened`, async ({
      page,
    }) => {
      // Loaded in the first screen of a phone, measured as loaded (fonts in place), then the viewport of the project.
      const projekt = page.viewportSize()!;
      await page.setViewportSize(HANDY);
      const antwort = await page.goto(seite.pfad);
      expect(antwort?.status()).toBe(200);
      const sprungLink = page.locator('.seiten-kopf-bild').getByRole('link', { name: seite.sprung, exact: true });
      await expect(sprungLink, 'the jump link by its name').toHaveCount(1);
      // The status box by its name, in the head (a complementary landmark).
      const kastenName = page
        .locator('.seiten-kopf-bild')
        .getByRole('complementary', { name: seite.status, exact: true });
      await expect(kastenName, 'the status box by its name, in the head').toHaveCount(1);
      const sprung = await sprungLink.evaluate(async (a: HTMLAnchorElement) => {
        await document.fonts.ready;
        const kante = (r: DOMRect) => ({ links: r.left, rechts: r.right, oben: r.top, unten: r.bottom });
        const r = a.getBoundingClientRect();
        const foto = a.closest('.seiten-kopf-bild')!.querySelector('picture img')!;
        const statusKasten = a.closest('.seiten-kopf-bild')!.querySelector('aside')!;
        const ziele = [...document.querySelectorAll<HTMLElement>('[id="sets"]')];
        // The points a tap or a look would hit: the centre and, 2 px inside, the middle of each edge (not the corners:
        // they are rounded, and a point in a rounded corner hits what lies behind the button).
        const [mx, my] = [(r.left + r.right) / 2, (r.top + r.bottom) / 2];
        const punkte = [
          [mx, my],
          [mx, r.top + 2],
          [mx, r.bottom - 2],
          [r.left + 2, my],
          [r.right - 2, my],
        ];
        return {
          fenster: { breite: innerWidth, hoehe: innerHeight, scrollY },
          href: a.getAttribute('href'),
          klassen: [...a.classList].sort(),
          sichtbar: a.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
          kasten: kante(r),
          verdeckt: punkte.flatMap(([x, y]) => {
            const oben = document.elementFromPoint(x, y);
            return a.contains(oben) ? [] : [`${x},${y}: ${oben?.tagName ?? 'nothing'}.${oben?.className ?? ''}`];
          }),
          vorFoto: Boolean(a.compareDocumentPosition(foto) & Node.DOCUMENT_POSITION_FOLLOWING),
          foto: kante(foto.getBoundingClientRect()),
          status: {
            nachLink: Boolean(a.compareDocumentPosition(statusKasten) & Node.DOCUMENT_POSITION_FOLLOWING),
            vorFoto: Boolean(statusKasten.compareDocumentPosition(foto) & Node.DOCUMENT_POSITION_FOLLOWING),
            sichtbar: statusKasten.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
            ...kante(statusKasten.getBoundingClientRect()),
          },
          links: document.querySelectorAll('a[href="#sets"]').length,
          ziele: ziele.map((z) => ({
            tag: z.tagName,
            text: z.textContent!.replace(/\s+/g, ' ').trim(),
            sichtbar: z.checkVisibility(),
          })),
        };
      });
      expect(sprung.fenster, 'phone screen, not scrolled').toEqual({
        breite: HANDY.width,
        hoehe: HANDY.height,
        scrollY: 0,
      });
      expect([sprung.href, sprung.klassen, sprung.sichtbar], 'target, classes, shown').toEqual([
        '#sets',
        ['knopf', 'knopf-zweit'],
        true,
      ]);
      const k = sprung.kasten;
      expect(
        { ...k, imBild: k.links >= 0 && k.oben >= 0 && k.rechts <= HANDY.width && k.unten <= HANDY.height },
        'the link wholly inside the first screen',
      ).toEqual({ ...k, imBild: true });
      expect(k.rechts - k.links, 'width of the link').toBeGreaterThan(0);
      expect(sprung.verdeckt, 'points of the link covered by something else').toEqual([]);
      expect(sprung.vorFoto, 'the link before the photo in the document').toBe(true);
      expect(k.unten, 'the link above the photo on the screen').toBeLessThanOrEqual(sprung.foto.oben + 0.5);
      expect(sprung.links, 'links to #sets on the page').toBe(1);
      const st = sprung.status;
      expect(
        [st.nachLink, st.vorFoto, st.sichtbar],
        'the status box: after the link, before the photo in the document, shown',
      ).toEqual([true, true, true]);
      expect(st.oben, 'the status box below the link on the screen').toBeGreaterThanOrEqual(k.unten - 0.5);
      expect(st.unten, 'the status box above the photo on the screen').toBeLessThanOrEqual(sprung.foto.oben + 0.5);
      test.info().annotations.push({
        type: 'status box on a phone (390 × 844)',
        description: `/${seite.pfad}: top ${Math.round(st.oben)} px, bottom ${Math.round(st.unten)} px (first screen ends at ${HANDY.height} px)`,
      });
      expect(sprung.ziele, 'the target #sets: once, the heading of the table, shown').toEqual([
        { tag: 'H3', text: `Sets (${SETS})`, sichtbar: true },
      ]);
      await page.setViewportSize(projekt);

      const t = await page.evaluate((ids) => {
        return {
          schmal: matchMedia('(max-width: 40rem)').matches,
          tabellen: ids.map((id) => {
            const bereich = document.querySelector<HTMLElement>(`[aria-labelledby="${id}-caption"]`);
            if (!bereich) return { id, gefunden: false };
            const kopf = bereich.querySelector('thead')!.getBoundingClientRect();
            const zellen = [...bereich.querySelectorAll<HTMLElement>('tbody th, tbody td')];
            // The cells of the set rows (rows with an id); the details rows have one cell without a column name.
            const tds = [...bereich.querySelectorAll<HTMLElement>('tbody tr[id] td')];
            // The bars of the usable share: box of the svg, of its two rects and of its cell; the fills.
            const balken = [...bereich.querySelectorAll<SVGSVGElement>('tbody svg')].map((svg) => {
              const b = svg.getBoundingClientRect();
              const rects = [...svg.querySelectorAll('rect')];
              const [g, n] = rects.map((x) => x.getBoundingClientRect());
              const zelle = svg.closest('td')!.getBoundingClientRect();
              return {
                zeile: svg.closest('tr')!.id,
                klasse: svg.getAttribute('class'),
                sichtbar: getComputedStyle(svg).visibility === 'visible' && b.width > 0 && b.height > 0,
                breite: b.width,
                gesamt: g ? g.width : -1,
                nutzbar: n ? n.width : -1,
                linksBuendig: !!g && !!n && Math.abs(g.left - b.left) <= 0.5 && Math.abs(n.left - b.left) <= 0.5,
                inZelle: b.left >= zelle.left - 0.5 && b.right <= zelle.right + 0.5,
                fuellungen: rects.map((x) => getComputedStyle(x).fill),
              };
            });
            return {
              balken,
              id,
              gefunden: true,
              zeilen: bereich.querySelectorAll('tbody tr[id]').length,
              kopfVersteckt: kopf.width <= 1 && kopf.height <= 1,
              nichtGestapelt: zellen.filter((z) => getComputedStyle(z).display !== 'block').length,
              // The label shown in front of the value: the content of ::before, with the data-label it should show.
              vorsaetze: tds.map((td) => ({
                label: td.dataset.label ?? '',
                vorsatz: getComputedStyle(td, '::before').content,
              })),
              ueberstand: bereich.scrollWidth - bereich.clientWidth,
            };
          }),
        };
      }, seite.tabellen);

      expect(t.schmal, 'media query of the small screens (control)').toBe(true);
      expect(t.tabellen.map((x) => [x.id, x.gefunden, 'zeilen' in x ? x.zeilen : 0])).toEqual(
        seite.tabellen.map((id) => [id, true, 13]),
      );
      for (const x of t.tabellen) {
        if (!('vorsaetze' in x) || !x.vorsaetze) continue;
        expect(x.kopfVersteckt, `${x.id}: header row hidden`).toBe(true);
        expect(x.nichtGestapelt, `${x.id}: cells not stacked`).toBe(0);
        expect(x.ueberstand, `${x.id}: scrolls sideways by px`).toBeLessThanOrEqual(0);
        expect(
          x.vorsaetze.filter((v) => v.label === '' || v.vorsatz !== JSON.stringify(`${v.label}: `)),
          `${x.id}: cells without their column name in front`,
        ).toEqual([]);
        const berechnet = x.vorsaetze.filter((v) => v.label.includes(seite.berechnet));
        expect(berechnet.length, `${x.id}: cells marked ${seite.berechnet}`).toBeGreaterThan(0);
      }

      // The bars: one per set (for its rod); the two Bushmen sets share a rod.
      const [saetze] = t.tabellen;
      const balken = 'balken' in saetze ? saetze.balken! : [];
      expect(balken.length, 'bars in the table of sets').toBe(13);
      expect(
        balken.filter((b) => b.klasse !== 'balken' || !b.sichtbar || !b.inZelle || !b.linksBuendig),
        'bars not shown, not in their cell or not starting at its left',
      ).toEqual([]);
      expect(
        balken.filter((b) => b.nutzbar > b.gesamt + 0.5 || b.gesamt > b.breite + 0.5),
        'usable part longer than the rod, or the rod longer than the bar',
      ).toEqual([]);
      const laengster = balken.find((b) => b.zeile === 'set-silent-bushcraft-xxxl-sharpal-129n')!;
      expect(laengster.gesamt, 'the longest rod across the whole bar').toBeCloseTo(laengster.breite, 0);
      expect(
        balken.filter(
          (b) =>
            b.fuellungen.length !== 2 ||
            b.fuellungen[0] === b.fuellungen[1] ||
            /none|rgba\(0, 0, 0, 0\)/.test(b.fuellungen[1]),
        ),
        'usable part without its own colour',
      ).toEqual([]);

      // The unit of the stacked view: after every value that is a number, once, from the stylesheet (data-einheit);
      // not after an empty value or "keine Schnur", not after the share, never in the text of a cell. What a screen
      // reader gets for a cell: short name, value, unit, then the share.
      const schmal = await page.evaluate(zellenLage);
      const schmalNamen = await zellenNamen(page);
      expect(
        schmalNamen.map((n) => n.length),
        'named value cells per set row',
      ).toEqual(schmal.map(() => 5));
      expect(
        schmal.flatMap((z) => z.zellen.filter((x) => !ZAHL.test(x.wert))).length,
        'values that are no number (control: "keine Schnur")',
      ).toBeGreaterThan(0);
      const einheit = (wert: string, j: number) => (ZAHL.test(wert) ? EINHEITEN[j] : null);
      const nachher = (e: string | null) => (e ? JSON.stringify(` ${e}`) : 'none');
      expect(
        schmal.flatMap((z, i) =>
          z.zellen.map((x, j) => ({
            zelle: `${z.id} ${j + 1}`,
            einheit: x.einheit,
            nachWert: x.nachWert,
            nachZelle: x.nachZelle,
            nachProzent: x.nachProzent,
            imText: /\b(?:cm|mm)\b/.test(x.text),
            name: schmalNamen[i][j],
          })),
        ),
        'units in the stacked view',
      ).toEqual(
        schmal.flatMap((z) =>
          z.zellen.map((x, j) => ({
            zelle: `${z.id} ${j + 1}`,
            einheit: einheit(x.wert, j),
            nachWert: nachher(einheit(x.wert, j)),
            nachZelle: x.mitWert ? 'none' : nachher(einheit(x.wert, j)),
            nachProzent: x.prozent === null ? null : 'none',
            imText: false,
            name: [`${x.label}:`, x.wert, einheit(x.wert, j), x.marke, x.prozent]
              .filter(Boolean)
              .join(' ')
              .replace(/\s+/g, ' '),
          })),
        ),
      );
      // The share: its figure, then the bar, on one line in one inline-flex box, behind the value or below it.
      const anteile = schmal.flatMap((z) =>
        z.zellen.filter((x) => x.prozent !== null).map((x) => ({ id: z.id, ...x })),
      );
      expect(anteile.length, 'cells with a share').toBe(13);
      expect(
        anteile
          .filter(({ anzeige, kaesten: { wert, prozent, balken } }) => {
            const [w, p, b] = [wert!, prozent!, balken!];
            return anzeige !== 'inline-flex' || !gleicheZeile(p, b) || p.rechts > b.links + 0.5 || !davor(w, p);
          })
          .map((x) => `${x.id}: ${JSON.stringify(x.kaesten)} ${x.anzeige}`),
        'share not "value, figure, bar" in the stacked view',
      ).toEqual([]);
      // The marks: exactly where the product files say; each on one line, shown, after the value and its unit with a
      // gap, or as a whole on the next line from the left edge of the content of the cell, inside the cell; the
      // accessible name value, unit, mark. Again in DejaVu Sans at the end of the test.
      const soll = markenSoll(seite.marken);
      expect(Object.values(soll).flat().filter(Boolean).length, 'marks in the product files (control)').toBe(5);
      expect(
        schmal.map((z) => [z.id, z.zellen.map((x) => x.marke)]),
        'marks in the stacked view',
      ).toEqual(schmal.map((z) => [z.id, soll[z.id]]));
      pruefeMarkenGestapelt(schmal, `at ${projekt.width} px in the page font`);
      expect(markenNamen(schmal, schmalNamen), 'accessible names of marked cells').toEqual(seite.markenNamen.schmal);

      // "Alle Maße": closed as delivered, nothing of the blocks shown. Enter on the first summary opens it (keyboard):
      // its four blocks, named by their titles, with their values; the other sets stay closed.
      const aufklapp = page.locator('table.tabelle-mess details.mess-aufklapp');
      await expect(aufklapp).toHaveCount(13);
      const offen = () => aufklapp.evaluateAll((alle) => alle.map((d) => (d as HTMLDetailsElement).open));
      expect(await offen(), 'open as delivered').toEqual(Array(13).fill(false));
      expect(
        await page.locator('.mess-bloecke').evaluateAll((alle) => alle.filter((b) => b.checkVisibility()).length),
        'blocks shown while closed',
      ).toBe(0);
      const erstes = aufklapp.first();
      await expect(erstes.locator('summary')).toHaveAccessibleName(seite.alleMasse);
      await erstes.locator('summary').focus();
      await page.keyboard.press('Enter');
      await expect(erstes).toHaveJSProperty('open', true);
      const gruppen = erstes.locator('.mess-bloecke').getByRole('group');
      await expect(gruppen).toHaveCount(seite.bloecke.length);
      for (const [i, name] of seite.bloecke.entries()) {
        await expect(gruppen.nth(i)).toHaveAccessibleName(name);
        await expect(gruppen.nth(i).locator('dd').first()).toBeVisible();
      }
      expect(await offen(), 'open after Enter on the first summary').toEqual([true, ...Array(12).fill(false)]);
      // The block titles are headings of level 4, reachable by heading navigation once open.
      expect(
        await erstes.getByRole('heading', { level: 4 }).allInnerTexts(),
        'headings of level 4 in the open block',
      ).toEqual(seite.bloecke);
      // "Begriffe erklärt": closed as delivered; the space key on its summary shows every term (no click: the page
      // scrolls smoothly to a target, and the click would wait for that).
      const begriffe = page.locator('details.mess-begriffe');
      await expect(begriffe).toHaveJSProperty('open', false);
      await expect(
        begriffe.locator('summary').getByRole('heading', { level: 4, name: seite.begriffe, exact: true }),
        '"Begriffe erklärt" a heading of level 4',
      ).toBeVisible();
      await expect(begriffe.locator('li').first()).toBeHidden();
      await begriffe.locator('summary').focus();
      await page.keyboard.press('Space');
      await expect(begriffe).toHaveJSProperty('open', true);
      expect(
        await begriffe.locator('li').evaluateAll((alle) => alle.filter((l) => l.checkVisibility()).length),
        'terms shown',
      ).toBe(BEGRIFFE);

      // The table of wide screens, the same page with the viewport widened: no unit after a value (the column heads
      // carry it, once each), the share still figure then bar, behind or below the value.
      await page.setViewportSize({ width: 1280, height: 900 });
      expect(await page.evaluate(() => matchMedia('(max-width: 40rem)').matches), 'media query (control)').toBe(false);
      // The block "Eignung" of the open "Alle Maße" (the last one) takes a row of its own below the three blocks of
      // values and the whole width of their grid.
      expect(
        await erstes.locator('.mess-bloecke').evaluate((raster) => {
          const bloecke = [...raster.querySelectorAll(':scope > [role="group"]')].map((b) => b.getBoundingClientRect());
          const r = raster.getBoundingClientRect();
          const stil = getComputedStyle(raster);
          const eignung = bloecke.at(-1)!;
          return {
            bloecke: bloecke.length,
            darunter: eignung.top >= Math.max(...bloecke.slice(0, -1).map((b) => b.bottom)),
            links: Math.abs(eignung.left - (r.left + parseFloat(stil.paddingLeft))) < 1,
            rechts: Math.abs(eignung.right - (r.right - parseFloat(stil.paddingRight))) < 1,
          };
        }),
        'block "Eignung" in the table of wide screens',
      ).toEqual({ bloecke: seite.bloecke.length, darunter: true, links: true, rechts: true });
      const breit = await page.evaluate(zellenLage);
      const breitNamen = await zellenNamen(page);
      expect(
        breit.flatMap((z, i) =>
          z.zellen.map((x, j) => ({
            zelle: `${z.id} ${j + 1}`,
            nach: [x.nachWert, x.nachZelle, x.nachProzent ?? 'none'],
            name: breitNamen[i][j],
          })),
        ),
        'units in the table of wide screens',
      ).toEqual(
        breit.flatMap((z) =>
          z.zellen.map((x, j) => ({
            zelle: `${z.id} ${j + 1}`,
            nach: ['none', 'none', 'none'],
            name: [x.wert, x.marke, x.prozent].filter(Boolean).join(' ').replace(/\s+/g, ' '),
          })),
        ),
      );
      const koepfe = (await page.locator('table.tabelle-mess thead').ariaSnapshot())
        .split('\n')
        .flatMap((z) => /columnheader "(.*)"/.exec(z)?.[1] ?? []);
      expect(
        koepfe.map((k) => k.match(/\((?:cm|mm)\)/g) ?? []),
        'units in the column heads',
      ).toEqual([[], ...EINHEITEN.map((e) => [`(${e})`])]);
      expect(
        breit
          .flatMap((z) => z.zellen.filter((x) => x.prozent !== null).map((x) => ({ id: z.id, ...x.kaesten })))
          .filter(({ wert, prozent, balken }) => !davor(prozent!, balken!) || !davor(wert!, prozent!))
          .map((x) => `${x.id}: ${JSON.stringify(x)}`),
        'share not "value, figure, bar" in the table of wide screens',
      ).toEqual([]);
      // The marks: the same cells; shown, on a line of their own under the number, right-aligned with it, so the
      // numbers of a column with marks stay in line, each in one piece; the accessible name value, mark.
      expect(
        breit.map((z) => [z.id, z.zellen.map((x) => x.marke)]),
        'marks in the table of wide screens',
      ).toEqual(breit.map((z) => [z.id, soll[z.id]]));
      expect(
        markiert(breit)
          .filter(({ markeSichtbar, markeZeilen, kaesten: { wert, marke, zelle } }) => {
            const [w, m, c] = [wert!, marke!, zelle!];
            return (
              !markeSichtbar ||
              markeZeilen !== 1 ||
              m.oben < w.unten - 0.5 ||
              Math.abs(m.rechts - w.rechts) > 1 ||
              m.links < c.links - 0.5 ||
              m.unten > c.unten + 0.5
            );
          })
          .map((x) => `${x.id}: ${x.markeZeilen} line(s) ${JSON.stringify(x.kaesten)}`),
        'marks not under the number, right-aligned, on one line, in their cell',
      ).toEqual([]);
      for (const j of [2, 4]) {
        const rechts = breit.map((z) => z.zellen[j].kaesten.wert!.rechts);
        expect(
          Math.max(...rechts) - Math.min(...rechts),
          `numbers of value column ${j + 1} in line`,
        ).toBeLessThanOrEqual(1);
      }
      expect(markenNamen(breit, breitNamen), 'accessible names of marked cells').toEqual(seite.markenNamen.breit);

      // The marks of the stacked view in a wider font: in the font of the CI they broke across two lines at 360 px,
      // where the page font of a local run has room. BREITE_SCHRIFT forced as the page font and checked to be drawn
      // in the marks and the values before them (breiteSchrift, those texts only: all texts of the tables take
      // seconds), then the stacked view at each width of MARKEN_BREITEN, the viewport resized: the checks above, and
      // some marks below their value (control: so the left edge is measured). Where the font is not installed this
      // part is noted, not run, and the test counts as passed.
      await test.step(`the marks of the stacked view in ${BREITE_SCHRIFT}`, async () => {
        // The font checked where the marks are stacked: a rule of the small screens could give them another one.
        await page.setViewportSize({ width: MARKEN_BREITEN[0], height: projekt.height });
        const { installiert, probe } = await breiteSchrift(page, [MARKEN, 'table.tabelle-mess .mess-wert']);
        if (!installiert) {
          const statt = probe.join(', ') || 'nothing';
          test.info().annotations.push({
            type: `marks in ${BREITE_SCHRIFT} not checked`,
            description: `${BREITE_SCHRIFT} is not installed: a text set in it is drawn with ${statt}`,
          });
          return;
        }
        let darunter = 0;
        for (const breite of MARKEN_BREITEN) {
          await page.setViewportSize({ width: breite, height: projekt.height });
          const fenster = await page.evaluate(() => [innerWidth, matchMedia('(max-width: 40rem)').matches]);
          expect(fenster, `viewport width and media query of the small screens at ${breite} px (control)`).toEqual([
            breite,
            true,
          ]);
          darunter += pruefeMarkenGestapelt(await page.evaluate(zellenLage), `at ${breite} px in ${BREITE_SCHRIFT}`);
        }
        expect(darunter, `marks below their value in ${BREITE_SCHRIFT} (control)`).toBeGreaterThan(0);
      });
    });
  }
});
