// The operator's own measurements of dimensions (docs/spec-daten.md) on the delivered site; the values, headings,
// markings and wording of the two comparison pages are checked from the source in tests/unit/messdaten.test.ts.
//
// - Nothing the site delivers (every page, the 404 page, the Markdown versions, llms.txt, RSS, sitemaps, scripts,
//   styles) carries the internal provenance of the measurement file: program names (Notion), photo names (IMG_0824),
//   the file's own labels ("Datenbasis", "Legende, Datenstand", "laut Notiz", "laut Rangliste"), spreadsheet names
//   (.xlsx) or the key herkunft_intern. The product files keep it for traceability only. Nor does any delivered text
//   name a photo as the origin of a dimension („aus einem Foto vermessen“, „aus Foto“ ...; operator, 2 January 2027:
//   he measured the diameters and holes himself). And no page has a schema.org
//   Product or Review for a product with measurements alone: only a product with a test of its own (`eigenerTest` in
//   src/content/produkte, none on 11 December 2026) may have one. Nor does any delivered text say that the ignition
//   tests are not published yet (operator's decision of 17 December 2026; the patterns, and the branches the real data
//   do not show: tests/e2e/zuendtest-stand.ts, tests/unit/zuendtest-stand.test.ts). Nor does any delivered text call
//   the cards of the sets a table ("Vergleichstabelle" / "comparison table", "Tabelle mit meinen eigenen Maßen",
//   "Produkttabelle mit eigenen Maßen" ...; operator's decision 2 of 18 December 2026), while the meta descriptions, the
//   link of the set finder and llms.txt name the overview. Nor does any delivered text name the minimum cord
//   ("Mindestschnur" / "minimum cord length"; operator's decision of 25 December 2026), while the hint box under the
//   cards says in his words what the buffer does not tell, and the product files keep `mindestschnur_cm`. Nor does any
//   page, Markdown version or llms.txt name the Silent Bushcraft XXXL + Sharpal 129N without „zu weich“ / "too soft" in
//   the same list item, table row, box of the set finder or paragraph (operator, 1 January 2027). Runs against
//   the delivered site
//   (astro preview, in the CI the Docker image), because "npm test" runs the unit tests before the build. One project:
//   what the server delivers does not depend on viewport or colour scheme.
// - The cards of the sets of each comparison page (one framed card per measured set, Messdaten.astro), in one page load
//   per page in mobil-hell at the width of a phone (390 px, the default font size), then widened to 1280 px (the cards of
//   wide screens; measured here, not again in desktop-dunkel). At both widths: the page does not scroll sideways; one
//   card per set, in one column across the list, each with a frame on all four sides, by rank ("X von 13, berechnet"),
//   equal ranks by name; the name larger than labels and values; the five values (overall rank, usable rod length with
//   its share and bar, sharp edges, usable striker handle, cord buffer) shown in their card, the buffer's "berechnet" /
//   "calculated" after its label and smaller than it, none for the set without cord ("keine Schnur"; operator,
//   25 December 2026), at 390 px the rows of handle and buffer each on one line, label and value side by side (in the
//   font of the CI, DejaVu Sans, as well: run locally with it per fontconfig); the note under the name of exactly the
//   three cards that have one (src/lib/set-hinweise.ts), shown on the closed card, below the name and aligned with it,
//   above the values (390 px) or above the marks and left of the values (1280 px); the rank's "berechnet" / "calculated" smaller and lighter than
//   the number, the comma right after the number, at 390 px "berechnet" under the number, at 1280 px after the comma on
//   its line (operator's decision 6 of 18 December 2026); the share a second definition of the usable rod length, on a
//   line of its own under the number, the percent and its bar side by side on that line, the percent first (decision
//   1), shown "58 % berechnet" and read "58 % der Gesamtlänge, berechnet" (the words after the percentage its only
//   visually hidden part, docs/spec-daten.md change 1.4), its "berechnet" as large as the percentage; the decorative
//   bar of the usable share drawn (visible, in its definition, the
//   overall length of the longest rod across the whole bar, the usable part in another colour on top and never longer
//   than the overall length; its widths on the scale are checked from the source in the unit test); the marks "Für
//   Kinder geeignet" / "Für Linkshänder geeignet" exactly where the product files say "ja", shown, in their card, side
//   by side where they fit and one under the other only where they do not, never over each other or past their list
//   (set-marken.ts; decision 1; one under the other allowed on a phone and on the desktop since the release of the
//   ribbons, band C2, 18 December 2026, which dropped the former rule "side by side at 360 px"; an annotation names
//   per page whether they stand side by side at 390 px in the page font of the run); each mark a ribbon: its star and
//   its words inside the ribbon, clear of its padding and so of the notch at its end, the star before the words, the
//   words bold at the root font size (set-marken.ts), white on --forest with a contrast of at least 4.5:1 in the light
//   scheme (at 390 px) and in the dark one (the same page switched to the dark scheme at 1280 px, not again in
//   desktop-dunkel; the contrasts found are annotations), and in forced colours (the same page, 1280 px) each mark with
//   a solid border on all four sides and no clip-path, so its outline stays; the thumbnail exactly on the sets of
//   src/lib/set-fotos.ts, loaded, 5 rem wide in its proportions, left of the name, its <picture> the grid item of the
//   area "bild" of the head, at its top left, the image filling it (at 390 px that area is the row of the name, at
//   1280 px it spans every row of the head, beside name and marks); "Alle Maße" below the head across the whole card. At 390 px the
//   values below name and thumbnail and the marks below the values, and nothing of a card past its inner edge, past
//   the viewport or cut off (seitenlage in ueberlauf.ts), with every "Alle Maße" closed as delivered and again with all
//   open; at 1280 px the values right of the name, the marks under the name, the thumbnail left of both, and the block
//   "Eignung" of an open "Alle Maße" in a row of its own below the three blocks of values, across the whole grid. Since
//   30 December 2026 (operator) the note under the marks of the Ödland XXL 20 cm, on that card alone: shown on the
//   closed card (outside "Alle Maße"), below its marks and aligned with them, in the card, clear of the values at
//   1280 px, its two links to the three best strikers and to the cord calculator in the language. A
//   screen reader gets per card the thumbnail by its alt text and no bar, the name as a heading of level 4 (a link only
//   with the name), its note as a paragraph, the note under the marks as a paragraph with its two links, the five values as term and definitions (the usable rod length two: the
//   number and its share), read as shown, the share with its hidden words ("1 von 13, berechnet", "11,7 cm", "50 % der
//   Gesamtlänge, berechnet", "2", "9 cm", "keine Schnur"), the marks as a list, each list item its words and nothing else (the star of the ribbon not in the tree),
//   "Alle Maße" as a group
//   named with the set. Every "Alle Maße" is closed as delivered, nothing of its blocks shown; Enter on the first summary
//   opens it alone and shows its four blocks, named by their titles (headings of level 5); "Begriffe erklärt" (a heading
//   of level 4) is closed too, the space key shows all its terms. At twice the size with every block open
//   (tabellen-schriftgroesse.spec.ts), page overflow and focusable scroll areas at 320 and 360 px
//   (schriftgroesse-alle-seiten.spec.ts) and axe (seiten.spec.ts) the cards are checked with all other pages. The
//   keyboard, not a click, opens the blocks (a click waits for the smooth scroll of the page).
// - The mark "Annahme" / "assumption" of the free cord length and of the buffer (since 25 December 2026) of a set whose
//   striker extension is an assumption (striker_verlaengerung_annahme), in the same page load: exactly in those two
//   lines of the block "Schnur" of the cards the product files say and in no other place of the cards; shown, inside its value cell, never broken (its text on exactly one
//   line); at 390 px after the value with a gap on the same line (or as a whole below it), at 1280 px on a line of its
//   own under the number, right-aligned with it; a screen reader gets "value mark" ("36 Annahme", "19,5 Annahme"). On the
//   closed card the buffer of such a set says "berechnet, Annahme" after its label, and that row alone may take two lines
//   at 390 px (checked with the cards above). The marks of the
//   small screens again at the end of the same page load with DejaVu Sans forced as the page font (BREITE_SCHRIFT,
//   breiteSchrift in tabellen.ts, checked to be drawn in the marks and their values) at 360 and 320 px: in the wider
//   font of the CI the marks of the former table broke across two lines at 360 px (December 2026), which the page font
//   of a local run does not show; at the same widths in that font the marks for children and left-handers as above
//   (set-marken.ts). Where DejaVu Sans is not installed that part is noted as an annotation and not run.
//   "aus Foto" is no mark on the cards any more (a line "Herkunft Durchmesser", tests/unit/messdaten.test.ts).
// - The thumbnail above the name only where the room beside it is too narrow (operator's decision of 23 December 2026:
//   very narrow phones or much enlarged type, so that no name breaks inside a word, as „inc|h“ of "Forest Fundamentals
//   Beast 8 (8 inch)" did with type at 150 % up to 318 px), in the same page load before the marks in DejaVu Sans, in
//   the page font, with the root font size at 100, 150 and 200 % and widths from 280 to 1280 px (VORSCHAU): each card
//   with a thumbnail has it either beside the name or above it; beside it no word of the name breaks and the name has
//   room for the widest word of all set names in DejaVu Sans (measured on a probe drawn in it; the threshold of the
//   container query is set for that font); above it the name spans the head, the room beside the thumbnail would have
//   been too narrow for that word (at most VORSCHAU_SPIELRAUM_REM to spare), and only a word wider than the whole head
//   of the card breaks (the limit in .claude/rules/vergleichstest.md, noted as an annotation). At 390 px with the default size the
//   thumbnail stands beside the name, as before. With the card no size container (as in a browser without container
//   queries) the thumbnail stands beside the name at every size and width. Both layouts must be seen.
// - The jump link under the lead ("Zu den gemessenen Sets" / "To the measured sets", without a count since
//   17 December 2026), in the same page load, which starts in the first screen of a phone (390 × 844, light; CLAUDE.md,
//   "Übersichtlichkeit bei sichtbaren Änderungen"): right after loading, the page not scrolled, the link wholly inside
//   the screen and on top at its centre and at the middle of each edge (nothing covers it), a filled button (class
//   "knopf", M38 of package 2, 31 December 2026) and the only filled control in the first screen (gefuellte-knoepfe.ts),
//   before the photo of the head in the document and above it on the screen; its target #sets exactly once, the
//   heading of the sets with their count, shown. In the same measurement the status box "Stand der Tests" / "Status of the tests" (approved outline of
//   17 December 2026): shown, after the link in the document and below it on the screen, before the photo and above it
//   (whether it ends inside the first screen is noted as an annotation, not required). Their wording with changed data
//   and without sets: tests/unit/vergleichstest-sprung.test.ts.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect } from '@playwright/test';
import { gefuellteImBild } from './gefuellte-knoepfe';
import { htmlSeiten, pfad, test } from './crawl';
import { schriftenDesTexts } from './hero-funken';
import { NUR_DESKTOP_DUNKEL, NUR_MOBIL_HELL } from './projekte';
import { BREITE_SCHRIFT } from './schriftgroesse';
import { markenLage, pruefeMarken, pruefeMarkenKontrast } from './set-marken';
import { allesAufklappen, breiteSchrift } from './tabellen';
import { seitenlage } from './ueberlauf';
import { zuendtestStand } from './zuendtest-stand';

/** Internal provenance of the measurement file, which no delivered text may carry. */
const INTERN = [
  /\bNotion\b/,
  /\bIMG_\d+/,
  /\bDatenbasis\b/,
  /\.xlsx?\b/i,
  /herkunft_intern/,
  /Legende, Datenstand/,
  /laut (?:Notiz|Rangliste)/,
  /Feuerstahl_Messungen/,
];

/**
 * A photo as the origin of a dimension, as the site said it until 2 January 2027 (the operator then confirmed that he
 * measured the diameters and holes himself; the photo shows his measurement sheet): the line and the sentences of the
 * comparison pages, the mark of the product page, the test method (its list and the instruments of its table), the
 * caption of the table of holes and the chart in the article on the cord, the calculator.
 */
const FOTO_HERKUNFT =
  /\b(?:aus (?:einem )?Foto|Foto vermessen|from (?:a )?photo)\b|Messschieber, Foto|callipers, photo/gi;

/** The products of src/content/produkte (as the collection reads them: no file starting with _). */
const ORDNER = new URL('../../src/content/produkte/', import.meta.url);
/** The products by id (file name without .json). */
const DATEN: Record<string, Record<string, unknown>> = Object.fromEntries(
  readdirSync(fileURLToPath(ORDNER))
    .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
    .map((f) => [f.replace(/\.json$/, ''), JSON.parse(readFileSync(new URL(f, ORDNER), 'utf8'))]),
);
const PRODUKTE = Object.values(DATEN);
/** Names of the products with a test of their own: only they may have a Product or Review. */
const GETESTET = new Set(PRODUKTE.filter((x) => x.eigenerTest).map((x) => String(x.name)));
/** Names of the products with measurements alone. */
const NUR_GEMESSEN = PRODUKTE.filter((x) => x.messungen && !x.eigenerTest).map((x) => String(x.name));

/**
 * The minimum cord, in any form: no delivered text names it since 25 December 2026 (operator: how much cord a set needs
 * follows from pulling the rod back); the product files keep `mindestschnur_cm`.
 */
const MINDESTSCHNUR =
  /Mindest-?schnur|Mindestlänge\s+(?:der\s+)?Schnur|minimum\s+(?:length\s+(?:of\s+)?(?:the\s+)?)?cord/i;
/** The hint box under the cards in the operator's words of 25 December 2026, as the text of the page reads it. */
const PUFFER_KASTEN = {
  de: 'Der Puffer ist berechnet und noch nicht in der Praxis geprüft. Er sagt, wie viel Schnur rechnerisch über die Stabspitze hinaus bleibt. Wie viel Schnur du beim Zurückziehen des Stabs brauchst, sagt er nicht.',
  en: 'The buffer is calculated and has not yet been checked in practice. It shows how much cord is left beyond the tip of the rod, on paper. It does not tell you how much cord you need when you pull the rod back.',
};

