// Start page hero, the longer checks that are not in hero-funken.spec.ts: sparks on wide screens with larger type (both
// start pages), and the pixel check of the sparks as painted while they fly. They are here, in a file sorted after
// hero-wortlaut.spec.ts, only so that the browser tests split evenly into the four shards of the CI: Playwright splits
// by the number of tests, not by their duration, and takes the files in alphabetical order (see docs/ci-cd.md). For the
// same reason the checks with larger type on wide screens run in desktop-dunkel for both start pages; they set the width
// and the type size themselves and measure only layout (projekte.ts, guarded by projekt-gleich.spec.ts). The pixel
// check compares painted colours, which the guard sets aside, so it runs in both projects.
// What these checks mean, and the helpers they share, are described in hero-funken.spec.ts and hero-funken.ts.
import { expect, test, type Page } from '@playwright/test';
import { DESKTOP_FLUG, DESKTOP_GROSS, MOBIL } from './hero-breiten';
import {
  breitOhneKnoepfe,
  englisch,
  EN,
  fliegen,
  GRAFIK,
  knopfUnten,
  ohneKnoepfe,
  startseite,
  ZIELE_DESKTOP,
  ZIELE_OHNE_KNOEPFE,
} from './hero-funken';
import { NUR_DESKTOP_DUNKEL } from './projekte';
import { VERGROESSERUNGEN } from './schriftgroesse';

// ---------- Both start pages: wide screens with larger type ----------

/** Control for larger type on wide screens: the type is larger, and the hero has its wide-screen layout. */
async function grossUndBreit(page: Page) {
  const lage = await page.locator(GRAFIK).evaluate((svg) => ({
    wurzel: parseFloat(getComputedStyle(document.documentElement).fontSize),
    position: getComputedStyle(svg).position,
    schmal: matchMedia('(max-width: 40rem)').matches,
  }));
  // The graphic is positioned, not a float in the heading.
  expect(lage, 'larger type and the wide-screen layout').toEqual({ wurzel: 24, position: 'absolute', schmal: false });
}

