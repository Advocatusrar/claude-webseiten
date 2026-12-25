// The sets that the article on children names in „Kurz gesagt“ (blog/feuerstahl-mit-kindern) and in "In short" (the
// English article that names it as `original`) are exactly the measured sets the product data rate as child-friendly
// (src/content/produkte: category set, with measurements, `kinderfreundlich: "ja"`). The sentence is written by hand
// (operator, 22 December 2026), so a new rating or a set that loses it must show up here. Checked on the Markdown sources
// (sammlungen.ts, produktquellen.ts), no build, no browser; expectations read from the files, not through src/lib:
// - every expected set is named under the name of its product text in the language (src/content/produkttexte,
//   produkttexte-en; "Forest Fundamentals Beast 8", not "… Beast 8 Zoll" of the product data), else under its product
//   name (English: name_en, else name), as the text of one link: to its product page in the language where that page is
//   released (`noindex: false`; /vergleichstest/<id of the product text>/, /en/comparison/<id>/), else to its card on
//   the comparison page (/vergleichstest/#<product id>, /en/comparison/#<product id>), the rule of the set finder (site/
//   CLAUDE.md, "Link je Set"); links resolved against the article's own address;
// - no other set is named in the section (any of its names as a whole word: product text name, name, name_en) and no other
//   link goes to the comparison page or a product page.
// The failure lists the names (with their link targets) that are missing from the article or too many in it.
// That the anchors exist on the target page: scripts/check-site.mjs (npm test); the list on /nach-dem-feuerkurs/:
// nach-dem-feuerkurs.test.ts.
//
// The operator's sentence on the striker of the Ödland (approved wording of 25 December 2026, English as the row of
// docs/glossar.md pairs it), written out, since its words are fixed:
// - it stands once in the article, in the item of „Kurz gesagt“ / "In short" that names the sets, directly after the
//   sentence naming every child-friendly set, the Ödland XXL 20 cm among them;
// - what it states holds in the product data: the striker of that set has exactly one sharp edge (`scharfe_kanten`);
// - neither `stand` nor `updatedDate` of the article is earlier than the approval, and a comment of the front matter
//   quotes the sentence with the date of the approval (as for the sentence on harder rods);
// - one row of docs/glossar.md pairs the German sentence with the English one.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { markdownText } from '../e2e/ich-form';
import { abschnitte, punkte } from './abschnitte';
import { produkteAusDateien, produkttexteAusDateien } from './produktquellen';
import { sammlungAusDateien } from './sammlungen';

type Sprache = 'de' | 'en';

const ORIGINAL = 'feuerstahl-mit-kindern';

/** Per language: the article, its address, the first ## section and the comparison page, written out. */
const SPRACHE = {
  de: {
    artikel: () => sammlungAusDateien('blog').find((a) => a.id === ORIGINAL),
    pfad: (id: string) => `/blog/${id}/`,
    kurz: 'Kurz gesagt',
    vergleich: '/vergleichstest/',
    texte: 'produkttexte',
  },
  en: {
    artikel: () => sammlungAusDateien('blog-en').find((a) => a.data.original === ORIGINAL),
    pfad: (id: string) => `/en/blog/${id}/`,
    kurz: 'In short',
    vergleich: '/en/comparison/',
    texte: 'produkttexte-en',
  },
} as const;

const BASIS = 'https://www.example.org';

interface Set {
  id: string;
  /** The name the article must show. */
  name: string;
  /** Every name of the set that counts as naming it. */
  namen: string[];
  /** The link target: path and hash. */
  ziel: string;
}

/** Every measured set with its names and link target in the language, and whether it is rated child-friendly. */
function gemesseneSets(sprache: Sprache): (Set & { kinderfreundlich: boolean })[] {
  const soll = SPRACHE[sprache];
  const texte = produkttexteAusDateien(soll.texte);
  return produkteAusDateien()
    .filter((p) => p.data.kategorie === 'set' && p.data.messungen)
    .map((p) => {
      const t = texte.find((x) => x.data.produkt.id === p.id);
      const eigener = (sprache === 'en' ? p.data.name_en : undefined) ?? p.data.name;
      return {
        id: p.id,
        name: t ? t.data.name : eigener,
        namen: [t?.data.name, p.data.name, p.data.name_en].filter((n): n is string => !!n),
        ziel: t && !t.data.noindex ? `${soll.vergleich}${t.id}/` : `${soll.vergleich}#${p.id}`,
        kinderfreundlich: p.data.kinderfreundlich === 'ja',
      };
    });
}

