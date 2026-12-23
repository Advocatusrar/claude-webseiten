// The operator's drawing (src/assets/bilder/zeichnung-berge.jpg) on every page exactly once, German and English
// (operator's decision of 23 December 2026; docs/bildnachweise.md, site/CLAUDE.md):
// (1) The delivered HTML of every page of the crawl (crawl.ts: every page of the sitemap, those linked but not in it
//     and the 404 page), no page loaded: the drawing exactly once, one picture with one img of it, and its name nowhere
//     else on the page. At the top only on „Über mich“, Kontakt and the target group page Outdoor of each language
//     (OBEN): inside <main>, directly after the lead, on Kontakt directly after the paragraph with the address that
//     follows the lead („Schreib mir an diese Adresse:“, so the picture comes after the address); class seitenbild,
//     loaded at once (eager, fetchpriority high), with the alt text of the about page of its language (written out in
//     tests/unit/ueber-mich-kontakt.test.ts), and no band. Every other page: the band (div.bergband) directly between
//     </main> and the site footer, holding nothing but the picture (no link, no heading, no text), its img with
//     alt="", loading lazy, no fetch priority, width and height those of the file.
// (2) Phone, 390 × 844, light (mobil-hell only; the tests set the viewport): on Kontakt and Contact the address lies in
//     the first screen as loaded, the drawing below it. The picture of the band on a page (Impressum) spans the window
//     at 3:1; band and picture keep their boxes while the file is held back and once it has loaded (no layout shift);
//     the picture begins where <main> ends and ends where the footer begins, and the band is as high as the picture, so
//     the space between the content and the band is the one between the content and the footer before (the padding of
//     <main>).
// (3) Desktop, dark (desktop-dunkel only): the picture of the band on a page (Legal notice). Operator's decision of
//     23 December 2026 (it replaces the earlier 880 px wide and 260 px high): from a window 900 px wide the picture is
//     as wide as the content of the site header and the footer (their .container without its padding; 1120 px at 1280
//     and 1920 px), its left edge where the footer links begin, and at most 300 px high; below 900 px (899 px here, as
//     at 390 px in (2)) the whole window wide at 3:1. In each case 3:1 until the 300 px stop it, never wider than its
//     file (1200 px; so at 1920 px with the root font size 200 %, where the content is wider, 1200 px inside it),
//     centred, joined to <main> and footer as in (2), cut by object-fit: cover where it is not 3:1; once loaded the file
//     the browser chose (its pixels, not naturalWidth) is not drawn larger (device scale 1, both projects), and the
//     page does not scroll sideways (seiten.spec.ts checks every page at 1280 px). The boxes at 1280 px are the same
//     before and after the file loads. In print (emulated) the band is gone. One page load.
// Target group pages: the drawing stands at the top of Outdoor only while that page has no photo of its own (the page
// decides so, src/pages/blog/zielgruppe/[zielgruppe].astro); it has none (bilder.spec.ts, ZIELGRUPPEN_MIT_FOTO), so
// OBEN names it. Should it get one, its drawing moves to the band and OBEN loses it.
// The images of all pages otherwise (sources, formats, alt texts of the photos): bilder.spec.ts.
import { readFileSync } from 'node:fs';
import { expect, type Page, type Route } from '@playwright/test';
import { istPlatzhalter, SITE } from '../../src/site';
import { zielgruppenMitEnglischerSeite, zielgruppenPfad } from './artikelquellen';
import { bildmasse } from './bilddateien';
import { htmlSeiten, test } from './crawl';
import { ohneBasisPfad, type Sprache } from './hilfen';
import { NUR_DESKTOP_DUNKEL, NUR_MOBIL_HELL } from './projekte';
import { tags } from './sprachen';

