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
//   source in the unit test. The unit of the stacked view (data-einheit, ::after in global.css) follows every value
//   that is a number, once, and nothing else (not "keine Schnur", not the share), and no cell text has one; a screen
//   reader gets short name, value, unit, then the share (accessibility tree, generated content included). The share is
//   its figure, then the bar, on one line in one inline-flex box, behind or below the value. Every "Alle Maße" is
//   closed as delivered, nothing of its blocks shown; Enter on the first summary opens it alone and shows its three
//   blocks, named by their titles; "Begriffe erklärt" is closed too, the space key shows all its terms. Then the same
//   page widened to 1280 px (the table of wide screens; measured here, not again in desktop-dunkel): no unit after any
//   value, each column head with its unit once, the share still figure then bar. At twice the size with every block
//   open (tabellen-schriftgroesse.spec.ts, also: nothing in an open "Alle Maße" past its edge or cut off), page
//   overflow and focusable scroll areas at 320 and 360 px (schriftgroesse-alle-seiten.spec.ts) and axe
//   (seiten.spec.ts) these tables are checked with all others. One page load per page; the keyboard, not a click,
//   opens the blocks (a click waits for the smooth scroll of the page).
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, type Page } from '@playwright/test';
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

/**
 * The comparison pages with the id of their table of the sets and the mark of a calculated column; the name of the
 * summary "Alle Maße" of the first set (screen reader text included) and of its three blocks.
 */
const SEITEN = [
  {
    pfad: 'vergleichstest/',
    tabellen: ['sets'],
    berechnet: 'berechnet',
    alleMasse: 'Alle Maße zu Bushmen Hardy XL, ab Werk',
    bloecke: ['Stab: Bushmen Hardy XL', 'Striker: Bushmen Hardy XL', 'Schnur'],
  },
  {
    pfad: 'en/comparison/',
    tabellen: ['sets'],
    berechnet: 'calculated',
    alleMasse: 'All dimensions for Bushmen Hardy XL, as delivered',
    bloecke: ['Rod: Bushmen Hardy XL', 'Striker: Bushmen Hardy XL', 'Cord'],
  },
];

/** The unit of each value cell of a set row, in the order of the columns (for the usable length on its number). */
const EINHEITEN = ['cm', 'cm', 'mm', 'cm', 'cm'];
/** A value of the table that is a number, in either language, with the real minus sign. */
const ZAHL = /^\u2212?\d+(?:[.,]\d+)?$/;
/** How many terms "Begriffe erklärt" explains (which ones: tests/unit/messdaten.test.ts). */
const BEGRIFFE = 15;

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
  return [...document.querySelectorAll<HTMLTableRowElement>('table.tabelle-mess tbody tr[id]')].map((tr) => ({
    id: tr.id,
    zellen: [...tr.querySelectorAll<HTMLElement>(':scope > td')].map((td) => {
      const zahl = td.querySelector<HTMLElement>('.mess-wert');
      const prozent = td.querySelector<HTMLElement>('.mess-prozent');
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
        marke: (td.querySelector('.mess-marke')?.textContent ?? '').trim() || null,
        prozent: prozent ? (prozent.textContent ?? '').trim() : null,
        anzeige: prozent ? getComputedStyle(prozent.parentElement!).display : null,
        kaesten: { wert: kasten(zahl), prozent: kasten(prozent), balken: kasten(td.querySelector('svg')) },
      };
    }),
  }));
}
type Kasten = { links: number; rechts: number; oben: number; unten: number };
/** a on the same line as b (the boxes overlap vertically). */
const gleicheZeile = (a: Kasten, b: Kasten) => Math.min(a.unten, b.unten) - Math.max(a.oben, b.oben) > 0;
/** a comes before b as read: on the same line to its left, or on a line above it. */
const davor = (a: Kasten, b: Kasten) => (gleicheZeile(a, b) && a.rechts <= b.links + 0.5) || a.unten <= b.oben + 0.5;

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
    test(`/${seite.pfad}: stacked, every cell with its column name, the calculated ones marked, none scrolling sideways, the bars drawn; units only there, the share before its bar, every block closed until opened`, async ({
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

      // "Alle Maße": closed as delivered, nothing of the blocks shown. Enter on the first summary opens it (keyboard):
      // its three blocks, named by their titles, with their values; the other sets stay closed.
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
      await expect(gruppen).toHaveCount(3);
      for (const [i, name] of seite.bloecke.entries()) {
        await expect(gruppen.nth(i)).toHaveAccessibleName(name);
        await expect(gruppen.nth(i).locator('dd').first()).toBeVisible();
      }
      expect(await offen(), 'open after Enter on the first summary').toEqual([true, ...Array(12).fill(false)]);
      // "Begriffe erklärt": closed as delivered; the space key on its summary shows every term (no click: the page
      // scrolls smoothly to a target, and the click would wait for that).
      const begriffe = page.locator('details.mess-begriffe');
      await expect(begriffe).toHaveJSProperty('open', false);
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
    });
  }
});
