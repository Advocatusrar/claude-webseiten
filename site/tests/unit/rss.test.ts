// The pure RSS builder in src/lib/rss.ts against the expected behaviour of the feed (RSS 2.0, UTF-8
// with XML declaration, channel with atom:link rel="self", one item per article with title, absolute
// link, guid isPermaLink="true" equal to the link, pubDate in RFC 822 and the description, no full
// text; & < > " ' escaped and parsed back to the original, characters invalid in XML never in the
// output, an empty list gives a valid feed, an invalid date fails loudly). The output is parsed with
// the strict reader of tests/e2e/rss-feed.ts, checked first below on small examples. The built feed
// is checked in tests/e2e/rss-feed.spec.ts. All data here is synthetic.
import { describe, expect, it } from 'vitest';
import { rfc822, rssFeed, xmlEscape, type RssEintrag, type RssKanal } from '../../src/lib/rss';
import {
  ATOM_NS,
  KEIN_XML_ZEICHEN,
  kinder,
  parseXml,
  rfc822Lesen,
  RSS_ITEM_ELEMENTE,
  rssLesen,
  textVon,
  XmlFehler,
} from '../e2e/rss-feed';

const ADRESSE = 'https://www.seite.test';

const NEU: RssEintrag = {
  title: 'Zweiter Testartikel',
  link: `${ADRESSE}/blog/zweiter-testartikel/`,
  pubDate: new Date(Date.UTC(2026, 10, 30)),
  description: 'Beschreibung des zweiten Testartikels, synthetisch.',
};
const ALT: RssEintrag = {
  title: 'Erster Testartikel',
  link: `${ADRESSE}/blog/erster-testartikel/`,
  pubDate: new Date(Date.UTC(2026, 9, 22)),
  description: 'Beschreibung des ersten Testartikels, synthetisch.',
};

function kanal(eintraege: readonly RssEintrag[] = [NEU, ALT], mehr: Partial<RssKanal> = {}): RssKanal {
  return {
    title: 'Funken & Stahl',
    link: `${ADRESSE}/blog/`,
    description: 'Neue Artikel der Testseite',
    language: 'de-DE',
    selfLink: `${ADRESSE}/rss.xml`,
    eintraege,
    ...mehr,
  };
}

/** Text with every character the feed must escape, an already escaped one and the CDATA end. */
const SONDER = `Tom & Jerry <b>"fett"</b> 'Zitat' a]]>b &amp; 1 < 2 > 0`;
/** Characters outside XML 1.0 Char: C0 controls except tab, LF, CR; U+FFFE, U+FFFF; lone surrogates. */
const UNGUELTIG = [
  '\u0000',
  '\u0001',
  '\u0008',
  '\u000B',
  '\u000C',
  '\u000E',
  '\u001F',
  '\uFFFE',
  '\uFFFF',
  '\uD800',
  '\uDBFF',
  '\uDC00',
  '\uDFFF',
];
const code = (z: string) => `U+${z.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}`;

/** Raw contents of every <tag>…</tag> in the XML text (contents may not contain "<" in a valid feed). */
const rohInhalte = (xml: string, tag: string) =>
  [...xml.matchAll(new RegExp(`<${tag}(?:\\s[^>]*)?>([^<]*)</${tag}>`, 'g'))].map((m) => m[1]);