const regexText = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** True if `text` has `name` as a whole word (not inside a longer word or number). */
const nennt = (text: string, name: string) =>
  new RegExp(`(?<![\\p{L}\\d])${regexText(name)}(?![\\p{L}\\d])`, 'u').test(text);

/** Inline links of a Markdown text: text and target resolved against the page (path and hash). */
const links = (md: string, seite: string) =>
  [...md.matchAll(/\[([^\]\n]+)\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)].map(([, text, href]) => {
    const u = new URL(href!, `${BASIS}${seite}`);
    return {
      text: markdownText(text!).replace(/\s+/g, ' ').trim(),
      ziel: `${u.pathname}${u.hash}`,
      extern: u.origin !== BASIS,
    };
  });

const eintrag = (name: string, ziel?: string) => (ziel === undefined ? `${name} (ohne Link)` : `${name} → ${ziel}`);

describe.each(['de', 'en'] as const)('sets in the first section of the article on children (%s)', (sprache) => {
  const soll = SPRACHE[sprache];

  it(`„${soll.kurz}“ names and links exactly the measured sets rated child-friendly, under their shown name`, () => {
    const artikel = soll.artikel();
    expect(artikel, `article ${ORIGINAL} (${sprache})`).toBeDefined();
    const seite = soll.pfad(artikel!.id);
    const kurz = abschnitte(artikel!.body ?? '').filter((a) => a.titel === soll.kurz);
    expect(kurz, `## ${soll.kurz}`).toHaveLength(1);
    const md = kurz[0]!.text;
    const text = markdownText(md);

    const sets = gemesseneSets(sprache);
    const erwartet = sets.filter((s) => s.kinderfreundlich);
    // the expectation must not be empty by mistake: today the Beast 8, the Ödland XXL 20 cm and the Silent Bushcraft XXXL
    expect(erwartet.length, 'measured sets rated child-friendly').toBeGreaterThan(0);

    // what the article names: every link to the comparison page or a product page, and every set named in the text
    const setLinks = links(md, seite).filter((l) => !l.extern && l.ziel.startsWith(soll.vergleich));
    const genannt = sets.filter((s) => s.namen.some((n) => nennt(text, n)));
    const imArtikel = [
      ...setLinks.map((l) => eintrag(l.text, l.ziel)),
      // a named set without a link of its name
      ...genannt
        .filter((s) => !setLinks.some((l) => s.namen.includes(l.text)))
        .map((s) => eintrag(s.namen.find((n) => nennt(text, n))!)),
    ];
    const sollListe = erwartet.map((s) => eintrag(s.name, s.ziel));

    const fehlt = sollListe.filter((e) => !imArtikel.includes(e)).sort();
    const zuViel = imArtikel.filter((e) => !sollListe.includes(e)).sort();
    expect(
      { fehlt, zuViel },
      `${artikel!.filePath}, „${soll.kurz}“: fehlt im Artikel: ${fehlt.join('; ') || '–'}; zu viel im Artikel: ${zuViel.join('; ') || '–'}`,
    ).toEqual({ fehlt: [], zuViel: [] });
    // each expected set once
    expect(imArtikel.length, imArtikel.join('; ')).toBe(erwartet.length);
  });
});

/** The approval of the sentence on the Ödland's striker, its set, and per language the sentence and its quote marks. */
const FREIGABE = '2026-12-25';
const OEDLAND = 'set-oedland-xxl-20-cm';
const OEDLAND_SATZ = {
  de: {
    satz: 'Der Striker des Ödland hat nur eine scharfe Kante, mit mehreren kommen Kinder nach meiner Erfahrung leichter zurecht.',
    zitat: ['„', '“'],
  },
  en: {
    satz: 'The Ödland’s striker has only one sharp edge; in my experience, children cope more easily with several.',
    zitat: ['‘', '’'],
  },
} as const;

/** Plain text of Markdown: link targets dropped, only the link text kept, white space as single spaces. */
const klartext = (md: string) =>
  md
    .replace(/\[([^\]\n]+)\]\([^)\n]*\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

/** How often `teil` occurs in `text`. */
const anzahl = (text: string, teil: string) => text.split(teil).length - 1;

