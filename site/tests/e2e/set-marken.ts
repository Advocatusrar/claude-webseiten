// The marks "Für Kinder geeignet" / "Für Linkshänder geeignet" on the cards of the sets (ul.set-marken in
// Messdaten.astro), as laid out: side by side where they fit, one under the other where they do not (operator's decision
// 1 of 18 December 2026; since the release of the ribbons the same day, band C2, they may stand one under the other on
// a phone and on the desktop, and the former rule "side by side at 360 px" is gone; site/CLAUDE.md, "Vergleichstest:
// Set-Karten"). Each mark is a ribbon: a star (decoration, hidden from assistive technology) before its words, white
// bold type at the root font size (1rem) on --forest, the words allowed to wrap inside the ribbon. Used by
// messdaten.spec.ts (390 and 1280 px in the page font, DejaVu Sans at 360 and 320 px; the contrast of the words on the
// ribbon in the light and the dark scheme) and tabellen-schriftgroesse.spec.ts (320 and 360 px at twice the size).
import { expect } from '@playwright/test';

type Kasten = { links: number; rechts: number; oben: number; unten: number };

/**
 * The marks of every card that has some, as laid out: per card its id, the content box of its list of marks, the gap
 * between two marks and each mark with its text, its box and the width it would take on one line (its max-content
 * width, measured on a hidden copy out of the flow of the list, which has the styles of a mark and is removed right
 * away); per mark also the box inside its padding (the ribbon without its padding, which keeps the words clear of the
 * notch at its end) and how far the notch reaches into it (the depth of its clip-path), the box of its star and how
 * many drawings it has, the box of its words (the text of the span), the
 * font size and weight of the words, their colour and the background of the ribbon. With the root font size. Runs in
 * the page.
 */
export function markenLage() {
  const kasten = (r: DOMRect): Kasten => ({ links: r.left, rechts: r.right, oben: r.top, unten: r.bottom });
  const wurzel = parseFloat(getComputedStyle(document.documentElement).fontSize);
  return [...document.querySelectorAll<HTMLElement>('ul.set-karten > li.set-karte')].flatMap((karte) => {
    const liste = karte.querySelector<HTMLElement>('.set-marken');
    if (!liste) return [];
    const stil = getComputedStyle(liste);
    const r = liste.getBoundingClientRect();
    const innen = {
      links: r.left + parseFloat(stil.borderLeftWidth) + parseFloat(stil.paddingLeft),
      rechts: r.right - parseFloat(stil.borderRightWidth) - parseFloat(stil.paddingRight),
      oben: r.top,
      unten: r.bottom,
    };
    const marken = [...liste.querySelectorAll<HTMLElement>(':scope > li')].map((marke) => {
      const kopie = marke.cloneNode(true) as HTMLElement;
      kopie.style.cssText = 'position: absolute; visibility: hidden; width: max-content';
      liste.append(kopie);
      const einzeilig = kopie.getBoundingClientRect().width;
      kopie.remove();
      const m = getComputedStyle(marke);
      const b = marke.getBoundingClientRect();
      const stern = marke.querySelector(':scope > svg.set-marke-stern');
      const span = marke.querySelector<HTMLElement>(':scope > span');
      const worte = document.createRange();
      if (span) worte.selectNodeContents(span);
      const ws = span ? getComputedStyle(span) : null;
      return {
        text: (marke.textContent ?? '').replace(/\s+/g, ' ').trim(),
        kasten: kasten(b),
        einzeilig,
        band: {
          links: b.left + parseFloat(m.paddingLeft),
          rechts: b.right - parseFloat(m.paddingRight),
          oben: b.top + parseFloat(m.paddingTop),
          unten: b.bottom - parseFloat(m.paddingBottom),
        },
        // How far the notch of the end reaches into the ribbon: the depth of the clip-path at its right edge (none: 0).
        kerbe: Math.max(0, ...[...m.clipPath.matchAll(/calc\(100% - ([\d.]+)px\)/g)].map((x) => parseFloat(x[1]))),
        stern: stern ? kasten(stern.getBoundingClientRect()) : null,
        zeichnungen: marke.querySelectorAll('svg, img, picture, canvas').length,
        worte: span ? kasten(worte.getBoundingClientRect()) : null,
        schrift: ws ? { groesse: parseFloat(ws.fontSize), gewicht: Number(ws.fontWeight) } : null,
        farbe: ws?.color ?? '',
        hintergrund: m.backgroundColor,
      };
    });
    return [{ id: karte.id, wurzel, liste: innen, abstand: parseFloat(stil.columnGap) || 0, marken }];
  });
}
export type Markenlage = ReturnType<typeof markenLage>;

