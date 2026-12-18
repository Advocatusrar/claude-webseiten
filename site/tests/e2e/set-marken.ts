// The marks "Für Kinder geeignet" / "Für Linkshänder geeignet" on the cards of the sets (ul.set-marken in
// Messdaten.astro), as laid out: side by side, and one under the other only where they do not fit (operator's decision 1
// of 18 December 2026; site/CLAUDE.md, "Vergleichstest: Set-Karten"). Used by messdaten.spec.ts (390 and 1280 px in the
// page font; 360 px in the fonts of phones, where every card has its two marks side by side, German and English;
// DejaVu Sans at 360 and 320 px) and tabellen-schriftgroesse.spec.ts (320 and 360 px at twice the size).
import { expect } from '@playwright/test';

type Kasten = { links: number; rechts: number; oben: number; unten: number };

/**
 * The marks of every card that has some, as laid out: per card its id, the content box of its list of marks, the gap
 * between two marks and each mark with its text, its box and the width it would take on one line (its max-content
 * width, measured on a hidden copy out of the flow of the list, which has the styles of a mark and is removed right
 * away). Runs in the page.
 */
export function markenLage() {
  const kasten = (r: DOMRect): Kasten => ({ links: r.left, rechts: r.right, oben: r.top, unten: r.bottom });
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
      return {
        text: (marke.textContent ?? '').replace(/\s+/g, ' ').trim(),
        kasten: kasten(marke.getBoundingClientRect()),
        einzeilig,
      };
    });
    return [{ id: karte.id, liste: innen, abstand: parseFloat(stil.columnGap) || 0, marken }];
  });
}
export type Markenlage = ReturnType<typeof markenLage>;

/** a on the same line as b (the boxes overlap vertically). */
const gleicheZeile = (a: Kasten, b: Kasten) => Math.min(a.unten, b.unten) - Math.max(a.oben, b.oben) > 0;
/** The boxes overlap (with an area, not only at an edge). */
const ueberlappen = (a: Kasten, b: Kasten) =>
  Math.min(a.rechts, b.rechts) - Math.max(a.links, b.links) > 0.5 &&
  Math.min(a.unten, b.unten) - Math.max(a.oben, b.oben) > 0.5;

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
 * is not, never past the list. Returns per card whether its marks stand side by side (all on one line).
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
  return lage.map((k) => ({
    id: k.id,
    nebeneinander: k.marken.every((m) => gleicheZeile(k.marken[0].kasten, m.kasten)),
  }));
}