/** What called the cards of the sets a table before 18 December 2026. */
const TABELLE_DER_SETS =
  /Vergleichstabelle|comparison table|Tabelle mit meinen eigenen Maßen|Produkttabelle mit eigenen Maßen|product table with my own dimensions|Maßtabelle|dimension table/gi;

const LD = /<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi;
type Knoten = Record<string, unknown>;
const knoten = (x: unknown): Knoten[] =>
  Array.isArray(x)
    ? x.flatMap(knoten)
    : x && typeof x === 'object'
      ? [x as Knoten, ...Object.values(x).flatMap(knoten)]
      : [];
const typVon = (k: Knoten) => [k['@type']].flat().map(String);

test.describe('Measurements on the delivered site', { tag: NUR_DESKTOP_DUNKEL }, () => {
  test('no delivered text carries the internal provenance or names a photo as the origin of a dimension; no Product or Review for products with measurements alone', async ({
    crawl,
  }) => {
    // Control: the measurements are there, the crawl has the pages, Markdown versions and llms.txt.
    expect(NUR_GEMESSEN.length, 'products with measurements alone').toBe(36);
    const texte = crawl.abrufe.filter((a) => a.text !== null && (a.status === 200 || a.url === crawl.unbekannt));
    const html = htmlSeiten(crawl);
    expect(html.map((a) => pfad(a.url))).toEqual(expect.arrayContaining(['/vergleichstest/', '/en/comparison/']));
    expect(texte.filter((a) => a.typ.startsWith('text/markdown')).length, 'Markdown versions').toBeGreaterThan(0);
    expect(texte.filter((a) => pfad(a.url).endsWith('/llms.txt')).length, 'llms.txt').toBe(1);
    const vergleich = html.find((a) => pfad(a.url) === '/vergleichstest/')!.text!;
    expect(vergleich, 'control: a measured value on the comparison page').toContain('−2,5');

    const funde = texte.flatMap((a) =>
      INTERN.flatMap((muster) => {
        const m = muster.exec(a.text!);
        return m ? [`${pfad(a.url)}: ${m[0]} (${a.text!.slice(Math.max(0, m.index - 40), m.index + 40)})`] : [];
      }),
    );
    expect(funde, 'internal provenance in delivered texts').toEqual([]);

    // No delivered text names a photo as the origin of a dimension (operator, 2 January 2027), pages, Markdown
    // versions, llms.txt and the charts included; the mechanism for a product with a photo: the unit tests, with
    // changed data. Control: the pattern finds what the site said before.
    expect(
      [
        'Die Lochdurchmesser habe ich aus einem Foto vermessen.',
        'I measured some hole diameters from a photo.',
        '12,7 mm (aus Foto)',
        'Aus einem Foto vermessen.',
        'Folding rule of accuracy class II, digital callipers, photo',
        'Gliedermaßstab der Genauigkeitsklasse II, digitaler Messschieber, Foto',
      ].filter((alt) => !new RegExp(FOTO_HERKUNFT.source, 'i').test(alt)),
      'old wordings the pattern misses (control)',
    ).toEqual([]);
    const fotos = texte.flatMap((a) =>
      [...a.text!.matchAll(FOTO_HERKUNFT)].map(
        (m) => `${pfad(a.url)}: ${a.text!.slice(Math.max(0, m.index - 40), m.index + 40)}`,
      ),
    );
    expect(fotos, 'a photo as the origin of a dimension in delivered texts').toEqual([]);

    const falsch = html.flatMap((a) =>
      [...a.text!.matchAll(LD)]
        .flatMap((m) => knoten(JSON.parse(m[1])))
        .filter((k) => typVon(k).some((t) => /^(?:Product|Review|AggregateRating|Rating)$/.test(t)))
        .filter((k) => {
          const name = typVon(k).includes('Product') ? k.name : (k.itemReviewed as Knoten | undefined)?.name;
          return name === undefined ? GETESTET.size === 0 : !GETESTET.has(String(name));
        })
        .map((k) => `${pfad(a.url)}: ${typVon(k).join('/')} ${String(k.name ?? '')}`),
    );
    expect(falsch, 'Product or Review without a test of its own').toEqual([]);

    // No delivered text says that the ignition tests are not published yet (tags and scripts left out of HTML pages).
    const lesbar = (a: (typeof texte)[number]) =>
      a.typ.startsWith('text/html')
        ? a.text!.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ')
        : a.text!;
    const stand = texte
      .filter((a) => /^text\/(?:html|markdown|plain)/.test(a.typ))
      .flatMap((a) => zuendtestStand(lesbar(a).replace(/\s+/g, ' ')).map((t) => `${pfad(a.url)}: ${t}`));
    expect(stand, 'a sentence that the ignition tests are not published yet').toEqual([]);

    // No minimum cord in anything the built site delivers (operator, 25 December 2026): pages with their attributes,
    // JSON-LD and scripts, Markdown versions, llms.txt, CSS, JS and SVG, German and English. Controls: the crawl has
    // text files of each kind, the buffer stays (its hint box on both comparison pages, llms.txt), and the field stays
    // in the product files.
    const arten = [/^text\/html/, /^text\/markdown/, /^text\/plain/, /^text\/css/, /javascript/, /svg/];
    expect(
      arten.filter((art) => !texte.some((a) => art.test(a.typ))).map(String),
      'kinds of delivered text in the crawl (control)',
    ).toEqual([]);
    const mindest = texte.flatMap((a) => {
      const m = MINDESTSCHNUR.exec(a.text!);
      return m ? [`${pfad(a.url)}: ${a.text!.slice(Math.max(0, m.index - 40), m.index + 40)}`] : [];
    });
    expect(mindest, 'the minimum cord in delivered texts').toEqual([]);
    const gelesen = (p: string) => lesbar(texte.find((a) => pfad(a.url) === p)!).replace(/\s+/g, ' ');
    expect(
      [
        gelesen('/vergleichstest/').includes(PUFFER_KASTEN.de),
        gelesen('/en/comparison/').includes(PUFFER_KASTEN.en),
        gelesen('/llms.txt').includes('(der Puffer ist berechnet und noch nicht in der Praxis geprüft)'),
      ],
      'the hint box on the buffer and the buffer in llms.txt (control)',
    ).toEqual([true, true, true]);
    expect(
      SET_IDS.filter((id) => (DATEN[id].messungen as Record<string, unknown>).mindestschnur_cm === undefined),
      'sets without the field in their product file (control)',
    ).toEqual([]);

    // The cards of the sets are an overview, not a table (operator's decision 2 of 18 December 2026): no delivered text
    // (attributes such as the meta description and the JSON-LD included) calls them a "Vergleichstabelle" /
    // "comparison table" or the measurements a "Tabelle mit meinen eigenen Maßen" / "Produkttabelle mit eigenen Maßen";
    // the product table keeps its name. Controls: the new words are delivered where they belong.
    const tabelle = texte.flatMap((a) => [...a.text!.matchAll(TABELLE_DER_SETS)].map((m) => `${pfad(a.url)}: ${m[0]}`));
    expect(tabelle, 'the cards of the sets called a table').toEqual([]);
    const text = (p: string) => texte.find((a) => pfad(a.url) === p)?.text ?? '';
    expect(
      [
        text('/vergleichstest/').includes('Feuerstahl-Vergleich: Produktübersicht mit eigenen Maßen'),
        text('/en/comparison/').includes('Ferro rod comparison: product overview with my own dimensions'),
        text('/set-finder/').includes('>Vergleichsübersicht</a>'),
        text('/en/set-finder/').includes('>comparison overview</a>'),
        text('/llms.txt').includes('ohne steht ein Link zur Vergleichsübersicht da'),
      ],
      'the overview named (control)',
    ).toEqual([true, true, true, true, true]);
  });

  test('no delivered text names the Silent Bushcraft XXXL + Sharpal 129N without „zu weich“ / "too soft" in the same place (operator, 1 January 2027)', async ({
    crawl,
  }) => {
    const texte = crawl.abrufe.filter(
      (a) => a.text !== null && a.status === 200 && /^text\/(?:html|markdown|plain)/.test(a.typ),
    );
    const befund = texte.flatMap((a) => {
      const einheiten = a.typ.startsWith('text/html')
        ? einheitenMit(a.text!, SILENT_SHARPAL)
        : a.text!.split(/\r?\n/).filter((z) => z.includes(SILENT_SHARPAL));
      const weich = pfad(a.url).startsWith('/en/') ? 'too soft' : 'zu weich';
      return einheiten.map((e) => ({ seite: pfad(a.url), ok: e.includes(weich), e: e.slice(0, 160) }));
    });
    expect(
      befund.filter((b) => !b.ok).map((b) => `${b.seite}: ${b.e}`),
      'places naming the set without its note',
    ).toEqual([]);
    // Control: the places the set is named today, German and English, among them (the set finder in every result it
    // shows the set in)
    expect([...new Set(befund.map((b) => b.seite))]).toEqual(
      expect.arrayContaining([
        '/blog/feuerstahl-mit-kindern/',
        '/blog/feuerstahl-mit-kindern.md',
        '/en/after-the-fire-lighting-course/',
        '/en/blog/ferro-rods-with-children/',
        '/en/blog/ferro-rods-with-children.md',
        '/en/comparison/',
        '/en/set-finder/',
        '/nach-dem-feuerkurs/',
        '/set-finder/',
        '/vergleichstest/',
      ]),
    );
    expect(
      befund.filter((b) => b.seite === '/set-finder/').length,
      'results of the set finder with it',
    ).toBeGreaterThan(10);
  });
});

/** The full name of the set whose rod is too soft for its striker (src/content/produkte). */
const SILENT_SHARPAL = 'Silent Bushcraft XXXL + Sharpal 129N';
const LEER = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr',
]);
/**
 * The places of an HTML page that name `name` in its text (scripts, styles, comments and attributes left out), each as
 * read: the innermost list item, table row or box of the best set (set finder) around it, else the innermost paragraph,
 * else the innermost heading or block.
 */
function einheitenMit(html: string, name: string): string[] {
  const h = html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, (m) => ' '.repeat(m.length))
    .replace(/<!--[\s\S]*?-->/g, (m) => ' '.repeat(m.length));
  const elemente: { tag: string; klasse: string; start: number; ende: number }[] = [];
  const offen: { tag: string; klasse: string; start: number }[] = [];
  for (const m of h.matchAll(/<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>/g)) {
    const tag = m[2].toLowerCase();
    if (m[1]) {
      const i = offen.map((e) => e.tag).lastIndexOf(tag);
      if (i >= 0) elemente.push({ ...offen.splice(i)[0], ende: m.index + m[0].length });
    } else if (!LEER.has(tag) && !m[3].endsWith('/'))
      offen.push({ tag, klasse: /class="([^"]*)"/.exec(m[3])?.[1] ?? '', start: m.index });
  }
  const nurText = h.replace(/<[^>]*>/g, (m) => '\u0000'.repeat(m.length));
  const lesen = (e: { start: number; ende: number }) =>
    h
      .slice(e.start, e.ende)
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  const funde: string[] = [];
  for (let i = nurText.indexOf(name); i !== -1; i = nurText.indexOf(name, i + 1)) {
    const um = (passt: (e: (typeof elemente)[number]) => boolean) =>
      elemente.filter((e) => e.start < i && e.ende > i && passt(e)).sort((a, b) => b.start - a.start)[0];
    const e =
      um((x) => x.tag === 'li' || x.tag === 'tr' || /\bsf-passt\b/.test(x.klasse)) ??
      um((x) => x.tag === 'p') ??
      um(() => true);
    funde.push(e ? lesen(e) : '');
  }
  return funde;
}

