// Sparks in the start page hero. They are decoration: hidden from assistive technology and never in the way of a
// click on the hero buttons, and only transform and opacity are animated.
// The hero holds, top to bottom: the heading, the subheading (.hero-unter), the intro (.hero-lead) and the buttons.
// Wide screens (above 40rem = 640 px): 36 sparks whose source sits at the horizontal centre of the hero; with
// prefers-reduced-motion: reduce they are a still picture. Moving or still, no visible spark crosses a text line of the
// heading, of the subheading or of the intro, or a button, and none is cut off by the edge of the hero; this holds
// from just above 40rem to 1920 px (both sides of each switch of the spark placement, 37.5em and 56em of hero width),
// with larger type (moving and still), and with each fallback font forced on all text of the hero. As before,
// the visible sparks sit beside or behind the text block (some of them at the height of the text, above the bottom of
// the buttons), not only below it, at every wide width checked, and the flying ones also with larger type. Where no
// spark is shown (forced colours, small screens), the hero keeps no room for them below the buttons.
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
// The English start page (/en/) has the same hero and sparks, so far without buttons (none of the pages they lead to is
// translated). There the same holds on mobile widths, with larger type and with each fallback font, moving and on the
// pixels; on wide screens a hero without buttons keeps the room below its text for the sparks, so moving or still
// every visible spark stays below the intro and none is cut off, also with larger type and each fallback font; and
// where no spark is shown, the hero keeps no room for them below the intro.
import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { VERDOPPELUNGEN, VERGROESSERUNGEN } from './schriftgroesse';

const GRAFIK = '.hero .hero-funken';
const FUNKEN = `${GRAFIK} .funke`;
const KNOEPFE = '.hero a.knopf';

/** Entries of a keyframe object that are not an animated property. */
const KEYFRAME_META = ['offset', 'computedOffset', 'easing', 'composite'];
const ERLAUBT = ['transform', 'opacity'];

/** Visible sparks per viewport width; the boundary is 40rem (640 px), tested on both sides, and 320 px. */
const ANZAHL = [
  { breite: 1280, anzahl: 36 },
  { breite: 641, anzahl: 36 },
  { breite: 640, anzahl: 24 },
  { breite: 639, anzahl: 24 },
  { breite: 360, anzahl: 24 },
  { breite: 320, anzahl: 24 },
];
const BREITEN = [360, 639, 641, 1280];
/** Wide screens: just above 40rem, a tablet and a common desktop width. */
const DESKTOP = [641, 1024, 1280];
/**
 * Wide screens for the flight and pixel checks: also a small tablet, 860 px (where the graphic of a hero below 56em
 * reaches its largest width, 30rem, and the sparks rise highest beside the buttons), 960 px (where half the hero is
 * 30rem) and a wide desktop, and both sides of 952 px, where the hero (17 px type) is 56em wide and the placement of
 * the sparks switches (see global.css).
 */
const DESKTOP_FLUG = [641, 768, 860, 951, 952, 960, 1024, 1280, 1920];
/** Mobile widths (320 px up to 40rem = 640 px): common phones plus the narrowest width and both ends of the range. */
const MOBIL = [320, 360, 375, 390, 393, 412, 430, 639, 640];
/** Below 320 px there are no sparks: a small phone width and the last pixel below the boundary. */
const ZU_SCHMAL = [280, 319];
/** Mobile widths for larger type and forced fallback fonts: the narrowest, two phones and the upper end. */
const MOBIL_KURZ = [320, 360, 390, 640];

type Bewegung = 'reduce' | 'no-preference';

/** Larger type, see schriftgroesse.ts. */
type Groesser = (typeof VERGROESSERUNGEN)[number];

/** Path of the English start page (the German one is ''). */
const EN = 'en/';

/**
 * Opens the start page with the given motion preference and, if given, viewport width (height stays), larger type
 * and a font forced on the heading. The German one unless another path is given.
 */
