// Sparks in the start page hero. They are decoration: hidden from assistive technology and never in the way of a
// click on the hero buttons, and only transform and opacity are animated, each property of an element by one animation.
// The hero holds, top to bottom: the heading, the subheading (.hero-unter), the intro (.hero-lead) and the buttons.
// Wide screens (above 40rem = 640 px) below 48rem (768 px): 36 sparks whose source sits at the horizontal centre of the
// hero, the buttons one below the other; with prefers-reduced-motion: reduce they are a still picture. Moving or still,
// no visible spark crosses a text line of the heading, of the subheading or of the intro, or a button, and none is cut
// off by the edge of the hero; this holds from just above 40rem to just below 48rem (767 px), with larger type (moving
// and still), and with each fallback font forced on all text of the hero. As before,
// the visible sparks sit beside or behind the text block (some of them at the height of the text, above the bottom of
// the buttons), not only below it, at every wide width checked, and the flying ones also with larger type. Where no
// spark is shown (forced colours, small screens), the hero keeps no room for them below the buttons.
// From 48rem (global.css, "Wide screens from 48rem", up to 1920 px checked) the heading stands one part per line, the
// buttons stand side by side, and the sparks start at
// the end of its first part (.hero-funken-quelle, "Feuerstahl", "Ferro rods:") instead: moving, every spark shows up
// there, rises, and falls in a wide arc to the lower right, ending right of and below its start and the farthest well
// past the right end of the heading; moving or still, no visible spark leaves its frame (.hero-funken-rahmen, which
// starts at the end of the first part), crosses a line of the heading below the first, the subheading, the intro or a
// button, or is cut off by the hero, also with larger type and each fallback font (bogenPruefen in hero-funken.ts).
// From 48rem there are 72 sparks (b37 to b72 only there); the 16 deep ones (b57 to b72), which may fall to the height
// of the subheading right of its text, are shown only where the frame is at least 9.2em wide (so 56 or 72 are seen,
// moving or still). They come in two bursts per 8 s cycle and fly 4 s or 5.3 s.
// There the frame is placed by anchor positioning, and WebKit measures a query container placed so as 0 wide, so the
// sparks take their container units and the query on 9.2em from a span inside it (.hero-funken-feld): the nearest
// query container of the graphic, as large as the frame and not placed by anchor positioning, while the frame is none.
// In no layout is a query container of the sparks placed by anchor positioning; below 48rem the span has no box and
// the sparks query the heading or the hero as before (funkenContainer in hero-funken.ts; Chromium paints the same
// either way).
// Below 48rem everything stays as described above.
// Mobile widths (320 px up to 40rem): 24 sparks start at the end of the last word of the heading ("verbessern") and fan
// out to the upper right over the free room beside the lines above it, up to the height of its first line (above the
// middle of it); hero-funken-faecher.spec.ts checks where they start, how wide they fan out and how long they fly.
// At no moment of their flight does a visible spark (opacity above 0.05),
// tail included, cross a text line of the heading (the white space beside short lines is free), the subheading, the
// intro or the buttons below it (each as a whole box), none leaves the box of the graphic (no cut edge), and the
// graphic keeps clear of the hero buttons. The same holds with larger type (browser font size 24 px, or a root font
// size of 150 %), and at twice the normal size (32 px or 200 %, on both start pages, down to 280 px), where the graphic
// is either off and paints nothing or its sparks keep clear of the text in the same way. This is measured on the text as it is rendered, whatever font the system provides, again with
// each fallback font of the heading forced, and checked once more on the pixels: while the sparks fly, nothing of
// them is painted on a word of the heading, the subheading or the intro, or on a button.
// With wider letters (letter-spacing up to 0.12em, WCAG 1.4.12) a spark may touch a line of the heading (decision of
// the operator of 1.12.2026, variant A); then no word is cut off, the heading does not overflow, and the graphic stays
// behind the visible text.
// No sparks are shown below 320 px, nor on mobile widths with prefers-reduced-motion: reduce.
// The English start page (/en/) has the same hero and sparks, with a button for each German article of the hero buttons
// that has a published English translation (see hero-knoepfe.ts; englischeKnoepfe in hero-funken.ts checks them). There the same holds on mobile widths, with larger type and with each fallback font, moving and on the
// pixels; on wide screens the English hero keeps the room below its text for the sparks (global.css), so moving or
// still no visible spark crosses its text or a button and none is cut off, also with larger type and each fallback
// font; and where no spark is shown, the hero keeps no room for them below its buttons.
// The checks with each fallback font forced are in ersatzschriften-funken.spec.ts (the reason is given there), except the
// German one on mobile widths; those with larger type on wide screens (hero-zoom-de.spec.ts, zoom-funken-en.spec.ts)
// and the pixel check of the sparks as painted (pixel-funken.spec.ts) have their own files for the same reason. The helpers shared with them are in hero-funken.ts. Checks that
// set the width themselves run in one project only (projekte.ts).
import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { ANZAHL, BREITEN, DESKTOP, DESKTOP_FLUG, FARBEN_STILL, MOBIL, MOBIL_KURZ, ZU_SCHMAL } from './hero-breiten';
import {
  AB48,
  ab48,
  bogenPruefen,
  FUNKEN_AB48,
  FUNKEN_TIEF,
  sollFunkenAufSeite,
  TIEF,
  TIEF_AB_EM,
  breitMitKnopf,
  englisch,
  EN,
  fliegen,
  FUNKEN,
  funkenContainer,
  funkenContainerPruefen,
  GRAFIK,
  KNOEPFE,
  knopfUnten,
  englischeKnoepfe,
  RUECKFALL,
  schriftDerUeberschrift,
  startseite,
  ZIELE_DESKTOP,
  ZIELE_MOBIL,
  type Bewegung,
  type Flug,
} from './hero-funken';
import { EIN_PROJEKT } from './projekte';
import { VERDOPPELUNGEN, VERGROESSERUNGEN } from './schriftgroesse';

/** Entries of a keyframe object that are not an animated property. */
const KEYFRAME_META = ['offset', 'computedOffset', 'easing', 'composite'];
const ERLAUBT = ['transform', 'opacity'];

/**
 * The project the checks that set the width themselves run in (projekte.ts): those of the German start page in one,
 * those of the English one in the other. Checks at the width of the project run in both.
 */
const DE_PROJEKT = EIN_PROJEKT.de;
const EN_PROJEKT = EIN_PROJEKT.en;

/**
 * Sparks that can be seen: rendered with a box, and neither they nor anything they sit in has opacity 0 or
 * visibility hidden. (Playwright's own visibility counts an element with opacity 0 as visible.)
 */
function gezeigteFunken(page: Page): Promise<string[]> {
  return page.locator(FUNKEN).evaluateAll((funken) =>
    funken
      .filter((f) => {
        const r = f.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && f.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      })
      .map((f) => f.getAttribute('class') ?? ''),
  );
}

/** Element of the graphic -> computed style property (plus "box") -> value. */
type Bild = Record<string, Record<string, string>>;

/** Every element of the graphic: all computed styles and its box relative to the graphic. */
function bild(page: Page): Promise<Bild> {
  return page.locator(GRAFIK).evaluate((svg) => {
    const basis = svg.getBoundingClientRect();
    const ergebnis: Record<string, Record<string, string>> = {};
    [svg, ...svg.querySelectorAll('*')].forEach((el, i) => {
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const werte: Record<string, string> = {
        box: [r.left - basis.left, r.top - basis.top, r.width, r.height].map((n) => n.toFixed(1)).join(' '),
      };
      for (const eigenschaft of Array.from(s)) werte[eigenschaft] = s.getPropertyValue(eigenschaft);
      ergebnis[`${i} ${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''}`] = werte;
    });
    return ergebnis;
  });
}

/** What changed between two snapshots, as "element property: before -> after". */
function unterschiede(vorher: Bild, nachher: Bild): string[] {
  const liste: string[] = [];
  for (const [el, werte] of Object.entries(vorher)) {
    for (const [eigenschaft, wert] of Object.entries(werte)) {
      const neu = nachher[el]?.[eigenschaft];
      if (neu !== wert) liste.push(`${el} ${eigenschaft}: ${wert} -> ${neu}`);
    }
  }
  return liste;
}

