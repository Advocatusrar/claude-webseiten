// „Dein Feuerstahl-Set“ on the German start page since 27 December 2026, and "Your ferro rod set" on the English one
// since the same day (FunkenSet.astro, the operator's package „Funkenflug V2“, variant „Kräftiger“): a drawing of
// striker, cord and rod and below it three links, each with an arrow. Since the operator's order of 29 December 2026
// the drawing is turned round, striker left, cord, rod right, and the links follow it: Striker, Schnur (before
// „Verbindungsschnur“, which overhung its column; English "Cord"), Stab (what they say and where they lead:
// betreiber-bilder.spec.ts (1); the label of the drawing: tests/unit/funken-set.test.ts).
// Once the drawing and the arrows below it are in view (the questions below them may still be below the screen), a
// light runs along the set from left to right; as it passes each arrow, sparks fly up there and the word of that link
// glows; then all is still. Striker and cord throw few sparks, the rod by far the most and the highest (operator, 29
// December 2026: "drawing and sparks can be larger, most of them at the rod"; striker and cord fly clearly higher than
// on the start page before the changes of that day, where their highest sparks reached 1.42 and 1.64 widths of the
// arrow). A full run lasts under 5 seconds and does not loop. It runs again each time the whole card (section.dein-set, with its heading and its
// sentence) has left the screen and comes back, never on scrolling while some of the card stays in view (operator, 29
// December 2026); a run stops as soon as drawing and links have left the screen. The keyboard rule: when the full run
// is due and in view but keyboard focus on a link of the set keeps it from starting (the focus replays the part of its
// own link only), it counts as used up, so no small scroll later starts it; it is due again once the card has left the
// screen. The same when reduced motion kept it from starting. The three words are underlined, 1 px at rest and 2 px
// while hovered, focused or glowing. Keyboard focus and the mouse replay the part of one link only; a tap opens the
// target at once. The set at 320 px with larger type (the links in one column, no arrows, no animation):
// betreiber-bilder.spec.ts (2) and schriftgroesse-alle-seiten.spec.ts.
//
// (1) One page load at 320 px width, at the height where the arrows of the set end just below the screen
//     (GELADEN_DARUNTER), later 360, 390, 430, 1024 and 1280 px wide at 800 px and 360 × 640, under
//     the Content-Security-Policy of the web server (put on the response as in trusted-types.spec.ts, and proved in
//     force at the end) with the clock of the page paused (page.clock): the frames of the animation come one by one
//     when the test moves the time on, and a MutationObserver in the page records each of them with the time of the
//     page. As loaded, the words are underlined 1 px, and the delivered CSS of the set sets no text-decoration
//     shorthand with a thickness (Safari drops such a declaration as a whole, so the words would not be underlined
//     there; Chromium takes it). Striker, cord and rod are drawn from left to right, each in the third of the drawing
//     above its link with the arrow of that link under it, and the drawing takes the whole inner width of the card (at
//     320 and 1280 px). Nothing is drawn as loaded, where the set (in the hero since 29 December 2026) shows its
//     drawing but its arrows end just below the screen, nor scrolled out of view, nor with the drawing in view and the
//     arrows nearly (their lower ends 3 px below the screen), nor back from above with the arrows in view and the
//     drawing only partly (70 %). With the arrows nearly in view the mouse coming to rest over the first third of the
//     drawing replays the part of the first link only, the light within the striker, and that does not use the full
//     run up: with drawing and arrows in view and the questions still below the screen the full run starts. Every full
//     run: all three parts burst from left to right, all sparks of a part at once, at least 8 at each, at most 16 at
//     striker and cord and 64 at the rod, the rod at least three times as many as striker or cord and flying at least
//     one and a half times as high; the highest spark of striker, cord and rod at least 1.6, 1.8 and 2.5 widths of the
//     arrow above its tip (FLUGHOEHE); under 5 s of the clock of the page from its first frame to its last, still at
//     the end, and no frame in the second after (no loop). Small scrolling while the set stays partly in view never
//     starts it again: 40 px either way, up to the top of the page, the drawing out at the top with the questions still
//     in view, back to the middle each time. The whole card out of view and back, it runs again, the second time with
//     small scrolling on its way that does not restart it (the light would jump back to the left); scrolled out of
//     view while it runs, it stops at once in the still state and draws nothing more, and back once more it runs again
//     from its start, a third full run. At 360 × 640 (the operator's case of 29 December 2026), the card out of view
//     before, the run starts with drawing and arrows in view; 150 px up 1.5 s into it, which take drawing and links
//     below the screen while heading or sentence of the card stay in view, stop it at once in the still state, and
//     150 px down, up and down again start no second run. At 390 px, the card out of view before, a full run as at 320
//     px. On small phones held sideways (667 × 375, 568 × 320, 844 × 390, in the same page load), centred, drawing and
//     arrows are in view, the two conditions of its script for the run. At 959 px, on the widest card (the hero just
//     below 60rem, the card over its full width, so the longest flights), the card out of view before, a full run as
//     at 320 px. In every frame a word is underlined 2 px while
//     its link glows, is focused or hovered, and 1 px otherwise. The third of the drawing above each link belongs to
//     that link (what a tap or click there hits), and so does every point of its word and its question at each of the
//     widths of 320 to 1280 px; there and at the sizes held sideways each link is exactly as wide as its third of the
//     drawing with its arrow in the middle, the words and questions of the outer links keep at least 12 px from the
//     inner edge of the card (operator, 29 December 2026: they came within 6 to 10 px of it on phones), and no word of
//     a link is split over two lines; where the set is 36rem wide or more (the wide card from 60rem, at 1024 and 1280
//     px, and the cards held sideways at 667 and 844 px), every line of each word and question stands centred under its
//     arrow, the outer questions too. The text of each link keeps word and question apart (textContent, as copied or
//     read out without the layout). At 1280 × 800 the whole card lies below the first screen at the top of the page
//     (since 29 December 2026 centred below the buttons); with the card scrolled out of view before, so that the full
//     run is due, Tab reaches the three links in order after the buttons, the first focus brings the set into view and
//     replays its own part only, as does each focus after it, the light within the part drawn above that link
//     (striker, cord, rod). There, on the wide card, measured against the width of the drawing, the highest spark of
//     each part is at least as high as in the full run at 390 px (GLEICH_HOCH: the flight grows with the drawing) and
//     its longest streak at least 1.1 times as long (LAENGER, .claude/rules/startseite.md, 29 December 2026); and the
//     sparks of the phone of 390 px are slim and long as there (WIE_BREIT): the thickest in widths of its arrow at most
//     1.2 times as thick, the median streak against its thickness, of every spark shown and of those fading, at least
//     0.8 times as long. That focus used the full run up:
//     with the focus out of the set, a small scroll (the arrows just below the screen and back) starts nothing. The
//     mouse replays its part the same way; scrolled out of view while it runs, it stops at once in the still state.
//     Back in view (no focus in the set) the full run starts; switched to reduced motion during it, it stops at once in the
//     still state and draws no frame after, and with reduced motion nothing moves any more, on focus, on hover, nor out
//     of view and back; that used the full run up as well: switched back to motion, a small scroll starts nothing, and
//     the card out of view and back, the full run starts. Every frame: the page does not scroll sideways, no spark
//     that shows reaches with its round ends past the inner edge of the card (no spark leaves the card, operator, 29
//     December 2026), past the viewport or an ancestor that clips, and none lies over a word or a question of the set.
//     In every run the sparks of each part are slim streaks, the thickest at most 6 px thick (DICKE_PX, on every card
//     only a few px), the longest at least 4 times as long as that is thick (LANG_WIE_DICK), the median of every spark
//     shown in every frame at least 3.5 times as long as it is thick (STRECKUNG) and that of the sparks that fade
//     (shown less opaque than in the frame before) at least as long as thick (VERBLASSEN: no spark ends as a dot). No
//     violation of the policy, no uncaught error and no error on the console.
// (2) With reduced motion from the start: nothing moves, neither in view nor on focus or hover, nor out of view and
//     back, and the links work. The word of a focused link and of a hovered one is underlined 2 px, the others 1 px.
// (3) Without JavaScript: drawing and links as delivered, nothing glowing, the three links the only things to operate
//     in the set (the controls „Bisher“ and „Kräftiger“ belong to the preview of the package only), each opens its
//     target.
// (4) On a touch screen: each link opens its target in the same tab at the first tap, and by keyboard (Enter), the
//     element of its anchor in view; a link without an anchor (the cord link leads to its article since it is
//     published, 27 December 2026) opens the top of the page, its H1 in view.
// (5) The English start page has the same drawing, script and styles; it differs in its words and questions (and so in
//     where they lie) and in its targets. So only that, (1) to (4) are not repeated (when it runs again, and how it
//     starts and stops, only in (1)): one page load at 320 × 800, later 360, 390 and 1024 px wide at the same height,
//     with the clock of the page paused: centred, drawing and arrows in view, the full run goes once from left to right
//     over the three arrows and ends still (laufPruefen, as in (1): no sideways scrolling, no spark outside the card or
//     its room or over a word in any frame, slim streaks), and there are no more frames, neither then nor after
//     resizing. At each width the thirds of the drawing and every point of each word and question open their own link,
//     each link is as wide as its third with its arrow in the middle, the words and questions of the outer links keep
//     12 px from the inner edge of the card, on the wide card (1024 px) every word and question stands centred under
//     its arrow, no word is split over two lines, nothing in the section reaches past its inner edge and the page does
//     not scroll sideways; no uncaught error, no error on the console. On a touch screen each link opens its target in
//     the same tab at the first tap, the element of its anchor in view; the cord link leads to its article since it is
//     published (28 December 2026) and opens the top of the page, its H1 in view. In the project of the checks of the
//     English start page (projekte.ts); projekt-gleich.spec.ts compares that page light and dark at 800 px height at
//     320 and 360 px, not at 390 and 1024 px.
//
// The animation is drawn by a script from the time and the path in the drawing, not from the colour scheme or the
// height of the viewport, so all of this runs in one project; (1) sets its widths at the height of the specs for larger
// type (HOEHE), which projekt-gleich.spec.ts compares with the default type at 320, 360, 1024 and 1280 px (of the
// widths here not at 390, 430 and 959 px, nor at 360 × 640 or the sizes held sideways, which set their own heights),
// but for the load at 320 px, whose height follows the layout of the hero (GELADEN_DARUNTER).
import { expect, test, type Page } from '@playwright/test';
import { cspAusNginx } from './csp';
import { STARTSEITEN } from './hilfen';
import { EIN_PROJEKT, NUR_MOBIL_HELL } from './projekte';
import { HOEHE } from './schriftgroesse';
import { seitenlage } from './ueberlauf';

