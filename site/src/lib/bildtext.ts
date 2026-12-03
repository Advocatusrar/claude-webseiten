// Images in Markdown text, without Astro: used by Ueberschriften.astro (HTML of the page), by the
// Markdown version of an article (src/lib/markdown.ts) and by src/lib/bilder.ts.

/** Local images in Markdown: ![alt](./x.jpg) or ![alt](../x.jpg), also with <angle brackets> and a title. */
export const MARKDOWN_BILD = /!\[([^\]]*)\]\(\s*<?(\.{1,2}\/[^)\s>]+)>?(\s+"[^"]*")?\s*\)/g;

/** Replaces the local image paths of a Markdown text with the addresses from markdownBildAdressen. */
export function markdownBilderErsetzen(body: string, adressen: Record<string, string>): string {
  return body.replace(MARKDOWN_BILD, (ganz, alt: string, pfad: string, titel: string | undefined) =>
    adressen[pfad] ? `![${alt}](${adressen[pfad]}${titel ?? ''})` : ganz,
  );
}

/** Largest box of an image in the article text, in CSS pixels: the text column and a height that leaves room around it. */
export const TEXTBILD_HOECHSTENS = { breite: 640, hoehe: 576 } as const;

/**
 * Images in Markdown get their srcset from the image defaults in astro.config.mjs, but width,
 * height and `sizes` of the full source file. In the text an image is at most as wide as the
 * column and at most 576 px high, so a portrait photo is much narrower than its file. This sets
 * width and height to the largest shown size (same proportions, so the space is reserved before
 * the image loads; CSS max-width: 100% shrinks it on narrow screens) and `sizes` to match, so the
 * browser picks a file of the shown size.
 */
export function markdownBildGroessen(html: string): string {
  return html.replace(/<img\b[^>]*>/g, (tag) => {
    const breite = Number(tag.match(/\swidth="(\d+)"/)?.[1]);
    const hoehe = Number(tag.match(/\sheight="(\d+)"/)?.[1]);
    if (!breite || !hoehe) return tag;
    const zeigeBreite = Math.min(
      breite,
      TEXTBILD_HOECHSTENS.breite,
      Math.floor((TEXTBILD_HOECHSTENS.hoehe * breite) / hoehe),
    );
    const zeigeHoehe = Math.round((zeigeBreite * hoehe) / breite);
    let neu = tag
      .replace(/\swidth="\d+"/, ` width="${zeigeBreite}"`)
      .replace(/\sheight="\d+"/, ` height="${zeigeHoehe}"`);
    if (/\ssrcset=/.test(neu)) {
      // 32 px: the gutters on both sides of the column (--gutter in global.css)
      const sizes = `(min-width: ${zeigeBreite + 32}px) ${zeigeBreite}px, calc(100vw - 32px)`;
      neu = /\ssizes="/.test(neu)
        ? neu.replace(/\ssizes="[^"]*"/, ` sizes="${sizes}"`)
        : neu.replace(/<img\b/, `<img sizes="${sizes}"`);
    }
    return neu;
  });
}
