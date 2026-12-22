// Number and unit on one line (operator decision of 22 December 2026, site/CLAUDE.md), the rule of src/lib/einheiten.ts:
// - einheitenSchuetzen: the whitespace between a number and a unit becomes one no-break space, for every unit of the
//   list (written out here, not read from the module), with decimal comma and decimal point, at the end of a range
//   ("2 bis 6 cm": only before the unit), before punctuation, ² and ³, and after a soft line break of the source.
//   Nothing else changes: numbers before words ("11 Striker"), words that begin like a unit ("5 geeignete", "3 mal",
//   "10 Zollstöcke"), "in" (in English mostly the word: "Beast 8 in the hand"), dates, URLs, a unit without a number
//   before it. Decided here: "8 inches" counts as a unit, like "8 inch". A second run changes nothing.
// - einheitenImHtml: the same in the text of rendered HTML only: attributes (alt, title, href, id, data-label, also with
//   ">" in a quoted value), comments and the content of code, pre, kbd, samp, script and style stay as they are, also
//   nested and in upper case; after the end of code the text is treated again. Inline markup between number and unit
//   (`**6** cm`, `6 *cm*`) does not separate them: the space is protected there too. Between block elements (table
//   cells, paragraphs) nothing is inserted. A second run changes nothing.
// The built pages (articles, product texts, meta tags, JSON-LD, Markdown versions, llms.txt): tests/e2e/einheiten.spec.ts.
import { describe, expect, it } from 'vitest';
import { einheitenImHtml, einheitenSchuetzen } from '../../src/lib/einheiten';

const NB = '\u00a0';

/** The supported units, written out. */
const EINHEITEN = [
  'mm',
  'cm',
  'km',
  'm',
  'µm',
  'mg',
  'g',
  'kg',
  'oz',
  'lb',
  'lbs',
  '°C',
  '°F',
  '%',
  'inch',
  'inches',
  'Zoll',
  'kB',
  'KB',
  'MB',
  'GB',
  'HRC',
  'HV',
];