test.describe('Hero sparks with prefers-reduced-motion: reduce', () => {
  for (const breite of DESKTOP) {
    test(`the sparks do not move at ${breite} px width`, DE_PROJEKT, async ({ page }) => {
      await startseite(page, 'reduce', breite);

      // No animation or transition on the graphic, anything inside it, or anything that carries it.
      const animationen = await page.locator(GRAFIK).evaluate((svg) => {
        const liste = [...svg.getAnimations({ subtree: true })];
        for (let el = svg.parentElement; el; el = el.parentElement) liste.push(...el.getAnimations());
        return liste.map((a) => {
          const ziel = (a.effect as KeyframeEffect | null)?.target;
          const name = a instanceof CSSAnimation ? a.animationName : a.constructor.name;
          return `${name} on ${ziel?.tagName.toLowerCase()}.${ziel?.getAttribute('class') ?? ''}`;
        });
      });
      expect(animationen).toEqual([]);

      // Nothing in the graphic changes over time either (also catches script or SMIL animation).
      const vorher = await bild(page);
      await page.waitForTimeout(500);
      expect(unterschiede(vorher, await bild(page))).toEqual([]);
    });

    test(`shows all its sparks as a still picture at ${breite} px width`, DE_PROJEKT, async ({ page }) => {
      await startseite(page, 'reduce', breite);
      // 36 below 48rem; from 48rem all 72 are rendered, of which 56 are shown where the frame is narrower than 9.2em.
      const soll = await sollFunkenAufSeite(page);
      await expect(page.locator(FUNKEN).filter({ visible: true })).toHaveCount(ab48(breite) ? FUNKEN_AB48 : 36);
      expect(await gezeigteFunken(page), soll.grund).toHaveLength(soll.anzahl);
    });
  }

  for (const breite of MOBIL) {
    test(`shows no spark at ${breite} px width`, DE_PROJEKT, async ({ page }) => {
      await startseite(page, 'reduce', breite);
      expect(await gezeigteFunken(page)).toEqual([]);
    });
  }

  test('control: without the preference the same snapshot does change', async ({ page }) => {
    await startseite(page, 'no-preference');
    const vorher = await bild(page);
    await page.waitForTimeout(500);
    expect(unterschiede(vorher, await bild(page)).length).toBeGreaterThan(0);
  });
});

test.describe('Hero sparks with prefers-reduced-motion: no-preference', () => {
  test('every visible spark is animated', async ({ page }) => {
    await startseite(page, 'no-preference');
    const sichtbar = page.locator(FUNKEN).filter({ visible: true });
    expect(await sichtbar.count()).toBeGreaterThan(0);

    // The animation may sit on the spark or on a wrapper inside the graphic.
    const still = await sichtbar.evaluateAll((funken) =>
      funken
        .filter((f) => {
          const svg = f.closest('svg');
          for (let el: Element | null = f; el && el !== svg; el = el.parentElement) {
            if (el.getAnimations().some((a) => a.playState === 'running')) return false;
          }
          return true;
        })
        .map((f) => f.getAttribute('class')),
    );
    expect(still).toEqual([]);
  });

  // Also: no element runs two animations of the same property. The later one replaces the earlier, which is never
  // seen but still costs a style recalculation in every frame (until 25 December 2026 eleven sparks below 48rem ran a
  // gravity drop beside their flight; in the source: tests/unit/css-animationen.test.ts).
  test('only transform and opacity are animated, each property of an element by one animation', async ({ page }) => {
    await startseite(page, 'no-preference');
    const fremd = await page.locator(GRAFIK).evaluate(
      (svg, [meta, erlaubt]) => {
        const fehler: string[] = [];
        const animationen = svg.getAnimations({ subtree: true });
        if (animationen.length === 0) fehler.push('no animation at all');
        /** Element -> property -> the animation that animates it. */
        const je = new Map<Element, Map<string, string>>();
        for (const a of animationen) {
          const name = a instanceof CSSAnimation ? a.animationName : a.constructor.name;
          const effekt = a.effect as KeyframeEffect | null;
          const ziel = effekt?.target;
          const belegt = ziel ? (je.get(ziel) ?? new Map<string, string>()) : new Map<string, string>();
          if (ziel) je.set(ziel, belegt);
          for (const keyframe of effekt?.getKeyframes() ?? []) {
            for (const eigenschaft of Object.keys(keyframe)) {
              if (meta.includes(eigenschaft)) continue;
              if (!erlaubt.includes(eigenschaft)) fehler.push(`${name}: ${eigenschaft}`);
              const vorher = belegt.get(eigenschaft);
              if (vorher && vorher !== name)
                fehler.push(`${ziel?.getAttribute('class')}: ${vorher} and ${name} both animate ${eigenschaft}`);
              else belegt.set(eigenschaft, name);
            }
          }
        }
        // Control: the sparks are among the elements checked.
        if (![...je.keys()].some((el) => el.classList.contains('funke'))) fehler.push('no spark among the animated');
        // SVG animation elements do not show up in getAnimations().
        for (const smil of svg.querySelectorAll('animate, animateMotion, animateTransform, set')) {
          const attribut = smil.getAttribute('attributeName') ?? '';
          if (smil.localName === 'animateMotion' || !erlaubt.includes(attribut)) {
            fehler.push(`<${smil.localName} attributeName="${attribut}">`);
          }
        }
        return [...new Set(fehler)];
      },
      [KEYFRAME_META, ERLAUBT],
    );
    expect(fremd).toEqual([]);
  });

  // On the same page load: where the sparks take their container units and queries from (funkenContainer in
  // hero-funken.ts), in every layout, both sides of 40rem and 48rem.
  for (const { breite, anzahl } of ANZAHL) {
    const strahl = ab48(breite);
    test(
      `shows ${anzahl} sparks at ${breite} px width, ${strahl ? 'measured against a size container of their own in the frame that is not placed by anchor positioning' : 'and the span around the graphic has no box'}`,
      DE_PROJEKT,
      async ({ page }) => {
        await startseite(page, 'no-preference', breite);
        await expect(page.locator(FUNKEN).filter({ visible: true })).toHaveCount(anzahl);
        funkenContainerPruefen(await funkenContainer(page), strahl, `${breite} px`);
      },
    );
  }

  for (const breite of ZU_SCHMAL) {
    test(`shows no spark at ${breite} px width`, DE_PROJEKT, async ({ page }) => {
      await startseite(page, 'no-preference', breite);
      expect(await gezeigteFunken(page)).toEqual([]);
    });
  }
});

test.describe('Hero spark graphic is decoration only', () => {
  test('is hidden from assistive technology and has nothing to focus', async ({ page }) => {
    await startseite(page, 'no-preference');
    const grafik = page.locator(GRAFIK);
    expect(await grafik.evaluate((svg) => svg.closest('[aria-hidden="true"]') !== null)).toBe(true);
    // Hidden content must not be reachable by keyboard either, the graphic itself included.
    const fokussierbar = await grafik.evaluate((svg) =>
      [svg, ...svg.querySelectorAll('*')]
        .filter((el) => el.matches('a[href], button, input, select, textarea, [contenteditable], [tabindex]'))
        .filter((el) => el.getAttribute('tabindex') !== '-1')
        .map((el) => `${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''}`),
    );
    expect(fokussierbar).toEqual([]);
  });

  test('lets every pointer event through', async ({ page }) => {
    await startseite(page, 'no-preference');
    const fangen = await page
      .locator(GRAFIK)
      .evaluate((svg) =>
        [svg, ...svg.querySelectorAll('*')]
          .filter((el) => getComputedStyle(el).pointerEvents !== 'none')
          .map((el) => `${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''}`),
      );
    expect(fangen).toEqual([]);
  });

  for (const breite of BREITEN) {
    test(`the hero buttons are on top at ${breite} px width`, DE_PROJEKT, async ({ page }) => {
      await startseite(page, 'no-preference', breite);
      await expect(page.locator(KNOEPFE).first()).toBeVisible();

      // Several samples while the sparks fly, in case one crosses a button.
      for (let probe = 0; probe < 6; probe++) {
        const verdeckt = await page.locator(KNOEPFE).evaluateAll((knoepfe) =>
          knoepfe.flatMap((knopf) => {
            knopf.scrollIntoView({ block: 'center', behavior: 'instant' });
            const r = knopf.getBoundingClientRect();
            const treffer = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            if (treffer && (treffer === knopf || knopf.contains(treffer))) return [];
            const was = treffer ? `${treffer.tagName.toLowerCase()}.${treffer.getAttribute('class') ?? ''}` : 'null';
            return [`${knopf.textContent?.trim()}: ${was}`];
          }),
        );
        expect(verdeckt, `probe ${probe}`).toEqual([]);
        await page.waitForTimeout(150);
      }
    });
  }
});

