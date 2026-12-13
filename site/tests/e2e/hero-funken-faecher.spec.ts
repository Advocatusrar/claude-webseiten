// Hero sparks on phones in portrait (up to 40rem), as approved by the operator on 30.11.2026, on both start pages: the
// sparks start at the end of the accent word, the last word and line of the heading (German "verbessern", English
// "improve"), fan out wide to the upper right up to the height of the first line of the heading, and fly about 1.5 times
// as long as before. Wide screens from 641 px up to 48rem (767 px) stay as they were; from 48rem the sparks fly arcs
// of their own from the first part of the heading (hero-funken.spec.ts), with their own durations.
// Everything here is measured against the text as the browser lays it out, whatever font the system provides: the
// glyph box of the accent word and the text lines of the heading, never numbers of the drawing. The heading has three
// lines above the accent word in both languages, English "Ferro rods:" on one of them (the room beside the float is
// made for it); that is measured, not assumed.
// Not repeated here, as other specs check it: that no spark crosses the text or leaves the graphic, larger type,
// reduced motion and widths below 320 px (hero-funken.spec.ts), and that the graphic is decoration
// (hero-wortlaut.spec.ts).
// Every check here sets the width itself and measures only layout (boxes, timing, the flight of the sparks), so it runs
// in one project only, those of each start page in the project of projekte.ts (guarded by projekt-gleich.spec.ts).
import { expect, test, type Page } from '@playwright/test';
import { FAECHER, FAECHER_DESKTOP } from './hero-breiten';
import { ab48 } from './hero-funken';
import { STARTSEITEN } from './hilfen';
import { EIN_PROJEKT } from './projekte';

/**
 * Both start pages: the prefix of the test titles (none for the German one), the path, the lang of the page, the accent
 * word and how many lines the heading may have above it on phones. German: one line for each of its three words before
 * the accent word ("Feuerstahl", "vergleichen,", "auswählen,"). English: "Ferro rods:", "compare," and "choose," on a
 * line each, in every font (it took two lines in DejaVu Sans while the room beside the float was made for "compare,").
 */
const SEITEN = [
  {
    titel: '',
    pfad: STARTSEITEN.de,
    lang: /^de(?:-|$)/,
    akzent: 'verbessern',
    zeilenDarueber: [3],
    projekt: EIN_PROJEKT.de,
  },
  {
    titel: 'English start page: ',
    pfad: STARTSEITEN.en,
    lang: /^en(?:-|$)/,
    akzent: 'improve',
    zeilenDarueber: [3],
    projekt: EIN_PROJEKT.en,
  },
];
type Seite = (typeof SEITEN)[number];

const GRAFIK = '.hero .hero-funken';
/** Common phone widths in portrait, from the approval (in hero-breiten.ts, so that projekt-gleich.spec.ts checks them). */
const BREITEN = FAECHER;
/** Wide screens: just above 40rem, just below 48rem and a common desktop width. */
const DESKTOP = FAECHER_DESKTOP;
/** Sparks shown on phones. */
const ANZAHL_MOBIL = 24;
/** A spark counts as visible above this opacity (its own times that of everything it sits in), as in hero-funken. */
const SICHTBAR_AB = 0.05;
/** Samples per spark over one flight. */
const SCHRITTE = 400;

/**
 * Before the change (origin/main, 1325b0d) every spark on a phone flew at an angle of 65 to 82 degrees above the
 * horizontal on the screen, a fan of 17 degrees, at 320 to 640 px width in Inter, DejaVu Sans, Liberation Sans and
 * Roboto (measured like below, from the first to the last visible point of each flight), and so did every spark on the
 * English start page (origin/main ac17a77, 360 to 430 px, the same four fonts). "Wide" has to be clearly
 * wider than that, so the fan must open at least twice as far.
 */
const FAECHER_VORHER = 17;
const FAECHER_MINDESTENS = 2 * FAECHER_VORHER;

/** The fan grows out of the end of the word: the nearest spark starts at most half an em (about a letter) away. */
const QUELLE_HOECHSTENS_EM = 0.5;