for (const v of VERGROESSERUNGEN) {
  // One flight per width and motion preference, measured once, and every check on it as its own soft expectation.
  test.describe(`Hero sparks on wide screens with ${v.name}`, { tag: NUR_DESKTOP_DUNKEL }, () => {
    for (const [breite, bewegung] of DESKTOP_GROSS[v.name].flatMap((b) =>
      (['no-preference', 'reduce'] as const).map((m) => [b, m] as const),
    )) {
      test(`no visible spark crosses the text or is cut off${bewegung === 'no-preference' ? ', and the flying sparks sit beside or behind the text block, as before,' : ''} at ${breite} px width (${bewegung})`, async ({
        page,
      }, info) => {
        await startseite(page, bewegung, breite, v);
        await grossUndBreit(page);
        const flug = await fliegen(page, ZIELE_DESKTOP, info);
        const text = `${breite} px (${bewegung}); font ${flug.schrift}; graphic ${JSON.stringify(flug.grafik)}; hero ${JSON.stringify(flug.hero)}`;
        // Acceptance A9 with larger type: as before, the flying sparks sit beside or behind the text block, some of
        // them above the bottom of the buttons. On origin/main they reached 209 to 556 px above it, at every width
        // listed here (both ways of larger type, measured like below). The still picture is not checked here: on
        // origin/main it ended 2 px below the buttons at 641 px with a root font size of 150 % and only 4 to 84 px
        // above them elsewhere.
        if (bewegung === 'no-preference') {
          expect
            .soft(
              flug.hoechste.oben,
              `${breite} px: the flying sparks sit beside or behind the text block; highest visible spark: ${flug.hoechste.wo}; ` +
                `buttons end at ${knopfUnten(flug).toFixed(1)} px; ` +
                `heading ${JSON.stringify(flug.ueberschrift)}; graphic ${JSON.stringify(flug.grafik)}`,
            )
            .toBeLessThan(knopfUnten(flug));
        }
        expect.soft(flug.kreuzungen, `${text}; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
        expect.soft(flug.imText, `${text}; text below ${JSON.stringify(flug.ziele)}`).toEqual([]);
        expect.soft(flug.ausserhalbHero, text).toEqual([]);
        expect(flug.ausserhalb, text).toEqual([]);
      });
    }
  });
}

for (const v of VERGROESSERUNGEN) {
  test.describe(`English start page: hero sparks on wide screens with ${v.name}`, { tag: NUR_DESKTOP_DUNKEL }, () => {
    for (const [breite, bewegung] of DESKTOP_GROSS[v.name].flatMap((b) =>
      (['no-preference', 'reduce'] as const).map((m) => [b, m] as const),
    )) {
      test(`the visible sparks stay below the intro, cross no text and are not cut off at ${breite} px width (${bewegung})`, async ({
        page,
      }, info) => {
        await englisch(page, bewegung, breite, v);
        await ohneKnoepfe(page);
        await grossUndBreit(page);
        breitOhneKnoepfe(await fliegen(page, ZIELE_OHNE_KNOEPFE, info));
      });
    }
  });
}

// ---------- Both start pages: the sparks as painted ----------

/** Screenshot rounds per width, a little apart, so that the sparks are caught at different points of their flight. */
const RUNDEN = 5;
/** A pixel counts as changed when one colour channel differs by more than this (of 255). */
const PIXEL_TOLERANZ = 16;

/** Start pages for the pixel check: the prefix of the test titles, the path and the number of buttons of the hero. */
const GEMALT = [
  { titel: '', pfad: '', knoepfe: 2 },
  { titel: 'English start page: ', pfad: EN, knoepfe: 0 },
];

for (const seite of GEMALT) {
  test.describe(`${seite.titel}Hero sparks as painted while they fly`, () => {
    for (const breite of [...MOBIL, ...DESKTOP_FLUG]) {
      test(`no spark is painted on a word of the heading, the subheading or the intro${seite.knoepfe > 0 ? ', or on a button' : ''} at ${breite} px width`, async ({
        page,
      }) => {
        // Chromium once painted a copy of every animated streak at the origin of the drawing, on top of the heading,
        // while the geometry of the sparks was right. So this compares pixels: the hero text with the sparks flying
        // against the same text with the graphic hidden, inside the glyph boxes of the words of the heading, the
        // subheading and the intro, and inside the buttons. The background mesh is paused for both shots; the sparks
        // keep flying.
        await startseite(page, 'no-preference', breite, undefined, undefined, seite.pfad);
        const lage = await page.locator(GRAFIK).evaluate((svg) => {
          const hero = svg.closest('.hero');
          const h1 = hero?.querySelector('h1');
          if (!hero || !h1) throw new Error('no hero heading');
          for (const a of hero.querySelector('.hero-flaeche')?.getAnimations({ subtree: true }) ?? []) a.pause();
          const text = [h1, hero.querySelector('.hero-unter'), hero.querySelector('.hero-lead')];
          const knoepfe = [...hero.querySelectorAll('a.knopf')];
          if (text.some((el) => !el)) throw new Error('hero text incomplete');
          const woerter: [number, number, number, number][] = [];
          const anzahl = { text: 0, knoepfe: knoepfe.length };
          for (const el of text) {
            const gang = document.createTreeWalker(el!, NodeFilter.SHOW_TEXT);
            for (let knoten = gang.nextNode() as Text | null; knoten; knoten = gang.nextNode() as Text | null) {
              for (const wort of knoten.data.matchAll(/\S+/g)) {
                const bereich = document.createRange();
                bereich.setStart(knoten, wort.index);
                bereich.setEnd(knoten, wort.index + wort[0].length);
                for (const r of bereich.getClientRects()) {
                  if (r.width > 0 && r.height > 0) {
                    woerter.push([r.left, r.top, r.right, r.bottom]);
                    anzahl.text++;
                  }
                }
              }
            }
          }
          for (const k of knoepfe) {
            const r = k.getBoundingClientRect();
            woerter.push([r.left, r.top, r.right, r.bottom]);
          }
          const kaesten = [h1, svg, ...text, ...knoepfe].map((el) => el!.getBoundingClientRect());
          const links = Math.max(0, Math.floor(Math.min(...kaesten.map((r) => r.left))));
          const oben = Math.max(0, Math.floor(Math.min(...kaesten.map((r) => r.top))));
          const rechts = Math.min(window.innerWidth, Math.ceil(Math.max(...kaesten.map((r) => r.right))));
          const unten = Math.min(window.innerHeight, Math.ceil(Math.max(...kaesten.map((r) => r.bottom))));
          const clip = { x: links, y: oben, width: rechts - links, height: unten - oben };
          const ganz = [...text, ...knoepfe].every((k) => k!.getBoundingClientRect().bottom <= window.innerHeight);
          return { woerter, anzahl, clip, ganz, scrollY: window.scrollY };
        });
        expect(lage.anzahl.text, 'words of the hero text').toBeGreaterThan(0);
        expect(lage.anzahl.knoepfe, 'hero buttons').toBe(seite.knoepfe);
        expect(lage.ganz, 'the hero text fits in the viewport').toBe(true);
        expect(lage.scrollY, 'page is not scrolled').toBe(0);

        const dekoder = await page.context().newPage();
        try {
          let gemalt = 0;
          for (let runde = 0; runde < RUNDEN; runde++) {
            const mit = await page.screenshot({ clip: lage.clip });
            await page
              .locator(GRAFIK)
              .evaluate((svg) => (svg as SVGSVGElement).style.setProperty('visibility', 'hidden'));
            const ohne = await page.screenshot({ clip: lage.clip });
            await page.locator(GRAFIK).evaluate((svg) => (svg as SVGSVGElement).style.removeProperty('visibility'));

            const vergleich = await dekoder.evaluate(
              async ([a, b, clip, woerter, toleranz]) => {
                const lesen = async (b64: string) => {
                  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
                  const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
                  const leinwand = new OffscreenCanvas(bitmap.width, bitmap.height);
                  const kontext = leinwand.getContext('2d');
                  if (!kontext) throw new Error('no 2d context');
                  kontext.drawImage(bitmap, 0, 0);
                  return kontext.getImageData(0, 0, bitmap.width, bitmap.height);
                };
                const [eins, zwei] = [await lesen(a), await lesen(b)];
                const massstab = eins.width / clip.width;
                let ueberall = 0;
                const aufWort: string[] = [];
                for (let y = 0; y < eins.height; y++) {
                  for (let x = 0; x < eins.width; x++) {
                    const i = (y * eins.width + x) * 4;
                    const d = Math.max(
                      Math.abs(eins.data[i] - zwei.data[i]),
                      Math.abs(eins.data[i + 1] - zwei.data[i + 1]),
                      Math.abs(eins.data[i + 2] - zwei.data[i + 2]),
                    );
                    if (d <= toleranz) continue;
                    ueberall++;
                    const px = clip.x + (x + 0.5) / massstab;
                    const py = clip.y + (y + 0.5) / massstab;
                    if (
                      aufWort.length < 50 &&
                      woerter.some(([l, o, r, u]) => px >= l && px <= r && py >= o && py <= u)
                    ) {
                      aufWort.push(`${px.toFixed(1)},${py.toFixed(1)}`);
                    }
                  }
                }
                return { ueberall, aufWort };
              },
              [mit.toString('base64'), ohne.toString('base64'), lage.clip, lage.woerter, PIXEL_TOLERANZ] as const,
            );
            expect(vergleich.aufWort, `round ${runde}: changed pixels on the hero text or a button`).toEqual([]);
            gemalt += vergleich.ueberall;
            await page.waitForTimeout(137);
          }
          // Control: the sparks were painted at all, so hiding the graphic changed something.
          expect(gemalt, 'pixels painted by the sparks in all rounds').toBeGreaterThan(0);
        } finally {
          await dekoder.close();
        }
      });
    }
  });
}