/** The sparks start around the horizontal centre of the hero: their source (mean start point) in its middle tenth. */
async function quelleInDerMitte(page: Page) {
  // Every spark is put at the start of an iteration (progress 0), where the head sits on its source point.
  const lage = await page.locator(GRAFIK).evaluate((svg) => {
    const hero = svg.closest('.hero')?.getBoundingClientRect();
    if (!hero) throw new Error('no hero');
    const starts = [...svg.querySelectorAll<SVGGraphicsElement>('.funke')]
      .filter((f) => f.checkVisibility())
      .map((f) => {
        for (let e: Element | null = f; e && e !== svg; e = e.parentElement) {
          for (const a of e.getAnimations()) {
            a.pause();
            const t = a.effect?.getComputedTiming();
            a.currentTime = Number(t?.delay ?? 0) + Number(t?.duration ?? 0);
          }
        }
        const m = f.getScreenCTM();
        if (!m) throw new Error('no screen CTM');
        return m.e;
      });
    return { mitte: hero.left + hero.width / 2, breite: hero.width, starts };
  });
  expect(lage.starts).toHaveLength(36);
  const quelle = lage.starts.reduce((s, x) => s + x, 0) / lage.starts.length;
  expect(Math.abs(quelle - lage.mitte), `source at ${quelle.toFixed(1)} px, centre ${lage.mitte} px`).toBeLessThan(
    0.05 * lage.breite,
  );
}

/**
 * From 48rem the sparks start at the end of the first part of the heading (.hero-funken-quelle): at the start of an
 * iteration every head sits within 0.3em (of the heading) of its right end, at the height of its line.
 */
async function quelleAmErstenTeil(page: Page) {
  const lage = await page.locator(GRAFIK).evaluate((svg, ab48Abfrage) => {
    const h1 = svg.closest('h1');
    const quelle = h1?.querySelector('.hero-funken-quelle')?.getBoundingClientRect();
    if (!h1 || !quelle) throw new Error('no first part (.hero-funken-quelle) in the heading');
    const starts = [...svg.querySelectorAll<SVGGraphicsElement>('.funke')]
      .filter((f) => f.checkVisibility())
      .map((f) => {
        for (let e: Element | null = f; e && e !== svg; e = e.parentElement) {
          for (const a of e.getAnimations()) {
            a.pause();
            const t = a.effect?.getComputedTiming();
            // Half a millisecond into the second iteration: exactly at the boundary the browser may still show the end
            // of the first one.
            a.currentTime = Number(t?.delay ?? 0) + Number(t?.duration ?? 0) + 0.5;
          }
        }
        const m = f.getScreenCTM();
        if (!m) throw new Error('no screen CTM');
        return { name: f.getAttribute('class') ?? '', x: m.e, y: m.f };
      });
    return {
      ab48: matchMedia(ab48Abfrage).matches,
      em: parseFloat(getComputedStyle(h1).fontSize),
      quelle: { links: quelle.left, oben: quelle.top, rechts: quelle.right, unten: quelle.bottom },
      starts,
    };
  }, AB48);
  expect(lage.ab48, 'layout from 48rem').toBe(true);
  expect(lage.starts).toHaveLength(FUNKEN_AB48);
  const fern = lage.starts
    .filter(
      (p) => Math.abs(p.x - lage.quelle.rechts) > 0.3 * lage.em || p.y < lage.quelle.oben || p.y > lage.quelle.unten,
    )
    .map((p) => `${p.name} at ${p.x.toFixed(1)},${p.y.toFixed(1)}`);
  expect(fern, `first part ${JSON.stringify(lage.quelle)}, em ${lage.em} px`).toEqual([]);
}

test.describe('Hero sparks on wide screens', DE_PROJEKT, () => {
  for (const breite of DESKTOP) {
    if (ab48(breite)) {
      test(`the sparks start at the end of the first part of the heading at ${breite} px width`, async ({ page }) => {
        await startseite(page, 'no-preference', breite);
        await quelleAmErstenTeil(page);
      });
    } else {
      test(`the sparks start around the horizontal centre of the hero at ${breite} px width`, async ({ page }) => {
        await startseite(page, 'no-preference', breite);
        await quelleInDerMitte(page);
      });
    }
  }

  // From 48rem the 16 deep sparks (b57 to b72) are shown only where the frame is at least 9.2em wide (em of the
  // heading). In DejaVu Sans that edge lies near 1357 px on the German page: just below it 56 sparks, just above it 72.
  // The control checks that the two widths really lie on either side, so the count is tested on both.
  for (const [breite, tief] of [
    [1340, false],
    [1380, true],
  ] as const) {
    test(`the deep sparks are ${tief ? 'shown' : 'hidden'} with the frame ${tief ? 'at least' : 'below'} 9.2em wide at ${breite} px width`, async ({
      page,
    }) => {
      await startseite(page, 'reduce', breite);
      const lage = await page.locator(GRAFIK).evaluate((svg) => {
        const r = svg.closest('.hero-funken-rahmen')!.getBoundingClientRect();
        const em = parseFloat(getComputedStyle(svg.closest('h1')!).fontSize);
        return { breiteEm: r.width / em };
      });
      expect(lage.breiteEm >= TIEF_AB_EM, `control: frame ${lage.breiteEm.toFixed(3)}em wide`).toBe(tief);
      const gezeigt = await gezeigteFunken(page);
      const tiefe = gezeigt.filter((n) => TIEF.test(n));
      expect(gezeigt, `frame ${lage.breiteEm.toFixed(3)}em`).toHaveLength(
        tief ? FUNKEN_AB48 : FUNKEN_AB48 - FUNKEN_TIEF,
      );
      expect(tiefe, `deep sparks shown`).toHaveLength(tief ? FUNKEN_TIEF : 0);
    });
  }

  // Two bursts per cycle of 8 s: every spark runs one 8 s cycle and flies 4 s or 5.3 s of it (its fade animation ends
  // there), and the launches fall into two groups of at most 0.45 s each, about 4 s apart.
  test('the sparks fly in two bursts per 8 s cycle, each for 4 s or 5.3 s, at 1280 px width', async ({ page }) => {
    await startseite(page, 'no-preference', 1280);
    const zeiten = await page.locator(GRAFIK).evaluate((svg) =>
      [...svg.querySelectorAll('.funke')]
        .filter((f) => f.checkVisibility())
        .map((f) => {
          const animationen = f.getAnimations().map((a) => {
            const effekt = a.effect as KeyframeEffect;
            const t = effekt.getComputedTiming();
            const bilder = effekt.getKeyframes();
            // End of the flight: the offset from which the opacity stays 0 (only for an opacity animation).
            let ende: number | null = null;
            if (bilder.some((b) => b.opacity !== undefined)) {
              ende = 1;
              for (let i = bilder.length - 1; i >= 0 && Number(bilder[i].opacity) === 0; i--) {
                ende = Number(bilder[i].computedOffset);
              }
            }
            return { dauer: Number(t.duration), verzug: Number(t.delay), ende };
          });
          return { name: f.getAttribute('class') ?? '', animationen };
        }),
    );
    expect(zeiten).toHaveLength(FUNKEN_AB48);
    const fehler: string[] = [];
    const flug: number[] = [];
    const start: number[] = [];
    for (const z of zeiten) {
      const blende = z.animationen.filter((a) => a.ende !== null);
      if (z.animationen.length < 2 || blende.length !== 1) {
        fehler.push(`${z.name}: animations ${JSON.stringify(z.animationen)}`);
        continue;
      }
      for (const a of z.animationen) {
        if (Math.abs(a.dauer - 8000) > 1) fehler.push(`${z.name}: cycle ${a.dauer} ms`);
        if (a.verzug !== z.animationen[0].verzug) fehler.push(`${z.name}: animations out of step`);
      }
      const ms = blende[0].ende! * blende[0].dauer;
      flug.push(ms);
      if (Math.abs(ms - 4000) > 50 && Math.abs(ms - 5300) > 50) fehler.push(`${z.name}: flies ${ms.toFixed(0)} ms`);
      // The spark launches when its own time is a multiple of the cycle, at the delay modulo 8 s.
      start.push(((z.animationen[0].verzug % 8000) + 8000) % 8000);
    }
    expect(fehler).toEqual([]);
    const kurz = flug.filter((ms) => ms < 4650).length;
    expect(kurz, 'sparks flying 4 s').toBeGreaterThanOrEqual(FUNKEN_AB48 / 3);
    expect(flug.length - kurz, 'sparks flying 5.3 s').toBeGreaterThanOrEqual(FUNKEN_AB48 / 3);

    // Groups of launch times on the circle of the cycle: split wherever two neighbours are more than 1 s apart.
    const sortiert = [...start].sort((a, b) => a - b);
    const luecken = sortiert
      .map((t, i) => ({ i, weite: (sortiert[(i + 1) % sortiert.length] - t + 8000) % 8000 }))
      .filter((l) => l.weite > 1000);
    const text = `launches (ms in the cycle) ${sortiert.map((t) => t.toFixed(0)).join(' ')}`;
    expect(luecken, `two bursts; ${text}`).toHaveLength(2);
    const schuebe = luecken.map((l, j) => {
      const von = (l.i + 1) % sortiert.length;
      const bis = luecken[(j + 1) % 2].i;
      const glieder =
        von <= bis ? sortiert.slice(von, bis + 1) : [...sortiert.slice(von), ...sortiert.slice(0, bis + 1)];
      return {
        erster: glieder[0],
        spanne: (glieder[glieder.length - 1] - glieder[0] + 8000) % 8000,
        n: glieder.length,
      };
    });
    for (const s of schuebe) {
      expect(s.spanne, `burst from ${s.erster.toFixed(0)} ms within 0.45 s; ${text}`).toBeLessThanOrEqual(455);
      expect(s.n, `sparks in the burst from ${s.erster.toFixed(0)} ms; ${text}`).toBeGreaterThanOrEqual(
        FUNKEN_AB48 / 3,
      );
    }
    const abstand = (schuebe[1].erster - schuebe[0].erster + 8000) % 8000;
    expect(Math.min(abstand, 8000 - abstand), `bursts about 4 s apart; ${text}`).toBeGreaterThanOrEqual(3500);
  });
});