/** The ids of the sets with measurements in the product files: one card each. */
const SET_IDS = Object.keys(DATEN).filter((id) => DATEN[id].kategorie === 'set' && DATEN[id].messungen);
/** The count the heading of the sets (the target of the jump link) names, and the number of cards. */
const SETS = SET_IDS.length;
/** The first screen of a phone, in which the jump link under the lead has to be (CLAUDE.md); the cards are measured at its width too. */
const HANDY = { width: 390, height: 844 };
/** The width of the cards of wide screens, measured in the same page load (not again in desktop-dunkel). */
const BREIT = { width: 1280, height: 900 };
/** The sets with a thumbnail: the keys of SET_FOTOS in src/lib/set-fotos.ts, read from its source (it imports a photo). */
const FOTO_IDS = [
  ...readFileSync(new URL('../../src/lib/set-fotos.ts', import.meta.url), 'utf8').matchAll(
    /^\s*'(set-[a-z0-9-]+)':\s*\{/gm,
  ),
].map((m) => m[1]);
/** The set of the first card (rank 1 by measurements; the order itself is checked in tests/unit/messdaten.test.ts). */
const ERSTE_KARTE = 'set-silent-bushcraft-xxxl-sharpal-129n';
/** The overall length of the rod of a set, from the product files. */
const stabLaenge = (id: string) =>
  Number(
    (DATEN[String((DATEN[id].messungen as Record<string, unknown>).stab)].messungen as Record<string, unknown>)
      .gesamtlaenge_cm ?? 0,
  );
/** The set with the longest rod, whose bar the overall length fills. */
const LAENGSTER = SET_IDS.reduce((a, b) => (stabLaenge(b) > stabLaenge(a) ? b : a));
/**
 * How many terms "Begriffe erklärt" explains (which ones: tests/unit/messdaten.test.ts); 14 since the minimum cord left
 * the website (operator, 25 December 2026).
 */
const BEGRIFFE = 14;
/** The marks of a value that rests on an assumption, in the cards. */
const MARKEN = 'ul.set-karten .mess-marke';
/** Widths at which the marks of the small screens are checked in BREITE_SCHRIFT (the default font size). */
const MARKEN_BREITEN = [360, 320];
/**
 * The sets whose free cord length or buffer carries the mark "Annahme", from the product files
 * (striker_verlaengerung_annahme; the buffer since 25 December 2026), and the lines of the block "Schnur" each of them
 * marks: the free cord length and the buffer where the set has them (index in SEITEN[].annahmeZeilen).
 */
const ANNAHME_IDS = SET_IDS.filter((id) => {
  const m = DATEN[id].messungen as Record<string, unknown>;
  return (m.freie_laenge_cm !== undefined || m.puffer_cm !== undefined) && m.striker_verlaengerung_annahme === true;
});
const annahmeZeilen = (id: string) => {
  const m = DATEN[id].messungen as Record<string, unknown>;
  return [m.freie_laenge_cm, m.puffer_cm].flatMap((wert, i) => (wert === undefined ? [] : [i]));
};

/**
 * The comparison pages with the wording of the jump link under the lead, the name of the status box, the locale of the
 * order of the names; on the cards the labels of the five values (the buffer without its mark), the form of the rank
 * ("X von 13, berechnet"), of the usable length and of its share (a definition of its own), of the usable handle and of
 * the buffer, the mark of the buffer, its text without cord, the notes under the names of the real data (operator,
 * 25 December 2026), the marks for children and left-handers; the name of the
 * summary "Alle Maße" before the set name (screen
 * reader text included) and of the four blocks of the first card, the name of "Begriffe erklärt" and the mark of an
 * assumption.
 */
const SEITEN = [
  {
    pfad: 'vergleichstest/',
    sprache: 'de' as const,
    sprung: 'Zu den gemessenen Sets' as string | RegExp,
    status: 'Stand der Tests',
    ort: 'de',
    werte: [
      'Gesamtplatzierung',
      'Nutzbare Stablänge',
      'Scharfe Kanten am Striker',
      'Nutzbarer Griff am Striker',
      'Puffer der Schnur',
    ],
    platz: /^(\d+) von (\d+), berechnet$/,
    nutzbar: /^\d+(?:,\d+)? cm$/,
    puffer: /^−?\d+(?:,\d+)? cm$/,
    berechnet: 'berechnet',
    pufferAnnahme: 'berechnet, Annahme',
    keineSchnur: 'keine Schnur',
    hinweise: {
      'set-silent-bushcraft-xxxl-sharpal-129n': 'Ohne Schnur, Striker nicht im Lieferumfang.',
      'set-ours-furtif-xl-wildo-striker': 'Mit dem Wildo-Striker statt des Originalstrikers.',
      'set-bushmen-hardy-xl-optimiert': 'Von mir verlängerte Schnur.',
    } as Record<string, string>,
    // The note under the marks (operator, 30 December 2026): its text as read, its links (text, target without base);
    // at the same place the notes on the striker (operator, 1 January 2027), on the Outdoor Ninja without marks, and
    // since 2 January 2027 on the Ours Furtif XL + Wildo-Striker, after its mark, without a link.
    markenHinweise: {
      'set-silent-bushcraft-xxxl-sharpal-129n': {
        text: 'Der Stab ist für diesen Striker eigentlich zu weich: große Späne, wenige Funken. Für Kinder und Jugendliche bis 14 Jahre empfehle ich das Set trotzdem, ab 15 Jahren mit dem Wildo-Striker. Den Wildo-Striker gibt es nur im Set Wildo Fire-Flash Pro Large.',
        links: [['trotzdem', 'blog/striker-worauf-achten/#passt-jeder-striker-zu-jedem-stab']],
      },
      'set-outdoor-ninja-the-legend-xxxl': {
        text: 'Der Striker hat nur eine scharfe Kante und wenig Griff. Ich empfehle, den Striker zu ersetzen und die Schnur zu verlängern.',
        links: [
          [
            'Striker zu ersetzen',
            'blog/striker-worauf-achten/#meine-drei-besten-striker-im-vergleich-mit-einem-günstigen-multitool-striker',
          ],
          ['Schnur zu verlängern', 'blog/verbindung-shockcord-worauf-achten/#rechner-schnur'],
        ],
      },
      'set-oedland-xxl-20-cm': {
        text: '„Für Kinder geeignet“ bezieht sich auf die Stablänge. Ich empfehle, den Striker zu ersetzen und die Schnur zu verlängern.',
        links: [
          [
            'Striker zu ersetzen',
            'blog/striker-worauf-achten/#meine-drei-besten-striker-im-vergleich-mit-einem-günstigen-multitool-striker',
          ],
          ['Schnur zu verlängern', 'blog/verbindung-shockcord-worauf-achten/#rechner-schnur'],
        ],
      },
      'set-ours-furtif-xl-wildo-striker': {
        text: 'Den Wildo-Striker gibt es nur im Set Wildo Fire-Flash Pro Large.',
        links: [],
      },
    } as Record<string, { text: string; links: string[][] }>,
    // The share as a screen reader reads it and as it is shown: the words after the percentage are visually hidden
    // (docs/spec-daten.md change 1.4).
    anteil: /^(\d+) % der Gesamtlänge, berechnet$/,
    anteilGezeigt: /^(\d+) % berechnet$/,
    anteilVersteckt: 'der Gesamtlänge,',
    marken: { kinder: 'Für Kinder geeignet', links: 'Für Linkshänder geeignet' },
    alleMasse: 'Alle Maße zu',
    bloecke: ['Stab: Silent Bushcraft XXXL', 'Striker: Sharpal 129N', 'Schnur', 'Eignung'],
    begriffe: 'Begriffe erklärt',
    annahme: 'Annahme',
    annahmeZeilen: ['Freie Schnurlänge (cm)', 'Puffer (cm)'],
  },
  {
    pfad: 'en/comparison/',
    sprache: 'en' as const,
    // The English wording may still change in the review of the translation: no count, about the measured sets.
    sprung: /^\D*\bmeasured sets\b\D*$/ as string | RegExp,
    status: 'Status of the tests',
    ort: 'en-GB',
    werte: ['Overall rank', 'Usable rod length', 'Sharp edges on the striker', 'Usable striker handle', 'Cord buffer'],
    platz: /^(\d+) of (\d+), calculated$/,
    nutzbar: /^\d+(?:\.\d+)? cm$/,
    puffer: /^−?\d+(?:\.\d+)? cm$/,
    berechnet: 'calculated',
    pufferAnnahme: 'calculated, assumption',
    keineSchnur: 'no cord',
    hinweise: {
      'set-silent-bushcraft-xxxl-sharpal-129n': 'No cord, striker not included.',
      'set-ours-furtif-xl-wildo-striker': 'With the Wildo striker instead of the original striker.',
      'set-bushmen-hardy-xl-optimiert': 'Cord extended by me.',
    } as Record<string, string>,
    markenHinweise: {
      'set-silent-bushcraft-xxxl-sharpal-129n': {
        text: 'The rod is actually too soft for this striker: large shavings, few sparks. I still recommend the set for children and teenagers up to age 14; from age 15, I recommend it with the Wildo striker. The Wildo striker is only sold as part of the Wildo Fire-Flash Pro Large set.',
        links: [['still', 'en/blog/buying-a-striker/#does-every-striker-suit-every-rod']],
      },
      'set-outdoor-ninja-the-legend-xxxl': {
        text: 'The striker has only one sharp edge and not much handle. I recommend replacing the striker and lengthening the cord.',
        links: [
          [
            'replacing the striker',
            'en/blog/buying-a-striker/#my-three-best-strikers-compared-with-a-cheap-multi-tool-striker',
          ],
          ['lengthening the cord', 'en/blog/paracord-or-shock-cord/#rechner-schnur'],
        ],
      },
      'set-oedland-xxl-20-cm': {
        text: '‘Suitable for children’ refers to the rod length. I recommend replacing the striker and lengthening the cord.',
        links: [
          [
            'replacing the striker',
            'en/blog/buying-a-striker/#my-three-best-strikers-compared-with-a-cheap-multi-tool-striker',
          ],
          ['lengthening the cord', 'en/blog/paracord-or-shock-cord/#rechner-schnur'],
        ],
      },
      'set-ours-furtif-xl-wildo-striker': {
        text: 'The Wildo striker is only sold as part of the Wildo Fire-Flash Pro Large set.',
        links: [],
      },
    } as Record<string, { text: string; links: string[][] }>,
    anteil: /^(\d+) % of the overall length, calculated$/,
    anteilGezeigt: /^(\d+) % calculated$/,
    anteilVersteckt: 'of the overall length,',
    marken: { kinder: 'Suitable for children', links: 'Suitable for left-handed use' },
    alleMasse: 'All dimensions for',
    bloecke: ['Rod: Silent Bushcraft XXXL', 'Striker: Sharpal 129N', 'Cord', 'Suitability'],
    begriffe: 'Terms explained',
    annahme: 'assumption',
    annahmeZeilen: ['Free cord length (cm)', 'Buffer (cm)'],
  },
];
type Seite = (typeof SEITEN)[number];

/** The name of a set on the page of a language (name_en where the product file has one). */
const nameIn = (id: string, sprache: 'de' | 'en') =>
  String((sprache === 'en' ? DATEN[id].name_en : undefined) ?? DATEN[id].name);
/** The rows of the usable striker handle and of the cord buffer among the values of a card. */
const GRIFF = 3;
const PUFFER = 4;
/** Whether the card of a set shows a buffer, and so its mark: a set with a cord and a buffer in the product file. */
const pufferGezeigt = (id: string) => {
  const m = DATEN[id].messungen as Record<string, unknown>;
  return m.schnurmessung !== 'keine-schnur' && m.puffer_cm !== undefined;
};
/**
 * The mark of a shown buffer on the card: "berechnet", or "berechnet, Annahme" where the buffer rests on an assumed
 * striker extension (operator, 25 December 2026).
 */
const pufferMarke = (id: string, seite: Seite) =>
  (DATEN[id].messungen as Record<string, unknown>).striker_verlaengerung_annahme === true
    ? seite.pufferAnnahme
    : seite.berechnet;
/** The labels of the values of a card as read: the buffer with its mark where it is shown. */
const labelsSoll = (id: string, seite: Seite) =>
  seite.werte.map((l, i) => (i === PUFFER && pufferGezeigt(id) ? `${l} ${pufferMarke(id, seite)}` : l));
/** The marks a card must show: for children and for left-handers, each only where the product file says "ja". */
const markenSoll = (id: string, seite: Seite) =>
  [
    DATEN[id].kinderfreundlich === 'ja' ? seite.marken.kinder : null,
    DATEN[id].linkshaender === 'ja' ? seite.marken.links : null,
  ].filter((x): x is string => x !== null);
/** A value as the page writes it: decimal comma in German, the real minus sign. */
const zahlIn = (wert: number, sprache: 'de' | 'en') =>
  String(wert)
    .replace('.', sprache === 'de' ? ',' : '.')
    .replace('-', '\u2212');

/**
 * The cards of the sets as laid out, for the checks at one width. Per card: id, name, the four borders, the boxes of
 * card, its content (inside border and padding), head, name, thumbnail, the list of values and each row (label, value,
 * their text as read and whether shown), the figure of the usable length, its share and bar, the marks and their list,
 * "Alle Maße"; the font sizes of name, labels and values. With the width of the viewport, how far the page scrolls
 * sideways, the media query of the small screens and the box of the list. Runs in the page.
 */
function kartenLage() {
  const kasten = (el: Element | null) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { links: r.left, rechts: r.right, oben: r.top, unten: r.bottom };
  };
  // Shown: rendered and not hidden (opacity does not count: the sections fade in with the scroll position).
  const zeigt = (el: Element | null) => !!el && el.checkVisibility({ visibilityProperty: true });
  const gelesen = (el: HTMLElement | null) => (el?.innerText ?? '').replace(/\s+/g, ' ').trim();
  const schrift = (el: Element | null) => (el ? parseFloat(getComputedStyle(el).fontSize) : 0);
  // Visually hidden: a box of at most 1 × 1 px that clips its content (the screen reader text of the share).
  const unsichtbar = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.width <= 1 && r.height <= 1 && getComputedStyle(el).overflow === 'hidden';
  };
  // The text of an element as shown: its text nodes without those inside a visually hidden element.
  const gezeigt = (el: Element | null) => {
    if (!el) return '';
    const teile: string[] = [];
    const gang = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let t = gang.nextNode(); t; t = gang.nextNode()) {
      let versteckt = false;
      for (let e = t.parentElement; e && e !== el.parentElement; e = e.parentElement) versteckt ||= unsichtbar(e);
      if (!versteckt) teile.push(t.textContent ?? '');
    }
    return teile.join('').replace(/\s+/g, ' ').trim();
  };
  // The lines a text takes: its client rects (one per line and font run) grouped where they overlap from top to bottom,
  // so that a smaller span on the same line (the "berechnet" of the buffer) does not count as a line of its own.
  const zeilen = (el: Element | null) => {
    if (!el) return 0;
    const bereich = document.createRange();
    bereich.selectNodeContents(el);
    const rects = [...bereich.getClientRects()].filter((x) => x.width > 0).sort((a, b) => a.top - b.top);
    let n = 0;
    let unten = -Infinity;
    for (const x of rects) {
      if (x.top >= unten - 1) {
        n += 1;
        unten = x.bottom;
      } else unten = Math.max(unten, x.bottom);
    }
    return n;
  };
  // The grid area of the thumbnail in the head: the grid lines of the <picture> (the grid item), its box, the content
  // box of the head, the name of the first column of each row of the head and the heights of its rows.
  const bildFlaeche = (kopf: HTMLElement | null, picture: HTMLElement | null) => {
    if (!kopf || !picture) return null;
    const p = getComputedStyle(picture);
    const k = getComputedStyle(kopf);
    const r = kopf.getBoundingClientRect();
    return {
      linien: [p.gridRowStart, p.gridColumnStart, p.gridRowEnd, p.gridColumnEnd],
      kasten: kasten(picture)!,
      img: kasten(picture.querySelector('img')),
      oben: r.top + parseFloat(k.borderTopWidth) + parseFloat(k.paddingTop),
      links: r.left + parseFloat(k.borderLeftWidth) + parseFloat(k.paddingLeft),
      ersteSpalte: (k.gridTemplateAreas.match(/"[^"]*"/g) ?? []).map((z) => z.slice(1, -1).trim().split(/\s+/)[0]),
      zeilen: k.gridTemplateRows.split(/\s+/).map(parseFloat),
      abstand: parseFloat(k.rowGap) || 0,
    };
  };
  const liste = document.querySelector('ul.set-karten');
  return {
    fenster: innerWidth,
    wurzel: parseFloat(getComputedStyle(document.documentElement).fontSize),
    ueberstand: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    schmal: matchMedia('(max-width: 40rem)').matches,
    // The head of wide screens: the thumbnail beside name and marks (from 48rem, global.css).
    breitKopf: matchMedia('(min-width: 48rem)').matches,
    liste: kasten(liste),
    karten: [...document.querySelectorAll<HTMLElement>('ul.set-karten > li.set-karte')].map((li) => {
      const stil = getComputedStyle(li);
      const r = li.getBoundingClientRect();
      const name = li.querySelector<HTMLElement>('.set-karte-name');
      const bild = li.querySelector<HTMLImageElement>('img.set-karte-bild');
      const svg = li.querySelector<SVGSVGElement>('svg.balken');
      const rects = svg ? [...svg.querySelectorAll('rect')] : [];
      const [g, n] = rects.map((x) => x.getBoundingClientRect());
      const sb = svg?.getBoundingClientRect();
      const anteil = li.querySelector('.set-wert-nutzbar > dd.set-anteil');
      const rang = li.querySelector('.set-wert');
      const details = li.querySelector<HTMLDetailsElement>('details.set-details');
      return {
        id: li.id,
        name: gelesen(name),
        rahmen: (['top', 'right', 'bottom', 'left'] as const).map((s) => ({
          breite: parseFloat(stil.getPropertyValue(`border-${s}-width`)),
          art: stil.getPropertyValue(`border-${s}-style`),
          farbe: stil.getPropertyValue(`border-${s}-color`),
        })),
        karte: kasten(li)!,
        inhalt: {
          links: r.left + parseFloat(stil.borderLeftWidth) + parseFloat(stil.paddingLeft),
          rechts: r.right - parseFloat(stil.borderRightWidth) - parseFloat(stil.paddingRight),
        },
        kopf: kasten(li.querySelector('.set-karte-kopf')),
        nameKasten: kasten(name),
        // The note under the name (src/lib/set-hinweise.ts): its text, whether shown, its box.
        hinweis: (() => {
          const el = li.querySelector<HTMLElement>('.set-karte-hinweis');
          return el ? { text: gelesen(el), zeigt: zeigt(el), kasten: kasten(el)! } : null;
        })(),
        bild: bild
          ? {
              ...kasten(bild)!,
              alt: bild.alt,
              zeigt: zeigt(bild),
              geladen: bild.complete && bild.naturalWidth > 0,
              natuerlich: bild.naturalWidth / bild.naturalHeight,
            }
          : null,
        werte: kasten(li.querySelector('.set-karte-werte')),
        reihen: [...li.querySelectorAll<HTMLElement>('.set-karte-werte > .set-wert')].map((reihe) => {
          const dt = reihe.querySelector<HTMLElement>(':scope > dt');
          const dds = [...reihe.querySelectorAll<HTMLElement>(':scope > dd')];
          const marke = dt?.querySelector('.klein') ?? null;
          return {
            label: gelesen(dt),
            // The first definition, and all of them (the usable rod length has its share as a second one).
            wert: gelesen(dds[0] ?? null),
            werte: dds.map(gelesen),
            zeigt: zeigt(dt) && dds.length > 0 && dds.every(zeigt),
            dt: kasten(dt),
            dds: dds.map((dd) => kasten(dd)!),
            // The lines of the label and of each definition; the mark in the label (the buffer's) and the font sizes.
            zeilen: [dt, ...dds].map(zeilen),
            marke: marke ? { text: gelesen(marke as HTMLElement), groesse: schrift(marke), label: schrift(dt) } : null,
          };
        }),
        // The rank: its figure, the comma and the small "berechnet" / "calculated" with their font size and weight.
        rang: {
          zahl: kasten(rang?.querySelector('.set-zahl') ?? null),
          komma: kasten(rang?.querySelector('.set-komma') ?? null),
          berechnet: kasten(rang?.querySelector('.set-berechnet') ?? null),
          schrift: [rang?.querySelector('.set-zahl') ?? null, rang?.querySelector('.set-berechnet') ?? null].map(
            (el) => (el ? { groesse: schrift(el), gewicht: Number(getComputedStyle(el).fontWeight) } : null),
          ),
        },
        schrift: {
          name: schrift(name),
          labels: [...li.querySelectorAll('.set-karte-werte dt')].map(schrift),
          werte: [...li.querySelectorAll('.set-karte-werte .set-zahl')].map(schrift),
        },
        zahl: kasten(li.querySelector('.set-wert-nutzbar .set-zahl')),
        prozent: kasten(li.querySelector('.set-wert-nutzbar .set-prozent')),
        // The share as shown and as read, its visually hidden words, the font sizes of the percentage and of its mark.
        anteil: (() => {
          const el = li.querySelector('.set-wert-nutzbar .set-prozent');
          return el
            ? {
                gezeigt: gezeigt(el),
                gelesen: gelesen(el as HTMLElement),
                versteckt: [...el.querySelectorAll('*')].filter(unsichtbar).map((x) => gelesen(x as HTMLElement)),
                schrift: [schrift(el), schrift(el.querySelector('.klein'))],
              }
            : null;
        })(),
        bildFlaeche: bildFlaeche(
          li.querySelector<HTMLElement>('.set-karte-kopf'),
          li.querySelector<HTMLElement>('.set-karte-kopf > picture'),
        ),
        balken:
          svg && sb
            ? {
                klasse: svg.getAttribute('class'),
                zeigt: getComputedStyle(svg).visibility === 'visible' && sb.width > 0 && sb.height > 0,
                kasten: kasten(svg)!,
                breite: sb.width,
                gesamt: g ? g.width : -1,
                nutzbar: n ? n.width : -1,
                linksBuendig: !!g && !!n && Math.abs(g.left - sb.left) <= 0.5 && Math.abs(n.left - sb.left) <= 0.5,
                inWert: anteil?.contains(svg) ?? false,
                fuellungen: rects.map((x) => getComputedStyle(x).fill),
              }
            : null,
        marken: [...li.querySelectorAll<HTMLElement>('.set-marken > li')].map((m) => ({
          text: gelesen(m),
          zeigt: zeigt(m),
          kasten: kasten(m)!,
        })),
        markenListe: kasten(li.querySelector('.set-marken')),
        // The note under the marks: its text, whether shown, its box, whether inside "Alle Maße", its links (text and
        // address).
        markenHinweis: (() => {
          const el = li.querySelector<HTMLElement>('.set-marken-hinweis');
          return el
            ? {
                text: gelesen(el),
                zeigt: zeigt(el),
                kasten: kasten(el)!,
                inDetails: el.closest('details') !== null,
                links: [...el.querySelectorAll('a')].map((a) => [gelesen(a), a.href]),
                // its weight and that of its links, its space above in rem (normal text, small space: 1 January 2027)
                gewichte: [el, ...el.querySelectorAll('a')].map((x) => getComputedStyle(x).fontWeight),
                abstand:
                  parseFloat(getComputedStyle(el).marginTop) /
                  parseFloat(getComputedStyle(document.documentElement).fontSize),
              }
            : null;
        })(),
        details: kasten(details),
        offen: details?.open ?? null,
      };
    }),
  };
}
type Kasten = { links: number; rechts: number; oben: number; unten: number };
type Kartenlage = ReturnType<typeof kartenLage>;
type Karte = Kartenlage['karten'][number];
/** a on the same line as b (the boxes overlap vertically). */
const gleicheZeile = (a: Kasten, b: Kasten) => Math.min(a.unten, b.unten) - Math.max(a.oben, b.oben) > 0;
/** a lies inside the content of the card (sideways) and inside the card (up and down). */
const inKarte = (a: Kasten | null, k: Karte) =>
  !!a &&
  a.links >= k.inhalt.links - 0.5 &&
  a.rechts <= k.inhalt.rechts + 0.5 &&
  a.oben >= k.karte.oben - 0.5 &&
  a.unten <= k.karte.unten + 0.5;

