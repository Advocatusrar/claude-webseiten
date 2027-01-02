// The angle of the striker in the article on using a rod, German (/blog/feuerstahl-benutzen/) and English
// (/en/blog/how-to-use-a-ferro-rod/), after the operator's order of 1 January 2027 (his two photos of the angle, both
// variants explained, the angle matched to the striker), as delivered:
// (1) On a phone, 390 × 844 (CLAUDE.md, „Übersichtlichkeit bei sichtbaren Änderungen“), as loaded, then each photo
//     scrolled to: the H3 „Welcher Winkel passt zu deinem Striker?“ / "Which angle suits your striker?" once, right after
//     the operator's unchanged paragraph „Selbst wenn …“ / "Even if …", which follows the list on the striker (corrected
//     on 1 January 2027: the paragraph refers to that list; since the numbered steps of the same day its last point the
//     one for experienced users, the point on the angle gone); after the H3 the line on
//     which angle is meant, the lead of the flat striker, its photo, the lead of the striker with a 90° edge, its photo,
//     the sentence on how the angles were read, then the next H2. The words „passenden Winkel“ / "suitable angle" in
//     „Kurz gesagt“ / "In short" and „Winkel“ / "angle" in step 4 of the numbered steps the only links to the H3, to its
//     id, in this order. Each photo the only content of its paragraph, a
//     lazy img that loads once scrolled to, a WebP file of
//     /_astro/ built from its source (no AVIF: an image of the Markdown text, bilder.spec.ts (2)), shown across the whole
//     text column in its own proportions (4:3) and inside the viewport; with both loaded the page does not scroll
//     sideways, nothing of the page is outside the viewport or cut off, nothing of the two paragraphs past their edge
//     (ueberlauf.ts). German only, one more page load: the look of the two photos is that of the photo in the text of the
//     striker article (striker-vier since 2 January 2027): the computed styles that make it (display, margins, rounded corners, border,
//     shadow, filter, max-width, object-fit, width in the column, margins of the paragraph) and the attributes of the
//     image (loading, decoding, sizes, layout), read the same way; the English page has the same CSS and the same
//     Markdown rendering. Each language in one project (projekte.ts), the viewport set by the test.
// (2) The delivered texts (requests, loads no page, one project): the page (text, text attributes, JSON-LD) and the
//     Markdown version of both articles. No block tells readers to hold every striker flat: each that says „flach“ /
//     "flat" names the flat striker or its pronounced burr, and a range of angles stands only in step 4 of the numbered
//     steps (both ranges, the flat striker first), in the paragraph on the flat striker (20° to 30°) and in the one on
//     the 90° edge (60° to 70°, operator's answer of 1 January 2027), one range each, in that order. The Markdown
//     version has the operator's paragraph and the section in the order of the page,
//     each photo as an absolute link to its WebP file of /_astro/.
// What the source holds word for word: tests/unit/winkel-striker.test.ts; the first phone screen with „Kurz gesagt“:
// schriftgroesse-alle-seiten.spec.ts; every image of the text and its files: bilder.spec.ts; the links of the Markdown
// version against the page: email.spec.ts.
import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import type { Sprache } from './hilfen';
import { EIN_PROJEKT, NUR_DESKTOP_DUNKEL } from './projekte';
import { htmlBloecke, markdownBloecke } from './technik';
import { seitenlage } from './ueberlauf';

const HANDY = { width: 390, height: 844 };
/** The two photos, by the name of their source file, in the order of the page: flat striker, 90° edge. */
const FOTOS = ['winkel-flacher-striker', 'winkel-90-grad-kante'] as const;
/** The photo in the text of the striker article whose look the two photos have (since 2 January 2027). */
const VORBILD = 'striker-vier';
/** The paragraphs of the two photos, as frames for ueberlauf.ts. */
const FOTO_ABSATZ = FOTOS.map((n) => `.prose p:has(> img[src*="/${n}."])`).join(', ');