test.describe('Hero sparks on narrow screens', DE_PROJEKT, () => {
  for (const breite of MOBIL) {
    test(`the graphic does not overlap the hero buttons at ${breite} px width`, async ({ page }) => {
      await startseite(page, 'no-preference', breite);
      const grafik = await page.locator(GRAFIK).boundingBox();
      expect(grafik, 'graphic has a box').not.toBeNull();
      expect(grafik!.width).toBeGreaterThan(0);
      expect(grafik!.height).toBeGreaterThan(0);

      const knoepfe = await page.locator(KNOEPFE).all();
      expect(knoepfe.length).toBeGreaterThan(0);
      for (const knopf of knoepfe) {
        const k = await knopf.boundingBox();
        expect(k, 'button has a box').not.toBeNull();
        const ueberlappt =
          grafik!.x < k!.x + k!.width &&
          k!.x < grafik!.x + grafik!.width &&
          grafik!.y < k!.y + k!.height &&
          k!.y < grafik!.y + grafik!.height;
        expect(
          ueberlappt,
          `${await knopf.textContent()}: graphic ${JSON.stringify(grafik)}, button ${JSON.stringify(k)}`,
        ).toBe(false);
      }
    });
  }
});

/** Opens the start page at a mobile width and measures one period of every spark (and the font of the heading). */
async function mobilerFlug(page: Page, breite: number, info: TestInfo): Promise<Flug & { schrift: string }> {
  await startseite(page, 'no-preference', breite);
  return fliegen(page, ZIELE_MOBIL, info);
}

// One flight per width, measured once, and four checks on it (each its own soft expectation, so every one that fails
// is reported, with the width in its message).
test.describe('Hero sparks on mobile widths, every spark stepped through its whole flight', DE_PROJEKT, () => {
  for (const breite of MOBIL) {
    test(`no visible spark crosses a text line of the heading, crosses the subheading, the intro or the buttons, or leaves the graphic box, and one rises above the middle of the first heading line, at ${breite} px width`, async ({
      page,
    }, info) => {
      const flug = await mobilerFlug(page, breite, info);
      expect
        .soft(
          flug.kreuzungen,
          `${breite} px: crosses a text line of the heading; font ${flug.schrift}; lines ${JSON.stringify(flug.zeilen)}`,
        )
        .toEqual([]);
      expect
        .soft(
          flug.imText,
          `${breite} px: crosses the subheading, the intro or the buttons; font ${flug.schrift}; text below the heading ${JSON.stringify(flug.ziele)}`,
        )
        .toEqual([]);
      expect
        .soft(
          flug.ausserhalb,
          `${breite} px: leaves the graphic box; font ${flug.schrift}; graphic ${JSON.stringify(flug.grafik)}`,
        )
        .toEqual([]);
      // Up to the height of the heading: the graphic sits inside the heading, so being above its bottom edge says
      // nothing. Some part of a visible spark, at some point of its flight, is higher than the middle of line 1.
      const ersteZeile = flug.zeilen[0];
      expect
        .soft(
          flug.hoechste.oben,
          `${breite} px: rises above the middle of the first heading line; font ${flug.schrift}; highest visible spark: ${flug.hoechste.wo}; first line ${JSON.stringify(ersteZeile)}`,
        )
        .toBeLessThan((ersteZeile.oben + ersteZeile.unten) / 2);
    });
  }
});

/** Hiding the graphic changes no pixel of the heading: no spark is painted on it (the background mesh paused). */
async function ueberschriftOhneFunken(page: Page) {
  const clip = await page.locator('.hero h1').boundingBox();
  expect(clip, 'heading has a box').not.toBeNull();
  await page.locator('.hero-flaeche').evaluate((f) => f.getAnimations({ subtree: true }).forEach((a) => a.pause()));
  const mit = await page.screenshot({ clip: clip! });
  await page.locator(GRAFIK).evaluate((svg) => (svg as SVGSVGElement).style.setProperty('visibility', 'hidden'));
  const ohne = await page.screenshot({ clip: clip! });
  expect(mit.equals(ohne), 'the heading looks the same with the graphic hidden').toBe(true);
}

/**
 * The room for the sparks as laid out: the width of the heading, --wort in px (where the heading is not wider, there
 * is no room beside the words and no graphic) and the width of the graphic.
 */
function raumFuerFunken(page: Page) {
  return page.locator('.hero h1').evaluate((h1) => {
    const probe = document.createElement('span');
    probe.style.cssText = 'display: block; width: var(--wort); height: 0';
    h1.append(probe);
    const wort = probe.getBoundingClientRect().width;
    probe.remove();
    return {
      ueberschrift: h1.clientWidth,
      wort,
      grafik: h1.querySelector('.hero-funken')?.getBoundingClientRect().width ?? -1,
      wurzel: parseFloat(getComputedStyle(document.documentElement).fontSize),
    };
  });
}