/**
 * What holds for the cards at every width (wann names the width in messages; soft checks, so that a failure shows all
 * of them): the page does not scroll sideways; one card per measured set, one under the other in one column across the
 * list; each with a frame on all four sides; in the order of the rank (the figure of "X von 13"), equal ranks by name;
 * the name larger than the labels and values; the three values shown, in the card; the bar of the usable share drawn:
 * visible, in its value, the overall length of the longest rod across the whole bar, the usable part in another colour
 * on top and never longer than the overall length; the share figure after the number and before its bar; the marks for
 * children and left-handers exactly where the product files say "ja", shown, in the card; the thumbnail exactly on the
 * sets of SET_FOTOS, loaded, 5 rem wide in its proportions, left of the name; "Alle Maße" below the head, across the
 * whole content of the card.
 */
function pruefeKarten(lage: Kartenlage, seite: Seite, wann: string) {
  const { karten } = lage;
  const zeigen = (k: Karte, was?: unknown) => `${k.id}${was === undefined ? '' : `: ${JSON.stringify(was)}`}`;
  expect.soft(lage.ueberstand, `page scrolls sideways ${wann}, px`).toBeLessThanOrEqual(0);
  expect.soft([...karten.map((k) => k.id)].sort(), `cards ${wann}`).toEqual([...SET_IDS].sort());
  const liste = lage.liste!;
  expect
    .soft(
      karten
        .filter(
          (k, i) =>
            Math.abs(k.karte.links - liste.links) > 0.5 ||
            Math.abs(k.karte.rechts - liste.rechts) > 0.5 ||
            (i > 0 && k.karte.oben < karten[i - 1].karte.unten),
        )
        .map((k) => zeigen(k, k.karte)),
      `cards not in one column across the list ${JSON.stringify(liste)} ${wann}`,
    )
    .toEqual([]);
  expect
    .soft(
      karten
        .filter((k) =>
          k.rahmen.some((r) => r.breite < 1 || r.art !== 'solid' || /^(?:transparent|rgba\(.*, 0\))$/.test(r.farbe)),
        )
        .map((k) => zeigen(k, k.rahmen)),
      `cards without a frame on all four sides ${wann}`,
    )
    .toEqual([]);
  // The order: by rank, equal ranks by name in the language of the page; the rank of every card out of all sets.
  const plaetze = karten.map((k) => seite.platz.exec(k.reihen[0]?.wert ?? ''));
  expect
    .soft(plaetze.filter((p) => p === null || Number(p[2]) !== SETS).length, `ranks not "X of ${SETS}" ${wann}`)
    .toBe(0);
  const falsch = karten.flatMap((k, i) => {
    if (i === 0 || !plaetze[i] || !plaetze[i - 1]) return [];
    const [vorher, jetzt] = [Number(plaetze[i - 1]![1]), Number(plaetze[i]![1])];
    const ok = vorher < jetzt || (vorher === jetzt && karten[i - 1].name.localeCompare(k.name, seite.ort) < 0);
    return ok ? [] : [`${karten[i - 1].name} (${vorher}) before ${k.name} (${jetzt})`];
  });
  expect.soft(falsch, `cards not by rank, then by name ${wann}`).toEqual([]);
  // The name is the largest text of the head.
  expect
    .soft(
      karten
        .filter((k) => [...k.schrift.labels, ...k.schrift.werte].some((s) => k.schrift.name < 1.15 * s))
        .map((k) => zeigen(k, k.schrift)),
      `names not larger than labels and values ${wann}`,
    )
    .toEqual([]);
  expect
    .soft(
      karten
        .filter(
          (k) =>
            k.reihen.length !== 5 ||
            k.reihen.some((r) => !r.zeigt || !inKarte(r.dt, k) || r.dds.some((d) => !inKarte(d, k))) ||
            !inKarte(k.nameKasten, k),
        )
        .map((k) => zeigen(k, k.reihen)),
      `values not shown or not in their card ${wann}`,
    )
    .toEqual([]);
  expect
    .soft(
      karten.map((k) => [k.id, k.reihen.map((r) => r.label)]),
      `labels of the values ${wann}`,
    )
    .toEqual(karten.map((k) => [k.id, labelsSoll(k.id, seite)]));
  // The usable handle and the buffer (operator, 25 December 2026): the mark of the buffer in its label, smaller than
  // the label ("berechnet, Annahme" on an assumed striker extension), none without cord and no other mark in a label;
  // the buffer of the set without cord "keine Schnur". At the width of a phone both rows on one line each: label and
  // value one line, side by side; only the buffer of a set with the assumption may take two lines (its label two at
  // most, the value one line beside it).
  expect
    .soft(
      karten
        .filter((k) =>
          k.reihen.some((r, i) =>
            i === PUFFER && pufferGezeigt(k.id)
              ? r.marke?.text !== pufferMarke(k.id, seite) || !(r.marke.groesse < r.marke.label)
              : r.marke !== null && i !== PUFFER,
          ),
        )
        .map((k) =>
          zeigen(
            k,
            k.reihen.map((r) => r.marke),
          ),
        ),
      `the mark of the buffer not in its label, not smaller than it, or a mark in another label ${wann}`,
    )
    .toEqual([]);
  expect
    .soft(
      karten.filter((k) => !pufferGezeigt(k.id)).map((k) => [k.id, k.reihen[PUFFER]?.marke, k.reihen[PUFFER]?.wert]),
      `the buffer of a set without cord ${wann}`,
    )
    .toEqual([['set-silent-bushcraft-xxxl-sharpal-129n', null, seite.keineSchnur]]);
  if (lage.fenster === HANDY.width)
    expect
      .soft(
        karten.flatMap((k) =>
          [GRIFF, PUFFER].flatMap((i) => {
            const r = k.reihen[i];
            const dtZeilen = i === PUFFER && ANNAHME_IDS.includes(k.id) ? 2 : 1;
            const ok =
              !!r &&
              r.zeilen[0] <= dtZeilen &&
              r.zeilen.slice(1).every((z) => z === 1) &&
              r.dds.length === 1 &&
              gleicheZeile(r.dt!, r.dds[0]) &&
              r.dds[0].links >= r.dt!.rechts;
            return ok ? [] : [zeigen(k, r)];
          }),
        ),
        `usable handle or buffer not on one line (the buffer with the assumption on two at most) ${wann}`,
      )
      .toEqual([]);

  // The note under the name: on exactly the cards that have one, shown, in its card, below the name and aligned with
  // it; on a small screen above the values, on a wide one above the marks and left of the values.
  expect
    .soft(
      karten.map((k) => [k.id, k.hinweis?.text ?? null]),
      `notes under the names ${wann}`,
    )
    .toEqual(karten.map((k) => [k.id, seite.hinweise[k.id] ?? null]));
  expect
    .soft(
      karten
        .filter(({ hinweis: h, nameKasten: n, werte: w, markenListe: m }) => {
          if (!h) return false;
          const ort = lage.schmal
            ? w!.oben >= h.kasten.unten - 0.5
            : h.kasten.rechts <= w!.links + 0.5 && (m === null || m.oben >= h.kasten.unten - 0.5);
          return !h.zeigt || h.kasten.oben < n!.unten - 0.5 || Math.abs(h.kasten.links - n!.links) > 0.5 || !ort;
        })
        .map((k) => zeigen(k, { hinweis: k.hinweis, name: k.nameKasten, werte: k.werte, marken: k.markenListe })),
      `notes not shown under the name, before the values and marks ${wann}`,
    )
    .toEqual([]);
  expect
    .soft(
      karten.filter((k) => k.hinweis && !inKarte(k.hinweis.kasten, k)).map((k) => zeigen(k, k.hinweis)),
      `notes not in their card ${wann}`,
    )
    .toEqual([]);

  // The note under the marks (operator, 30 December 2026): on the Ödland card alone, its text and links; shown with
  // "Alle Maße" as it is (closed as delivered), not inside it and above it, below the marks and aligned with them, in
  // the card, and not over the values.
  // the target of a link: its path without the base path of the run, with its anchor, decoded
  const basis = new URL(String(test.info().project.use.baseURL).replace(/\/?$/, '/')).pathname;
  const ziel = (href: string) => {
    const u = new URL(href);
    return decodeURIComponent((u.pathname.startsWith(basis) ? u.pathname.slice(basis.length) : u.pathname) + u.hash);
  };
  expect
    .soft(
      karten.map((k) => [
        k.id,
        k.markenHinweis ? [k.markenHinweis.text, k.markenHinweis.links.map(([t, h]) => [t, ziel(h)])] : null,
      ]),
      `notes under the marks ${wann}`,
    )
    .toEqual(
      karten.map((k) => {
        const soll = seite.markenHinweise[k.id];
        return [k.id, soll ? [soll.text, soll.links] : null];
      }),
    );
  expect
    .soft(
      karten
        .filter(({ markenHinweis: h, markenListe: m, werte: w, details: d, nameKasten: n, hinweis: nh }) => {
          if (!h) return false;
          const ueberWerten =
            Math.min(h.kasten.rechts, w!.rechts) - Math.max(h.kasten.links, w!.links) > 0.5 &&
            Math.min(h.kasten.unten, w!.unten) - Math.max(h.kasten.oben, w!.oben) > 0.5;
          // below the marks and aligned with them; on a card without marks (the Outdoor Ninja, 1 January 2027) where
          // the marks would stand: on a small screen below the values, on a wide one below the name (and its note),
          // aligned with it, left of the values
          const ort =
            m !== null
              ? h.kasten.oben >= m.unten - 0.5 && Math.abs(h.kasten.links - m.links) <= 0.5
              : lage.schmal
                ? h.kasten.oben >= w!.unten - 0.5 && Math.abs(h.kasten.links - w!.links) <= 0.5
                : h.kasten.oben >= (nh?.kasten.unten ?? n!.unten) - 0.5 &&
                  Math.abs(h.kasten.links - n!.links) <= 0.5 &&
                  h.kasten.rechts <= w!.links + 0.5;
          return !h.zeigt || h.inDetails || !ort || (d !== null && h.kasten.unten > d.oben + 0.5) || ueberWerten;
        })
        .map((k) =>
          zeigen(k, {
            hinweis: k.markenHinweis,
            marken: k.markenListe,
            name: k.nameKasten,
            werte: k.werte,
            details: k.details,
          }),
        ),
      `notes under the marks not shown below the marks (or in their place), outside and above „Alle Maße“, clear of the values ${wann}`,
    )
    .toEqual([]);
  // in normal text, the links too, with a small space above (operator, 1 January 2027)
  expect
    .soft(
      karten
        .filter((k) => k.markenHinweis)
        .filter((k) => k.markenHinweis!.gewichte.some((g) => Number(g) > 400) || k.markenHinweis!.abstand > 0.5 + 1e-3)
        .map((k) => `${k.id}: ${k.markenHinweis!.gewichte.join(', ')}; ${k.markenHinweis!.abstand} rem`),
      `notes under the marks in bold or far from the marks ${wann}`,
    )
    .toEqual([]);
  expect
    .soft(
      karten
        .filter((k) => k.markenHinweis && !inKarte(k.markenHinweis.kasten, k))
        .map((k) => zeigen(k, k.markenHinweis)),
      `notes under the marks not in their card ${wann}`,
    )
    .toEqual([]);

  // The bars: one per card (for its rod).
  const balken = karten.map((k) => ({ id: k.id, ...k.balken! })).filter((b) => b.klasse !== undefined);
  expect.soft(balken.length, `bars ${wann}`).toBe(SETS);
  expect
    .soft(
      balken.filter((b) => b.klasse !== 'balken' || !b.zeigt || !b.inWert || !b.linksBuendig),
      `bars not shown, not in their value or not starting at its left ${wann}`,
    )
    .toEqual([]);
  expect
    .soft(
      balken.filter((b) => b.nutzbar > b.gesamt + 0.5 || b.gesamt > b.breite + 0.5),
      `usable part longer than the rod, or the rod longer than the bar ${wann}`,
    )
    .toEqual([]);
  const laengster = balken.find((b) => b.id === LAENGSTER);
  expect
    .soft(laengster?.gesamt, `the longest rod across the whole bar ${wann}`)
    .toBeCloseTo(laengster?.breite ?? -1, 0);
  expect
    .soft(
      balken.filter(
        (b) =>
          b.fuellungen.length !== 2 ||
          b.fuellungen[0] === b.fuellungen[1] ||
          /none|rgba\(0, 0, 0, 0\)/.test(b.fuellungen[1]),
      ),
      `usable part without its own colour ${wann}`,
    )
    .toEqual([]);
  // The share: on a line of its own under the number, the percent and its bar on that one line, the percent first
  // (operator's decision 1 of 18 December 2026; only on a very narrow screen with large type may the bar move under the
  // percent, tabellen-schriftgroesse.spec.ts).
  expect
    .soft(
      karten
        .filter(
          (k) =>
            !k.zahl ||
            !k.prozent ||
            !k.balken ||
            k.prozent.oben < k.zahl.unten - 0.5 ||
            !gleicheZeile(k.prozent, k.balken.kasten) ||
            k.prozent.rechts > k.balken.kasten.links + 0.5,
        )
        .map((k) => zeigen(k, { zahl: k.zahl, prozent: k.prozent, balken: k.balken?.kasten })),
      `usable length not the number, under it the share and its bar on one line ${wann}`,
    )
    .toEqual([]);
  expect
    .soft(
      karten.filter((k) => k.reihen[1]?.werte.length !== 2).map((k) => zeigen(k, k.reihen[1]?.werte)),
      `usable length without its share as a second definition ${wann}`,
    )
    .toEqual([]);
  // The share shown as "58 % berechnet" and read as "58 % der Gesamtlänge, berechnet" (docs/spec-daten.md change 1.4):
  // the words after the percentage are its only visually hidden part (a box of at most 1 px that clips them), and both
  // say the same percentage. Its "berechnet" is as large as the percentage (the line is set small already), unlike the
  // small "berechnet" of the rank.
  expect
    .soft(
      karten
        .filter(({ anteil }) => {
          if (!anteil) return true;
          const [g, l] = [seite.anteilGezeigt.exec(anteil.gezeigt), seite.anteil.exec(anteil.gelesen)];
          return !g || !l || g[1] !== l[1] || anteil.versteckt.join('|') !== seite.anteilVersteckt;
        })
        .map((k) => zeigen(k, k.anteil)),
      `share not shown as ${seite.anteilGezeigt} and read as ${seite.anteil}, its hidden words not "${seite.anteilVersteckt}" ${wann}`,
    )
    .toEqual([]);
  expect
    .soft(
      karten
        .filter(
          ({ anteil }) => !anteil || !(anteil.schrift[0] > 0) || Math.abs(anteil.schrift[0] - anteil.schrift[1]) > 0.01,
        )
        .map((k) => zeigen(k, k.anteil?.schrift)),
      `the mark of the share not as large as the percentage ${wann}`,
    )
    .toEqual([]);

  // The rank: "X von 13," and the small, lighter "berechnet" (operator's decision 6 of 18 December 2026), the comma
  // right after the number; on a small screen "berechnet" on a line of its own under the number, on a wide one after
  // the comma on the same line.
  expect
    .soft(
      karten
        .filter(({ rang: { zahl, komma, berechnet, schrift } }) => {
          if (!zahl || !komma || !berechnet || !schrift[0] || !schrift[1]) return true;
          const kommaDanach = gleicheZeile(zahl, komma) && Math.abs(komma.links - zahl.rechts) <= 0.5;
          const kleiner = schrift[1].groesse < schrift[0].groesse && schrift[1].gewicht < schrift[0].gewicht;
          const ort = lage.schmal
            ? berechnet.oben >= zahl.unten - 0.5
            : gleicheZeile(zahl, berechnet) && berechnet.links >= komma.rechts;
          return !kommaDanach || !kleiner || !ort;
        })
        .map((k) => zeigen(k, k.rang)),
      lage.schmal
        ? `rank not "X von 13," with the small "berechnet" under it ${wann}`
        : `rank not "X von 13, berechnet" on one line, "berechnet" small ${wann}`,
    )
    .toEqual([]);

  // The marks: only "ja", shown, in the card.
  expect
    .soft(
      karten.map((k) => [k.id, k.marken.map((m) => m.text)]),
      `marks for children and left-handers ${wann}`,
    )
    .toEqual(karten.map((k) => [k.id, markenSoll(k.id, seite)]));
  expect
    .soft(
      karten.filter((k) => k.marken.some((m) => !m.zeigt || !inKarte(m.kasten, k))).map((k) => zeigen(k, k.marken)),
      `marks not shown or not in their card ${wann}`,
    )
    .toEqual([]);

  // The thumbnail.
  expect
    .soft(
      karten.filter((k) => k.bild).map((k) => k.id),
      `cards with a thumbnail ${wann}`,
    )
    .toEqual(karten.filter((k) => FOTO_IDS.includes(k.id)).map((k) => k.id));
  expect
    .soft(
      karten
        .filter(({ bild, nameKasten }) => {
          if (!bild) return false;
          const breite = bild.rechts - bild.links;
          return (
            !bild.zeigt ||
            !bild.geladen ||
            bild.alt.length < 10 ||
            Math.abs(breite - 5 * lage.wurzel) > 0.5 ||
            Math.abs(breite / (bild.unten - bild.oben) - bild.natuerlich) > 0.02 ||
            !gleicheZeile(bild, nameKasten!) ||
            bild.rechts > nameKasten!.links + 0.5
          );
        })
        .map((k) => zeigen(k, { bild: k.bild, name: k.nameKasten, wurzel: lage.wurzel })),
      `thumbnails not loaded, not 5 rem wide in proportion, without alt text or not left of the name ${wann}`,
    )
    .toEqual([]);
  expect
    .soft(
      karten.filter((k) => k.bild && !inKarte(k.bild, k)).map((k) => zeigen(k, k.bild)),
      `thumbnails not in their card ${wann}`,
    )
    .toEqual([]);
  // The thumbnail is the grid item of its area: the <picture> (Foto.astro writes the <img> into it) on the four lines of
  // the area "bild" of the head, at its top left, the image filling the picture. On a small screen the area is the row
  // of the name (the values below it); on a wide one (from 48rem) it spans every row of the head, so the name and the
  // marks stand beside it.
  expect
    .soft(
      karten.filter((k) => FOTO_IDS.includes(k.id) && !k.bildFlaeche).map((k) => k.id),
      `thumbnails without a <picture> as an item of the head ${wann}`,
    )
    .toEqual([]);
  expect
    .soft(
      karten
        .filter(({ bildFlaeche: f, nameKasten, werte, markenListe }) => {
          if (!f) return false;
          const reihen = f.ersteSpalte.flatMap((n, i) => (n === 'bild' ? [i] : []));
          const oben = f.oben + f.zeilen.slice(0, reihen[0] ?? 0).reduce((a, h) => a + h + f.abstand, 0);
          const unten = oben + reihen.reduce((a, i) => a + f.zeilen[i], 0) + f.abstand * Math.max(0, reihen.length - 1);
          const p = f.kasten;
          const imBereich =
            f.linien.every((l) => l === 'bild') &&
            f.zeilen.length === f.ersteSpalte.length &&
            Math.abs(p.links - f.links) <= 0.5 &&
            Math.abs(p.oben - oben) <= 0.5 &&
            p.unten <= unten + 0.5 &&
            !!f.img &&
            (['links', 'rechts', 'oben', 'unten'] as const).every((s) => Math.abs(f.img![s] - p[s]) <= 0.5);
          const ueberZeilen = lage.breitKopf
            ? reihen.length >= 2 &&
              reihen.length === f.ersteSpalte.length &&
              nameKasten!.oben >= oben - 0.5 &&
              markenListe !== null &&
              markenListe.unten <= unten + 0.5
            : reihen.length === 1 && reihen[0] === 0 && werte!.oben >= unten - 0.5;
          return !imBereich || !ueberZeilen;
        })
        .map((k) => zeigen(k, { flaeche: k.bildFlaeche, name: k.nameKasten, werte: k.werte, marken: k.markenListe })),
      lage.breitKopf
        ? `thumbnail not the item of its area at the top left of the head, spanning its rows beside name and marks ${wann}`
        : `thumbnail not the item of its area at the top left of the head, in the row of the name ${wann}`,
    )
    .toEqual([]);

  // "Alle Maße" below the head, across the whole content of the card.
  expect
    .soft(
      karten
        .filter(
          ({ details, kopf, inhalt }) =>
            !details ||
            !kopf ||
            details.oben < kopf.unten - 0.5 ||
            Math.abs(details.links - inhalt.links) > 1 ||
            Math.abs(details.rechts - inhalt.rechts) > 1,
        )
        .map((k) => zeigen(k, { details: k.details, kopf: k.kopf, inhalt: k.inhalt })),
      `"Alle Maße" not below the head across the card ${wann}`,
    )
    .toEqual([]);
}

