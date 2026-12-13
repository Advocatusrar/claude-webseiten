// The product page of the set Forest Fundamentals Beast 8 (pilot, commit eaa30a6 and the fix round after it), German
// /vergleichstest/forest-fundamentals-beast-8-zoll/ and English /en/comparison/forest-fundamentals-beast-8/, as delivered:
// - head: <title> is the title of the product text with the site name, the H1 (one) is its h1, meta robots noindex while
//   the text says so; the JSON-LD holds a WebPage and a BreadcrumbList (start, comparison, the page) and nothing else,
//   no Product, Review or article anywhere in it; the page is not in the sitemap;
// - the label "Mit eigenen Messungen" / "With my own measurements" and never the label of test results; the main
//   content says nothing about ignition tests (Zündtest, ignition);
// - the operator's assessment in a box of its own, named by it ("Meine Gesamteinschätzung: Platz 3 von 13 gemessenen
//   Sets"), marked as his own judgement;
// - the ranks by measurement as computed from the product files on 13 December 2026: 1 of 13, 2 of 13, 2 of 12, 6 of
//   13, 8 of 13 with the values 11,7 cm, 20,3 cm, 34 cm, 12,7 mm, 3,5 cm; a rank with a tie carries "*", and the line
//   below names exactly those measurements; the mean of the places 3,8, rank 2 of 13;
// - the manufacturer specifications under a heading of their own, outside the own measurements (which name no
//   manufacturer and none of his values), with length and diameter (203,2 mm, 12,7 mm), the link to the manufacturer
//   page and the date it was retrieved;
// - on a phone (390 × 844, as loaded, nothing opened) H1, lead and assessment lie fully in the first screen; no
//   horizontal scrolling at 390 and 360 px (mobil-hell) nor at 1280 px (desktop-dunkel); no JavaScript error; axe finds
//   no WCAG 2.1 A/AA violation, light on the phone and dark on the desktop, with the own measurements opened;
// - the comparison page links the name of the set in its measurement table (German "Forest Fundamentals Beast 8 Zoll",
//   English its name_en "Forest Fundamentals Beast 8 (8 inch)") to the product page in its language, and no other row
//   (no other set has a product page), and the link leads there.
// The product pages are not in the sitemap, so seiten.spec.ts does not reach them; the pairs, switcher, hreflang and
// links between the languages: sprachen.spec.ts; the og:image: bilder.spec.ts; the computed numbers:
// tests/unit/messdaten-plaetze.test.ts. Content and phone in mobil-hell, desktop in desktop-dunkel: each check once.
// The values are those of the product files as committed on 13 December 2026; a new import with other values has to
// update them (as in messdaten.test.ts).
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { ohneBasisPfad, seitenAusSitemap, SEITENNAMEN, type Sprache } from './hilfen';
import { produkttexteAusQuellen, type Produkttextquelle } from './produktquellen';
import { NUR_DESKTOP_DUNKEL, NUR_MOBIL_HELL } from './projekte';

const QUELLE = 'https://forestfundamentals.com/products/beast-fire-starter%E2%84%A2';

