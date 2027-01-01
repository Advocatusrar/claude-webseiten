// The dates the site shows with the component Datum, as laid out, for datum-zeile.spec.ts: such a <time> never breaks
// within itself, in German and English (operator, 1 January 2027, .claude/rules/artikel.md; dates as plain text and
// dates of month and year only are not meant). Per visible <time>: the lines its text stands on (boxes of its text,
// Range.getClientRects(), as in umbruch.ts), the characters touching it (no white space between, such as the full stop
// after it, up to the next white space in its block) on another line than the date, and its boxes outside the
// viewport. And the pieces of the date line of an article: its text split at a separator („·“), each piece
// („Veröffentlicht: 2. Dezember 2026“) with the lines it stands on.

/** One visible <time> as laid out. */
export type Zeit = {
  /** Its text and, for messages, the text before it in its block. */
  text: string;
  wo: string;
  /** The lines its text stands on (1: on one line). */
  zeilen: number;
  /** The characters touching it, as written (empty: none). */
  anschluss: string;
  /** Those of them on another line than the date next to them. */
  abgetrennt: string[];
  /** Its boxes outside the viewport (outside horizontal scroll areas). */
  raus: string[];
  /** The width of the date with anschluss on one line, in its font, and the content width of its block, in px. */
  breite: number;
  platz: number;
};

export type Datumslage = {
  /** clientWidth and scrollWidth of the root element; root font size in px. */
  viewport: number;
  scrollWidth: number;
  wurzel: number;
  /** The <time> elements of the body, visible or not. */
  alle: number;
  /** The visible ones. */
  zeiten: Zeit[];
  /** Per selector of orte: how many of zeiten stand in an element matching it. */
  orte: number[];
  /** The pieces of the elements matching gruppen, split at trenner. */
  gruppen: { text: string; zeilen: number }[];
};

/**
 * Measures the page in the browser: pass it to page.evaluate(), so it must not use anything defined outside its own
 * body.
 */
