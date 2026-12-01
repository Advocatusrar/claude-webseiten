// Line breaks, shared by the browser tests for larger type (nav-schriftgroesse.spec.ts and
// rechner-schriftgroesse.spec.ts): words broken across lines inside an element, characters outside it, and boxes
// grouped into rows. Because of body { overflow-wrap: break-word } a word can break inside its box without making
// scrollWidth larger than clientWidth, so the lines of every word are read from the boxes of its characters
// (Range.getClientRects()).

/** A break inside a word. */
export type Bruch = {
  /** The whole word, with soft hyphens if it has any. */
  wort: string;
  /** The characters of the word before the break. */
  vorn: string;
  /** A hyphen is visible at the break: one in the text (hyphen-minus, hyphen, soft hyphen) or one the browser draws. */
  bindestrich: boolean;
};

export type Umbruch = {
  /** Text of the element, trimmed. */
  text: string;
  /** Computed value of hyphens of the element, for messages. */
  hyphens: string;
  /** Every break inside a word, with or without a hyphen; breaks between words are not listed. */
  brueche: Bruch[];
  /** Characters outside the element's box or the viewport. */
  raus: string[];
};

/**
 * Breaks inside the words of each element and its characters outside the element's box or the viewport, for all text
 * nodes in reading order. Words are separated by white space. Runs in the page: pass it to locator.evaluateAll(), so
 * it must not use anything defined outside its own body.
 */
export function umbrueche(elemente: Element[]): Umbruch[] {
  const viewport = document.documentElement.clientWidth;
  // A hyphen in the text: hyphen-minus, hyphen, soft hyphen.
  const BINDESTRICHE = /[\u002d\u2010\u00ad]/;
  const mitte = (k: DOMRect) => k.top + k.height / 2;
  return elemente.map((el) => {
    const r = el.getBoundingClientRect();
    // Characters of the element in reading order, across text nodes, with their boxes of non-zero width (an unbroken
    // soft hyphen has none). Chromium reports the hyphen it draws at a break (soft hyphen or hyphens: auto) as an
    // extra box of the characters on either side, so the character that starts the next line then also has a box on
    // the line before; a break by overflow-wrap draws no hyphen and gives no such box. The last box of a character is
    // the one on the line it belongs to (or the drawn hyphen right after it on the same line).
    const zeichen: { z: string; k: DOMRect[] }[] = [];
    const gang = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let knoten = gang.nextNode() as Text | null; knoten; knoten = gang.nextNode() as Text | null) {
      let i = 0;
      for (const z of knoten.data) {
        const bereich = document.createRange();
        bereich.setStart(knoten, i);
        bereich.setEnd(knoten, i + z.length);
        zeichen.push({ z, k: [...bereich.getClientRects()].filter((b) => b.width > 0) });
        i += z.length;
      }
    }
    // Line of each visible character: a new line starts when a character sits more than half a box lower.
    const zeilen: (number | undefined)[] = [];
    let zeile = 0;
    let vorher: DOMRect | undefined;
    for (const { k } of zeichen) {
      const eigen = k.at(-1);
      if (!eigen) {
        zeilen.push(undefined);
        continue;
      }
      if (vorher && mitte(eigen) - mitte(vorher) > vorher.height / 2) zeile++;
      zeilen.push(zeile);
      vorher = eigen;
    }
    const brueche: { wort: string; vorn: string; bindestrich: boolean }[] = [];
    const raus: string[] = [];
    let wortAnfang = 0;
    for (let i = 0; i <= zeichen.length; i++) {
      if (i < zeichen.length && !/\s/.test(zeichen[i].z)) continue;
      const wort = zeichen.slice(wortAnfang, i);
      const wortZeilen = zeilen.slice(wortAnfang, i);
      const text = wort.map((w) => w.z).join('');
      let letztes = -1;
      for (let j = 0; j < wort.length; j++) {
        if (wortZeilen[j] === undefined) continue;
        if (letztes >= 0 && wortZeilen[j]! > wortZeilen[letztes]!) {
          const imText = BINDESTRICHE.test(
            wort
              .slice(letztes, j)
              .map((w) => w.z)
              .join(''),
          );
          const eigen = wort[j].k.at(-1)!;
          const gezeichnet = wort[j].k.some((b) => mitte(eigen) - mitte(b) > eigen.height / 2);
          const vorn = wort
            .slice(0, letztes + 1)
            .map((w) => w.z)
            .join('');
          brueche.push({ wort: text, vorn, bindestrich: imText || gezeichnet });
        }
        letztes = j;
      }
      for (const { z, k } of wort) {
        for (const b of k) {
          if (b.left < Math.max(r.left, 0) - 0.5 || b.right > Math.min(r.right, viewport) + 0.5) {
            raus.push(
              `"${z}" of "${text}" ${b.left.toFixed(1)} to ${b.right.toFixed(1)} px, box ${r.left.toFixed(1)} to ${r.right.toFixed(1)} px, viewport ${viewport} px`,
            );
          }
        }
      }
      wortAnfang = i + 1;
    }
    return { text: (el.textContent ?? '').trim(), hyphens: getComputedStyle(el).hyphens, brueche, raus };
  });
}

/** Texts of boxes grouped into rows by their top edge (within 2 px), rows from top to bottom. */
export function reihen(kaesten: { text: string; oben: number }[]): string[][] {
  const nachOben = new Map<number, string[]>();
  for (const k of kaesten) {
    const oben = [...nachOben.keys()].find((o) => Math.abs(o - k.oben) < 2) ?? k.oben;
    nachOben.set(oben, [...(nachOben.get(oben) ?? []), k.text]);
  }
  return [...nachOben.entries()].sort(([a], [b]) => a - b).map(([, texte]) => texte);
}