/**
 * Durations and delays of the sparks in ms on wide screens, as on origin/main (1325b0d), measured at 641 and 1280 px.
 * The English start page has the same on origin/main (ac17a77, measured the same way). Phones used the same durations
 * before the change, so this is also "as long as before" for the 24 sparks shown there.
 */
const VORHER: Record<string, { dauer: number; verzug: number }> = {
  f1: { dauer: 1900, verzug: -300 },
  f2: { dauer: 1500, verzug: -1000 },
  f3: { dauer: 2200, verzug: -1600 },
  f4: { dauer: 1700, verzug: -600 },
  f5: { dauer: 1300, verzug: -900 },
  f6: { dauer: 2000, verzug: -1300 },
  f7: { dauer: 1800, verzug: -100 },
  f8: { dauer: 2100, verzug: -1900 },
  f9: { dauer: 1400, verzug: -700 },
  f10: { dauer: 1200, verzug: -400 },
  f11: { dauer: 1900, verzug: -1200 },
  f12: { dauer: 1600, verzug: -200 },
  f13: { dauer: 2200, verzug: -1100 },
  f14: { dauer: 1500, verzug: -800 },
  f15: { dauer: 1700, verzug: -1500 },
  f16: { dauer: 2000, verzug: -500 },
  f17: { dauer: 1300, verzug: -1000 },
  f18: { dauer: 2100, verzug: -300 },
  f19: { dauer: 1200, verzug: -600 },
  f20: { dauer: 1800, verzug: -1400 },
  f21: { dauer: 1600, verzug: -1800 },
  f22: { dauer: 2200, verzug: -900 },
  f23: { dauer: 1400, verzug: -1200 },
  f24: { dauer: 1900, verzug: -50 },
  f25: { dauer: 1600, verzug: -700 },
  f26: { dauer: 1400, verzug: -1300 },
  f27: { dauer: 2000, verzug: -200 },
  f28: { dauer: 1300, verzug: -1100 },
  f29: { dauer: 2200, verzug: -1700 },
  f30: { dauer: 1700, verzug: -400 },
  f31: { dauer: 1500, verzug: -900 },
  f32: { dauer: 1900, verzug: -1500 },
  f33: { dauer: 1200, verzug: -600 },
  f34: { dauer: 2100, verzug: -1000 },
  f35: { dauer: 1800, verzug: -300 },
  f36: { dauer: 1400, verzug: -1600 },
};
/** "About 1.5 times as long": at least 1.5 times, and not more than a tenth above it. */
const DAUER_FAKTOR = { mindestens: 1.5, hoechstens: 1.65 };

async function startseite(page: Page, seite: Seite, breite: number) {
  await page.setViewportSize({ width: breite, height: page.viewportSize()?.height ?? 800 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(seite.pfad);
  // Control: the page of this language.
  expect(await page.evaluate(() => document.documentElement.lang), 'lang of the page').toMatch(seite.lang);
  await expect(page.locator(GRAFIK)).toHaveCount(1);
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.body.getBoundingClientRect();
    await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
  });
}

/** A box in viewport pixels. */
type Kasten = { links: number; oben: number; rechts: number; unten: number };

/** One spark: where it starts, the direction it flies in and how high it gets while visible. */
type Funke = {
  name: string;
  /** The tail end of the streak at the start of its flight: its rearmost point against the direction of flight. */
  fuss: [number, number];
  /** Leftmost point of the whole streak at the start of its flight. */
  linksStart: number;
  /** Direction of the flight on the screen, in degrees above the horizontal (first to last visible point). */
  winkel: number | null;
  /** Highest point while visible (smallest top edge). */
  oben: number;
  sichtbareProben: number;
};

type Faecher = {
  em: number;
  /** Text of the accent word. */
  akzent: string;
  /** Glyph box of the accent word. */
  wort: Kasten;
  /** Text lines of the heading, top to bottom (glyph boxes of its words, joined per line). */
  zeilen: Kasten[];
  funken: Funke[];
  fehler: string[];
};