for (const v of VERGROESSERUNGEN) {
  test.describe(`Hero sparks on mobile widths with ${v.name}`, DE_PROJEKT, () => {
    for (const breite of MOBIL_KURZ) {
      test(`no visible spark crosses the text or leaves the graphic at ${breite} px width`, async ({ page }, info) => {
        await startseite(page, 'no-preference', breite, v);
        const lage = await raumFuerFunken(page);
        info.annotations.push({ type: 'room for the sparks', description: JSON.stringify(lage) });
        expect(lage.wurzel, 'root font size').toBe(24);
        if (lage.ueberschrift <= lage.wort) {
          // No room beside the widest word: no graphic. An SVG that is not rendered or has zero width paints nothing
          // (its sparks may still have client rects, unscaled), so the check is on the pixels: hiding it changes none.
          expect(lage.grafik, 'width of the graphic without room beside the words').toBe(0);
          await ueberschriftOhneFunken(page);
          return;
        }
        expect(lage.grafik, 'width of the graphic with room beside the words').toBeGreaterThan(0);
        const flug = await fliegen(page, ZIELE_MOBIL, info);
        expect.soft(flug.kreuzungen, `font ${flug.schrift}; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
        expect.soft(flug.imText, `font ${flug.schrift}; text below ${JSON.stringify(flug.ziele)}`).toEqual([]);
        expect(flug.ausserhalb, `font ${flug.schrift}; graphic ${JSON.stringify(flug.grafik)}`).toEqual([]);
      });
    }
  });
}

test.describe('Hero sparks on mobile widths with each fallback font forced on the heading', DE_PROJEKT, () => {
  for (const schrift of RUECKFALL) {
    test(`in ${schrift} no visible spark crosses the text or leaves the graphic`, async ({ page }, info) => {
      test.setTimeout(120_000);
      for (const breite of MOBIL_KURZ) {
        await test.step(`${breite} px width`, async () => {
          await startseite(page, 'no-preference', breite, undefined, schrift);
          const benutzt = await schriftDerUeberschrift(page);
          test.skip(
            !benutzt.split(', ').every((f) => f.startsWith(`${schrift} `)),
            `${schrift} is not installed (${benutzt})`,
          );
          const flug = await fliegen(page, ZIELE_MOBIL, info);
          expect.soft(flug.kreuzungen, `${breite} px; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
          expect.soft(flug.imText, `${breite} px; text below ${JSON.stringify(flug.ziele)}`).toEqual([]);
          expect.soft(flug.ausserhalb, `${breite} px; graphic ${JSON.stringify(flug.grafik)}`).toEqual([]);
        });
      }
    });
  }
});

// Wide screens: the graphic sits beside and behind the text block (z-index -1, see global.css). Its place follows the
// bottom of the hero, so a change in the height of the text above moves it against the heading. Moving (every spark
// stepped through one period) and still (reduced motion), no visible spark may cross the text or be cut off.
// One flight per width and motion preference, measured once, and every check on it as its own soft expectation.
test.describe('Hero sparks on wide screens, every spark stepped through its whole flight', DE_PROJEKT, () => {
  for (const bewegung of ['no-preference', 'reduce'] as const) {
    for (const breite of DESKTOP_FLUG.filter((b) => ab48(b))) {
      test(`the visible sparks ${bewegung === 'reduce' ? 'stand' : 'spray from the end of the first part of the heading in a wide arc to the lower right'} in their frame, cross no line of the heading below the first, the subheading, the intro or a button, and none is cut off, at ${breite} px width (${bewegung})`, async ({
        page,
      }, info) => {
        await startseite(page, bewegung, breite);
        const flug = await fliegen(page, ZIELE_DESKTOP, info);
        expect(flug.ab48, `${breite} px: layout from 48rem`).toBe(true);
        bogenPruefen(flug, `${breite} px (${bewegung}); `);
      });
    }
    for (const breite of DESKTOP_FLUG.filter((b) => !ab48(b))) {
      test(`the visible sparks sit beside or behind the text block, as before, cross no text line of the heading, the subheading or the intro, and no button, and none is cut off by the edge of the hero or of the graphic, at ${breite} px width (${bewegung})`, async ({
        page,
      }, info) => {
        await startseite(page, bewegung, breite);
        const flug = await fliegen(page, ZIELE_DESKTOP, info);
        expect(flug.ab48, `${breite} px: below 48rem`).toBe(false);
        const vorsatz = `${breite} px (${bewegung})`;
        // Acceptance A9: the graphic sits beside or behind the text block as before. On origin/main the visible sparks
        // reached from below the buttons up to the heading (at 1280 px from 167 to 679 px, buttons ending at 635 px;
        // at 641 px from 365 to 637 px, buttons ending at 598 px). A spark cloud only below the buttons does not sit
        // beside or behind the text block. Checked at every wide width of the flight checks, so a range of widths
        // where the sparks only sit below the buttons shows up as a whole.
        expect
          .soft(
            flug.hoechste.oben,
            `${vorsatz}: sits beside or behind the text block; highest visible spark: ${flug.hoechste.wo}; ` +
              `buttons end at ${knopfUnten(flug).toFixed(1)} px; ` +
              `heading ${JSON.stringify(flug.ueberschrift)}; graphic ${JSON.stringify(flug.grafik)}`,
          )
          .toBeLessThan(knopfUnten(flug));
        expect
          .soft(
            flug.kreuzungen,
            `${vorsatz}: crosses a text line of the heading; font ${flug.schrift}; graphic ${JSON.stringify(flug.grafik)}; lines ${JSON.stringify(flug.zeilen)}`,
          )
          .toEqual([]);
        expect
          .soft(
            flug.imText,
            `${vorsatz}: crosses a text line of the subheading or the intro, or a button; font ${flug.schrift}; graphic ${JSON.stringify(flug.grafik)}; text below ${JSON.stringify(flug.ziele)}`,
          )
          .toEqual([]);
        expect
          .soft(
            flug.ausserhalbHero,
            `${vorsatz}: cut off by the edge of the hero; hero ${JSON.stringify(flug.hero)}, graphic ${JSON.stringify(flug.grafik)}`,
          )
          .toEqual([]);
        expect
          .soft(
            flug.ausserhalb,
            `${vorsatz}: cut off by the edge of the graphic; graphic ${JSON.stringify(flug.grafik)}`,
          )
          .toEqual([]);
      });
    }
  }
});

// Room for the sparks below the buttons only makes sense where sparks are shown. Without them the hero ends below
// the buttons with its own padding (--space-7 and the slant), no empty band in between; from a hero of 60rem, where the
// card „Dein Feuerstahl-Set“ stands centred below the buttons (since 29 December 2026), below the card.
test.describe('Hero without sparks keeps no room for them below the buttons', DE_PROJEKT, () => {
  const faelle: { name: string; breite: number; bewegung: Bewegung; farben?: 'active' }[] = [
    ...MOBIL_KURZ.flatMap((breite) =>
      (['no-preference', 'reduce'] as const).map((bewegung) => ({
        name: `${breite} px (${bewegung})`,
        breite,
        bewegung,
      })),
    ),
    ...ZU_SCHMAL.map((breite) => ({ name: `${breite} px`, breite, bewegung: 'no-preference' as const })),
    ...DESKTOP.map((breite) => ({
      name: `${breite} px with forced colours`,
      breite,
      bewegung: 'no-preference' as const,
      farben: 'active' as const,
    })),
    // The still picture of a hero below 56em keeps its own room below the buttons (see global.css).
    ...FARBEN_STILL.map((breite) => ({
      name: `${breite} px with forced colours (reduce)`,
      breite,
      bewegung: 'reduce' as const,
      farben: 'active' as const,
    })),
  ];
  for (const fall of faelle) {
    test(`the hero ends with its own padding below the buttons at ${fall.name}`, async ({ page }) => {
      await page.setViewportSize({ width: fall.breite, height: 800 });
      await page.emulateMedia({ reducedMotion: fall.bewegung, forcedColors: fall.farben ?? 'none' });
      await page.goto('');
      await page.evaluate(() => document.fonts.ready);
      const lage = await page.locator('.hero').evaluate((hero) => {
        const svg = hero.querySelector('.hero-funken')!;
        const s = getComputedStyle(hero);
        return {
          farben: matchMedia('(forced-colors: active)').matches,
          funken: svg.getBoundingClientRect().height > 0 && getComputedStyle(svg).display !== 'none',
          // On small screens the graphic is in the heading; it only needs room below the buttons on wide screens.
          schmal: matchMedia('(max-width: 40rem)').matches,
          knopfUnten: Math.max(...[...hero.querySelectorAll('a.knopf')].map((k) => k.getBoundingClientRect().bottom)),
          karteUnten: hero.querySelector('.dein-set')!.getBoundingClientRect().bottom,
          inhaltUnten: hero.querySelector('.hero-inhalt')!.getBoundingClientRect().bottom,
          heroUnten: hero.getBoundingClientRect().bottom,
          polsterUnten: parseFloat(s.paddingBottom),
        };
      });
      const text = JSON.stringify(lage);
      expect(lage.farben, 'forced colours').toBe(fall.farben === 'active');
      // Control: the case is one without sparks below the buttons.
      expect(lage.schmal || !lage.funken, `no sparks below the buttons; ${text}`).toBe(true);
      // The lowest of the text block: the buttons, or the card where it stands below them (from a hero of 60rem).
      const unten = Math.max(lage.knopfUnten, lage.karteUnten);
      expect(
        lage.inhaltUnten - unten,
        `room below the buttons and the card in the text block; ${text}`,
      ).toBeLessThanOrEqual(0.5);
      expect(lage.heroUnten - unten, `buttons and card to the bottom of the hero; ${text}`).toBeCloseTo(
        lage.polsterUnten,
        0,
      );
    });
  }
});

