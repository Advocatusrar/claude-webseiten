// The operator's own measurements of dimensions (docs/spec-daten.md) on the delivered site; the values, headings,
// markings and wording of the two comparison pages are checked from the source in tests/unit/messdaten.test.ts.
//
// - Nothing the site delivers (every page, the 404 page, the Markdown versions, llms.txt, RSS, sitemaps, scripts,
//   styles) carries the internal provenance of the measurement file: program names (Notion), photo names (IMG_0824),
//   the file's own labels ("Datenbasis", "Legende, Datenstand", "laut Notiz", "laut Rangliste"), spreadsheet names
//   (.xlsx) or the key herkunft_intern. The product files keep it for traceability only. And no page has a schema.org
//   Product or Review for a product with measurements alone: only a product with a test of its own (`eigenerTest` in
//   src/content/produkte, none on 11 December 2026) may have one. Runs against the delivered site (astro preview, in
//   the CI the Docker image), because "npm test" runs the unit tests before the build. One project: what the server
//   delivers does not depend on viewport or colour scheme.
// - On a small screen (mobil-hell, 360 px, default font size) the table of the sets of each comparison page is stacked:
//   header row hidden, every body cell of a set row a block that shows its column name in front of the value (data-label,
//   through ::before in global.css), so the mark "berechnet" / "calculated" of a calculated column stays visible without
//   the header row; no table scrolls sideways. The row under each set holds the details element "Alle Maße", a cell
//   without a column name. The decorative bar of the usable share (one per set, for its rod) is drawn: visible, inside its cell, the overall length of the longest rod across the whole bar, the usable part
//   in another colour on top and never longer than the overall length; its widths on the scale are checked from the
//   source in the unit test. At twice the size (tabellen-schriftgroesse.spec.ts), page overflow and
//   focusable scroll areas at 320 and 360 px (schriftgroesse-alle-seiten.spec.ts) and axe (seiten.spec.ts) these
//   tables are checked with all others. One page load per page, everything measured in one call.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect } from '@playwright/test';
import { htmlSeiten, pfad, test } from './crawl';
import { NUR_DESKTOP_DUNKEL, NUR_MOBIL_HELL } from './projekte';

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
const PRODUKTE = readdirSync(fileURLToPath(ORDNER))
  .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .map((f) => JSON.parse(readFileSync(new URL(f, ORDNER), 'utf8')) as Record<string, unknown>);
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
  });
});

/** The comparison pages with the id of their table of the sets and the mark of a calculated column. */
const SEITEN = [
  { pfad: 'vergleichstest/', tabellen: ['sets'], berechnet: 'berechnet' },
  { pfad: 'en/comparison/', tabellen: ['sets'], berechnet: 'calculated' },
];

test.describe('Table of the measurements on a small screen', { tag: NUR_MOBIL_HELL }, () => {
  for (const seite of SEITEN) {
    test(`/${seite.pfad}: stacked, every cell with its column name, the calculated ones marked, none scrolling sideways, the bars drawn`, async ({
      page,
    }) => {
      const antwort = await page.goto(seite.pfad);
      expect(antwort?.status()).toBe(200);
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
    });
  }
});
