// A number and its unit ("1,6 cm", "2.8 g", "20 °C") stay on one line (operator decision of 22.12.2026). Only the
// displayed text changes: the space between the two becomes a no-break space where the text is put out, by the pages at
// build time and by the scripts of the calculators. Source and data files, the meta description, title, JSON-LD,
// attributes, the Markdown versions and llms.txt keep the normal space.

/** Units as they are written after a number. "in" is left out on purpose: it is usually the word. */
// µm with the micro sign (U+00B5) and with the Greek mu (U+03BC).
const EINHEIT = 'mm|cm|km|m|\u00b5m|\u03bcm|mg|kg|g|oz|lbs|lb|°C|°F|%|inches|inch|Zoll|kB|KB|MB|GB|HRC|HV';

/** Stands for an inline tag inside the text that einheitenImHtml reads; no page text contains it. */
const GRENZE = '\u0001';

// Whitespace after a digit (a soft line break of the source counts too) and before a unit that ends there. Tag
// boundaries may stand in between; at least one real whitespace character is needed. The digit is a group and not a
// lookbehind: Safari before 16.4 cannot read a lookbehind, and the calculators load this module in the browser.
const VOR_EINHEIT = new RegExp(
  String.raw`(\d${GRENZE}*)(?=${GRENZE}*[ \t\r\n])([ \t\r\n${GRENZE}]+)(?=(?:${EINHEIT})[²³]?(?![\p{L}\p{N}_]))`,
  'gu',
);

export function einheitenSchuetzen(text: string): string {
  // One no-break space where the whitespace begins, the rest of it goes; tag boundaries stay.
  return text.replace(VOR_EINHEIT, (_, ziffer: string, leer: string) => {
    let erstes = true;
    const zusammen = leer.replace(/[ \t\r\n]+/g, () => {
      const ersatz = erstes ? '\u00a0' : '';
      erstes = false;
      return ersatz;
    });
    return ziffer + zusammen;
  });
}

/** Comments and tags (quoted attribute values may contain ">"): the parts of rendered HTML that are not text. */
const KEIN_TEXT = /(<!--[\s\S]*?-->|<(?:[^>"']|"[^"]*"|'[^']*')*>)/;

/** Tags that do not separate the words around them: "<strong>6</strong> cm" reads as one line of text. */
const INLINE =
  /^<\/?(?:a|abbr|b|bdi|bdo|cite|data|del|dfn|em|i|ins|mark|q|s|small|span|strong|sub|sup|time|u|var)(?=[\s/>])/i;

/** The same for rendered HTML: text only, never attributes (links, heading ids) and nothing inside code. */
export function einheitenImHtml(html: string): string {
  // split() with a capturing group: the odd entries are the tags and comments.
  const teile = html.split(KEIN_TEXT);
  /** Indices of the text parts that are read as one, between two tags that are not inline. */
  let lauf: number[] = [];
  let code = 0;

  const schuetzen = () => {
    const neu = einheitenSchuetzen(lauf.map((i) => teile[i]).join(GRENZE)).split(GRENZE);
    lauf.forEach((i, k) => (teile[i] = neu[k]));
    lauf = [];
  };

  teile.forEach((teil, i) => {
    if (i % 2 === 0) {
      // Empty parts too: each tag boundary counts.
      if (code === 0) lauf.push(i);
      return;
    }
    if (teil.startsWith('<!--') || INLINE.test(teil)) return;
    schuetzen();
    const tag = teil.match(/^<(\/?)(?:code|pre|script|style|kbd|samp)(?=[\s/>])/i);
    if (tag) code = Math.max(0, code + (tag[1] ? -1 : 1));
  });
  schuetzen();
  return teile.join('');
}