// ---------- English start page ----------
// The same hero and the same sparks, with the buttons whose targets exist in English (hero-knoepfe.ts, see
// hero-wortlaut.spec.ts). On mobile widths the sparks start at the end of the last word ("improve") and fan out over
// the room beside the lines above it, as on the German page. On wide screens the English hero keeps the room below its
// text for the sparks (global.css, "Hero without buttons", which the English hero with buttons shares), so no visible
// spark crosses a line of text or a button.

test.describe('English start page: hero sparks as on the German one', EN_PROJEKT, () => {
  for (const { breite, anzahl } of ANZAHL) {
    test(`shows ${anzahl} sparks at ${breite} px width`, async ({ page }) => {
      await englisch(page, 'no-preference', breite);
      await expect(page.locator(FUNKEN).filter({ visible: true })).toHaveCount(anzahl);
    });
  }

  for (const breite of ZU_SCHMAL) {
    test(`shows no spark at ${breite} px width`, async ({ page }) => {
      await englisch(page, 'no-preference', breite);
      expect(await gezeigteFunken(page)).toEqual([]);
    });
  }

  for (const breite of DESKTOP) {
    test(`shows all its sparks as a still picture at ${breite} px width`, async ({ page }) => {
      await englisch(page, 'reduce', breite);
      const soll = await sollFunkenAufSeite(page);
      expect(await gezeigteFunken(page), soll.grund).toHaveLength(soll.anzahl);
    });

    if (ab48(breite)) {
      test(`the sparks start at the end of the first part of the heading at ${breite} px width`, async ({ page }) => {
        await englisch(page, 'no-preference', breite);
        await quelleAmErstenTeil(page);
      });
    } else {
      test(`the sparks start around the horizontal centre of the hero at ${breite} px width`, async ({ page }) => {
        await englisch(page, 'no-preference', breite);
        await quelleInDerMitte(page);
      });
    }
  }

  for (const breite of MOBIL_KURZ) {
    test(`shows no spark with prefers-reduced-motion: reduce at ${breite} px width`, async ({ page }) => {
      await englisch(page, 'reduce', breite);
      expect(await gezeigteFunken(page)).toEqual([]);
    });
  }
});

test.describe(
  'English start page: hero sparks on mobile widths, every spark stepped through its whole flight',
  EN_PROJEKT,
  () => {
    for (const breite of MOBIL) {
      test(`no visible spark crosses the heading, the subheading or the intro, or leaves the graphic, at ${breite} px width`, async ({
        page,
      }, info) => {
        await englisch(page, 'no-preference', breite);
        await englischeKnoepfe(page);
        const flug = await fliegen(page, ZIELE_MOBIL, info);
        const text = `font ${flug.schrift}; graphic ${JSON.stringify(flug.grafik)}`;
        expect.soft(flug.kreuzungen, `${text}; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
        expect.soft(flug.imText, `${text}; text below ${JSON.stringify(flug.ziele)}`).toEqual([]);
        expect.soft(flug.ausserhalb, text).toEqual([]);
        // As on the German page, a visible spark rises above the middle of the first line of the heading.
        const ersteZeile = flug.zeilen[0];
        expect(
          flug.hoechste.oben,
          `${text}; highest visible spark: ${flug.hoechste.wo}; first line ${JSON.stringify(ersteZeile)}`,
        ).toBeLessThan((ersteZeile.oben + ersteZeile.unten) / 2);
      });
    }
  },
);

for (const v of VERGROESSERUNGEN) {
  test.describe(`English start page: hero sparks on mobile widths with ${v.name}`, EN_PROJEKT, () => {
    for (const breite of MOBIL_KURZ) {
      test(`no visible spark crosses the text or leaves the graphic at ${breite} px width`, async ({ page }, info) => {
        await englisch(page, 'no-preference', breite, v);
        await englischeKnoepfe(page);
        const lage = await raumFuerFunken(page);
        // Below 19.9375rem the graphic is off (no sparks below 320 px at 16 px per rem, see global.css). With a browser
        // font size of 24 px that is up to 478.5 px, so also at 360 and 390 px, where the English heading, whose widest
        // word is shorter than the German one, would leave room for the sparks beside its words.
        const aus = await page.evaluate(() => matchMedia('(max-width: 19.9375rem)').matches);
        info.annotations.push({ type: 'room for the sparks', description: JSON.stringify({ ...lage, aus }) });
        expect(lage.wurzel, 'root font size').toBe(24);
        if (aus || lage.ueberschrift <= lage.wort) {
          // No room beside the words (the widest word would not fit beside the float) or no graphic at all: nothing of
          // it is painted.
          expect(lage.grafik, 'width of the graphic without room beside the words').toBe(0);
          if (aus) {
            expect(await page.locator(GRAFIK).evaluate((svg) => getComputedStyle(svg).display), 'graphic off').toBe(
              'none',
            );
          }
          await ueberschriftOhneFunken(page);
          return;
        }
        expect(lage.grafik, 'width of the graphic with room beside the words').toBeGreaterThan(0);
        const flug = await fliegen(page, ZIELE_MOBIL, info);
        expect.soft(flug.kreuzungen, `font ${flug.schrift}; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
        expect.soft(flug.imText, `font ${flug.schrift}; text below ${JSON.stringify(flug.ziele)}`).toEqual([]);
        expect(flug.ausserhalb, `font ${flug.schrift}; graphic ${JSON.stringify(flug.grafik)}`).toEqual([]);
      });
    }
  });
}

test.describe(
  'English start page: hero sparks on wide screens, every spark stepped through its whole flight',
  EN_PROJEKT,
  () => {
    for (const bewegung of ['no-preference', 'reduce'] as const) {
      for (const breite of DESKTOP_FLUG) {
        test(`${ab48(breite) ? `the sparks ${bewegung === 'reduce' ? 'stand' : 'spray from the end of the first part of the heading in a wide arc to the lower right'} in their frame, and ` : ''}no visible spark crosses text or a button or is cut off at ${breite} px width (${bewegung})`, async ({
          page,
        }, info) => {
          await englisch(page, bewegung, breite);
          await englischeKnoepfe(page);
          const flug = await fliegen(page, ZIELE_DESKTOP, info);
          expect(flug.ab48, `${breite} px: layout from 48rem`).toBe(ab48(breite));
          breitMitKnopf(flug, `${breite} px (${bewegung}); `);
        });
      }
    }
  },
);