export function datumslage(o: { orte: string[]; gruppen: string; trenner: string }): Datumslage {
  const TOLERANZ = 0.5;
  const vw = document.documentElement.clientWidth;
  const kurz = (s: string) => s.replace(/\s+/g, ' ').trim();
  const kaesten = (r: Range) => [...r.getClientRects()].filter((k) => k.width > 0 && k.height > 0);
  const mitte = (k: DOMRect) => k.top + k.height / 2;
  const andereZeile = (a: DOMRect, b: DOMRect) => Math.abs(mitte(a) - mitte(b)) > Math.min(a.height, b.height) / 2;
  const zeilenVon = (k: DOMRect[]) => k.filter((x, i) => i === 0 || andereZeile(x, k[i - 1])).length;
  const bereich = (n: Text, von: number, bis: number) => {
    const r = document.createRange();
    r.setStart(n, von);
    r.setEnd(n, bis);
    return r;
  };
  const INLINE = ['inline', 'inline-block', 'contents'];
  const blockVon = (el: Element) => {
    let b = el;
    while (b.parentElement && INLINE.includes(getComputedStyle(b).display)) b = b.parentElement;
    return b;
  };
  /** The text of an element in reading order, with the text node and offset of each character. */
  const zeichenVon = (el: Element) => {
    const zeichen: [Text, number][] = [];
    const gang = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = gang.nextNode() as Text | null; n; n = gang.nextNode() as Text | null) {
      for (let i = 0; i < n.data.length; i++) zeichen.push([n, i]);
    }
    return zeichen;
  };
  /** The boxes of the characters von to bis (exclusive) of zeichenVon(), one range per text node. */
  const kaestenVon = (zeichen: [Text, number][], von: number, bis: number) => {
    const k: DOMRect[] = [];
    for (let i = von; i < bis;) {
      const [n, start] = zeichen[i];
      let j = i;
      while (j + 1 < bis && zeichen[j + 1][0] === n) j++;
      k.push(...kaesten(bereich(n, start, zeichen[j][1] + 1)));
      i = j + 1;
    }
    return k;
  };

  // Visible: rendered (not display: none, not in a closed details, visibility visible), not clipped away by clip:
  // rect() (.sr-only), with boxes of non-zero size.
  const elemente = [...document.querySelectorAll('body time')];
  const zeiten = elemente
    .filter((t) => {
      for (let a: Element | null = t; a; a = a.parentElement) {
        if (getComputedStyle(a).clip !== 'auto') return false;
      }
      return t.checkVisibility({ visibilityProperty: true });
    })
    .map((t) => {
      const r = document.createRange();
      r.selectNodeContents(t);
      return { t, k: kaesten(r) };
    })
    .filter(({ k }) => k.length > 0);

  const gemessen = zeiten.map(({ t, k }) => {
    const block = blockVon(t);
    const zeichen = zeichenVon(block);
    const text = zeichen.map(([n, i]) => n.data[i]).join('');
    const innen = zeichenVon(t);
    const von = zeichen.findIndex(([n, i]) => n === innen[0][0] && i === innen[0][1]);
    const bis = von + innen.length;
    let vorn = von;
    while (vorn > 0 && !/\s/.test(text[vorn - 1])) vorn--;
    let hinten = bis;
    while (hinten < text.length && !/\s/.test(text[hinten])) hinten++;
    const abgetrennt: string[] = [];
    for (const [i, nachbar, seite] of [
      ...Array.from({ length: von - vorn }, (_, j) => [vorn + j, k[0], 'before'] as const),
      ...Array.from({ length: hinten - bis }, (_, j) => [bis + j, k.at(-1)!, 'after'] as const),
    ]) {
      const kz = kaesten(bereich(zeichen[i][0], zeichen[i][1], zeichen[i][1] + 1)).at(-1);
      if (kz && andereZeile(kz, nachbar)) abgetrennt.push(`„${text[i]}“ ${seite} it`);
    }
    let gescrollt = false;
    for (let a = t.parentElement; a && a !== document.body; a = a.parentElement) {
      if (['auto', 'scroll'].includes(getComputedStyle(a).overflowX)) gescrollt = true;
    }
    const raus = gescrollt
      ? []
      : k
          .filter((x) => x.left < -TOLERANZ || x.right > vw + TOLERANZ)
          .map((x) => `box ${x.left.toFixed(1)} to ${x.right.toFixed(1)} px, viewport ${vw} px`);
    const bs = getComputedStyle(block);
    // The width on one line: a hidden copy that does not wrap, in the element of the date, which takes its font.
    const kopie = document.createElement('span');
    kopie.textContent = text.slice(vorn, hinten);
    kopie.style.cssText = 'position: absolute; visibility: hidden; white-space: nowrap; display: inline';
    t.parentElement!.append(kopie);
    const breite = kopie.getBoundingClientRect().width;
    kopie.remove();
    return {
      element: t,
      text: kurz(t.textContent ?? ''),
      wo: `<${block.localName}> after „${kurz(text.slice(Math.max(0, vorn - 30), vorn))}“`,
      zeilen: zeilenVon(k),
      anschluss: text.slice(vorn, von) + text.slice(bis, hinten),
      abgetrennt,
      raus,
      breite,
      platz: block.clientWidth - parseFloat(bs.paddingLeft) - parseFloat(bs.paddingRight),
    };
  });

  const gruppen = [...document.querySelectorAll(o.gruppen)].flatMap((el) => {
    const zeichen = zeichenVon(el);
    const text = zeichen.map(([n, i]) => n.data[i]).join('');
    const stuecke: { text: string; zeilen: number }[] = [];
    let start = 0;
    for (const teil of text.split(o.trenner)) {
      let von = start;
      let bis = start + teil.length;
      start = bis + o.trenner.length;
      while (von < bis && /\s/.test(text[von])) von++;
      while (bis > von && /\s/.test(text[bis - 1])) bis--;
      if (von < bis) stuecke.push({ text: kurz(teil), zeilen: zeilenVon(kaestenVon(zeichen, von, bis)) });
    }
    return stuecke;
  });

  return {
    viewport: vw,
    scrollWidth: document.documentElement.scrollWidth,
    wurzel: parseFloat(getComputedStyle(document.documentElement).fontSize),
    alle: elemente.length,
    zeiten: gemessen.map(({ element: _, ...z }) => z),
    orte: o.orte.map((s) => gemessen.filter((z) => z.element.closest(s)).length),
    gruppen,
  };
}