/**
 * The marks "Annahme" in the cards as laid out: card and block, text, display, whether shown, on how many lines its
 * text lies, the boxes of the value before it (its text without the space after it), of the mark (its text) and of its
 * value cell (dd). Runs in the page.
 */
function annahmeLage() {
  const kasten = (r: DOMRect) => ({ links: r.left, rechts: r.right, oben: r.top, unten: r.bottom });
  const textBereich = (el: Element) => {
    const bereich = document.createRange();
    bereich.selectNodeContents(el);
    return bereich;
  };
  // The lines the text of an element lies on: its text boxes, a box joining the line of an earlier one whose height
  // holds its vertical centre. A text broken across two lines has two.
  const zeilen = (el: Element) => {
    const liste: { oben: number; unten: number }[] = [];
    for (const r of textBereich(el).getClientRects()) {
      const mitte = (r.top + r.bottom) / 2;
      if (!liste.some((z) => mitte >= z.oben && mitte <= z.unten)) liste.push({ oben: r.top, unten: r.bottom });
    }
    return liste.length;
  };
  return [...document.querySelectorAll<HTMLElement>('ul.set-karten .mess-marke')].map((marke) => {
    const dd = marke.closest('dd')!;
    // The value: the text of the cell before the mark, up to its last character that is not a space.
    const texte: Text[] = [];
    const gang = document.createTreeWalker(dd, NodeFilter.SHOW_TEXT);
    for (let t = gang.nextNode() as Text | null; t; t = gang.nextNode() as Text | null)
      if (!marke.contains(t) && t.data.trim()) texte.push(t);
    const letzter = texte.at(-1);
    const wert = document.createRange();
    if (texte.length > 0) {
      wert.setStart(texte[0], texte[0].data.length - texte[0].data.trimStart().length);
      wert.setEnd(letzter!, letzter!.data.trimEnd().length);
    }
    // The line: the label of its row, without the mark of the label.
    const dt = dd.previousElementSibling;
    return {
      karte: marke.closest('li.set-karte')?.id ?? null,
      block: marke.closest('.mess-block')?.classList.contains('mess-block-schnur') ? 'schnur' : 'anderer',
      zeile: dt?.tagName === 'DT' ? (dt.firstChild?.textContent ?? '').trim() : null,
      text: (marke.textContent ?? '').trim(),
      anzeige: getComputedStyle(marke).display,
      zeigt: marke.checkVisibility({ visibilityProperty: true }),
      zeilen: zeilen(marke),
      wert: texte.length > 0 ? kasten(wert.getBoundingClientRect()) : null,
      marke: kasten(textBereich(marke).getBoundingClientRect()),
      zelle: kasten(dd.getBoundingClientRect()),
    };
  });
}
type Annahmen = ReturnType<typeof annahmeLage>;