// As on the German page: where no spark is shown, the hero ends below its text with its own padding (--space-7 and
// the slant), no empty band where the sparks would be. The text ends with its lowest child: the paragraph of the buttons
// below a hero of 60rem, from 60rem the card centred below them (since 29 December 2026).
test.describe('English start page: hero without sparks keeps no room for them below the intro', EN_PROJEKT, () => {
  const faelle: { name: string; breite: number; bewegung: Bewegung; farben?: 'active' }[] = [
    ...MOBIL_KURZ.flatMap((breite) =>
      (['no-preference', 'reduce'] as const).map((bewegung) => ({
        name: `${breite} px (${bewegung})`,
        breite,
        bewegung,
      })),
    ),
    ...ZU_SCHMAL.map((breite) => ({ name: `${breite} px`, breite, bewegung: 'no-preference' as const })),
    ...DESKTOP.map((breite) => ({
      name: `${breite} px with forced colours`,
      breite,
      bewegung: 'no-preference' as const,
      farben: 'active' as const,
    })),
    ...FARBEN_STILL.map((breite) => ({
      name: `${breite} px with forced colours (reduce)`,
      breite,
      bewegung: 'reduce' as const,
      farben: 'active' as const,
    })),
  ];
  for (const fall of faelle) {
    test(`the hero ends with its own padding below the buttons at ${fall.name}`, async ({ page }) => {
      await page.setViewportSize({ width: fall.breite, height: 800 });
      await page.emulateMedia({ reducedMotion: fall.bewegung, forcedColors: fall.farben ?? 'none' });
      await page.goto(EN);
      await page.evaluate(() => document.fonts.ready);
      await englischeKnoepfe(page);
      const lage = await page.locator('.hero').evaluate((hero) => {
        const svg = hero.querySelector('.hero-funken')!;
        const s = getComputedStyle(hero);
        const ende = [...hero.querySelectorAll('.hero-inhalt > *')].reduce((a, b) =>
          b.getBoundingClientRect().bottom > a.getBoundingClientRect().bottom ? b : a,
        );
        return {
          farben: matchMedia('(forced-colors: active)').matches,
          funken: svg.getBoundingClientRect().height > 0 && getComputedStyle(svg).display !== 'none',
          // On small screens the graphic is in the heading; it only needs room below the text on wide screens.
          schmal: matchMedia('(max-width: 40rem)').matches,
          // The lowest child of the text block ends it (the paragraph of the buttons, or the card below them from a hero
          // of 60rem); its own margin is not room for sparks.
          ende: ende.className,
          textUnten: ende.getBoundingClientRect().bottom,
          textRand: parseFloat(getComputedStyle(ende).marginBottom),
          // The room for the sparks lies in the padding of the text block (--hero-unten, see global.css).
          raum: parseFloat(getComputedStyle(hero.querySelector('.hero-inhalt')!).paddingBottom),
          heroUnten: hero.getBoundingClientRect().bottom,
          polsterUnten: parseFloat(s.paddingBottom),
        };
      });
      const text = JSON.stringify(lage);
      expect(lage.farben, 'forced colours').toBe(fall.farben === 'active');
      // Control: the case is one without sparks below the text.
      expect(lage.schmal || !lage.funken, `no sparks below the text; ${text}`).toBe(true);
      expect(lage.raum, `room below the intro in the text block; ${text}`).toBeLessThanOrEqual(0.5);
      expect(lage.heroUnten - lage.textUnten, `end of the text to the bottom of the hero; ${text}`).toBeCloseTo(
        lage.polsterUnten + lage.textRand,
        0,
      );
    });
  }
});

// ---------- Both start pages: twice the normal type size, and wider letters ----------

/** Both start pages on mobile widths: the prefix of the test titles, the path and the text below the heading. */
const SEITEN_MOBIL = [
  { titel: '', pfad: '', ziele: ZIELE_MOBIL, projekt: DE_PROJEKT },
  { titel: 'English start page: ', pfad: EN, ziele: ZIELE_MOBIL, projekt: EN_PROJEKT },
];

/**
 * Twice the normal type size (a browser font size of 32 px or a root font size of 200 %, see schriftgroesse.ts): where
 * sparks are shown, none crosses the text or leaves the graphic; where they are not (below 19.9375rem, or no room beside
 * the words), nothing of the graphic is painted. Down to 280 px, below the 320 px from which sparks are shown.
 */