describe.each(['de', 'en'] as const)(
  'the sentence on the Ödland’s striker in the article on children (%s)',
  (sprache) => {
    const soll = SPRACHE[sprache];
    const { satz, zitat } = OEDLAND_SATZ[sprache];

    it(`stands once, in the item of „${soll.kurz}“ that names the sets, right after the sentence naming them, and the striker has one sharp edge`, () => {
      const artikel = soll.artikel();
      expect(artikel, `article ${ORIGINAL} (${sprache})`).toBeDefined();
      expect(anzahl(klartext(artikel!.body ?? ''), satz), `${artikel!.filePath}: „${satz}“ in the text`).toBe(1);
      const kurz = abschnitte(artikel!.body ?? '').filter((a) => a.titel === soll.kurz);
      expect(kurz, `## ${soll.kurz}`).toHaveLength(1);
      const mit = punkte(kurz[0]!.text)
        .map(klartext)
        .filter((p) => p.includes(satz));
      expect(mit, `items of „${soll.kurz}“ with the sentence`).toHaveLength(1);

      // the sentence right before it in the same item names every child-friendly set, the Ödland among them
      const vor = mit[0]!.slice(0, mit[0]!.indexOf(satz)).trimEnd();
      const davor = vor.split(/(?<=[.!?])\s+/).at(-1) ?? '';
      const erwartet = gemesseneSets(sprache).filter((s) => s.kinderfreundlich);
      expect(
        erwartet.map((s) => s.id),
        'child-friendly sets',
      ).toContain(OEDLAND);
      expect(
        erwartet.filter((s) => !nennt(davor, s.name)).map((s) => s.name),
        `sets not named in the sentence before it: „${davor}“`,
      ).toEqual([]);

      // what it states: the striker of the Ödland set has exactly one sharp edge
      const produkte = produkteAusDateien();
      const strikerId = produkte.find((p) => p.id === OEDLAND)?.data.messungen?.striker?.id;
      expect(strikerId, `striker of ${OEDLAND}`).toBeDefined();
      expect(
        produkte.find((p) => p.id === strikerId)?.data.messungen?.scharfe_kanten,
        `sharp edges of ${strikerId}`,
      ).toBe(1);
    });

    it(`stand and updatedDate not before ${FREIGABE}; a front matter comment quotes the sentence with that date`, () => {
      const artikel = soll.artikel()!;
      const tag = (d: Date | undefined) => d?.toISOString().slice(0, 10) ?? '';
      // ISO days compare as text; a missing updatedDate is '' and fails
      expect(tag(artikel.data.stand) >= FREIGABE, `stand ${tag(artikel.data.stand)}`).toBe(true);
      expect(tag(artikel.data.updatedDate) >= FREIGABE, `updatedDate ${tag(artikel.data.updatedDate)}`).toBe(true);
      const roh = readFileSync(new URL(`../../${artikel.filePath}`, import.meta.url), 'utf8');
      const kopf = /^---\r?\n([\s\S]*?)\r?\n---/.exec(roh)?.[1] ?? '';
      const kommentar = kopf
        .split(/\r?\n/)
        .filter((z) => /^\s*#/.test(z))
        .map((z) => z.replace(/^\s*#\s?/, ''))
        .join(' ')
        .replace(/\s+/g, ' ');
      const zitiert = `${zitat[0]}${satz}${zitat[1]}`;
      expect(kommentar, `${artikel.filePath}: comment of the front matter`).toContain(zitiert);
      // the date of the approval in the same comment sentence as the quote, up to its full stop
      const rest = kommentar.slice(kommentar.indexOf(zitiert) + zitiert.length);
      expect(rest.slice(0, rest.search(/\.(?:\s|$)/)), 'the comment after the quote').toContain(FREIGABE);
    });
  },
);

it('one row of docs/glossar.md pairs the German sentence on the Ödland’s striker with the English one', () => {
  const zeilen = readFileSync(new URL('../../../docs/glossar.md', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((z) => z.startsWith('|'));
  const paar = zeilen.filter((z) => {
    const [de, en] = z.split('|').slice(1, 3);
    return de?.includes(OEDLAND_SATZ.de.satz) && en?.trim() === OEDLAND_SATZ.en.satz;
  });
  expect(paar, 'rows with the German sentence in the first column and the English one in the second').toHaveLength(1);
});
