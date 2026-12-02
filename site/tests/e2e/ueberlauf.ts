// Reflow of a whole page, for the browser tests for larger type (schriftgroesse-alle-seiten.spec.ts and
// rechner-schriftgroesse.spec.ts): how far the page scrolls sideways, visible elements and characters outside the
// viewport, characters cut off by an ancestor that clips its overflow, and the horizontal scroll areas; on request also
// per frame (an element such as a calculator box) what reaches past its inner edge. Breaks inside words are not looked
// at (umbruch.ts does that for the controls); in running text a long compound may break anywhere.
//
// What counts:
// - Visible: rendered with a box (width and height above 0) and visibility: visible. Opacity does not count, as the
//   sections fade in with the scroll position (.einblenden). Only the part not clipped by an ancestor counts.
// - Visually hidden on purpose: an element clipped to nothing by clip: rect() (.sr-only, the thead of a stacked table,
//   global.css). Nothing of it is painted, so it and everything in it is left out.
// - Clipping ancestors: overflow hidden or clip (each axis by itself, at the padding box, overflow: clip plus its
//   overflow-clip-margin) and clip-path (at the border box; the shape inside it, e.g. the slant of .hero, is not
//   measured). html and body pass their overflow to the viewport and do not count. An absolutely positioned element
//   is only clipped by its containing block and the ancestors of it, a fixed one only by an ancestor that contains
//   fixed boxes (transform, filter, containment); the same holds for the scroll areas below.
// - Horizontal scroll areas: overflow-x auto or scroll. Their contents may scroll sideways, so whatever is inside is
//   not checked against the viewport; the area itself is. An area that really scrolls must be in the tab order
//   (tabindex="0" in the site, see .tabelle-scroll), so it can be scrolled by keyboard.
// - Characters: one box per character (Range.getClientRects()), white space left out (a space hanging at the end of a
//   line may stick out without being visible). The boxes of whole lines are measured first, characters only where a
//   line reaches outside.
// - Frames (optional, a selector): every element matching it. What is inside has to keep to its inner edge (inside
//   border and padding), sideways: the whole box of every element with a width and every line of text, whether
//   visible or clipped by an ancestor (a box that needs more room than its frame gives is a fault even if something
//   clips it), except what is visually hidden on purpose (as above) and the contents of a horizontal scroll area inside
//   the frame (the area itself counts). The whole box of the frame itself has to stay inside the viewport. The findings
//   of the whole page that lie inside a frame and the scroll areas inside it are listed per frame as well.

export type Scrollbereich = {
  /** Tag, id, class and start of the text. */
  name: string;
  /** scrollWidth minus clientWidth in px: above 0 if the area really scrolls. */
  ueberstand: number;
  /** In the tab order (tabIndex 0 or more) and focus() puts the focus on it. */
  fokussierbar: boolean;
};

export type Rahmenlage = {
  /** Tag, id, class and start of the text of the frame. */
  name: string;
  /** Its data attributes (dataset). */
  daten: Record<string, string>;
  /** Boxes and lines of text inside the frame past its inner edge, and the frame itself past the viewport. */
  ueberRand: string[];
  /** The findings of ausserhalb and abgeschnitten (below) inside the frame, the frame itself included. */
  ausserhalb: string[];
  abgeschnitten: string[];
  /** The horizontal scroll areas inside the frame, the frame itself included. */
  scrollbereiche: Scrollbereich[];
};

export type Seitenlage = {
  /** clientWidth of the root element. */
  viewport: number;
  /** scrollWidth of the root element. */
  scrollWidth: number;
  /** Root font size in px. */
  wurzel: number;
  /** Visible elements measured, for a control that the walk reached the page. */
  elemente: number;
  /** Rendered text nodes measured. */
  texte: number;
  /** Visible elements and characters outside the viewport (outside horizontal scroll areas). */
  ausserhalb: string[];
  /** Characters cut off by an ancestor with overflow hidden or clip, or with clip-path. */
  abgeschnitten: string[];
  /** Every horizontal scroll area that is rendered. */
  scrollbereiche: Scrollbereich[];
  /** Every frame (optionen.rahmen) in the order of the page; empty without the option. */
  rahmen: Rahmenlage[];
};

