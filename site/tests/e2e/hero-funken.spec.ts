// Sparks in the start page hero. They are decoration: hidden from assistive technology and never in the way of a
// click on the hero buttons, and only transform and opacity are animated.
// Wide screens (above 40rem = 640 px): 36 sparks whose source sits at the horizontal centre of the hero; with
// prefers-reduced-motion: reduce they are a still picture.
// Mobile widths (320 px up to 40rem): 24 sparks fly up in a slanted free wedge beside the heading, up to the height of
// its first line (above the middle of it). At no moment of their flight does a visible spark (opacity above 0.05),
// tail included, cross a text line of the heading (the white space beside short lines is free) or the kicker line
// above it, none leaves the box of the graphic (no cut edge), and the graphic keeps clear of the hero buttons. This is
// measured on the heading as it is rendered, whatever font the system provides, and checked once more on the pixels:
// while the sparks fly, nothing of them is painted on a word of the heading.
// No sparks are shown below 320 px, nor on mobile widths with prefers-reduced-motion: reduce.
import { expect, test, type Page, type TestInfo } from '@playwright/test';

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
/** Wide screens: just above 40rem and a common desktop width. */
const DESKTOP = [641, 1280];
/** Mobile widths (320 px up to 40rem = 640 px): common phones plus the narrowest width and both ends of the range. */
const MOBIL = [320, 360, 375, 390, 393, 412, 430, 639, 640];
/** Below 320 px there are no sparks: a small phone width and the last pixel below the boundary. */
const ZU_SCHMAL = [280, 319];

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