/** a on the same line as b (the boxes overlap vertically). */
const gleicheZeile = (a: Kasten, b: Kasten) => Math.min(a.unten, b.unten) - Math.max(a.oben, b.oben) > 0;
/** The boxes overlap (with an area, not only at an edge). */
const ueberlappen = (a: Kasten, b: Kasten) =>
  Math.min(a.rechts, b.rechts) - Math.max(a.links, b.links) > 0.5 &&
  Math.min(a.unten, b.unten) - Math.max(a.oben, b.oben) > 0.5;
/** a inside b, half a pixel allowed. */
const innerhalb = (a: Kasten, b: Kasten) =>
  a.links >= b.links - 0.5 && a.rechts <= b.rechts + 0.5 && a.oben >= b.oben - 0.5 && a.unten <= b.unten + 0.5;

/**
 * Where each mark has to stand, the marks filled into lines as wide as the list (the way a wrapping row lays them
 * out): a mark goes on the line of the one before it if it fits there in its width on one line, else it starts a new
 * line. Per card the marks (from the second on) with whether they belong on the line before.
 */
export function markenZeilen(lage: Markenlage) {
  return lage.map((k) => {
    const breite = k.liste.rechts - k.liste.links;
    let belegt = k.marken[0]?.einzeilig ?? 0;
    const daneben = k.marken.slice(1).map((m) => {
      const passt = belegt + k.abstand + m.einzeilig <= breite + 0.5;
      belegt = passt ? belegt + k.abstand + m.einzeilig : m.einzeilig;
      return passt;
    });
    return { id: k.id, daneben };
  });
}

/**
 * The marks as laid out (soft checks; wann names width, type size and font in messages): each inside its list sideways,
 * no two overlapping, and each beside the one before it (on its line, to its right) exactly where it fits there in its
 * width on one line, else on a line below it: side by side where there is room, one under the other only where there
 * is not, never past the list. Each a ribbon: its star (one drawing, nothing else) and its words inside the ribbon
 * without its padding and the words clear of the notch of its end, so nothing runs past the ribbon or into the notch,
 * also where the words wrap; the
 * star before the words; the words bold (700 or more) at the root font size. Returns per card whether its marks stand
 * side by side (all on one line).
 */