/**
 * Measures the page in the browser: pass it to page.evaluate(), so it must not use anything defined outside its own
 * body. The lists name every finding with tag, class and the start of its text and give the edges in px. optionen.rahmen
 * is a selector for the frames.
 */
export function seitenlage(optionen?: { rahmen?: string }): Seitenlage {
  /** Tolerance for sub-pixel layout, in px. */
  const TOLERANZ = 0.5;
  /** Findings per list; more are counted, not listed. */
  const HOECHSTENS = 20;
  const root = document.documentElement;
  const vw = root.clientWidth;
  const px = (n: number) => n.toFixed(1);
  const kurz = (text: string | null) =>
    (text ?? '')
      .replace(/\u00ad/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 40);
  const tag = (el: Element) => {
    const klasse = el.getAttribute('class');
    return `<${el.tagName.toLowerCase()}${el.id ? ` id="${el.id}"` : ''}${klasse ? ` class="${klasse}"` : ''}>`;
  };
  /** Tag, id and class; for an element with neither, also the nearest ancestor that has one. */
  const marke = (el: Element) => {
    if (el.id || el.getAttribute('class')) return tag(el);
    const vorfahr = el.parentElement?.closest('[id], [class]');
    return vorfahr ? `${tag(el)} in ${tag(vorfahr)}` : tag(el);
  };
  const name = (el: Element) => marke(el) + (kurz(el.textContent) ? ` "${kurz(el.textContent)}"` : '');

  type Kasten = { left: number; right: number; top: number; bottom: number };
  /** A clipping ancestor or a scroll area; tiefe is its place in the chain of ancestors. */
  type Rahmen = Kasten & { tiefe: number; was: string; x: 'schnitt' | 'scroll' | null; y: 'schnitt' | 'scroll' | null };
  /** An ancestor: whether it is the containing block for absolutely and for fixed positioned descendants. */
  type Glied = { el: Element; absolut: boolean; fixiert: boolean };

  const ausserhalb: string[] = [];
  const abgeschnitten: string[] = [];
  const scrollElemente: { el: Element; nr: number }[] = [];
  /** Findings past HOECHSTENS, per list. */
  const mehr = new Map<string[], number>();
  let elemente = 0;
  let texte = 0;
  const eintragen = (liste: string[], text: string) => {
    if (liste.length < HOECHSTENS) liste.push(text);
    else mehr.set(liste, (mehr.get(liste) ?? 0) + 1);
  };
  /** A frame: its element, its place in the chain of ancestors and its inner edge. */
  type Rahmenwerk = { el: Element; tiefe: number; links: number; rechts: number; lage: Rahmenlage };
  const rahmenwerke: Rahmenwerk[] = [];
  /** A finding of the whole page, also listed for the frame nr (-1: none). */
  const melden = (art: 'ausserhalb' | 'abgeschnitten', text: string, nr: number) => {
    eintragen(art === 'ausserhalb' ? ausserhalb : abgeschnitten, text);
    if (nr >= 0) eintragen(rahmenwerke[nr].lage[art], text);
  };
  /** A box or line inside the frame nr past its inner edge. */
  const randPruefen = (nr: number, was: () => string, k: Kasten) => {
    const f = rahmenwerke[nr];
    if (k.left < f.links - TOLERANZ || k.right > f.rechts + TOLERANZ) {
      eintragen(
        f.lage.ueberRand,
        `${was()} ${px(k.left)} to ${px(k.right)} px, room ${px(f.links)} to ${px(f.rechts)} px`,
      );
    }
  };

  /** The part of k inside every frame on the axes they clip or scroll, or null if nothing is left. */
  const sichtbarerTeil = (k: Kasten, rahmen: Rahmen[]): Kasten | null => {
    let { left, right, top, bottom } = k;
    for (const r of rahmen) {
      if (r.x) {
        left = Math.max(left, r.left);
        right = Math.min(right, r.right);
      }
      if (r.y) {
        top = Math.max(top, r.top);
        bottom = Math.min(bottom, r.bottom);
      }
    }
    return right - left > 0 && bottom - top > 0 ? { left, right, top, bottom } : null;
  };
  const ausserhalbViewport = (k: Kasten) => k.left < -TOLERANZ || k.right > vw + TOLERANZ;
  /** k reaches past the clipping edges of r. */
  const ueberRahmen = (k: Kasten, r: Rahmen) =>
    (r.x === 'schnitt' && (k.left < r.left - TOLERANZ || k.right > r.right + TOLERANZ)) ||
    (r.y === 'schnitt' && (k.top < r.top - TOLERANZ || k.bottom > r.bottom + TOLERANZ));
  const kanten = (k: Kasten) => `${px(k.left)} to ${px(k.right)} px wide, ${px(k.top)} to ${px(k.bottom)} px high`;

  /** Boxes of the lines of a text node. */
  const zeilen = (knoten: Text): Kasten[] => {
    const bereich = document.createRange();
    bereich.selectNodeContents(knoten);
    return [...bereich.getClientRects()].filter((k) => k.width > 0 && k.height > 0);
  };
  /** Every character of a text node that is not white space, with its boxes. */
  const zeichen = (knoten: Text): { z: string; k: Kasten[] }[] => {
    const liste: { z: string; k: Kasten[] }[] = [];
    let i = 0;
    for (const z of knoten.data) {
      if (!/\s/.test(z)) {
        const bereich = document.createRange();
        bereich.setStart(knoten, i);
        bereich.setEnd(knoten, i + z.length);
        liste.push({ z, k: [...bereich.getClientRects()].filter((k) => k.width > 0 && k.height > 0) });
      }
      i += z.length;
    }
    return liste;
  };
  /** The characters with a box for which treffer() holds, joined, and the span of those boxes. */
  const treffend = (knoten: Text, treffer: (k: Kasten) => Kasten | null) => {
    let text = '';
    let span: Kasten | null = null;
    for (const { z, k } of zeichen(knoten)) {
      const getroffen = k.map(treffer).filter((t) => t !== null);
      if (getroffen.length === 0) continue;
      text += z;
      for (const t of getroffen) {
        span = span
          ? {
              left: Math.min(span.left, t.left),
              right: Math.max(span.right, t.right),
              top: Math.min(span.top, t.top),
              bottom: Math.max(span.bottom, t.bottom),
            }
          : t;
      }
    }
    return span ? { text, span } : null;
  };

  /** clip: rect() on an absolutely positioned element: the clip box, or null for none (clip: auto). */
  const clipRect = (clip: string, stil: CSSStyleDeclaration, k: DOMRect): Kasten | null => {
    if (clip === 'auto' || !['absolute', 'fixed'].includes(stil.position)) return null;
    const teile = (clip.match(/rect\(([^)]*)\)/)?.[1] ?? '').split(/[\s,]+/);
    const wert = (s: string | undefined, sonst: number) => (s === undefined || s === 'auto' ? sonst : parseFloat(s));
    const [oben, rechts, unten, links] = [
      wert(teile[0], 0),
      wert(teile[1], k.width),
      wert(teile[2], k.height),
      wert(teile[3], 0),
    ];
    return { left: k.left + links, right: k.left + rechts, top: k.top + oben, bottom: k.top + unten };
  };

  /** nr is the frame el is inside of (-1: none). */
  const gang = (el: Element, rahmen: Rahmen[], kette: Glied[], gemeldet: boolean, nr: number) => {
    const stil = getComputedStyle(el);
    if (stil.display === 'none') return;
    const tiefe = kette.length;
    // An absolutely or fixed positioned element is only clipped and scrolled by its containing block and the
    // ancestors of it.
    if (stil.position === 'absolute' || stil.position === 'fixed') {
      const art = stil.position === 'absolute' ? 'absolut' : 'fixiert';
      let block = -1;
      for (let i = kette.length - 1; i >= 0; i--) {
        if (kette[i][art]) {
          block = i;
          break;
        }
      }
      rahmen = rahmen.filter((r) => r.tiefe <= block);
    }
    const k = el.getBoundingClientRect();
    const clipWert = stil.getPropertyValue('clip');
    const clip = clipRect(clipWert, stil, k);
    // Clipped to nothing on purpose (visually hidden: .sr-only, the thead of a stacked table): nothing is painted.
    if (clip && (clip.right - clip.left <= 0 || clip.bottom - clip.top <= 0)) return;
    const eigene: Rahmen[] = clip ? [{ ...clip, tiefe, was: `clip: ${clipWert}`, x: 'schnitt', y: 'schnitt' }] : [];
    const imScrollbereich = rahmen.some((r) => r.x === 'scroll');
    /** In a horizontal scroll area inside the frame nr. */
    const scrollt = (liste: Rahmen[]) =>
      nr >= 0 && liste.some((r) => r.x === 'scroll' && r.tiefe > rahmenwerke[nr].tiefe);

    // Inside a frame: the whole box, visible or not.
    if (nr >= 0 && k.width > 0 && !scrollt(rahmen)) randPruefen(nr, () => name(el), k);
    // A frame: what is inside keeps to its inner edge, and the frame itself to the viewport.
    if (optionen?.rahmen && el.matches(optionen.rahmen)) {
      nr = rahmenwerke.length;
      rahmenwerke.push({
        el,
        tiefe,
        links: k.left + parseFloat(stil.borderLeftWidth) + parseFloat(stil.paddingLeft),
        rechts: k.right - parseFloat(stil.borderRightWidth) - parseFloat(stil.paddingRight),
        lage: {
          name: name(el),
          daten: { ...(el as HTMLElement).dataset } as Record<string, string>,
          ueberRand: [],
          ausserhalb: [],
          abgeschnitten: [],
          scrollbereiche: [],
        },
      });
      if (k.left < -TOLERANZ || k.right > vw + TOLERANZ) {
        eintragen(
          rahmenwerke[nr].lage.ueberRand,
          `the frame itself ${px(k.left)} to ${px(k.right)} px, viewport 0 to ${vw} px`,
        );
      }
    }

    if (k.width > 0 && k.height > 0 && stil.visibility === 'visible') {
      elemente++;
      const sichtbar = sichtbarerTeil(k, [...rahmen, ...eigene]);
      if (sichtbar && !imScrollbereich && !gemeldet && ausserhalbViewport(sichtbar)) {
        melden(
          'ausserhalb',
          `${name(el)} ${px(sichtbar.left)} to ${px(sichtbar.right)} px, viewport 0 to ${vw} px`,
          nr,
        );
        // Its descendants are outside along with it; the outermost element is the one to name.
        gemeldet = true;
      }
    }

    // Frames for the descendants (the innermost is named first, so the overflow clip comes after the clip-path of the
    // same element). An element without a box of its own (display: contents) clips nothing.
    const umfasst = el === root || el === document.body || stil.display === 'contents';
    if (!umfasst && stil.clipPath !== 'none') {
      eigene.push({
        left: k.left,
        right: k.right,
        top: k.top,
        bottom: k.bottom,
        tiefe,
        was: `clip-path: ${stil.clipPath.slice(0, 60)}`,
        x: 'schnitt',
        y: 'schnitt',
      });
    }
    const achse = (o: string) =>
      o === 'hidden' || o === 'clip'
        ? ('schnitt' as const)
        : o === 'auto' || o === 'scroll'
          ? ('scroll' as const)
          : null;
    const ox = achse(stil.overflowX);
    const oy = achse(stil.overflowY);
    if (!umfasst && (ox || oy)) {
      // The padding box; overflow: clip may paint a margin beyond it.
      const rand = (o: string) => (o === 'clip' ? parseFloat(stil.overflowClipMargin) || 0 : 0);
      const randX = rand(stil.overflowX);
      const randY = rand(stil.overflowY);
      eigene.push({
        left: k.left + parseFloat(stil.borderLeftWidth) - randX,
        right: k.right - parseFloat(stil.borderRightWidth) + randX,
        top: k.top + parseFloat(stil.borderTopWidth) - randY,
        bottom: k.bottom - parseFloat(stil.borderBottomWidth) + randY,
        tiefe,
        was: `overflow-x: ${stil.overflowX}, overflow-y: ${stil.overflowY}`,
        x: ox,
        y: oy,
      });
      if (ox === 'scroll' && k.width > 0 && k.height > 0) scrollElemente.push({ el, nr });
    }
    const innen = [...rahmen, ...eigene];
    const innenScroll = innen.some((r) => r.x === 'scroll');

    // Text directly in this element: inside a frame visible or not, else only visible text.
    const sichtbarerText = stil.visibility === 'visible';
    const textImRahmen = nr >= 0 && !scrollt(innen);
    if (sichtbarerText || textImRahmen) {
      for (const kind of el.childNodes) {
        if (kind.nodeType !== Node.TEXT_NODE || !kurz(kind.textContent)) continue;
        const knoten = kind as Text;
        const linien = zeilen(knoten);
        if (linien.length === 0) continue;
        const wo = `text "${kurz(knoten.data)}" in ${marke(el)}`;
        if (textImRahmen) for (const l of linien) randPruefen(nr, () => wo, l);
        if (!sichtbarerText) continue;
        texte++;
        if (!innenScroll && !gemeldet) {
          const raus = (b: Kasten) => {
            const s = sichtbarerTeil(b, innen);
            return s && ausserhalbViewport(s) ? s : null;
          };
          if (linien.some((l) => raus(l))) {
            const t = treffend(knoten, raus);
            if (t) melden('ausserhalb', `${wo}: "${t.text}" ${kanten(t.span)}, viewport 0 to ${vw} px`, nr);
          }
        }
        // The innermost frame that cuts something off is named.
        for (const r of [...innen].reverse()) {
          if (!linien.some((l) => ueberRahmen(l, r))) continue;
          const t = treffend(knoten, (b) => (ueberRahmen(b, r) ? b : null));
          if (!t) continue;
          const besitzer = kette[r.tiefe]?.el ?? el;
          melden(
            'abgeschnitten',
            `${wo}: "${t.text}" ${kanten(t.span)}, cut off by ${marke(besitzer)} (${r.was}) at ${kanten(r)}`,
            nr,
          );
          break;
        }
      }
    }

    // Containing block for positioned descendants: any position but static, a transform, filter or perspective, or
    // layout or paint containment (also from container-type); only the last four for fixed ones.
    const enthaeltFixierte =
      stil.transform !== 'none' ||
      stil.filter !== 'none' ||
      stil.perspective !== 'none' ||
      stil.containerType !== 'normal' ||
      /layout|paint|strict|content/.test(stil.contain);
    const glied: Glied = {
      el,
      absolut: stil.position !== 'static' || enthaeltFixierte,
      fixiert: enthaeltFixierte,
    };
    for (const kind of el.children) gang(kind, innen, [...kette, glied], gemeldet, nr);
  };
  gang(document.body, [], [], false, -1);

  for (const [liste, anzahl] of mehr) liste.push(`... and ${anzahl} more`);

  // Keyboard: an area that scrolls must take the focus, so the arrow keys scroll it.
  const vorher = document.activeElement as HTMLElement | null;
  const scrollbereiche = scrollElemente.map(({ el, nr }) => {
    const h = el as HTMLElement;
    const ueberstand = el.scrollWidth - el.clientWidth;
    let fokussierbar = false;
    if (h.tabIndex >= 0 && typeof h.focus === 'function') {
      h.focus({ preventScroll: true });
      fokussierbar = document.activeElement === el;
    }
    const bereich = { name: name(el), ueberstand, fokussierbar };
    if (nr >= 0) rahmenwerke[nr].lage.scrollbereiche.push(bereich);
    return bereich;
  });
  if (vorher && vorher !== document.activeElement) vorher.focus({ preventScroll: true });

  return {
    viewport: vw,
    scrollWidth: root.scrollWidth,
    wurzel: parseFloat(getComputedStyle(root).fontSize),
    elemente,
    texte,
    ausserhalb,
    abgeschnitten,
    scrollbereiche,
    rahmen: rahmenwerke.map((f) => f.lage),
  };
}