/**
 * The marks "Annahme" (wann names width and font in messages): exactly in the block "Schnur" of the cards of
 * ANNAHME_IDS, in the lines of the free cord length and the buffer, with their word; shown, each its text on exactly one line, inside its value cell; on a small screen after
 * the value with a gap on the same line or as a whole below it; on a wide screen on a line of its own under the number,
 * right-aligned with it. Soft checks, so that a failure shows every width and font.
 */
function pruefeAnnahmen(marken: Annahmen, seite: Seite, breit: boolean, wann: string) {
  const zeigen = (x: Annahmen[number]) =>
    `${x.karte}: ${x.zeilen} line(s), ${x.anzeige} ${JSON.stringify([x.wert, x.marke, x.zelle])}`;
  expect
    .soft(
      marken.map((x) => [x.karte, x.block, x.zeile, x.text]),
      `marks "${seite.annahme}" ${wann}`,
    )
    .toEqual(
      ANNAHME_IDS.flatMap((id) => annahmeZeilen(id).map((i) => [id, 'schnur', seite.annahmeZeilen[i], seite.annahme])),
    );
  expect
    .soft(
      marken
        .filter(({ zeigt, zeilen, wert, marke: m, zelle: c }) => {
          if (!zeigt || zeilen !== 1 || !wert) return true;
          const inZelle =
            m.links >= c.links - 0.5 &&
            m.rechts <= c.rechts + 0.5 &&
            m.oben >= c.oben - 0.5 &&
            m.unten <= c.unten + 0.5;
          const lage = breit
            ? m.oben >= wert.unten - 0.5 && Math.abs(m.rechts - wert.rechts) <= 1
            : gleicheZeile(wert, m)
              ? m.links - wert.rechts >= 2
              : m.oben >= wert.unten - 0.5;
          return !inZelle || !lage;
        })
        .map(zeigen),
      breit
        ? `marks not shown under the number, right-aligned, on one line, in their cell ${wann}`
        : `marks not shown after the value with a gap (or below it), on one line, in their cell ${wann}`,
    )
    .toEqual([]);
}

/**
 * Where the thumbnail is checked against the room beside it (operator's decision of 23 December 2026, .claude/rules/
 * vergleichstest.md): the root font size the page sets (100, 150 and 200 %; the container queries in rem follow it, the
 * media queries keep 16 px per rem, so from 768 px the values stand right of the name, where it has less room), each at
 * the widths around the places where the layout changes in the measurements of that day: at the default size between
 * 310 and 320 px, at 150 % between 414 and 640 px and between 800 and 900 px, at 200 % between 414 and 640 px and
 * between 1152 and 1280 px; 390 px with the default size is the phone the layout must not change on.
 */
const VORSCHAU = [
  { wurzel: 100, breiten: [280, 300, 310, 320, 360, 390, 768, 1280] },
  { wurzel: 150, breiten: [300, 320, 390, 414, 640, 768, 800, 900, 1280] },
  { wurzel: 200, breiten: [320, 360, 390, 414, 640, 768, 1100, 1152, 1280] },
];
/**
 * How much more room than the longest word of the set names in BREITE_SCHRIFT the name may have beside the thumbnail
 * where the thumbnail stands above it (the threshold leaves a little to spare; more would move it above for nothing).
 */
const VORSCHAU_SPIELRAUM_REM = 0.25;

/**
 * The head of each card with a thumbnail (ids), laid out as delivered and again with the card no size container (as in
 * a browser without container queries; then restored): whether the thumbnail stands above the name (the name below it,
 * across the head) or beside it, the width of the name, and every word of the name that breaks across lines with its
 * width on one line in its own font (words split at normal spaces: a no-break space keeps a number and its unit
 * together). With the root font size, the width of the viewport, whether the media query of wide screens holds, and the
 * widest word of all set names in the font of the probe (#vorschau-probe, its spans set to the size and weight of the
 * names). Runs in the page.
 */
function vorschauLage(ids: string[]) {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const ersterName = document.querySelector('ul.set-karten .set-karte-name a, ul.set-karten .set-karte-name')!;
  const nameStil = getComputedStyle(ersterName);
  let laengstes = { wort: '', breite: 0 };
  for (const span of document.querySelectorAll<HTMLElement>('#vorschau-probe > span')) {
    span.style.fontSize = nameStil.fontSize;
    span.style.fontWeight = nameStil.fontWeight;
    span.style.letterSpacing = nameStil.letterSpacing;
    const breite = span.getBoundingClientRect().width;
    if (breite > laengstes.breite) laengstes = { wort: span.textContent ?? '', breite };
  }
  const wortBreite = (wort: string, el: Element) => {
    const probe = document.createElement('span');
    probe.textContent = wort;
    probe.style.cssText = 'position: absolute; top: 0; left: 0; visibility: hidden; white-space: nowrap';
    probe.style.font = getComputedStyle(el).font;
    probe.style.letterSpacing = getComputedStyle(el).letterSpacing;
    document.body.append(probe);
    const breite = probe.getBoundingClientRect().width;
    probe.remove();
    return breite;
  };
  const lage = (li: HTMLElement) => {
    const kopf = li.querySelector('.set-karte-kopf')!.getBoundingClientRect();
    const p = li.querySelector('.set-karte-kopf > picture')!.getBoundingClientRect();
    const nameEl = li.querySelector('.set-karte-name')!;
    const n = nameEl.getBoundingClientRect();
    const gebrochen: { wort: string; breite: number }[] = [];
    const gang = document.createTreeWalker(nameEl, NodeFilter.SHOW_TEXT);
    for (let t = gang.nextNode() as Text | null; t; t = gang.nextNode() as Text | null) {
      for (const w of t.data.matchAll(/[^ \t\n\r\f]+/g)) {
        const bereich = document.createRange();
        bereich.setStart(t, w.index);
        bereich.setEnd(t, w.index + w[0].length);
        const zeilen = new Set([...bereich.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)));
        if (zeilen.size > 1) gebrochen.push({ wort: w[0], breite: wortBreite(w[0], t.parentElement!) });
      }
    }
    return {
      oben: p.bottom <= n.top + 0.5 && Math.abs(n.left - p.left) <= 0.5 && n.right >= kopf.right - 0.5,
      neben: p.right <= n.left + 0.5 && p.top < n.bottom && n.top < p.bottom,
      name: n.width,
      kopf: kopf.width,
      gebrochen,
    };
  };
  const karten = ids.map((id) => {
    const li = document.getElementById(id) as HTMLElement;
    const mit = lage(li);
    li.style.setProperty('container-type', 'normal');
    const ohne = lage(li);
    li.style.removeProperty('container-type');
    return { id, karte: li.matches('ul.set-karten > li.set-karte'), mit, ohne };
  });
  return { rem, fenster: innerWidth, breit: matchMedia('(min-width: 48rem)').matches, laengstes, karten };
}
type Vorschaulage = ReturnType<typeof vorschauLage>;

/**
 * The thumbnail only where the room beside it is enough (operator's decision of 23 December 2026): each card with a
 * thumbnail has it above or beside the name. Beside it no word of the name breaks, and (with `dejavu`, the probe drawn
 * in BREITE_SCHRIFT) the name has room for the widest word of all set names in that font; above it the name spans the
 * head, the room beside it would have been too narrow for that word (VORSCHAU_SPIELRAUM_REM to spare), and only a word
 * wider than the whole head breaks (the limit; returned for the annotations). Without container queries the thumbnail
 * stays beside the name, as before. Returns per card where the thumbnail stood and the words that broke by the limit.
 */
function pruefeVorschau(lage: Vorschaulage, dejavu: boolean, wann: string) {
  const { laengstes, rem } = lage;
  expect(lage.karten.length, `cards with a thumbnail ${wann}`).toBe(FOTO_IDS.length);
  return lage.karten.map((k) => {
    const was = `${k.id} ${wann}`;
    expect.soft(k.karte, `${was}: a card of the list`).toBe(true);
    expect
      .soft([k.mit.oben, k.mit.neben], `${was}: the thumbnail either above or beside the name`)
      .toContainEqual(true);
    expect.soft(k.mit.oben && k.mit.neben, `${was}: the thumbnail either above or beside the name`).toBe(false);
    expect.soft(k.ohne.neben, `${was}: without container queries the thumbnail beside the name`).toBe(true);
    if (k.mit.neben) {
      expect.soft(k.mit.gebrochen, `${was}: words of the name broken beside the thumbnail`).toEqual([]);
      if (dejavu)
        expect
          .soft(
            k.mit.name,
            `${was}: room for „${laengstes.wort}“ (${laengstes.breite.toFixed(1)} px in ${BREITE_SCHRIFT})`,
          )
          .toBeGreaterThanOrEqual(laengstes.breite - 0.5);
    }
    if (k.mit.oben) {
      if (dejavu)
        expect
          .soft(
            k.ohne.name,
            `${was}: thumbnail above the name although „${laengstes.wort}“ (${laengstes.breite.toFixed(1)} px in ${BREITE_SCHRIFT}) fits beside it`,
          )
          .toBeLessThan(laengstes.breite + VORSCHAU_SPIELRAUM_REM * rem);
      expect
        .soft(
          k.mit.gebrochen.filter((w) => w.breite <= k.mit.kopf + 0.5),
          `${was}: words of the name broken that fit the width of the head (${k.mit.kopf.toFixed(1)} px)`,
        )
        .toEqual([]);
    }
    return { id: k.id, oben: k.mit.oben, grenze: k.mit.gebrochen.map((w) => w.wort) };
  });
}

/** A card in the accessibility tree: its images, headings with level, links, terms, definitions, marks, groups, and anything else. */
type Baumkarte = {
  bilder: string[];
  ueberschriften: string[];
  absaetze: string[];
  links: string[];
  begriffe: string[];
  definitionen: string[];
  marken: string[];
  gruppen: string[];
  sonst: string[];
};
/** A text of the accessibility tree (ariaSnapshot) without its quotes, white space as one space. */
const ausBaum = (s: string) =>
  s
    .replace(/^"(.*)"$/, '$1')
    .replace(/^'(.*)'$/, (_, x: string) => x.replace(/''/g, "'"))
    .replace(/\s+/g, ' ')
    .trim();
/** The definitions of a part of the accessibility tree (ariaSnapshot), as read. */
const definitionen = (baum: string) =>
  baum
    .split('\n')
    .flatMap((z) => /^\s*- definition: (.*)$/.exec(z)?.[1] ?? [])
    .map(ausBaum);