async function startseite(
  page: Page,
  bewegung: Bewegung,
  breite?: number,
  groesser?: Groesser,
  schrift?: string,
  pfad = '',
) {
  if (breite !== undefined) {
    await page.setViewportSize({ width: breite, height: page.viewportSize()?.height ?? 800 });
  }
  await page.emulateMedia({ reducedMotion: bewegung });
  await groesser?.einstellen(page);
  await page.goto(pfad);
  await groesser?.nachLaden?.(page);
  if (schrift !== undefined) await page.addStyleTag({ content: `.hero-titel { font-family: '${schrift}' }` });
  await expect(page.locator(GRAFIK)).toHaveCount(1);
  await expect(page.locator(FUNKEN).first()).toBeAttached();
  // Web fonts arriving late would reflow the hero between two snapshots. After a forced font, also wait for the
  // layout to be painted: the DevTools protocol reports the fonts of the last layout.
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.body.getBoundingClientRect();
    await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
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

  for (const breite of ZU_SCHMAL) {
    test(`shows no spark at ${breite} px width`, async ({ page }) => {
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

test.describe('Hero sparks on wide screens', () => {
  for (const breite of DESKTOP) {
    test(`the sparks start around the horizontal centre of the hero at ${breite} px width`, async ({ page }) => {
      await startseite(page, 'no-preference', breite);
      await quelleInDerMitte(page);
    });
  }
});

test.describe('Hero sparks on narrow screens', () => {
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

/** Samples per spark over one period of its animation (progress 0 to 0.999). */
const SCHRITTE = 1000;
/** A spark counts as visible above this opacity (its own times that of everything it sits in). */
const SICHTBAR_AB = 0.05;

/** A box in viewport pixels. */
type Kasten = { links: number; oben: number; rechts: number; unten: number };

/**
 * Text below the heading that no visible spark may cross. "absatz": the box of the element as a whole (its full width,
 * not only its text); "zeilen": its text lines (the glyph boxes of its words, joined per line; the white space beside
 * a short line is free); "element": the box of every matching element. Selectors are matched inside the hero.
 */
type Ziel = { name: string; selector: string; art: 'absatz' | 'zeilen' | 'element' };

/** Mobile widths: the graphic sits in the heading, so everything below it is kept clear as a whole box. */
const ZIELE_MOBIL: Ziel[] = [
  { name: 'the subheading', selector: '.hero-unter', art: 'absatz' },
  { name: 'the intro', selector: '.hero-lead', art: 'absatz' },
  { name: 'the buttons', selector: '.hero-knoepfe', art: 'absatz' },
];

/** Wide screens: the graphic sits beside and behind the text block, so the text lines and the buttons count. */
const ZIELE_DESKTOP: Ziel[] = [
  { name: 'the subheading', selector: '.hero-unter', art: 'zeilen' },
  { name: 'the intro', selector: '.hero-lead', art: 'zeilen' },
  { name: 'a button', selector: 'a.knopf', art: 'element' },
];

/** One period of every spark, measured against the heading, the text below it, the graphic and the hero as rendered. */
type Flug = {
  /** Text lines of the heading, top to bottom: the glyph boxes (Range.getClientRects) of its words, joined per line. */
  zeilen: Kasten[];
  ueberschrift: Kasten;
  /** The boxes of every Ziel, by name. */
  ziele: Record<string, Kasten[]>;
  grafik: Kasten;
  hero: Kasten;
  /** Rendered sparks and how many of their samples were visible. */
  funken: number;
  sichtbareProben: number;
  /** A visible spark, tail included, overlapping a text line of the heading. */
  kreuzungen: string[];
  /** A visible spark, tail included, overlapping the text below the heading (see Ziel). */
  imText: string[];
  /** A visible spark reaching outside the box of the graphic. */
  ausserhalb: string[];
  /** A visible spark reaching outside the hero, which clips it there. */
  ausserhalbHero: string[];
  /** The outline mapped with getScreenCTM disagrees with getBoundingClientRect: the measurement is not valid. */
  messfehler: string[];
  /** Smallest gap between a visible spark and a text line of the heading, and the text below it. */
  abstand: { px: number; wo: string };
  abstandText: { px: number; wo: string };
  /** The visible sample that reaches highest (smallest top edge of the spark). */
  hoechste: { oben: number; wo: string };
};

/**
 * Pauses the spark animations and steps every spark through one period: progress 0 to 0.999 in SCHRITTE steps
 * (a positive delay counts as part of the period). At each step every visible spark is mapped to the screen as a
 * polygon along its outline, tail included, and compared with the text lines of the heading, the text below it (the
 * given Ziele), the graphic box and the hero. Without animations (reduced motion) every step shows the still picture.
 */
function vermessen(page: Page, ziele: Ziel[]): Promise<Flug> {
  return page.locator(GRAFIK).evaluate(
    (svg, [schritte, sichtbarAb, zielListe]) => {
      type K = { links: number; oben: number; rechts: number; unten: number };
      type P = [number, number];
      const kasten = (r: DOMRect): K => ({ links: r.left, oben: r.top, rechts: r.right, unten: r.bottom });
      const px = (n: number) => n.toFixed(1);
      const zahlen = (k: K) => [k.links, k.oben, k.rechts, k.unten].map(px).join(' ');

      /** Text lines of an element: the glyph boxes of every word (no white space), joined per line. */
      const zeilenVon = (el: Element): K[] => {
        const woerter: DOMRect[] = [];
        const gang = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let knoten = gang.nextNode() as Text | null; knoten; knoten = gang.nextNode() as Text | null) {
          for (const wort of knoten.data.matchAll(/\S+/g)) {
            const bereich = document.createRange();
            bereich.setStart(knoten, wort.index);
            bereich.setEnd(knoten, wort.index + wort[0].length);
            for (const r of bereich.getClientRects()) if (r.width > 0 && r.height > 0) woerter.push(r);
          }
        }
        const liste: K[] = [];
        for (const r of woerter.sort((a, b) => a.top - b.top)) {
          const zeile = liste.find(
            (z) => Math.min(z.unten, r.bottom) - Math.max(z.oben, r.top) > 0.5 * Math.min(z.unten - z.oben, r.height),
          );
          if (!zeile) liste.push(kasten(r));
          else {
            zeile.links = Math.min(zeile.links, r.left);
            zeile.rechts = Math.max(zeile.rechts, r.right);
            zeile.oben = Math.min(zeile.oben, r.top);
            zeile.unten = Math.max(zeile.unten, r.bottom);
          }
        }
        return liste;
      };

      const heroEl = svg.closest('.hero');
      const h1 = heroEl?.querySelector('h1');
      if (!heroEl || !h1) throw new Error('no h1 in the hero');
      const zeilen = zeilenVon(h1);
      // The text below the heading, as boxes per Ziel; a Ziel without a box would let the check pass on nothing.
      const zielKaesten: Record<string, K[]> = {};
      const textKaesten: { name: string; k: K }[] = [];
      for (const ziel of zielListe) {
        const elemente = [...heroEl.querySelectorAll(ziel.selector)];
        const liste =
          ziel.art === 'zeilen'
            ? elemente.flatMap(zeilenVon)
            : elemente.map((el) => kasten(el.getBoundingClientRect()));
        const sichtbar = liste.filter((k) => k.rechts > k.links && k.unten > k.oben);
        if (sichtbar.length === 0) throw new Error(`no box for ${ziel.name} (${ziel.selector}) in the hero`);
        zielKaesten[ziel.name] = sichtbar;
        sichtbar.forEach((k, i) =>
          textKaesten.push({ name: sichtbar.length > 1 ? `${ziel.name} ${i + 1}` : ziel.name, k }),
        );
      }
      const grafik = kasten(svg.getBoundingClientRect());
      const hero = kasten(heroEl.getBoundingClientRect());

      // Plane geometry: polygon against box.
      const ecken = (k: K): P[] => [
        [k.links, k.oben],
        [k.rechts, k.oben],
        [k.rechts, k.unten],
        [k.links, k.unten],
      ];
      const drin = ([x, y]: P, k: K) => x >= k.links && x <= k.rechts && y >= k.oben && y <= k.unten;
      /** Whether the segment touches the box (Liang-Barsky clipping). */
      const streckeTrifft = ([x0, y0]: P, [x1, y1]: P, k: K) => {
        let t0 = 0;
        let t1 = 1;
        const dx = x1 - x0;
        const dy = y1 - y0;
        for (const [p, q] of [
          [-dx, x0 - k.links],
          [dx, k.rechts - x0],
          [-dy, y0 - k.oben],
          [dy, k.unten - y0],
        ]) {
          if (p === 0) {
            if (q < 0) return false;
          } else if (p < 0) t0 = Math.max(t0, q / p);
          else t1 = Math.min(t1, q / p);
          if (t0 > t1) return false;
        }
        return true;
      };
      const imVieleck = ([x, y]: P, punkte: P[]) => {
        let innen = false;
        for (let i = 0, j = punkte.length - 1; i < punkte.length; j = i++) {
          const [xi, yi] = punkte[i];
          const [xj, yj] = punkte[j];
          if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) innen = !innen;
        }
        return innen;
      };
      const punktZuKasten = ([x, y]: P, k: K) =>
        Math.hypot(Math.max(k.links - x, 0, x - k.rechts), Math.max(k.oben - y, 0, y - k.unten));
      const punktZuStrecke = ([x, y]: P, [x0, y0]: P, [x1, y1]: P) => {
        const dx = x1 - x0;
        const dy = y1 - y0;
        const t = dx || dy ? Math.min(1, Math.max(0, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy))) : 0;
        return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
      };
      /** Gap between polygon and box; 0 as soon as they touch or overlap. */
      const luecke = (punkte: P[], k: K) => {
        const naechster = (i: number) => punkte[(i + 1) % punkte.length];
        if (punkte.some((p) => drin(p, k))) return 0;
        if (punkte.some((p, i) => streckeTrifft(p, naechster(i), k))) return 0;
        if (ecken(k).some((e) => imVieleck(e, punkte))) return 0;
        let min = Infinity;
        for (const [i, p] of punkte.entries()) {
          min = Math.min(min, punktZuKasten(p, k));
          for (const e of ecken(k)) min = Math.min(min, punktZuStrecke(e, p, naechster(i)));
        }
        return min;
      };
      /** Lower bound of the gap between a polygon (given by its hull) and a box. */
      const grob = (h: K, k: K) =>
        Math.hypot(
          Math.max(k.links - h.rechts, 0, h.links - k.rechts),
          Math.max(k.oben - h.unten, 0, h.oben - k.unten),
        );

      // Nothing in the graphic may run on its own while the sparks are stepped.
      for (const a of svg.getAnimations({ subtree: true })) a.pause();
      for (let e = svg.parentElement; e; e = e.parentElement) for (const a of e.getAnimations()) a.pause();

      // Per rendered spark: its outline in its own coordinates (finely sampled, straight runs reduced to their
      // ends), its animations (on the spark or a wrapper inside the graphic) and the length of one period.
      const daten = [...svg.querySelectorAll<SVGGeometryElement>('.funke')]
        .filter((el) => el.checkVisibility())
        .map((el) => {
          const laenge = el.getTotalLength();
          const roh: P[] = [];
          for (let i = 0; i < 400; i++) {
            const q = el.getPointAtLength((laenge * i) / 400);
            roh.push([q.x, q.y]);
          }
          const umriss = roh.filter((p, i) => {
            const a = roh[(i + roh.length - 1) % roh.length];
            const b = roh[(i + 1) % roh.length];
            return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) > 1e-9;
          });
          const animationen: Animation[] = [];
          for (let e: Element | null = el; e && e !== svg; e = e.parentElement) animationen.push(...e.getAnimations());
          let dauer = 0;
          let verzug = 0;
          for (const a of animationen) {
            dauer = Math.max(dauer, Number(a.effect?.getComputedTiming().duration ?? 0));
            verzug = Math.max(verzug, a.effect?.getTiming().delay ?? 0);
          }
          return { el, name: el.getAttribute('class') ?? '', umriss, animationen, periode: verzug + dauer };
        });
      // The opacity of everything around the graphic does not change while the sparks are stepped.
      let deckRingsum = 1;
      for (let e = svg.parentElement; e; e = e.parentElement) deckRingsum *= Number(getComputedStyle(e).opacity);

      const flug = {
        zeilen,
        ueberschrift: kasten(h1.getBoundingClientRect()),
        ziele: zielKaesten,
        grafik,
        hero,
        funken: daten.length,
        sichtbareProben: 0,
        kreuzungen: [] as string[],
        imText: [] as string[],
        ausserhalb: [] as string[],
        ausserhalbHero: [] as string[],
        messfehler: [] as string[],
        abstand: { px: Infinity, wo: '' },
        abstandText: { px: Infinity, wo: '' },
        hoechste: { oben: Infinity, wo: '' },
      };
      // The first ten findings per list in full, then how many more there were and the most opaque of all.
      const mehr = new Map<string[], { anzahl: number; deck: number; wo: string }>();
      const merke = (liste: string[], text: string, deck: number) => {
        if (liste.length < 10) liste.push(text);
        const bisher = mehr.get(liste) ?? { anzahl: 0, deck: 0, wo: '' };
        mehr.set(liste, {
          anzahl: bisher.anzahl + 1,
          ...(deck > bisher.deck ? { deck, wo: text } : { deck: bisher.deck, wo: bisher.wo }),
        });
      };

      for (let schritt = 0; schritt < schritte; schritt++) {
        const fortschritt = schritt / schritte;
        for (const d of daten) for (const a of d.animationen) a.currentTime = fortschritt * d.periode;
        for (const d of daten) {
          let deck = deckRingsum;
          for (let e: Element | null = d.el; e && e !== svg.parentElement; e = e.parentElement) {
            deck *= Number(getComputedStyle(e).opacity);
          }
          if (deck <= sichtbarAb) continue;
          const fortschrittFunke = d.animationen[0]?.effect?.getComputedTiming().progress;
          const wo =
            `${d.name} at ${fortschritt.toFixed(3)} of its period ` +
            `(animation progress ${fortschrittFunke?.toFixed(3) ?? 'none'}, opacity ${deck.toFixed(3)})`;

          const m = d.el.getScreenCTM();
          if (!m) throw new Error(`${d.name}: no screen CTM`);
          const abbilden = ([x, y]: P): P => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
          const punkte = d.umriss.map(abbilden);
          const xs = punkte.map((p) => p[0]);
          const ys = punkte.map((p) => p[1]);
          const huelle = {
            links: Math.min(...xs),
            oben: Math.min(...ys),
            rechts: Math.max(...xs),
            unten: Math.max(...ys),
          };
          // A spark mapped to (almost) a point is not painted: the graphic has no width (no room beside the words,
          // large type).
          if (huelle.rechts - huelle.links < 0.01 && huelle.unten - huelle.oben < 0.01) continue;
          flug.sichtbareProben++;

          // Control of the mapping: the bounding box mapped the same way must give the browser's client rect.
          const bb = d.el.getBBox();
          const bbBild = ecken({ links: bb.x, oben: bb.y, rechts: bb.x + bb.width, unten: bb.y + bb.height }).map(
            abbilden,
          );
          const soll = {
            links: Math.min(...bbBild.map((p) => p[0])),
            oben: Math.min(...bbBild.map((p) => p[1])),
            rechts: Math.max(...bbBild.map((p) => p[0])),
            unten: Math.max(...bbBild.map((p) => p[1])),
          };
          const ist = kasten(d.el.getBoundingClientRect());
          if ((['links', 'oben', 'rechts', 'unten'] as const).some((s) => Math.abs(soll[s] - ist[s]) > 0.5)) {
            merke(flug.messfehler, `${wo}: mapped ${zahlen(soll)}, client rect ${zahlen(ist)}`, deck);
          }

          for (const [i, z] of zeilen.entries()) {
            // The gap to the hull is a lower bound; the exact gap only matters when that is below the smallest so far.
            const untergrenze = grob(huelle, z);
            if (untergrenze > 0 && untergrenze >= flug.abstand.px) continue;
            const genau = luecke(punkte, z);
            if (genau === 0) merke(flug.kreuzungen, `${wo} overlaps line ${i + 1} (${zahlen(z)})`, deck);
            if (genau < flug.abstand.px) flug.abstand = { px: genau, wo: `${wo}, line ${i + 1}` };
          }

          for (const { name, k } of textKaesten) {
            const untergrenze = grob(huelle, k);
            if (untergrenze > 0 && untergrenze >= flug.abstandText.px) continue;
            const genau = luecke(punkte, k);
            if (genau === 0) merke(flug.imText, `${wo} overlaps ${name} (${zahlen(k)})`, deck);
            if (genau < flug.abstandText.px) flug.abstandText = { px: genau, wo: `${wo}, ${name}` };
          }

          const raus = Math.max(
            grafik.links - huelle.links,
            grafik.oben - huelle.oben,
            huelle.rechts - grafik.rechts,
            huelle.unten - grafik.unten,
          );
          if (raus > 0.01)
            merke(flug.ausserhalb, `${wo} reaches ${px(raus)} px out of the graphic (${zahlen(huelle)})`, deck);

          const rausHero = Math.max(
            hero.links - huelle.links,
            hero.oben - huelle.oben,
            huelle.rechts - hero.rechts,
            huelle.unten - hero.unten,
          );
          if (rausHero > 0.01)
            merke(flug.ausserhalbHero, `${wo} reaches ${px(rausHero)} px out of the hero (${zahlen(huelle)})`, deck);

          if (huelle.oben < flug.hoechste.oben) flug.hoechste = { oben: huelle.oben, wo };
        }
      }
      for (const [liste, { anzahl, wo }] of mehr) {
        if (anzahl > liste.length) liste.push(`... ${anzahl} samples in all, the most opaque: ${wo}`);
      }
      return flug;
    },
    [SCHRITTE, SICHTBAR_AB, ziele] as const,
  );
}

/** The fonts the browser actually used for the heading text (Chromium DevTools protocol). */
async function schriftDerUeberschrift(page: Page): Promise<string> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
  const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '.hero h1, .hero h1 *' });
  const namen = new Set<string>();
  for (const nodeId of nodeIds) {
    const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
    for (const f of fonts) namen.add(`${f.familyName} (${f.postScriptName})`);
  }
  await cdp.detach();
  return [...namen].join(', ') || 'unknown';
}