/** Name of the source file; its built files are /_astro/zeichnung-berge.<hash>.<format>. */
const ZEICHNUNG = 'zeichnung-berge';
const [DATEI] = bildmasse(readFileSync(new URL(`../../src/assets/bilder/${ZEICHNUNG}.jpg`, import.meta.url)));
/** The about page of each language: its alt text of the drawing is the one for all pages with it at the top. */
const UEBER_MICH: Record<Sprache, string> = { de: 'ueber-mich/', en: 'en/about/' };
const KONTAKT: Record<Sprache, string> = { de: 'kontakt/', en: 'en/contact/' };
/** Pages with the drawing at the top (path without base) and their language; Outdoor in English once it has a page. */
const OBEN: Record<string, Sprache> = {
  [UEBER_MICH.de]: 'de',
  [KONTAKT.de]: 'de',
  [zielgruppenPfad('outdoor', 'de')]: 'de',
  [UEBER_MICH.en]: 'en',
  [KONTAKT.en]: 'en',
  ...(zielgruppenMitEnglischerSeite().includes('outdoor') ? { [zielgruppenPfad('outdoor', 'en')]: 'en' } : {}),
};
const EMAIL = SITE.betreiber.email;
const ADRESSE_GESETZT = !istPlatzhalter(EMAIL);
const HANDY = { width: 390, height: 844 };
/** The operator's band on the desktop (23 December 2026): from this window width as wide as header and footer content. */
const BAND_AB = 900;
/** ... and at most this high. */
const BAND_MAX_HOEHE = 300;

