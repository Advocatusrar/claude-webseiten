// RSS 2.0 feed as a pure function: data in, XML text out. No Astro, no site settings, so it can be
// unit-tested on its own. The endpoints (src/pages/rss.xml.ts, src/pages/en/rss.xml.ts) collect the
// data via src/lib/feed.ts. Specification: https://www.rssboard.org/rss-specification

export interface RssEintrag {
  title: string;
  /** Absolute URL of the article; also used as the permanent guid. */
  link: string;
  pubDate: Date;
  /** Short description (the article's meta description), never the full text. */
  description: string;
}

export interface RssKanal {
  title: string;
  /** Absolute URL of the page the feed belongs to (the blog overview). */
  link: string;
  description: string;
  /** Language code of the feed, e.g. 'de-DE'. */
  language: string;
  /** Absolute URL of the feed itself (atom:link rel="self"). */
  selfLink: string;
  /** Articles in the order they should appear (newest first). May be empty. */
  eintraege: readonly RssEintrag[];
}

/** Characters outside XML 1.0 Char: C0 controls except tab, LF and CR, lone surrogates, U+FFFE and U+FFFF. */
const UNGUELTIG = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uD800-\uDFFF\uFFFE\uFFFF]/gu;

/** Escapes text for element content and attribute values: & < > " ' (characters XML 1.0 forbids are dropped). */
export function xmlEscape(text: string): string {
  return text
    .replace(UNGUELTIG, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Date in the RFC 822 format RSS asks for with a four-digit year, e.g. "Mon, 30 Nov 2026 00:00:00 GMT". */
export function rfc822(datum: Date): string {
  if (Number.isNaN(datum.getTime())) throw new Error('rfc822: invalid date');
  return datum.toUTCString();
}

function element(name: string, inhalt: string, attribute = ''): string {
  return `<${name}${attribute}>${xmlEscape(inhalt)}</${name}>`;
}

/** The complete feed document: XML declaration, rss element, one channel, one item per entry. */
export function rssFeed(kanal: RssKanal): string {
  const zeilen = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    ${element('title', kanal.title)}`,
    `    ${element('link', kanal.link)}`,
    `    ${element('description', kanal.description)}`,
    `    ${element('language', kanal.language)}`,
    `    <atom:link href="${xmlEscape(kanal.selfLink)}" rel="self" type="application/rss+xml"/>`,
  ];
  for (const e of kanal.eintraege) {
    zeilen.push(
      '    <item>',
      `      ${element('title', e.title)}`,
      `      ${element('link', e.link)}`,
      `      ${element('guid', e.link, ' isPermaLink="true"')}`,
      `      ${element('pubDate', rfc822(e.pubDate))}`,
      `      ${element('description', e.description)}`,
      '    </item>',
    );
  }
  zeilen.push('  </channel>', '</rss>', '');
  return zeilen.join('\n');
}