/** What each page has to show, written out (the h1, title and lead come from its product text). */
const SOLL = {
  de: {
    id: 'forest-fundamentals-beast-8-zoll',
    vergleich: 'vergleichstest/',
    setName: 'Forest Fundamentals Beast 8 Zoll',
    krumen: ['Start', 'Vergleichstest', 'Forest Fundamentals Beast 8'],
    label: 'Mit eigenen Messungen',
    labelTests: 'Mit eigenen Testergebnissen',
    einschaetzung: 'Meine Gesamteinschätzung: Platz 3 von 13 gemessenen Sets',
    eigenesUrteil: 'Das ist mein eigenes Urteil.',
    plaetze: 'Plätze je Messwert',
    kopf: ['Messwert', 'Wert', 'Platz'],
    zeilen: [
      ['Nutzbare Stablänge', '11,7 cm', '1 von 13'],
      ['Stab gesamt', '20,3 cm', '2 von 13'],
      ['Freie Schnur (berechnet)', '34 cm', '2 von 12'],
      ['Durchmesser Stab', '12,7 mm', '6 von 13'],
      ['Griff Striker', '3,5 cm', '8 von 13'],
    ],
    mittel: 'Mittelwert der Plätze: 3,8, damit Rang 2 von 13.',
    eigene: 'Meine Messungen im Überblick',
    hersteller: 'Herstellerangaben',
    herstellerWerte: ['203,2 mm', '12,7 mm'],
    abgerufen: 'abgerufen am 13. Dezember 2026',
    herstellerWort: /Hersteller/,
  },
  en: {
    id: 'forest-fundamentals-beast-8',
    vergleich: 'en/comparison/',
    // name_en of the set ("Zoll" is German; glossary: inch), as the English comparison shows it
    setName: 'Forest Fundamentals Beast 8 (8 inch)',
    krumen: ['Home', 'Comparison', 'Forest Fundamentals Beast 8'],
    label: 'With my own measurements',
    labelTests: 'With my own test results',
    einschaetzung: 'My overall assessment: 3rd place out of 13 measured sets',
    eigenesUrteil: 'This is my own judgement.',
    plaetze: 'Ranks by measurement',
    kopf: ['Measurement', 'Value', 'Rank'],
    zeilen: [
      ['Usable rod length', '11.7 cm', '1 of 13'],
      ['Overall rod length', '20.3 cm', '2 of 13'],
      ['Free cord (calculated)', '34 cm', '2 of 12'],
      ['Rod diameter', '12.7 mm', '6 of 13'],
      ['Striker handle', '3.5 cm', '8 of 13'],
    ],
    mittel: 'Average rank: 3.8, which gives it rank 2 of 13.',
    eigene: 'My measurements at a glance',
    hersteller: 'Manufacturer specifications',
    herstellerWerte: ['203.2 mm', '12.7 mm'],
    abgerufen: 'retrieved on 13 December 2026',
    herstellerWort: /manufacturer/i,
  },
} as const;
const SPRACHEN: Sprache[] = ['de', 'en'];

/** The product text of the page (source file), so that h1, title and lead are what the operator wrote. */
function textVon(sprache: Sprache): Produkttextquelle {
  const t = produkttexteAusQuellen(sprache).find((x) => x.id === SOLL[sprache].id);
  if (!t) throw new Error(`product text ${SOLL[sprache].id} (${sprache}) not found`);
  return t;
}

/** Collects JavaScript errors of the page from now on. */
function fehlerSammeln(page: Page): string[] {
  const fehler: string[] = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  return fehler;
}

const ueberlauf = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

/** Opens the own measurements (a closed details element) and waits until it is open. */
async function eigeneOeffnen(page: Page, sprache: Sprache) {
  const details = page.locator('details').filter({ hasText: SOLL[sprache].eigene });
  await details.getByText(SOLL[sprache].eigene, { exact: true }).click();
  await expect(details).toHaveJSProperty('open', true);
}

async function axe(page: Page): Promise<string[]> {
  const ergebnis = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  return ergebnis.violations.map((v) => `${v.id} (${v.nodes.length}x): ${v.help}`);
}