for (const seite of SEITEN_MOBIL) {
  for (const v of VERDOPPELUNGEN) {
    // Width and type size set here, layout only: in one project (projekt-gleich.spec.ts checks these widths).
    test.describe(`${seite.titel}Hero sparks on mobile widths with ${v.name}`, seite.projekt, () => {
      for (const breite of [280, ...MOBIL_KURZ]) {
        test(`no visible spark crosses the text or leaves the graphic at ${breite} px width`, async ({
          page,
        }, info) => {
          await startseite(page, 'no-preference', breite, v, undefined, seite.pfad);
          const lage = await raumFuerFunken(page);
          const aus = await page.evaluate(() => matchMedia('(max-width: 19.9375rem)').matches);
          info.annotations.push({ type: 'room for the sparks', description: JSON.stringify({ ...lage, aus }) });
          expect(lage.wurzel, 'root font size').toBe(v.wurzel);
          if (aus || lage.ueberschrift <= lage.wort) {
            expect(lage.grafik, 'width of the graphic without room beside the words').toBe(0);
            if (aus) {
              expect(await page.locator(GRAFIK).evaluate((svg) => getComputedStyle(svg).display), 'graphic off').toBe(
                'none',
              );
            }
            await ueberschriftOhneFunken(page);
            return;
          }
          expect(lage.grafik, 'width of the graphic with room beside the words').toBeGreaterThan(0);
          const flug = await fliegen(page, seite.ziele, info);
          expect.soft(flug.kreuzungen, `font ${flug.schrift}; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
          expect.soft(flug.imText, `font ${flug.schrift}; text below ${JSON.stringify(flug.ziele)}`).toEqual([]);
          expect(flug.ausserhalb, `font ${flug.schrift}; graphic ${JSON.stringify(flug.grafik)}`).toEqual([]);
        });
      }
    });
  }
}

/**
 * Wider letters, as readers may set them (WCAG 1.4.12, text spacing: letter-spacing up to 0.12em; the heading has
 * -0.035em of its own). They also stand for a font wider than the ones measured. The room beside the float is made for
 * the widest word in the fonts measured (--wort in global.css), so with wider letters a word no longer fits beside it and
 * moves below it, or English "Ferro rods:" takes two lines: the heading wraps otherwise than planned.
 * Decision of the operator of 1.12.2026 (variant A): then a decorative spark may touch a line of text, as the sparks lie
 * behind the text and no content is lost. What has to hold: no word of the heading is cut off or reaches out of the
 * hero or the viewport, the heading does not overflow its box, the graphic lies behind the text, and the text stays
 * visible. That no spark crosses the text is checked with the letter-spacing of the page, in the tests above.
 */
const LAUFWEITEN = [0, 0.05, 0.12];

/** Text lines of the heading as laid out: the top of each (px below the top of the heading) and the words on it. */
function zeilenDerUeberschrift(page: Page) {
  return page.locator('.hero h1').evaluate((h1) => {
    const kopf = h1.getBoundingClientRect().top;
    const zeilen: { oben: number; woerter: string[] }[] = [];
    const gang = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    for (let knoten = gang.nextNode() as Text | null; knoten; knoten = gang.nextNode() as Text | null) {
      for (const wort of knoten.data.matchAll(/\S+/g)) {
        const bereich = document.createRange();
        bereich.setStart(knoten, wort.index);
        bereich.setEnd(knoten, wort.index + wort[0].length);
        for (const r of bereich.getClientRects()) {
          if (r.width === 0 || r.height === 0) continue;
          const zeile = zeilen.find((z) => Math.abs(z.oben - (r.top - kopf)) < 0.5 * r.height);
          if (zeile) zeile.woerter.push(wort[0]);
          else zeilen.push({ oben: Math.round(r.top - kopf), woerter: [wort[0]] });
        }
      }
    }
    return zeilen.sort((a, b) => a.oben - b.oben);
  });
}

/**
 * The heading as laid out against the spark graphic: words cut off (outside the hero or the viewport across, outside the
 * hero up and down), words not visible by their style, and the points of its words (along the middle of each glyph box)
 * where the topmost element is not the element of the word. Chromium adds the letter-spacing after the last letter of a
 * word too, so with wider letters the glyph box and the scroll width of the heading include that empty space: it is
 * taken off the right edge of each box, and allowed on top of the client width. The graphic takes pointer events for
 * the hit test, so that it would be found at a point where it lay over the text. Control: the points that lie in the
 * box of the graphic, and how many of them hit the graphic once it is brought in front of the text for a moment.
 */
function textUndGrafik(page: Page) {
  return page.locator('.hero h1').evaluate((h1) => {
    const hero = h1.closest('.hero')!.getBoundingClientRect();
    const links = Math.max(hero.left, 0);
    const rechts = Math.min(hero.right, document.documentElement.clientWidth);
    /** Letter-spacing after the last letter (px), where it is positive. */
    const nachlauf = (e: Element) => Math.max(0, parseFloat(getComputedStyle(e).letterSpacing) || 0);
    const svg = h1.querySelector<SVGSVGElement>('.hero-funken');
    if (!svg) throw new Error('no spark graphic in the heading');
    const g = svg.getBoundingClientRect();
    const zeigen = document.createElement('style');
    zeigen.textContent = '.hero .hero-funken, .hero .hero-funken * { pointer-events: auto !important }';
    document.head.append(zeigen);
    const inGrafik = (e: Element | null) => !!e && (e === svg || svg.contains(e));
    const name = (e: Element | null) => (e ? `${e.localName}.${e.getAttribute('class') ?? ''}` : 'nothing');
    const px = (n: number) => n.toFixed(1);
    const raus: string[] = [];
    const unsichtbar: string[] = [];
    const verdeckt: string[] = [];
    const punkteInGrafik: { x: number; y: number }[] = [];
    let punkte = 0;
    const gang = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    for (let knoten = gang.nextNode() as Text | null; knoten; knoten = gang.nextNode() as Text | null) {
      const eigen = knoten.parentElement!;
      if (inGrafik(eigen)) continue;
      const s = getComputedStyle(eigen);
      let deck = 1;
      for (let e: Element | null = eigen; e; e = e.parentElement) deck *= Number(getComputedStyle(e).opacity);
      const farbe = s.color.match(/[\d.]+/g)?.map(Number) ?? [];
      const alpha = farbe.length === 4 ? farbe[3] : 1;
      for (const wort of knoten.data.matchAll(/\S+/g)) {
        if (s.visibility !== 'visible' || deck < 0.99 || alpha < 0.99) {
          unsichtbar.push(`"${wort[0]}": visibility ${s.visibility}, opacity ${deck}, colour ${s.color}`);
        }
        const bereich = document.createRange();
        bereich.setStart(knoten, wort.index);
        bereich.setEnd(knoten, wort.index + wort[0].length);
        for (const k of bereich.getClientRects()) {
          if (k.width === 0 || k.height === 0) continue;
          if (
            k.left < links - 0.5 ||
            k.right - nachlauf(eigen) > rechts + 0.5 ||
            k.top < hero.top - 0.5 ||
            k.bottom > hero.bottom + 0.5
          ) {
            raus.push(`"${wort[0]}" ${[k.left, k.top, k.right, k.bottom].map(px).join(' ')}`);
          }
          const y = k.top + k.height / 2;
          for (let x = k.left + 1; x <= k.right - 1; x += 3) {
            if (x < 0 || x >= window.innerWidth || y < 0 || y >= window.innerHeight) continue;
            punkte++;
            const oben = document.elementFromPoint(x, y);
            if (oben !== eigen && verdeckt.length < 20) {
              verdeckt.push(`"${wort[0]}" at ${px(x)}, ${px(y)}: ${name(oben)} on top`);
            }
            if (x >= g.left && x <= g.right && y >= g.top && y <= g.bottom) punkteInGrafik.push({ x, y });
          }
        }
      }
    }
    // Control: in front of the text, the graphic is what these points hit.
    const zVorher = svg.style.zIndex;
    svg.style.zIndex = '1';
    const vorneGetroffen = punkteInGrafik.filter(({ x, y }) => inGrafik(document.elementFromPoint(x, y))).length;
    svg.style.zIndex = zVorher;
    zeigen.remove();
    return {
      raus,
      unsichtbar,
      verdeckt,
      punkte,
      punkteInGrafik: punkteInGrafik.length,
      vorneGetroffen,
      grafik: g.width > 0 && g.height > 0 && getComputedStyle(svg).display !== 'none',
      scrollWidth: h1.scrollWidth,
      clientWidth: h1.clientWidth,
      nachlauf: Math.ceil(nachlauf(h1)),
    };
  });
}

for (const seite of SEITEN_MOBIL) {
  test.describe(`${seite.titel}Hero heading on mobile widths with wider letters (WCAG 1.4.12)`, () => {
    for (const breite of MOBIL_KURZ) {
      test(`no word is cut off, the heading does not overflow and the spark graphic stays behind the visible text, however the heading wraps, at ${breite} px width`, async ({
        page,
      }, info) => {
        await startseite(page, 'no-preference', breite, undefined, undefined, seite.pfad);
        const geplant = await zeilenDerUeberschrift(page);
        const umbruch = (z: { woerter: string[] }[]) => z.map((x) => x.woerter.join(' ')).join(' / ');
        // Another wrapping: other words on a line, or the same lines further down (a word moved below the float).
        const gleich = (z: { oben: number; woerter: string[] }[]) =>
          umbruch(z) === umbruch(geplant) &&
          z.length === geplant.length &&
          z.every((x, i) => Math.abs(x.oben - geplant[i].oben) <= 2);
        let anders = 0;
        let mitGrafik = 0;
        let inGrafik = 0;
        for (const laufweite of LAUFWEITEN) {
          await test.step(`letter-spacing ${laufweite}em`, async () => {
            await startseite(page, 'no-preference', breite, undefined, undefined, seite.pfad);
            await page.addStyleTag({ content: `.hero-titel { letter-spacing: ${laufweite}em }` });
            await page.evaluate(async () => {
              document.body.getBoundingClientRect();
              await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
            });
            const zeilen = await zeilenDerUeberschrift(page);
            if (!gleich(zeilen)) anders++;
            const lagen = (z: { oben: number; woerter: string[] }[]) =>
              z.map((x) => `${x.woerter.join(' ')} at ${x.oben} px`).join(' / ');
            const wie = `${laufweite}em: ${zeilen.length - 1} lines above the last word (${lagen(zeilen)}; planned ${lagen(geplant)})`;
            const lage = await textUndGrafik(page);
            info.annotations.push({
              type: 'wrapping and hit test',
              description: `${wie}; graphic ${lage.grafik ? 'shown' : 'off'}; ${lage.punkte} points of text, ${lage.punkteInGrafik} in the box of the graphic, ${lage.vorneGetroffen} of them hit it when it is in front`,
            });
            expect(lage.punkte, `${wie}: points of text`).toBeGreaterThan(0);
            expect.soft(lage.raus, `${wie}: words cut off or outside the hero or the viewport`).toEqual([]);
            expect
              .soft(
                lage.scrollWidth,
                `${wie}: scrollWidth of the heading (letter-spacing after the last letter ${lage.nachlauf} px)`,
              )
              .toBeLessThanOrEqual(lage.clientWidth + lage.nachlauf);
            expect.soft(lage.unsichtbar, `${wie}: words not visible`).toEqual([]);
            expect.soft(lage.verdeckt, `${wie}: points of a word where something else is on top`).toEqual([]);
            // Control: where text lies in the box of the graphic, the check would have found the graphic in front.
            expect(lage.vorneGetroffen, `${wie}: points in the box of the graphic that hit it in front`).toBe(
              lage.punkteInGrafik,
            );
            if (lage.grafik) mitGrafik++;
            inGrafik += lage.punkteInGrafik;
          });
        }
        // Controls: the wider letters do make the heading wrap otherwise than planned, at least once, and the graphic is
        // shown with text in its box at least once, so that "behind the text" was checked where it matters.
        expect(anders, `letter-spacings with another wrapping than "${umbruch(geplant)}"`).toBeGreaterThan(0);
        expect(mitGrafik, 'letter-spacings with the spark graphic shown').toBeGreaterThan(0);
        expect(inGrafik, 'points of text in the box of the graphic').toBeGreaterThan(0);
      });
    }
  });
}
