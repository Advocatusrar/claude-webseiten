// Only what can be clicked looks like a button (M40 of package 2, 31 December 2026): the target group tags and the
// label of the kind of a page, wherever the site shows them (one page of each kind that does: the start pages with
// their row of target groups, the English one including a group without articles, span.tag-leer, the German one
// since 1 January 2027 without one: its only group without articles, „Hersteller (noch keine Artikel)“, is a link
// there; an article with my own measurements, one without, the blog index, a target group page, the product page;
// German and English). On each, in the light and in the dark scheme (the same page load, switched): every tag and label
// that has a frame (a border of some width and style with a colour that is not fully transparent) is a link, and every
// one without a frame is none; a link among them has a frame on all four sides, with at least 3:1 contrast against
// what lies behind the tag (the nearest ancestor with a background) and against its own fill (WCAG 1.4.11); the label
// („Mit eigenen Messungen“ / "With my own measurements", and the plain one of the other articles) has neither frame nor
// fill, nor has a tag that is no link. Before M40 the label had a frame and a fill and the tags that are links a
// transparent frame.
// Since round 2 of 31 December 2026 a tag or label that is no link has no border at all, not even a transparent one
// (every border width 0), and on the start pages span.tag-leer stands on one line with the tag links beside it
// (measured on the English one, the only one with span.tag-leer since 1 January 2027; the rules of .tags-start are the
// same): at ZEILE px, where it shares its row with links (in Inter and in DejaVu Sans), its box and its text begin as
// high as theirs and the box is as high (before, its text sat 1 px higher, the links being 2 px taller with their
// frame).
// Since later that day span.tag-leer has no padding at the sides either: at SCHMAL and at ZEILE px its text
// begins at the left edge of its box and of its list item and ends at the right edge of its box; at SCHMAL px, where
// it begins a row of its own, its text stands flush with the left edge of the list (before, 0.8rem further in).
//
// Colours are what is checked, so the test switches the scheme itself and runs in one project (projekte.ts).
import { expect, test, type Page } from '@playwright/test';
import { NUR_MOBIL_HELL } from './projekte';

/**
 * One page of each kind with tags or a label, both languages; [path, what it must have (control)]. `zeile`: the row of
 * target groups has span.tag-leer, whose place in the row is measured (the English start page; on the German one the
 * only group without articles is the manufacturers, linked there since 1 January 2027).
 */
const SEITEN: [string, { links: number; ohne: number; zeile?: true }][] = [
  ['', { links: 1, ohne: 0 }],
  ['en/', { links: 1, ohne: 1, zeile: true }],
  ['blog/striker-worauf-achten/', { links: 1, ohne: 1 }],
  ['en/blog/buying-a-striker/', { links: 1, ohne: 1 }],
  ['blog/feuerstahl-benutzen/', { links: 1, ohne: 1 }],
  ['en/blog/how-to-use-a-ferro-rod/', { links: 1, ohne: 1 }],
  ['blog/', { links: 1, ohne: 0 }],
  ['en/blog/', { links: 1, ohne: 0 }],
  ['blog/zielgruppe/einsteiger/', { links: 1, ohne: 0 }],
  ['en/blog/audience/beginners/', { links: 1, ohne: 0 }],
  ['vergleichstest/forest-fundamentals-beast-8-zoll/', { links: 0, ohne: 1 }],
  ['en/comparison/forest-fundamentals-beast-8/', { links: 0, ohne: 1 }],
];
/** The least contrast of the frame, against what lies behind and against the fill (WCAG 1.4.11). */
const MINDESTKONTRAST = 3;
/** A width at which span.tag-leer of the start pages shares its row with tag links (measured on 31 December 2026). */
const ZEILE = 768;
/** A phone width at which span.tag-leer of the start pages begins a row of its own (measured on 31 December 2026). */
const SCHMAL = 360;
/** What may be left between two lengths that are equal in the layout (rounding of subpixel positions), in px. */
const GLEICH = 0.25;

/**
 * Every tag and label of the page as laid out: its text, whether it is a link (or inside one), whether it has a frame
 * on any side and on all four, its fill, and the contrast of its frame (the top border) against what lies behind it
 * and against its fill (the fill only where it is not fully transparent).
 */