for (const sprache of SPRACHEN) {
  const soll = SOLL[sprache];
  const text = textVon(sprache);
  const daten = text.daten as { h1: string; title: string; description: string };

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
        const lead = page.getByText(daten.description, { exact: true });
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

      await test.step('head: title, noindex, JSON-LD only WebPage and BreadcrumbList; not in the sitemap', async () => {
        await expect(page).toHaveTitle(`${daten.title} | ${SEITENNAMEN[sprache]}`);
        expect(text.noindex, 'the product text says noindex').toBe(true);
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /\bnoindex\b/);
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
        expect(sitemap.filter((p) => p.includes('forest-fundamentals-beast-8'))).toEqual([]);
      });

      await test.step('label of measurements, no test results, no word of ignition tests', async () => {
        const main = page.getByRole('main');
        await expect(main.getByText(soll.label, { exact: true })).toBeVisible();
        await expect(main.getByText(soll.labelTests)).toHaveCount(0);
        const inhalt = (await main.textContent()) ?? '';
        expect(inhalt.match(/zünd|ignition/gi), 'ignition tests').toBeNull();
      });

      await test.step('the assessment box: the operator’s own judgement', async () => {
        const box = page.getByRole('complementary', { name: soll.einschaetzung });
        await expect(box).toContainText(soll.einschaetzung);
        await expect(box).toContainText(soll.eigenesUrteil);
      });

      await test.step('ranks by measurement and the mean', async () => {
        const abschnitt = page.locator('section').filter({ has: page.getByRole('heading', { name: soll.plaetze }) });
        const tabelle = abschnitt.getByRole('table');
        await expect(tabelle).toHaveCount(1);
        const zeilen = await tabelle
          .getByRole('row')
          .evaluateAll((rs) =>
            rs.map((r) =>
              [...r.querySelectorAll('th, td')].map((c) => (c.textContent ?? '').replace(/\s+/g, ' ').trim()),
            ),
          );
        expect(zeilen[0]).toEqual([...soll.kopf]);
        const rumpf = zeilen.slice(1);
        expect(rumpf.map(([m, w, p]) => [m, w, p.replace(/\*$/, '')])).toEqual(soll.zeilen.map((z) => [...z]));
        // a rank with a tie carries "*", and the note below names exactly those measurements
        const mitStern = rumpf.filter(([, , p]) => p.endsWith('*')).map(([m]) => m);
        expect(mitStern.length, 'ranks shared with other sets').toBeGreaterThan(0);
        const hinweis = abschnitt.locator('p').filter({ hasText: /^\s*\*/ });
        await expect(hinweis).toHaveCount(1);
        await expect(hinweis).toBeVisible();
        const hinweisText = (await hinweis.textContent()) ?? '';
        expect(soll.zeilen.map(([m]) => m).filter((m) => hinweisText.includes(m))).toEqual(mitStern);
        await expect(abschnitt.getByText(soll.mittel, { exact: true })).toBeVisible();
      });

      await test.step('manufacturer data under a heading of its own, with source and date, apart from my measurements', async () => {
        await expect(page.getByRole('heading', { name: soll.hersteller, exact: true })).toBeVisible();
        const teil = await page.evaluate(
          ([titel, eigene]) => {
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
              links: danach.flatMap((e) => [...e.querySelectorAll('a')].map((a) => a.href)),
              eigene: details ? (details.textContent ?? '').replace(/\s+/g, ' ') : null,
            };
          },
          [soll.hersteller, soll.eigene] as const,
        );
        expect(teil.inDetails, 'manufacturer data inside my measurements').toBe(false);
        for (const w of soll.herstellerWerte) expect(teil.text).toContain(w);
        expect(teil.text).toContain(soll.abgerufen);
        expect(teil.links).toEqual([QUELLE]);
        expect(teil.eigene, 'my measurements').not.toBeNull();
        expect(teil.eigene!.match(soll.herstellerWort), 'manufacturer in my measurements').toBeNull();
        expect(teil.eigene!).not.toContain(soll.herstellerWerte[0]);
      });

      await test.step('360 px: no horizontal scrolling; axe light with my measurements opened', async () => {
        await page.setViewportSize({ width: 360, height: 800 });
        expect(await ueberlauf(page), 'horizontal scrolling at 360 px').toBeLessThanOrEqual(0);
        await eigeneOeffnen(page, sprache);
        expect(await ueberlauf(page), 'horizontal scrolling at 360 px, opened').toBeLessThanOrEqual(0);
        expect(await axe(page)).toEqual([]);
        expect(fehler).toEqual([]);
      });
    },
  );

  test(
    `${sprache}: product page on the desktop – no overflow, axe dark with my measurements opened`,
    { tag: NUR_DESKTOP_DUNKEL },
    async ({ page }) => {
      const fehler = fehlerSammeln(page);
      await page.goto(text.pfad);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(daten.h1);
      await eigeneOeffnen(page, sprache);
      expect(await ueberlauf(page), 'horizontal scrolling').toBeLessThanOrEqual(0);
      expect(await axe(page)).toEqual([]);
      expect(fehler).toEqual([]);
    },
  );

  test(
    `${sprache}: the comparison links the set name in its table to the product page, no other row, and the link leads there`,
    { tag: sprache === 'de' ? NUR_MOBIL_HELL : NUR_DESKTOP_DUNKEL },
    async ({ page, baseURL }) => {
      await page.goto(soll.vergleich);
      const zeilenkoepfe = page.getByRole('rowheader');
      expect(await zeilenkoepfe.count(), 'rows of the measurement table').toBeGreaterThanOrEqual(13);
      const ziele = await zeilenkoepfe
        .getByRole('link')
        .evaluateAll((as) => as.map((a) => [(a.textContent ?? '').trim(), (a as HTMLAnchorElement).href]));
      expect(ziele.map(([name, href]) => [name, ohneBasisPfad(href, baseURL!)])).toEqual([[soll.setName, text.pfad]]);
      await page.getByRole('rowheader', { name: soll.setName }).getByRole('link', { name: soll.setName }).click();
      await expect(page).toHaveURL(new URL(text.pfad, baseURL!.replace(/\/?$/, '/')).href);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(daten.h1);
    },
  );
}