/** The cards of the list in the accessibility tree (ariaSnapshot of ul.set-karten). */
function kartenBaum(baum: string): Baumkarte[] {
  const karten: Baumkarte[] = [];
  const muster: [RegExp, keyof Baumkarte][] = [
    [/^ {4}- img "(.*)"$/, 'bilder'],
    [/^ {4}- (heading "(?:.*)" \[level=\d\]):?$/, 'ueberschriften'],
    [/^ {4}- paragraph: (.*)$/, 'absaetze'],
    [/^ {6}- link "(.*)":?$/, 'links'],
    [/^ {4}- term: (.*)$/, 'begriffe'],
    [/^ {4}- definition: (.*)$/, 'definitionen'],
    [/^ {6}- listitem: (.*)$/, 'marken'],
    [/^ {4}- group: (.*)$/, 'gruppen'],
  ];
  // A paragraph with links (the note under the marks): its pieces of text and the names of its links, read in order.
  let absatz: string[] | null = null;
  for (const zeile of baum.split('\n')) {
    if (absatz) {
      const teil = /^ {6,}- (?:text: (.*)|link "(.*)":?)$/.exec(zeile);
      if (teil || /^ {8,}- \/url: /.test(zeile)) {
        if (teil) absatz.push(ausBaum(teil[1] ?? teil[2]));
        if (teil?.[2] !== undefined) karten.at(-1)!.links.push(ausBaum(teil[2]));
        continue;
      }
      karten.at(-1)!.absaetze.push(absatz.join(' ').replace(/ (?=[.,])/g, ''));
      absatz = null;
    }
    if (/^ {4}- paragraph:$/.test(zeile) && karten.length > 0) {
      absatz = [];
      continue;
    }
    if (/^- list:?$/.test(zeile)) continue;
    if (/^ {2}- listitem:$/.test(zeile)) {
      karten.push({
        bilder: [],
        ueberschriften: [],
        absaetze: [],
        links: [],
        begriffe: [],
        definitionen: [],
        marken: [],
        gruppen: [],
        sonst: [],
      });
      continue;
    }
    const karte = karten.at(-1);
    if (!karte) continue;
    if (/^ {4}- list:$/.test(zeile) || /^ {8}- \/url: /.test(zeile)) continue;
    const treffer = muster.find(([m]) => m.test(zeile));
    if (treffer) karte[treffer[1]].push(ausBaum(treffer[0].exec(zeile)![1]));
    else karte.sonst.push(zeile);
  }
  return karten;
}