describe('einheitenSchuetzen', () => {
  it.each(EINHEITEN)('protects the space before %s, German with decimal comma and English with decimal point', (e) => {
    expect(einheitenSchuetzen(`Gemessen habe ich 1,5 ${e} am Stab.`)).toBe(`Gemessen habe ich 1,5${NB}${e} am Stab.`);
    expect(einheitenSchuetzen(`I measured 1.5 ${e} on the rod.`)).toBe(`I measured 1.5${NB}${e} on the rod.`);
    expect(einheitenSchuetzen(`20 ${e}`)).toBe(`20${NB}${e}`);
  });

  it.each([
    ['Der Stab ist 20 cm lang.', `Der Stab ist 20${NB}cm lang.`],
    [
      'Auflösung 0,01 g, Durchmesser auf 0,01 mm gerundet',
      `Auflösung 0,01${NB}g, Durchmesser auf 0,01${NB}mm gerundet`,
    ],
    ['About 2.8 g (0.1 oz) per rod', `About 2.8${NB}g (0.1${NB}oz) per rod`],
    ['20.000 mm Weg', `20.000${NB}mm Weg`],
    ['Werte um 3000 °C und unter 15 °C', `Werte um 3000${NB}°C und unter 15${NB}°C`],
    ['50 % der Gesamtlänge', `50${NB}% der Gesamtlänge`],
    ['Beast 8 (8 inch)', `Beast 8 (8${NB}inch)`],
    ['Beast 8 Zoll', `Beast 8${NB}Zoll`],
    ['a blade of 8 inches', `a blade of 8${NB}inches`],
    ['höchstens 30 MB', `höchstens 30${NB}MB`],
    ['Härte 58 HRC', `Härte 58${NB}HRC`],
  ])('protects %j', (text, erwartet) => {
    expect(einheitenSchuetzen(text)).toBe(erwartet);
  });

  it.each([
    ['2 bis 6 cm lang', `2 bis 6${NB}cm lang`],
    ['2 to 6 cm long', `2 to 6${NB}cm long`],
    ['nur 10 bis 13,5 cm lang', `nur 10 bis 13,5${NB}cm lang`],
    ['von 3,0 cm bis 9,0 cm', `von 3,0${NB}cm bis 9,0${NB}cm`],
    ['from 3.0 cm to 9.0 cm', `from 3.0${NB}cm to 9.0${NB}cm`],
    ['2–6 cm', `2–6${NB}cm`],
    ['mit 2 × 2 cm gemessen', `mit 2 × 2${NB}cm gemessen`],
  ])('protects only the space before the unit in the range %j', (text, erwartet) => {
    expect(einheitenSchuetzen(text)).toBe(erwartet);
  });

  it.each(['.', ',', ';', ':', '!', '?', ')', ']', '“', '‘', '"', '/', '-', '…'])(
    'protects the space before a unit followed by %j',
    (zeichen) => {
      expect(einheitenSchuetzen(`etwa 6 cm${zeichen} weiter`)).toBe(`etwa 6${NB}cm${zeichen} weiter`);
      expect(einheitenSchuetzen(`etwa 6 cm${zeichen}`)).toBe(`etwa 6${NB}cm${zeichen}`);
    },
  );

  it.each([
    ['2 m² Fläche', `2${NB}m² Fläche`],
    ['1 cm³ Ferrocerium', `1${NB}cm³ Ferrocerium`],
    ['Dichte 6 g/cm³', `Dichte 6${NB}g/cm³`],
  ])('protects the space before a unit with an exponent or a fraction: %j', (text, erwartet) => {
    expect(einheitenSchuetzen(text)).toBe(erwartet);
  });

  it.each([
    ['20\ncm', `20${NB}cm`],
    ['20\r\ncm', `20${NB}cm`],
    ['20\tcm', `20${NB}cm`],
    ['20   cm', `20${NB}cm`],
    ['20 \n cm', `20${NB}cm`],
  ])('replaces any whitespace between number and unit by one no-break space: %j', (text, erwartet) => {
    expect(einheitenSchuetzen(text)).toBe(erwartet);
  });

  it.each([
    '11 Striker',
    '5 geeignete Stäbe',
    '5 gute Kanten',
    '3 mal geschabt',
    'Ich habe 10 Zollstöcke',
    '2 Kanten',
    'Beast 8 in the hand',
    'Platz 3 von 13',
    'Rank 2 of 13',
    'Stand: 22.12.2026',
    'am 22. Dezember 2026',
    '22 December 2026',
    '2026-12-22',
    'Dezember 2026 mit Fragezeichen',
    'in cm gemessen',
    'Länge (cm)',
    'cm 5',
    'https://example.org/stab-20-cm/?l=20%20cm',
    '',
  ])('leaves %j as it is', (text) => {
    expect(einheitenSchuetzen(text)).toBe(text);
  });

  it('leaves spaces that are already protected or narrow as they are', () => {
    expect(einheitenSchuetzen(`20${NB}cm`)).toBe(`20${NB}cm`);
    expect(einheitenSchuetzen('20\u202fcm')).toBe('20\u202fcm');
    expect(einheitenSchuetzen('20\u2009cm')).toBe('20\u2009cm');
  });

  it('changes nothing but the spaces before units, and a second run changes nothing', () => {
    const text =
      'Achte beim Striker zuerst auf die Kante: härter als der Stab, scharf, 2 bis 6 cm lang, mindestens zwei davon. ' +
      '11 Striker, 5 geeignete, 3 mal, 0,01 g, 2.8 g (0.1 oz), 50 %, 8 inches, Stand 22.12.2026.';
    const einmal = einheitenSchuetzen(text);
    expect(einmal.split(NB).length - 1).toBe(6);
    expect(einmal.replaceAll(NB, ' ')).toBe(text);
    expect(einheitenSchuetzen(einmal)).toBe(einmal);
  });
});