/**
 * Pauses the sparks and steps each through one flight (its iteration from progress 0 to 1): at the start and at every
 * step its outline, tail included, is mapped to the screen.
 */
function faecher(page: Page): Promise<Faecher> {
  return page.locator(GRAFIK).evaluate(
    (svg, [schritte, sichtbarAb]) => {
      type K = { links: number; oben: number; rechts: number; unten: number };
      type P = [number, number];
      const kasten = (r: DOMRect): K => ({ links: r.left, oben: r.top, rechts: r.right, unten: r.bottom });
      const h1 = svg.closest('.hero')?.querySelector('h1');
      const akzent = h1?.querySelector('.hero-akzent');
      if (!h1 || !akzent) throw new Error('no heading with an accent in the hero');

      /** Glyph boxes of every word (no white space) in the element. */
      const wortKaesten = (el: Element): DOMRect[] => {
        const liste: DOMRect[] = [];
        const gang = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let k = gang.nextNode() as Text | null; k; k = gang.nextNode() as Text | null) {
          for (const w of k.data.matchAll(/\S+/g)) {
            const bereich = document.createRange();
            bereich.setStart(k, w.index);
            bereich.setEnd(k, w.index + w[0].length);
            for (const r of bereich.getClientRects()) if (r.width > 0 && r.height > 0) liste.push(r);
          }
        }
        return liste;
      };
      const akzentKaesten = wortKaesten(akzent);
      if (akzentKaesten.length !== 1) throw new Error(`the accent word has ${akzentKaesten.length} glyph boxes, not 1`);
      const wort = kasten(akzentKaesten[0]);
      const zeilen: K[] = [];
      for (const r of wortKaesten(h1).sort((a, b) => a.top - b.top)) {
        const z = zeilen.find(
          (z) => Math.min(z.unten, r.bottom) - Math.max(z.oben, r.top) > 0.5 * Math.min(z.unten - z.oben, r.height),
        );
        if (!z) zeilen.push(kasten(r));
        else {
          z.links = Math.min(z.links, r.left);
          z.rechts = Math.max(z.rechts, r.right);
          z.oben = Math.min(z.oben, r.top);
          z.unten = Math.max(z.unten, r.bottom);
        }
      }

      for (const a of svg.getAnimations({ subtree: true })) a.pause();
      for (let e = svg.parentElement; e; e = e.parentElement) for (const a of e.getAnimations()) a.pause();
      let deckRingsum = 1;
      for (let e = svg.parentElement; e; e = e.parentElement) deckRingsum *= Number(getComputedStyle(e).opacity);

      const fehler: string[] = [];
      const funken = [...svg.querySelectorAll<SVGGeometryElement>('.funke')]
        .filter((el) => el.checkVisibility())
        .map((el) => {
          const name = [...el.classList].find((c) => /^f\d+$/.test(c)) ?? el.getAttribute('class') ?? '';
          const animationen: Animation[] = [];
          for (let e: Element | null = el; e && e !== svg; e = e.parentElement) animationen.push(...e.getAnimations());
          const laenge = el.getTotalLength();
          const umriss: P[] = [];
          for (let i = 0; i < 400; i++) {
            const q = el.getPointAtLength((laenge * i) / 400);
            umriss.push([q.x, q.y]);
          }
          /** Puts every animation of the spark at progress p of a later iteration (also if its delay is longer). */
          const bei = (p: number) => {
            for (const a of animationen) {
              const dauer = Number(a.effect?.getComputedTiming().duration ?? 0);
              const verzug = Number(a.effect?.getTiming().delay ?? 0);
              const n = Math.ceil(Math.max(0, -verzug) / dauer) + 1;
              a.currentTime = verzug + dauer * (n + p);
            }
            const m = el.getScreenCTM();
            if (!m) throw new Error(`${name}: no screen CTM`);
            const punkte = umriss.map(([x, y]): P => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
            let deck = deckRingsum;
            for (let e: Element | null = el; e && e !== svg.parentElement; e = e.parentElement) {
              deck *= Number(getComputedStyle(e).opacity);
            }
            const mitte: P = [
              punkte.reduce((s, q) => s + q[0], 0) / punkte.length,
              punkte.reduce((s, q) => s + q[1], 0) / punkte.length,
            ];
            return { punkte, deck, mitte };
          };
          if (animationen.length === 0) fehler.push(`${name}: not animated`);
          // The start: a thousandth into the flight (exactly 0 may round to the end of the iteration before).
          const start = bei(0.001);
          const bald = bei(0.1);
          const richtung: P = [bald.mitte[0] - start.mitte[0], bald.mitte[1] - start.mitte[1]];
          if (Math.hypot(...richtung) < 0.1) fehler.push(`${name}: does not move in the first tenth of its flight`);
          const entlang = (q: P) => q[0] * richtung[0] + q[1] * richtung[1];
          const fuss = start.punkte.reduce((a, b) => (entlang(b) < entlang(a) ? b : a));
          let erste: P | null = null;
          let letzte: P | null = null;
          let oben = Infinity;
          let sichtbareProben = 0;
          for (let i = 0; i < schritte; i++) {
            const s = bei((i + 0.5) / schritte);
            if (s.deck <= sichtbarAb) continue;
            sichtbareProben++;
            erste ??= s.mitte;
            letzte = s.mitte;
            for (const q of s.punkte) oben = Math.min(oben, q[1]);
          }
          const winkel =
            erste && letzte ? (Math.atan2(-(letzte[1] - erste[1]), letzte[0] - erste[0]) * 180) / Math.PI : null;
          return {
            name,
            fuss,
            linksStart: Math.min(...start.punkte.map((q) => q[0])),
            winkel,
            oben,
            sichtbareProben,
          };
        });
      return {
        em: parseFloat(getComputedStyle(h1).fontSize),
        akzent: (akzent.textContent ?? '').replace(/\s+/g, ' ').trim(),
        wort,
        zeilen,
        funken,
        fehler,
      };
    },
    [SCHRITTE, SICHTBAR_AB] as const,
  );
}