/**
 * Measures one period of every spark on the page as it is (see vermessen) and the font of the heading, notes the
 * closest calls, and makes sure there was something to measure.
 */
async function fliegen(page: Page, ziele: Ziel[], info: TestInfo): Promise<Flug & { schrift: string }> {
  const schrift = await schriftDerUeberschrift(page);
  const flug = await vermessen(page, ziele);
  const ersteZeile = flug.zeilen[0];
  info.annotations.push(
    { type: 'font of the heading', description: schrift },
    { type: 'smallest gap to a heading line', description: `${flug.abstand.px.toFixed(2)} px, ${flug.abstand.wo}` },
    {
      type: 'smallest gap to the text below the heading',
      description: `${flug.abstandText.px.toFixed(2)} px, ${flug.abstandText.wo}`,
    },
    {
      type: 'highest visible spark',
      description:
        `top ${flug.hoechste.oben.toFixed(1)} px, first line ${ersteZeile?.oben.toFixed(1)} to ` +
        `${ersteZeile?.unten.toFixed(1)} px, ${flug.hoechste.wo}`,
    },
  );
  // Without these the checks below would pass on nothing.
  const lage = `font ${schrift}; heading ${JSON.stringify(flug.ueberschrift)}; lines ${JSON.stringify(flug.zeilen)}`;
  expect(flug.messfehler, `screen geometry of the sparks is not reliable; ${lage}`).toEqual([]);
  expect(flug.zeilen.length, `text lines of the heading; ${lage}`).toBeGreaterThan(0);
  expect(flug.funken, 'rendered sparks').toBeGreaterThan(0);
  expect(flug.sichtbareProben, 'visible spark samples').toBeGreaterThan(0);
  return { ...flug, schrift };
}