interface Fassung {
  pfad: string;
  md: string;
  h3: string;
  /** The last point of the list on the striker (since 1 January 2027 without a point on the angle). */
  listenende: string;
  /** The bold keyword of step 4 of the numbered steps, which names the angle with both ranges. */
  schritt4: string;
  /** The bold leads of the flat striker and of the 90° edge. */
  fett: [string, string];
  /** The line right under the H3 on which angle is meant. */
  gemeint: string;
  /** The sentence on how the angles were read, the start of the operator's paragraph before the H3, the next H2. */
  abgelesen: string;
  davor: string;
  folgt: string;
  /** The words of „Kurz gesagt“ / "In short" and of step 4 that link to the H3; the id of the H2 „Kurz gesagt“. */
  linktext: [string, string];
  kurz: string;
  /** The article with the photo of favourite strikers in its text, to compare the look with (German only). */
  vergleich?: string;
  /** „flach“ / "flat" in any form, the flat striker, a range of angles. */
  flach: RegExp;
  flacherStriker: RegExp;
  spanne: RegExp;
}

const FASSUNGEN: Record<Sprache, Fassung> = {
  de: {
    pfad: 'blog/feuerstahl-benutzen/',
    md: 'blog/feuerstahl-benutzen.md',
    h3: 'Welcher Winkel passt zu deinem Striker?',
    listenende: 'Geübte: Den Striker am Stab entlangschieben, vom Körper weg.',
    schritt4: 'Striker ansetzen:',
    fett: ['Flacher Striker mit ausgeprägtem Grat:', 'Striker mit 90°-Kante, hier der Sharpal 129N:'],
    gemeint: 'Gemeint ist der Winkel zwischen Striker und Stab, auf der Seite zur Stabspitze.',
    abgelesen: 'Beide Winkel sind am Foto abgelesen.',
    davor: 'Selbst wenn diese ersten Punkte beachtet werden',
    folgt: 'Funke ist eben nicht gleich Funke',
    linktext: ['passenden Winkel', 'Winkel'],
    kurz: 'kurz-gesagt',
    vergleich: 'blog/striker-worauf-achten/',
    flach: /(?<!\p{L})flach/iu,
    flacherStriker: /(?<!\p{L})(?:flache[nr]?\s+Striker|ausgeprägte[mn]?\s+Grat)(?!\p{L})/iu,
    spanne: /zwischen\s+\d+\s*°\s+und\s+\d+\s*°/u,
  },
  en: {
    pfad: 'en/blog/how-to-use-a-ferro-rod/',
    md: 'en/blog/how-to-use-a-ferro-rod.md',
    h3: 'Which angle suits your striker?',
    listenende: 'Experienced users: push the striker along the rod, away from your body.',
    schritt4: 'Place the striker:',
    fett: ['Flat striker with a pronounced burr:', 'Striker with a 90° edge, here the Sharpal 129N:'],
    gemeint: 'This means the angle between striker and rod, on the side facing the tip of the rod.',
    abgelesen: 'Both angles were read off the photos.',
    davor: 'Even if you follow these first points',
    folgt: 'Not every spark is the same',
    linktext: ['suitable angle', 'angle'],
    kurz: 'in-short',
    flach: /\bflat/i,
    flacherStriker: /\b(?:flat\s+striker|pronounced\s+burr)\b/i,
    spanne: /between\s+\d+\s*°\s+and\s+\d+\s*°/,
  },
};

/** What makes the look of a photo in the text, for an img (in the browser, no outside references). */
function aussehen(img: Element) {
  const c = getComputedStyle(img);
  const p = img.parentElement!;
  const pc = getComputedStyle(p);
  const breite = img.getBoundingClientRect().width / p.getBoundingClientRect().width;
  return {
    absatz: p.localName,
    display: c.display,
    seitenrand: `${c.marginLeft} ${c.marginRight}`,
    ecken: [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomRightRadius, c.borderBottomLeftRadius].join(
      ' ',
    ),
    rahmen: `${c.borderTopWidth} ${c.borderTopStyle}`,
    schatten: c.boxShadow,
    filter: c.filter,
    maxBreite: c.maxWidth,
    objectFit: c.objectFit,
    breiteInDerSpalte: Math.round(breite * 100) / 100,
    absatzRand: `${pc.marginTop} ${pc.marginBottom}`,
    attribute: ['loading', 'decoding', 'sizes', 'data-astro-image'].map((a) => `${a}=${img.getAttribute(a)}`).join(' '),
  };
}

