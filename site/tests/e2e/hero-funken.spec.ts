// Sparks in the start page hero. They are decoration: hidden from assistive technology and never in
// the way of a click on the hero buttons. 36 sparks on wide screens and 24 on narrow ones (boundary
// 40rem = 640 px), only transform and opacity are animated, and on narrow screens the graphic keeps
// clear of the hero buttons. With prefers-reduced-motion: reduce the sparks are a still picture on wide
// screens and not shown on mobile widths (320 px up to 40rem).
import { expect, test, type Page } from '@playwright/test';

const GRAFIK = '.hero .hero-funken';
const FUNKEN = `${GRAFIK} .funke`;
const KNOEPFE = '.hero a.knopf';

/** Entries of a keyframe object that are not an animated property. */
const KEYFRAME_META = ['offset', 'computedOffset', 'easing', 'composite'];
const ERLAUBT = ['transform', 'opacity'];

/** Visible sparks per viewport width; the boundary is 40rem (640 px), tested just above and below. */
const ANZAHL = [
  { breite: 1280, anzahl: 36 },
  { breite: 641, anzahl: 36 },
  { breite: 639, anzahl: 24 },
  { breite: 360, anzahl: 24 },
];
const BREITEN = [360, 639, 641, 1280];
const SCHMAL = [360, 639];
/** Wide screens: just above 40rem and a common desktop width. */
const DESKTOP = [641, 1280];
/** Mobile widths (320 px up to 40rem = 640 px): common phones plus the narrowest width and both ends of the range. */
const MOBIL = [320, 360, 375, 390, 393, 412, 430, 639, 640];

type Bewegung = 'reduce' | 'no-preference';

/** Opens the start page with the given motion preference and, if given, viewport width (height stays). */
async function startseite(page: Page, bewegung: Bewegung, breite?: number) {
  if (breite !== undefined) {
    await page.setViewportSize({ width: breite, height: page.viewportSize()?.height ?? 800 });
  }
  await page.emulateMedia({ reducedMotion: bewegung });
  await page.goto('');
  await expect(page.locator(GRAFIK)).toHaveCount(1);
  await expect(page.locator(FUNKEN).first()).toBeAttached();
  // Web fonts arriving late would reflow the hero between two snapshots.
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(bewegung === 'reduce');
}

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
    test(`the sparks do not move at ${breite} px width`, async ({ page }) => {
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

    test(`shows all 36 sparks as a still picture at ${breite} px width`, async ({ page }) => {
      await startseite(page, 'reduce', breite);
      await expect(page.locator(FUNKEN).filter({ visible: true })).toHaveCount(36);
      expect(await gezeigteFunken(page)).toHaveLength(36);
    });
  }

  for (const breite of MOBIL) {
    test(`shows no spark at ${breite} px width`, async ({ page }) => {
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

  test('only transform and opacity are animated', async ({ page }) => {
    await startseite(page, 'no-preference');
    const fremd = await page.locator(GRAFIK).evaluate(
      (svg, [meta, erlaubt]) => {
        const fehler: string[] = [];
        const animationen = svg.getAnimations({ subtree: true });
        if (animationen.length === 0) fehler.push('no animation at all');
        for (const a of animationen) {
          const name = a instanceof CSSAnimation ? a.animationName : a.constructor.name;
          for (const keyframe of (a.effect as KeyframeEffect | null)?.getKeyframes() ?? []) {
            for (const eigenschaft of Object.keys(keyframe)) {
              if (!meta.includes(eigenschaft) && !erlaubt.includes(eigenschaft)) fehler.push(`${name}: ${eigenschaft}`);
            }
          }
        }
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

  for (const { breite, anzahl } of ANZAHL) {
    test(`shows ${anzahl} sparks at ${breite} px width`, async ({ page }) => {
      await startseite(page, 'no-preference', breite);
      await expect(page.locator(FUNKEN).filter({ visible: true })).toHaveCount(anzahl);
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
    test(`the hero buttons are on top at ${breite} px width`, async ({ page }) => {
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

test.describe('Hero sparks on narrow screens', () => {
  for (const breite of SCHMAL) {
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