const marken = (page: Page) =>
  page.evaluate(() => {
    /** The red, green, blue (0 to 255) and alpha of a computed colour (rgb(), rgba() or color(srgb …)). */
    const farbe = (c: string) => {
      const n = (c.match(/-?[\d.]+/g) ?? []).map(Number);
      const srgb = c.startsWith('color(');
      const [r, g, b] = n.slice(0, 3).map((x) => (srgb ? x * 255 : x));
      const a = c.includes('/') ? parseFloat(c.split('/')[1]!) : c.startsWith('rgba(') ? n[3]! : 1;
      return { r: r!, g: g!, b: b!, a: c === 'transparent' ? 0 : a };
    };
    const leuchte = (c: string) => {
      const { r, g, b } = farbe(c);
      const [x, y, z] = [r, g, b].map((v) => {
        const s = v / 255;
        return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * x! + 0.7152 * y! + 0.0722 * z!;
    };
    const kontrast = (a: string, b: string) => {
      const [h, d] = [leuchte(a), leuchte(b)].sort((p, q) => q - p);
      return Math.round(((h! + 0.05) / (d! + 0.05)) * 100) / 100;
    };
    /** The background behind an element: that of its nearest ancestor that has one, else the canvas (white). */
    const dahinter = (el: Element) => {
      for (let a = el.parentElement; a; a = a.parentElement) {
        const c = getComputedStyle(a).backgroundColor;
        if (farbe(c).a > 0) return c;
      }
      return 'rgb(255, 255, 255)';
    };
    return [...document.querySelectorAll('main .tag, main .kennzeichnung')].map((el) => {
      const s = getComputedStyle(el);
      const seiten = (['Top', 'Right', 'Bottom', 'Left'] as const).map(
        (seite) =>
          parseFloat(s.getPropertyValue(`border-${seite.toLowerCase()}-width`)) > 0 &&
          !['none', 'hidden'].includes(s.getPropertyValue(`border-${seite.toLowerCase()}-style`)) &&
          farbe(s.getPropertyValue(`border-${seite.toLowerCase()}-color`)).a > 0,
      );
      const rahmen = s.borderTopColor;
      const hinten = dahinter(el);
      return {
        text: (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40),
        klasse: `${el.tagName}.${[...el.classList].join('.')}`,
        link: el.closest('a[href], button') !== null,
        rahmen: seiten.some(Boolean),
        randbreite: (['top', 'right', 'bottom', 'left'] as const).reduce(
          (summe, seite) => summe + parseFloat(s.getPropertyValue(`border-${seite}-width`)),
          0,
        ),
        rundum: seiten.every(Boolean),
        flaeche: farbe(s.backgroundColor).a > 0 || s.backgroundImage !== 'none',
        gegenHinten: kontrast(rahmen, hinten),
        gegenFlaeche: farbe(s.backgroundColor).a > 0 ? kontrast(rahmen, s.backgroundColor) : null,
      };
    });
  });

/**
 * The tags of the target groups of a start page laid out at a width (set here, in the same page load): text, kind, the
 * top of its row and of its box, its height, and the edges of its box, of its text (the boxes of its characters) and
 * of its list item and the list, in px.
 */
async function startTags(page: Page, breite: number) {
  await page.setViewportSize({ width: breite, height: 900 });
  await page.waitForFunction((b) => document.documentElement.clientWidth === b, breite);
  return page.evaluate(() =>
    [...document.querySelectorAll('main .tags-start .tag')].map((el) => {
      const bereich = document.createRange();
      bereich.selectNodeContents(el);
      const text = [...bereich.getClientRects()];
      const box = el.getBoundingClientRect();
      const li = el.closest('li')!.getBoundingClientRect();
      return {
        text: (el.textContent ?? '').replace(/\s+/g, ' ').trim(),
        link: el.matches('a[href]'),
        leer: el.matches('span.tag-leer'),
        reihe: li.top,
        oben: box.top,
        hoehe: box.height,
        links: box.left,
        rechts: box.right,
        liLinks: li.left,
        listeLinks: el.closest('ul')!.getBoundingClientRect().left,
        textOben: text[0]?.top ?? NaN,
        textLinks: Math.min(...text.map((r) => r.left)),
        textRechts: Math.max(...text.map((r) => r.right)),
        textZeilen: new Set(text.map((r) => Math.round(r.top))).size,
      };
    }),
  );
}

/** What span.tag-leer has beside its text on the left and on the right (inside its box), and left of its box in its li. */
const seitlich = (m: Awaited<ReturnType<typeof startTags>>[number]) => ({
  text: m.text,
  links: +(m.textLinks - m.links).toFixed(2),
  rechts: +(m.rechts - m.textRechts).toFixed(2),
  imLi: +(m.links - m.liLinks).toFixed(2),
});
const buendig = (m: ReturnType<typeof seitlich>) =>
  Math.abs(m.links) <= GLEICH && Math.abs(m.rechts) <= GLEICH && Math.abs(m.imLi) <= GLEICH;

test.describe('Tags and labels: a frame only where they can be clicked', { tag: NUR_MOBIL_HELL }, () => {
  for (const [pfad, soll] of SEITEN) {
    test(`/${pfad}: framed tags are links and unframed ones not, the frame at least ${MINDESTKONTRAST}:1, light and dark${soll.zeile ? `; span.tag-leer on one line with the links at ${ZEILE} px, flush left without padding at the sides at ${SCHMAL} and ${ZEILE} px` : ''}`, async ({
      page,
    }) => {
      const antwort = await page.goto(pfad);
      expect(antwort?.status(), `/${pfad}: status`).toBe(200);
      for (const schema of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme: schema });
        expect(
          await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches),
          `${schema} (control)`,
        ).toBe(schema === 'dark');
        const alle = await marken(page);
        const wo = `on /${pfad}, ${schema}`;
        const links = alle.filter((m) => m.link);
        const ohne = alle.filter((m) => !m.link);
        expect(links.length >= soll.links, `tags that are links ${wo} (control)`).toBe(true);
        expect(ohne.length >= soll.ohne, `tags and labels that are no links ${wo} (control)`).toBe(true);
        if (soll.links === 0) expect(links, `tags that are links ${wo} (control)`).toEqual([]);
        expect(
          links.filter((m) => !m.rundum),
          `links without a frame on all four sides ${wo}`,
        ).toEqual([]);
        expect(
          ohne.filter((m) => m.rahmen || m.flaeche),
          `tags or labels that are no links but have a frame or a fill ${wo}`,
        ).toEqual([]);
        expect(
          ohne.filter((m) => m.randbreite > 0),
          `tags or labels that are no links but have a border, also a transparent one ${wo}`,
        ).toEqual([]);
        expect(
          links.filter(
            (m) => m.gegenHinten < MINDESTKONTRAST || (m.gegenFlaeche !== null && m.gegenFlaeche < MINDESTKONTRAST),
          ),
          `frames of links with less than ${MINDESTKONTRAST}:1 against what lies behind or their fill ${wo}`,
        ).toEqual([]);
      }
      if (soll.zeile) {
        // span.tag-leer flush left at a phone width, where it begins a row of its own, in the same page load
        const schmal = (await startTags(page, SCHMAL)).filter((m) => m.leer);
        expect(schmal.length, `/${pfad}: span.tag-leer at ${SCHMAL} px (control)`).toBeGreaterThan(0);
        expect(
          schmal.filter((m) => Math.abs(m.liLinks - m.listeLinks) > GLEICH).map((m) => m.text),
          `/${pfad} at ${SCHMAL} px: span.tag-leer begins a row of its own (control)`,
        ).toEqual([]);
        expect(
          schmal
            .filter((m) => Math.abs(m.textLinks - m.listeLinks) > GLEICH || !buendig(seitlich(m)))
            .map((m) => ({ ...seitlich(m), zurListe: +(m.textLinks - m.listeLinks).toFixed(2) })),
          `/${pfad} at ${SCHMAL} px: span.tag-leer, text flush with the left edge of the list, no padding at the sides (room left and right of its text in its box, left of its box in its li, left of its text in the list, px)`,
        ).toEqual([]);
        // the tag without a page on one line with the links beside it, in the same page load
        const zeile = await startTags(page, ZEILE);
        const leere = zeile.filter((m) => m.leer);
        expect(leere.length, `/${pfad}: span.tag-leer (control)`).toBeGreaterThan(0);
        for (const leer of leere) {
          const nachbarn = zeile.filter((m) => m.link && Math.abs(m.reihe - leer.reihe) <= GLEICH);
          const wo = `/${pfad} at ${ZEILE} px, „${leer.text}“`;
          expect(nachbarn.length, `${wo}: tag links in the same row (control)`).toBeGreaterThan(0);
          expect(
            [leer, ...nachbarn].filter((m) => m.textZeilen !== 1).map((m) => m.text),
            `${wo}: each on one line (control)`,
          ).toEqual([]);
          expect(
            nachbarn
              .filter(
                (n) =>
                  Math.abs(n.textOben - leer.textOben) > GLEICH ||
                  Math.abs(n.oben - leer.oben) > GLEICH ||
                  Math.abs(n.hoehe - leer.hoehe) > GLEICH,
              )
              .map((n) => ({
                link: n.text,
                textOben: +(leer.textOben - n.textOben).toFixed(2),
                oben: +(leer.oben - n.oben).toFixed(2),
                hoehe: +(leer.hoehe - n.hoehe).toFixed(2),
              })),
            `${wo}: text, top and height as those of the links beside it (difference of span.tag-leer, px)`,
          ).toEqual([]);
          expect(
            [seitlich(leer)].filter((m) => !buendig(m)),
            `${wo}: no padding at the sides (room left and right of its text in its box, left of its box in its li, px)`,
          ).toEqual([]);
        }
      }
    });
  }
});
