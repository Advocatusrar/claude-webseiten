// Reflow of a whole page, for the browser tests for larger type (schriftgroesse-alle-seiten.spec.ts): how far
// the page scrolls sideways, visible elements and characters outside the viewport, characters cut off by an ancestor
// that clips its overflow, and the horizontal scroll areas. Breaks inside words are not looked at (umbruch.ts does that
// for the controls); in running text a long compound may break anywhere.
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

export type Scrollbereich = {
  /** Tag, id, class and start of the text. */
  name: string;
  /** scrollWidth minus clientWidth in px: above 0 if the area really scrolls. */
  ueberstand: number;
  /** In the tab order (tabIndex 0 or more) and focus() puts the focus on it. */
  fokussierbar: boolean;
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
};

/**
 * Measures the page in the browser: pass it to page.evaluate(), so it must not use anything defined outside its own
 * body. The lists name every finding with tag, class and the start of its text and give the edges in px.
 */
export function seitenlage(): Seitenlage {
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
  const scrollElemente: Element[] = [];
  let mehrAusserhalb = 0;
  let mehrAbgeschnitten = 0;
  let elemente = 0;
  let texte = 0;
  const melden = (liste: string[], text: string) => {
    if (liste.length < HOECHSTENS) liste.push(text);
    else if (liste === ausserhalb) mehrAusserhalb++;
    else mehrAbgeschnitten++;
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

  const gang = (el: Element, rahmen: Rahmen[], kette: Glied[], gemeldet: boolean) => {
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

    if (k.width > 0 && k.height > 0 && stil.visibility === 'visible') {
      elemente++;
      const sichtbar = sichtbarerTeil(k, [...rahmen, ...eigene]);
      if (sichtbar && !imScrollbereich && !gemeldet && ausserhalbViewport(sichtbar)) {
        melden(ausserhalb, `${name(el)} ${px(sichtbar.left)} to ${px(sichtbar.right)} px, viewport 0 to ${vw} px`);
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
      if (ox === 'scroll' && k.width > 0 && k.height > 0) scrollElemente.push(el);
    }
    const innen = [...rahmen, ...eigene];
    const innenScroll = innen.some((r) => r.x === 'scroll');

    // Text directly in this element.
    if (stil.visibility === 'visible') {
      for (const kind of el.childNodes) {
        if (kind.nodeType !== Node.TEXT_NODE || !kurz(kind.textContent)) continue;
        const knoten = kind as Text;
        const linien = zeilen(knoten);
        if (linien.length === 0) continue;
        texte++;
        const wo = `text "${kurz(knoten.data)}" in ${marke(el)}`;
        if (!innenScroll && !gemeldet) {
          const raus = (b: Kasten) => {
            const s = sichtbarerTeil(b, innen);
            return s && ausserhalbViewport(s) ? s : null;
          };
          if (linien.some((l) => raus(l))) {
            const t = treffend(knoten, raus);
            if (t) melden(ausserhalb, `${wo}: "${t.text}" ${kanten(t.span)}, viewport 0 to ${vw} px`);
          }
        }
        // The innermost frame that cuts something off is named.
        for (const r of [...innen].reverse()) {
          if (!linien.some((l) => ueberRahmen(l, r))) continue;
          const t = treffend(knoten, (b) => (ueberRahmen(b, r) ? b : null));
          if (!t) continue;
          const besitzer = kette[r.tiefe]?.el ?? el;
          melden(
            abgeschnitten,
            `${wo}: "${t.text}" ${kanten(t.span)}, cut off by ${marke(besitzer)} (${r.was}) at ${kanten(r)}`,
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
    for (const kind of el.children) gang(kind, innen, [...kette, glied], gemeldet);
  };
  gang(document.body, [], [], false);

  if (mehrAusserhalb) ausserhalb.push(`... and ${mehrAusserhalb} more`);
  if (mehrAbgeschnitten) abgeschnitten.push(`... and ${mehrAbgeschnitten} more`);

  // Keyboard: an area that scrolls must take the focus, so the arrow keys scroll it.
  const vorher = document.activeElement as HTMLElement | null;
  const scrollbereiche = scrollElemente.map((el) => {
    const h = el as HTMLElement;
    const ueberstand = el.scrollWidth - el.clientWidth;
    let fokussierbar = false;
    if (h.tabIndex >= 0 && typeof h.focus === 'function') {
      h.focus({ preventScroll: true });
      fokussierbar = document.activeElement === el;
    }
    return { name: name(el), ueberstand, fokussierbar };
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
  };
}