/** Every element with the class bergband (opening tags). */
const BAND_KLASSE = /<[a-z]+\b[^>]*\sclass="(?:[^"]*\s)?bergband(?:\s[^"]*)?"/gi;
/** The band where it belongs: right after </main>, holding only a picture, right before the site footer. */
const BAND =
  /<\/main>\s*<div class="(?:[^"]*\s)?bergband(?:\s[^"]*)?"[^>]*>\s*(<picture\b[^>]*>[\s\S]*?<\/picture>)\s*<\/div>\s*<footer\b[^>]*\sclass="(?:[^"]*\s)?site-footer(?:\s[^"]*)?"/;
/** Text of a piece of HTML, tags removed and white space collapsed. */
const text = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

test.describe('the drawing in the HTML of every page', { tag: NUR_DESKTOP_DUNKEL }, () => {
  test('exactly once per page: at the top of about, contact and outdoor with its alt text, on every other page as the band between <main> and the footer, alt="", lazy', async ({
    crawl,
    baseURL,
  }) => {
    const funde: string[] = [];
    const altOben = new Map<string, string>();
    const mitBand: string[] = [];
    const seiten = htmlSeiten(crawl);
    for (const seite of seiten) {
      const html = seite.text ?? '';
      const p = ohneBasisPfad(seite.url, baseURL!);
      const bilder = [...html.matchAll(/<picture\b[^>]*>[\s\S]*?<\/picture>/gi)].filter((m) =>
        m[0].includes(`/${ZEICHNUNG}.`),
      );
      if (bilder.length !== 1) {
        funde.push(`${p || '/'}: ${bilder.length} picture der Zeichnung`);
        continue;
      }
      const bild = bilder[0];
      const imgs = tags(bild[0], 'img');
      const rest = html.slice(0, bild.index) + html.slice(bild.index + bild[0].length);
      if (imgs.length !== 1) funde.push(`${p || '/'}: ${imgs.length} img im picture der Zeichnung`);
      if (rest.includes(ZEICHNUNG)) funde.push(`${p || '/'}: Zeichnung außerhalb ihres picture genannt`);
      const img = imgs[0] ?? {};
      const baender = html.match(BAND_KLASSE)?.length ?? 0;
      const main = { start: html.search(/<main\b/i), ende: html.search(/<\/main>/i) };

      if (p in OBEN) {
        const vor = html.slice(0, bild.index);
        const davor =
          p === KONTAKT[OBEN[p]] && ADRESSE_GESETZT
            ? /<p class="lead">(?:(?!<\/p>)[\s\S])*<\/p>\s*<p>((?:(?!<\/p>)[\s\S])*)<\/p>\s*$/.exec(vor)
            : /<p class="lead">((?:(?!<\/p>)[\s\S])*)<\/p>\s*$/.exec(vor);
        altOben.set(p, img.alt ?? '');
        const ist = {
          band: baender,
          inMain: main.start >= 0 && main.start < bild.index && bild.index < main.ende,
          davor: davor !== null && (p !== KONTAKT[OBEN[p]] || !ADRESSE_GESETZT || text(davor[1]) === EMAIL),
          klasse: (img.class ?? '').split(/\s+/).includes('seitenbild'),
          loading: img.loading,
          fetchpriority: img.fetchpriority,
          alt: (img.alt ?? '').trim().length > 0,
        };
        const soll = {
          band: 0,
          inMain: true,
          davor: true,
          klasse: true,
          loading: 'eager',
          fetchpriority: 'high',
          alt: true,
        };
        if (JSON.stringify(ist) !== JSON.stringify(soll))
          funde.push(`${p}: oben ${JSON.stringify(ist)} statt ${JSON.stringify(soll)}`);
        continue;
      }

      mitBand.push(p);
      const band = BAND.exec(html);
      const ist = {
        band: baender,
        ort: band !== null && band.index + band[0].indexOf(band[1]) === bild.index,
        nurBild: band !== null && !/<(?:a|h[1-6]|p|figcaption|button)\b/i.test(band[1]) && text(band[1]) === '',
        alt: 'alt' in img ? img.alt : '(fehlt)',
        loading: img.loading,
        fetchpriority: img.fetchpriority ?? '(keine)',
        masse: [img.width, img.height],
      };
      const soll = {
        band: 1,
        ort: true,
        nurBild: true,
        alt: '',
        loading: 'lazy',
        fetchpriority: '(keine)',
        masse: [String(DATEI.breite), String(DATEI.hoehe)],
      };
      if (JSON.stringify(ist) !== JSON.stringify(soll))
        funde.push(`${p || '/'}: Band ${JSON.stringify(ist)} statt ${JSON.stringify(soll)}`);
    }
    expect(funde, 'Zeichnung je Seite').toEqual([]);

    // controls: every page of the sitemap and the 404 page were read, each page with the drawing at the top among them
    expect(seiten.length, 'Seiten im Crawl').toBeGreaterThan(crawl.sitemap.length);
    expect([...altOben.keys()].sort(), 'Seiten mit der Zeichnung oben').toEqual(Object.keys(OBEN).sort());
    expect(mitBand, 'Seiten mit dem Band').toContain(ohneBasisPfad(crawl.unbekannt, baseURL!));
    expect(mitBand.length, 'Seiten mit dem Band').toBe(seiten.length - Object.keys(OBEN).length);
    // one alt text per language: that of the about page
    const abweichend = Object.entries(OBEN)
      .filter(([p, sprache]) => altOben.get(p) !== altOben.get(UEBER_MICH[sprache]))
      .map(([p, sprache]) => `${p}: ${altOben.get(p)} (${UEBER_MICH[sprache]}: ${altOben.get(UEBER_MICH[sprache])})`);
    expect(abweichend, 'Alt-Text wie auf „Über mich“ der Sprache').toEqual([]);
    expect(altOben.get(UEBER_MICH.de), 'deutscher und englischer Alt-Text').not.toBe(altOben.get(UEBER_MICH.en));
  });
});

// --- in the browser -------------------------------------------------------------------------------------------------

type Box = { x: number; y: number; breite: number; hoehe: number };
interface Bandlage {
  /**
   * In the document (not the viewport): the band (div.bergband, on a wide screen wider than its picture), its img (what
   * is seen), the bottom of <main> and the top of the footer.
   */
  band: Box;
  bild: Box;
  mainUnten: number;
  footerOben: number;
  /** Content of the .container of the site header and of the footer (without its padding): left edge and width. */
  kopf: { links: number; breite: number };
  fuss: { links: number; breite: number };
  /** Left edge of the first link of the footer. */
  fussLink: number;
  /** clientWidth and scrollWidth of the root element. */
  viewport: number;
  scrollWidth: number;
  objectFit: string;
  /**
   * Pixels of the file the browser shows (currentSrc), 0 while none has loaded. Not naturalWidth of the img: with a
   * srcset of widths it is divided by the density the browser assumed (1200w for a slot of 1120 px gives 1120).
   */
  datei: { breite: number; hoehe: number };
}

/** Holds back the built files of the drawing until released; afterwards they load normally. */
async function zeichnungZurueckhalten(page: Page) {
  const gehalten: Route[] = [];
  const urls: string[] = [];
  let frei = false;
  await page.route(new RegExp(`/_astro/${ZEICHNUNG}\\.[^/?#]+\\.(?:avif|webp|jpe?g|png)(?:[?#]|$)`), (route) => {
    if (frei) return route.continue();
    urls.push(route.request().url());
    gehalten.push(route);
  });
  return {
    urls,
    freigeben: async () => {
      frei = true;
      await Promise.all(gehalten.splice(0).map((r) => r.continue()));
    },
  };
}

function bandVermessen(page: Page): Promise<Bandlage> {
  return page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
    const box = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      return { x: r.left + scrollX, y: r.top + scrollY, breite: r.width, hoehe: r.height };
    };
    const inhalt = (el: Element) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      const [links, rechts] = [s.paddingLeft, s.paddingRight].map(parseFloat);
      return { links: r.left + scrollX + links, breite: r.width - links - rechts };
    };
    const band = document.querySelector('.bergband')!;
    const img = band.querySelector('img')!;
    const html = document.documentElement;
    const main = box(document.querySelector('main')!);
    const footer = document.querySelector('.site-footer')!;
    const datei = { breite: 0, hoehe: 0 };
    if (img.complete && img.currentSrc) {
      const probe = new Image();
      probe.src = img.currentSrc;
      await probe.decode();
      Object.assign(datei, { breite: probe.naturalWidth, hoehe: probe.naturalHeight });
    }
    return {
      band: box(band),
      bild: box(img),
      mainUnten: main.y + main.hoehe,
      footerOben: box(footer).y,
      kopf: inhalt(document.querySelector('.site-header > .container')!),
      fuss: inhalt(footer.querySelector(':scope > .container')!),
      fussLink: box(footer.querySelector('a')!).x,
      viewport: html.clientWidth,
      scrollWidth: html.scrollWidth,
      objectFit: getComputedStyle(img).objectFit,
      datei,
    };
  });
}