/**
 * Measures the fan at one width and makes sure there was something to measure, and that the heading is laid out as
 * expected: the accent word on its last line, with as many lines above it as the wording gives on phones.
 */
async function vermessen(page: Page, seite: Seite, breite: number): Promise<Faecher> {
  await startseite(page, seite, breite);
  const f = await faecher(page);
  expect(f.fehler, 'measurement').toEqual([]);
  expect(f.akzent, 'accent word').toBe(seite.akzent);
  expect(
    f.funken.map((x) => x.name).filter((n) => !/^f\d+$/.test(n)),
    'sparks without a number',
  ).toEqual([]);
  expect(f.funken.length, 'rendered sparks').toBe(ANZAHL_MOBIL);
  expect(
    f.funken.filter((x) => x.sichtbareProben === 0).map((x) => x.name),
    'sparks never visible during their flight',
  ).toEqual([]);
  expect(f.zeilen.length, `text lines of the heading ${JSON.stringify(f.zeilen)}`).toBeGreaterThan(1);
  // The accent word is on the last line of the heading.
  const letzte = f.zeilen.at(-1)!;
  expect(
    f.wort.oben,
    `"${seite.akzent}" ${JSON.stringify(f.wort)} on the last line ${JSON.stringify(letzte)}`,
  ).toBeCloseTo(letzte.oben, 0);
  expect(
    seite.zeilenDarueber,
    `lines above "${seite.akzent}" (measured: ${f.zeilen.length - 1}) ${JSON.stringify(f.zeilen)}`,
  ).toContain(f.zeilen.length - 1);
  return f;
}

const px = (n: number) => n.toFixed(1);