test.describe('Cards of the measured sets on a small screen and a wide one', { tag: NUR_MOBIL_HELL }, () => {
  for (const seite of SEITEN) {
    test(`/${seite.pfad}: the jump link to the sets in the first screen of a phone; one framed card per set in one column, by rank, nothing past its edge at 390 px; name, note, five values (handle and buffer on one line each, the buffer on an assumption on two at most), bar and marks shown and read; every "Alle Maße" closed until opened; the wide layout at 1280 px`, async ({
      page,
    }) => {
      // Loaded in the first screen of a phone, measured as loaded (fonts in place); the cards at the same width.
      await page.setViewportSize(HANDY);
      const antwort = await page.goto(seite.pfad);
      expect(antwort?.status()).toBe(200);
      const sprungLink = page.locator('.seiten-kopf-bild').getByRole('link', { name: seite.sprung, exact: true });
      await expect(sprungLink, 'the jump link by its name').toHaveCount(1);
      // The status box by its name, in the head (a complementary landmark).
      const kastenName = page
        .locator('.seiten-kopf-bild')
        .getByRole('complementary', { name: seite.status, exact: true });
      await expect(kastenName, 'the status box by its name, in the head').toHaveCount(1);
      const sprung = await sprungLink.evaluate(async (a: HTMLAnchorElement) => {
        await document.fonts.ready;
        const kante = (r: DOMRect) => ({ links: r.left, rechts: r.right, oben: r.top, unten: r.bottom });
        const r = a.getBoundingClientRect();
        const foto = a.closest('.seiten-kopf-bild')!.querySelector('picture img')!;
        const statusKasten = a.closest('.seiten-kopf-bild')!.querySelector('aside')!;
        const ziele = [...document.querySelectorAll<HTMLElement>('[id="sets"]')];
        // The points a tap or a look would hit: the centre and, 2 px inside, the middle of each edge (not the corners:
        // they are rounded, and a point in a rounded corner hits what lies behind the button).
        const [mx, my] = [(r.left + r.right) / 2, (r.top + r.bottom) / 2];
        const punkte = [
          [mx, my],
          [mx, r.top + 2],
          [mx, r.bottom - 2],
          [r.left + 2, my],
          [r.right - 2, my],
        ];
        return {
          fenster: { breite: innerWidth, hoehe: innerHeight, scrollY },
          href: a.getAttribute('href'),
          klassen: [...a.classList].sort(),
          sichtbar: a.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
          kasten: kante(r),
          verdeckt: punkte.flatMap(([x, y]) => {
            const oben = document.elementFromPoint(x, y);
            return a.contains(oben) ? [] : [`${x},${y}: ${oben?.tagName ?? 'nothing'}.${oben?.className ?? ''}`];
          }),
          vorFoto: Boolean(a.compareDocumentPosition(foto) & Node.DOCUMENT_POSITION_FOLLOWING),
          foto: kante(foto.getBoundingClientRect()),
          status: {
            nachLink: Boolean(a.compareDocumentPosition(statusKasten) & Node.DOCUMENT_POSITION_FOLLOWING),
            vorFoto: Boolean(statusKasten.compareDocumentPosition(foto) & Node.DOCUMENT_POSITION_FOLLOWING),
            sichtbar: statusKasten.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
            ...kante(statusKasten.getBoundingClientRect()),
          },
          links: document.querySelectorAll('a[href="#sets"]').length,
          ziele: ziele.map((z) => ({
            tag: z.tagName,
            text: z.textContent!.replace(/\s+/g, ' ').trim(),
            sichtbar: z.checkVisibility(),
          })),
        };
      });
      expect(sprung.fenster, 'phone screen, not scrolled').toEqual({
        breite: HANDY.width,
        hoehe: HANDY.height,
        scrollY: 0,
      });
      // A filled button since M38 of package 2 (31 December 2026), and the only filled control in the first screen.
      expect([sprung.href, sprung.klassen, sprung.sichtbar], 'target, classes, shown').toEqual([
        '#sets',
        ['knopf'],
        true,
      ]);
      expect(await page.evaluate(gefuellteImBild, 'body'), 'filled controls in the first screen of a phone').toEqual([
        {
          text: typeof seite.sprung === 'string' ? seite.sprung : expect.stringMatching(seite.sprung),
          href: '#sets',
          tag: 'A',
        },
      ]);
      const k = sprung.kasten;
      expect(
        { ...k, imBild: k.links >= 0 && k.oben >= 0 && k.rechts <= HANDY.width && k.unten <= HANDY.height },
        'the link wholly inside the first screen',
      ).toEqual({ ...k, imBild: true });
      expect(k.rechts - k.links, 'width of the link').toBeGreaterThan(0);
      expect(sprung.verdeckt, 'points of the link covered by something else').toEqual([]);
      expect(sprung.vorFoto, 'the link before the photo in the document').toBe(true);
      expect(k.unten, 'the link above the photo on the screen').toBeLessThanOrEqual(sprung.foto.oben + 0.5);
      expect(sprung.links, 'links to #sets on the page').toBe(1);
      const st = sprung.status;
      expect(
        [st.nachLink, st.vorFoto, st.sichtbar],
        'the status box: after the link, before the photo in the document, shown',
      ).toEqual([true, true, true]);
      expect(st.oben, 'the status box below the link on the screen').toBeGreaterThanOrEqual(k.unten - 0.5);
      expect(st.unten, 'the status box above the photo on the screen').toBeLessThanOrEqual(sprung.foto.oben + 0.5);
      test.info().annotations.push({
        type: 'status box on a phone (390 × 844)',
        description: `/${seite.pfad}: top ${Math.round(st.oben)} px, bottom ${Math.round(st.unten)} px (first screen ends at ${HANDY.height} px)`,
      });
      expect(sprung.ziele, 'the target #sets: once, the heading of the sets, shown').toEqual([
        { tag: 'H3', text: `Sets (${SETS})`, sichtbar: true },
      ]);

      // The cards at 390 px as delivered. The thumbnails load lazily: brought near the viewport, then waited for.
      expect(FOTO_IDS.length, 'sets with a photo in src/lib/set-fotos.ts (control)').toBeGreaterThan(0);
      const bilder = page.locator('ul.set-karten img.set-karte-bild');
      for (let i = 0; i < (await bilder.count()); i++) await bilder.nth(i).scrollIntoViewIfNeeded();
      await page.waitForFunction(() =>
        [...document.querySelectorAll<HTMLImageElement>('ul.set-karten img.set-karte-bild')].every(
          (i) => i.complete && i.naturalWidth > 0,
        ),
      );
      const schmal = await page.evaluate(kartenLage);
      expect([schmal.fenster, schmal.schmal], 'width and media query of the small screens (control)').toEqual([
        HANDY.width,
        true,
      ]);
      expect(schmal.karten.length, 'cards').toBe(SETS);
      expect(schmal.karten[0]?.id, 'the first card (control of the set of the open "Alle Maße")').toBe(ERSTE_KARTE);
      expect(
        schmal.karten.map((x) => x.name),
        'names of the sets',
      ).toEqual(schmal.karten.map((x) => nameIn(x.id, seite.sprache)));
      pruefeKarten(schmal, seite, `at ${HANDY.width} px`);
      // The marks side by side where they fit, one under the other only where they do not, each a ribbon with its star
      // and words inside it (set-marken.ts); whether they stand side by side in the font of this run goes into the
      // annotations. The words against the ribbon in the light scheme (the dark one at 1280 px below).
      const markenSchmalLage = await page.evaluate(markenLage);
      const markenSchmal = pruefeMarken(markenSchmalLage, `at ${HANDY.width} px in the page font`);
      test.info().annotations.push({
        type: `marks side by side at ${HANDY.width} px in the page font`,
        description: `/${seite.pfad}: ${markenSchmal
          .filter((m) => markenSoll(m.id, seite).length > 1)
          .map((m) => `${m.id} ${m.nebeneinander ? 'yes' : 'no'}`)
          .join(', ')}`,
      });
      test.info().annotations.push({
        type: 'contrast of the marks, light scheme',
        description: `/${seite.pfad}: ${pruefeMarkenKontrast(markenSchmalLage, 'in the light scheme').join('; ')}`,
      });
      // The narrow head: the thumbnail and the name side by side, the values below them, the marks below the values.
      expect(
        schmal.karten
          .filter(({ nameKasten, hinweis, bild, werte, markenListe }) => {
            const oben = Math.max(nameKasten!.unten, hinweis?.kasten.unten ?? -Infinity, bild?.unten ?? -Infinity);
            return werte!.oben < oben - 0.5 || (markenListe !== null && markenListe.oben < werte!.unten - 0.5);
          })
          .map((x) => `${x.id}: ${JSON.stringify([x.bild, x.nameKasten, x.werte, x.markenListe])}`),
        'narrow head not "name (thumbnail left of it), values, marks" from top to bottom',
      ).toEqual([]);
      // Nothing of a card past its inner edge, past the viewport or cut off (seitenlage in ueberlauf.ts).
      const lageZu = await page.evaluate(seitenlage, { rahmen: 'ul.set-karten > li.set-karte' });
      expect(lageZu.rahmen.length, 'cards measured').toBe(SETS);
      expect(
        lageZu.rahmen.flatMap((r) =>
          [
            ...r.ueberRand,
            ...r.ausserhalb,
            ...r.abgeschnitten,
            ...r.scrollbereiche.map((b) => `scroll area ${b.name}`),
          ].map((x) => `${r.name}: ${x}`),
        ),
        `cards past their edge or cut off at ${HANDY.width} px, closed`,
      ).toEqual([]);

      // A screen reader gets per card: the thumbnail by its alt text (no bar), the name as a heading of level 4 (a
      // link where there is a product page), the three values as term and definition, read as shown (the share with
      // its mark), the marks as a list, "Alle Maße" as a group named with the set.
      const baum = kartenBaum(await page.locator('ul.set-karten').ariaSnapshot());
      expect(baum.length, 'cards in the accessibility tree').toBe(SETS);
      expect(
        baum.map((b, i) => {
          const x = schmal.karten[i];
          return {
            id: x.id,
            bilder: b.bilder,
            ueberschriften: b.ueberschriften,
            absaetze: b.absaetze,
            links: b.links.filter((l) => l !== x.name),
            begriffe: b.begriffe,
            definitionen: b.definitionen,
            marken: b.marken,
            gruppen: b.gruppen,
            sonst: b.sonst,
          };
        }),
        'the cards in the accessibility tree',
      ).toEqual(
        schmal.karten.map((x) => ({
          id: x.id,
          bilder: x.bild ? [x.bild.alt] : [],
          ueberschriften: [`heading "${x.name}" [level=4]`],
          absaetze: [
            ...(x.id in seite.hinweise ? [seite.hinweise[x.id]] : []),
            ...(x.id in seite.markenHinweise ? [seite.markenHinweise[x.id].text] : []),
          ],
          links: (seite.markenHinweise[x.id]?.links ?? []).map(([t]) => t),
          begriffe: labelsSoll(x.id, seite),
          definitionen: x.reihen.flatMap((r) => r.werte),
          marken: markenSoll(x.id, seite),
          gruppen: [`${seite.alleMasse} ${x.name}`],
          sonst: [],
        })),
      );
      expect(
        baum
          .flatMap((b) => [
            seite.platz.test(b.definitionen[0] ?? '') ? [] : [`rank: ${b.definitionen[0]}`],
            seite.nutzbar.test(b.definitionen[1] ?? '') ? [] : [`usable: ${b.definitionen[1]}`],
            seite.anteil.test(b.definitionen[2] ?? '') ? [] : [`share: ${b.definitionen[2]}`],
            seite.nutzbar.test(b.definitionen[4] ?? '') ? [] : [`handle: ${b.definitionen[4]}`],
            seite.puffer.test(b.definitionen[5] ?? '') || b.definitionen[5] === seite.keineSchnur
              ? []
              : [`buffer: ${b.definitionen[5]}`],
            b.definitionen.length === 6 ? [] : [`definitions: ${b.definitionen.join(' | ')}`],
          ])
          .flat(),
        'rank with its mark, usable length, its share with its mark, the sharp edges, handle and buffer, as read',
      ).toEqual([]);

      // "Alle Maße": closed as delivered, nothing of the blocks shown. Enter on the first summary opens it (keyboard):
      // its four blocks, named by their titles (headings of level 5), with their values; the other sets stay closed.
      const aufklapp = page.locator('ul.set-karten details.set-details');
      await expect(aufklapp).toHaveCount(SETS);
      const offen = () => aufklapp.evaluateAll((alle) => alle.map((d) => (d as HTMLDetailsElement).open));
      expect(await offen(), 'open as delivered').toEqual(Array(SETS).fill(false));
      expect(
        await page.locator('.set-bloecke').evaluateAll((alle) => alle.filter((b) => b.checkVisibility()).length),
        'blocks shown while closed',
      ).toBe(0);
      const erstes = aufklapp.first();
      await expect(erstes.locator('summary')).toHaveAccessibleName(
        `${seite.alleMasse} ${nameIn(ERSTE_KARTE, seite.sprache)}`,
      );
      await erstes.locator('summary').focus();
      await page.keyboard.press('Enter');
      await expect(erstes).toHaveJSProperty('open', true);
      const gruppen = erstes.locator('.set-bloecke').getByRole('group');
      await expect(gruppen).toHaveCount(seite.bloecke.length);
      for (const [i, name] of seite.bloecke.entries()) {
        await expect(gruppen.nth(i)).toHaveAccessibleName(name);
        await expect(gruppen.nth(i).locator('dd').first()).toBeVisible();
      }
      expect(await offen(), 'open after Enter on the first summary').toEqual([true, ...Array(SETS - 1).fill(false)]);
      expect(
        await erstes.getByRole('heading', { level: 5 }).allInnerTexts(),
        'headings of level 5 in the open block',
      ).toEqual(seite.bloecke);

      // The mark "Annahme": open the cards that have one (keyboard), then where and how it is shown, and read as
      // "value mark".
      expect(
        ANNAHME_IDS.length,
        'sets with an assumed striker extension in the product files (control)',
      ).toBeGreaterThan(0);
      for (const id of ANNAHME_IDS) {
        const details = page.locator(`li.set-karte[id="${id}"] details.set-details`);
        await details.locator('summary').focus();
        await page.keyboard.press('Enter');
        await expect(details).toHaveJSProperty('open', true);
      }
      pruefeAnnahmen(await page.evaluate(annahmeLage), seite, false, `at ${HANDY.width} px in the page font`);
      for (const id of ANNAHME_IDS) {
        const schnur = definitionen(await page.locator(`li.set-karte[id="${id}"] .mess-block-schnur`).ariaSnapshot());
        const m = DATEN[id].messungen as Record<string, number>;
        const werte = [m.freie_laenge_cm, m.puffer_cm];
        expect(
          schnur.filter((d) => d.endsWith(` ${seite.annahme}`)),
          `${id}: the free cord length and the buffer with their mark, as read`,
        ).toEqual(annahmeZeilen(id).map((i) => `${zahlIn(werte[i], seite.sprache)} ${seite.annahme}`));
      }

      // "Begriffe erklärt": closed as delivered; the space key on its summary shows every term (no click: the page
      // scrolls smoothly to a target, and the click would wait for that).
      const begriffe = page.locator('details.mess-begriffe');
      await expect(begriffe).toHaveJSProperty('open', false);
      await expect(
        begriffe.locator('summary').getByRole('heading', { level: 4, name: seite.begriffe, exact: true }),
        '"Begriffe erklärt" a heading of level 4',
      ).toBeVisible();
      await expect(begriffe.locator('li').first()).toBeHidden();
      await begriffe.locator('summary').focus();
      await page.keyboard.press('Space');
      await expect(begriffe).toHaveJSProperty('open', true);
      expect(
        await begriffe.locator('li').evaluateAll((alle) => alle.filter((l) => l.checkVisibility()).length),
        'terms shown',
      ).toBe(BEGRIFFE);

      // Every "Alle Maße" open: still nothing of a card past its inner edge, past the viewport or cut off at 390 px.
      await allesAufklappen(page);
      const lageAuf = await page.evaluate(seitenlage, { rahmen: 'ul.set-karten > li.set-karte' });
      expect(
        [lageAuf.rahmen.length, lageAuf.scrollWidth - lageAuf.viewport],
        'cards measured, page wider than the viewport',
      ).toEqual([SETS, 0]);
      expect(
        lageAuf.rahmen.flatMap((r) =>
          [
            ...r.ueberRand,
            ...r.ausserhalb,
            ...r.abgeschnitten,
            ...r.scrollbereiche.map((b) => `scroll area ${b.name}`),
          ].map((x) => `${r.name}: ${x}`),
        ),
        `cards past their edge or cut off at ${HANDY.width} px, every "Alle Maße" open`,
      ).toEqual([]);

      // The cards of wide screens, the same page with the viewport widened (every "Alle Maße" open).
      await page.setViewportSize(BREIT);
      const breit = await page.evaluate(kartenLage);
      expect([breit.fenster, breit.schmal], 'width and media query (control)').toEqual([BREIT.width, false]);
      pruefeKarten(breit, seite, `at ${BREIT.width} px`);
      pruefeMarken(await page.evaluate(markenLage), `at ${BREIT.width} px`);
      // The wide head: the values right of the name, the marks under the name, the thumbnail left of both.
      expect(
        breit.karten
          .filter(({ nameKasten, bild, werte, markenListe }) => {
            const [n, w] = [nameKasten!, werte!];
            return (
              !gleicheZeile(n, w) ||
              w.links < n.rechts - 0.5 ||
              (markenListe !== null && (markenListe.oben < n.unten - 0.5 || markenListe.rechts > w.links + 0.5)) ||
              (bild !== null && markenListe !== null && bild.rechts > markenListe.links + 0.5)
            );
          })
          .map((x) => `${x.id}: ${JSON.stringify([x.bild, x.nameKasten, x.werte, x.markenListe])}`),
        'wide head not "thumbnail, name over the marks, values"',
      ).toEqual([]);
      // The block "Eignung" of the first card (the last one) takes a row of its own below the three blocks of values
      // and the whole width of their grid.
      expect(
        await erstes.locator('.set-bloecke').evaluate((raster) => {
          const bloecke = [...raster.querySelectorAll(':scope > [role="group"]')].map((b) => b.getBoundingClientRect());
          const r = raster.getBoundingClientRect();
          const stil = getComputedStyle(raster);
          const eignung = bloecke.at(-1)!;
          return {
            bloecke: bloecke.length,
            nebeneinander: bloecke[1].top < bloecke[0].bottom,
            darunter: eignung.top >= Math.max(...bloecke.slice(0, -1).map((b) => b.bottom)),
            links: Math.abs(eignung.left - (r.left + parseFloat(stil.paddingLeft))) < 1,
            rechts: Math.abs(eignung.right - (r.right - parseFloat(stil.paddingRight))) < 1,
          };
        }),
        'blocks of "Alle Maße" on a wide screen',
      ).toEqual({ bloecke: seite.bloecke.length, nebeneinander: true, darunter: true, links: true, rechts: true });
      pruefeAnnahmen(await page.evaluate(annahmeLage), seite, true, `at ${BREIT.width} px`);

      // The words of the marks against their ribbon in the dark scheme: the same page switched to it (and back).
      await page.emulateMedia({ colorScheme: 'dark' });
      await expect.poll(() => page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches)).toBe(true);
      test.info().annotations.push({
        type: 'contrast of the marks, dark scheme',
        description: `/${seite.pfad}: ${pruefeMarkenKontrast(await page.evaluate(markenLage), 'in the dark scheme').join('; ')}`,
      });
      // In forced colours the ribbon loses its background and its clip-path; a border keeps its outline (global.css):
      // every mark with a solid border on all four sides and no clip-path that would cut the border off.
      await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' });
      await expect.poll(() => page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(true);
      const erzwungen = await page.locator('ul.set-karten .set-marken > li').evaluateAll((marken) =>
        marken.map((m) => {
          const st = getComputedStyle(m);
          return {
            text: (m.textContent ?? '').trim(),
            rand: (['top', 'right', 'bottom', 'left'] as const).map(
              (seite) =>
                `${st.getPropertyValue(`border-${seite}-width`)} ${st.getPropertyValue(`border-${seite}-style`)}`,
            ),
            clip: st.clipPath,
          };
        }),
      );
      expect(erzwungen.length, 'marks (control)').toBeGreaterThan(0);
      expect(
        erzwungen.filter((m) => m.clip !== 'none' || m.rand.some((x) => !/^(?:[1-9]\d*(?:\.\d+)?px) solid$/.test(x))),
        'marks without their outline in forced colours',
      ).toEqual([]);
      await page.emulateMedia({ colorScheme: 'light', forcedColors: 'none' });

      // The thumbnail above the name where the room beside it is too narrow (operator's decision of 23 December 2026), in
      // the page font of the run, at the sizes and widths of VORSCHAU (the root font size set and removed again). The
      // room is measured against the widest word of all set names in BREITE_SCHRIFT, on a probe checked to be drawn in it;
      // where it is not installed that comparison is noted and left out, the rest runs.
      await test.step('the thumbnail above the name only where the room beside it is too narrow', async () => {
        await page.evaluate((schrift) => {
          const probe = document.createElement('div');
          probe.id = 'vorschau-probe';
          probe.style.cssText =
            'position: absolute; top: 0; left: 0; width: 0; height: 0; overflow: hidden; visibility: hidden';
          const woerter = [...document.querySelectorAll('ul.set-karten .set-karte-name')].flatMap((h) =>
            (h.textContent ?? '').trim().split(/[ \t\n\r\f]+/),
          );
          for (const wort of new Set(woerter)) {
            const span = document.createElement('span');
            span.textContent = wort;
            span.style.cssText = 'display: block; width: max-content; white-space: nowrap';
            span.style.setProperty('font-family', `'${schrift}'`, 'important');
            probe.append(span);
          }
          document.body.append(probe);
        }, BREITE_SCHRIFT);
        const probeSchriften = await schriftenDesTexts(page, ['#vorschau-probe > span']);
        const dejavu = probeSchriften.length > 0 && probeSchriften.every((n) => n.startsWith(`${BREITE_SCHRIFT} (`));
        if (!dejavu)
          test.info().annotations.push({
            type: `thumbnail: room in ${BREITE_SCHRIFT} not checked`,
            description: `${BREITE_SCHRIFT} is not installed: the probe is drawn with ${probeSchriften.join(', ') || 'nothing'}`,
          });
        const gesehen = { oben: 0, neben: 0 };
        const grenze: string[] = [];
        for (const { wurzel, breiten } of VORSCHAU) {
          const stil = await page.addStyleTag({ content: `html { font-size: ${wurzel}% }` });
          for (const breite of breiten) {
            await page.setViewportSize({ width: breite, height: HANDY.height });
            const lage = await page.evaluate(vorschauLage, FOTO_IDS);
            const wann = `at ${breite} px, root font size ${wurzel} %`;
            expect([lage.fenster, lage.rem], `viewport and root font size ${wann} (control)`).toEqual([
              breite,
              (16 * wurzel) / 100,
            ]);
            for (const k of pruefeVorschau(lage, dejavu, wann)) {
              gesehen[k.oben ? 'oben' : 'neben'] += 1;
              if (k.grenze.length) grenze.push(`${k.id} ${wann}: ${k.grenze.join(', ')}`);
              if (wurzel === 100 && breite === HANDY.width)
                expect(
                  k.oben,
                  `${k.id}: at ${HANDY.width} px with the default size the thumbnail beside the name`,
                ).toBe(false);
            }
          }
          await stil.evaluate((el) => (el as Element).remove());
        }
        await page.locator('#vorschau-probe').evaluate((el) => el.remove());
        // Both layouts were seen, so neither check ran empty.
        expect(gesehen.oben, 'states with the thumbnail above the name').toBeGreaterThan(0);
        expect(gesehen.neben, 'states with the thumbnail beside the name').toBeGreaterThan(0);
        test.info().annotations.push({
          type: 'thumbnail: words wider than the whole head, broken (the limit)',
          description: `/${seite.pfad}: ${grenze.join('; ') || 'none'}`,
        });
      });

      // The marks of the small screens in a wider font: in the font of the CI the marks of the former table broke
      // across two lines at 360 px, where the page font of a local run has room. BREITE_SCHRIFT forced as the page
      // font and checked to be drawn in the marks and their value cells (breiteSchrift), then the small screen at each
      // width of MARKEN_BREITEN, the viewport resized. Where the font is not installed this part is noted, not run.
      await test.step(`the marks of the small screens in ${BREITE_SCHRIFT}`, async () => {
        // The font checked where the marks are on a small screen: a rule of the small screens could give them another one.
        await page.setViewportSize({ width: MARKEN_BREITEN[0], height: HANDY.height });
        const { installiert, probe } = await breiteSchrift(page, [MARKEN, 'ul.set-karten dd:has(> .mess-marke)']);
        if (!installiert) {
          const statt = probe.join(', ') || 'nothing';
          test.info().annotations.push({
            type: `marks in ${BREITE_SCHRIFT} not checked`,
            description: `${BREITE_SCHRIFT} is not installed: a text set in it is drawn with ${statt}`,
          });
          return;
        }
        for (const breite of MARKEN_BREITEN) {
          await page.setViewportSize({ width: breite, height: HANDY.height });
          const fenster = await page.evaluate(() => [innerWidth, matchMedia('(max-width: 40rem)').matches]);
          expect(fenster, `viewport width and media query of the small screens at ${breite} px (control)`).toEqual([
            breite,
            true,
          ]);
          pruefeAnnahmen(await page.evaluate(annahmeLage), seite, false, `at ${breite} px in ${BREITE_SCHRIFT}`);
          pruefeMarken(await page.evaluate(markenLage), `at ${breite} px in ${BREITE_SCHRIFT}`);
        }
      });
    });
  }
});