/** Opens the start page at a mobile width and measures one period of every spark (and the font of the heading). */
async function mobilerFlug(page: Page, breite: number, info: TestInfo): Promise<Flug & { schrift: string }> {
  await startseite(page, 'no-preference', breite);
  return fliegen(page, ZIELE_MOBIL, info);
}

test.describe('Hero sparks on mobile widths, every spark stepped through its whole flight', () => {
  for (const breite of MOBIL) {
    test(`no visible spark crosses a text line of the heading at ${breite} px width`, async ({ page }, info) => {
      const flug = await mobilerFlug(page, breite, info);
      expect(flug.kreuzungen, `font ${flug.schrift}; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
    });

    test(`no visible spark crosses the subheading, the intro or the buttons at ${breite} px width`, async ({
      page,
    }, info) => {
      const flug = await mobilerFlug(page, breite, info);
      expect(flug.imText, `font ${flug.schrift}; text below the heading ${JSON.stringify(flug.ziele)}`).toEqual([]);
    });

    test(`no visible spark leaves the graphic box at ${breite} px width`, async ({ page }, info) => {
      const flug = await mobilerFlug(page, breite, info);
      expect(flug.ausserhalb, `font ${flug.schrift}; graphic ${JSON.stringify(flug.grafik)}`).toEqual([]);
    });

    test(`a visible spark rises above the middle of the first heading line at ${breite} px width`, async ({
      page,
    }, info) => {
      const flug = await mobilerFlug(page, breite, info);
      // Up to the height of the heading: the graphic sits inside the heading, so being above its bottom edge says
      // nothing. Some part of a visible spark, at some point of its flight, is higher than the middle of line 1.
      const ersteZeile = flug.zeilen[0];
      expect(
        flug.hoechste.oben,
        `font ${flug.schrift}; highest visible spark: ${flug.hoechste.wo}; first line ${JSON.stringify(ersteZeile)}`,
      ).toBeLessThan((ersteZeile.oben + ersteZeile.unten) / 2);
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
  test.describe(`Hero sparks on mobile widths with ${v.name}`, () => {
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

/**
 * Fonts the heading falls back to on other systems (the font list of the page is system-ui, then Roboto, Noto Sans,
 * Helvetica Neue, Arial; on Linux system-ui and sans-serif are often DejaVu Sans, Arial is Liberation Sans) plus Inter
 * (system-ui on the machine these tests were written on). Each is forced on the heading where it is installed.
 */
const RUECKFALL = ['DejaVu Sans', 'Liberation Sans', 'Roboto', 'Noto Sans', 'Inter'];

test.describe('Hero sparks on mobile widths with each fallback font forced on the heading', () => {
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

/** The lowest edge of the buttons of the hero (the bottom of the text block), in viewport pixels. */
const knopfUnten = (flug: Flug) => Math.max(...flug.ziele['a button'].map((k) => k.unten));

// Wide screens: the graphic sits beside and behind the text block (z-index -1, see global.css). Its place follows the
// bottom of the hero, so a change in the height of the text above moves it against the heading. Moving (every spark
// stepped through one period) and still (reduced motion), no visible spark may cross the text or be cut off.
test.describe('Hero sparks on wide screens, every spark stepped through its whole flight', () => {
  for (const bewegung of ['no-preference', 'reduce'] as const) {
    for (const breite of DESKTOP_FLUG) {
      // Acceptance A9: the graphic sits beside or behind the text block as before. On origin/main the visible sparks
      // reached from below the buttons up to the heading (at 1280 px from 167 to 679 px, buttons ending at 635 px;
      // at 641 px from 365 to 637 px, buttons ending at 598 px). A spark cloud only below the buttons does not sit
      // beside or behind the text block. Checked at every wide width of the flight checks, so a range of widths
      // where the sparks only sit below the buttons shows up as a whole.
      test(`the visible sparks sit beside or behind the text block, as before, at ${breite} px width (${bewegung})`, async ({
        page,
      }, info) => {
        await startseite(page, bewegung, breite);
        const flug = await fliegen(page, ZIELE_DESKTOP, info);
        expect(
          flug.hoechste.oben,
          `highest visible spark: ${flug.hoechste.wo}; buttons end at ${knopfUnten(flug).toFixed(1)} px; ` +
            `heading ${JSON.stringify(flug.ueberschrift)}; graphic ${JSON.stringify(flug.grafik)}`,
        ).toBeLessThan(knopfUnten(flug));
      });
    }

    for (const breite of DESKTOP_FLUG) {
      test(`no visible spark crosses a text line of the heading at ${breite} px width (${bewegung})`, async ({
        page,
      }, info) => {
        await startseite(page, bewegung, breite);
        const flug = await fliegen(page, ZIELE_DESKTOP, info);
        expect(
          flug.kreuzungen,
          `font ${flug.schrift}; graphic ${JSON.stringify(flug.grafik)}; lines ${JSON.stringify(flug.zeilen)}`,
        ).toEqual([]);
      });

      test(`no visible spark crosses a text line of the subheading or the intro, or a button at ${breite} px width (${bewegung})`, async ({
        page,
      }, info) => {
        await startseite(page, bewegung, breite);
        const flug = await fliegen(page, ZIELE_DESKTOP, info);
        expect(
          flug.imText,
          `font ${flug.schrift}; graphic ${JSON.stringify(flug.grafik)}; text below ${JSON.stringify(flug.ziele)}`,
        ).toEqual([]);
      });

      test(`no visible spark is cut off by the edge of the hero or of the graphic at ${breite} px width (${bewegung})`, async ({
        page,
      }, info) => {
        await startseite(page, bewegung, breite);
        const flug = await fliegen(page, ZIELE_DESKTOP, info);
        expect
          .soft(flug.ausserhalbHero, `hero ${JSON.stringify(flug.hero)}, graphic ${JSON.stringify(flug.grafik)}`)
          .toEqual([]);
        expect(flug.ausserhalb, `graphic ${JSON.stringify(flug.grafik)}`).toEqual([]);
      });
    }
  }
});

/**
 * Widths at which the hero has its wide-screen layout with larger type. With the browser font size of 24 px, 40rem is
 * 960 px, so only wider viewports count (961 px is the first); with a root font size of 150 % media queries keep 16 px
 * per rem. With either, the hero has 25.5 px type. It is 37.5em wide at 956.25 px and 56em wide at 1428 px, where the
 * placement of the sparks switches (see global.css): both sides of each are checked, and a common laptop width.
 */
const DESKTOP_GROSS: Record<string, number[]> = {
  'browser font size 24 px': [961, 1024, 1280, 1366, 1427, 1428, 1920],
  'root font size 150 %': [641, 956, 957, 1024, 1280, 1366, 1427, 1428, 1920],
};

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
  test.describe(`Hero sparks on wide screens with ${v.name}`, () => {
    // Acceptance A9 with larger type: as before, the flying sparks sit beside or behind the text block, some of them
    // above the bottom of the buttons. On origin/main they reached 209 to 556 px above it, at every width listed here
    // (both ways of larger type, measured like below). The still picture is not checked here: on origin/main it ended
    // 2 px below the buttons at 641 px with a root font size of 150 % and only 4 to 84 px above them elsewhere.
    for (const breite of DESKTOP_GROSS[v.name]) {
      test(`the flying sparks sit beside or behind the text block, as before, at ${breite} px width`, async ({
        page,
      }, info) => {
        await startseite(page, 'no-preference', breite, v);
        await grossUndBreit(page);
        const flug = await fliegen(page, ZIELE_DESKTOP, info);
        expect(
          flug.hoechste.oben,
          `highest visible spark: ${flug.hoechste.wo}; buttons end at ${knopfUnten(flug).toFixed(1)} px; ` +
            `heading ${JSON.stringify(flug.ueberschrift)}; graphic ${JSON.stringify(flug.grafik)}`,
        ).toBeLessThan(knopfUnten(flug));
      });
    }

    for (const [breite, bewegung] of DESKTOP_GROSS[v.name].flatMap((b) =>
      (['no-preference', 'reduce'] as const).map((m) => [b, m] as const),
    )) {
      test(`no visible spark crosses the text or is cut off at ${breite} px width (${bewegung})`, async ({
        page,
      }, info) => {
        await startseite(page, bewegung, breite, v);
        await grossUndBreit(page);
        const flug = await fliegen(page, ZIELE_DESKTOP, info);
        const text = `font ${flug.schrift}; graphic ${JSON.stringify(flug.grafik)}; hero ${JSON.stringify(flug.hero)}`;
        expect.soft(flug.kreuzungen, `${text}; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
        expect.soft(flug.imText, `${text}; text below ${JSON.stringify(flug.ziele)}`).toEqual([]);
        expect.soft(flug.ausserhalbHero, text).toEqual([]);
        expect(flug.ausserhalb, text).toEqual([]);
      });
    }
  });
}

