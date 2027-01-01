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
// The operator's wording on the striker of the Ödland (approved on 25 December 2026), written out, since its words are
// fixed: in German a sentence of its own, in English a bracket, as the row of docs/glossar.md pairs them. A sentence of
// its own cannot stand in English: the bare name „Ödland“ fails the check for German running text (sprachen.spec.ts,
// only the product name „Ödland XXL“ is exempt) and repeating the whole name repeats the number 20
// (uebersetzung.test.ts).
// Its addition, approved on 30 December 2026: „Ich empfehle dort einen anderen Striker und eine längere Schnur.“, in
// German the sentence right after it, in English the end of the same bracket („; for this set I recommend a different
// striker and a longer cord“).
// - both stand once in the article, together, in one item of „Kurz gesagt“ / "In short", the item that names the sets;
// - German: the sentence stands directly after the sentence naming every child-friendly set, the Ödland XXL 20 cm among
//   them, the addition directly after it;
// - English: the bracket with its end stands inside the sentence naming every child-friendly set, directly after the
//   link to the Ödland set (its shown name, its link target); that sentence as a whole passes the check for German
//   running text on English pages (deutscheStellen), and what the bracket states („only one sharp edge“) stands once in
//   the body, so no separate sentence repeats it;
// - what it states holds in the product data: the striker of that set has exactly one sharp edge (`scharfe_kanten`);
// - neither `stand` nor `updatedDate` of the article is earlier than the later approval, and a comment of the front
//   matter quotes each wording with the date of its approval (as for the sentence on harder rods);
// - one row of docs/glossar.md pairs the German sentence (first column) with the English bracket (second column, at
//   its start), one row the German addition with the English end of the bracket.
// The operator's sentence on the Silent Bushcraft XXXL + Sharpal 129N (approved on 1 January 2027), written out: „Der
// Stab ist für den Sharpal eigentlich zu weich, für Kinder empfehle ich das Set trotzdem.“ / "The rod is actually too
// soft for the Sharpal, but I still recommend the set for children.", the word „trotzdem“ / "still" the one link, to
// the section „Passt jeder Striker zu jedem Stab?“ of the striker article (#passt-jeder-striker-zu-jedem-stab /
// #does-every-striker-suit-every-rod):
// - once in the article, in the item of „Kurz gesagt“ / "In short" that names the sets, directly after the sentence
//   naming every child-friendly set (the Silent Bushcraft set among them); in German the sentence on the Ödland's striker
//   follows it, so between the sentence naming the sets and that one only this sentence stands;
// - a comment of the front matter quotes it with the date of its approval, `stand` and `updatedDate` not earlier; one
//   row of docs/glossar.md pairs it with its English version.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { markdownText } from '../e2e/ich-form';
import { deutscheStellen } from '../e2e/sprachen';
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