test.describe('Hero sparks on wide screens', () => {
  for (const breite of DESKTOP) {
    test(`the sparks start around the horizontal centre of the hero at ${breite} px width`, async ({ page }) => {
      await startseite(page, 'no-preference', breite);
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
      // The source (mean start point) lies in the middle tenth of the hero.
      expect(Math.abs(quelle - lage.mitte), `source at ${quelle.toFixed(1)} px, centre ${lage.mitte} px`).toBeLessThan(
        0.05 * lage.breite,
      );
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

/** One period of every spark, measured against the heading, the kicker and the graphic as they are rendered. */
type Flug = {
  /** Text lines of the heading, top to bottom: the glyph boxes (Range.getClientRects) of its words, joined per line. */
  zeilen: Kasten[];
  ueberschrift: Kasten;
  /** The kicker paragraph above the heading, as a whole (its full width, not only its text). */
  kicker: Kasten;
  grafik: Kasten;
  /** Rendered sparks and how many of their samples were visible. */
  funken: number;
  sichtbareProben: number;
  /** A visible spark, tail included, overlapping a text line of the heading. */
  kreuzungen: string[];
  /** A visible spark, tail included, overlapping the kicker. */
  imKicker: string[];
  /** A visible spark reaching outside the box of the graphic. */
  ausserhalb: string[];
  /** The outline mapped with getScreenCTM disagrees with getBoundingClientRect: the measurement is not valid. */
  messfehler: string[];
  /** Smallest gap between a visible spark and a text line of the heading, and the kicker. */
  abstand: { px: number; wo: string };
  abstandKicker: { px: number; wo: string };
  /** The visible sample that reaches highest (smallest top edge of the spark). */
  hoechste: { oben: number; wo: string };
};

/**
 * Pauses the spark animations and steps every spark through one period: progress 0 to 0.999 in SCHRITTE steps
 * (a positive delay counts as part of the period). At each step every visible spark is mapped to the screen as a
 * polygon along its outline, tail included, and compared with the text lines of the heading, the kicker and the
 * graphic box.
 */
function vermessen(page: Page): Promise<Flug> {
  return page.locator(GRAFIK).evaluate(
    (svg, [schritte, sichtbarAb]) => {
      type K = { links: number; oben: number; rechts: number; unten: number };
      type P = [number, number];
      const kasten = (r: DOMRect): K => ({ links: r.left, oben: r.top, rechts: r.right, unten: r.bottom });
      const px = (n: number) => n.toFixed(1);
      const zahlen = (k: K) => [k.links, k.oben, k.rechts, k.unten].map(px).join(' ');

      // Text lines of the heading: the glyph boxes of every word (no white space), joined per line.
      const hero = svg.closest('.hero');
      const h1 = hero?.querySelector('h1');
      if (!h1) throw new Error('no h1 in the hero');
      const kickerEl = hero?.querySelector('.hero-kicker');
      if (!kickerEl) throw new Error('no kicker in the hero');
      const woerter: DOMRect[] = [];
      const gang = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
      for (let knoten = gang.nextNode() as Text | null; knoten; knoten = gang.nextNode() as Text | null) {
        for (const wort of knoten.data.matchAll(/\S+/g)) {
          const bereich = document.createRange();
          bereich.setStart(knoten, wort.index);
          bereich.setEnd(knoten, wort.index + wort[0].length);
          for (const r of bereich.getClientRects()) if (r.width > 0 && r.height > 0) woerter.push(r);
        }
      }
      const zeilen: K[] = [];
      for (const r of woerter.sort((a, b) => a.top - b.top)) {
        const zeile = zeilen.find(
          (z) => Math.min(z.unten, r.bottom) - Math.max(z.oben, r.top) > 0.5 * Math.min(z.unten - z.oben, r.height),
        );
        if (!zeile) zeilen.push(kasten(r));
        else {
          zeile.links = Math.min(zeile.links, r.left);
          zeile.rechts = Math.max(zeile.rechts, r.right);
          zeile.oben = Math.min(zeile.oben, r.top);
          zeile.unten = Math.max(zeile.unten, r.bottom);
        }
      }
      const kicker = kasten(kickerEl.getBoundingClientRect());
      const grafik = kasten(svg.getBoundingClientRect());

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
        kicker,
        grafik,
        funken: daten.length,
        sichtbareProben: 0,
        kreuzungen: [] as string[],
        imKicker: [] as string[],
        ausserhalb: [] as string[],
        messfehler: [] as string[],
        abstand: { px: Infinity, wo: '' },
        abstandKicker: { px: Infinity, wo: '' },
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
          flug.sichtbareProben++;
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

          const untergrenzeKicker = grob(huelle, kicker);
          if (untergrenzeKicker === 0 || untergrenzeKicker < flug.abstandKicker.px) {
            const genau = luecke(punkte, kicker);
            if (genau === 0) merke(flug.imKicker, `${wo} overlaps the kicker (${zahlen(kicker)})`, deck);
            if (genau < flug.abstandKicker.px) flug.abstandKicker = { px: genau, wo };
          }

          const raus = Math.max(
            grafik.links - huelle.links,
            grafik.oben - huelle.oben,
            huelle.rechts - grafik.rechts,
            huelle.unten - grafik.unten,
          );
          if (raus > 0.01)
            merke(flug.ausserhalb, `${wo} reaches ${px(raus)} px out of the graphic (${zahlen(huelle)})`, deck);

          if (huelle.oben < flug.hoechste.oben) flug.hoechste = { oben: huelle.oben, wo };
        }
      }
      for (const [liste, { anzahl, wo }] of mehr) {
        if (anzahl > liste.length) liste.push(`... ${anzahl} samples in all, the most opaque: ${wo}`);
      }
      return flug;
    },
    [SCHRITTE, SICHTBAR_AB],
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

/** Opens the start page at a mobile width and measures one period of every spark (and the font of the heading). */
async function mobilerFlug(page: Page, breite: number, info: TestInfo): Promise<Flug & { schrift: string }> {
  await startseite(page, 'no-preference', breite);
  const schrift = await schriftDerUeberschrift(page);
  const flug = await vermessen(page);
  const ersteZeile = flug.zeilen[0];
  info.annotations.push(
    { type: 'font of the heading', description: schrift },
    { type: 'smallest gap to a heading line', description: `${flug.abstand.px.toFixed(2)} px, ${flug.abstand.wo}` },
    {
      type: 'smallest gap to the kicker',
      description: `${flug.abstandKicker.px.toFixed(2)} px, ${flug.abstandKicker.wo}`,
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

test.describe('Hero sparks on mobile widths, every spark stepped through its whole flight', () => {
  for (const breite of MOBIL) {
    test(`no visible spark crosses a text line of the heading at ${breite} px width`, async ({ page }, info) => {
      const flug = await mobilerFlug(page, breite, info);
      expect(flug.kreuzungen, `font ${flug.schrift}; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
    });

    test(`no visible spark crosses the kicker line above the heading at ${breite} px width`, async ({ page }, info) => {
      const flug = await mobilerFlug(page, breite, info);
      expect(flug.imKicker, `font ${flug.schrift}; kicker ${JSON.stringify(flug.kicker)}`).toEqual([]);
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

/** Screenshot rounds per width, a little apart, so that the sparks are caught at different points of their flight. */
const RUNDEN = 5;
/** A pixel counts as changed when one colour channel differs by more than this (of 255). */
const PIXEL_TOLERANZ = 16;

test.describe('Hero sparks on mobile widths, as painted while they fly', () => {
  for (const breite of MOBIL) {
    test(`no spark is painted on a word of the heading at ${breite} px width`, async ({ page }) => {
      // Chromium once painted a copy of every animated streak at the origin of the drawing, on top of the heading,
      // while the geometry of the sparks was right. So this compares pixels: the heading with the sparks flying
      // against the same heading with the graphic hidden, inside the glyph boxes of its words. The background mesh
      // is paused for both shots; the sparks keep flying.
      await startseite(page, 'no-preference', breite);
      const lage = await page.locator(GRAFIK).evaluate((svg) => {
        const hero = svg.closest('.hero');
        const h1 = hero?.querySelector('h1');
        if (!hero || !h1) throw new Error('no hero heading');
        for (const a of hero.querySelector('.hero-flaeche')?.getAnimations({ subtree: true }) ?? []) a.pause();
        const woerter: [number, number, number, number][] = [];
        const gang = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
        for (let knoten = gang.nextNode() as Text | null; knoten; knoten = gang.nextNode() as Text | null) {
          for (const wort of knoten.data.matchAll(/\S+/g)) {
            const bereich = document.createRange();
            bereich.setStart(knoten, wort.index);
            bereich.setEnd(knoten, wort.index + wort[0].length);
            for (const r of bereich.getClientRects()) {
              if (r.width > 0 && r.height > 0) woerter.push([r.left, r.top, r.right, r.bottom]);
            }
          }
        }
        const r = h1.getBoundingClientRect();
        const g = svg.getBoundingClientRect();
        const links = Math.floor(Math.min(r.left, g.left));
        const oben = Math.floor(Math.min(r.top, g.top));
        const clip = {
          x: links,
          y: oben,
          width: Math.ceil(Math.max(r.right, g.right)) - links,
          height: Math.ceil(Math.max(r.bottom, g.bottom)) - oben,
        };
        return { woerter, clip, scrollY: window.scrollY };
      });
      expect(lage.woerter.length, 'words of the heading').toBeGreaterThan(0);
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
                  if (woerter.some(([l, o, r, u]) => px >= l && px <= r && py >= o && py <= u)) {
                    aufWort.push(`${px.toFixed(1)},${py.toFixed(1)}`);
                  }
                }
              }
              return { ueberall, aufWort };
            },
            [mit.toString('base64'), ohne.toString('base64'), lage.clip, lage.woerter, PIXEL_TOLERANZ] as const,
          );
          expect(vergleich.aufWort, `round ${runde}: changed pixels on words of the heading`).toEqual([]);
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