/** Every text of the hero: heading, subheading, intro and buttons. */
const HERO_TEXTE = ['.hero h1 .hero-wortlaut', '.hero h1 .hero-akzent', '.hero-unter', '.hero-lead', KNOEPFE];

/** The fonts the browser actually used for every text of the hero (by default heading, subheading, intro and buttons). */
async function schriftenDesTexts(page: Page, selektoren: string[] = HERO_TEXTE): Promise<string[]> {
  const cdp = await page.context().newCDPSession(page);
  try {
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
    const namen = new Set<string>();
    for (const selector of selektoren) {
      const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector });
      if (nodeIds.length === 0) throw new Error(`nothing matches ${selector}`);
      for (const nodeId of nodeIds) {
        const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
        for (const f of fonts) namen.add(`${f.familyName} (${f.postScriptName})`);
      }
    }
    return [...namen];
  } finally {
    await cdp.detach();
  }
}

/**
 * Wide screens in other fonts. The sparks fly beside the buttons and below the intro, and how far a line of the intro
 * or of the heading reaches to the right depends on the font the system draws it with (the page asks for system-ui
 * first). So each fallback font is forced on all text of the hero at once, the buttons included, on both sides of the
 * switch of the spark placement, inside the range below it (768 and 860 px, where the sparks rise highest beside the
 * buttons) and at common desktop widths, moving and still.
 */