const SET = '.fs-funken';
const LINKS = `${SET} a`;
const START = STARTSEITEN.de;
/**
 * How far the lower ends of the arrows of the set lie below the screen when (1) loads the German start page at 320 px,
 * in px: the drawing in view, the arrows nearly. The height of that load is measured for it on a page of its own at
 * 320 × HOEHE, so the case follows the text above the card in every font. At 800 px they ended 3 px below the screen
 * until 30 December 2026, when the room above the card shrank from --space-5 to --space-4 and they came wholly into
 * view there.
 */
const GELADEN_DARUNTER = 3;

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
  /** How high the highest spark that shows reaches above the tip of its arrow, in widths of the arrow (0: none). */
  steigt: number;
  /**
   * The same in widths of the drawing, the stroke of the thickest spark that shows and the longest streak that shows
   * (from end to end of its line) in widths of the drawing (0: none): the size of the sparks against the drawing.
   */
  hoeheZ: number;
  dickeZ: number;
  laengeZ: number;
  /** The stroke of the thickest spark that shows, px, and in widths of the arrow (0: none). */
  dicke: number;
  dickeP: number;
  /**
   * For each spark that shows, how many times its streak (from end to end of its line) is as long as its stroke is
   * thick; and the same for those of them that fade (shown less opaque than in the frame before).
   */
  streckungen: number[];
  verblassend: number[];
  /** Computed colour of its word. */
  farbe: string;
  /** Computed underline of its word (line, style, thickness), and whether its link is hovered or focused (visibly). */
  strich: string;
  aktiv: boolean;
};

