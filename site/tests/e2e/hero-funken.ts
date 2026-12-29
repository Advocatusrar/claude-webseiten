// Shared by the browser tests of the hero sparks (hero-funken.spec.ts, hero-zoom-de.spec.ts, pixel-funken.spec.ts,
// ersatzschriften-funken.spec.ts, zoom-funken-en.spec.ts, hero-klein-de.spec.ts and hero-ohne-anker.spec.ts) and by
// projekt-gleich.spec.ts, which compares both projects in the states those tests use: opening the start pages, the
// measurement of one whole flight of every spark against the text of the hero, the layout without anchor positioning
// (ohneAnker), and the fonts actually used (schriftenDesTexts, also for the stacked tables with a forced font in
// rechner-schriftgroesse.spec.ts, through tabellen.ts, and in tabellen-breite.spec.ts). hero-funken-faecher.spec.ts
// and hero-wortlaut.spec.ts take the boundary of 48rem and the forced fonts from here.
import { expect, type Page, type TestInfo } from '@playwright/test';
import { heroKnoepfe } from './hero-knoepfe';
import type { VERGROESSERUNGEN } from './schriftgroesse';

export const GRAFIK = '.hero .hero-funken';
export const FUNKEN = `${GRAFIK} .funke`;
export const KNOEPFE = '.hero a.knopf';

/**
 * The media query of the wide layout of the start page heroes (global.css, "Wide screens from 48rem"): from there the
 * heading stands one part per line, the sparks spray from the end of its first part and the buttons stand side by
 * side. Below it, the sparks keep the placements of 641 px up and the buttons stand one below the other. The one place
 * the tests name it; pass it into page.evaluate.
 */
export const AB48 = '(min-width: 48rem)';

export type Bewegung = 'reduce' | 'no-preference';

/** Larger type, see schriftgroesse.ts. */
export type Groesser = (typeof VERGROESSERUNGEN)[number];

/** Path of the English start page (the German one is ''). */
export const EN = 'en/';

/**
 * Opens the start page with the given motion preference and, if given, viewport width (height stays), larger type
 * and a font forced on the heading. The German one unless another path is given.
 */