/** Waits until the browser has loaded a file for the band (the one it chose for the current viewport). */
const bandGeladen = (page: Page) =>
  page.waitForFunction(() => {
    const img = document.querySelector<HTMLImageElement>('.bergband img');
    return !!img && img.complete && img.naturalWidth > 0 && img.currentSrc !== '';
  });

/**
 * The picture joins <main> above and the footer below, without a gap (half a pixel for rounding), and the band is as
 * high as its picture.
 */
function anschluss(l: Bandlage, wo: string) {
  const text = `${wo}; ${JSON.stringify(l)}`;
  expect(Math.abs(l.bild.y - l.mainUnten), `${text}: Bild beginnt, wo <main> endet`).toBeLessThan(0.5);
  expect(Math.abs(l.bild.y + l.bild.hoehe - l.footerOben), `${text}: Fußzeile beginnt, wo das Bild endet`).toBeLessThan(
    0.5,
  );
  expect([l.band.y, l.band.hoehe], `${text}: Band so hoch wie sein Bild`).toEqual([l.bild.y, l.bild.hoehe]);
}

test.describe('the drawing on a phone', { tag: NUR_MOBIL_HELL }, () => {
  test.use({ viewport: HANDY });

  test('Kontakt and Contact at 390 × 844: the address in the first screen as loaded, the drawing below it', async ({
    page,
  }) => {
    test.skip(!ADRESSE_GESETZT, 'Die Betreiber-Adresse ist noch ein Platzhalter.');
    for (const sprache of ['de', 'en'] as const) {
      await page.goto(KONTAKT[sprache]);
      // only counts and boxes leave the page, never the address (as in email.spec.ts)
      const l = await page.evaluate(async (adresse) => {
        await document.fonts.ready;
        const box = (el: Element | null | undefined) => {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { oben: r.top, unten: r.bottom, links: r.left, rechts: r.right };
        };
        const main = document.querySelector('main')!;
        const mitAdresse = [...main.querySelectorAll('*')].filter((el) => (el.textContent ?? '').includes(adresse));
        const innerste = mitAdresse.filter(
          (el) => ![...el.children].some((k) => (k.textContent ?? '').includes(adresse)),
        );
        const img = [...main.querySelectorAll('img')].find(
          (i) => i.currentSrc.includes('/zeichnung-berge.') || i.src.includes('/zeichnung-berge.'),
        );
        return {
          scrollY,
          stellen: innerste.length,
          sichtbar: innerste[0]?.checkVisibility() ?? false,
          adresse: box(innerste[0]),
          zeichnung: box(img),
        };
      }, EMAIL);
      const wo = `/${KONTAKT[sprache]}; ${JSON.stringify({ ...l, sichtbar: undefined })}`;
      expect(l.scrollY, `${wo}: nicht gescrollt`).toBe(0);
      expect(l.stellen, `${wo}: Stellen mit der Adresse in <main>`).toBe(1);
      const a = l.adresse!;
      expect(
        l.sichtbar && a.oben >= 0 && a.unten <= HANDY.height && a.links >= 0 && a.rechts <= HANDY.width,
        `${wo}: Adresse sichtbar im ersten Bildschirm`,
      ).toBe(true);
      expect(l.zeichnung, `${wo}: Zeichnung in <main>`).not.toBeNull();
      expect(l.zeichnung!.oben, `${wo}: Zeichnung unter der Adresse`).toBeGreaterThanOrEqual(a.unten);
    }
  });

  test('the band at 390 × 844: the whole window wide at 3:1, the same box before and after its file loads, joined to <main> and footer', async ({
    page,
  }) => {
    const halt = await zeichnungZurueckhalten(page);
    await page.goto('impressum/');
    await page.locator('.bergband img').scrollIntoViewIfNeeded();
    await expect.poll(() => halt.urls.length, 'Datei der Zeichnung angefragt (gehalten)').toBeGreaterThan(0);
    const vorher = await bandVermessen(page);
    expect(vorher.datei.breite, 'noch keine Datei geladen (Kontrolle)').toBe(0);
    await halt.freigeben();
    await bandGeladen(page);
    const nachher = await bandVermessen(page);

    const wo = `/impressum/ 390 px; ${JSON.stringify(nachher)}`;
    expect([nachher.band, nachher.bild], 'Boxen vor und nach dem Laden').toEqual([vorher.band, vorher.bild]);
    expect(nachher.viewport, 'Breite des Fensters (Kontrolle)').toBe(HANDY.width);
    expect([nachher.bild.x, nachher.bild.breite], `${wo}: ganze Fensterbreite`).toEqual([0, nachher.viewport]);
    expect(Math.abs(nachher.bild.hoehe - nachher.bild.breite / 3), `${wo}: 3:1`).toBeLessThan(0.5);
    anschluss(nachher, '390 px');
  });
});