/** Inline links of a Markdown text: text and target resolved against the page (path and hash), and where they end. */
const links = (md: string, seite: string) =>
  [...md.matchAll(/\[([^\]\n]+)\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)].map((m) => {
    const u = new URL(m[2]!, `${BASIS}${seite}`);
    return {
      text: markdownText(m[1]!).replace(/\s+/g, ' ').trim(),
      ziel: `${u.pathname}${u.hash}`,
      extern: u.origin !== BASIS,
      ende: m.index + m[0].length,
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

/**
 * The approvals of the wording on the Ödland's striker and of its addition, its set, and per language: the wording
 * (25 December 2026) and the addition (30 December 2026) as the front matter quotes them, its quote marks, and both
 * together as they stand in the text.
 */
const FREIGABE = '2026-12-25';
const FREIGABE_ZUSATZ = '2026-12-30';
const OEDLAND = 'set-oedland-xxl-20-cm';
const OEDLAND_WORTLAUT = {
  de: {
    wortlaut:
      'Der Striker des Ödland hat nur eine scharfe Kante, mit mehreren kommen Kinder nach meiner Erfahrung leichter zurecht.',
    zusatz: 'Ich empfehle dort einen anderen Striker und eine längere Schnur.',
    zitat: ['„', '“'],
    imText:
      'Der Striker des Ödland hat nur eine scharfe Kante, mit mehreren kommen Kinder nach meiner Erfahrung leichter zurecht. Ich empfehle dort einen anderen Striker und eine längere Schnur.',
  },
  en: {
    wortlaut: '(its striker has only one sharp edge; in my experience, children cope more easily with several)',
    zusatz: 'for this set I recommend a different striker and a longer cord',
    zitat: ['‘', '’'],
    imText:
      '(its striker has only one sharp edge; in my experience, children cope more easily with several; for this set I recommend a different striker and a longer cord)',
  },
} as const;
/** What the English bracket states, counted in the body: a separate sentence saying it again would be a second. */
const AUSSAGE_EN = 'only one sharp edge';

/** Plain text of Markdown: link targets dropped, only the link text kept, white space as single spaces. */
const klartext = (md: string) =>
  md
    .replace(/\[([^\]\n]+)\]\([^)\n]*\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

/** How often `teil` occurs in `text`. */
const anzahl = (text: string, teil: string) => text.split(teil).length - 1;

/** The sentences of a plain text (split after . ! ? and white space). */
const saetze = (text: string) => text.split(/(?<=[.!?])\s+/);

/** The article in the language, its one item of „Kurz gesagt“ / "In short" with the wording (Markdown), its plain text. */
function punktMitWortlaut(sprache: Sprache) {
  const soll = SPRACHE[sprache];
  const { imText } = OEDLAND_WORTLAUT[sprache];
  const artikel = soll.artikel();
  expect(artikel, `article ${ORIGINAL} (${sprache})`).toBeDefined();
  const kurz = abschnitte(artikel!.body ?? '').filter((a) => a.titel === soll.kurz);
  expect(kurz, `## ${soll.kurz}`).toHaveLength(1);
  const mit = punkte(kurz[0]!.text).filter((p) => klartext(p).includes(imText));
  expect(mit, `items of „${soll.kurz}“ with „${imText}“`).toHaveLength(1);
  return { artikel: artikel!, md: mit[0]!, text: klartext(mit[0]!) };
}

/** The measured sets rated child-friendly in the language; the Ödland must be one of them. */
function kinderSets(sprache: Sprache) {
  const erwartet = gemesseneSets(sprache).filter((s) => s.kinderfreundlich);
  expect(
    erwartet.map((s) => s.id),
    'child-friendly sets',
  ).toContain(OEDLAND);
  return erwartet;
}

describe.each(['de', 'en'] as const)(
  'the operator’s wording on the Ödland’s striker in the article on children (%s)',
  (sprache) => {
    const soll = SPRACHE[sprache];
    const { wortlaut, zusatz, zitat, imText } = OEDLAND_WORTLAUT[sprache];

    it(`stands once with its addition, in one item of „${soll.kurz}“, and the striker has one sharp edge`, () => {
      const artikel = soll.artikel();
      expect(artikel, `article ${ORIGINAL} (${sprache})`).toBeDefined();
      const rumpf = klartext(artikel!.body ?? '');
      // the wording without its brackets, and the addition, each once: neither stands a second time elsewhere
      for (const teil of [imText, wortlaut.replace(/^\(|\)$/g, ''), zusatz])
        expect(anzahl(rumpf, teil), `${artikel!.filePath}: „${teil}“ in the text`).toBe(1);
      punktMitWortlaut(sprache);

      // what it states: the striker of the Ödland set has exactly one sharp edge
      const produkte = produkteAusDateien();
      const strikerId = produkte.find((p) => p.id === OEDLAND)?.data.messungen?.striker?.id;
      expect(strikerId, `striker of ${OEDLAND}`).toBeDefined();
      expect(
        produkte.find((p) => p.id === strikerId)?.data.messungen?.scharfe_kanten,
        `sharp edges of ${strikerId}`,
      ).toBe(1);
    });

    it(`stand and updatedDate not before ${FREIGABE_ZUSATZ}; a front matter comment quotes each wording with its date`, () => {
      const artikel = soll.artikel()!;
      const tag = (d: Date | undefined) => d?.toISOString().slice(0, 10) ?? '';
      // ISO days compare as text; a missing updatedDate is '' and fails
      expect(tag(artikel.data.stand) >= FREIGABE_ZUSATZ, `stand ${tag(artikel.data.stand)}`).toBe(true);
      expect(tag(artikel.data.updatedDate) >= FREIGABE_ZUSATZ, `updatedDate ${tag(artikel.data.updatedDate)}`).toBe(
        true,
      );
      const roh = readFileSync(new URL(`../../${artikel.filePath}`, import.meta.url), 'utf8');
      const kopf = /^---\r?\n([\s\S]*?)\r?\n---/.exec(roh)?.[1] ?? '';
      const kommentar = kopf
        .split(/\r?\n/)
        .filter((z) => /^\s*#/.test(z))
        .map((z) => z.replace(/^\s*#\s?/, ''))
        .join(' ')
        .replace(/\s+/g, ' ');
      for (const [text, datum] of [
        [wortlaut, FREIGABE],
        [zusatz, FREIGABE_ZUSATZ],
      ]) {
        const zitiert = `${zitat[0]}${text}${zitat[1]}`;
        expect(kommentar, `${artikel.filePath}: comment of the front matter`).toContain(zitiert);
        // the date of the approval in the same comment sentence as the quote, up to its full stop
        const rest = kommentar.slice(kommentar.indexOf(zitiert) + zitiert.length);
        expect(rest.slice(0, rest.search(/\.(?:\s|$)/)), `the comment after the quote ${zitiert}`).toContain(datum);
      }
    });
  },
);

it('German: the sentence on the Ödland’s striker stands right after the sentence naming every child-friendly set (only the sentence on the Silent Bushcraft between them, 1 January 2027), its addition right after it', () => {
  const { wortlaut, zusatz } = OEDLAND_WORTLAUT.de;
  const { text } = punktMitWortlaut('de');
  expect(text.indexOf(`${wortlaut} ${zusatz}`), 'the addition right after it').toBeGreaterThan(-1);
  // the sentence right before it in the same item names every child-friendly set, the Ödland among them; the one
  // sentence that may stand between them is the one on the Silent Bushcraft
  const vorher = saetze(text.slice(0, text.indexOf(wortlaut)).trimEnd());
  const zwischen = vorher.at(-1) === SILENT_WORTLAUT.de.satz ? [vorher.pop()] : [];
  expect(zwischen.length, 'the sentence on the Silent Bushcraft between them (with today’s text)').toBe(1);
  const davor = vorher.at(-1) ?? '';
  expect(
    kinderSets('de')
      .filter((s) => !nennt(davor, s.name))
      .map((s) => s.name),
    `sets not named in the sentence before it: „${davor}“`,
  ).toEqual([]);
});

it('English: the bracket with its end stands directly after the Ödland link, inside the sentence naming every child-friendly set, which has no German running text', () => {
  const { imText: wortlaut } = OEDLAND_WORTLAUT.en;
  const { artikel, md, text } = punktMitWortlaut('en');
  const erwartet = kinderSets('en');

  // directly after the link to the Ödland set: its shown name and its link target, only white space in between
  const oedland = erwartet.find((s) => s.id === OEDLAND)!;
  const nach = links(md, SPRACHE.en.pfad(artikel.id))
    .filter((l) => l.text === oedland.name && l.ziel === oedland.ziel)
    .map((l) => md.slice(l.ende).replace(/\s+/g, ' ').trimStart());
  expect(nach, `links „${eintrag(oedland.name, oedland.ziel)}“ in the item`).toHaveLength(1);
  expect(nach[0]!.startsWith(wortlaut), `after the Ödland link: „${nach[0]!.slice(0, wortlaut.length + 20)}“`).toBe(
    true,
  );

  // inside the sentence that names every child-friendly set
  const satz = saetze(text).filter((s) => s.includes(wortlaut));
  expect(satz, 'sentences of the item with the bracket').toHaveLength(1);
  expect(
    erwartet.filter((s) => !nennt(satz[0]!, s.name)).map((s) => s.name),
    `sets not named in the sentence with the bracket: „${satz[0]}“`,
  ).toEqual([]);

  // the whole sentence passes the check of English pages: the product name is exempt there, „Ödland“ alone is not
  expect(deutscheStellen(satz[0]!), `German running text in „${satz[0]}“`).toEqual([]);

  // no separate sentence repeats what the bracket states
  expect(anzahl(klartext(artikel.body ?? ''), AUSSAGE_EN), `„${AUSSAGE_EN}“ in ${artikel.filePath}`).toBe(1);
});

/** The operator's sentence on the Silent Bushcraft set (1 January 2027): per language as it reads, its link, quote marks. */
const FREIGABE_SILENT = '2027-01-01';
const SILENT = 'set-silent-bushcraft-xxxl-sharpal-129n';
const SILENT_WORTLAUT = {
  de: {
    satz: 'Der Stab ist für den Sharpal eigentlich zu weich, für Kinder empfehle ich das Set trotzdem.',
    link: { text: 'trotzdem', ziel: '/blog/striker-worauf-achten/#passt-jeder-striker-zu-jedem-stab' },
    zitat: ['„', '“'],
  },
  en: {
    satz: 'The rod is actually too soft for the Sharpal, but I still recommend the set for children.',
    link: { text: 'still', ziel: '/en/blog/buying-a-striker/#does-every-striker-suit-every-rod' },
    zitat: ['‘', '’'],
  },
} as const;

describe.each(['de', 'en'] as const)(
  'the operator’s sentence on the Silent Bushcraft in the article on children (%s)',
  (sprache) => {
    const soll = SPRACHE[sprache];
    const w = SILENT_WORTLAUT[sprache];

    it('stands once, directly after the sentence naming every child-friendly set (the Silent Bushcraft among them), in the same item; its one link to the section on soft rods of the striker article', () => {
      const artikel = soll.artikel()!;
      expect(anzahl(klartext(artikel.body ?? ''), w.satz), `${artikel.filePath}: „${w.satz}“`).toBe(1);
      const { md, text } = punktMitWortlaut(sprache);
      const saetzeDesPunkts = saetze(text);
      const i = saetzeDesPunkts.indexOf(w.satz);
      expect(i, `„${w.satz}“ in the item that names the sets`).toBeGreaterThan(0);
      const davor = saetzeDesPunkts[i - 1];
      const silent = kinderSets(sprache).find((s) => s.id === SILENT);
      expect(silent, 'the Silent Bushcraft set rated child-friendly (control)').toBeDefined();
      expect(
        kinderSets(sprache)
          .filter((s) => !nennt(davor, s.name))
          .map((s) => s.name),
        `sets not named in the sentence before it: „${davor}“`,
      ).toEqual([]);
      // what it says holds: the set names the Sharpal 129N as its striker
      expect(silent!.name).toContain('Sharpal');
      // the one link of the sentence: on the word, to the section of the striker article
      const start = md.indexOf(w.satz.slice(0, 20));
      const imSatz = links(md, soll.pfad(artikel.id)).filter(
        (l) => l.ende > start && l.ende <= start + w.satz.length + 120,
      );
      expect(
        imSatz.map((l) => [l.text, l.ziel]),
        'links of the sentence',
      ).toEqual([[w.link.text, w.link.ziel]]);
    });

    it(`a front matter comment quotes it with ${FREIGABE_SILENT}; stand and updatedDate not earlier`, () => {
      const artikel = soll.artikel()!;
      const tag = (d: Date | undefined) => d?.toISOString().slice(0, 10) ?? '';
      expect(tag(artikel.data.stand) >= FREIGABE_SILENT, `stand ${tag(artikel.data.stand)}`).toBe(true);
      expect(tag(artikel.data.updatedDate) >= FREIGABE_SILENT, `updatedDate ${tag(artikel.data.updatedDate)}`).toBe(
        true,
      );
      const roh = readFileSync(new URL(`../../${artikel.filePath}`, import.meta.url), 'utf8');
      const kommentar = (/^---\r?\n([\s\S]*?)\r?\n---/.exec(roh)?.[1] ?? '')
        .split(/\r?\n/)
        .filter((z) => /^\s*#/.test(z))
        .map((z) => z.replace(/^\s*#\s?/, ''))
        .join(' ')
        .replace(/\s+/g, ' ');
      const zitiert = `${w.zitat[0]}${w.satz}${w.zitat[1]}`;
      expect(kommentar, `${artikel.filePath}: comment of the front matter`).toContain(zitiert);
      const rest = kommentar.slice(kommentar.indexOf(zitiert) + zitiert.length);
      expect(rest.slice(0, rest.search(/\.(?:\s|$)/)), `the comment after ${zitiert}`).toContain(FREIGABE_SILENT);
    });
  },
);

it('one row of docs/glossar.md pairs the German sentence on the Silent Bushcraft with the English one', () => {
  const zeilen = readFileSync(new URL('../../../docs/glossar.md', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((z) => z.startsWith('|'));
  expect(
    zeilen.filter((z) => {
      const [de, en] = z.split('|').slice(1, 3);
      return de?.includes(SILENT_WORTLAUT.de.satz) && en?.trim().startsWith(SILENT_WORTLAUT.en.satz);
    }),
  ).toHaveLength(1);
});

it('one row of docs/glossar.md pairs the German sentence on the Ödland’s striker with the English bracket, one its addition with the end of the bracket', () => {
  const zeilen = readFileSync(new URL('../../../docs/glossar.md', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((z) => z.startsWith('|'));
  const paar = zeilen.filter((z) => {
    const [de, en] = z.split('|').slice(1, 3);
    return de?.includes(OEDLAND_WORTLAUT.de.wortlaut) && en?.trim().startsWith(OEDLAND_WORTLAUT.en.wortlaut);
  });
  expect(
    paar,
    'rows with the German sentence in the first column and the English bracket at the start of the second',
  ).toHaveLength(1);
  const zusatz = zeilen.filter((z) => {
    const [de, en] = z.split('|').slice(1, 3);
    return de?.includes(OEDLAND_WORTLAUT.de.zusatz) && en?.trim().startsWith(OEDLAND_WORTLAUT.en.zusatz);
  });
  expect(
    zusatz,
    'rows with the German addition in the first column and the English end of the bracket at the start of the second',
  ).toHaveLength(1);
});
