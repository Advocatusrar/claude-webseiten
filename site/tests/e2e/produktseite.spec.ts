// The product page of the set Forest Fundamentals Beast 8 (pilot, commit eaa30a6 and the fix round after it), German
// /vergleichstest/forest-fundamentals-beast-8-zoll/ and English /en/comparison/forest-fundamentals-beast-8/, as delivered:
// - head: <title> is the title of the product text with the site name, the H1 (one) is its h1; released by the operator
//   (`noindex: false` in both texts, 13 December 2026), so indexable: no meta robots, canonical and og:url to the page
//   itself, hreflang de, en and x-default (the German page) for the pair, the language switcher in the header with
//   both pages, the current one marked, and both pages in the sitemap (a text with noindex: tests/unit/
//   produktseite-layout.test.ts); the JSON-LD holds a WebPage and a BreadcrumbList (start, comparison, the page) and
//   nothing else, no Product, Review or article anywhere in it;
// - the label "Mit eigenen Messungen" / "With my own measurements" and never the label of test results; the main
//   content says nothing about ignition tests (Zündtest, ignition);
// - the operator's verdict in a box of its own, named by it ("Mein persönliches Urteil: Platz 2 von 13 gemessenen
//   Sets" / "My personal verdict: 2nd place out of 13 measured sets", operator, 30 December 2026), under its title only
//   the sentence on the calculated ranks, a link to them ("Die berechneten Plätze je Messwert stehen weiter unten." /
//   "The calculated ranks by measurement are further down.", #plaetze; operator's release of 18 December 2026), no
//   sentence of reasons: followed at the end, the heading of the ranks is in view;
// - the ranks by measurement as computed from the product files on 13 December 2026: 1 of 13, 2 of 13, 2 of 12, 6 of
//   13, 8 of 13 with the values 11,7 cm, 20,3 cm, 34 cm, 12,7 mm, 3,5 cm, then as the last row of the table (a row
//   header, in its body) "Gesamtplatzierung (berechnet)" / "Overall rank (calculated)" (names of the release of
//   18 December 2026) with the mean of the places "Ø 3,8" ("avg. 3.8"), rank 2 of
//   13, set apart from the row above by bolder type or a stronger line in each value cell; no tie marks (no "*", no
//   line on shared places, although the set shares places);
//   below the table the note on the method, the only paragraph of the section;
// - the verdict as the product text has it, then the line on the origin of the sample ("Herkunft: selbst gekauft und
//   bezahlt, nicht vom Hersteller gestellt."); the sentence "Das Set habe ich selbst gekauft." / "I bought the set
//   myself." nowhere on the page, nor in the product text;
// - the sections in this order: Eigenschaften und Einschränkungen, Technische Daten, Alternativen, Plätze je Messwert,
//   Mein Fazit, Weiterführende Artikel (ids eigenschaften, technik, alternativen, plaetze, fazit, weiterfuehrend);
// - strengths and weaknesses visible, as loaded: a card "Stärken" / "Strengths" and one "Schwächen" / "Weaknesses" (H3)
//   with the points of the product text (`vorteile`, `nachteile`) in order, a link written as [text](address) shown as
//   that text and leading where the address leads on the page (to the comparison of the same language), one icon per
//   point, hidden from assistive technology; the operator's whole text (the body of the product text, paragraph by
//   paragraph) under "Ausführlich" / "In detail" in a details element that is closed as loaded; at the default font size
//   the text of every point beside its icon, at 390 and 320 px and on the desktop (at twice the size it may go below
//   it: schriftgroesse-alle-seiten.spec.ts);
// - the manufacturer specifications under a heading of their own, outside the own measurements (which name no
//   manufacturer and none of his values), since M24 of package 2 (31 December 2026) as a list like my own
//   measurements, in place of the cards that scrolled sideways: one row per claim of the product text
//   (`hersteller.angaben`) and nothing else, each a dt and its dd in a row of the list (dl > div.mess-reihe > dt + dd),
//   the label a term and the value its definition for assistive technology too, on lines of their own on screen and
//   apart by white space without styles; no row for the manufacturer's length or diameter of the rod and none of their
//   values (203,2 mm, 8 Zoll, 12,7 mm) in the block, the note on the width "(W)" nowhere on the page (operator decision
//   of 13 December 2026; the rendered list with changed data: tests/unit/produktseite-layout.test.ts); the source line
//   with the link to the manufacturer page and the date it was retrieved; no classification in any row any more and no
//   link in the block but the source (the classification of "Anschläge 20.000" / "Strikes 20,000" and its link to the
//   article are gone, operator's release of 18 December 2026; a classification with changed data:
//   tests/unit/produktseite-layout.test.ts);
// - the success criterion of M24, at 390 px (phone) and at 1280 px (desktop): every claim readable without swiping,
//   that is the field of each claim (the largest box around its dt that holds no other claim) wholly in the viewport
//   and not cut off by a box that hides or scrolls its overflow, and nothing in the block scrolls sideways (no region
//   to scroll, so nothing to reach by Tab either); no field mostly empty (its text covers at least half of its inner
//   height, which the cards of equal height did not: "Anschläge" showed one value in a card as high as the six lines
//   of the striker); the name to the left, the value to the right of it, the values of all rows starting in line;
// - on a phone (390 × 844, as loaded, nothing opened) H1, lead and assessment lie fully in the first screen; no
//   horizontal scrolling at 390 and 360 px (mobil-hell) nor at 1280 px (desktop-dunkel); no JavaScript error; axe finds
//   no WCAG 2.1 A/AA violation, light on the phone and dark on the desktop, with the own measurements and the
//   operator's text opened;
// - the comparison page links the name of the set on its card (the heading of the card, German "Forest Fundamentals
//   Beast 8 Zoll", English its name_en "Forest Fundamentals Beast 8 (8 inch)", number and unit joined by a no-break
//   space, operator decision of 22 December 2026) to the product page in its language, and no other card (no other set
//   has a product page), and the link leads there.
// - every link of an article text (both languages) to a product page is a link to it in the Markdown version of the
//   article as well, never its text with „(Artikel folgt)“ / "(coming soon)" (English Markdown versions without the
//   product pages until 30 December 2026: "Forest Fundamentals Beast 8 (coming soon)" in ferro-rods-with-children.md);
//   requests, one project.
// Released, the product pages are in the sitemap, so the specs that go through it (seiten.spec.ts and the crawl) reach
// them as well; the pairs, switcher, hreflang and links between the languages for all pages: sprachen.spec.ts; the
// og:image: bilder.spec.ts; the computed numbers: tests/unit/messdaten-plaetze.test.ts; strengths and weaknesses
// without points or with one list only, links in points: tests/unit/produktseite-layout.test.ts. Content and phone in
// mobil-hell, desktop in desktop-dunkel: each check once.
// The values are those of the product files as committed on 13 December 2026; a new import with other values has to
// update them (as in messdaten.test.ts).
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { artikelPfad, markdownPfad, veroeffentlichte } from './artikelquellen';
import { ohneBasisPfad, seitenAusSitemap, SEITENNAMEN, type Sprache } from './hilfen';
import { produktPaareAusQuellen, produkttexteAusQuellen, type Produkttextquelle } from './produktquellen';
import { NUR_DESKTOP_DUNKEL, NUR_MOBIL_HELL } from './projekte';