/** The characters & < > " ' appear only escaped: no raw < > " ', every & starts a reference. */
function nurMaskiert(roh: string): void {
  expect(roh, roh).not.toMatch(/[<>"']/);
  expect(roh.replace(/&(?:amp|lt|gt|quot|apos|#[0-9]+|#x[0-9a-fA-F]+);/g, ''), roh).not.toContain('&');
}

// ---------------------------------------------------------------------------------------
// The readers of the tests

describe('XML reader of the tests', () => {
  it('reads declaration, attributes, references, CDATA, comments and namespaces', () => {
    const dok = parseXml(
      '<?xml version="1.0" encoding="UTF-8"?>\n<!-- Kommentar -->\n' +
        `<r xmlns:a="urn:test:a" x='1 &amp; 2'><a:b c="&quot;&apos;">T &lt;&gt;&quot;&apos;&#38;&#x1F525;</a:b>` +
        '<![CDATA[<roh> & ]]>\t🔥</r>\n',
    );
    expect(dok.deklaration).toEqual({ version: '1.0', encoding: 'UTF-8', standalone: undefined });
    expect(dok.wurzel.lokal).toBe('r');
    expect(dok.wurzel.attrs.x).toBe('1 & 2');
    const [b] = kinder(dok.wurzel, 'b', 'urn:test:a');
    expect(b.attrs.c).toBe(`"'`);
    expect(textVon(b)).toBe(`T <>"'&🔥`);
    expect(kinder(dok.wurzel, 'b')).toEqual([]);
    expect(textVon(dok.wurzel)).toBe(`T <>"'&🔥<roh> & \t🔥`);
  });

  it('accepts a document without declaration and with a byte order mark', () => {
    expect(parseXml('<r/>').deklaration).toBeNull();
    expect(textVon(parseXml('\uFEFF<r>ä</r>').wurzel)).toBe('ä');
  });

  it.each([
    ['a bare "&" in text', '<r>Tom & Jerry</r>'],
    ['a bare "&" in an attribute', '<r a="Tom & Jerry"/>'],
    ['"<" in text', '<r>1 < 2</r>'],
    ['"<" in an attribute', '<r a="<"/>'],
    ['a double quote inside a double-quoted attribute', '<r a="x"y"/>'],
    ['an entity XML does not predefine', '<r>&nbsp;</r>'],
    ['a reference to U+0000', '<r>&#0;</r>'],
    ['a reference to U+0001', '<r>&#x1;</r>'],
    ['a reference to U+FFFE', '<r>&#xFFFE;</r>'],
    ['the control character U+0001', '<r>\u0001</r>'],
    ['the control character U+001F in an attribute', '<r a="\u001F"/>'],
    ['U+FFFF', '<r>\uFFFF</r>'],
    ['a lone high surrogate', '<r>\uD800</r>'],
    ['a lone low surrogate', '<r>\uDFFF</r>'],
    ['"]]>" in text', '<r>a]]>b</r>'],
    ['a wrong end tag', '<r><a></b></r>'],
    ['a missing end tag', '<r><a/>'],
    ['two root elements', '<r/><s/>'],
    ['text after the root element', '<r/>x'],
    ['a duplicate attribute', '<r a="1" a="2"/>'],
    ['attributes without space between them', '<r a="1"b="2"/>'],
    ['an unbound prefix', '<r><atom:link/></r>'],
    ['the XML declaration not at the start', '\n<?xml version="1.0"?><r/>'],
    ['an empty document', ''],
  ])('rejects %s', (_, xml) => {
    expect(() => parseXml(xml)).toThrow(XmlFehler);
  });

  it('reads an RSS document and rejects one without exactly one channel or an item without guid', () => {
    const rss = (inhalt: string) => `<rss version="2.0" xmlns:atom="${ATOM_NS}">${inhalt}</rss>`;
    const kanalText = '<title>T</title><link>L</link><description>D</description><language>de-DE</language>';
    const item =
      '<item><title>A</title><link>B</link><guid isPermaLink="true">B</guid><pubDate>P</pubDate><description>C</description></item>';
    const gelesen = rssLesen(rss(`<channel>${kanalText}<atom:link href="S" rel="self"/>${item}</channel>`));
    expect(gelesen.version).toBe('2.0');
    expect(gelesen.kanal).toEqual({
      title: 'T',
      link: 'L',
      description: 'D',
      language: 'de-DE',
      atomLinks: [{ href: 'S', rel: 'self' }],
    });
    expect(gelesen.eintraege).toEqual([
      {
        title: 'A',
        link: 'B',
        guid: 'B',
        isPermaLink: 'true',
        pubDate: 'P',
        description: 'C',
        elemente: [' title', ' link', ' guid', ' pubDate', ' description'],
      },
    ]);
    expect(() => rssLesen(rss(''))).toThrow(XmlFehler);
    expect(() => rssLesen(rss(`<channel>${kanalText}</channel><channel>${kanalText}</channel>`))).toThrow(XmlFehler);
    expect(() => rssLesen(rss(`<channel>${kanalText}${item.replace(/<guid.*<\/guid>/, '')}</channel>`))).toThrow(
      XmlFehler,
    );
  });
});

describe('RFC 822 reader of the tests', () => {
  it.each([
    ['Thu, 22 Oct 2026 00:00:00 GMT', '2026-10-22', Date.UTC(2026, 9, 22)],
    ['Mon, 30 Nov 2026 00:00:00 GMT', '2026-11-30', Date.UTC(2026, 10, 30)],
    ['Wed, 02 Dec 2026 07:11:03 +0100', '2026-12-02', Date.UTC(2026, 11, 2, 6, 11, 3)],
    ['29 Feb 2024 23:59 UT', '2024-02-29', Date.UTC(2024, 1, 29, 23, 59)],
    ['Fri, 1 Jan 2027 12:00:00 EST', '2027-01-01', Date.UTC(2027, 0, 1, 17)],
  ])('reads %s', (text, datum, zeitpunkt) => {
    expect(rfc822Lesen(text)).toEqual({ datum, zeitpunkt });
  });

  it.each([
    ['a wrong weekday', 'Fri, 22 Oct 2026 00:00:00 GMT'],
    ['ISO 8601', '2026-10-22T00:00:00.000Z'],
    ['a two-digit year', 'Thu, 22 Oct 26 00:00:00 GMT'],
    ['a day that does not exist', 'Sun, 29 Feb 2026 00:00:00 GMT'],
    ['hour 24', 'Thu, 22 Oct 2026 24:00:00 GMT'],
    ['no zone', 'Thu, 22 Oct 2026 00:00:00'],
    ['a long weekday', 'Thursday, 22 Oct 2026 00:00:00 GMT'],
    ['the text of an invalid date', 'Invalid Date'],
  ])('rejects %s', (_, text) => {
    expect(() => rfc822Lesen(text)).toThrow();
  });
});

// ---------------------------------------------------------------------------------------
// src/lib/rss.ts

describe('rssFeed: document and channel', () => {
  it('starts with the XML declaration for UTF-8 and is a well-formed RSS 2.0 document', () => {
    const xml = rssFeed(kanal());
    expect(xml.startsWith('<?xml '), JSON.stringify(xml.slice(0, 40))).toBe(true);
    const gelesen = rssLesen(xml);
    expect(gelesen.deklaration?.version).toBe('1.0');
    expect(gelesen.deklaration?.encoding?.toUpperCase()).toBe('UTF-8');
    expect(gelesen.version).toBe('2.0');
  });

  it('names title, link, description and language of the channel and the feed itself in atom:link rel="self"', () => {
    const gelesen = rssLesen(rssFeed(kanal()));
    expect(gelesen.kanal).toMatchObject({
      title: 'Funken & Stahl',
      link: `${ADRESSE}/blog/`,
      description: 'Neue Artikel der Testseite',
      language: 'de-DE',
    });
    expect(gelesen.kanal.atomLinks).toHaveLength(1);
    expect(gelesen.kanal.atomLinks[0]).toMatchObject({
      href: `${ADRESSE}/rss.xml`,
      rel: 'self',
      type: 'application/rss+xml',
    });
  });

  it('writes the "&" of the site name escaped, and it reads back as "Funken & Stahl"', () => {
    const xml = rssFeed(kanal());
    expect(xml).not.toContain('Funken & Stahl');
    expect(rohInhalte(xml, 'title')[0]).toMatch(/^Funken &(?:amp|#38|#x26); Stahl$/);
    expect(rssLesen(xml).kanal.title).toBe('Funken & Stahl');
  });

  it('gives a valid feed with the complete channel and zero items for an empty list', () => {
    const xml = rssFeed(kanal([]));
    const gelesen = rssLesen(xml);
    expect(gelesen.eintraege).toEqual([]);
    expect(gelesen.kanal).toMatchObject({ title: 'Funken & Stahl', link: `${ADRESSE}/blog/`, language: 'de-DE' });
    expect(gelesen.kanal.atomLinks).toHaveLength(1);
    expect(xml).not.toMatch(/<item\b/);
  });
});

describe('rssFeed: items', () => {
  it('writes one item per entry, in the order given (newest first)', () => {
    expect(rssLesen(rssFeed(kanal([NEU, ALT]))).eintraege.map((e) => e.title)).toEqual([NEU.title, ALT.title]);
    expect(rssLesen(rssFeed(kanal([ALT]))).eintraege.map((e) => e.title)).toEqual([ALT.title]);
  });

  it('gives each item title, absolute link, guid isPermaLink="true" equal to the link, pubDate and description', () => {
    const eintraege = rssLesen(rssFeed(kanal([NEU, ALT]))).eintraege;
    expect(eintraege).toHaveLength(2);
    for (const [gelesen, erwartet] of [
      [eintraege[0], NEU],
      [eintraege[1], ALT],
    ] as const) {
      expect(gelesen).toMatchObject({
        title: erwartet.title,
        link: erwartet.link,
        guid: erwartet.link,
        isPermaLink: 'true',
        description: erwartet.description,
      });
      expect(new URL(gelesen.link).href).toBe(erwartet.link);
    }
  });

  it('writes pubDate in RFC 822 with four-digit year, for the date of the article', () => {
    const [neu, alt] = rssLesen(rssFeed(kanal([NEU, ALT]))).eintraege;
    expect(rfc822Lesen(neu.pubDate)).toEqual({ datum: '2026-11-30', zeitpunkt: NEU.pubDate.getTime() });
    expect(rfc822Lesen(alt.pubDate)).toEqual({ datum: '2026-10-22', zeitpunkt: ALT.pubDate.getTime() });
  });

  it('carries no full text: only RSS item elements, the five required ones exactly once, no content:encoded', () => {
    for (const e of rssLesen(rssFeed(kanal([NEU, ALT]))).eintraege) {
      for (const name of e.elemente)
        expect(
          RSS_ITEM_ELEMENTE.map((n) => ` ${n}`),
          name,
        ).toContain(name);
      for (const pflicht of ['title', 'link', 'guid', 'pubDate', 'description'])
        expect(
          e.elemente.filter((n) => n === ` ${pflicht}`),
          pflicht,
        ).toHaveLength(1);
    }
    expect(rssFeed(kanal([NEU, ALT]))).not.toMatch(/encoded|<content[:\s>]/);
  });

  it.each([
    ['in a new year with a one-digit day', new Date(Date.UTC(2027, 0, 1)), '2027-01-01'],
    ['on a leap day', new Date(Date.UTC(2024, 1, 29)), '2024-02-29'],
    ['at the end of a day', new Date(Date.UTC(1999, 11, 31, 23, 59, 59)), '1999-12-31'],
  ])('rfc822 writes a date %s that reads back as the same instant', (_, datum, tag) => {
    expect(rfc822Lesen(rfc822(datum))).toEqual({ datum: tag, zeitpunkt: datum.getTime() });
  });
});

describe('rssFeed: escaping and characters', () => {
  it('xmlEscape escapes & < > " \' so that the text reads back unchanged in content and in both attribute quotes', () => {
    const maskiert = xmlEscape(SONDER);
    nurMaskiert(maskiert);
    expect(textVon(parseXml(`<r>${maskiert}</r>`).wurzel)).toBe(SONDER);
    expect(parseXml(`<r a="${maskiert}"/>`).wurzel.attrs.a).toBe(SONDER);
    expect(parseXml(`<r a='${maskiert}'/>`).wurzel.attrs.a).toBe(SONDER);
  });

  it.each([
    ['&', 'Tom & Jerry'],
    ['<', '1 < 2'],
    ['>', '2 > 1'],
    ['"', 'der "Funke"'],
    ["'", "Andreas' Test"],
    ['an already escaped "&amp;"', 'a &amp; b'],
    ['"]]>"', 'a]]>b'],
  ])('escapes %s in title and description of an item and of the channel, and reads it back', (_, text) => {
    const xml = rssFeed(
      kanal([{ ...NEU, title: `Titel ${text}`, description: `Beschreibung ${text}` }], {
        title: `Kanal ${text}`,
        description: `Kanalbeschreibung ${text}`,
      }),
    );
    for (const roh of [...rohInhalte(xml, 'title'), ...rohInhalte(xml, 'description')]) nurMaskiert(roh);
    const gelesen = rssLesen(xml);
    expect(gelesen.kanal.title).toBe(`Kanal ${text}`);
    expect(gelesen.kanal.description).toBe(`Kanalbeschreibung ${text}`);
    expect(gelesen.eintraege[0].title).toBe(`Titel ${text}`);
    expect(gelesen.eintraege[0].description).toBe(`Beschreibung ${text}`);
  });

  it('escapes all of them at once and reads them back', () => {
    const xml = rssFeed(
      kanal([{ ...NEU, title: SONDER, description: SONDER }], { title: SONDER, description: SONDER }),
    );
    for (const roh of [...rohInhalte(xml, 'title'), ...rohInhalte(xml, 'description')]) nurMaskiert(roh);
    const gelesen = rssLesen(xml);
    expect([gelesen.kanal.title, gelesen.kanal.description]).toEqual([SONDER, SONDER]);
    expect([gelesen.eintraege[0].title, gelesen.eintraege[0].description]).toEqual([SONDER, SONDER]);
  });

  it('keeps addresses with & and quotes intact in link, guid and atom:link', () => {
    const link = `${ADRESSE}/blog/a/?x=1&y="2"&z='3'`;
    const selbst = `${ADRESSE}/rss.xml?a=1&b="2"`;
    const gelesen = rssLesen(
      rssFeed(kanal([{ ...NEU, link }], { link: `${ADRESSE}/blog/?q=1&r=2`, selfLink: selbst })),
    );
    expect(gelesen.kanal.link).toBe(`${ADRESSE}/blog/?q=1&r=2`);
    expect(gelesen.kanal.atomLinks[0].href).toBe(selbst);
    expect(gelesen.eintraege[0]).toMatchObject({ link, guid: link });
  });

  it.each(UNGUELTIG.map((z) => [code(z), z]))(
    'lets the character %s, invalid in XML, never reach the output',
    (_, z) => {
      const xml = rssFeed(
        kanal([{ ...NEU, title: `A${z}B`, description: `C${z}D`, link: `${ADRESSE}/blog/x${z}/` }], {
          title: `K${z}L`,
          description: `M${z}N`,
        }),
      );
      // named by code point: a lone surrogate would print as "�"
      const falsch = KEIN_XML_ZEICHEN.exec(xml);
      expect(falsch && `${code(falsch[0])} an Stelle ${falsch.index}`, 'ungültiges Zeichen in der Ausgabe').toBeNull();
      // also not as a character reference such as &#1; (the reader rejects those)
      const gelesen = rssLesen(xml);
      expect(gelesen.kanal.title).toMatch(/^K.*L$/su);
      expect(gelesen.kanal.description).toMatch(/^M.*N$/su);
      expect(gelesen.eintraege[0].title).toMatch(/^A.*B$/su);
      expect(gelesen.eintraege[0].description).toMatch(/^C.*D$/su);
    },
  );

  it('keeps valid characters: tab, line feed, umlauts, typographic quotes, characters outside the BMP', () => {
    const text = 'Äpfel, Öfen, Übermut, Straße\t„Funken“ ‚Stahl‘ 🔥 \uE000 \uFFFD\nzweite Zeile';
    const gelesen = rssLesen(rssFeed(kanal([{ ...NEU, title: text, description: text }])));
    expect(gelesen.eintraege[0].title).toBe(text);
    expect(gelesen.eintraege[0].description).toBe(text);
  });
});

describe('rssFeed: invalid dates', () => {
  it('rfc822 throws for an invalid date instead of writing "Invalid Date"', () => {
    expect(() => rfc822(new Date('kein Datum'))).toThrow();
    expect(() => rfc822(new Date(Number.NaN))).toThrow();
  });

  it.each([
    ['the only entry', [{ ...NEU, pubDate: new Date('2026-13-45') }]],
    ['an entry after valid ones', [NEU, ALT, { ...ALT, pubDate: new Date('kein Datum') }]],
  ])('rssFeed throws when %s has an invalid date', (_, eintraege) => {
    expect(() => rssFeed(kanal(eintraege))).toThrow();
  });
});
