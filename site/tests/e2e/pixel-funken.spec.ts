// Both start pages: the hero sparks as painted while they fly, a pixel check (see hero-funken.spec.ts for the sparks
// and why they are checked). It compares painted colours, which projekt-gleich.spec.ts sets aside, so it runs in both
// projects. It has its own file, sorted after nav-schriftgroesse.spec.ts, because of the shards: Playwright splits the browser tests into the shards of the CI by their number, not their duration, and in
// the order of the files (docs/ci-cd.md); where these long checks sit decides how long each shard runs. Before moving
// or renaming tests, estimate the shards again (playwright.config.ts says how).
// From 48rem the sparks start at the end of the first part of the heading, behind it, where their frame begins
// (hero-funken.spec.ts): on the words of that part only what lies left of the frame is checked; every other word and
// the buttons are checked whole, as below 48rem.
import { expect, test } from '@playwright/test';
import { DESKTOP_FLUG, MOBIL } from './hero-breiten';
import { AB48, EN, GRAFIK, startseite } from './hero-funken';
import { heroKnoepfe } from './hero-knoepfe';

/** Screenshot rounds per width, a little apart, so that the sparks are caught at different points of their flight. */
const RUNDEN = 5;
/** A pixel counts as changed when one colour channel differs by more than this (of 255). */
const PIXEL_TOLERANZ = 16;
/**
 * Viewport height of the check: the hero text has to fit in the viewport to be compared, which is only a precondition.
 * Since 29 December 2026 the card „Dein Feuerstahl-Set“ stands between the subheading and the intro below 60rem: the
 * hero text ends at up to 1352 px in DejaVu Sans (the system font of the CI, German, 860 px wide) and 1266 px in Inter.
 * 1600 px leaves room for the wider fonts; the hero has no height in viewport units.
 */
const HOEHE = 1600;

/**
 * Start pages for the pixel check: the prefix of the test titles, the path and the number of buttons of the hero
 * (hero-knoepfe.ts): three on the German one; on the English one the comparison and the set finder button and a button
 * for each of their articles that has a published English translation.
 */
const GEMALT = [
  { titel: '', pfad: '', knoepfe: () => heroKnoepfe('de').da.length },
  { titel: 'English start page: ', pfad: EN, knoepfe: () => heroKnoepfe('en').da.length },
];

for (const seite of GEMALT) {
  test.describe(`${seite.titel}Hero sparks as painted while they fly`, () => {
    for (const breite of [...MOBIL, ...DESKTOP_FLUG]) {
      test(`no spark is painted on a word of the heading, the subheading or the intro, or on a button at ${breite} px width`, async ({
        page,
      }) => {
        // Chromium once painted a copy of every animated streak at the origin of the drawing, on top of the heading,
        // while the geometry of the sparks was right. So this compares pixels: the hero text with the sparks flying
        // against the same text with the graphic hidden, inside the glyph boxes of the words of the heading, the
        // subheading and the intro, and inside the buttons. The background mesh is paused for both shots; the sparks
        // keep flying.
        await page.setViewportSize({ width: breite, height: HOEHE });
        await startseite(page, 'no-preference', breite, undefined, undefined, seite.pfad);
        const lage = await page.locator(GRAFIK).evaluate((svg, ab48Abfrage) => {
          const hero = svg.closest('.hero');
          const h1 = hero?.querySelector('h1');
          if (!hero || !h1) throw new Error('no hero heading');
          for (const a of hero.querySelector('.hero-flaeche')?.getAnimations({ subtree: true }) ?? []) a.pause();
          const text = [h1, hero.querySelector('.hero-unter'), hero.querySelector('.hero-lead')];
          const knoepfe = [...hero.querySelectorAll('a.knopf')];
          if (text.some((el) => !el)) throw new Error('hero text incomplete');
          const woerter: [number, number, number, number][] = [];
          const anzahl = { text: 0, knoepfe: knoepfe.length };
          // From 48rem the sparks start at the end of the first part of the heading, behind it, and their frame
          // begins there (global.css): on that part only what lies left of the frame has to stay free.
          const ab48 = matchMedia(ab48Abfrage).matches;
          const rahmen = svg.closest('.hero-funken-rahmen')?.getBoundingClientRect();
          if (ab48 && !rahmen) throw new Error('no frame of the sparks');
          for (const el of text) {
            const gang = document.createTreeWalker(el!, NodeFilter.SHOW_TEXT);
            for (let knoten = gang.nextNode() as Text | null; knoten; knoten = gang.nextNode() as Text | null) {
              for (const wort of knoten.data.matchAll(/\S+/g)) {
                const bereich = document.createRange();
                bereich.setStart(knoten, wort.index);
                bereich.setEnd(knoten, wort.index + wort[0].length);
                const ersterTeil = ab48 && knoten.parentElement?.closest('.hero-funken-quelle') !== null;
                for (const r of bereich.getClientRects()) {
                  if (r.width > 0 && r.height > 0) {
                    woerter.push([r.left, r.top, ersterTeil ? Math.min(r.right, rahmen!.left) : r.right, r.bottom]);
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
          if (ab48) kaesten.push(rahmen!);
          const links = Math.max(0, Math.floor(Math.min(...kaesten.map((r) => r.left))));
          const oben = Math.max(0, Math.floor(Math.min(...kaesten.map((r) => r.top))));
          const rechts = Math.min(window.innerWidth, Math.ceil(Math.max(...kaesten.map((r) => r.right))));
          const unten = Math.min(window.innerHeight, Math.ceil(Math.max(...kaesten.map((r) => r.bottom))));
          const clip = { x: links, y: oben, width: rechts - links, height: unten - oben };
          const ganz = [...text, ...knoepfe].every((k) => k!.getBoundingClientRect().bottom <= window.innerHeight);
          return { woerter, anzahl, clip, ganz, scrollY: window.scrollY };
        }, AB48);
        expect(lage.anzahl.text, 'words of the hero text').toBeGreaterThan(0);
        expect(lage.anzahl.knoepfe, 'hero buttons').toBe(seite.knoepfe());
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