const QUELLE = 'https://forestfundamentals.com/products/beast-fire-starter%E2%84%A2';
/** The sections of the page (id of the H2 each is labelled by), in this order, in both languages. */
const ABSCHNITTE = ['eigenschaften', 'technik', 'alternativen', 'plaetze', 'fazit', 'weiterfuehrend'];
/** The manufacturer's note on the width "(W)" of the rod, which the page no longer shows (operator, 13 December 2026). */
const BREITE = /\(W\)/;
/** A link in a point of the strengths and weaknesses or in the operator text: [text](address). */
const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

/**
 * What each page has to show, written out (the h1, the title and the lead, `einleitung` or else `description`, come from
 * its product text).
 */
const SOLL = {
  de: {
    id: 'forest-fundamentals-beast-8-zoll',
    vergleich: 'vergleichstest/',
    // as the card shows it: number and unit joined by a no-break space (src/lib/einheiten.ts)
    setName: 'Forest Fundamentals Beast 8\u00a0Zoll',
    krumen: ['Start', 'Vergleichstest', 'Forest Fundamentals Beast 8'],
    label: 'Mit eigenen Messungen',
    labelTests: 'Mit eigenen Testergebnissen',
    einschaetzung: 'Mein persönliches Urteil: Platz 2 von 13 gemessenen Sets',
    // the only sentence under the title of the box, a link to the ranks
    zuDenPlaetzen: 'Die berechneten Plätze je Messwert stehen weiter unten.',
    plaetze: 'Plätze je Messwert',
    kopf: ['Messwert', 'Wert', 'Platz'],
    zeilen: [
      ['Nutzbare Stablänge', '11,7 cm', '1 von 13'],
      ['Stab gesamt', '20,3 cm', '2 von 13'],
      ['Freie Schnur (berechnet)', '34 cm', '2 von 12'],
      ['Durchmesser Stab', '12,7 mm', '6 von 13'],
      ['Griff Striker', '3,5 cm', '8 von 13'],
    ],
    // the mean of the places as the last row of the table (tests/unit/produktseite-layout.test.ts: from mittlerePlatz)
    mittelZeile: ['Gesamtplatzierung (berechnet)', 'Ø 3,8', '2 von 13'],
    // the note on the method below the table, the only paragraph of the section
    methode: 'Fehlt ein Wert, zählt er als letzter Platz.',
    gleichauf: /Gleicher Platz/,
    // the line under the verdict, and the sentence the verdict no longer ends with
    herkunft: 'Herkunft: selbst gekauft und bezahlt, nicht vom Hersteller gestellt.',
    alterSatz: 'Das Set habe ich selbst gekauft.',
    eigene: 'Meine Messungen im Überblick',
    hersteller: 'Herstellerangaben',
    // no row for the manufacturer's length and diameter of the rod (my own measurements give them), none of their
    // values in the manufacturer block (203,2 mm, 8 Zoll, 12,7 mm)
    ohneKarte: ['Länge', 'Durchmesser'],
    herstellerMasse: ['203,2', '8 Zoll', '12,7'],
    abgerufen: 'abgerufen am 13. Dezember 2026',
    herstellerWort: /Hersteller/,
    // the headings of the strengths and weaknesses, and the title of the details with the operator's text
    staerken: 'Stärken',
    schwaechen: 'Schwächen',
    ausfuehrlich: 'Ausführlich',
  },
  en: {
    id: 'forest-fundamentals-beast-8',
    vergleich: 'en/comparison/',
    // name_en of the set ("Zoll" is German; glossary: inch), as the English comparison shows it (no-break space)
    setName: 'Forest Fundamentals Beast 8 (8\u00a0inch)',
    krumen: ['Home', 'Comparison', 'Forest Fundamentals Beast 8'],
    label: 'With my own measurements',
    labelTests: 'With my own test results',
    einschaetzung: 'My personal verdict: 2nd place out of 13 measured sets',
    zuDenPlaetzen: 'The calculated ranks by measurement are further down.',
    plaetze: 'Ranks by measurement',
    kopf: ['Measurement', 'Value', 'Rank'],
    zeilen: [
      ['Usable rod length', '11.7 cm', '1 of 13'],
      ['Overall rod length', '20.3 cm', '2 of 13'],
      ['Free cord (calculated)', '34 cm', '2 of 12'],
      ['Rod diameter', '12.7 mm', '6 of 13'],
      ['Striker handle', '3.5 cm', '8 of 13'],
    ],
    mittelZeile: ['Overall rank (calculated)', 'avg. 3.8', '2 of 13'],
    methode: 'If a value is missing, it counts as the last rank.',
    gleichauf: /Same rank/,
    herkunft: 'Origin: bought and paid for myself, not supplied by the manufacturer.',
    alterSatz: 'I bought the set myself.',
    eigene: 'My measurements at a glance',
    hersteller: 'Manufacturer specifications',
    ohneKarte: ['Length', 'Diameter'],
    herstellerMasse: ['203.2', '8 inches', '12.7'],
    abgerufen: 'retrieved on 13 December 2026',
    herstellerWort: /manufacturer/i,
    staerken: 'Strengths',
    schwaechen: 'Weaknesses',
    ausfuehrlich: 'In detail',
  },
} as const;
const SPRACHEN: Sprache[] = ['de', 'en'];

