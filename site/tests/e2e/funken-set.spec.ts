// „Dein Feuerstahl-Set“ on the German start page since 27 December 2026 (FunkenSet.astro, the operator's package
// „Funkenflug V2“, variant „Kräftiger“): a drawing of rod, cord and striker and below it three links, each with an arrow.
// When the set first comes into view, a light runs once along the set from left to right; as it passes each arrow,
// 32 sparks fly up there and the word of that link glows; then all is still. Keyboard focus and the mouse replay the
// part of one link only; a tap opens the target at once. What the links say and where they lead:
// betreiber-bilder.spec.ts (1); the set at 320 px with larger type (the links in one column, no arrows, no animation):
// betreiber-bilder.spec.ts (2) and schriftgroesse-alle-seiten.spec.ts.
//
// (1) One page load at 320 × 800, later 360, 390, 430, 1024 and 1280 px wide at the same height, under the
//     Content-Security-Policy of the web server (put on the response as in trusted-types.spec.ts, and proved in force
//     at the end) with the clock of the page paused (page.clock): the frames of the animation come one by one when the
//     test moves the time on, and a MutationObserver in the page records each of them. Nothing is drawn before the set
//     is in view; in view, the intro runs once and ends still; scrolled away and back it does not run again, nor on
//     resizing. The third of the drawing above each link belongs to that link (what a tap or click there hits), and so
//     does every point of its word and its question at each of those widths: while the set is 240 to 384 px wide, the
//     second word is wider than its column, so its ends lie over the first and the third link (on two lines at 320 to
//     390 px, on one at 430 and 1024 px; with DejaVu Sans, the font of the CI, a tap on its end opens the third link at
//     320, 360, 430 and 1024 px unless the word lies above that link). The text of each link keeps word and question
//     apart (textContent, as copied or read out without the layout). Tab reaches the three links in order and each
//     focus replays only its own part; the mouse does the same; scrolled out of view or switched to reduced motion
//     while it runs, it stops at once in the still state, and with reduced motion nothing moves any more. Every frame:
//     the page does not scroll sideways and no spark that shows reaches past the viewport or an ancestor that clips. No
//     violation of the policy, no uncaught error and no error on the console.
// (2) With reduced motion from the start: nothing moves, neither in view nor on focus or hover, and the links work.
// (3) Without JavaScript: drawing and links as delivered, nothing glowing, the three links the only things to operate
//     in the set (the controls „Bisher“ and „Kräftiger“ belong to the preview of the package only), each opens its
//     target.
// (4) On a touch screen: each link opens its target in the same tab at the first tap, and by keyboard (Enter).
//
// The animation is drawn by a script from the time and the path in the drawing, not from the colour scheme or the
// height of the viewport, so all of this runs in one project; (1) sets its widths at the height of the specs for larger
// type (HOEHE), which projekt-gleich.spec.ts compares with the default type at 320, 360, 1024 and 1280 px (of the
// widths here not at 390 and 430 px).
import { expect, test, type Page } from '@playwright/test';
import { cspAusNginx } from './csp';
import { STARTSEITEN } from './hilfen';
import { NUR_MOBIL_HELL } from './projekte';
import { HOEHE } from './schriftgroesse';
import { seitenlage } from './ueberlauf';

const SET = '.fs-funken';
const LINKS = `${SET} a`;
const START = STARTSEITEN.de;

/** One part of a frame: one link with its arrow. */
type Teil = {
  /** The link has the class lit: its word glows. */
  lit: boolean;
  /** Opacity of its group of sparks and of the glow at the tip of its arrow. */
  funken: number;
  glut: number;
  /** Lines in its group of sparks, and how many of them show (group and line opacity above 0). */
  linien: number;
  sichtbar: number;
  /** Computed colour of its word. */
  farbe: string;
};

/** The set in one frame of the animation (or as it stands, outside one). */
type Bild = {
  /** x of the star of the light in units of the drawing (its viewBox), and the opacity of the light. */
  stern: number;
  schein: number;
  teile: Teil[];
  /** scrollWidth minus clientWidth of the page, px. */
  ueberstand: number;
  /** Sparks that show and reach past the viewport sideways, or past an ancestor of the set that clips. */
  draussen: string[];
};

type MitSet = Window & { __set?: Bild[]; __setBild?: () => Bild; cspVerstoesse?: string[] };