test.describe('the band on the desktop', { tag: NUR_DESKTOP_DUNKEL }, () => {
  test(`from ${BAND_AB} px as wide as the content of header and footer (1120 px at 1280 and 1920 px), its left edge at the footer links, at 899 px the whole window; 3:1 up to ${BAND_MAX_HOEHE} px high, never wider than its file nor drawn larger, centred, joined to <main> and footer, the same boxes before and after its file loads; gone in print`, async ({
    page,
  }) => {
    const halt = await zeichnungZurueckhalten(page);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('en/legal-notice/');
    await page.locator('.bergband img').scrollIntoViewIfNeeded();
    await expect.poll(() => halt.urls.length, 'Datei der Zeichnung angefragt (gehalten)').toBeGreaterThan(0);
    const vorher = await bandVermessen(page);
    expect(vorher.datei.breite, 'noch keine Datei geladen (Kontrolle)').toBe(0);
    await halt.freigeben();

    const nah = (a: number, b: number) => Math.abs(a - b) < 0.5;
    for (const fall of [
      { name: '1280 px', breite: 1280, inhalt: 1120 },
      { name: '899 px', breite: BAND_AB - 1 },
      { name: '900 px', breite: BAND_AB },
      { name: '1920 px', breite: 1920, inhalt: 1120 },
      { name: '1920 px, root font size 200 %', breite: 1920, doppelt: true },
    ]) {
      await page.setViewportSize({ width: fall.breite, height: 900 });
      if (fall.doppelt) await page.addStyleTag({ content: 'html { font-size: 200% }' });
      await bandGeladen(page);
      const l = await bandVermessen(page);
      const wo = `${fall.name}; ${JSON.stringify(l)}`;
      const b = l.bild;
      if (fall.breite === 1280)
        expect([l.band, b], `${wo}: Boxen vor und nach dem Laden`).toEqual([vorher.band, vorher.bild]);
      expect(l.viewport, 'Breite des Fensters (Kontrolle)').toBe(fall.breite);
      expect(
        nah(l.kopf.links, l.fuss.links) && nah(l.kopf.breite, l.fuss.breite),
        `${wo}: Inhalt von Kopf und Fußzeile gleich (Kontrolle)`,
      ).toBe(true);
      if (fall.breite < BAND_AB) {
        expect([b.x, b.breite], `${wo}: ganze Fensterbreite`).toEqual([0, l.viewport]);
      } else if (!fall.doppelt) {
        expect(
          nah(b.x, l.fuss.links) && nah(b.breite, l.fuss.breite),
          `${wo}: so breit wie der Inhalt von Kopf und Fußzeile`,
        ).toBe(true);
        expect(nah(b.x, l.fussLink), `${wo}: linke Kante bei den Links der Fußzeile`).toBe(true);
      } else {
        expect(l.fuss.breite, `${wo}: Inhalt breiter als die Datei (Kontrolle)`).toBeGreaterThan(DATEI.breite);
        expect(b.breite, `${wo}: so breit wie die Datei`).toBe(DATEI.breite);
        expect(
          b.x >= l.fuss.links - 0.5 && b.x + b.breite <= l.fuss.links + l.fuss.breite + 0.5,
          `${wo}: im Inhalt von Kopf und Fußzeile`,
        ).toBe(true);
      }
      if (fall.inhalt) expect(b.breite, `${wo}: Breite`).toBe(fall.inhalt);
      expect(b.breite, `${wo}: nicht breiter als die Datei`).toBeLessThanOrEqual(DATEI.breite);
      const hoehe = Math.min((b.breite * DATEI.hoehe) / DATEI.breite, BAND_MAX_HOEHE);
      expect(Math.abs(b.hoehe - hoehe), `${wo}: Höhe 3:1, höchstens ${BAND_MAX_HOEHE} px (${hoehe})`).toBeLessThan(0.5);
      expect(b.x >= 0 && b.x + b.breite <= l.viewport, `${wo}: im Fenster`).toBe(true);
      expect(Math.abs(b.x - (l.viewport - b.x - b.breite)), `${wo}: mittig`).toBeLessThan(1);
      if (Math.abs(b.breite / b.hoehe - DATEI.breite / DATEI.hoehe) > 0.01)
        expect(l.objectFit, `${wo}: Ausschnitt statt verzerrt`).toBe('cover');
      // object-fit: cover draws the file at the larger of the two ratios (contain and fill at most at that one)
      const massstab = Math.max(b.breite / l.datei.breite, b.hoehe / l.datei.hoehe);
      expect(massstab, `${wo}: Datei nicht hochgezogen`).toBeLessThanOrEqual(1);
      expect(l.scrollWidth, `${wo}: seitliches Scrollen`).toBeLessThanOrEqual(l.viewport);
      anschluss(l, fall.name);
    }

    await page.emulateMedia({ media: 'print' });
    const druck = await page.evaluate(() => {
      const band = document.querySelector('.bergband')!;
      return { sichtbar: band.checkVisibility(), hoehe: band.getBoundingClientRect().height };
    });
    expect(druck, 'Band im Druck').toEqual({ sichtbar: false, hoehe: 0 });
  });
});