/** The set in one frame of the animation (or as it stands, outside one). */
type Bild = {
  /** performance.now() of the page when the frame was drawn, ms (the clock of the page, page.clock). */
  zeit: number;
  /** x of the star of the light in units of the drawing (its viewBox), and the opacity of the light. */
  stern: number;
  schein: number;
  teile: Teil[];
  /** scrollWidth minus clientWidth of the page, px. */
  ueberstand: number;
  /**
   * Sparks that show and reach past the inner edge of the card (section.dein-set), past the viewport sideways, or past
   * an ancestor of the set that clips, their round ends included.
   */
  draussen: string[];
  /** Sparks that show and lie over a word or a question of a link of the set (its glyphs, the stroke included). */
  ueberText: string[];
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
  const zeichnung = root.querySelector('.fs-zeichnung')!;
  const karte = root.closest('section.dein-set');
  if (!karte) throw new Error('the set is not in section.dein-set');
  /** The opacity each line of sparks was shown with when last measured (0 while its group is hidden). */
  const zuletzt = new Map<Element, number>();
  /**
   * The room of the sparks of a part: the card inside its border (no spark leaves it, .claude/rules/startseite.md,
   * 29 December 2026), the viewport sideways, and each ancestor of its group of sparks that clips (the arrow's own svg,
   * the link and everything up to body: overflow other than visible at the padding box, clip-path at the border box)
   * on the axes it clips. html and body pass overflow to the viewport.
   */
  const raumVon = (gruppe: Element) => {
    const k = karte.getBoundingClientRect();
    const raum = {
      links: Math.max(0, k.left + karte.clientLeft),
      rechts: Math.min(html.clientWidth, k.left + karte.clientLeft + karte.clientWidth),
      oben: k.top + karte.clientTop,
      unten: k.top + karte.clientTop + karte.clientHeight,
    };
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
  /** The boxes of the text of each word and question (strong, span) of the links, as laid out now. */
  const texte = () =>
    links.flatMap((a, j) =>
      [...a.querySelectorAll('strong, span')].flatMap((teil) => {
        const bereich = document.createRange();
        bereich.selectNodeContents(teil);
        return [...bereich.getClientRects()].map((kasten) => ({ kasten, was: `${teil.localName} of link ${j + 1}` }));
      }),
    );
  const bild = (): Bild => {
    const draussen: string[] = [];
    const ueberText: string[] = [];
    const schrift = texte();
    // The top of the highest text: a line that ends above it, its stroke included, lies over no text.
    const textOben = Math.min(...schrift.map(({ kasten }) => kasten.top));
    const zeichnungBreite = zeichnung.getBoundingClientRect().width;
    const teile = links.map((a, i): Teil => {
      const gruppe = a.querySelector('.sparks')!;
      const funken = Number(gruppe.getAttribute('opacity'));
      const linien = [...gruppe.querySelectorAll('line')];
      const gezeigt = funken > 0 ? linien.filter((l) => Number(l.getAttribute('opacity')) > 0) : [];
      const raum = raumVon(gruppe);
      const pfeil = a.querySelector('.fs-pfeil')!.getBoundingClientRect();
      // The tip of the arrow: y 43 of the 48 of its viewBox.
      const spitze = pfeil.top + (pfeil.height * 43) / 48;
      // Px per unit of the viewBox of the arrow (36 × 48, drawn at its aspect ratio), in which the lines are set.
      const einheit = pfeil.width / 36;
      let steigt = 0;
      let hoeheZ = 0;
      let dickeZ = 0;
      let laengeZ = 0;
      let dicke = 0;
      let dickeP = 0;
      const streckungen: number[] = [];
      const verblassend: number[] = [];
      for (const l of linien) {
        const deckung = funken > 0 ? Number(l.getAttribute('opacity')) : 0;
        const davor = zuletzt.get(l) ?? 0;
        zuletzt.set(l, deckung);
        if (deckung <= 0) continue;
        const [x1, y1, x2, y2, strich] = ['x1', 'y1', 'x2', 'y2', 'stroke-width'].map((n) => Number(l.getAttribute(n)));
        const streckung = Math.round((Math.hypot(x2 - x1, y2 - y1) / strich) * 100) / 100;
        streckungen.push(streckung);
        if (deckung < davor) verblassend.push(streckung);
        dickeP = Math.max(dickeP, strich / 36);
      }
      for (const l of gezeigt) {
        const k = l.getBoundingClientRect();
        steigt = Math.max(steigt, (spitze - k.top) / pfeil.width);
        hoeheZ = Math.max(hoeheZ, (spitze - k.top) / zeichnungBreite);
        // Nine points along the line, each with half its stroke around it: on the glyphs of a word or a question?
        const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map((n) => Number(l.getAttribute(n)));
        const halb = (Number(l.getAttribute('stroke-width')) * einheit) / 2;
        dickeZ = Math.max(dickeZ, (2 * halb) / zeichnungBreite);
        dicke = Math.max(dicke, 2 * halb);
        laengeZ = Math.max(laengeZ, (Math.hypot(x2 - x1, y2 - y1) * einheit) / zeichnungBreite);
        const unten = pfeil.top + Math.max(y1, y2) * einheit + halb;
        const auf =
          unten > textOben
            ? schrift.find(({ kasten: t }) =>
                [0, 1, 2, 3, 4, 5, 6, 7, 8].some((n) => {
                  const x = pfeil.left + (x1 + ((x2 - x1) * n) / 8) * einheit;
                  const y = pfeil.top + (y1 + ((y2 - y1) * n) / 8) * einheit;
                  return x + halb > t.left && x - halb < t.right && y + halb > t.top && y - halb < t.bottom;
                }),
              )
            : undefined;
        if (auf)
          ueberText.push(
            `part ${i + 1}: spark from ${x1.toFixed(1)} ${y1.toFixed(1)} to ${x2.toFixed(1)} ${y2.toFixed(1)} (units of the arrow) over the ${auf.was}`,
          );
        // The line with its round ends (half its stroke around its ends; the box of a line leaves its stroke out).
        if (
          k.left - halb < raum.links - 0.5 ||
          k.right + halb > raum.rechts + 0.5 ||
          k.top - halb < raum.oben - 0.5 ||
          k.bottom + halb > raum.unten + 0.5
        )
          draussen.push(
            `part ${i + 1}: spark ${(k.left - halb).toFixed(1)} to ${(k.right + halb).toFixed(1)} px wide, ` +
              `${(k.top - halb).toFixed(1)} to ${(k.bottom + halb).toFixed(1)} px high with its ends; room ` +
              `${raum.links.toFixed(1)} to ${raum.rechts.toFixed(1)} px wide, ${raum.oben.toFixed(1)} to ` +
              `${raum.unten.toFixed(1)} px high`,
          );
      }
      const wort = getComputedStyle(a.querySelector('strong')!);
      return {
        lit: a.classList.contains('lit'),
        funken,
        glut: Number(a.querySelector('.ember')!.getAttribute('opacity')),
        linien: linien.length,
        sichtbar: gezeigt.length,
        steigt,
        hoeheZ,
        dickeZ,
        laengeZ,
        dicke,
        dickeP,
        streckungen,
        verblassend,
        farbe: wort.color,
        strich: `${wort.textDecorationLine} ${wort.textDecorationStyle} ${wort.textDecorationThickness}`,
        aktiv: a.matches(':hover, :focus-visible'),
      };
    });
    return {
      zeit: performance.now(),
      stern: Number(/translate\(\s*(-?[\d.]+(?:e[-+]?\d+)?)/.exec(stern.getAttribute('transform') ?? '')?.[1]),
      schein: Number(schein.getAttribute('opacity')),
      teile,
      ueberstand: html.scrollWidth - html.clientWidth,
      draussen: draussen.slice(0, 5),
      ueberText: ueberText.slice(0, 5),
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
  zeit: 0,
  stern: 0,
  schein: 0,
  teile: Array.from({ length: 3 }, () => ({
    lit: false,
    funken: 0,
    glut: 0,
    linien: 0,
    sichtbar: 0,
    steigt: 0,
    hoeheZ: 0,
    dickeZ: 0,
    laengeZ: 0,
    dicke: 0,
    dickeP: 0,
    streckungen: [],
    verblassend: [],
    farbe: '',
    strich: '',
    aktiv: false,
  })),
  ueberstand: 0,
  draussen: [],
  ueberText: [],
});
/** The underline of a word at rest, and while its link glows, is focused or hovered. */
const STRICH = { ruhe: 'underline solid 1px', aktiv: 'underline solid 2px' };

/**
 * A value of text-decoration-thickness: a number with or without a unit, a percentage, auto, from-font or a math
 * function.
 */
const DICKE =
  /^(?:[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?(?:[a-z]+|%)?|auto|from-font|(?:calc|clamp|min|max)\(.*\))$/i;

/** The parts of a CSS value at its top level (separated by spaces outside brackets). */
function wertTeile(wert: string): string[] {
  const teile: string[] = [];
  let tiefe = 0;
  let teil = '';
  for (const z of wert) {
    if (z === '(') tiefe++;
    if (z === ')') tiefe--;
    if (tiefe === 0 && /\s/.test(z)) {
      if (teil) teile.push(teil);
      teil = '';
    } else teil += z;
  }
  return teil ? [...teile, teil] : teile;
}

/**
 * The CSS of the page as delivered (its style elements and its linked stylesheets, fetched again outside the page),
 * read as text rather than through the browser, which expands a shorthand: in the rules whose selector names the set
 * (.fs-funken, or its section: .dein-set, #dein-set), how many there are, the declarations that underline
 * (text-decoration-line or the shorthand), and the text-decoration shorthands with a thickness among their parts.
 */
async function setCss(page: Page): Promise<{ regeln: number; unterstrichen: string[]; mitDicke: string[] }> {
  const { stile, verweise } = await page.evaluate(() => ({
    stile: [...document.querySelectorAll('style')].map((s) => s.textContent ?? ''),
    verweise: [...document.querySelectorAll<HTMLLinkElement>('link[rel~="stylesheet"]')].map((l) => l.href),
  }));
  const geholt = await Promise.all(
    verweise.map(async (href) => {
      const antwort = await page.request.get(href);
      expect(antwort.status(), `stylesheet ${href}`).toBe(200);
      return antwort.text();
    }),
  );
  const css = [...stile, ...geholt].join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  const ergebnis = { regeln: 0, unterstrichen: [] as string[], mitDicke: [] as string[] };
  // The innermost blocks: rules, also those inside @media and @container.
  for (const [, selektor, inhalt] of css.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    if (!/fs-funken|dein-set/.test(selektor)) continue;
    ergebnis.regeln++;
    for (const deklaration of inhalt.split(';')) {
      const m = /^\s*(text-decoration(?:-line)?)\s*:([\s\S]*)$/i.exec(deklaration);
      if (!m) continue;
      const teile = wertTeile(m[2].replace(/!\s*important\s*$/i, '').trim());
      const text = `${selektor.trim()} { ${deklaration.trim()} }`;
      if (teile.some((t) => t.toLowerCase() === 'underline')) ergebnis.unterstrichen.push(text);
      if (m[1].toLowerCase() === 'text-decoration' && teile.some((t) => DICKE.test(t))) ergebnis.mitDicke.push(text);
    }
  }
  return ergebnis;
}

/**
 * The shares in view (intersectionRatio): of the whole card (section.dein-set), of its heading or its sentence (the
 * larger of the two), of the set (drawing and links, .fs-funken), of its drawing and of its arrows (the least of the
 * three).
 */
type Anteile = { karte: number; kopf: number; set: number; zeichnung: number; pfeile: number };

/**
 * The shares in view as they stand, as an observer of its own on card, heading, sentence, set, drawing and arrows
 * reports them: observers report in the same task, so by the next command of the test the script of the set has had
 * its report too.
 */
const anteile = (page: Page) =>
  page.locator(SET).evaluate(
    (root) =>
      new Promise<Anteile>((fertig) => {
        const karte = root.closest('section.dein-set')!;
        const ziele = [
          karte,
          karte.querySelector(':scope > h2')!,
          karte.querySelector(':scope > p')!,
          root,
          root.querySelector('.fs-zeichnung')!,
          ...root.querySelectorAll('.fs-pfeil'),
        ];
        const io = new IntersectionObserver((eintraege) => {
          io.disconnect();
          const anteil = (el: Element) => eintraege.find((e) => e.target === el)!.intersectionRatio;
          fertig({
            karte: anteil(ziele[0]),
            kopf: Math.max(anteil(ziele[1]), anteil(ziele[2])),
            set: anteil(ziele[3]),
            zeichnung: anteil(ziele[4]),
            pfeile: Math.min(...ziele.slice(5).map(anteil)),
          });
        });
        for (const ziel of ziele) io.observe(ziel);
      }),
  );

/** The shares in a message: "card 0.612, heading or sentence 1.000, set 0.448, drawing 1.000, arrows 0.896". */
const anteilText = (a: Anteile) =>
  `card ${a.karte.toFixed(3)}, heading or sentence ${a.kopf.toFixed(3)}, set ${a.set.toFixed(3)}, ` +
  `drawing ${a.zeichnung.toFixed(3)}, arrows ${a.pfeile.toFixed(3)}`;

/** Scrolls the page at once to the middle of the set and returns the shares then in view (anteile). */
async function zeigen(page: Page): Promise<Anteile> {
  await page.locator(SET).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  return anteile(page);
}

/** Scrolls the page at once by `px` (down if positive) and returns the shares then in view (anteile). */
async function rollen(page: Page, px: number): Promise<Anteile> {
  await page.evaluate((px) => window.scrollBy({ top: px, behavior: 'instant' }), px);
  return anteile(page);
}

/**
 * Scrolls the page at once so that the edge `kante` of a part of the set (a selector inside it, '' for the set itself)
 * lies `px` below the top of the viewport (von: 'oben') or `px` above its bottom ('unten'); negative: outside the
 * viewport. Returns the shares then in view (anteile).
 */
async function legen(
  page: Page,
  teil: string,
  kante: 'top' | 'bottom',
  von: 'oben' | 'unten',
  px: number,
): Promise<Anteile> {
  await page.locator(SET).evaluate(
    (root, { teil, kante, von, px }) => {
      const el = teil ? root.querySelector(teil)! : root;
      const y = von === 'oben' ? px : document.documentElement.clientHeight - px;
      window.scrollBy({ top: el.getBoundingClientRect()[kante] - y, behavior: 'instant' });
    },
    { teil, kante, von, px },
  );
  return anteile(page);
}

/**
 * Scrolls the page at once so that the whole card (section.dein-set, with heading and sentence) lies above the viewport
 * (out of view), and checks that it is out of view then: only that makes the full run due again (29 December 2026).
 * Since 29 December 2026 the set stands in the hero, so the top of the page is no longer out of view on every screen.
 */
async function weg(page: Page): Promise<void> {
  await page
    .locator('section.dein-set')
    .evaluate((el) => window.scrollBy({ top: el.getBoundingClientRect().bottom + 1, behavior: 'instant' }));
  expect((await anteile(page)).karte, 'share of the card in view, scrolled away').toBe(0);
}

/** Small phones held sideways (viewport width × height in px). */
const QUER = [
  [667, 375],
  [568, 320],
  [844, 390],
] as const;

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

/** Left and right edge of a drawn part in units of the drawing (its viewBox). */
type Bereich = [number, number];

/**
 * Where striker, cord and rod are drawn (#fs-striker, #fs-cord, #fs-rod, as laid out): the left and right edge of each in
 * units of the drawing, the third of the drawing its middle lies in (0 to 2), and how far the drawing stays inside
 * the inner edge of the card (section.dein-set, inside its border) on the left and on the right, px.
 */
const gezeichnet = (page: Page) =>
  page.locator(SET).evaluate((root) => {
    const svg = root.querySelector<SVGSVGElement>('.fs-zeichnung')!;
    const vb = svg.viewBox.baseVal;
    const k = svg.getBoundingClientRect();
    const x = (px: number) => vb.x + ((px - k.left) / k.width) * vb.width;
    const bereiche = ['#fs-striker', '#fs-cord', '#fs-rod'].map((sel): [number, number] => {
      const r = root.querySelector(sel)!.getBoundingClientRect();
      return [x(r.left), x(r.right)];
    });
    const karte = root.closest('section.dein-set')!;
    const innen = karte.getBoundingClientRect().left + karte.clientLeft;
    return {
      bereiche,
      drittel: bereiche.map(([l, r]) => Math.floor((((l + r) / 2 - vb.x) / vb.width) * 3)),
      rand: [k.left - innen, innen + karte.clientWidth - k.right].map((n) => Math.round(n * 2) / 2),
    };
  });

/**
 * Checks gezeichnet: striker, cord and rod from left to right, each in its third, the drawing as wide as the card, and
 * the arrow of each link (its x in units of the drawing, pfeile) under the part drawn above that link.
 */
function zeichnungPruefen(z: Awaited<ReturnType<typeof gezeichnet>>, mitten: number[], wo: string): void {
  expect(
    {
      drittel: z.drittel,
      rand: z.rand,
      pfeilUnterTeil: mitten.map((m, i) => z.bereiche[i][0] < m && m < z.bereiche[i][1]),
    },
    `${wo}: the third of the drawing of striker, cord and rod (${z.bereiche.map((b) => b.map((n) => n.toFixed(0)).join(' to ')).join(' | ')}), the room left and right of the drawing inside the card, px, and the arrows (at ${mitten.map((m) => m.toFixed(1)).join(', ')}) under their parts`,
  ).toEqual({ drittel: [0, 1, 2], rand: [0, 0], pfeilUnterTeil: [true, true, true] });
}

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

/** How far the words and questions of the outer links stay at least from the inner edge of the card, px. */
const RAND_TEXT = 12;

/**
 * From this width of the set (in rem) its words and questions, those of the outer links too, stand centred under their
 * arrows: their width leaves the room of RAND_TEXT by itself (operator, 29 December 2026, the wide card below the
 * buttons). On a narrower set the questions of the outer links keep RAND_TEXT from the edge of the card instead.
 */
const MITTIG_AB_REM = 36;

/**
 * The three columns of the set as laid out (the set in the viewport, as textTreffer leaves it): how far the word and
 * the question of the first link stay from the inner left edge of the card and those of the third link from its inner
 * right edge (px, the least of the boxes of their text), how far each link lies off its third of the drawing at its
 * left and its right edge and its arrow off the middle of that third (px, what decides that the thirds of the drawing
 * are exactly the areas of the links), how far the middle of each line of its word and its question lies off the
 * middle of its arrow at most (px), whether the set is MITTIG_AB_REM wide or more, and the words of a link split over
 * two lines (a letter at the end of a line and a letter at the start of the next, within its word or its question).
 */
const spalten = (page: Page) =>
  page.locator(SET).evaluate((root, mittigAb) => {
    const karte = root.closest('section.dein-set')!;
    const innen = karte.getBoundingClientRect().left + karte.clientLeft;
    const svg = root.querySelector('.fs-zeichnung')!.getBoundingClientRect();
    const stil = getComputedStyle(root);
    const setBreite = root.clientWidth - parseFloat(stil.paddingLeft) - parseFloat(stil.paddingRight);
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const links = [...root.querySelectorAll('a')];
    const kaesten = (el: Element) => {
      const bereich = document.createRange();
      bereich.selectNodeContents(el);
      return [...bereich.getClientRects()];
    };
    const text = (a: Element) => [...a.querySelectorAll('strong, span')].flatMap(kaesten);
    const rund = (n: number) => Math.round(n * 10) / 10;
    const zerteilt: string[] = [];
    for (const [i, a] of links.entries())
      for (const teil of a.querySelectorAll('strong, span')) {
        const zeichen: { z: string; oben: number; hoehe: number }[] = [];
        const gang = document.createTreeWalker(teil, NodeFilter.SHOW_TEXT);
        for (let n = gang.nextNode() as Text | null; n; n = gang.nextNode() as Text | null)
          for (let k = 0; k < n.length; k++) {
            const bereich = document.createRange();
            bereich.setStart(n, k);
            bereich.setEnd(n, k + 1);
            const kasten = bereich.getClientRects()[0];
            if (kasten) zeichen.push({ z: n.data[k], oben: kasten.top, hoehe: kasten.height });
          }
        zeichen.forEach((b, k) => {
          const danach = zeichen[k + 1];
          if (danach && /\p{L}/u.test(b.z) && /\p{L}/u.test(danach.z) && danach.oben > b.oben + b.hoehe / 2)
            zerteilt.push(`${teil.localName} of link ${i + 1} (${teil.textContent}) after „${b.z}“`);
        });
      }
    return {
      rand: {
        links: rund(Math.min(...text(links[0]).map((k) => k.left)) - innen),
        rechts: rund(innen + karte.clientWidth - Math.max(...text(links[2]).map((k) => k.right))),
      },
      drittel: links.map((a, i) => {
        const r = a.getBoundingClientRect();
        const p = a.querySelector('.fs-pfeil')!.getBoundingClientRect();
        const kante = (j: number) => svg.left + (svg.width * j) / 3;
        return [r.left - kante(i), r.right - kante(i + 1), p.left + p.width / 2 - kante(i + 0.5)].map(rund);
      }),
      mitte: links.map((a) => {
        const p = a.querySelector('.fs-pfeil')!.getBoundingClientRect();
        return rund(Math.max(...text(a).map((k) => Math.abs((k.left + k.right) / 2 - (p.left + p.width / 2)))));
      }),
      breit: setBreite >= mittigAb * rem,
      zerteilt,
    };
  }, MITTIG_AB_REM);

/**
 * Checks spalten: the text of the outer links at least RAND_TEXT px (to half a pixel) from the inner edge of the card,
 * each link and its arrow on its third to half a pixel, no word split over two lines; and whether the set is wide
 * (`breit`, MITTIG_AB_REM or more, given by the caller for the width measured), where every line of each word and
 * question stands centred under its arrow, the outer questions too (to half a pixel).
 */
function spaltenPruefen(s: Awaited<ReturnType<typeof spalten>>, wo: string, breit: boolean): void {
  expect(
    {
      rand: s.rand.links >= RAND_TEXT - 0.5 && s.rand.rechts >= RAND_TEXT - 0.5,
      drittel: s.drittel.map((d) => d.every((n) => Math.abs(n) <= 0.5)),
      breit: s.breit,
      mittig: s.breit ? s.mitte.map((m) => m <= 0.5) : [true, true, true],
      zerteilt: s.zerteilt,
    },
    `${wo}: text of the outer links from the inner edge of the card (left ${s.rand.links} px, right ${s.rand.rechts} px, at least ${RAND_TEXT}), each link off its third at its left and right edge and its arrow off the middle (${s.drittel.map((d) => d.join(' ')).join(' | ')} px), the set ${MITTIG_AB_REM}rem wide or more, the lines of word and question of each link off the middle of its arrow at most (${s.mitte.join(' | ')} px, centred on a wide set), words split over two lines`,
  ).toEqual({ rand: true, drittel: [true, true, true], breit, mittig: [true, true, true], zerteilt: [] });
}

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
 * How high the sparks on the wide card fly at least against the drawing, as a share of their height on the phone of
 * 390 px: as high, but for the frames the clock of the page gives, which catch the top of a flight a little earlier or
 * later (the arrows of 1280 px grow less than the drawing; without the flight growing with it the sparks were 6 to
 * 14 % lower against it).
 */
const GLEICH_HOCH = 0.98;

/**
 * Longer streaks on the wide card than on the phone of 390 px, against the drawing, as they fly with it (.claude/rules/
 * startseite.md, 29 December 2026): the longest streak of each part at least LAENGER times as long (measured 1.23 to
 * 1.29; with streaks trailing the same share of the flight on every card, 1.0). The check that the thickest spark is
 * slimmer there against the drawing (at most 0.8 times; it guarded that the strokes do not grow with the card) is
 * gone: DICKE_PX holds that on every card, and since the sparks on the phone are as slim as on the wide card
 * (WIE_BREIT) it would forbid slimming them further (measured 0.77 then).
 */
const LAENGER = 1.1;

/**
 * On every card a spark is a slim streak, a few px thick: the thickest at most DICKE_PX px (measured up to 5.25 px on
 * a wide card and 3.5 px on a phone; when the strokes grew with the card about 10 px at 1280 px), the longest streak of
 * each part at least LANG_WIE_DICK times as long as its thickest is thick (measured 10 and more), the median of every
 * spark that shows in every frame of a run at least STRECKUNG times as long as it is thick (measured 5.0 to 5.7 on a
 * phone and 5.2 to 5.6 at 1280 px; 1.9 to 2.2 on a phone with the thicker strokes and short tails used until 29
 * December 2026, where the sparks were short dabs), and the median of the sparks that fade at least VERBLASSEN times
 * (measured 2.9 to 3.3 on a phone and 1.3 to 1.4 at 1280 px; 0.4 to 0.5 on a phone before, where they ended as dots).
 */
const DICKE_PX = 6;
const LANG_WIE_DICK = 4;
const STRECKUNG = 3.5;
const VERBLASSEN = 1;

/**
 * The sparks on the phone of 390 px are slim and long as on the wide card (.claude/rules/startseite.md: slim streaks,
 * far longer than thick, on every card): the thickest spark of each part, in widths of its arrow, at most
 * WIE_BREIT.dicke times as thick as there (measured 1.08; 1.56 with the strokes used until 29 December 2026), and the
 * median streak against its thickness (STRECKUNG), and the same of the sparks that fade (VERBLASSEN), at least
 * WIE_BREIT.lang times as long as there (measured 0.98 to 1.01 and 2.3 to 2.5; 0.37 to 0.39 and 0.33 to 0.36 before).
 */
const WIE_BREIT = { dicke: 1.2, lang: 0.8 };

/** The median of the numbers (0 for none). */
function median(zahlen: number[]): number {
  const s = [...zahlen].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
}

/** The median streak of a part over a run, of every spark that shows in every frame and of those that fade. */
const streckung = (lauf: Bild[], i: number) => ({
  alle: median(lauf.flatMap((b) => b.teile[i].streckungen)),
  verblassend: median(lauf.flatMap((b) => b.teile[i].verblassend)),
});

/** How long the test runs the clock of the page for a full run, ms: more than the 5 s it may last at most. */
const LAUF = 6000;

/** How long the test runs the clock of the page for the part of one link (focus, mouse), ms: more than its 2 s. */
const TEIL = 2500;

/** Lines a part that bursts shows at least (striker and cord throw few sparks, the rod by far the most). */
const MINDESTENS_FUNKEN = 8;

/** Lines striker and cord show at most (few, 14 each since 29 December 2026), and the lines of the rod. */
const WENIGE_FUNKEN = 16;
const STAB_FUNKEN = 64;

/**
 * How high the highest spark of striker, cord and rod flies at least in a full run, in widths of the arrow above its
 * tip (operator, 29 December 2026: "drawing and sparks can be larger, most of them at the rod"): striker and cord
 * clearly above the 1.42 and 1.64 of the start page before the changes of that day (they had fallen to 1.03 and 1.46
 * with them, and fly about 2.1 now on a phone), the rod at least 2.5 (about 3.5 now on a phone). On the wide card the
 * arrows grow less than the drawing and the sparks with the drawing, so there they fly higher in widths of the arrow.
 */
const FLUGHOEHE = [1.6, 1.8, 2.5];

/**
 * Checks a run of frames: which parts burst (in this order), each with its word lit (in another colour than a word not
 * lit) and all the sparks of its group showing at once, at least MINDESTENS_FUNKEN, while the light passes its arrow
 * (the star within 50 units of the drawing of it when the word lights up), the others not at all; the light moves only
 * to the right, over the arrows of the parts that burst and not over the others, and with `bereiche` (gezeichnet) the
 * light of a single part stays on the part drawn above its link, that of all three runs from the striker to the rod;
 * with all three parts striker and cord show at most WENIGE_FUNKEN sparks and the rod STAB_FUNKEN, at least three times
 * as many as striker or cord, and they fly at least one and a half times as high, each part at least as high as
 * FLUGHOEHE gives, and from its first frame to its last less than 5 s of the clock of the page (the test runs the clock
 * LAUF ms for a full run); the sparks of each part that bursts are slim streaks, the thickest at most DICKE_PX px and
 * the longest at least LANG_WIE_DICK times as long as that is thick, the median spark at least STRECKUNG times as long
 * as it is thick and the median of those that fade at least VERBLASSEN times; no frame scrolls the page sideways,
 * shows a spark outside its room (the card inside its border above all) or one over a word or a question of the set;
 * in every frame each word is underlined 2 px while its link glows, is focused or hovered, and 1 px otherwise; the last
 * frame is still.
 */
function laufPruefen(lauf: Bild[], teile: number[], mitten: number[], was: string, bereiche?: Bereich[]): void {
  expect(lauf.length, `${was}: frames drawn`).toBeGreaterThan(20);
  const ersteLit = mitten.map((_, i) => lauf.findIndex((b) => b.teile[i].lit));
  const funken = mitten.map((_, i) => Math.max(...lauf.map((b) => b.teile[i].sichtbar)));
  const groesste = (i: number, was: 'dicke' | 'dickeZ' | 'laengeZ') => Math.max(...lauf.map((b) => b.teile[i][was]));
  const streckungen = mitten.map((_, i) => streckung(lauf, i));
  const auswertung = mitten.map((mitte, i) => ({
    teil: i + 1,
    leuchtet: ersteLit[i] >= 0,
    // all lines of its group show in one frame
    alleZugleich: funken[i] > 0 && funken[i] === Math.max(...lauf.map((b) => b.teile[i].linien)),
    genug: funken[i] >= MINDESTENS_FUNKEN,
    glut: lauf.some((b) => b.teile[i].glut > 0),
    sternNahe: ersteLit[i] >= 0 && Math.abs(lauf[ersteLit[i]].stern - mitte) <= 50,
    // in that frame its word in another colour than the word of a part not lit (not focused or hovered either)
    wortFarbe:
      ersteLit[i] >= 0 &&
      lauf[ersteLit[i]].teile.some((t, j) => j !== i && !t.lit && t.farbe !== lauf[ersteLit[i]].teile[i].farbe),
    // slim streaks: a few px thick, far longer than thick, the typical one too, also while it fades (no dots)
    duenn: funken[i] > 0 && groesste(i, 'dicke') <= DICKE_PX,
    lang: funken[i] > 0 && groesste(i, 'laengeZ') >= LANG_WIE_DICK * groesste(i, 'dickeZ'),
    gestreckt: funken[i] > 0 && streckungen[i].alle >= STRECKUNG,
    verblassend: funken[i] > 0 && streckungen[i].verblassend >= VERBLASSEN,
  }));
  const soll = mitten.map((_, i) => {
    const an = teile.includes(i);
    return {
      teil: i + 1,
      leuchtet: an,
      alleZugleich: an,
      genug: an,
      glut: an,
      sternNahe: an,
      wortFarbe: an,
      duenn: an,
      lang: an,
      gestreckt: an,
      verblassend: an,
    };
  });
  const striche = mitten
    .map(
      (_, i) =>
        `${groesste(i, 'dicke').toFixed(2)} px thick, ${(groesste(i, 'laengeZ') / (groesste(i, 'dickeZ') || 1)).toFixed(1)} times as long, median ${streckungen[i].alle.toFixed(2)}, fading ${streckungen[i].verblassend.toFixed(2)}`,
    )
    .join(' | ');
  expect(
    auswertung,
    `${was}: the parts (sparks shown at most: ${funken.join(', ')}; the thickest spark, the longest streak against it and the median streak against its thickness, of every spark shown and of those fading: ${striche}; at most ${DICKE_PX} px, at least ${LANG_WIE_DICK} times, median at least ${STRECKUNG}, fading at least ${VERBLASSEN})`,
  ).toEqual(soll);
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
  if (bereiche) {
    // On the drawn parts, 1 unit of the drawing to spare.
    const auf = (x: number, [l, r]: Bereich) => l - 1 <= x && x <= r + 1;
    const [erster, letzter] = [bereiche[teile[0]], bereiche[teile.at(-1)!]];
    expect(
      { anfang: auf(von, erster), ende: auf(bis, letzter) },
      `${was}: the light from ${von.toFixed(1)} to ${bis.toFixed(1)}, on the parts drawn from ${erster[0].toFixed(1)} to ${erster[1].toFixed(1)} and from ${letzter[0].toFixed(1)} to ${letzter[1].toFixed(1)}`,
    ).toEqual({ anfang: true, ende: true });
  }
  if (teile.length === 3) {
    const steigt = mitten.map((_, i) => Math.max(...lauf.map((b) => b.teile[i].steigt)));
    expect(
      {
        wenige: funken[0] <= WENIGE_FUNKEN && funken[1] <= WENIGE_FUNKEN,
        stab: funken[2],
        vielMehr: funken[2] >= 3 * Math.max(funken[0], funken[1]),
        hoeher: steigt[2] >= 1.5 * Math.max(steigt[0], steigt[1]),
        hochGenug: steigt.map((h, i) => h >= FLUGHOEHE[i]),
      },
      `${was}: sparks of striker, cord and rod (${funken.join(', ')}), how high they fly in widths of the arrow (${steigt.map((h) => h.toFixed(2)).join(', ')}; at least ${FLUGHOEHE.join(', ')})`,
    ).toEqual({ wenige: true, stab: STAB_FUNKEN, vielMehr: true, hoeher: true, hochGenug: [true, true, true] });
  }
  // A full run is recorded over LAUF ms of the clock of the page, so a run of 5 s or more would show here.
  if (teile.length === 3)
    expect(lauf.at(-1)!.zeit - lauf[0].zeit, `${was}: ms from the first frame to the last`).toBeLessThan(5000);
  expect(Math.max(...lauf.map((b) => b.schein)), `${was}: the light shows`).toBeGreaterThan(0.9);
  expect(
    lauf.flatMap((b) => [...(b.ueberstand > 0 ? [`page ${b.ueberstand} px wider`] : []), ...b.draussen]).slice(0, 5),
    `${was}: sideways scrolling or sparks outside their room (the card inside its border, the viewport, what clips)`,
  ).toEqual([]);
  expect(
    lauf.flatMap((b, k) => b.ueberText.map((f) => `frame ${k + 1}, ${f}`)).slice(0, 5),
    `${was}: sparks over a word or a question`,
  ).toEqual([]);
  expect(
    lauf
      .flatMap((b, k) =>
        b.teile.flatMap((t, i) =>
          t.strich === (t.lit || t.aktiv ? STRICH.aktiv : STRICH.ruhe)
            ? []
            : [
                `frame ${k + 1}, word ${i + 1}${t.lit ? ' glowing' : ''}${t.aktiv ? ' focused or hovered' : ''}: ${t.strich}`,
              ],
        ),
      )
      .slice(0, 5),
    `${was}: underlines other than ${STRICH.aktiv} while glowing, focused or hovered and ${STRICH.ruhe} else`,
  ).toEqual([]);
  expect(zustand(lauf.at(-1)!), `${was}: still at the end`).toEqual(STILL);
}

const CSP = cspAusNginx();

test.describe('„Dein Feuerstahl-Set“ on the German start page: the animation', { tag: NUR_MOBIL_HELL }, () => {
  test('runs with drawing and arrows in view and again each time the whole card comes back after leaving the screen, never on scrolling while some of the card stays in view, under 5 s, then still; Tab and mouse replay their own part, and a run kept from starting by focus or reduced motion is used up; stops out of view and with reduced motion; no sideways scrolling, nothing outside the policy', async ({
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
    // The height to load at (GELADEN_DARUNTER), measured on a page of its own before the clock is installed.
    const vorab = await page.context().newPage();
    await vorab.setViewportSize({ width: 320, height: HOEHE });
    await vorab.goto(START);
    const pfeileEnden = await vorab.evaluate(async () => {
      await document.fonts.ready;
      return Math.max(
        ...[...document.querySelectorAll('.dein-set .fs-pfeil')].map((p) => p.getBoundingClientRect().bottom + scrollY),
      );
    });
    await vorab.close();
    const geladenHoehe = Math.floor(pfeileEnden - GELADEN_DARUNTER);
    const zeit = new Date('2026-12-27T08:00:00Z').getTime();
    await page.clock.install({ time: zeit });
    await page.clock.pauseAt(zeit + 1000);
    await page.setViewportSize({ width: 320, height: geladenHoehe });
    await page.goto(START);
    expect(mitRichtlinie, `the policy was not put on ${adresse}`).toBe(1);
    await page.evaluate(aufnehmen);

    // As loaded, the drawing in view and its arrows ending just below the screen (the set stands in the hero, below
    // the heading and the subheading): still, the words underlined 1 px, and nothing drawn. Nothing in it past its
    // inner edge. Striker, cord and rod from left to right, each in its third with its arrow under it, the drawing as
    // wide as the card.
    const beimLaden = await anteile(page);
    expect(
      { zeichnung: beimLaden.zeichnung, pfeileUnterDemRand: beimLaden.pfeile < 1 },
      `shares in view as loaded at 320 × ${geladenHoehe} px, the arrows ending at ${pfeileEnden.toFixed(1)} px (${anteilText(beimLaden)})`,
    ).toEqual({ zeichnung: 1, pfeileUnterDemRand: true });
    const geladen = await jetzt(page);
    expect(zustand(geladen), 'as loaded').toEqual(STILL);
    expect(
      geladen.teile.map(({ strich, aktiv }) => ({ strich, aktiv })),
      'underline of the words as loaded',
    ).toEqual(Array(3).fill({ strich: STRICH.ruhe, aktiv: false }));
    const css = await setCss(page);
    expect(
      { regeln: css.regeln > 0, unterstrichen: css.unterstrichen.length > 0, mitDicke: css.mitDicke },
      `CSS of the set as delivered: rules found (${css.regeln}), underlines found (${css.unterstrichen.join(' | ')}), text-decoration shorthands with a thickness (none: Safari drops them)`,
    ).toEqual({ regeln: true, unterstrichen: true, mitDicke: [] });
    const lage = await page.evaluate(seitenlage, { rahmen: 'section.dein-set' });
    expect(
      lage.rahmen.map((r) => r.ueberRand),
      'past the inner edge of section.dein-set at 320 px',
    ).toEqual([[]]);
    const mitten = await pfeile(page);
    const teile320 = await gezeichnet(page);
    zeichnungPruefen(teile320, mitten, '320 px');
    const bereiche = teile320.bereiche;
    await page.clock.runFor(1000);
    expect(await bilder(page), `frames as loaded (${anteilText(beimLaden)})`).toEqual([]);
    // The card scrolled out of view: nothing drawn either.
    await weg(page);
    await page.clock.runFor(1000);
    expect(await bilder(page), 'frames with the set out of view').toEqual([]);

    // The drawing in view and the arrows nearly (their lower ends 3 px below the screen): nothing drawn. There the
    // mouse comes to rest over the first third of the drawing (which belongs to the first link): the part of that link
    // only, the light within the striker, and that does not use the full run up. Then the mouse away, outside the set.
    const fast = await legen(page, '.fs-pfeil', 'bottom', 'unten', -3);
    expect(
      { zeichnung: fast.zeichnung, pfeileFast: fast.pfeile > 0.8 && fast.pfeile < 0.93 },
      `shares in view, the arrows 3 px below the screen (${anteilText(fast)})`,
    ).toEqual({ zeichnung: 1, pfeileFast: true });
    await page.clock.runFor(1000);
    expect(await bilder(page), `frames with the arrows nearly in view (${anteilText(fast)})`).toEqual([]);
    const zeichnung = (await page.locator(`${SET} .fs-zeichnung`).boundingBox())!;
    await page.mouse.move(zeichnung.x + zeichnung.width / 6, zeichnung.y + zeichnung.height / 2);
    await page.clock.runFor(TEIL);
    laufPruefen(await bilder(page), [0], mitten, `mouse on link 1, ${anteilText(fast)}`, bereiche);
    await page.mouse.move(1, 1);

    // Drawing and arrows in view, the questions still below the screen: the full run, from left to right over the three
    // arrows, under 5 s, then still, and no frame in the second after.
    const da = await legen(page, '.fs-pfeil', 'bottom', 'unten', 2);
    expect(
      { zeichnung: da.zeichnung, pfeile: da.pfeile, fragenDarunter: da.set < 0.75 },
      `shares in view, the arrows 2 px above the bottom of the screen (${anteilText(da)})`,
    ).toEqual({ zeichnung: 1, pfeile: 1, fragenDarunter: true });
    await page.clock.runFor(LAUF);
    const erster = await bilder(page);
    laufPruefen(erster, [0, 1, 2], mitten, `first full run at 320 px, ${anteilText(da)}`, bereiche);
    expect(erster[0].stern, 'the light starts left of the first arrow').toBeLessThan(mitten[0]);
    await page.clock.runFor(1000);
    expect(await bilder(page), 'frames in the second after the first full run').toEqual([]);

    // Small scrolling while the set (and so the card) stays partly in view never starts it again: 40 px either way, up
    // to the top of the page (the arrows just below the screen again), the drawing out at the top while the questions
    // still show, and back to the middle each time.
    const teilweise: [string, Anteile][] = [];
    const stelle = async (wo: string, a: Promise<Anteile>) => teilweise.push([wo, await a]);
    await stelle('centred', zeigen(page));
    await stelle('40 px down', rollen(page, 40));
    await stelle('80 px up', rollen(page, -80));
    await stelle('top of the page', rollen(page, -1e5));
    await stelle('centred again', zeigen(page));
    await stelle('the drawing out at the top', legen(page, '', 'bottom', 'oben', 30));
    await stelle('centred once more', zeigen(page));
    await page.clock.runFor(1000);
    expect(
      {
        bilder: (await bilder(page)).length,
        ausDemBlick: teilweise.filter(([, a]) => a.set === 0).map(([wo]) => wo),
        oben: teilweise.find(([wo]) => wo === 'top of the page')![1].pfeile < 1,
        zeichnungWeg: teilweise.find(([wo]) => wo.startsWith('the drawing'))![1].zeichnung,
      },
      `frames on small scrolling: ${teilweise.map(([wo, a]) => `${wo}: ${anteilText(a)}`).join('; ')}`,
    ).toEqual({ bilder: 0, ausDemBlick: [], oben: true, zeichnungWeg: 0 });

    // Each third of the drawing belongs to the link below it.
    expect(await treffer(page), 'links in the thirds of the drawing at 320 px').toEqual(
      [0, 1, 2].map((i) => Array(9).fill(i)),
    );

    // The whole card out of view and back: it runs again. Back from above with the arrows in view and the drawing only
    // partly (70 %): nothing yet; centred: the second full run, with small scrolling on its way that does not restart
    // it.
    await weg(page);
    const teilZeichnung = await legen(page, '.fs-zeichnung', 'top', 'oben', -0.3 * zeichnung.height);
    expect(
      { zeichnungTeils: teilZeichnung.zeichnung > 0.6 && teilZeichnung.zeichnung < 0.74, pfeile: teilZeichnung.pfeile },
      `shares in view, back from above (${anteilText(teilZeichnung)})`,
    ).toEqual({ zeichnungTeils: true, pfeile: 1 });
    await page.clock.runFor(1000);
    expect(await bilder(page), `frames back from above, ${anteilText(teilZeichnung)}`).toEqual([]);
    await zeigen(page);
    await page.clock.runFor(1000);
    await rollen(page, 40);
    await legen(page, '.fs-pfeil', 'bottom', 'unten', -3);
    await zeigen(page);
    await page.clock.runFor(LAUF - 1000);
    laufPruefen(await bilder(page), [0, 1, 2], mitten, 'second full run, small scrolling on its way', bereiche);
    await page.clock.runFor(1000);
    expect(await bilder(page), 'frames in the second after the second full run').toEqual([]);

    // The card out of view while it runs (back with the arrows in view, after 1.5 s, the light past the striker and not
    // yet at the rod): still at once, and nothing drawn after; back once more: the third full run, from its start.
    await weg(page);
    await legen(page, '.fs-pfeil', 'bottom', 'unten', 2);
    await page.clock.runFor(1500);
    await weg(page);
    const abgebrochen = await bilder(page);
    expect(
      {
        striker: abgebrochen.some((b) => b.teile[0].lit),
        stab: abgebrochen.some((b) => b.teile[2].lit),
        ende: zustand(abgebrochen.at(-1)!),
      },
      'scrolled away 1.5 s into a full run: the parts lit, the last frame',
    ).toEqual({ striker: true, stab: false, ende: STILL });
    await page.clock.runFor(3000);
    expect(await bilder(page), 'frames after scrolling away during the run').toEqual([]);
    await zeigen(page);
    await page.clock.runFor(LAUF);
    const dritter = await bilder(page);
    laufPruefen(dritter, [0, 1, 2], mitten, 'third full run, after leaving during the one before', bereiche);
    expect(dritter[0].stern, 'the third run starts left of the first arrow').toBeLessThan(mitten[0]);
    await page.clock.runFor(1000);
    expect(await bilder(page), 'frames in the second after the third full run').toEqual([]);

    // At 360 × 640 (the operator's case of 29 December 2026): the card out of view, then drawing and arrows in view,
    // the questions below the screen: the full run starts. 1.5 s into it 150 px up, which takes drawing and links below
    // the screen while heading or sentence of the card stay in view: still at once, nothing drawn after. Then 150 px
    // down and up and down again: no second run, though drawing and arrows come back into view twice (it would start
    // again had the set leaving the screen made it due, without the whole card).
    await weg(page);
    await page.setViewportSize({ width: 360, height: 640 });
    const unten360 = await legen(page, '.fs-pfeil', 'bottom', 'unten', 2);
    expect(
      { zeichnung: unten360.zeichnung, pfeile: unten360.pfeile, fragenDarunter: unten360.set < 0.75 },
      `shares in view at 360 × 640, the arrows 2 px above the bottom of the screen (${anteilText(unten360)})`,
    ).toEqual({ zeichnung: 1, pfeile: 1, fragenDarunter: true });
    await page.clock.runFor(1500);
    const hinUndHer: [string, Anteile][] = [['150 px up 1.5 s into the run', await rollen(page, -150)]];
    const gestoppt = await bilder(page);
    expect(
      {
        striker: gestoppt.some((b) => b.teile[0].lit),
        stab: gestoppt.some((b) => b.teile[2].lit),
        ende: zustand(gestoppt.at(-1)!),
      },
      `150 px up 1.5 s into the full run at 360 × 640 (${anteilText(hinUndHer[0][1])}): the parts lit, the last frame`,
    ).toEqual({ striker: true, stab: false, ende: STILL });
    await page.clock.runFor(1000);
    expect(await bilder(page), 'frames after 150 px up during the run').toEqual([]);
    hinUndHer.push(['150 px down', await rollen(page, 150)]);
    hinUndHer.push(['150 px up again', await rollen(page, -150)]);
    hinUndHer.push(['150 px down again', await rollen(page, 150)]);
    await page.clock.runFor(1000);
    expect(
      {
        bilder: (await bilder(page)).length,
        // up: drawing and links below the screen, heading or sentence in view; down: drawing and arrows in view again
        rauf: hinUndHer.filter(([wo]) => wo.includes('up')).map(([, a]) => a.set === 0 && a.kopf > 0),
        runter: hinUndHer.filter(([wo]) => wo.includes('down')).map(([, a]) => a.zeichnung === 1 && a.pfeile === 1),
      },
      `frames on 150 px up and down at 360 × 640: ${hinUndHer.map(([wo, a]) => `${wo}: ${anteilText(a)}`).join('; ')}`,
    ).toEqual({ bilder: 0, rauf: [true, true], runter: [true, true] });
    // Back to 320 px for the checks of the texts below (the card stays in view on the way).
    await page.setViewportSize({ width: 320, height: HOEHE });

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

    // Every point of the word and the question of each link opens that link, here at 320, 360, 390, 430 and 1024 px
    // and at 1280 px below; at each of them the links take exactly the thirds of the drawing with their arrows in the
    // middle, the text of the outer links keeps RAND_TEXT px from the inner edge of the card, and no word is split. On
    // the wide card (1024 and 1280 px, from 60rem 44rem wide, centred below the buttons) words and questions stand
    // centred under their arrows; the phones measured here have a set narrower than MITTIG_AB_REM.
    const fremdeTreffer: Record<number, string[]> = {};
    const textPruefen = async (breite: number) => {
      const { punkte, fremd } = await textTreffer(page);
      expect(
        punkte.flat().map((n) => n >= 60),
        `points measured on word and question of each link at ${breite} px (${punkte.join(' | ')})`,
      ).toEqual(Array(6).fill(true));
      fremdeTreffer[breite] = fremd;
      spaltenPruefen(await spalten(page), `${breite} px`, breite >= 1024);
    };
    await textPruefen(320);
    // The full run on a phone of 390 px, the card out of view before (laufPruefen, as at 320 px): the size of its
    // sparks against the drawing is the measure for the wide card at 1280 px below.
    let lauf390: Bild[] = [];
    for (const breite of [360, 390, 430, 1024]) {
      await page.setViewportSize({ width: breite, height: HOEHE });
      await textPruefen(breite);
      if (breite !== 390) continue;
      await weg(page);
      const da390 = await zeigen(page);
      const mitten390 = await pfeile(page);
      const bereiche390 = (await gezeichnet(page)).bereiche;
      await page.clock.runFor(LAUF);
      lauf390 = await bilder(page);
      laufPruefen(lauf390, [0, 1, 2], mitten390, `full run at 390 px, ${anteilText(da390)}`, bereiche390);
    }

    // On small phones held sideways, centred: drawing and arrows in view (the script runs only then, nor while its
    // arrows are hidden as in the one column of larger type). The columns as at the widths above: at 667 and 844 px
    // the set is wider than MITTIG_AB_REM (words and questions centred), at 568 px narrower.
    const quer: { groesse: string; anteile: string; pfeileSichtbar: number; imBlick: boolean }[] = [];
    for (const [breite, hoehe] of QUER) {
      await page.setViewportSize({ width: breite, height: hoehe });
      spaltenPruefen(await spalten(page), `${breite} × ${hoehe} px`, breite > 600);
      const a = await zeigen(page);
      const pfeileSichtbar = await page
        .locator(`${SET} .fs-pfeil`)
        .evaluateAll((ps) => ps.filter((p) => p.getClientRects().length > 0).length);
      quer.push({
        groesse: `${breite} × ${hoehe}`,
        anteile: anteilText(a),
        pfeileSichtbar,
        imBlick: a.zeichnung >= 0.99 && a.pfeile >= 0.99,
      });
    }
    expect(
      quer.filter(({ imBlick, pfeileSichtbar }) => !imBlick || pfeileSichtbar !== 3),
      'small phones held sideways where the run would not start (shares in view when centred, arrows shown)',
    ).toEqual([]);

    // The widest card, at 959 px (the hero just below 60rem, the card over its full width): the longest flights of all.
    // The card out of view before, centred: the full run, every spark inside the card (laufPruefen).
    await page.setViewportSize({ width: 959, height: HOEHE });
    await weg(page);
    const da959 = await zeigen(page);
    const mitten959 = await pfeile(page);
    const bereiche959 = (await gezeichnet(page)).bereiche;
    await page.clock.runFor(LAUF);
    laufPruefen(
      await bilder(page),
      [0, 1, 2],
      mitten959,
      `full run on the widest card at 959 px, ${anteilText(da959)}`,
      bereiche959,
    );

    // On a wide screen: the card centred below the buttons of the hero (since 29 December 2026), the drawing as wide
    // as the card.
    await page.setViewportSize({ width: 1280, height: HOEHE });
    await zeigen(page);
    expect(await bilder(page), 'frames on resizing').toEqual([]);
    expect(await treffer(page), 'links in the thirds of the drawing at 1280 px').toEqual(
      [0, 1, 2].map((i) => Array(9).fill(i)),
    );
    const mittenBreit = await pfeile(page);
    const teile1280 = await gezeichnet(page);
    zeichnungPruefen(teile1280, mittenBreit, '1280 px');
    await textPruefen(1280);
    expect(fremdeTreffer, 'points of the word or the question of a link that open another link or none').toEqual(
      Object.fromEntries([320, 360, 390, 430, 1024, 1280].map((b) => [b, []])),
    );
    // Tab starts at the top: the skip link scrolls the page up, smoothly where motion is allowed, and the presses
    // come faster than that scroll ends, so it would still be on its way while the links replay, taking the set out
    // of view (which stops them). From here on the page scrolls at once (CSSOM, which the policy allows). At the top
    // of the page drawing and links lie below the first screen (since 29 December 2026 the whole card, below the
    // buttons); the card scrolled out of view before, the full run is due. Tab reaches the links of the set after the
    // buttons. The focus of the first link brings the set into view and replays its own part only, though the full run
    // is due; so does each focus after it.
    await page.evaluate(() => (document.documentElement.style.scrollBehavior = 'auto'));
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await weg(page);
    const oben1280 = await rollen(page, -1e5);
    expect(
      { set: oben1280.set, zeichnung: oben1280.zeichnung, pfeile: oben1280.pfeile },
      `shares in view at the top of the page at 1280 × 800 (${anteilText(oben1280)})`,
    ).toEqual({ set: 0, zeichnung: 0, pfeile: 0 });
    // A part runs 2 s; the mouse below replays its part only once no other runs.
    const fokusLaeufe: Bild[][] = [];
    for (const i of [0, 1, 2]) {
      await tabBis(page, i);
      await page.clock.runFor(TEIL);
      const lauf = await bilder(page);
      laufPruefen(lauf, [i], mittenBreit, `focus by Tab on link ${i + 1} at 1280 px`, teile1280.bereiche);
      fokusLaeufe.push(lauf);
    }
    // On the wide card the sparks fly with the drawing, as longer streaks (.claude/rules/startseite.md, 29 December
    // 2026): against its width, the highest spark of each part at least as high as in the full run at 390 px
    // (GLEICH_HOCH to spare for the frames the clock gives) and its longest streak at least LAENGER times as long. On
    // the phone of 390 px the sparks are slim and long as on the wide card (WIE_BREIT): the thickest in widths of its
    // arrow at most WIE_BREIT.dicke times as thick, the median streak against its thickness, of every spark shown and
    // of those fading, at least WIE_BREIT.lang times as long.
    const groesse = (lauf: Bild[], i: number) => ({
      hoehe: Math.max(...lauf.map((b) => b.teile[i].hoeheZ)),
      laenge: Math.max(...lauf.map((b) => b.teile[i].laengeZ)),
      dickeP: Math.max(...lauf.map((b) => b.teile[i].dickeP)),
      ...streckung(lauf, i),
    });
    const handy = [0, 1, 2].map((i) => groesse(lauf390, i));
    const breit = [0, 1, 2].map((i) => groesse(fokusLaeufe[i], i));
    const zahlen = (g: ReturnType<typeof groesse>[]) =>
      g
        .map(
          (z) =>
            `${z.hoehe.toFixed(4)} high and ${z.laenge.toFixed(4)} long in widths of the drawing, ${z.dickeP.toFixed(4)} thick in widths of the arrow, median ${z.alle.toFixed(2)} and fading ${z.verblassend.toFixed(2)} times as long as thick`,
        )
        .join(' | ');
    expect(
      breit.map((b, i) => ({
        hoehe: handy[i].hoehe > 0 && b.hoehe >= handy[i].hoehe * GLEICH_HOCH,
        laenger: handy[i].laenge > 0 && b.laenge >= handy[i].laenge * LAENGER,
        handySchlank: b.dickeP > 0 && handy[i].dickeP > 0 && handy[i].dickeP <= b.dickeP * WIE_BREIT.dicke,
        handyLang: b.alle > 0 && handy[i].alle >= b.alle * WIE_BREIT.lang,
        handyVerblassend: b.verblassend > 0 && handy[i].verblassend >= b.verblassend * WIE_BREIT.lang,
      })),
      `sparks of striker, cord and rod: at 1280 px ${zahlen(breit)}; at 390 px ${zahlen(handy)}`,
    ).toEqual(
      Array(3).fill({ hoehe: true, laenger: true, handySchlank: true, handyLang: true, handyVerblassend: true }),
    );
    // The keyboard rule (operator, 29 December 2026): the focus kept the full run from starting, so it is used up.
    // With the focus out of the set, a small scroll that brings drawing and arrows into view again (the arrows just
    // below the screen, then 2 px above its bottom, the card in view all the while) starts nothing.
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    const nachFokus = [
      await legen(page, '.fs-pfeil', 'bottom', 'unten', -3),
      await legen(page, '.fs-pfeil', 'bottom', 'unten', 2),
    ];
    await page.clock.runFor(1000);
    expect(
      {
        bilder: (await bilder(page)).length,
        fast: nachFokus[0].pfeile < 0.95 && nachFokus[0].karte > 0,
        da: nachFokus[1].zeichnung === 1 && nachFokus[1].pfeile === 1,
      },
      `frames on a small scroll after the focus kept the full run from starting: ${nachFokus.map(anteilText).join('; ')}`,
    ).toEqual({ bilder: 0, fast: true, da: true });

    // The mouse replays the part of the link it enters; scrolled out of view meanwhile, all is still at once.
    await page.locator(LINKS).nth(1).hover();
    await page.clock.runFor(600);
    expect(zustand(await jetzt(page)), 'while the mouse replays link 2').not.toEqual(STILL);
    await weg(page);
    const wegMaus = await bilder(page);
    expect(
      [0, 1, 2].map((i) => wegMaus.some((b) => b.teile[i].lit)),
      'parts lit by the mouse on link 2',
    ).toEqual([false, true, false]);
    expect(zustand(wegMaus.at(-1)!), 'scrolled away while the sparks of link 2 fly').toEqual(STILL);
    await page.clock.runFor(2000);
    expect(await bilder(page), 'frames after scrolling away').toEqual([]);

    // Back in view, the focus out of the set and the mouse away from it: the full run starts. Switched to reduced
    // motion during it: still at once and no frame after, then nothing moves on focus or hover, nor out of view and
    // back.
    await page.mouse.move(1, 1);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await zeigen(page);
    await page.clock.runFor(1500);
    const vorher = await bilder(page);
    expect(
      [0, 1, 2].map((i) => vorher.some((b) => b.teile[i].lit)),
      'parts lit 1.5 s into the full run at 1280 px',
    ).toEqual([true, false, false]);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect.poll(async () => zustand(await jetzt(page)), 'after switching to reduced motion').toEqual(STILL);
    const umgeschaltet = await bilder(page);
    expect(zustand(umgeschaltet.at(-1)!), 'the last frame on switching to reduced motion').toEqual(STILL);
    await page.clock.runFor(2000);
    expect(await bilder(page), 'frames in the 2 s after switching to reduced motion').toEqual([]);
    await page.locator(LINKS).nth(2).hover();
    await page.keyboard.press('Shift+Tab');
    await page.clock.runFor(TEIL);
    await page.mouse.move(1, 1);
    await weg(page);
    await zeigen(page);
    await page.clock.runFor(5000);
    expect(await bilder(page), 'frames on hover, focus and out of view and back with reduced motion').toEqual([]);

    // Back in view with reduced motion, the full run was due and kept from starting, so it is used up as well (29
    // December 2026): switched back to motion, the focus out of the set and the mouse away from it, a small scroll that
    // brings drawing and arrows into view again starts nothing (the switch itself draws the still state once, at
    // most). The card out of view and back, the full run starts (and stops, scrolled away 1.5 s into it).
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const nachStill = [
      await legen(page, '.fs-pfeil', 'bottom', 'unten', -3),
      await legen(page, '.fs-pfeil', 'bottom', 'unten', 2),
    ];
    await page.clock.runFor(1000);
    expect(
      {
        bewegt: (await bilder(page)).filter((b) => JSON.stringify(zustand(b)) !== JSON.stringify(STILL)).length,
        fast: nachStill[0].pfeile < 0.95 && nachStill[0].karte > 0,
        da: nachStill[1].zeichnung === 1 && nachStill[1].pfeile === 1,
      },
      `frames other than the still state on a small scroll after reduced motion kept the full run from starting: ${nachStill.map(anteilText).join('; ')}`,
    ).toEqual({ bewegt: 0, fast: true, da: true });
    await weg(page);
    const zurueck1280 = await zeigen(page);
    await page.clock.runFor(1500);
    await weg(page);
    const wieder = await bilder(page);
    expect(
      {
        striker: wieder.some((b) => b.teile[0].lit),
        stab: wieder.some((b) => b.teile[2].lit),
        ende: zustand(wieder.at(-1)!),
      },
      `the card back in view after reduced motion (${anteilText(zurueck1280)}), scrolled away 1.5 s later: the parts lit, the last frame`,
    ).toEqual({ striker: true, stab: false, ende: STILL });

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

  test('with reduced motion from the start: nothing moves, in view, out of view and back, on focus or on hover; the links work', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(START);
    await page.evaluate(aufnehmen);
    const imBlick = await zeigen(page);
    expect([imBlick.zeichnung, imBlick.pfeile], `drawing and arrows in view (${anteilText(imBlick)})`).toEqual([1, 1]);
    await weg(page);
    await zeigen(page);
    await tabBis(page, 0);
    const fokus = await jetzt(page);
    await page.keyboard.press('Tab');
    await page.locator(LINKS).nth(2).hover();
    const maus = await jetzt(page);
    expect(
      [fokus, maus].map((b) =>
        b.teile.map((t) => `${t.lit ? 'glowing, ' : ''}${t.aktiv ? 'active' : 'rest'}: ${t.strich}`),
      ),
      'underline of the words: link 1 focused; then link 2 focused and link 3 hovered',
    ).toEqual([
      [`active: ${STRICH.aktiv}`, `rest: ${STRICH.ruhe}`, `rest: ${STRICH.ruhe}`],
      [`rest: ${STRICH.ruhe}`, `active: ${STRICH.aktiv}`, `active: ${STRICH.aktiv}`],
    ]);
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
        if (anker)
          await expect(page.locator(`[id="${anker}"]`), `${wie} on link ${i + 1}: #${anker} in view`).toBeInViewport();
        else {
          await expect(
            page.locator('h1'),
            `${wie} on link ${i + 1}: the top of the page, its H1 in view`,
          ).toBeInViewport();
          expect(await page.evaluate(() => window.scrollY), `${wie} on link ${i + 1}: not scrolled`).toBe(0);
        }
        expect(page.context().pages(), `${wie} on link ${i + 1}: tabs`).toHaveLength(1);
      }
    }
    // control: both kinds of link were tapped: the striker link to the start of its article (operator, 30 December
    // 2026) and the cord link to its article without an anchor, the rod link to the buying guide with one
    expect([new URL(ziele[0]).hash, new URL(ziele[1]).hash, new URL(ziele[2]).hash !== '']).toEqual(['', '', true]);
    expect(fehler, 'errors').toEqual([]);
  });
});

// --- (5) The English start page ---------------------------------------------------------------------------------------

const START_EN = STARTSEITEN.en;
/** A finding of seitenlage on a group of sparks of an arrow, or on one of its lines. */
const FUNKEN_GRUPPE = /^<(?:g class="sparks"|line)[ >]/;

/** The errors of a page: uncaught ones and those on the console, from now on. */
function fehlerAufzeichnen(page: Page): string[] {
  const fehler: string[] = [];
  page.on('pageerror', (e) => fehler.push(`uncaught: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') fehler.push(`console: ${m.text()}`);
  });
  return fehler;
}

test.describe(
  '"Your ferro rod set" on the English start page: what differs from the German one',
  EIN_PROJEKT.en,
  () => {
    test('the full run goes once and ends still; at 320, 360, 390 and 1024 px drawing, words and questions open their own link, the outer ones keep 12 px from the edge of the card and nothing reaches past the set', async ({
      page,
    }) => {
      const fehler = fehlerAufzeichnen(page);
      const zeit = new Date('2026-12-27T08:00:00Z').getTime();
      await page.clock.install({ time: zeit });
      await page.clock.pauseAt(zeit + 1000);
      await page.setViewportSize({ width: 320, height: HOEHE });
      await page.goto(START_EN);
      await page.evaluate(aufnehmen);
      expect(zustand(await jetzt(page)), 'as loaded').toEqual(STILL);

      const mitten = await pfeile(page);
      const anteil = await zeigen(page);
      expect(
        [anteil.zeichnung, anteil.pfeile],
        `drawing and arrows in view, centred at 320 px (${anteilText(anteil)})`,
      ).toEqual([1, 1]);
      await page.clock.runFor(LAUF);
      const lauf = await bilder(page);
      laufPruefen(
        lauf,
        [0, 1, 2],
        mitten,
        `full run at 320 px, ${anteilText(anteil)}`,
        (await gezeichnet(page)).bereiche,
      );
      expect(lauf[0].stern, 'the light starts left of the first arrow').toBeLessThan(mitten[0]);
      await page.clock.runFor(1000);
      expect(await bilder(page), 'frames after the full run').toEqual([]);

      const funde: Record<number, unknown> = {};
      const breiten = [320, 360, 390, 1024];
      for (const breite of breiten) {
        await page.setViewportSize({ width: breite, height: HOEHE });
        // textTreffer brings the set to the middle of the viewport first, so the thirds are measured in view after it.
        const { punkte, fremd } = await textTreffer(page);
        spaltenPruefen(await spalten(page), `${breite} px`, breite >= 1024);
        const drittel = await treffer(page);
        const lage = await page.evaluate(seitenlage, { rahmen: 'section.dein-set' });
        funde[breite] = {
          gemessen: punkte.flat().map((n) => n >= 60),
          fremd,
          drittel,
          // The groups of sparks keep their lines where the last frame left them, at opacity 0 (seitenlage does not
          // look at opacity): left out here, laufPruefen checks every spark that shows in every frame.
          ueberRand: lage.rahmen.map((r) => r.ueberRand.filter((f) => !FUNKEN_GRUPPE.test(f))),
          seitlich: lage.scrollWidth - lage.viewport,
        };
      }
      expect(
        funde,
        'per width: points measured on word and question of each link (at least 60 each), those opening another link or none, the link in each third of the drawing, what reaches past the inner edge of the section, sideways scrolling (px)',
      ).toEqual(
        Object.fromEntries(
          breiten.map((b) => [
            b,
            {
              gemessen: Array(6).fill(true),
              fremd: [],
              drittel: [0, 1, 2].map((i) => Array(9).fill(i)),
              ueberRand: [[]],
              seitlich: 0,
            },
          ]),
        ),
      );
      await page.clock.runFor(2000);
      expect(await bilder(page), 'frames after resizing and scrolling the set into view again').toEqual([]);
      expect(fehler, 'errors').toEqual([]);
    });
  },
);

test.describe('"Your ferro rod set" on the English start page on a touch screen', EIN_PROJEKT.en, () => {
  test.use({ hasTouch: true });

  test('each link opens its target in the same tab at the first tap', async ({ page, baseURL }) => {
    const fehler = fehlerAufzeichnen(page);
    await page.goto(START_EN);
    const ziele = await page.locator(LINKS).evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
    expect(ziele, 'targets').toHaveLength(3);
    for (const [i, ziel] of ziele.entries()) {
      if (page.url() !== new URL(START_EN, baseURL).href) await page.goto(START_EN);
      await page.locator(LINKS).nth(i).tap({ timeout: 10_000 });
      await expect(page, `tap on link ${i + 1}`).toHaveURL(ziel);
      const anker = decodeURIComponent(new URL(ziel).hash.slice(1));
      if (anker)
        await expect(page.locator(`[id="${anker}"]`), `tap on link ${i + 1}: #${anker} in view`).toBeInViewport();
      else {
        await expect(page.locator('h1'), `tap on link ${i + 1}: the top of the page, its H1 in view`).toBeInViewport();
        expect(await page.evaluate(() => window.scrollY), `tap on link ${i + 1}: not scrolled`).toBe(0);
      }
      expect(page.context().pages(), `tap on link ${i + 1}: tabs`).toHaveLength(1);
    }
    // control: the striker link to the start of its article (operator, 30 December 2026), the cord link to its article,
    // both without an anchor; the rod link with one
    expect(
      [ziele[0], ziele[1]].map((z) => [new URL(z).pathname.replace(/^.*\/en\/blog\//, ''), new URL(z).hash]),
    ).toEqual([
      ['buying-a-striker/', ''],
      ['paracord-or-shock-cord/', ''],
    ]);
    expect(new URL(ziele[2]).hash).not.toBe('');
    expect(fehler, 'errors').toEqual([]);
  });
});