export async function startseite(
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
  if (schrift !== undefined) await page.addStyleTag({ content: aufUeberschrift(schrift) });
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
 * Samples per spark over one period of its animation (progress 0 to 0.999) while the sparks move. A still picture is
 * measured once (vermessen).
 */
export const SCHRITTE = 1000;
/** A spark counts as visible above this opacity (its own times that of everything it sits in). */
export const SICHTBAR_AB = 0.05;

/** A box in viewport pixels. */
export type Kasten = { links: number; oben: number; rechts: number; unten: number };

/**
 * Text below the heading that no visible spark may cross. "absatz": the box of the element as a whole (its full width,
 * not only its text); "zeilen": its text lines (the glyph boxes of its words, joined per line; the white space beside
 * a short line is free); "element": the box of every matching element. Selectors are matched inside the hero.
 */
export type Ziel = { name: string; selector: string; art: 'absatz' | 'zeilen' | 'element' };

/**
 * The card „Dein Feuerstahl-Set“ / "Your ferro rod set" (FunkenSet.astro), in the hero since 29 December 2026: below
 * the subheading, from a hero of 60rem on right of the intro and the buttons (global.css, "The card in the hero"). It is
 * a filled box with a border, so its whole box counts at every width: no spark may run over it.
 */
export const KARTE: Ziel = { name: 'the set', selector: '.dein-set', art: 'element' };

/** Mobile widths: the graphic sits in the heading, so everything below it is kept clear as a whole box. */
export const ZIELE_MOBIL: Ziel[] = [
  { name: 'the subheading', selector: '.hero-unter', art: 'absatz' },
  KARTE,
  { name: 'the intro', selector: '.hero-lead', art: 'absatz' },
  { name: 'the buttons', selector: '.hero-knoepfe', art: 'absatz' },
];

/** Wide screens: the graphic sits beside and behind the text block, so the text lines, the card and the buttons count. */
export const ZIELE_DESKTOP: Ziel[] = [
  { name: 'the subheading', selector: '.hero-unter', art: 'zeilen' },
  KARTE,
  { name: 'the intro', selector: '.hero-lead', art: 'zeilen' },
  { name: 'a button', selector: 'a.knopf', art: 'element' },
];

/** The lowest edge of the card in the hero (see KARTE), in viewport pixels. */
export const karteUnten = (flug: Flug) => Math.max(...flug.ziele[KARTE.name].map((k) => k.unten));

/** One period of every spark, measured against the heading, the text below it, the graphic and the hero as rendered. */
export type Flug = {
  /** Text lines of the heading, top to bottom: the glyph boxes (Range.getClientRects) of its words, joined per line. */
  zeilen: Kasten[];
  ueberschrift: Kasten;
  /** The boxes of every Ziel, by name. */
  ziele: Record<string, Kasten[]>;
  grafik: Kasten;
  hero: Kasten;
  /**
   * The frame of the sparks (.hero-funken-rahmen). From 48rem the sparks may fly anywhere inside it: the graphic in it
   * is not clipped and larger than the frame (global.css, "Wide screens from 48rem").
   */
  rahmen: Kasten;
  /** The first part of the heading, where the sparks start from 48rem (.hero-funken-quelle), if the page has one. */
  quelle: Kasten | null;
  /** Font size of the heading in px. */
  em: number;
  /** The layout from 48rem applies (media query AB48). */
  ab48: boolean;
  /** The page is shown with prefers-reduced-motion: reduce. */
  still: boolean;
  /**
   * Per visible spark the screen position of its head (the origin of the spark's own coordinates): at its first and
   * its last visible sample, and the highest it reaches (smallest y).
   */
  koepfe: { name: string; erster: [number, number]; letzter: [number, number]; hoechster: number }[];
  /** Rendered sparks and how many of their samples were visible. */
  funken: number;
  sichtbareProben: number;
  /** A visible spark, tail included, overlapping a text line of the heading. */
  kreuzungen: string[];
  /** A visible spark, tail included, overlapping the text below the heading (see Ziel). */
  imText: string[];
  /** A visible spark reaching outside the box of the graphic. */
  ausserhalb: string[];
  /** A visible spark reaching more than half a pixel outside the frame of the sparks (rahmen), which does not clip. */
  ausserhalbRahmen: string[];
  /** A visible spark, tail included, overlapping a text line of the heading below its first line. */
  kreuzungenUnten: string[];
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
 * given Ziele), the graphic box and the hero. Still (prefers-reduced-motion: reduce) nothing may animate the graphic
 * (no animation in it or on what carries it, no SMIL animation element in it), or this fails: the steps only set the
 * time of its animations, so without any every step shows the same still picture, and one step measures it whole.
 */
export function vermessen(page: Page, ziele: Ziel[]): Promise<Flug> {
  return page.locator(GRAFIK).evaluate(
    (svg, [alleSchritte, sichtbarAb, zielListe, ab48Abfrage]) => {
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
      const rahmen = kasten((svg.closest('.hero-funken-rahmen') ?? svg).getBoundingClientRect());
      const quelleEl = h1.querySelector('.hero-funken-quelle');
      const quelle = quelleEl ? kasten(quelleEl.getBoundingClientRect()) : null;
      const koepfe = new Map<
        string,
        { name: string; erster: P; letzter: P; hoechster: number; von: number; bis: number }
      >();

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

      // Still, nothing may move the graphic: no animation in it or on anything that carries it (the ones paused
      // below), and no SMIL animation element in it (the steps would not set those). A still picture that moves fails
      // here instead of being measured at one moment. Without them every step would show the same picture, so one
      // step measures it whole.
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (still) {
        const beschreiben = (a: Animation) => {
          const ziel = (a.effect as KeyframeEffect | null)?.target;
          const name = a instanceof CSSAnimation ? a.animationName : a.constructor.name;
          return `${name} on ${ziel?.localName}.${ziel?.getAttribute('class') ?? ''}`;
        };
        const traeger: Animation[] = [];
        for (let e = svg.parentElement; e; e = e.parentElement) traeger.push(...e.getAnimations());
        const smil = new Set(['animate', 'animateMotion', 'animateTransform', 'set']);
        const laufend = [
          ...svg.getAnimations({ subtree: true }).map((a) => `${beschreiben(a)} in the graphic`),
          ...traeger.map((a) => `${beschreiben(a)} around the graphic`),
          ...[...svg.querySelectorAll('*')]
            .filter((el) => smil.has(el.localName))
            .map((el) => `SMIL <${el.localName}> in ${el.parentElement?.getAttribute('class') ?? 'the graphic'}`),
        ];
        if (laufend.length > 0) {
          throw new Error(
            `still picture (prefers-reduced-motion: reduce), yet ${laufend.length} animations: ` +
              `${laufend.slice(0, 5).join(', ')}${laufend.length > 5 ? ', ...' : ''}`,
          );
        }
      }
      const schritte = still ? 1 : alleSchritte;

      // Nothing in the graphic may run on its own while the sparks are stepped.
      for (const a of svg.getAnimations({ subtree: true })) a.pause();
      for (let e = svg.parentElement; e; e = e.parentElement) for (const a of e.getAnimations()) a.pause();

      // The outline of a spark in its own coordinates (finely sampled, straight runs reduced to their ends). It
      // depends only on its geometry: its tag, its attributes other than class, and the geometry properties CSS can
      // set. The sparks share one path, so it is sampled once per geometry (getPointAtLength took about 2 s per call
      // of vermessen when sampled per spark). A length in percent stays unresolved in the key ("10%"); that is enough,
      // since all sparks lie in the one viewport of this SVG, which every percentage refers to.
      const umrisse = new Map<string, P[]>();
      const geometrie = ['d', 'x', 'y', 'width', 'height', 'r', 'rx', 'ry', 'cx', 'cy'];
      const umrissVon = (el: SVGGeometryElement): P[] => {
        const stil = getComputedStyle(el);
        const schluessel = JSON.stringify([
          el.localName,
          [...el.attributes].filter((a) => a.name !== 'class').map((a) => [a.name, a.value]),
          geometrie.map((p) => stil.getPropertyValue(p)),
        ]);
        const bekannt = umrisse.get(schluessel);
        if (bekannt) return bekannt;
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
        umrisse.set(schluessel, umriss);
        return umriss;
      };

      // Per rendered spark: its outline, its animations (on the spark or a wrapper inside the graphic) and the length
      // of one period.
      const daten = [...svg.querySelectorAll<SVGGeometryElement>('.funke')]
        .filter((el) => el.checkVisibility())
        .map((el) => {
          const umriss = umrissVon(el);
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
        rahmen,
        quelle,
        em: parseFloat(getComputedStyle(h1).fontSize),
        ab48: matchMedia(ab48Abfrage).matches,
        still,
        koepfe: [] as { name: string; erster: P; letzter: P; hoechster: number }[],
        funken: daten.length,
        sichtbareProben: 0,
        kreuzungen: [] as string[],
        imText: [] as string[],
        ausserhalb: [] as string[],
        ausserhalbRahmen: [] as string[],
        kreuzungenUnten: [] as string[],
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
          // The entries read once per spark and step, not per point (each read of a DOMMatrix entry calls the browser).
          const [ma, mb, mc, md, me, mf] = [m.a, m.b, m.c, m.d, m.e, m.f];
          const abbilden = ([x, y]: P): P => [ma * x + mc * y + me, mb * x + md * y + mf];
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
          // Ordered by the progress of the spark's own animation (its delay shifts it against the period), or by the
          // sample where it has none.
          const kopf = abbilden([0, 0]);
          const stand = fortschrittFunke ?? fortschritt;
          const bisher = koepfe.get(d.name);
          if (!bisher) {
            koepfe.set(d.name, {
              name: d.name,
              erster: kopf,
              letzter: kopf,
              hoechster: kopf[1],
              von: stand,
              bis: stand,
            });
          } else {
            if (stand < bisher.von) Object.assign(bisher, { erster: kopf, von: stand });
            if (stand > bisher.bis) Object.assign(bisher, { letzter: kopf, bis: stand });
            bisher.hoechster = Math.min(bisher.hoechster, kopf[1]);
          }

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
            if (genau === 0 && i > 0) merke(flug.kreuzungenUnten, `${wo} overlaps line ${i + 1} (${zahlen(z)})`, deck);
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

          const rausRahmen = Math.max(
            rahmen.links - huelle.links,
            rahmen.oben - huelle.oben,
            huelle.rechts - rahmen.rechts,
            huelle.unten - rahmen.unten,
          );
          // The frame does not clip (the graphic in it is larger and overflows): half a pixel beyond its edge is not
          // visible, so it counts only from there.
          if (rausRahmen > 0.5)
            merke(
              flug.ausserhalbRahmen,
              `${wo} reaches ${px(rausRahmen)} px out of the frame (${zahlen(huelle)})`,
              deck,
            );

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
      flug.koepfe = [...koepfe.values()].map(({ name, erster, letzter, hoechster }) => ({
        name,
        erster,
        letzter,
        hoechster,
      }));
      for (const [liste, { anzahl, wo }] of mehr) {
        if (anzahl > liste.length) liste.push(`... ${anzahl} samples in all, the most opaque: ${wo}`);
      }
      return flug;
    },
    [SCHRITTE, SICHTBAR_AB, ziele, AB48] as const,
  );
}

/** The fonts the browser actually used for the heading text (Chromium DevTools protocol). */
export async function schriftDerUeberschrift(page: Page): Promise<string> {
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
 * closest calls, and makes sure there was something to measure. Steps as vermessen: SCHRITTE while the sparks move,
 * one step for the still picture, which must have no animation.
 */
export async function fliegen(page: Page, ziele: Ziel[], info: TestInfo): Promise<Flug & { schrift: string }> {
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

/**
 * Fonts the heading falls back to on other systems (the font list of the page is system-ui, then Roboto, Noto Sans,
 * Helvetica Neue, Arial; on Linux system-ui and sans-serif are often DejaVu Sans, Arial is Liberation Sans) plus Inter
 * (system-ui on the machine these tests were written on). Each is forced on the heading where it is installed.
 */
export const RUECKFALL = ['DejaVu Sans', 'Liberation Sans', 'Roboto', 'Noto Sans', 'Inter'];

/**
 * Fonts hero-wortlaut.spec.ts forces on the heading at mobile widths (MOBIL_KURZ in hero-breiten.ts, imported there as
 * MOBIL), checking that no word is cut off or broken.
 */
export const WORTLAUT_SCHRIFTEN = ['DejaVu Sans', 'Liberation Sans', 'Inter'];

/**
 * The style that forces a font on the heading of the hero, as the checks on mobile widths do (startseite here,
 * hero-wortlaut.spec.ts). Shared with projekt-gleich.spec.ts, which compares both projects with the same style.
 */
export function aufUeberschrift(schrift: string): string {
  return `.hero-titel { font-family: '${schrift}' }`;
}

/**
 * The style that forces a font on all text of the hero at once, the buttons included, as the checks on wide screens do
 * (ersatzschriften-funken.spec.ts). Shared with projekt-gleich.spec.ts like aufUeberschrift.
 */
export function aufHeroText(schrift: string): string {
  return `.hero-inhalt, .hero-inhalt * { font-family: '${schrift}' !important }`;
}

/** The lowest edge of the buttons of the hero (the bottom of the text block), in viewport pixels. */
export const knopfUnten = (flug: Flug) => Math.max(...flug.ziele['a button'].map((k) => k.unten));

/** Every text of the hero: heading, subheading, intro and buttons. */
export const HERO_TEXTE = ['.hero h1 .hero-wortlaut', '.hero h1 .hero-akzent', '.hero-unter', '.hero-lead', KNOEPFE];

/**
 * The fonts the browser actually used for the text of every element matching the selectors (Chromium DevTools
 * protocol), by default every text of the hero: heading, subheading, intro and buttons. Each selector has to match.
 */
export async function schriftenDesTexts(page: Page, selektoren: string[] = HERO_TEXTE): Promise<string[]> {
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

/** Opens the English start page, as startseite does the German one. */
export function englisch(page: Page, bewegung: Bewegung, breite?: number, groesser?: Groesser, schrift?: string) {
  return startseite(page, bewegung, breite, groesser, schrift, EN);
}

/**
 * Control: the English hero shows a button for each German article of the hero buttons that has a published English
 * translation (see hero-knoepfe.ts), in their order, each with its text, its class and the path of the translation,
 * and no other button. So the spark checks measure the hero with the buttons the page is meant to have.
 */
export async function englischeKnoepfe(page: Page) {
  expect(await page.evaluate(() => document.documentElement.lang), 'lang of the page').toMatch(/^en(?:-|$)/);
  const start = page.url();
  expect(start.endsWith(EN), `address of the English start page: ${start}`).toBe(true);
  const basis = start.slice(0, -EN.length);
  const { da } = heroKnoepfe('en');
  const knoepfe = await page.locator(KNOEPFE).evaluateAll((alle) =>
    alle.map((a) => ({
      text: (a.textContent ?? '').replace(/\s+/g, ' ').trim(),
      klasse: a.getAttribute('class'),
      ziel: (a as HTMLAnchorElement).href,
    })),
  );
  expect(knoepfe, 'buttons in the English hero').toEqual(
    da.map((k) => ({ text: k.text, klasse: k.klasse, ziel: new URL(k.pfad, basis).href })),
  );
}

/**
 * Whether a viewport of this width has the layout from 48rem (global.css, "Wide screens from 48rem", AB48): 768 px at
 * the default size and with a root font size of 150 % (media queries keep 16 px per rem), 1152 px with a browser font
 * size of 24 px. The tests check it against the page (Flug.ab48), so a boundary that moves shows up.
 */
export function ab48(breite: number, groesser?: Groesser): boolean {
  const rem = groesser?.name.startsWith('browser font size') ? groesser.wurzel : 16;
  return breite >= 48 * rem;
}

/** Sparks below 48rem (the funke-zusatz ones are off there) and from 48rem (global.css, "Wide screens from 48rem"). */
export const FUNKEN_UNTER48 = 36;
export const FUNKEN_AB48 = 72;
/** From 48rem: the deep sparks b57 to b72, which fall to the height of the subheading, ... */
export const FUNKEN_TIEF = 16;
/** ... are shown only where the frame of the sparks is at least this wide (em of the heading). */
export const TIEF_AB_EM = 9.2;
/**
 * The fan from 48rem: share of the free width the farthest spark reaches, and vertical spread of the ends (em of the
 * heading). Measured on 5e3871e, when that layout started at 64rem (DejaVu Sans and Liberation Sans, 1024 to 1920 px,
 * also with larger type): 0.91 to 0.95 of the free width and 3.5em (56 sparks shown) to 4.2em (72). Measured again on
 * 55d7bb7 from 48rem on, where the frame is narrowest: from 768 to 1023 px in Inter, DejaVu Sans and Liberation Sans on
 * both start pages, with a browser font size of 12, 14 and 15 px at 48rem (576 to 800 px), with a root font size of
 * 150 % at 768 px (frame 5.73em, the narrowest) and 24 px at 1152 px: 56 sparks shown, 0.910 to 0.924 of the free
 * width and 3.51em; 72 at 1280 and 1920 px: 0.947 to 0.953 and 4.18em. The limits lie 12 % below the smallest share
 * (0.8 against 0.910) and 15 % below the smallest spread (3em against 3.51em), so a fan that shrinks markedly (narrower
 * or flatter as a whole) fails. The spread does not depend on the width (the drops are in em of the heading), the share
 * hardly.
 */
export const FAECHER_WEITE = 0.8;
/** From 48rem: how far a spark head may rise above the top edge of the first line of the heading (em, see bogenPruefen). */
export const HOCH_TOLERANZ_EM = 0.1;
export const FAECHER_HOEHE_EM = 3;
/** Height of the frame of the sparks from 48rem, in em of the heading. */
export const RAHMEN_HOEHE_EM = 5.35;
/** Class of a deep spark (f57 to f72). */
export const TIEF = /\bf(5[7-9]|6\d|7[0-2])\b/;

/**
 * Sparks that should be seen (moving: at some moment of the cycle; still: in the picture): 36 below 48rem; from 48rem
 * 72, less the 16 deep ones where the frame is narrower than 9.2em.
 */
export function sollFunken(istAb48: boolean, rahmen: Kasten, em: number) {
  if (!istAb48) return { anzahl: FUNKEN_UNTER48, tief: 0, grund: 'below 48rem' };
  const breiteEm = (rahmen.rechts - rahmen.links) / em;
  const tiefDa = breiteEm >= TIEF_AB_EM;
  return {
    anzahl: tiefDa ? FUNKEN_AB48 : FUNKEN_AB48 - FUNKEN_TIEF,
    tief: tiefDa ? FUNKEN_TIEF : 0,
    grund: `frame ${breiteEm.toFixed(3)}em wide, deep sparks from ${TIEF_AB_EM}em`,
  };
}

/** sollFunken for the page as it is, read from the layout (frame width, font size of the heading). */
export async function sollFunkenAufSeite(page: Page) {
  const lage = await page.locator(GRAFIK).evaluate((svg, ab48Abfrage) => {
    const r = (svg.closest('.hero-funken-rahmen') ?? svg).getBoundingClientRect();
    return {
      ab48: matchMedia(ab48Abfrage).matches,
      rahmen: { links: r.left, oben: r.top, rechts: r.right, unten: r.bottom },
      em: parseFloat(getComputedStyle(svg.closest('.hero')!.querySelector('h1')!).fontSize),
    };
  }, AB48);
  return sollFunken(lage.ab48, lage.rahmen, lage.em);
}

/**
 * Wide screens from 48rem: the sparks spray from the end of the first part of the heading (.hero-funken-quelle) and
 * fall in a wide arc to the lower right, behind the text. All 72 are rendered and, moving or still, seen (sollFunken):
 * the 16 deep ones only where the frame is at least 9.2em wide; the frame is 5.35em tall. Moving or still, no visible spark, tail included, leaves its
 * frame (.hero-funken-rahmen), crosses a line of the heading below the first, the subheading, the intro or a button,
 * or is cut off by the edge of the hero; the frame starts at the end of the first part, so the first line is touched
 * only there. Moving, every spark first shows up at the end of the first part, ends to the right of and below where
 * it started, most of them rise first (an arc), and the farthest reach well past the right end of the heading.
 */
export function bogenPruefen(flug: Flug & { schrift: string }, vorsatz = '') {
  const text = `${vorsatz}font ${flug.schrift}; frame ${JSON.stringify(flug.rahmen)}; first part ${JSON.stringify(flug.quelle)}; hero ${JSON.stringify(flug.hero)}`;
  expect(flug.ab48, `${text}: layout from 48rem`).toBe(true);
  expect(flug.quelle, `${text}: first part of the heading (.hero-funken-quelle)`).not.toBeNull();
  expect(flug.funken, `${text}: rendered sparks`).toBe(FUNKEN_AB48);
  const q = flug.quelle!;
  const em = flug.em;
  // The frame is 5.35em tall (em of the heading): it reaches down to the height of the subheading.
  expect
    .soft(flug.rahmen.unten - flug.rahmen.oben, `${text}: height of the frame (${RAHMEN_HOEHE_EM}em of ${em} px)`)
    .toBeCloseTo(RAHMEN_HOEHE_EM * em, 0);
  // The frame starts at the end of the first part (at most half an em before it) and lies beside the heading.
  expect
    .soft(flug.rahmen.links, `${text}: frame starts at the end of the first part`)
    .toBeGreaterThanOrEqual(q.rechts - 0.5 * em);
  expect.soft(flug.rahmen.links, `${text}: frame starts at the end of the first part`).toBeLessThanOrEqual(q.rechts);
  expect.soft(flug.kreuzungenUnten, `${text}; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
  expect.soft(flug.imText, `${text}; targets ${JSON.stringify(flug.ziele)}`).toEqual([]);
  expect.soft(flug.ausserhalbHero, text).toEqual([]);
  expect.soft(flug.ausserhalbRahmen, text).toEqual([]);
  // Moving and still: all 72 sparks, the 16 deep ones (b57 to b72) only from a frame width of 9.2em.
  const soll = sollFunken(flug.ab48, flug.rahmen, em);
  const tiefe = flug.koepfe.filter((k) => TIEF.test(k.name)).length;
  expect(flug.koepfe, `${text}: visible sparks (${soll.grund})`).toHaveLength(soll.anzahl);
  expect(tiefe, `${text}: visible deep sparks f57 to f72 (${soll.grund})`).toBe(soll.tief);
  if (flug.still) return;

  const punkt = ([x, y]: [number, number]) => `${x.toFixed(1)},${y.toFixed(1)}`;
  // Every spark shows up at the end of the first part: within 0.3em of its right end, at the height of its line.
  const fernVomStart = flug.koepfe
    .filter((k) => Math.abs(k.erster[0] - q.rechts) > 0.3 * em || k.erster[1] < q.oben || k.erster[1] > q.unten)
    .map((k) => `${k.name} first seen at ${punkt(k.erster)}`);
  expect.soft(fernVomStart, `${text}: sparks that do not start at the end of the first part`).toEqual([]);
  // A flat jet, no rocket (operator's decision on the flatter angles of 5e3871e): no head rises more than
  // HOCH_TOLERANZ_EM above the top edge of the first line of the heading (its text box, which still holds some line
  // spacing above the letters), so the climb after the start stays slight; and most sparks end below their start.
  // The approved jet climbs 0.043em above that edge (about 3 px at 84 px type), which does not read as shooting up.
  const ersteZeile = flug.zeilen[0];
  const zuHoch = flug.koepfe
    .filter((k) => k.hoechster < ersteZeile.oben - HOCH_TOLERANZ_EM * em)
    .map((k) => `${k.name} rises to ${k.hoechster.toFixed(1)} (start ${punkt(k.erster)})`);
  expect
    .soft(
      zuHoch,
      `${text}: sparks rising over ${HOCH_TOLERANZ_EM}em above the first line (top ${ersteZeile.oben.toFixed(1)} px)`,
    )
    .toEqual([]);
  const fallen = flug.koepfe.filter((k) => k.letzter[1] > k.erster[1]).length;
  expect.soft(fallen, `${text}: sparks ending below their start`).toBeGreaterThan(flug.koepfe.length / 2);
  // To the right: each spark ends right of where it started.
  const nichtRechts = flug.koepfe
    .filter((k) => k.letzter[0] <= k.erster[0])
    .map((k) => `${k.name} from ${punkt(k.erster)} to ${punkt(k.letzter)}`);
  expect.soft(nichtRechts, `${text}: sparks not ending right of their start`).toEqual([]);
  // A wide fan as a whole: the farthest sparks reach at least FAECHER_WEITE of the free width (right of the first
  // part to the frame edge), and the ends spread over at least FAECHER_HOEHE_EM vertically.
  const weite = flug.rahmen.rechts - q.rechts;
  const weiteste = Math.max(...flug.koepfe.map((k) => k.letzter[0] - k.erster[0]));
  expect
    .soft(weiteste, `${text}: farthest spark ${weiteste.toFixed(1)} px of free width ${weite.toFixed(1)} px`)
    .toBeGreaterThanOrEqual(FAECHER_WEITE * weite);
  const enden = flug.koepfe.map((k) => k.letzter[1]);
  const streuung = (Math.max(...enden) - Math.min(...enden)) / em;
  expect.soft(streuung, `${text}: vertical spread of the ends in em`).toBeGreaterThanOrEqual(FAECHER_HOEHE_EM);
  // Wide: the farthest end at least 1em right of the widest line of the heading.
  const zeilenRechts = Math.max(...flug.zeilen.map((z) => z.rechts));
  const weitester = Math.max(...flug.koepfe.map((k) => k.letzter[0]));
  expect
    .soft(
      weitester,
      `${text}: farthest spark ends ${weitester.toFixed(1)} px, heading ends ${zeilenRechts.toFixed(1)} px`,
    )
    .toBeGreaterThanOrEqual(zeilenRechts + em);
}

/** Wide hero: every spark remains outside text, buttons and the graphic edge (from 48rem: bogenPruefen). */
export function breitMitKnopf(flug: Flug & { schrift: string }, vorsatz = '') {
  if (flug.ab48) return bogenPruefen(flug, vorsatz);
  const text = `${vorsatz}font ${flug.schrift}; graphic ${JSON.stringify(flug.grafik)}; hero ${JSON.stringify(flug.hero)}`;
  expect.soft(flug.kreuzungen, `${text}; lines ${JSON.stringify(flug.zeilen)}`).toEqual([]);
  expect.soft(flug.imText, `${text}; targets ${JSON.stringify(flug.ziele)}`).toEqual([]);
  expect.soft(flug.ausserhalbHero, text).toEqual([]);
  expect.soft(flug.ausserhalb, text).toEqual([]);
  expect
    .soft(flug.hoechste.oben, `${text}; lowest button edge ${knopfUnten(flug).toFixed(1)} px`)
    .toBeGreaterThanOrEqual(knopfUnten(flug));
}

/** Control for larger type on wide screens: the type is larger, and the hero has its wide-screen layout. */
export async function grossUndBreit(page: Page) {
  const lage = await page.locator(GRAFIK).evaluate((svg) => ({
    wurzel: parseFloat(getComputedStyle(document.documentElement).fontSize),
    position: getComputedStyle(svg).position,
    schmal: matchMedia('(max-width: 40rem)').matches,
  }));
  // The graphic is positioned, not a float in the heading.
  expect(lage, 'larger type and the wide-screen layout').toEqual({ wurzel: 24, position: 'absolute', schmal: false });
}

/**
 * Browsers without CSS anchor positioning: Chrome and Edge before 125, Firefox before 147, Safari before 26, Samsung
 * Internet before 27 (caniuse, css-anchor-positioning, retrieved 7 December 2026). The one place the tests name them.
 */
export const OHNE_ANKER_BROWSER =
  'Chrome and Edge before 125, Firefox before 147, Safari before 26, Samsung Internet before 27';

/** What ohneAnkerpositionierung deleted from the style sheets and what it could not lay out as there. */
export type OhneAnkerErgebnis = {
  /** Conditions of the @supports blocks deleted, white space normalised ("(top: anchor(--a top))"). */
  bedingungen: string[];
  /** Declarations deleted outside them, as "selector { property: value }". */
  deklarationen: string[];
  /** At-rules deleted (@position-try). */
  regeln: string[];
  /**
   * What deleting cannot turn into the layout of such a browser: an @supports block that asks for anchor positioning
   * with "not" or "or" (such a browser may apply it), a custom property and a style attribute that use it (there the
   * property would be invalid when used, not left out).
   */
  unklar: string[];
};

/**
 * Lays the page out as a browser without CSS anchor positioning would (OHNE_ANKER_BROWSER), and waits for the layout.
 * Chromium has it, and no switch turns it off (--disable-blink-features=CSSAnchorPositioning changed nothing in
 * Chromium 158), so this edits the style sheets of the page (CSSOM), at any depth, as such a browser reads them:
 * - an @supports block whose condition asks for anchor positioning (anchor(), anchor-size(), anchor-center,
 *   anchor-name, anchor-scope, position-anchor, position-area, inset-area, position-try, position-visibility) is
 *   false there and is deleted, unless the condition has "not" or "or" (then it is left and reported as unklar);
 * - a declaration of one of those properties, or with one of those functions or anchor-center in its value, is
 *   unknown or invalid there and is deleted (the cascade then falls back as there);
 * - an @position-try rule is unknown there and is deleted.
 * So from 48rem the hero keeps the placements below 48rem (global.css, "Wide screens from 48rem").
 */
export async function ohneAnkerpositionierung(page: Page): Promise<OhneAnkerErgebnis> {
  return page.evaluate(async () => {
    const merkmal =
      /\banchor(?:-size)?\(|\b(?:anchor-(?:center|name|scope)|position-(?:anchor|area|try|visibility)|inset-area)\b/;
    const eigenschaft =
      /^(?:anchor-name|anchor-scope|position-anchor|position-area|inset-area|position-try(?:-[a-z]+)?|position-visibility)$/;
    const wert = /\banchor(?:-size)?\(|\banchor-center\b/;
    const ergebnis = {
      bedingungen: [] as string[],
      deklarationen: [] as string[],
      regeln: [] as string[],
      unklar: [] as string[],
    };
    const deklarationen = (stil: CSSStyleDeclaration, wo: string) => {
      for (const name of Array.from(stil)) {
        const inhalt = stil.getPropertyValue(name).trim();
        if (name.startsWith('--')) {
          if (merkmal.test(inhalt)) ergebnis.unklar.push(`${wo} { ${name}: ${inhalt} }`);
        } else if (eigenschaft.test(name) || wert.test(inhalt)) {
          ergebnis.deklarationen.push(`${wo} { ${name}: ${inhalt} }`);
          stil.removeProperty(name);
        }
      }
    };
    const durchgehen = (regeln: CSSRuleList, halter: CSSStyleSheet | CSSGroupingRule) => {
      for (let i = regeln.length - 1; i >= 0; i--) {
        const regel = regeln[i];
        if (regel instanceof CSSSupportsRule && merkmal.test(regel.conditionText)) {
          const bedingung = regel.conditionText
            .replace(/\s+/g, ' ')
            .replace(/\s*:\s*/g, ': ')
            .trim();
          if (/\b(?:not|or)\b/.test(bedingung)) {
            ergebnis.unklar.push(`@supports ${bedingung}`);
          } else {
            ergebnis.bedingungen.push(bedingung);
            halter.deleteRule(i);
            continue;
          }
        }
        if (regel.cssText.startsWith('@position-try')) {
          ergebnis.regeln.push(regel.cssText.slice(0, 200));
          halter.deleteRule(i);
          continue;
        }
        // A style rule is a grouping rule too (nesting): its own declarations, then its nested rules.
        if (regel instanceof CSSStyleRule) deklarationen(regel.style, regel.selectorText);
        if (regel instanceof CSSKeyframesRule) {
          for (const bild of regel.cssRules) {
            if (bild instanceof CSSKeyframeRule) deklarationen(bild.style, `@keyframes ${regel.name} ${bild.keyText}`);
          }
        }
        if (regel instanceof CSSGroupingRule) durchgehen(regel.cssRules, regel);
      }
    };
    // A sheet from another origin would throw here instead of being left out unseen (the site loads none).
    for (const blatt of document.styleSheets) durchgehen(blatt.cssRules, blatt);
    for (const el of document.querySelectorAll('[style]')) {
      const stil = el.getAttribute('style') ?? '';
      if (merkmal.test(stil)) ergebnis.unklar.push(`<${el.tagName.toLowerCase()} style="${stil}">`);
    }
    await document.fonts.ready;
    document.body.getBoundingClientRect();
    await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
    return ergebnis;
  });
}

/**
 * What ohneAnkerpositionierung has to delete from the start pages (global.css), sorted: the four blocks of the jet
 * from 48rem ("Wide screens from 48rem": the jet, its motion, its still picture, the buttons side by side) and the
 * block of the graphic on small screens; outside them only the anchor names, which place nothing. A block more or
 * less, or anchor positioning used anywhere else, shows up here first.
 */
export const OHNE_ANKER_ENTFERNT: Omit<OhneAnkerErgebnis, 'unklar'> = {
  bedingungen: [
    '(height: anchor-size(--hero-titel height))',
    '(top: anchor(--hero-funken-quelle top))',
    '(top: anchor(--hero-funken-quelle top))',
    '(top: anchor(--hero-funken-quelle top))',
    '(top: anchor(--hero-funken-quelle top))',
  ],
  deklarationen: [
    '.hero-funken-quelle { anchor-name: --hero-funken-quelle }',
    '.hero-funken-rahmen { anchor-name: --hero-rahmen }',
    '.hero-titel { anchor-name: --hero-titel }',
  ],
  regeln: [],
};

/**
 * ohneAnkerpositionierung on the loaded page, checked: nothing it cannot lay out as there, and it deleted exactly
 * OHNE_ANKER_ENTFERNT. For hero-ohne-anker.spec.ts and projekt-gleich.spec.ts, which compares both projects in that
 * state.
 */
export async function ohneAnker(page: Page): Promise<void> {
  const { unklar, ...entfernt } = await ohneAnkerpositionierung(page);
  expect(unklar, 'anchor positioning that deleting cannot lay out as without it').toEqual([]);
  const sortiert = Object.fromEntries(Object.entries(entfernt).map(([k, liste]) => [k, [...liste].sort()]));
  expect(sortiert, 'deleted from the style sheets as a browser without anchor positioning skips it').toEqual(
    OHNE_ANKER_ENTFERNT,
  );
}

/** A query container among the ancestors of the graphic (computed container-type not normal), see funkenContainer. */
export type Container = {
  /** Its class attribute. */
  klasse: string;
  /** Computed container-type and display. */
  typ: string;
  display: string;
  /** The declarations that place it by anchor positioning (see funkenContainer); empty if none does. */
  anker: string[];
};

/** The query containers of the graphic, the frame and the span between them, see funkenContainer. */
export type FunkenContainer = {
  /** The layout from 48rem (AB48) and small screens (40rem at most) apply. */
  ab48: boolean;
  schmal: boolean;
  /** Every ancestor of the graphic that is a query container (container-type not normal), nearest first. */
  container: Container[];
  /** The frame (.hero-funken-rahmen): its container-type, what places it by anchor positioning, its padding box. */
  rahmen: { typ: string; anker: string[]; innen: Kasten };
  /**
   * The span around the graphic (.hero-funken-feld) inside the frame, null if there is none: display, container-type,
   * position, its computed top, right, bottom and left, how many boxes it has and its box.
   */
  feld: {
    display: string;
    typ: string;
    position: string;
    abstaende: string[];
    kaesten: number;
    kasten: Kasten;
  } | null;
};

/**
 * Where the sparks take their container units and unnamed container queries from (global.css, "Wide screens from
 * 48rem"): WebKit (Safari, and every browser on iOS and iPadOS; seen in WebKitGTK 2.52.6) resolves both against a
 * size of 0 below a query container that is placed by anchor positioning. In the jet from 48rem the frame is placed so;
 * when it was the size container, 100cqw in --ex was 0 there, the sparks fell straight down from the start, and the
 * query on 9.2em hid the deep sparks at every width. Chromium resolves them right either way and paints the same, so
 * the tests check the structure instead: the query containers of the graphic, the frame and the span between them
 * (.hero-funken-feld).
 * Whether an element is placed by anchor positioning cannot be read from its computed style (the computed top and
 * left of a positioned box are pixels), so this reads the style sheets: every declaration of a style rule matching the
 * element whose @media and @supports conditions hold (other conditions, such as @container, count as holding) or of
 * its style attribute, of a property of anchor positioning (position-anchor, position-area, inset-area, position-try)
 * or with anchor() or anchor-size() in its value. anchor-name places nothing and does not count. A rule overridden in
 * the cascade counts too, so the check is on the safe side.
 */
export function funkenContainer(page: Page): Promise<FunkenContainer> {
  return page.locator(GRAFIK).evaluate((svg, ab48Abfrage) => {
    const funktion = /\banchor(?:-size)?\(/;
    const eigenschaft = /^(?:position-anchor|position-area|inset-area|position-try(?:-[a-z]+)?)$/;
    const gilt = (regel: CSSRule) => {
      for (let r = regel.parentRule; r; r = r.parentRule) {
        if (r instanceof CSSMediaRule && !matchMedia(r.media.mediaText).matches) return false;
        if (r instanceof CSSSupportsRule && !CSS.supports(r.conditionText)) return false;
      }
      return true;
    };
    const platzierend = (stil: CSSStyleDeclaration, wo: string) =>
      Array.from(stil)
        .filter((name) => eigenschaft.test(name) || funktion.test(stil.getPropertyValue(name)))
        .map((name) => `${wo} { ${name}: ${stil.getPropertyValue(name).trim()} }`);
    const anker = (el: Element): string[] => {
      const treffer = platzierend((el as HTMLElement | SVGElement).style, 'style attribute');
      const durchgehen = (regeln: CSSRuleList) => {
        for (const regel of regeln) {
          if (regel instanceof CSSStyleRule && el.matches(regel.selectorText) && gilt(regel)) {
            treffer.push(...platzierend(regel.style, regel.selectorText));
          }
          if ('cssRules' in regel) durchgehen((regel as CSSGroupingRule).cssRules);
        }
      };
      for (const blatt of document.styleSheets) durchgehen(blatt.cssRules);
      return treffer;
    };
    const kasten = (r: DOMRect) => ({ links: r.left, oben: r.top, rechts: r.right, unten: r.bottom });

    const container = [];
    for (let el = svg.parentElement; el; el = el.parentElement) {
      const s = getComputedStyle(el);
      if (s.containerType !== 'normal') {
        container.push({ klasse: el.className, typ: s.containerType, display: s.display, anker: anker(el) });
      }
    }
    const rahmen = svg.closest('.hero-funken-rahmen');
    if (!rahmen) throw new Error('no frame of the sparks (.hero-funken-rahmen)');
    const rs = getComputedStyle(rahmen);
    const r = rahmen.getBoundingClientRect();
    const rand = (seite: string) => parseFloat(rs.getPropertyValue(`border-${seite}-width`));
    const feld = svg.parentElement?.closest('.hero-funken-feld');
    const fs = feld && rahmen.contains(feld) ? getComputedStyle(feld) : null;
    return {
      ab48: matchMedia(ab48Abfrage).matches,
      schmal: matchMedia('(max-width: 40rem)').matches,
      container,
      rahmen: {
        typ: rs.containerType,
        anker: anker(rahmen),
        innen: {
          links: r.left + rand('left'),
          oben: r.top + rand('top'),
          rechts: r.right - rand('right'),
          unten: r.bottom - rand('bottom'),
        },
      },
      feld:
        feld && fs
          ? {
              display: fs.display,
              typ: fs.containerType,
              position: fs.position,
              abstaende: [fs.top, fs.right, fs.bottom, fs.left],
              kaesten: feld.getClientRects().length,
              kasten: kasten(feld.getBoundingClientRect()),
            }
          : null,
    };
  }, AB48);
}

/**
 * Checks funkenContainer on the page. In every layout no query container of the graphic is placed by anchor
 * positioning. In the jet from 48rem (strahl): the frame is placed so (control: the style sheets are read) and is no
 * query container itself; the nearest query container of the graphic is the span around it (.hero-funken-feld), a size
 * container shown as a block, absolutely placed with all four offsets 0 and so exactly as large as the frame (its
 * padding box). Elsewhere (below 48rem, and from 48rem without anchor positioning) the span is transparent
 * (display: contents, no box, no container), so the graphic is laid out and queries as without it: against the heading
 * on small screens, against the hero above them.
 */
export function funkenContainerPruefen(lage: FunkenContainer, strahl: boolean, vorsatz: string) {
  const text = `${vorsatz}: query containers of the sparks, nearest first ${JSON.stringify(lage.container)}`;
  expect(lage.feld, `${vorsatz}: span around the graphic (.hero-funken-feld) inside the frame`).not.toBeNull();
  const feld = lage.feld!;
  expect(
    lage.container.filter((c) => c.anker.length > 0),
    `${text}: placed by anchor positioning`,
  ).toEqual([]);
  if (!strahl) {
    expect(
      { display: feld.display, typ: feld.typ, kaesten: feld.kaesten },
      `${vorsatz}: span around the graphic (.hero-funken-feld) is transparent`,
    ).toEqual({ display: 'contents', typ: 'normal', kaesten: 0 });
    expect(lage.container[0]?.klasse, text).toBe(lage.schmal ? 'hero-titel' : 'hero');
    return;
  }
  expect(lage.ab48, `${vorsatz}: layout from 48rem`).toBe(true);
  expect(lage.rahmen.anker.length, `${vorsatz}: control, the frame is placed by anchor positioning`).toBeGreaterThan(0);
  expect(lage.rahmen.typ, `${vorsatz}: container-type of the frame, placed by ${lage.rahmen.anker.join('; ')}`).toBe(
    'normal',
  );
  expect(lage.container[0], text).toEqual({ klasse: 'hero-funken-feld', typ: 'size', display: 'block', anker: [] });
  expect(
    { position: feld.position, abstaende: feld.abstaende },
    `${vorsatz}: the span around the graphic is placed against the frame`,
  ).toEqual({ position: 'absolute', abstaende: ['0px', '0px', '0px', '0px'] });
  for (const seite of ['links', 'oben', 'rechts', 'unten'] as const) {
    expect(
      feld.kasten[seite],
      `${vorsatz}: ${seite} of the span ${JSON.stringify(feld.kasten)}, of the frame ${JSON.stringify(lage.rahmen.innen)}`,
    ).toBeCloseTo(lage.rahmen.innen[seite], 1);
  }
}