/** Duration and delay of every rendered spark, in ms (duration per playback rate), by its number (f1, f2, ...). */
function zeiten(page: Page) {
  return page.locator(GRAFIK).evaluate((svg) => {
    const ergebnis: Record<string, { dauer: number[]; verzug: number[]; endlos: boolean }> = {};
    for (const el of svg.querySelectorAll('.funke')) {
      if (!el.checkVisibility()) continue;
      const name = [...el.classList].find((c) => /^f\d+$/.test(c)) ?? el.getAttribute('class') ?? '';
      const animationen: Animation[] = [];
      for (let e: Element | null = el; e && e !== svg; e = e.parentElement) animationen.push(...e.getAnimations());
      ergebnis[name] = {
        dauer: animationen.map((a) => Number(a.effect?.getComputedTiming().duration ?? 0) / Math.abs(a.playbackRate)),
        verzug: animationen.map((a) => Number(a.effect?.getTiming().delay ?? 0)),
        endlos: animationen.length > 0 && animationen.every((a) => a.effect?.getTiming().iterations === Infinity),
      };
    }
    return ergebnis;
  });
}

for (const seite of SEITEN) {
  test.describe(
    `${seite.titel}Hero sparks on phones: they start at the end of "${seite.akzent}"`,
    seite.projekt,
    () => {
      for (const breite of BREITEN) {
        test(`every spark starts right of the end of the word, at the height of the last line, at ${breite} px width`, async ({
          page,
        }, info) => {
          const f = await vermessen(page, seite, breite);
          const lage = `"${seite.akzent}" ${px(f.wort.links)} to ${px(f.wort.rechts)} px across, ${px(f.wort.oben)} to ${px(f.wort.unten)} px down`;
          info.annotations.push({
            type: 'starts',
            description: `${lage}; ${f.funken.map((x) => `${x.name} (${px(x.fuss[0])}, ${px(x.fuss[1])})`).join(' ')}`,
          });
          // Nothing of a spark lies left of the end of the word when it starts, and its tail end lies at the height of
          // the line of the word.
          expect(
            f.funken
              .filter((x) => x.linksStart < f.wort.rechts - 0.5)
              .map((x) => `${x.name} from ${px(x.linksStart)} px`),
            `sparks starting left of the end of the word; ${lage}`,
          ).toEqual([]);
          expect(
            f.funken
              .filter((x) => x.fuss[1] < f.wort.oben || x.fuss[1] > f.wort.unten)
              .map((x) => `${x.name} tail end at ${px(x.fuss[1])} px down`),
            `sparks starting above or below the last line; ${lage}`,
          ).toEqual([]);
          // The fan grows out of the end of the word: the nearest start is right at it.
          const naechste = Math.min(...f.funken.map((x) => x.fuss[0] - f.wort.rechts));
          expect(
            naechste / f.em,
            `nearest start, em right of the end of the word (1em = ${px(f.em)} px)`,
          ).toBeLessThanOrEqual(QUELLE_HOECHSTENS_EM);
        });
      }
    },
  );

  test.describe(`${seite.titel}Hero sparks on phones: a wide fan to the upper right`, seite.projekt, () => {
    for (const breite of BREITEN) {
      test(`the sparks fly up and to the right and fan out at least ${FAECHER_MINDESTENS} degrees at ${breite} px width`, async ({
        page,
      }, info) => {
        const f = await vermessen(page, seite, breite);
        const winkel = f.funken.map((x) => ({ name: x.name, winkel: x.winkel ?? NaN }));
        info.annotations.push({
          type: 'flight angles in degrees',
          description: winkel.map((w) => `${w.name} ${w.winkel.toFixed(1)}`).join(', '),
        });
        expect(
          winkel.filter((w) => !(w.winkel > 0 && w.winkel < 90)).map((w) => `${w.name} ${w.winkel.toFixed(1)}`),
          'sparks not flying up and to the right',
        ).toEqual([]);
        const werte = winkel.map((w) => w.winkel);
        const flachste = Math.min(...werte);
        const steilste = Math.max(...werte);
        expect(
          steilste - flachste,
          `opening of the fan, from ${flachste.toFixed(1)} to ${steilste.toFixed(1)} degrees (before: ${FAECHER_VORHER})`,
        ).toBeGreaterThanOrEqual(FAECHER_MINDESTENS);
      });
    }
  });

  test.describe(
    `${seite.titel}Hero sparks on phones: up to the height of the first line of the heading`,
    seite.projekt,
    () => {
      for (const breite of BREITEN) {
        test(`the highest visible spark is within the first line, not above it, at ${breite} px width`, async ({
          page,
        }, info) => {
          const f = await vermessen(page, seite, breite);
          const erste = f.zeilen[0];
          const hoechste = f.funken.reduce((a, b) => (b.oben < a.oben ? b : a));
          const lage = `highest: ${hoechste.name} at ${px(hoechste.oben)} px; first line ${px(erste.oben)} to ${px(erste.unten)} px`;
          info.annotations.push({ type: 'height', description: lage });
          // Up to the first line: above its middle (hero-funken.spec.ts checks this at other widths too) ...
          expect(hoechste.oben, lage).toBeLessThan((erste.oben + erste.unten) / 2);
          // ... and not beyond it.
          expect(hoechste.oben, lage).toBeGreaterThanOrEqual(erste.oben - 0.5);
        });
      }
    },
  );

  test.describe(
    `${seite.titel}Hero sparks on phones: they fly about 1.5 times as long as before`,
    seite.projekt,
    () => {
      test('on wide screens below 48rem every spark keeps its duration and delay', async ({ page }) => {
        const unter48 = DESKTOP.filter((b) => !ab48(b));
        expect(unter48.length, 'wide widths below 48rem').toBeGreaterThan(0);
        for (const breite of unter48) {
          await test.step(`${breite} px width`, async () => {
            await startseite(page, seite, breite);
            const z = await zeiten(page);
            expect(Object.keys(z).sort(), `sparks shown at ${breite} px`).toEqual(Object.keys(VORHER).sort());
            const anders = Object.entries(VORHER).flatMap(([name, v]) =>
              z[name].dauer.every((d) => d === v.dauer) && z[name].verzug.every((d) => d === v.verzug)
                ? []
                : [`${name}: ${z[name].dauer.join('/')} ms, delay ${z[name].verzug.join('/')} ms`],
            );
            expect(anders, `${breite} px: changed from origin/main`).toEqual([]);
          });
        }
      });

      for (const breite of BREITEN) {
        test(`every spark flies 1.5 times as long as on wide screens (at most ${DAUER_FAKTOR.hoechstens} times) at ${breite} px width`, async ({
          page,
        }, info) => {
          await startseite(page, seite, DESKTOP[0]);
          const breit = await zeiten(page);
          await startseite(page, seite, breite);
          const schmal = await zeiten(page);
          expect(Object.keys(schmal), 'sparks shown').toHaveLength(ANZAHL_MOBIL);
          const vergleich = Object.entries(schmal).map(([name, z]) => {
            const vorher = breit[name];
            if (!vorher) return { name, faktor: { min: NaN, max: NaN }, endlos: z.endlos };
            return {
              name,
              // The shortest animation of the spark here against the longest on wide screens, and the other way round.
              faktor: {
                min: Math.min(...z.dauer) / Math.max(...vorher.dauer),
                max: Math.max(...z.dauer) / Math.min(...vorher.dauer),
              },
              endlos: z.endlos,
            };
          });
          info.annotations.push({
            type: 'duration here / on wide screens',
            description: vergleich.map((v) => `${v.name} ${v.faktor.min.toFixed(3)}`).join(', '),
          });
          expect(
            vergleich.filter((v) => !v.endlos).map((v) => v.name),
            'sparks that do not keep flying',
          ).toEqual([]);
          expect(
            vergleich
              .filter((v) => !(v.faktor.min >= DAUER_FAKTOR.mindestens - 1e-9))
              .map((v) => `${v.name} ${v.faktor.min.toFixed(3)} times`),
            `sparks flying less than ${DAUER_FAKTOR.mindestens} times as long as on wide screens`,
          ).toEqual([]);
          expect(
            vergleich
              .filter((v) => !(v.faktor.max <= DAUER_FAKTOR.hoechstens + 1e-9))
              .map((v) => `${v.name} ${v.faktor.max.toFixed(3)} times`),
            `sparks flying more than ${DAUER_FAKTOR.hoechstens} times as long as on wide screens`,
          ).toEqual([]);
        });
      }
    },
  );
}