export function pruefeMarken(lage: Markenlage, wann: string): { id: string; nebeneinander: boolean }[] {
  const zeigen = (k: Markenlage[number]) =>
    `${k.id}: ${JSON.stringify({ liste: k.liste, abstand: k.abstand, marken: k.marken })}`;
  expect
    .soft(
      lage
        .filter((k) =>
          k.marken.some((m) => m.kasten.links < k.liste.links - 0.5 || m.kasten.rechts > k.liste.rechts + 0.5),
        )
        .map(zeigen),
      `marks past the side of their list ${wann}`,
    )
    .toEqual([]);
  expect
    .soft(
      lage
        .filter((k) => k.marken.some((m, i) => k.marken.slice(i + 1).some((n) => ueberlappen(m.kasten, n.kasten))))
        .map(zeigen),
      `marks overlapping each other ${wann}`,
    )
    .toEqual([]);
  const soll = markenZeilen(lage);
  const falsch = lage.flatMap((k, j) =>
    k.marken.slice(1).flatMap((m, i) => {
      const vorher = k.marken[i].kasten;
      const daneben = gleicheZeile(vorher, m.kasten) && m.kasten.links >= vorher.rechts - 0.5;
      const darunter = m.kasten.oben >= vorher.unten - 0.5;
      const ok = soll[j].daneben[i] ? daneben : darunter;
      return ok
        ? []
        : [
            `${soll[j].daneben[i] ? 'fits beside, but not beside' : 'does not fit beside, but not below'}: ${zeigen(k)}`,
          ];
    }),
  );
  expect
    .soft(falsch, `marks not side by side where they fit, or not one under the other where not ${wann}`)
    .toEqual([]);
  // The ribbon: the star and the words inside it, clear of its padding (the notch at its end lies in the padding).
  expect
    .soft(
      lage.flatMap((k) =>
        k.marken
          .filter(
            (m) =>
              m.zeichnungen !== 1 ||
              !m.stern ||
              !m.worte ||
              m.stern.rechts - m.stern.links <= 0 ||
              !innerhalb(m.stern, m.band) ||
              !innerhalb(m.worte, m.band) ||
              m.worte.rechts > m.kasten.rechts - m.kerbe + 0.5 ||
              m.stern.rechts > m.worte.links + 0.5,
          )
          .map(
            (m) =>
              `${k.id}: ${JSON.stringify({ text: m.text, kasten: m.kasten, band: m.band, kerbe: m.kerbe, stern: m.stern, worte: m.worte })}`,
          ),
      ),
      `marks whose star or words run past the ribbon or into its notch, or without the star before the words ${wann}`,
    )
    .toEqual([]);
  expect
    .soft(
      lage.flatMap((k) =>
        k.marken
          .filter((m) => !m.schrift || Math.abs(m.schrift.groesse - k.wurzel) > 0.01 || m.schrift.gewicht < 700)
          .map((m) => `${k.id}: ${m.text} ${JSON.stringify({ schrift: m.schrift, wurzel: k.wurzel })}`),
      ),
      `marks not bold at the root font size ${wann}`,
    )
    .toEqual([]);
  return lage.map((k) => ({
    id: k.id,
    nebeneinander: k.marken.every((m) => gleicheZeile(k.marken[0].kasten, m.kasten)),
  }));
}

/** The red, green, blue and alpha of a computed colour ("rgb(…)" or "rgba(…)"), null for anything else. */
function farbwerte(farbe: string): number[] | null {
  const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(farbe);
  if (!m) return null;
  const alpha = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
  return [Number(m[1]), Number(m[2]), Number(m[3]), alpha];
}
/** Relative luminance (WCAG 2) of an sRGB colour. */
const luminanz = ([r, g, b]: number[]) => {
  const k = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * k(r) + 0.7152 * k(g) + 0.0722 * k(b);
};
/** Contrast ratio (WCAG 2) of two colours. */
export const kontrast = (a: number[], b: number[]) => {
  const [hell, dunkel] = [luminanz(a), luminanz(b)].sort((x, y) => y - x);
  return (hell + 0.05) / (dunkel + 0.05);
};

/**
 * The words of every mark against its ribbon (soft checks; wann names the colour scheme): both opaque colours, the
 * contrast at least 4.5:1 (WCAG 1.4.3 for text of normal size). Returns the contrasts found, rounded, for an annotation.
 */
export function pruefeMarkenKontrast(lage: Markenlage, wann: string): string[] {
  const marken = lage.flatMap((k) => k.marken.map((m) => ({ id: k.id, ...m })));
  expect(marken.length, `marks measured ${wann} (control)`).toBeGreaterThan(0);
  const werte = marken.map((m) => {
    const [text, band] = [farbwerte(m.farbe), farbwerte(m.hintergrund)];
    return { ...m, verhaeltnis: text && band && text[3] === 1 && band[3] === 1 ? kontrast(text, band) : 0 };
  });
  expect
    .soft(
      werte
        .filter((m) => m.verhaeltnis < 4.5)
        .map((m) => `${m.id}: ${m.text} ${m.farbe} on ${m.hintergrund} (${m.verhaeltnis.toFixed(2)}:1)`),
      `marks whose words have less than 4.5:1 against their ribbon ${wann}`,
    )
    .toEqual([]);
  return [...new Set(werte.map((m) => `${m.farbe} on ${m.hintergrund} ${m.verhaeltnis.toFixed(2)}:1`))];
}