describe('einheitenImHtml', () => {
  it.each([
    ['<p>Der Stab ist 20 cm lang.</p>', `<p>Der Stab ist 20${NB}cm lang.</p>`],
    ['<p>Der Stab ist 20\ncm lang.</p>', `<p>Der Stab ist 20${NB}cm lang.</p>`],
    ['<li>Kanten mit je 9,0 cm.</li>', `<li>Kanten mit je 9,0${NB}cm.</li>`],
    ['<td>1.6 cm and 3.1 cm</td>', `<td>1.6${NB}cm and 3.1${NB}cm</td>`],
    ['<p>&lt;5 cm&gt; &amp; 2 g</p>', `<p>&lt;5${NB}cm&gt; &amp; 2${NB}g</p>`],
    ['<p><strong>20 cm</strong> lang</p>', `<p><strong>20${NB}cm</strong> lang</p>`],
  ])('protects the text of %j', (html, erwartet) => {
    expect(einheitenImHtml(html)).toBe(erwartet);
  });

  it('leaves attributes as they are: alt, title, href, id, data-label, also with ">" in a quoted value', () => {
    const html =
      '<h2 id="2-bis-6-cm"><a href="#2-bis-6-cm" title="2 bis 6 cm">2 bis 6 cm</a></h2>' +
      '<img src="/a.png" alt="Stab, 20 cm lang" title=\'5 g\'>' +
      '<a href="https://example.org/?l=20 cm" aria-label="20 cm, Seite > 5 g">20 cm</a>' +
      '<td data-label="Länge 20 cm">20 cm</td>' +
      '<span title="a > 5 g">5 g</span><span title=\'a > 5 g "x"\'>5 g</span>';
    expect(einheitenImHtml(html)).toBe(
      '<h2 id="2-bis-6-cm"><a href="#2-bis-6-cm" title="2 bis 6 cm">2 bis 6' +
        NB +
        'cm</a></h2>' +
        '<img src="/a.png" alt="Stab, 20 cm lang" title=\'5 g\'>' +
        '<a href="https://example.org/?l=20 cm" aria-label="20 cm, Seite > 5 g">20' +
        NB +
        'cm</a>' +
        `<td data-label="Länge 20 cm">20${NB}cm</td>` +
        `<span title="a > 5 g">5${NB}g</span><span title='a > 5 g "x"'>5${NB}g</span>`,
    );
  });

  it.each([
    '<code>5 cm</code>',
    '<CODE>5 cm</CODE>',
    '<pre><code>x = 5 cm\n</code></pre>',
    '<pre class="astro-code" tabindex="0"><code><span class="line"><span>Länge 5 cm</span></span></code></pre>',
    '<kbd>5 g</kbd>',
    '<samp>5 MB</samp>',
    '<script>const a = "5 cm";</script>',
    '<script type="application/ld+json">{"text":"2 bis 6 cm"}</script>',
    '<style>p::after { content: "5 cm"; }</style>',
    '<!-- 5 cm -->',
    '<p>Stand: <time datetime="2026-12-22">22. Dezember 2026</time>, 11 Striker, 5 geeignete, 3 mal</p>',
    '<p><a href="https://example.org/stab-20-cm/">https://example.org/stab-20-cm/</a></p>',
    `<p>schon 20${NB}cm</p>`,
  ])('leaves %j as it is', (html) => {
    expect(einheitenImHtml(html)).toBe(html);
  });

  it('treats the text after the end of code again, and a comment does not open code', () => {
    expect(einheitenImHtml('<p><code>5 cm</code> sind 5 cm</p>')).toBe(`<p><code>5 cm</code> sind 5${NB}cm</p>`);
    expect(einheitenImHtml('<pre><code>5 cm</code></pre><p>5 cm</p>')).toBe(
      `<pre><code>5 cm</code></pre><p>5${NB}cm</p>`,
    );
    expect(einheitenImHtml('<!-- <code> --><p>5 cm</p>')).toBe(`<!-- <code> --><p>5${NB}cm</p>`);
    expect(einheitenImHtml('<!-- </code> --><code>5 cm</code>')).toBe('<!-- </code> --><code>5 cm</code>');
  });

  it.each([
    ['<p><strong>6</strong> cm lang</p>', `<p><strong>6</strong>${NB}cm lang</p>`],
    ['<p>6 <em>cm</em> lang</p>', `<p>6${NB}<em>cm</em> lang</p>`],
    ['<p>Länge <a href="/x/">20</a> cm</p>', `<p>Länge <a href="/x/">20</a>${NB}cm</p>`],
  ])('protects the space when inline markup stands between number and unit: %j', (html, erwartet) => {
    expect(einheitenImHtml(html)).toBe(erwartet);
  });

  it.each(['<tr><td>20</td>\n<td>cm</td></tr>', '<p>Gewicht in Gramm: 6</p>\n<p>g steht für Gramm.</p>'])(
    'inserts nothing between block elements: %j',
    (html) => {
      expect(einheitenImHtml(html)).toBe(html);
    },
  );

  it('changes nothing but the spaces before units in the text, and a second run changes nothing', () => {
    const html =
      '<h2 id="kanten-2-bis-6-cm">Kanten: 2 bis 6 cm</h2>\n<p>Der Stab ist 20\ncm lang, ' +
      '<a href="../x/" title="20 cm">11 Striker</a>, <code>5 cm</code>, 0,01 g.</p>\n' +
      '<img alt="je 9,0 cm" src="/b.svg">';
    const einmal = einheitenImHtml(html);
    expect(einmal).toBe(
      `<h2 id="kanten-2-bis-6-cm">Kanten: 2 bis 6${NB}cm</h2>\n<p>Der Stab ist 20${NB}cm lang, ` +
        `<a href="../x/" title="20 cm">11 Striker</a>, <code>5 cm</code>, 0,01${NB}g.</p>\n` +
        '<img alt="je 9,0 cm" src="/b.svg">',
    );
    expect(einheitenImHtml(einmal)).toBe(einmal);
  });
});