/** Scrolls each img of the selector into view and waits until all of them are loaded. */
async function ladenBis(page: Page, auswahl: string, anzahl: number) {
  const bilder = page.locator(auswahl);
  await expect(bilder, auswahl).toHaveCount(anzahl);
  for (let n = 0; n < anzahl; n++) await bilder.nth(n).scrollIntoViewIfNeeded();
  await expect
    .poll(
      () =>
        bilder.evaluateAll((imgs) =>
          imgs.every((i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0),
        ),
      `${auswahl}: loaded`,
    )
    .toBe(true);
}

for (const sprache of ['de', 'en'] as const) {
  const f = FASSUNGEN[sprache];
  test(
    `${f.pfad}: on a phone the section on the angle right after the operator’s paragraph on the list on the striker, linked from „Kurz gesagt“ and step 4, both photos loaded across the text column in their own proportions, nothing sideways${f.vergleich ? '; the look of the photo in the text of the striker article' : ''}`,
    EIN_PROJEKT[sprache],
    async ({ page }) => {
      await page.setViewportSize(HANDY);
      await page.goto(f.pfad);
      const auswahl = FOTOS.map((n) => `.prose img[src*="/${n}."]`).join(', ');
      await ladenBis(page, auswahl, FOTOS.length);

      const m = await page.locator('main').evaluate(
        (main, f) => {
          const text = (el: Element | null | undefined) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
          const name = (adresse: string) => new URL(adresse, location.href).pathname.split('/').at(-1)!.split('.')[0];
          const h3 = [...main.querySelectorAll('.prose h3')].filter((h) => text(h) === f.h3);
          const davor = h3[0]?.previousElementSibling;
          const liste = davor?.previousElementSibling;
          // every link to the H3, with the words it links and the item of „Kurz gesagt“ / "In short" it stands in
          const id = h3[0]?.id ?? '';
          const verweise = [...main.querySelectorAll<HTMLAnchorElement>('a[href*="#"]')]
            .filter((a) => id !== '' && new URL(a.href).hash === `#${encodeURIComponent(id)}`)
            .map((a) => {
              // the number of the step it stands in, if it stands in the numbered steps
              const li = a.closest('li');
              const ol = li?.parentElement?.localName === 'ol' ? li.parentElement : null;
              return {
                text: text(a),
                kurzGesagt: a.closest('.prose')?.querySelector(':scope > h2:first-child')?.id === f.kurz,
                schritt: ol && li ? [...ol.children].indexOf(li) + 1 : null,
                href: a.getAttribute('href'),
              };
            });
          const folge: { tag: string; fett: string | null; foto: string | null; nurFoto: boolean; text: string }[] = [];
          for (let el = h3[0]?.nextElementSibling; el && folge.length < 7; el = el.nextElementSibling) {
            const img = el.querySelector(':scope > img');
            folge.push({
              tag: el.localName,
              fett: el.querySelector(':scope > strong:first-child') ? text(el.querySelector(':scope > strong')) : null,
              foto: img ? name(img.getAttribute('src') ?? '') : null,
              nurFoto: img !== null && el.children.length === 1 && text(el) === '',
              text: img ? '' : text(el),
            });
          }
          const fotos = [...main.querySelectorAll<HTMLImageElement>('.prose img')]
            .filter((i) => /\/winkel-/.test(i.getAttribute('src') ?? ''))
            .map((img) => {
              const r = img.getBoundingClientRect();
              const spalte = img.parentElement!.getBoundingClientRect();
              const datei = new URL(img.currentSrc, location.href).pathname;
              return {
                name: name(datei),
                datei: /^\/(?:.*\/)?_astro\/[^/]+\.webp$/.test(datei),
                loading: img.getAttribute('loading'),
                imBild: r.left >= -0.5 && r.right <= innerWidth + 0.5,
                ueberDieSpalte: Math.abs(r.left - spalte.left) <= 1 && Math.abs(r.width - spalte.width) <= 1,
                verzerrt: Math.abs(r.width / r.height / (img.naturalWidth / img.naturalHeight) - 1),
                vierDrittel: Math.abs(img.naturalWidth / img.naturalHeight - 4 / 3) < 0.01,
              };
            });
          return {
            h3: h3.length,
            id,
            verweise,
            davor: davor?.localName === 'p' ? text(davor) : null,
            liste: liste?.localName ?? null,
            listenende: text(liste?.querySelector(':scope > li:last-child')),
            folge,
            fotos,
            viewport: [innerWidth, innerHeight],
          };
        },
        { h3: f.h3, kurz: f.kurz },
      );
      expect(m.viewport, 'viewport').toEqual([HANDY.width, HANDY.height]);
      expect(
        { h3: m.h3, davor: m.davor?.startsWith(f.davor) ?? m.davor, liste: m.liste, listenende: m.listenende },
        `the H3 once, right after the operator’s paragraph („${m.davor}“), which follows the list on the striker`,
      ).toEqual({ h3: 1, davor: true, liste: 'ul', listenende: f.listenende });
      expect(
        m.verweise,
        `the links to the H3 (#${m.id}): the words „${f.linktext[0]}“ in „Kurz gesagt“ / "In short" and „${f.linktext[1]}“ in step 4 alone`,
      ).toEqual([
        { text: f.linktext[0], kurzGesagt: true, schritt: null, href: `#${m.id}` },
        { text: f.linktext[1], kurzGesagt: false, schritt: 4, href: `#${m.id}` },
      ]);
      expect(
        m.folge.map(({ tag, fett, foto, nurFoto }) => ({ tag, fett, foto, nurFoto })),
        'after the H3: which angle is meant, flat striker, its photo, 90° edge, its photo, how the angles were read, the next H2',
      ).toEqual([
        { tag: 'p', fett: null, foto: null, nurFoto: false },
        { tag: 'p', fett: f.fett[0], foto: null, nurFoto: false },
        { tag: 'p', fett: null, foto: FOTOS[0], nurFoto: true },
        { tag: 'p', fett: f.fett[1], foto: null, nurFoto: false },
        { tag: 'p', fett: null, foto: FOTOS[1], nurFoto: true },
        { tag: 'p', fett: null, foto: null, nurFoto: false },
        { tag: 'h2', fett: null, foto: null, nurFoto: false },
      ]);
      expect(
        [m.folge[0].text, m.folge[5].text, m.folge[6].text],
        'which angle is meant, how the angles were read, the next H2',
      ).toEqual([f.gemeint, f.abgelesen, f.folgt]);
      expect(
        m.fotos.map(({ verzerrt, ...rest }) => ({ ...rest, verzerrt: verzerrt < 0.01 })),
        'the photos: loaded from /_astro/ as WebP, lazy, across the text column inside the viewport, 4:3, not distorted',
      ).toEqual(
        FOTOS.map((name) => ({
          name,
          datei: true,
          loading: 'lazy',
          imBild: true,
          ueberDieSpalte: true,
          verzerrt: true,
          vierDrittel: true,
        })),
      );

      const lage = await page.evaluate(seitenlage, { rahmen: FOTO_ABSATZ });
      expect(
        {
          seitwaerts: lage.scrollWidth - lage.viewport,
          ausserhalb: lage.ausserhalb,
          abgeschnitten: lage.abgeschnitten,
          rahmen: lage.rahmen.map((r) => r.ueberRand),
        },
        'nothing sideways with both photos loaded',
      ).toEqual({ seitwaerts: 0, ausserhalb: [], abgeschnitten: [], rahmen: [[], []] });
      expect(lage.elemente, 'elements measured (control)').toBeGreaterThan(50);

      if (!f.vergleich) return;
      // the look of the photo in the text of the striker article, read the same way at the same width
      const bilder = page.locator(auswahl);
      const gesehen = [await bilder.nth(0).evaluate(aussehen), await bilder.nth(1).evaluate(aussehen)];
      await page.goto(f.vergleich);
      await ladenBis(page, `.prose img[src*="/${VORBILD}."]`, 1);
      const vorbild = await page.locator(`.prose img[src*="/${VORBILD}."]`).evaluate(aussehen);
      for (const [n, a] of gesehen.entries())
        expect(a, `${FOTOS[n]}: the look of ${VORBILD} on /${f.vergleich}`).toEqual(vorbild);
    },
  );
}

/** A file of the site, with its status checked. */
async function holen(request: APIRequestContext, pfad: string) {
  const antwort = await request.get(pfad);
  expect(antwort.status(), pfad).toBe(200);
  return antwort.text();
}

test(
  'the delivered page and Markdown version of both articles: every „flach“ / "flat" names the flat striker or its burr, a range of angles only in step 4 and in the paragraphs on the flat striker and on the 90° edge; the Markdown version has the operator’s paragraph and the section with both photos',
  { tag: NUR_DESKTOP_DUNKEL },
  async ({ request }) => {
    for (const f of Object.values(FASSUNGEN)) {
      const html = await holen(request, f.pfad);
      const md = await holen(request, f.md);
      for (const [wo, bloecke] of [
        [f.pfad, htmlBloecke(html)],
        [f.md, markdownBloecke(md)],
      ] as const) {
        const flach = bloecke.filter((b) => f.flach.test(b));
        expect(flach.length, `${wo}: blocks with „flach“ / "flat" (control)`).toBeGreaterThanOrEqual(2);
        expect(
          flach.filter((b) => !f.flacherStriker.test(b)),
          `${wo}: „flach“ / "flat" without the flat striker`,
        ).toEqual([]);
        // each block with a range: which lead it starts with (0: step 4, 1: flat striker, 2: 90° edge, -1: none of
        // them) and the ranges it gives
        const spannen = bloecke
          .filter((b) => f.spanne.test(b))
          .map((b) => ({
            absatz: [f.schritt4, ...f.fett].findIndex((l) => b.startsWith(l)),
            spannen: [...b.matchAll(new RegExp(f.spanne.source, 'gu'))].map((m) => m[0].match(/\d+/g)!.map(Number)),
          }));
        expect(
          spannen,
          `${wo}: a range of angles only in step 4 (both) and in the paragraphs on the flat striker and on the 90° edge (one each)`,
        ).toEqual([
          {
            absatz: 0,
            spannen: [
              [20, 30],
              [60, 70],
            ],
          },
          { absatz: 1, spannen: [[20, 30]] },
          { absatz: 2, spannen: [[60, 70]] },
        ]);
      }
      // the Markdown version: the operator's paragraph and the section in the order of the page, the photos as links to
      // their WebP files
      const zeilen = md.split('\n').filter((z) => z.trim() !== '');
      const i = zeilen.indexOf(`### ${f.h3}`);
      expect(i, `${f.md}: the H3`).toBeGreaterThan(0);
      const foto = (name: string) =>
        new RegExp(`^!\\[[^\\]]+\\]\\(https?://[^)\\s]+/_astro/${name}\\.[^)\\s/]+\\.webp\\)$`);
      const teil = zeilen.slice(i - 1, i + 8);
      expect(
        [
          teil[0]?.startsWith(f.davor),
          teil[2] === f.gemeint,
          teil[3]?.startsWith(`**${f.fett[0]}**`),
          foto(FOTOS[0]).test(teil[4] ?? ''),
          teil[5]?.startsWith(`**${f.fett[1]}**`),
          foto(FOTOS[1]).test(teil[6] ?? ''),
          teil[7] === f.abgelesen,
          teil[8] === `## ${f.folgt}`,
        ],
        `${f.md}: around the H3 ${JSON.stringify(teil)}`,
      ).toEqual([true, true, true, true, true, true, true, true]);
    }
  },
);
