// Readers for the RSS feed (/rss.xml), shared by tests/unit/rss.test.ts (the pure builder in
// src/lib/rss.ts) and tests/e2e/rss-feed.spec.ts (the built feed). Pure functions only: vitest
// imports this file, so it must not load Playwright.
//
// Written out here on purpose instead of using a package (none is approved for XML, site/CLAUDE.md)
// or anything from src/: a wrong escape in the site code must fail the tests, not become their
// expectation. The XML reader is strict about what XML 1.0 and Namespaces in XML 1.0 call
// well-formed for documents without a DTD (no DOCTYPE, so only the five predefined entities);
// tests/unit/rss.test.ts checks the reader itself on small examples, and the browser test compares
// it with the browser's DOMParser on the real feed.

/** Namespace of atom:link (RFC 4287); the only foreign address the feed may contain. */
export const ATOM_NS = 'http://www.w3.org/2005/Atom';
const XML_NS = 'http://www.w3.org/XML/1998/namespace';
const XMLNS_NS = 'http://www.w3.org/2000/xmlns/';

export interface XmlElement {
  /** Qualified name as written, e.g. 'atom:link'. */
  name: string;
  /** Local name without prefix, e.g. 'link'. */
  lokal: string;
  /** Namespace URI, '' for none. */
  ns: string;
  /** Attribute values with references resolved, keyed by the name as written. */
  attrs: Record<string, string>;
  kinder: (XmlElement | string)[];
}

export interface XmlDokument {
  /** The XML declaration, null if the document has none. */
  deklaration: { version: string; encoding?: string; standalone?: string } | null;
  wurzel: XmlElement;
}

export class XmlFehler extends Error {}