const DESKTOP_SCHRIFT = [641, 768, 860, 951, 952, 1024, 1280, 1920];

test.describe('Hero sparks on wide screens with each fallback font forced on the hero text', () => {
  for (const schrift of RUECKFALL) {
    for (const bewegung of ['no-preference', 'reduce'] as const) {
      test(`in ${schrift} no visible spark crosses the text or is cut off (${bewegung})`, async ({ page }, info) => {
        test.setTimeout(180_000);
        for (const breite of DESKTOP_SCHRIFT) {
          await test.step(`${breite} px width`, async () => {
            await startseite(page, bewegung, breite);
            await page.addStyleTag({
              content: `.hero-inhalt, .hero-inhalt * { font-family: '${schrift}' !important }`,
            });
            await page.evaluate(async () => {
              await document.fonts.ready;
              document.body.getBoundingClientRect();
              await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
            });
            const benutzt = await schriftenDesTexts(page);
            test.skip(
              !benutzt.every((f) => f.startsWith(`${schrift} `)),
              `${schrift} is not installed (${benutzt.join(', ')})`,
            );
            const flug = await fliegen(page, ZIELE_DESKTOP, info);
            const text = `${breite} px; graphic ${JSON.stringify(flug.grafik)}`;
            expect.soft(flug.kreuzungen, `${text}; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
            expect.soft(flug.imText, `${text}; text below ${JSON.stringify(flug.ziele)}`).toEqual([]);
            expect.soft(flug.ausserhalbHero, `${text}; hero ${JSON.stringify(flug.hero)}`).toEqual([]);
            expect.soft(flug.ausserhalb, text).toEqual([]);
          });
        }
      });
    }
  }
});

// Room for the sparks below the buttons only makes sense where sparks are shown. Without them the hero ends below
// the buttons with its own padding (--space-7 and the slant), no empty band in between.
test.describe('Hero without sparks keeps no room for them below the buttons', () => {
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
    ...[641, 951].map((breite) => ({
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
          inhaltUnten: hero.querySelector('.hero-inhalt')!.getBoundingClientRect().bottom,
          heroUnten: hero.getBoundingClientRect().bottom,
          polsterUnten: parseFloat(s.paddingBottom),
        };
      });
      const text = JSON.stringify(lage);
      expect(lage.farben, 'forced colours').toBe(fall.farben === 'active');
      // Control: the case is one without sparks below the buttons.
      expect(lage.schmal || !lage.funken, `no sparks below the buttons; ${text}`).toBe(true);
      expect(
        lage.inhaltUnten - lage.knopfUnten,
        `room below the buttons in the text block; ${text}`,
      ).toBeLessThanOrEqual(0.5);
      expect(lage.heroUnten - lage.knopfUnten, `buttons to the bottom of the hero; ${text}`).toBeCloseTo(
        lage.polsterUnten,
        0,
      );
    });
  }
});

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

// ---------- English start page ----------
// The same hero and the same sparks, so far without buttons (see hero-wortlaut.spec.ts). On mobile widths the sparks
// start at the end of the last word ("improve") and fan out over the room beside the lines above it, as on the German
// page. On wide screens a hero without buttons keeps the room
// below its text for the sparks (global.css, "Hero without buttons"), so no visible spark is beside or behind a line of
// text: moving or still, all of them stay below the intro.

/** Opens the English start page, as startseite does the German one. */
function englisch(page: Page, bewegung: Bewegung, breite?: number, groesser?: Groesser, schrift?: string) {
  return startseite(page, bewegung, breite, groesser, schrift, EN);
}

/** Control: the page is the English one, and its hero has no buttons, which the checks below are about. */
async function ohneKnoepfe(page: Page) {
  expect(await page.evaluate(() => document.documentElement.lang), 'lang of the page').toMatch(/^en(?:-|$)/);
  await expect(page.locator('.hero .hero-knoepfe'), 'buttons in the English hero').toHaveCount(0);
  await expect(page.locator(KNOEPFE), 'buttons in the English hero').toHaveCount(0);
}

/** Text below the heading of a hero without buttons, as whole boxes (on wide screens the sparks stay below it). */
const ZIELE_OHNE_KNOEPFE: Ziel[] = [
  { name: 'the subheading', selector: '.hero-unter', art: 'absatz' },
  { name: 'the intro', selector: '.hero-lead', art: 'absatz' },
];

/** Every text of a hero without buttons. */
const HERO_TEXTE_OHNE_KNOEPFE = HERO_TEXTE.filter((t) => t !== KNOEPFE);

/** The lowest edge of the text of a hero without buttons: the bottom of the intro, in viewport pixels. */
const introUnten = (flug: Flug) => Math.max(...flug.ziele['the intro'].map((k) => k.unten));

/** Checks one period of every spark of the English hero on a wide screen: no text crossed, nothing cut off, below the intro. */
function breitOhneKnoepfe(flug: Flug & { schrift: string }, vorsatz = '') {
  const text = `${vorsatz}font ${flug.schrift}; graphic ${JSON.stringify(flug.grafik)}; hero ${JSON.stringify(flug.hero)}`;
  expect.soft(flug.kreuzungen, `${text}; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
  expect.soft(flug.imText, `${text}; text below ${JSON.stringify(flug.ziele)}`).toEqual([]);
  expect.soft(flug.ausserhalbHero, text).toEqual([]);
  expect.soft(flug.ausserhalb, text).toEqual([]);
  // Nothing of a visible spark, at no point of its flight, beside or behind a line of text: it stays below the intro.
  expect
    .soft(
      flug.hoechste.oben,
      `${text}; highest visible spark: ${flug.hoechste.wo}; the intro ends at ${introUnten(flug).toFixed(1)} px`,
    )
    .toBeGreaterThanOrEqual(introUnten(flug));
}

test.describe('English start page: hero sparks as on the German one', () => {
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
    test(`shows all 36 sparks as a still picture at ${breite} px width`, async ({ page }) => {
      await englisch(page, 'reduce', breite);
      expect(await gezeigteFunken(page)).toHaveLength(36);
    });

    test(`the sparks start around the horizontal centre of the hero at ${breite} px width`, async ({ page }) => {
      await englisch(page, 'no-preference', breite);
      await quelleInDerMitte(page);
    });
  }

  for (const breite of MOBIL_KURZ) {
    test(`shows no spark with prefers-reduced-motion: reduce at ${breite} px width`, async ({ page }) => {
      await englisch(page, 'reduce', breite);
      expect(await gezeigteFunken(page)).toEqual([]);
    });
  }
});

test.describe('English start page: hero sparks on mobile widths, every spark stepped through its whole flight', () => {
  for (const breite of MOBIL) {
    test(`no visible spark crosses the heading, the subheading or the intro, or leaves the graphic, at ${breite} px width`, async ({
      page,
    }, info) => {
      await englisch(page, 'no-preference', breite);
      await ohneKnoepfe(page);
      const flug = await fliegen(page, ZIELE_OHNE_KNOEPFE, info);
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
});

for (const v of VERGROESSERUNGEN) {
  test.describe(`English start page: hero sparks on mobile widths with ${v.name}`, () => {
    for (const breite of MOBIL_KURZ) {
      test(`no visible spark crosses the text or leaves the graphic at ${breite} px width`, async ({ page }, info) => {
        await englisch(page, 'no-preference', breite, v);
        await ohneKnoepfe(page);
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
        const flug = await fliegen(page, ZIELE_OHNE_KNOEPFE, info);
        expect.soft(flug.kreuzungen, `font ${flug.schrift}; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
        expect.soft(flug.imText, `font ${flug.schrift}; text below ${JSON.stringify(flug.ziele)}`).toEqual([]);
        expect(flug.ausserhalb, `font ${flug.schrift}; graphic ${JSON.stringify(flug.grafik)}`).toEqual([]);
      });
    }
  });
}

test.describe('English start page: hero sparks on mobile widths with each fallback font forced on the heading', () => {
  for (const schrift of RUECKFALL) {
    test(`in ${schrift} no visible spark crosses the text or leaves the graphic`, async ({ page }, info) => {
      test.setTimeout(120_000);
      for (const breite of MOBIL_KURZ) {
        await test.step(`${breite} px width`, async () => {
          await englisch(page, 'no-preference', breite, undefined, schrift);
          await ohneKnoepfe(page);
          const benutzt = await schriftDerUeberschrift(page);
          test.skip(
            !benutzt.split(', ').every((f) => f.startsWith(`${schrift} `)),
            `${schrift} is not installed (${benutzt})`,
          );
          const flug = await fliegen(page, ZIELE_OHNE_KNOEPFE, info);
          expect.soft(flug.kreuzungen, `${breite} px; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
          expect.soft(flug.imText, `${breite} px; text below ${JSON.stringify(flug.ziele)}`).toEqual([]);
          expect.soft(flug.ausserhalb, `${breite} px; graphic ${JSON.stringify(flug.grafik)}`).toEqual([]);
        });
      }
    });
  }
});

test.describe('English start page: hero sparks on wide screens, every spark stepped through its whole flight', () => {
  for (const bewegung of ['no-preference', 'reduce'] as const) {
    for (const breite of DESKTOP_FLUG) {
      test(`the visible sparks stay below the intro, cross no text and are not cut off at ${breite} px width (${bewegung})`, async ({
        page,
      }, info) => {
        await englisch(page, bewegung, breite);
        await ohneKnoepfe(page);
        breitOhneKnoepfe(await fliegen(page, ZIELE_OHNE_KNOEPFE, info));
      });
    }
  }
});

for (const v of VERGROESSERUNGEN) {
  test.describe(`English start page: hero sparks on wide screens with ${v.name}`, () => {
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

test.describe('English start page: hero sparks on wide screens with each fallback font forced on the hero text', () => {
  for (const schrift of RUECKFALL) {
    for (const bewegung of ['no-preference', 'reduce'] as const) {
      test(`in ${schrift} the visible sparks stay below the intro, cross no text and are not cut off (${bewegung})`, async ({
        page,
      }, info) => {
        test.setTimeout(180_000);
        for (const breite of DESKTOP_SCHRIFT) {
          await test.step(`${breite} px width`, async () => {
            await englisch(page, bewegung, breite);
            await ohneKnoepfe(page);
            await page.addStyleTag({
              content: `.hero-inhalt, .hero-inhalt * { font-family: '${schrift}' !important }`,
            });
            await page.evaluate(async () => {
              await document.fonts.ready;
              document.body.getBoundingClientRect();
              await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
            });
            const benutzt = await schriftenDesTexts(page, HERO_TEXTE_OHNE_KNOEPFE);
            test.skip(
              !benutzt.every((f) => f.startsWith(`${schrift} `)),
              `${schrift} is not installed (${benutzt.join(', ')})`,
            );
            breitOhneKnoepfe(await fliegen(page, ZIELE_OHNE_KNOEPFE, info), `${breite} px; `);
          });
        }
      });
    }
  }
});

// As on the German page: where no spark is shown, the hero ends below its text with its own padding (--space-7 and
// the slant), no empty band where the sparks would be. Without buttons the text ends with the intro.
test.describe('English start page: hero without sparks keeps no room for them below the intro', () => {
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
    ...[641, 951].map((breite) => ({
      name: `${breite} px with forced colours (reduce)`,
      breite,
      bewegung: 'reduce' as const,
      farben: 'active' as const,
    })),
  ];
  for (const fall of faelle) {
    test(`the hero ends with its own padding below the intro at ${fall.name}`, async ({ page }) => {
      await page.setViewportSize({ width: fall.breite, height: 800 });
      await page.emulateMedia({ reducedMotion: fall.bewegung, forcedColors: fall.farben ?? 'none' });
      await page.goto(EN);
      await page.evaluate(() => document.fonts.ready);
      await ohneKnoepfe(page);
      const lage = await page.locator('.hero').evaluate((hero) => {
        const svg = hero.querySelector('.hero-funken')!;
        const s = getComputedStyle(hero);
        return {
          farben: matchMedia('(forced-colors: active)').matches,
          funken: svg.getBoundingClientRect().height > 0 && getComputedStyle(svg).display !== 'none',
          // On small screens the graphic is in the heading; it only needs room below the text on wide screens.
          schmal: matchMedia('(max-width: 40rem)').matches,
          introUnten: hero.querySelector('.hero-lead')!.getBoundingClientRect().bottom,
          // The intro ends the text block here; its own margin as a paragraph is not room for sparks.
          introRand: parseFloat(getComputedStyle(hero.querySelector('.hero-lead')!).marginBottom),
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
      expect(lage.heroUnten - lage.introUnten, `intro to the bottom of the hero; ${text}`).toBeCloseTo(
        lage.polsterUnten + lage.introRand,
        0,
      );
    });
  }
});

// ---------- Both start pages: twice the normal type size, and wider letters ----------

/** Both start pages on mobile widths: the prefix of the test titles, the path and the text below the heading. */
const SEITEN_MOBIL = [
  { titel: '', pfad: '', ziele: ZIELE_MOBIL },
  { titel: 'English start page: ', pfad: EN, ziele: ZIELE_OHNE_KNOEPFE },
];

/**
 * Twice the normal type size (a browser font size of 32 px or a root font size of 200 %, see schriftgroesse.ts): where
 * sparks are shown, none crosses the text or leaves the graphic; where they are not (below 19.9375rem, or no room beside
 * the words), nothing of the graphic is painted. Down to 280 px, below the 320 px from which sparks are shown.
 */
for (const seite of SEITEN_MOBIL) {
  for (const v of VERDOPPELUNGEN) {
    test.describe(`${seite.titel}Hero sparks on mobile widths with ${v.name}`, () => {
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