/**
 * Starts the recording in the page: every batch of changes in the set (the script draws a frame in one go, so one
 * batch per frame) adds a Bild to window.__set; window.__setBild() measures the set as it stands. Passed to
 * page.evaluate(), so it uses nothing from outside its body.
 */
function aufnehmen(): void {
  const root = document.querySelector<HTMLElement>('.fs-funken');
  if (!root) throw new Error('no .fs-funken on the page');
  const links = [...root.querySelectorAll('a')];
  const schein = root.querySelector('#fs-shine');
  const stern = root.querySelector('#fs-star');
  if (links.length !== 3 || !schein || !stern)
    throw new Error('the set is not as expected: 3 links, #fs-shine, #fs-star');
  const html = document.documentElement;
  /**
   * The room of the sparks of a part: the viewport sideways, and each ancestor of its group of sparks that clips (the
   * arrow's own svg, the link and everything up to body: overflow other than visible at the padding box, clip-path at
   * the border box) on the axes it clips. html and body pass overflow to the viewport.
   */
  const raumVon = (gruppe: Element) => {
    const raum = { links: 0, rechts: html.clientWidth, oben: -Infinity, unten: Infinity };
    for (let el = gruppe.parentElement; el && el !== document.body; el = el.parentElement) {
      const s = getComputedStyle(el);
      const pfad = s.clipPath !== 'none';
      if (s.overflowX === 'visible' && s.overflowY === 'visible' && !pfad) continue;
      const k = el.getBoundingClientRect();
      const l = pfad ? k.left : k.left + el.clientLeft;
      const o = pfad ? k.top : k.top + el.clientTop;
      if (s.overflowX !== 'visible' || pfad) {
        raum.links = Math.max(raum.links, l);
        raum.rechts = Math.min(raum.rechts, pfad ? k.right : l + el.clientWidth);
      }
      if (s.overflowY !== 'visible' || pfad) {
        raum.oben = Math.max(raum.oben, o);
        raum.unten = Math.min(raum.unten, pfad ? k.bottom : o + el.clientHeight);
      }
    }
    return raum;
  };
  const bild = (): Bild => {
    const draussen: string[] = [];
    const teile = links.map((a, i): Teil => {
      const gruppe = a.querySelector('.sparks')!;
      const funken = Number(gruppe.getAttribute('opacity'));
      const linien = [...gruppe.querySelectorAll('line')];
      const gezeigt = funken > 0 ? linien.filter((l) => Number(l.getAttribute('opacity')) > 0) : [];
      const raum = raumVon(gruppe);
      for (const l of gezeigt) {
        const k = l.getBoundingClientRect();
        if (
          k.left < raum.links - 0.5 ||
          k.right > raum.rechts + 0.5 ||
          k.top < raum.oben - 0.5 ||
          k.bottom > raum.unten + 0.5
        )
          draussen.push(
            `part ${i + 1}: spark ${k.left.toFixed(1)} to ${k.right.toFixed(1)} px wide, ${k.top.toFixed(1)} to ` +
              `${k.bottom.toFixed(1)} px high; room ${raum.links.toFixed(1)} to ${raum.rechts.toFixed(1)} px wide, ` +
              `${raum.oben.toFixed(1)} to ${raum.unten.toFixed(1)} px high`,
          );
      }
      return {
        lit: a.classList.contains('lit'),
        funken,
        glut: Number(a.querySelector('.ember')!.getAttribute('opacity')),
        linien: linien.length,
        sichtbar: gezeigt.length,
        farbe: getComputedStyle(a.querySelector('strong')!).color,
      };
    });
    return {
      stern: Number(/translate\(\s*(-?[\d.]+(?:e[-+]?\d+)?)/.exec(stern.getAttribute('transform') ?? '')?.[1]),
      schein: Number(schein.getAttribute('opacity')),
      teile,
      ueberstand: html.scrollWidth - html.clientWidth,
      draussen: draussen.slice(0, 5),
    };
  };
  const bilder: Bild[] = [];
  Object.assign(window, { __set: bilder, __setBild: bild });
  new MutationObserver(() => bilder.push(bild())).observe(root, { attributes: true, subtree: true, childList: true });
}

/** The frames recorded since the last call (and clears them). */
const bilder = (page: Page) => page.evaluate(() => (window as MitSet).__set!.splice(0));
/** The set as it stands. */
const jetzt = (page: Page) => page.evaluate(() => (window as MitSet).__setBild!());

/** What makes the still state: no light, no sparks, no glow, no word lit. */
const zustand = (b: Bild) => ({
  schein: b.schein,
  teile: b.teile.map(({ lit, funken, glut }) => ({ lit, funken, glut })),
});
const STILL = zustand({
  stern: 0,
  schein: 0,
  teile: Array.from({ length: 3 }, () => ({ lit: false, funken: 0, glut: 0, linien: 0, sichtbar: 0, farbe: '' })),
  ueberstand: 0,
  draussen: [],
});

/**
 * Waits until the set is in view as its script asks for it (at least half of it) or out of view (not at all), seen by
 * an observer of its own on the same element: observers of an element report in the same task, so by the next command
 * of the test the script has had its report too.
 */
function imBlick(page: Page, soll: boolean): Promise<void> {
  return page.evaluate(
    (soll) =>
      new Promise<void>((fertig) => {
        const io = new IntersectionObserver(
          ([e]) => {
            if (soll ? e.intersectionRatio >= 0.5 : !e.isIntersecting) {
              io.disconnect();
              fertig();
            }
          },
          { threshold: [0, 0.5, 1] },
        );
        io.observe(document.querySelector('.fs-funken')!);
      }),
    soll,
  );
}

/** x of each arrow in units of the drawing (its viewBox), from where the arrows are laid out below it. */
const pfeile = (page: Page) =>
  page.locator(SET).evaluate((root) => {
    const svg = root.querySelector<SVGSVGElement>('.fs-zeichnung')!;
    const vb = svg.viewBox.baseVal;
    const k = svg.getBoundingClientRect();
    return [...root.querySelectorAll('.fs-pfeil')].map((p) => {
      const r = p.getBoundingClientRect();
      return vb.x + ((r.left + r.width / 2 - k.left) / k.width) * vb.width;
    });
  });

/**
 * For each third of the drawing, the link (its index, -1 for none) at nine points across it: what a tap or a click
 * there hits. The set must be in the viewport.
 */
const treffer = (page: Page) =>
  page.locator(SET).evaluate((root) => {
    const k = root.querySelector('.fs-zeichnung')!.getBoundingClientRect();
    const links = [...root.querySelectorAll('a')];
    return [0, 1, 2].map((i) =>
      [0.1, 0.5, 0.9].flatMap((fx) =>
        [0.15, 0.5, 0.85].map((fy) => {
          const el = document.elementFromPoint(k.left + (k.width * (i + fx)) / 3, k.top + k.height * fy);
          return links.findIndex((a) => a.contains(el));
        }),
      ),
    );
  });

/**
 * For the word (strong) and the question (span) of each link: the points along their text (every pixel across each of
 * its boxes, the client rects of a Range over it, at a quarter, a half and three quarters of its height) and those of
 * them that hit another link or none, grouped by what they hit (what a tap or click there opens instead). First brings
 * the set to the middle of the viewport at once: with motion allowed the page scrolls smoothly, and a scroll by
 * scrollIntoView() may still be on its way.
 */
const textTreffer = (page: Page) =>
  page.locator(SET).evaluate((root) => {
    root.scrollIntoView({ block: 'center', behavior: 'instant' });
    const links = [...root.querySelectorAll('a')];
    const fremd = new Map<string, { n: number; von: number; bis: number; y: number }>();
    const punkte = links.map((a, i) =>
      [...a.querySelectorAll('strong, span')].map((teil) => {
        const bereich = document.createRange();
        bereich.selectNodeContents(teil);
        let n = 0;
        for (const k of bereich.getClientRects())
          for (let x = k.left + 0.5; x < k.right; x++)
            for (const fy of [0.25, 0.5, 0.75]) {
              n++;
              const el = document.elementFromPoint(x, k.top + k.height * fy);
              const j = links.findIndex((l) => l.contains(el));
              if (j === i) continue;
              const was = `${teil.localName} of link ${i + 1} hits ${j >= 0 ? `link ${j + 1}` : (el?.localName ?? 'nothing')}`;
              const g = fremd.get(was) ?? { n: 0, von: x, bis: x, y: k.top + k.height * fy };
              fremd.set(was, { ...g, n: g.n + 1, von: Math.min(g.von, x), bis: Math.max(g.bis, x) });
            }
        return n;
      }),
    );
    return {
      punkte,
      fremd: [...fremd].map(
        ([was, g]) => `${was}: ${g.n} points from ${g.von.toFixed(1)} to ${g.bis.toFixed(1)} px (y ${g.y.toFixed(1)})`,
      ),
    };
  });

/** Moves the focus on by Tab until it is on the link with the index (at most `hoechstens` presses). */
async function tabBis(page: Page, index: number, hoechstens = 80): Promise<void> {
  for (let n = 0; n < hoechstens; n++) {
    await page.keyboard.press('Tab');
    const wo = await page.evaluate(
      (sel) => [...document.querySelectorAll(sel)].indexOf(document.activeElement as Element),
      LINKS,
    );
    if (wo === index) return;
    if (wo >= 0) throw new Error(`Tab went to link ${wo + 1} before link ${index + 1}`);
  }
  throw new Error(`link ${index + 1} not reached by ${hoechstens} presses of Tab`);
}

/**
 * Checks a run of frames: which parts burst (in this order), each with its word lit (in another colour than a word not
 * lit) and 32 sparks showing at once while the light passes its arrow (the star within 50 units of the drawing of it
 * when the word lights up), the others not at all; the light moves only to the right, over the arrows of the parts that
 * burst and not over the others; no frame scrolls the page sideways or shows a spark outside its room; the last frame
 * is still.
 */
function laufPruefen(lauf: Bild[], teile: number[], mitten: number[], was: string): void {
  expect(lauf.length, `${was}: frames drawn`).toBeGreaterThan(20);
  const ersteLit = mitten.map((_, i) => lauf.findIndex((b) => b.teile[i].lit));
  const auswertung = mitten.map((mitte, i) => ({
    teil: i + 1,
    leuchtet: ersteLit[i] >= 0,
    funken: Math.max(...lauf.map((b) => b.teile[i].sichtbar)),
    linien: Math.max(...lauf.map((b) => b.teile[i].linien)),
    glut: lauf.some((b) => b.teile[i].glut > 0),
    sternNahe: ersteLit[i] >= 0 && Math.abs(lauf[ersteLit[i]].stern - mitte) <= 50,
    // in that frame its word in another colour than the word of a part not lit (not focused or hovered either)
    wortFarbe:
      ersteLit[i] >= 0 &&
      lauf[ersteLit[i]].teile.some((t, j) => j !== i && !t.lit && t.farbe !== lauf[ersteLit[i]].teile[i].farbe),
  }));
  const soll = mitten.map((_, i) => {
    const an = teile.includes(i);
    return {
      teil: i + 1,
      leuchtet: an,
      funken: an ? 32 : 0,
      linien: an ? 32 : expect.any(Number),
      glut: an,
      sternNahe: an,
      wortFarbe: an,
    };
  });
  expect(auswertung, `${was}: the parts`).toEqual(soll);
  const reihe = teile.map((i) => ersteLit[i]);
  expect(reihe, `${was}: first frame lit of each part, left to right`).toEqual([...reihe].sort((a, b) => a - b));
  const sterne = lauf.map((b) => b.stern);
  expect(
    sterne.findIndex((x, k) => k > 0 && x < sterne[k - 1] - 0.01),
    `${was}: a frame where the light moves left`,
  ).toBe(-1);
  const [von, bis] = [Math.min(...sterne), Math.max(...sterne)];
  expect(
    mitten.map((m) => von < m && m < bis),
    `${was}: the arrows the light passes (from ${von.toFixed(0)} to ${bis.toFixed(0)})`,
  ).toEqual(mitten.map((_, i) => teile.includes(i)));
  expect(Math.max(...lauf.map((b) => b.schein)), `${was}: the light shows`).toBeGreaterThan(0.9);
  expect(
    lauf.flatMap((b) => [...(b.ueberstand > 0 ? [`page ${b.ueberstand} px wider`] : []), ...b.draussen]).slice(0, 5),
    `${was}: sideways scrolling or sparks outside their room`,
  ).toEqual([]);
  expect(zustand(lauf.at(-1)!), `${was}: still at the end`).toEqual(STILL);
}

const CSP = cspAusNginx();

test.describe('„Dein Feuerstahl-Set“ on the German start page: the animation', { tag: NUR_MOBIL_HELL }, () => {
  test('runs once in view and ends still, Tab and mouse replay one part, stops when out of view or with reduced motion; no sideways scrolling, nothing outside the policy', async ({
    page,
    baseURL,
  }) => {
    // Under the policy of the web server, every violation and error recorded.
    const adresse = new URL(START, baseURL).href;
    let mitRichtlinie = 0;
    await page.route(
      (url) => url.href === adresse,
      async (route) => {
        const antwort = await route.fetch();
        await route.fulfill({ response: antwort, headers: { ...antwort.headers(), 'content-security-policy': CSP } });
        mitRichtlinie++;
      },
    );
    await page.addInitScript(() => {
      const protokoll: string[] = [];
      (window as MitSet).cspVerstoesse = protokoll;
      window.addEventListener(
        'securitypolicyviolation',
        (e) => protokoll.push(`${e.effectiveDirective}: ${e.blockedURI} ${e.sample} (${e.sourceFile}:${e.lineNumber})`),
        true,
      );
    });
    const fehler: string[] = [];
    page.on('pageerror', (e) => fehler.push(`uncaught: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error') fehler.push(`console: ${m.text()}`);
    });
    const zeit = new Date('2026-12-27T08:00:00Z').getTime();
    await page.clock.install({ time: zeit });
    await page.clock.pauseAt(zeit + 1000);
    await page.setViewportSize({ width: 320, height: HOEHE });
    await page.goto(START);
    expect(mitRichtlinie, `the policy was not put on ${adresse}`).toBe(1);
    await page.evaluate(aufnehmen);

    // As loaded, the set far below the first screen: still, and nothing drawn. Nothing in it past its inner edge.
    await imBlick(page, false);
    expect(zustand(await jetzt(page)), 'as loaded').toEqual(STILL);
    const lage = await page.evaluate(seitenlage, { rahmen: 'section.dein-set' });
    expect(
      lage.rahmen.map((r) => r.ueberRand),
      'past the inner edge of section.dein-set at 320 px',
    ).toEqual([[]]);
    await page.clock.runFor(1000);
    expect(await bilder(page), 'frames before the set is in view').toEqual([]);

    // In view: the intro, once, from left to right over all three arrows, then still and no more frames.
    const mitten = await pfeile(page);
    await page.locator(SET).evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await imBlick(page, true);
    await page.clock.runFor(5000);
    const intro = await bilder(page);
    laufPruefen(intro, [0, 1, 2], mitten, 'intro at 320 px');
    expect(intro[0].stern, 'the light starts left of the first arrow').toBeLessThan(mitten[0]);
    await page.clock.runFor(1000);
    expect(await bilder(page), 'frames after the intro').toEqual([]);

    // Each third of the drawing belongs to the link below it.
    expect(await treffer(page), 'links in the thirds of the drawing at 320 px').toEqual(
      [0, 1, 2].map((i) => Array(9).fill(i)),
    );

    // Out of view and in view again: the intro does not run again.
    await page.evaluate(() => window.scrollTo(0, 0));
    await imBlick(page, false);
    await page.locator(SET).evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await imBlick(page, true);
    await page.clock.runFor(1000);
    expect(await bilder(page), 'frames when the set comes into view again').toEqual([]);

    // The text of each link keeps its word and its question apart.
    const texte = await page.locator(LINKS).evaluateAll((as) =>
      as.map((a) => ({
        link: a.textContent!.replace(/\s+/g, ' ').trim(),
        teile: [...a.querySelectorAll('strong, span')].map((t) => t.textContent!.trim()).join(' '),
      })),
    );
    expect(
      texte.map((t) => t.link),
      'text of each link (textContent), word and question',
    ).toEqual(texte.map((t) => t.teile));

    // Every point of the word and the question of each link opens that link: here, at the widths where the second word
    // overhangs its column (on two lines, on one), and at 1280 px below.
    const fremdeTreffer: Record<number, string[]> = {};
    const textPruefen = async (breite: number) => {
      const { punkte, fremd } = await textTreffer(page);
      expect(
        punkte.flat().map((n) => n >= 60),
        `points measured on word and question of each link at ${breite} px (${punkte.join(' | ')})`,
      ).toEqual(Array(6).fill(true));
      fremdeTreffer[breite] = fremd;
    };
    await textPruefen(320);
    for (const breite of [360, 390, 430, 1024]) {
      await page.setViewportSize({ width: breite, height: HOEHE });
      await textPruefen(breite);
    }

    // On a wide screen: the drawing beside the photo; Tab reaches the links in order, each replays its own part only.
    await page.setViewportSize({ width: 1280, height: HOEHE });
    await page.locator(SET).evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await imBlick(page, true);
    expect(await bilder(page), 'frames on resizing').toEqual([]);
    expect(await treffer(page), 'links in the thirds of the drawing at 1280 px').toEqual(
      [0, 1, 2].map((i) => Array(9).fill(i)),
    );
    await textPruefen(1280);
    expect(fremdeTreffer, 'points of the word or the question of a link that open another link or none').toEqual(
      Object.fromEntries([320, 360, 390, 430, 1024, 1280].map((b) => [b, []])),
    );
    const mittenBreit = await pfeile(page);
    // Tab starts at the top: the skip link scrolls the page up, smoothly where motion is allowed, and the presses
    // come faster than that scroll ends, so it would still be on its way while the links replay, taking the set out
    // of view (which stops them). From here on the page scrolls at once (CSSOM, which the policy allows).
    await page.evaluate(() => (document.documentElement.style.scrollBehavior = 'auto'));
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    for (const i of [0, 1, 2]) {
      await tabBis(page, i);
      await page.clock.runFor(2000);
      laufPruefen(await bilder(page), [i], mittenBreit, `focus by Tab on link ${i + 1} at 1280 px`);
    }

    // The mouse replays the part of the link it enters; scrolled out of view meanwhile, all is still at once.
    await page.locator(LINKS).nth(1).hover();
    await page.clock.runFor(600);
    expect(zustand(await jetzt(page)), 'while the mouse replays link 2').not.toEqual(STILL);
    await page.evaluate(() => window.scrollTo(0, 0));
    await imBlick(page, false);
    const weg = await bilder(page);
    expect(
      [0, 1, 2].map((i) => weg.some((b) => b.teile[i].lit)),
      'parts lit by the mouse on link 2',
    ).toEqual([false, true, false]);
    expect(zustand(weg.at(-1)!), 'scrolled away while the sparks of link 2 fly').toEqual(STILL);
    await page.clock.runFor(2000);
    expect(await bilder(page), 'frames after scrolling away').toEqual([]);

    // Switched to reduced motion while a part runs: still at once, then nothing moves on focus or hover. (The mouse
    // first away from where the set comes back into view.)
    await page.mouse.move(1, 1);
    await page.locator(SET).evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await imBlick(page, true);
    expect(await bilder(page), 'frames when the set comes into view once more').toEqual([]);
    await page.locator(LINKS).nth(0).hover();
    await page.clock.runFor(400);
    expect(zustand(await jetzt(page)), 'while the mouse replays link 1').not.toEqual(STILL);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect.poll(async () => zustand(await jetzt(page)), 'after switching to reduced motion').toEqual(STILL);
    await page.clock.runFor(2000);
    await bilder(page);
    await page.locator(LINKS).nth(2).hover();
    await page.keyboard.press('Shift+Tab');
    await page.clock.runFor(2000);
    expect(await bilder(page), 'frames on hover and focus with reduced motion').toEqual([]);

    // The policy is in force: an innerHTML assignment of a string throws, and its violation arriving means every
    // earlier one has. None but that one, and no error but the message of that one on the console (any violation of the
    // set's script would be in the list of violations as well).
    const kontrolle = await page.evaluate(() => {
      try {
        document.createElement('div').innerHTML = 'funken-set-kontrolle';
        return 'no error';
      } catch (e) {
        return e instanceof Error ? e.name : String(e);
      }
    });
    expect(kontrolle, 'an innerHTML assignment of a string must throw under the policy').toBe('TypeError');
    await expect
      .poll(() => page.evaluate(() => (window as MitSet).cspVerstoesse ?? []))
      .toContainEqual(expect.stringContaining('funken-set-kontrolle'));
    const verstoesse = await page.evaluate(() => (window as MitSet).cspVerstoesse ?? []);
    const meldung = fehler.findLastIndex((f) => /^console: .*TrustedHTML/.test(f));
    expect({
      verstoesse: verstoesse.filter((v) => !v.includes('funken-set-kontrolle')),
      fehler: fehler.filter((_, k) => k !== meldung),
    }).toEqual({ verstoesse: [], fehler: [] });
  });

  test('with reduced motion from the start: nothing moves, in view, on focus or on hover; the links work', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(START);
    await page.evaluate(aufnehmen);
    await page.locator(SET).evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await imBlick(page, true);
    await tabBis(page, 0);
    await page.keyboard.press('Tab');
    await page.locator(LINKS).nth(2).hover();
    expect(await bilder(page), 'frames').toEqual([]);
    expect(zustand(await jetzt(page)), 'the set').toEqual(STILL);
    expect(
      await page.locator(SET).evaluate((el) => el.getAnimations({ subtree: true }).length),
      'CSS animations in the set',
    ).toBe(0);
    const ziel = await page
      .locator(LINKS)
      .nth(1)
      .evaluate((a) => (a as HTMLAnchorElement).href);
    await page.locator(LINKS).nth(1).click({ timeout: 10_000 });
    await expect(page, 'link 2 opens its target').toHaveURL(ziel);
  });
});

test.describe('„Dein Feuerstahl-Set“ on the German start page without JavaScript', { tag: NUR_MOBIL_HELL }, () => {
  test.use({ javaScriptEnabled: false });

  test('drawing and links as delivered, the links the only controls, each opens its target', async ({ page }) => {
    await page.goto(START);
    const set = page.locator(SET);
    await expect(set.locator('svg.fs-zeichnung')).toBeVisible();
    // Nothing glowing as delivered: the light, the sparks and the glow at the arrows have opacity 0.
    expect(
      await set.evaluate((root) =>
        [...root.querySelectorAll('#fs-shine, .sparks, .ember')].map((el) => el.getAttribute('opacity')),
      ),
      'opacity of light, sparks and glows',
    ).toEqual(Array(7).fill('0'));
    // Operable in the section: the three links and nothing else (no button, field or other focus stop).
    const bedienbar = await page
      .locator('section.dein-set')
      .evaluate((s) =>
        [...s.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]')].map(
          (el) => el.localName,
        ),
      );
    expect(bedienbar, 'controls in the set').toEqual(['a', 'a', 'a']);
    await expect(page.locator('section.dein-set'), 'the switch of the preview').not.toContainText(/Bisher|Kräftiger/);
    const ziele = await page.locator(LINKS).evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
    for (const [i, ziel] of ziele.entries()) {
      if (i > 0) await page.goto(START);
      const link = page.locator(LINKS).nth(i);
      await expect(link, `link ${i + 1}`).toBeVisible();
      await link.locator('strong').click({ timeout: 10_000 });
      await expect(page, `link ${i + 1} opens its target`).toHaveURL(ziel);
    }
  });
});

test.describe('„Dein Feuerstahl-Set“ on the German start page on a touch screen', { tag: NUR_MOBIL_HELL }, () => {
  test.use({ hasTouch: true });

  test('each link opens its target in the same tab at the first tap, and by Enter', async ({ page, baseURL }) => {
    const fehler: string[] = [];
    page.on('pageerror', (e) => fehler.push(`uncaught: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error') fehler.push(`console: ${m.text()}`);
    });
    await page.goto(START);
    const ziele = await page.locator(LINKS).evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
    expect(ziele, 'targets').toHaveLength(3);
    for (const [i, ziel] of ziele.entries()) {
      const anker = decodeURIComponent(new URL(ziel).hash.slice(1));
      for (const wie of ['tap', 'Enter'] as const) {
        if (page.url() !== new URL(START, baseURL).href) await page.goto(START);
        const link = page.locator(LINKS).nth(i);
        if (wie === 'tap') await link.tap({ timeout: 10_000 });
        else {
          await link.focus();
          await page.keyboard.press('Enter');
        }
        await expect(page, `${wie} on link ${i + 1}`).toHaveURL(ziel);
        await expect(page.locator(`[id="${anker}"]`), `${wie} on link ${i + 1}: #${anker} in view`).toBeInViewport();
        expect(page.context().pages(), `${wie} on link ${i + 1}: tabs`).toHaveLength(1);
      }
    }
    expect(fehler, 'errors').toEqual([]);
  });
});