/** The product text of the page (source file), so that h1, title and lead are what the operator wrote. */
function textVon(sprache: Sprache): Produkttextquelle {
  const t = produkttexteAusQuellen(sprache).find((x) => x.id === SOLL[sprache].id);
  if (!t) throw new Error(`product text ${SOLL[sprache].id} (${sprache}) not found`);
  return t;
}

/** Path without base and anchor of a link in the product text, as the browser resolves it on the page. */
function zielVon(href: string, sprache: Sprache): [string, string] {
  const u = new URL(href, new URL(textVon(sprache).pfad, 'http://seite.test/'));
  return [u.pathname.replace(/^\//, ''), decodeURIComponent(u.hash.slice(1))];
}

/** The strengths and weaknesses of the product text as the page has to show them: text, and the targets of its links. */
function punkteVon(sprache: Sprache) {
  const d = textVon(sprache).daten as { vorteile?: string[]; nachteile?: string[] };
  const zeigen = (punkt: string) => ({
    text: punkt.replace(LINK, '$1'),
    links: [...punkt.matchAll(LINK)].map(([, , href]) => zielVon(href!, sprache)),
  });
  return { vorteile: (d.vorteile ?? []).map(zeigen), nachteile: (d.nachteile ?? []).map(zeigen) };
}

/** The paragraphs of the operator's text (the Markdown body of the product text), links as their text. */
function absaetzeVon(sprache: Sprache): string[] {
  const rumpf = readFileSync(textVon(sprache).url, 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  return rumpf
    .split(/\r?\n\s*\r?\n/)
    .map((a) => a.replace(LINK, '$1').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

/** Collects JavaScript errors of the page from now on. */
function fehlerSammeln(page: Page): string[] {
  const fehler: string[] = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  return fehler;
}

const ueberlauf = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

/**
 * The points of the cards of strengths and weaknesses, and those whose text does not stand beside its icon (right of
 * it, its first line beside it). At the default font size every one does, also at 320 px; a text goes below its icon
 * only with large type on a narrow screen (global.css, 31 December 2026; schriftgroesse-alle-seiten.spec.ts).
 */
const nebenIcon = (page: Page) =>
  page.locator('.karte-eig li').evaluateAll((punkte) => ({
    punkte: punkte.length,
    daneben: punkte.flatMap((li) => {
      const icon = li.querySelector('svg')?.getBoundingClientRect();
      const text = li.querySelector(':scope > span')?.getBoundingClientRect();
      if (icon && text && text.left >= icon.right && text.top < icon.bottom) return [];
      return [
        `${(li.textContent ?? '').trim().slice(0, 40)}: icon ${JSON.stringify(icon)}, text ${JSON.stringify(text)}`,
      ];
    }),
  }));

/**
 * The fields of the manufacturer claims, found without assuming their markup: the blocks after the heading `titel` up to
 * the next H1 to H3, in them every dt (the label of a claim), and for each the largest box around it that holds no
 * other dt (the row of the list; the card in the layout before M24). For each field: its label, its box, whether it lies
 * in the viewport, the boxes that cut it off (an ancestor that hides or scrolls its overflow and does not hold the
 * whole field), the share of its inner height its text covers (from the top of the first line of text to the bottom of
 * the last), and where its dt and dd stand. Also every element of the block that scrolls sideways, and the elements of
 * the block reached by Tab.
 */
const angabenLage = (page: Page, titel: string) =>
  page.evaluate((t) => {
    const h = [...document.querySelectorAll('main h2, main h3, main h4')].find(
      (e) => (e.textContent ?? '').trim() === t,
    )!;
    const bloecke: Element[] = [];
    for (let e = h.nextElementSibling; e && !/^H[1-3]$/.test(e.tagName); e = e.nextElementSibling) bloecke.push(e);
    const dts = bloecke.flatMap((b) => [...b.querySelectorAll('dt')]);
    const kurz = (el: Element) => `${el.tagName}.${[...el.classList].join('.')}`;
    const felder = dts.map((dt) => {
      let feld: Element = dt;
      while (feld.parentElement && !bloecke.includes(feld) && feld.parentElement.querySelectorAll('dt').length === 1)
        feld = feld.parentElement;
      const k = feld.getBoundingClientRect();
      const s = getComputedStyle(feld);
      const innen =
        k.height -
        parseFloat(s.paddingTop) -
        parseFloat(s.paddingBottom) -
        parseFloat(s.borderTopWidth) -
        parseFloat(s.borderBottomWidth);
      const bereich = document.createRange();
      bereich.selectNodeContents(feld);
      const zeilen = [...bereich.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
      const text = zeilen.length ? Math.max(...zeilen.map((r) => r.bottom)) - Math.min(...zeilen.map((r) => r.top)) : 0;
      const abgeschnitten: string[] = [];
      for (let a = feld.parentElement; a && a !== document.documentElement; a = a.parentElement) {
        if (getComputedStyle(a).overflowX === 'visible' && getComputedStyle(a).overflowY === 'visible') continue;
        const r = a.getBoundingClientRect();
        if (k.left < r.left - 0.5 || k.right > r.right + 0.5 || k.top < r.top - 0.5 || k.bottom > r.bottom + 0.5)
          abgeschnitten.push(kurz(a));
      }
      const dd = dt.nextElementSibling?.tagName === 'DD' ? dt.nextElementSibling : feld.querySelector('dd');
      const d = dt.getBoundingClientRect();
      const w = dd?.getBoundingClientRect();
      return {
        name: (dt.textContent ?? '').trim(),
        feld: kurz(feld),
        imBild: k.left >= -0.5 && k.right <= innerWidth + 0.5,
        abgeschnitten,
        anteil: innen > 0 ? text / innen : 1,
        hoehe: Math.round(k.height),
        // the value beside its name (right of it, its first line beside the name) and where it starts
        daneben: w ? w.left >= d.right - 0.5 && w.top < d.bottom : false,
        wertLinks: w ? Math.round(w.left * 2) / 2 : NaN,
      };
    });
    return {
      felder,
      scrollen: bloecke
        .flatMap((b) => [b, ...b.querySelectorAll('*')])
        .filter((e) => e.scrollWidth > e.clientWidth + 0.5 && /auto|scroll/.test(getComputedStyle(e).overflowX))
        .map(kurz),
      tab: bloecke.flatMap((b) => [b, ...b.querySelectorAll('[tabindex]')]).filter((e) => e.hasAttribute('tabindex'))
        .length,
    };
  }, titel);

/** The fields of the manufacturer claims as angabenLage gives them, checked: see the comment at the top (M24). */
function pruefeAngaben(lage: Awaited<ReturnType<typeof angabenLage>>, anzahl: number, wo: string) {
  const zeigen = JSON.stringify(lage.felder);
  expect(lage.felder.length, `fields of the claims ${wo} (control); ${zeigen}`).toBe(anzahl);
  expect(lage.scrollen, `elements of the block that scroll sideways ${wo}`).toEqual([]);
  expect(lage.tab, `elements of the block reached by Tab ${wo}`).toBe(0);
  expect(
    lage.felder.filter((f) => !f.imBild || f.abgeschnitten.length > 0),
    `fields not wholly in view ${wo}`,
  ).toEqual([]);
  expect(
    lage.felder.filter((f) => f.anteil < 0.5),
    `fields mostly empty (their text covers less than half of their height) ${wo}`,
  ).toEqual([]);
  expect(
    lage.felder.filter((f) => !f.daneben),
    `fields whose value is not to the right of its name ${wo}`,
  ).toEqual([]);
  expect(new Set(lage.felder.map((f) => f.wertLinks)).size, `the values start in line ${wo}; ${zeigen}`).toBe(1);
}

/** Opens a closed details element by the title in its summary and waits until it is open. */
async function oeffnen(page: Page, titel: string) {
  const details = page.locator('details').filter({ has: page.locator('summary').getByText(titel, { exact: true }) });
  await expect(details).toHaveCount(1);
  await details.locator('summary').getByText(titel, { exact: true }).click();
  await expect(details).toHaveJSProperty('open', true);
}

/** Opens the own measurements and the operator's text under "Ausführlich" / "In detail". */
async function allesOeffnen(page: Page, sprache: Sprache) {
  await oeffnen(page, SOLL[sprache].eigene);
  await oeffnen(page, SOLL[sprache].ausfuehrlich);
}

async function axe(page: Page): Promise<string[]> {
  const ergebnis = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  return ergebnis.violations.map((v) => `${v.id} (${v.nodes.length}x): ${v.help}`);
}

for (const sprache of SPRACHEN) {
  const soll = SOLL[sprache];
  const text = textVon(sprache);
  const daten = text.daten as { h1: string; title: string; description: string; einleitung?: string };

  test(
    `${sprache}: product page – head, labels, assessment, ranks, manufacturer data, first phone screen, no overflow, axe light`,
    { tag: NUR_MOBIL_HELL },
    async ({ page, request, baseURL }) => {
      const fehler = fehlerSammeln(page);
      await page.setViewportSize({ width: 390, height: 844 });
      const antwort = await page.goto(text.pfad);
      expect(antwort?.status()).toBe(200);

      await test.step('first phone screen: H1, lead and assessment visible without scrolling', async () => {
        const h1 = page.getByRole('heading', { level: 1 });
        await expect(h1).toHaveCount(1);
        await expect(h1).toHaveText(daten.h1);
        // the sentence under the H1: `einleitung`, without it the description (tests/unit/produktseite-layout.test.ts)
        const lead = page.getByText(daten.einleitung ?? daten.description, { exact: true });
        const box = page.getByRole('complementary', { name: soll.einschaetzung });
        expect(await page.evaluate(() => window.scrollY)).toBe(0);
        for (const [name, l] of [
          ['H1', h1],
          ['lead', lead],
          ['assessment', box],
        ] as const) {
          await expect(l, name).toBeVisible();
          const r = (await l.boundingBox())!;
          expect({ name, oben: r.y >= 0, unten: r.y + r.height <= 844 }).toEqual({ name, oben: true, unten: true });
        }
        expect(await ueberlauf(page), 'horizontal scrolling at 390 px').toBeLessThanOrEqual(0);
      });

      await test.step('head: title, indexable (canonical, og:url, hreflang, switcher, sitemap), JSON-LD only WebPage and BreadcrumbList', async () => {
        await expect(page).toHaveTitle(`${daten.title} | ${SEITENNAMEN[sprache]}`);
        expect(text.noindex, 'the product text says noindex').toBe(false);
        const paar = produktPaareAusQuellen().find((p) => p[sprache] === text.pfad);
        expect(paar, 'the pair of the page (control)').toBeDefined();
        const kopf = await page.evaluate(() => {
          const ziel = (e: Element, a: string) => new URL(e.getAttribute(a) ?? '', location.href).href;
          return {
            robots: [...document.querySelectorAll('meta[name="robots"]')].map((m) => m.getAttribute('content')),
            canonical: [...document.querySelectorAll('link[rel="canonical"]')].map((l) => ziel(l, 'href')),
            ogUrl: [...document.querySelectorAll('meta[property="og:url"]')].map((m) => ziel(m, 'content')),
            hreflang: [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => [
              l.getAttribute('hreflang'),
              ziel(l, 'href'),
            ]),
            umschalter: [...document.querySelectorAll('header a[hreflang]')].map((a) => [
              a.getAttribute('hreflang'),
              ziel(a, 'href'),
              a.getAttribute('aria-current'),
            ]),
          };
        });
        const pfad = (u: string) => ohneBasisPfad(u, baseURL!);
        expect(
          {
            robots: kopf.robots,
            canonical: kopf.canonical.map(pfad),
            ogUrl: kopf.ogUrl.map(pfad),
            hreflang: kopf.hreflang.map(([h, u]) => [h, pfad(u!)]),
            umschalter: kopf.umschalter.map(([h, u, aktuell]) => [h, pfad(u!), aktuell]),
          },
          'indexable, with its pair',
        ).toEqual({
          robots: [],
          canonical: [text.pfad],
          ogUrl: [text.pfad],
          hreflang: [
            ['de', paar!.de],
            ['en', paar!.en],
            ['x-default', paar!.de],
          ],
          umschalter: [
            ['de', paar!.de, sprache === 'de' ? 'page' : null],
            ['en', paar!.en, sprache === 'en' ? 'page' : null],
          ],
        });
        const knoten = (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap(
          (j) => [JSON.parse(j)].flat() as Record<string, unknown>[],
        );
        expect(knoten.map((k) => k['@type']).sort()).toEqual(['BreadcrumbList', 'WebPage']);
        const alleTypen = JSON.stringify(knoten).match(/"@type":"[^"]+"/g) ?? [];
        expect(alleTypen.filter((t) => /Product|Review|Article|BlogPosting|Rating/.test(t))).toEqual([]);
        const webseite = knoten.find((k) => k['@type'] === 'WebPage')!;
        expect(webseite.name).toBe(daten.h1);
        expect(ohneBasisPfad(String(webseite.url), baseURL!)).toBe(text.pfad);
        const krumen = (
          knoten.find((k) => k['@type'] === 'BreadcrumbList')!.itemListElement as Record<string, unknown>[]
        ).map((e) => [e.position, e.name, ohneBasisPfad(String(e.item), baseURL!)]);
        expect(krumen).toEqual([
          [1, soll.krumen[0], sprache === 'en' ? 'en/' : ''],
          [2, soll.krumen[1], soll.vergleich],
          [3, soll.krumen[2], text.pfad],
        ]);
        const sitemap = (await seitenAusSitemap(request)).map((p) => ohneBasisPfad(p, baseURL!));
        expect(sitemap.length, 'pages in the sitemap').toBeGreaterThan(10);
        expect(sitemap.filter((p) => p.includes('forest-fundamentals-beast-8')).sort(), 'in the sitemap').toEqual(
          [paar!.de, paar!.en].sort(),
        );
      });

      await test.step('label of measurements, no test results, no word of ignition tests', async () => {
        const main = page.getByRole('main');
        await expect(main.getByText(soll.label, { exact: true })).toBeVisible();
        await expect(main.getByText(soll.labelTests)).toHaveCount(0);
        const inhalt = (await main.textContent()) ?? '';
        expect(inhalt.match(/zünd|ignition/gi), 'ignition tests').toBeNull();
      });

      await test.step('the box: the operator’s verdict as its title, under it only the sentence on the ranks, a link to them', async () => {
        const box = page.getByRole('complementary', { name: soll.einschaetzung });
        await expect(box.locator('p'), 'the title and the one paragraph under it').toHaveText([
          soll.einschaetzung,
          soll.zuDenPlaetzen,
        ]);
        const link = box.getByRole('link');
        await expect(link, 'the only link in the box').toHaveCount(1);
        await expect(link).toHaveAccessibleName(soll.zuDenPlaetzen);
        await expect(link).toHaveAttribute('href', '#plaetze');
        await expect(link).toBeVisible();
      });

      await test.step('ranks by measurement, the mean as the last row, set apart; no tie marks', async () => {
        const abschnitt = page.locator('section').filter({ has: page.getByRole('heading', { name: soll.plaetze }) });
        const tabelle = abschnitt.getByRole('table');
        await expect(tabelle).toHaveCount(1);
        const t = await tabelle.evaluate((tab) => {
          const norm = (x: string | null) => (x ?? '').replace(/\s+/g, ' ').trim();
          const zeilen = [...tab.querySelectorAll('tr')];
          // the look of the value cells (td) of a row: weight of the type, width of the line above
          const stil = (tr: Element) =>
            [...tr.querySelectorAll('td')].map((c) => {
              const cs = getComputedStyle(c);
              return { gewicht: Number(cs.fontWeight), linie: parseFloat(cs.borderTopWidth) };
            });
          const letzte = zeilen.at(-1)!;
          return {
            zeilen: zeilen.map((r) => [...r.querySelectorAll('th, td')].map((c) => norm(c.textContent))),
            // the head of the last row: a row header, and the last row in the body of the table
            letzteKopf: letzte.querySelector('th')?.getAttribute('scope') ?? null,
            imRumpf: letzte.parentElement?.tagName ?? null,
            letzte: stil(letzte),
            davor: stil(zeilen.at(-2)!),
            text: norm(tab.closest('section')!.textContent),
            absaetze: [...tab.closest('section')!.querySelectorAll('p')].map((x) => norm(x.textContent)),
          };
        });
        expect(t.zeilen, 'head, a row per measurement, the mean last').toEqual([
          [...soll.kopf],
          ...soll.zeilen.map((z) => [...z]),
          [...soll.mittelZeile],
        ]);
        expect([t.letzteKopf, t.imRumpf], 'the mean row: a row header, in the body').toEqual(['row', 'TBODY']);
        // set apart from the row above it: bolder type or a stronger line above, in every value cell
        expect(t.letzte.length, 'value cells (control)').toBe(2);
        expect(
          t.letzte.map((c, i) => c.gewicht > t.davor[i]!.gewicht || c.linie > t.davor[i]!.linie),
          `the mean row set apart (${JSON.stringify({ letzte: t.letzte, davor: t.davor })})`,
        ).toEqual([true, true]);
        await expect(tabelle.getByRole('row').last()).toBeVisible();
        // no tie marks: no asterisk in the section, no line naming shared places; the note on the method stays
        expect(t.text.includes('*'), 'an asterisk in the section').toBe(false);
        expect(t.text.match(soll.gleichauf), 'the line on shared places').toBeNull();
        expect(t.absaetze.length, 'paragraphs in the section').toBe(1);
        expect(t.absaetze[0]).toContain(soll.methode);
        await expect(abschnitt.locator('p')).toBeVisible();
      });

      await test.step('the verdict: the text of the product text, then the origin of the sample; the old sentence nowhere', async () => {
        const fazit = page.locator('section[aria-labelledby="fazit"]');
        const absaetze = (await fazit.locator('p').allTextContents()).map((x) => x.replace(/\s+/g, ' ').trim());
        const textFazit = String((textVon(sprache).daten as { fazit: string }).fazit);
        expect(absaetze, 'the verdict, then the origin').toEqual([textFazit, soll.herkunft]);
        await expect(fazit.getByText(soll.herkunft, { exact: true })).toBeVisible();
        // the sentence on buying the set stood at the end of the verdict; it is gone from the product text and the
        // page (the operator's text under "Ausführlich" never had it)
        expect(textFazit, 'the verdict of the product text').not.toContain(soll.alterSatz);
        expect(absaetzeVon(sprache).join(' '), 'the operator text').not.toContain(soll.alterSatz);
        expect(((await page.getByRole('main').textContent()) ?? '').replace(/\s+/g, ' ')).not.toContain(soll.alterSatz);
      });

      await test.step('order of the sections; strengths and weaknesses shown; the operator text under a closed details', async () => {
        const eig = await page.evaluate(() => {
          const norm = (t: string | null | undefined) => (t ?? '').replace(/\s+/g, ' ').trim();
          const abschnitt = document.querySelector('main section[aria-labelledby="eigenschaften"]')!;
          return {
            abschnitte: [...document.querySelectorAll('main section')].map((s) => [
              s.getAttribute('aria-labelledby'),
              s.querySelector(':scope > h2')?.id ?? null,
            ]),
            karten: [...abschnitt.querySelectorAll('h3')]
              .filter((h) => h.closest('details') === null)
              .map((h) => {
                const karte = h.parentElement!;
                return {
                  titel: norm(h.textContent),
                  punkte: [...karte.querySelectorAll('li')].map((li) => ({
                    text: norm(li.textContent),
                    links: [...li.querySelectorAll('a')].map((a) => a.href),
                    sichtbar: li.checkVisibility(),
                  })),
                  // the icons, one per point, hidden from assistive technology
                  icons: [...karte.querySelectorAll('li')].map((li) =>
                    [...li.querySelectorAll('svg')].map((svg) => svg.getAttribute('aria-hidden')),
                  ),
                };
              }),
            details: [...abschnitt.querySelectorAll('details')].map((d) => ({
              offen: (d as HTMLDetailsElement).open,
              titel: norm(d.querySelector('summary')?.textContent),
              absaetze: [...d.querySelectorAll('p')].map((p) => norm(p.textContent)),
              sichtbar: [...d.querySelectorAll('p')].some((p) => p.checkVisibility()),
            })),
          };
        });
        expect(eig.abschnitte, 'the sections, in order').toEqual(ABSCHNITTE.map((id) => [id, id]));
        const { vorteile, nachteile } = punkteVon(sprache);
        expect(vorteile.length * nachteile.length, 'strengths and weaknesses in the text (control)').toBeGreaterThan(0);
        const ziel = (href: string) => [ohneBasisPfad(href, baseURL!), decodeURIComponent(new URL(href).hash.slice(1))];
        expect(
          eig.karten.map((k) => ({
            titel: k.titel,
            punkte: k.punkte.map((p) => ({ text: p.text, links: p.links.map(ziel), sichtbar: p.sichtbar })),
            icons: k.icons,
          })),
        ).toEqual(
          [
            [soll.staerken, vorteile],
            [soll.schwaechen, nachteile],
          ].map(([titel, punkte]) => ({
            titel,
            punkte: (punkte as typeof vorteile).map((p) => ({ ...p, sichtbar: true })),
            icons: (punkte as typeof vorteile).map(() => ['true']),
          })),
        );
        // the links of the points stay in the language of the page (to the comparison: vergleichstest/, en/comparison/)
        const ziele = [...vorteile, ...nachteile].flatMap((p) => p.links);
        expect(ziele.length, 'links in the points (control)').toBeGreaterThan(0);
        for (const [pfad] of ziele) expect(pfad.startsWith('en/'), pfad).toBe(sprache === 'en');
        for (const titel of [soll.staerken, soll.schwaechen])
          await expect(page.getByRole('heading', { level: 3, name: titel, exact: true })).toBeVisible();
        // the operator's whole text, under "Ausführlich" / "In detail", closed as loaded
        expect(eig.details).toEqual([
          { offen: false, titel: soll.ausfuehrlich, absaetze: absaetzeVon(sprache), sichtbar: false },
        ]);
        // at the default font size each text beside its icon
        const n = await nebenIcon(page);
        expect(n.punkte, 'points (control)').toBe(vorteile.length + nachteile.length);
        expect(n.daneben, 'points whose text is not beside its icon at 390 px').toEqual([]);
      });

      await test.step('manufacturer data as a list under a heading of their own, with source and date, apart from my measurements', async () => {
        await expect(page.getByRole('heading', { name: soll.hersteller, exact: true })).toBeVisible();
        const teil = await page.evaluate(
          ([titel, eigene, quelle]) => {
            const h = [...document.querySelectorAll('main h2, main h3, main h4')].find(
              (e) => (e.textContent ?? '').trim() === titel,
            )!;
            const danach: Element[] = [];
            for (let e = h.nextElementSibling; e && !/^H[1-3]$/.test(e.tagName); e = e.nextElementSibling)
              danach.push(e);
            const details = [...document.querySelectorAll('main details')].find((d) =>
              (d.querySelector('summary')?.textContent ?? '').includes(eigene),
            );
            return {
              inDetails: h.closest('details') !== null,
              text: danach
                .map((e) => e.textContent ?? '')
                .join(' ')
                .replace(/\s+/g, ' '),
              links: danach.flatMap((e) =>
                [...e.querySelectorAll('a')].map((a) => ({
                  href: a.href,
                  // the classification of a value: a link in its row
                  einordnung: a.closest('dl') !== null,
                })),
              ),
              eigene: details ? (details.textContent ?? '').replace(/\s+/g, ' ') : null,
              main: document.querySelector('main')!.textContent ?? '',
              // the definition lists of the block, by class
              listen: danach
                .flatMap((e) => [...(e.matches('dl') ? [e] : []), ...e.querySelectorAll('dl')])
                .map((dl) => dl.className),
              reihen: danach.flatMap((e) =>
                [...e.querySelectorAll('dl > div')].map((reihe) => ({
                  // the lines it shows (label, value), so they are apart on screen
                  zeilen: (reihe as HTMLElement).innerText
                    .split('\n')
                    .map((z) => z.replace(/\s+/g, ' ').trim())
                    .filter(Boolean),
                  // its text without styles: the parts apart by white space
                  text: (reihe.textContent ?? '').replace(/\s+/g, ' ').trim(),
                  // dl > div > dt, dd: the label the term of its value
                  aufbau: [reihe.className, ...[...reihe.children].map((x) => x.tagName)],
                })),
              ),
              // the source line: the paragraph with the link to the source
              quellzeile: danach
                .filter((e) => e.tagName === 'P' && [...e.querySelectorAll('a')].some((a) => a.href === quelle))
                .map((e) => (e.textContent ?? '').replace(/\s+/g, ' ').trim()),
            };
          },
          [soll.hersteller, soll.eigene, QUELLE] as const,
        );
        expect(teil.inDetails, 'manufacturer data inside my measurements').toBe(false);
        expect(teil.text).toContain(soll.abgerufen);
        // a row per claim of the product text and nothing else: its label and its value (no claim of the text has a
        // classification since the operator's release of 18 December 2026)
        const angaben = (
          textVon(sprache).daten.hersteller as { angaben: { merkmal: string; wert: string; einordnung?: unknown }[] }
        ).angaben;
        expect(
          angaben.filter((a) => a.einordnung !== undefined).map((a) => a.merkmal),
          'claims with a classification in the product text (control)',
        ).toEqual([]);
        expect(angaben.length, 'claims in the product text (control)').toBeGreaterThan(1);
        const erwartet = angaben.map((a) => [a.merkmal, a.wert]);
        expect(teil.listen, 'the definition lists of the block').toEqual(['hersteller-angaben']);
        expect(
          teil.reihen.map((k) => k.zeilen),
          'the rows, line by line',
        ).toEqual(erwartet);
        expect(
          teil.reihen.map((k) => k.text),
          'the rows as text, without styles',
        ).toEqual(erwartet.map((z) => z.join(' ')));
        expect(
          teil.reihen.map((k) => k.aufbau),
          'each row a term and its definition',
        ).toEqual(erwartet.map(() => ['mess-reihe mess-text', 'DT', 'DD']));
        // as assistive technology gets them: the labels are terms, the values their definitions
        const liste = page.locator('dl.hersteller-angaben');
        const norm = (ts: string[]) => ts.map((t) => t.replace(/\s+/g, ' ').trim());
        expect(norm(await liste.getByRole('term').allTextContents()), 'terms').toEqual(erwartet.map(([l]) => l));
        expect(norm(await liste.getByRole('definition').allTextContents()), 'definitions').toEqual(
          erwartet.flatMap(([, ...werte]) => werte),
        );
        // no row for the manufacturer's length or diameter, none of their values, the note on the width nowhere
        expect(teil.reihen.map((k) => k.zeilen[0]!).filter((l) => soll.ohneKarte.includes(l as never))).toEqual([]);
        expect(soll.herstellerMasse.filter((m) => teil.text.includes(m))).toEqual([]);
        expect(teil.main.match(BREITE), 'the note on the width on the page').toBeNull();
        expect(teil.quellzeile, 'the source line').toHaveLength(1);
        expect(teil.quellzeile[0]).toContain(soll.abgerufen);
        // the source, and no other link in the block: none in the rows
        expect(teil.links.map((l) => l.href)).toEqual([QUELLE]);
        expect(
          teil.links.filter((l) => l.einordnung),
          'links in the rows',
        ).toEqual([]);
        expect(teil.eigene, 'my measurements').not.toBeNull();
        expect(teil.eigene!.match(soll.herstellerWort), 'manufacturer in my measurements').toBeNull();
        expect(teil.eigene!).not.toContain(soll.herstellerMasse[0]);
      });

      await test.step('390 px (M24): every manufacturer claim readable without swiping, no field mostly empty, the value right of its name', async () => {
        const angaben = (textVon(sprache).daten.hersteller as { angaben: unknown[] }).angaben;
        pruefeAngaben(await angabenLage(page, soll.hersteller), angaben.length, 'at 390 px');
        await expect(page.getByRole('region', { name: soll.hersteller }), 'a region to scroll').toHaveCount(0);
      });

      await test.step('320 px: each point of strengths and weaknesses beside its icon at the default font size', async () => {
        await page.setViewportSize({ width: 320, height: 800 });
        const n = await nebenIcon(page);
        expect(n.punkte, 'points (control)').toBeGreaterThan(0);
        expect(n.daneben, 'points whose text is not beside its icon at 320 px').toEqual([]);
      });

      await test.step('360 px: no horizontal scrolling; axe light with my measurements and the operator text opened', async () => {
        await page.setViewportSize({ width: 360, height: 800 });
        expect(await ueberlauf(page), 'horizontal scrolling at 360 px').toBeLessThanOrEqual(0);
        await allesOeffnen(page, sprache);
        await expect(
          page.locator('section[aria-labelledby="eigenschaften"] details p').first(),
          'the operator text, opened',
        ).toBeVisible();
        expect(await ueberlauf(page), 'horizontal scrolling at 360 px, opened').toBeLessThanOrEqual(0);
        expect(await axe(page)).toEqual([]);
        expect(fehler).toEqual([]);
      });

      await test.step('the link in the assessment box leads to the ranks: their heading in view', async () => {
        const ziel = page.locator('[id="plaetze"]');
        await expect(ziel, 'the target, once').toHaveCount(1);
        await expect(ziel).toHaveText(soll.plaetze);
        expect(await ziel.evaluate((h) => h.tagName), 'the target is the heading of the ranks').toBe('H2');
        // Without smooth scrolling (the page scrolls smoothly only without a wish for reduced motion), so the jump is at once.
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await expect(ziel, 'the heading of the ranks out of view before (control)').not.toBeInViewport();
        await page
          .getByRole('complementary', { name: soll.einschaetzung })
          .getByRole('link', { name: soll.zuDenPlaetzen, exact: true })
          .click();
        await expect(page).toHaveURL(/#plaetze$/);
        await expect(ziel, 'the heading of the ranks in view').toBeInViewport();
      });
    },
  );

  test(
    `${sprache}: product page on the desktop – manufacturer claims readable, none mostly empty, no overflow, axe dark with all opened`,
    { tag: NUR_DESKTOP_DUNKEL },
    async ({ page }) => {
      const fehler = fehlerSammeln(page);
      await page.goto(text.pfad);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(daten.h1);
      // the manufacturer claims (M24): readable without scrolling, no field mostly empty, the value right of its name
      const angaben = (text.daten.hersteller as { angaben: unknown[] }).angaben;
      pruefeAngaben(await angabenLage(page, soll.hersteller), angaben.length, 'at 1280 px');
      const n = await nebenIcon(page);
      expect(n.punkte, 'points of strengths and weaknesses (control)').toBeGreaterThan(0);
      expect(n.daneben, 'points whose text is not beside its icon at 1280 px').toEqual([]);
      await allesOeffnen(page, sprache);
      expect(await ueberlauf(page), 'horizontal scrolling').toBeLessThanOrEqual(0);
      expect(await axe(page)).toEqual([]);
      expect(fehler).toEqual([]);
    },
  );

  test(
    `${sprache}: the comparison links the set name on its card to the product page, no other card, and the link leads there`,
    { tag: sprache === 'de' ? NUR_MOBIL_HELL : NUR_DESKTOP_DUNKEL },
    async ({ page, baseURL }) => {
      await page.goto(soll.vergleich);
      // The names of the sets: the headings (h4) of the cards, one per card.
      const karten = page.locator('ul.set-karten > li');
      await expect(karten, 'cards of the sets').toHaveCount(13);
      const namen = karten.getByRole('heading', { level: 4 });
      await expect(namen, 'names of the sets').toHaveCount(13);
      const ziele = await namen
        .getByRole('link')
        .evaluateAll((as) =>
          as.map((a) => [(a.textContent ?? '').trim(), (a as HTMLAnchorElement).href, a.closest('li')!.id]),
        );
      expect(ziele.map(([name, href, karte]) => [name, ohneBasisPfad(href, baseURL!), karte])).toEqual([
        [soll.setName, text.pfad, 'set-forest-fundamentals-beast-8-zoll'],
      ]);
      // No other link to the product page in the part of the cards.
      expect(
        await page
          .locator('ul.set-karten a')
          .evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href))
          .then((h) => h.filter((x) => ohneBasisPfad(x, baseURL!) === text.pfad)),
        'links to the product page on the cards',
      ).toHaveLength(1);
      await karten
        .getByRole('heading', { level: 4, name: soll.setName, exact: true })
        .getByRole('link', { name: soll.setName })
        .click();
      await expect(page).toHaveURL(new URL(text.pfad, baseURL!.replace(/\/?$/, '/')).href);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(daten.h1);
    },
  );
}

test(
  'links of the article texts to a product page are links to it in the Markdown versions too, never „(Artikel folgt)“ or "(coming soon)"',
  { tag: NUR_MOBIL_HELL },
  async ({ request, baseURL }) => {
    const basis = baseURL!.replace(/\/?$/, '/');
    const produktseiten = new Set(
      SPRACHEN.flatMap((s) => produkttexteAusQuellen(s).filter((t) => !t.noindex)).map((t) => t.pfad),
    );
    expect(produktseiten.size, 'released product pages (control)').toBeGreaterThan(0);
    const holen = async (pfad: string) => {
      const antwort = await request.get(pfad);
      expect(antwort.status(), pfad).toBe(200);
      return antwort.text();
    };
    const nurText = (html: string) =>
      html
        .replace(/<[^>]*>/g, '')
        .replace(/&nbsp;|&#160;/g, '\u00a0')
        .replace(/&amp;/g, '&')
        .replace(/\s+/g, ' ')
        .trim();
    const funde: string[] = [];
    const geprueft: string[] = [];
    for (const a of SPRACHEN.flatMap((s) => veroeffentlichte(s))) {
      const md = markdownPfad(a);
      if (!md) continue;
      const seite = artikelPfad(a);
      const html = await holen(seite);
      const prosa = html.slice(html.search(/<div class="prose">/), html.search(/<section class="quellen"/));
      expect(prosa.length, `/${seite}: article text`).toBeGreaterThan(0);
      const links = [...prosa.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)]
        .map(([, href, inhalt]) => ({
          ziel: ohneBasisPfad(new URL(href.replace(/&amp;/g, '&'), new URL(seite, basis)).href, baseURL!),
          text: nurText(inhalt),
        }))
        .filter((l) => produktseiten.has(l.ziel));
      if (links.length === 0) continue;
      const markdown = (await holen(md)).replace(/\u00a0/g, ' ');
      for (const { ziel, text } of links) {
        const name = text.replace(/\u00a0/g, ' ');
        geprueft.push(`/${seite} → /${ziel}`);
        const alsLink = [...markdown.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)].filter(
          ([, t, z]) => t === name && ohneBasisPfad(z, baseURL!) === ziel,
        );
        if (alsLink.length === 0) funde.push(`${md}: „${name}“ is no link to /${ziel}`);
        for (const folgt of ['(Artikel folgt)', '(coming soon)'])
          if (markdown.includes(`${name} ${folgt}`)) funde.push(`${md}: „${name} ${folgt}“`);
      }
    }
    expect(funde, `checked: ${geprueft.join(', ')}`).toEqual([]);
    // today the parents' article in both languages links the Beast 8 (control that the test finds links); the
    // address in the Markdown version is absolute with the configured SITE_URL, only its path counts
    expect(geprueft, 'links of article texts to product pages').toEqual(
      expect.arrayContaining([
        '/blog/feuerstahl-mit-kindern/ → /vergleichstest/forest-fundamentals-beast-8-zoll/',
        '/en/blog/ferro-rods-with-children/ → /en/comparison/forest-fundamentals-beast-8/',
      ]),
    );
  },
);