/** A character outside the XML 1.0 Char production (control characters, surrogates, U+FFFE, U+FFFF). */
export const KEIN_XML_ZEICHEN = /[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/u;
const NAME = /[\p{L}_:][\p{L}\p{N}\p{Mn}\p{Mc}._:\u00B7-]*/uy;
const REFERENZ = /&(?:(amp|lt|gt|quot|apos)|#([0-9]+)|#x([0-9a-fA-F]+));/y;
const BENANNT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const DEKLARATION =
  /<\?xml\s+version\s*=\s*(["'])(1\.[0-9]+)\1(?:\s+encoding\s*=\s*(["'])([A-Za-z][A-Za-z0-9._-]*)\3)?(?:\s+standalone\s*=\s*(["'])(yes|no)\5)?\s*\?>/y;

const zeichenCode = (z: string) => `U+${z.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`;

/** Resolves the five predefined entities and character references; anything else with "&" is an error. */
function referenzen(roh: string, wo: string): string {
  let aus = '';
  let pos = 0;
  for (let k = roh.indexOf('&'); k >= 0; k = roh.indexOf('&', pos)) {
    aus += roh.slice(pos, k);
    REFERENZ.lastIndex = k;
    const m = REFERENZ.exec(roh);
    if (!m) throw new XmlFehler(`nicht maskiertes "&" ${wo}: ${JSON.stringify(roh.slice(k, k + 12))}`);
    if (m[1]) aus += BENANNT[m[1]];
    else {
      const code = m[2] !== undefined ? parseInt(m[2], 10) : parseInt(m[3], 16);
      if (!(code <= 0x10ffff) || KEIN_XML_ZEICHEN.test(String.fromCodePoint(code)))
        throw new XmlFehler(`Zeichenreferenz ${m[0]} ${wo} ist kein XML-Zeichen`);
      aus += String.fromCodePoint(code);
    }
    pos = REFERENZ.lastIndex;
  }
  return aus + roh.slice(pos);
}

/** Parses a complete XML document strictly; throws XmlFehler with the reason if it is not well-formed. */
export function parseXml(eingabe: string): XmlDokument {
  // line ends are normalised before parsing (XML 1.0, 2.11)
  const s = eingabe.replace(/\r\n?/g, '\n');
  const falsch = KEIN_XML_ZEICHEN.exec(s);
  if (falsch) throw new XmlFehler(`kein XML-Zeichen ${zeichenCode(falsch[0])} an Stelle ${falsch.index}`);
  let i = s.startsWith('\uFEFF') ? 1 : 0;

  const leer = () => {
    while (i < s.length && /[ \t\n]/.test(s[i])) i += 1;
  };
  const name = (): string => {
    NAME.lastIndex = i;
    const m = NAME.exec(s);
    if (!m) throw new XmlFehler(`Name erwartet an Stelle ${i}: ${JSON.stringify(s.slice(i, i + 12))}`);
    i = NAME.lastIndex;
    return m[0];
  };
  const erwarte = (text: string) => {
    if (!s.startsWith(text, i)) throw new XmlFehler(`"${text}" erwartet an Stelle ${i}`);
    i += text.length;
  };
  const kommentar = () => {
    const ende = s.indexOf('-->', i + 4);
    if (ende < 0) throw new XmlFehler('Kommentar ohne Ende');
    const inhalt = s.slice(i + 4, ende);
    if (inhalt.includes('--') || inhalt.endsWith('-')) throw new XmlFehler('"--" im Kommentar');
    i = ende + 3;
  };
  const verarbeitung = () => {
    i += 2;
    const ziel = name();
    if (ziel.toLowerCase() === 'xml') throw new XmlFehler(`XML-Deklaration nicht am Anfang (Stelle ${i})`);
    const ende = s.indexOf('?>', i);
    if (ende < 0) throw new XmlFehler(`Verarbeitungsanweisung <?${ziel} ohne Ende`);
    i = ende + 2;
  };
  /** Comments, processing instructions and white space outside the root element. */
  const sonstiges = () => {
    for (;;) {
      leer();
      if (s.startsWith('<!--', i)) kommentar();
      else if (s.startsWith('<!DOCTYPE', i)) throw new XmlFehler('DOCTYPE wird nicht unterstützt');
      else if (s.startsWith('<?', i)) verarbeitung();
      else return;
    }
  };

  const element = (umgebung: Map<string, string>): XmlElement => {
    i += 1;
    const qname = name();
    const attrs: Record<string, string> = {};
    let ohneInhalt = false;
    for (;;) {
      const vorher = i;
      leer();
      if (s.startsWith('/>', i)) {
        i += 2;
        ohneInhalt = true;
        break;
      }
      if (s[i] === '>') {
        i += 1;
        break;
      }
      if (i >= s.length) throw new XmlFehler(`<${qname}> ohne Ende`);
      if (i === vorher) throw new XmlFehler(`Leerraum vor dem Attribut fehlt in <${qname}> an Stelle ${i}`);
      const attr = name();
      leer();
      erwarte('=');
      leer();
      const q = s[i];
      if (q !== '"' && q !== "'") throw new XmlFehler(`Attribut ${attr} in <${qname}> ohne Anführungszeichen`);
      const ende = s.indexOf(q, i + 1);
      if (ende < 0) throw new XmlFehler(`Attribut ${attr} in <${qname}> ohne Ende`);
      const roh = s.slice(i + 1, ende);
      if (roh.includes('<')) throw new XmlFehler(`"<" im Attribut ${attr} von <${qname}>`);
      if (attr in attrs) throw new XmlFehler(`Attribut ${attr} doppelt in <${qname}>`);
      // attribute value normalisation for CDATA attributes (XML 1.0, 3.3.3)
      attrs[attr] = referenzen(roh.replace(/[\t\n]/g, ' '), `im Attribut ${attr} von <${qname}>`);
      i = ende + 1;
    }

    const bereich = new Map(umgebung);
    for (const [a, wert] of Object.entries(attrs)) {
      if (a === 'xmlns') bereich.set('', wert);
      else if (a.startsWith('xmlns:')) {
        if (wert === '') throw new XmlFehler(`leere Namensraum-Bindung ${a}`);
        bereich.set(a.slice(6), wert);
      }
    }
    const aufloesen = (q: string, fuerAttribut: boolean): [string, string] => {
      const doppelpunkt = q.indexOf(':');
      if (doppelpunkt < 0) return [fuerAttribut ? '' : (bereich.get('') ?? ''), q];
      const praefix = q.slice(0, doppelpunkt);
      const lokal = q.slice(doppelpunkt + 1);
      if (praefix === '' || lokal === '' || lokal.includes(':')) throw new XmlFehler(`ungültiger Name ${q}`);
      if (praefix === 'xml') return [XML_NS, lokal];
      if (praefix === 'xmlns') return [XMLNS_NS, lokal];
      const ns = bereich.get(praefix);
      if (ns === undefined) throw new XmlFehler(`Präfix ${praefix} in ${q} ist nicht gebunden`);
      return [ns, lokal];
    };
    const [ns, lokal] = aufloesen(qname, false);
    const erweitert = new Set<string>();
    for (const a of Object.keys(attrs)) {
      if (a === 'xmlns') continue;
      const schluessel = aufloesen(a, true).join(' ');
      if (erweitert.has(schluessel)) throw new XmlFehler(`Attribut ${a} doppelt in <${qname}>`);
      erweitert.add(schluessel);
    }

    const kinder: (XmlElement | string)[] = [];
    const text = (t: string) => {
      if (t === '') return;
      if (typeof kinder[kinder.length - 1] === 'string') kinder[kinder.length - 1] += t;
      else kinder.push(t);
    };
    while (!ohneInhalt) {
      if (i >= s.length) throw new XmlFehler(`</${qname}> fehlt`);
      if (s.startsWith('</', i)) {
        i += 2;
        const zu = name();
        leer();
        erwarte('>');
        if (zu !== qname) throw new XmlFehler(`</${zu}> schließt <${qname}>`);
        break;
      }
      if (s.startsWith('<!--', i)) kommentar();
      else if (s.startsWith('<![CDATA[', i)) {
        const ende = s.indexOf(']]>', i + 9);
        if (ende < 0) throw new XmlFehler('CDATA-Abschnitt ohne Ende');
        text(s.slice(i + 9, ende));
        i = ende + 3;
      } else if (s.startsWith('<?', i)) verarbeitung();
      else if (s.startsWith('<!', i)) throw new XmlFehler(`Deklaration im Inhalt von <${qname}>`);
      else if (s[i] === '<') kinder.push(element(bereich));
      else {
        const ende = s.indexOf('<', i) < 0 ? s.length : s.indexOf('<', i);
        const roh = s.slice(i, ende);
        if (roh.includes(']]>')) throw new XmlFehler(`"]]>" im Text von <${qname}>`);
        text(referenzen(roh, `im Text von <${qname}>`));
        i = ende;
      }
    }
    return { name: qname, lokal, ns, attrs, kinder };
  };

  let deklaration: XmlDokument['deklaration'] = null;
  DEKLARATION.lastIndex = i;
  const d = DEKLARATION.exec(s);
  if (d) {
    deklaration = { version: d[2], encoding: d[4], standalone: d[6] };
    i = DEKLARATION.lastIndex;
  } else if (/^<\?xml[\s?]/.test(s.slice(i, i + 6))) throw new XmlFehler('fehlerhafte XML-Deklaration');
  sonstiges();
  if (s[i] !== '<') throw new XmlFehler(`Wurzelelement erwartet an Stelle ${i}`);
  const wurzel = element(new Map());
  sonstiges();
  if (i < s.length)
    throw new XmlFehler(`Inhalt nach dem Wurzelelement an Stelle ${i}: ${JSON.stringify(s.slice(i, i + 20))}`);
  return { deklaration, wurzel };
}

/** Child elements with the local name (and namespace, '' for none). */
export const kinder = (el: XmlElement, lokal: string, ns = ''): XmlElement[] =>
  el.kinder.filter((k): k is XmlElement => typeof k !== 'string' && k.lokal === lokal && k.ns === ns);

/** All child elements. */
export const elemente = (el: XmlElement): XmlElement[] =>
  el.kinder.filter((k): k is XmlElement => typeof k !== 'string');

/** Text content of an element and all its descendants. */
export const textVon = (el: XmlElement): string =>
  el.kinder.map((k) => (typeof k === 'string' ? k : textVon(k))).join('');

/** Every element of the tree, the element itself first. */
export const alleElemente = (el: XmlElement): XmlElement[] => [el, ...elemente(el).flatMap(alleElemente)];

function einzig(el: XmlElement, lokal: string, ns = ''): XmlElement {
  const treffer = kinder(el, lokal, ns);
  if (treffer.length !== 1) throw new XmlFehler(`<${lokal}> ${treffer.length}-mal in <${el.name}> statt genau einmal`);
  return treffer[0];
}

export interface RssEintragGelesen {
  title: string;
  link: string;
  guid: string;
  /** Value of isPermaLink on <guid>, null if absent. */
  isPermaLink: string | null;
  pubDate: string;
  description: string;
  /** Child elements as "namespace local" ('' namespace for RSS elements), in document order. */
  elemente: string[];
}

export interface RssGelesen {
  deklaration: XmlDokument['deklaration'];
  version: string | undefined;
  kanal: {
    title: string;
    link: string;
    description: string;
    language: string;
    /** Every atom:link of the channel with its attributes. */
    atomLinks: Record<string, string>[];
  };
  eintraege: RssEintragGelesen[];
}

/** Reads an RSS 2.0 document from an element tree (from parseXml or from the browser's DOMParser). */
export function rssAusBaum(wurzel: XmlElement, deklaration: XmlDokument['deklaration'] = null): RssGelesen {
  if (wurzel.lokal !== 'rss' || wurzel.ns !== '') throw new XmlFehler(`Wurzel <${wurzel.name}> statt <rss>`);
  const kanal = einzig(wurzel, 'channel');
  return {
    deklaration,
    version: wurzel.attrs.version,
    kanal: {
      title: textVon(einzig(kanal, 'title')),
      link: textVon(einzig(kanal, 'link')),
      description: textVon(einzig(kanal, 'description')),
      language: textVon(einzig(kanal, 'language')),
      atomLinks: kinder(kanal, 'link', ATOM_NS).map((l) => l.attrs),
    },
    eintraege: kinder(kanal, 'item').map((item) => {
      const guid = einzig(item, 'guid');
      return {
        title: textVon(einzig(item, 'title')),
        link: textVon(einzig(item, 'link')),
        guid: textVon(guid),
        isPermaLink: guid.attrs.isPermaLink ?? null,
        pubDate: textVon(einzig(item, 'pubDate')),
        description: textVon(einzig(item, 'description')),
        elemente: elemente(item).map((e) => `${e.ns} ${e.lokal}`),
      };
    }),
  };
}

/** Parses and reads an RSS 2.0 document; throws XmlFehler if it is not well-formed or not RSS. */
export function rssLesen(xml: string): RssGelesen {
  const dok = parseXml(xml);
  return rssAusBaum(dok.wurzel, dok.deklaration);
}

/** The elements RSS 2.0 defines for an item (rssboard.org); anything else would be an extension. */
export const RSS_ITEM_ELEMENTE = [
  'title',
  'link',
  'description',
  'author',
  'category',
  'comments',
  'enclosure',
  'guid',
  'pubDate',
  'source',
] as const;

const MONATE = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WOCHENTAGE = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const ZONEN: Record<string, number> = {
  UT: 0,
  GMT: 0,
  EST: -300,
  EDT: -240,
  CST: -360,
  CDT: -300,
  MST: -420,
  MDT: -360,
  PST: -480,
  PDT: -420,
};
/**
 * date-time of RFC 822 (section 5) with the four-digit year RSS asks for (RSS Best Practices
 * Profile): "[Wed, ]02 Dec 2026 07:11[:03] GMT". Military one-letter zones are left out
 * (RFC 1123 calls them unreliable).
 */
const RFC822 = new RegExp(
  `^(?:(${WOCHENTAGE.join('|')}), )?(\\d{1,2}) (${MONATE.join('|')}) (\\d{4}) (\\d{2}):(\\d{2})(?::(\\d{2}))? (${Object.keys(ZONEN).join('|')}|[+-]\\d{4})$`,
);

/**
 * Reads an RFC 822 date. Returns the calendar date as written ("2026-10-22") and the instant in
 * milliseconds; throws if the form is wrong, the day does not exist or the weekday does not match.
 */
export function rfc822Lesen(text: string): { datum: string; zeitpunkt: number } {
  const m = RFC822.exec(text);
  if (!m) throw new Error(`kein RFC-822-Datum mit vierstelligem Jahr: ${JSON.stringify(text)}`);
  const [, wochentag, tag, monatName, jahr, stunde, minute, sekunde = '00', zone] = m;
  const monat = MONATE.indexOf(monatName);
  const kalender = new Date(Date.UTC(Number(jahr), monat, Number(tag)));
  if (kalender.getUTCMonth() !== monat || Number(tag) < 1) throw new Error(`Tag gibt es nicht: ${text}`);
  if (Number(stunde) > 23 || Number(minute) > 59 || Number(sekunde) > 59) throw new Error(`Uhrzeit ungültig: ${text}`);
  if (wochentag !== undefined && WOCHENTAGE[kalender.getUTCDay()] !== wochentag)
    throw new Error(`Wochentag passt nicht zum Datum: ${text}`);
  const versatz =
    zone in ZONEN
      ? ZONEN[zone]
      : (zone[0] === '-' ? -1 : 1) * (Number(zone.slice(1, 3)) * 60 + Number(zone.slice(3, 5)));
  const zeitpunkt =
    Date.UTC(Number(jahr), monat, Number(tag), Number(stunde), Number(minute), Number(sekunde)) - versatz * 60_000;
  const datum = `${jahr}-${String(monat + 1).padStart(2, '0')}-${String(Number(tag)).padStart(2, '0')}`;
  return { datum, zeitpunkt };
}
