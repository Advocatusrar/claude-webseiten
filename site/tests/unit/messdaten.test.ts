// The operator's own measurements of dimensions (docs/spec-daten.md, version 1.0): 12 rods, 11 strikers and 13 sets in
// src/content/produkte (block `messungen`, not `eigenerTest`), shown in one table of the 13 sets on /vergleichstest/ and
// /en/comparison/, the values of each set's rod, striker and cord under "Alle Maße" / "All dimensions".
//
// - The product files: they pass the schema of src/content.config.ts, there are 12, 11 and 13 of them, none has
//   `eigenerTest`; no key that looks like personal data, no retailer value; no spreadsheet is tracked in the repository;
//   the internal provenance (`herkunft_intern`) is read by no page, component or library; manufacturer data only for the
//   Sharpal 129N striker (material) and the Beast 8 rod (length and diameter), each with its source.
// - The schema: each category takes only its own fields (a set no hole, a rod no cord ...), a set needs rod and
//   striker, unknown keys are refused, lengths are not negative (free cord length and buffer may be).
// - messdaten() (src/lib/messdaten.ts): a set whose rod or striker does not exist, is of the other kind or has no
//   measurements stops the build (the schema's reference() only logs an unknown id in Astro 7); on the English page a
//   note needs its translation and the other way round. The number helpers: decimal comma or point, real minus sign,
//   ranges "6 bis 7" / "6 to 7", "keine Angabe" / "no data" for an empty value, zero is a value. anteilNutzbar(): the
//   usable share of a rod (usable rod length / overall length) in whole percent, an exact half up.
// - Both comparison pages, rendered from the real product files (Astro container): the table with 13 rows (one per
//   set, each followed by a closed details row "Alle Maße" with the blocks rod, striker and cord that show all 12 rods
//   and 11 strikers, and a fourth block "Eignung" / "Suitability" with the operator's two ratings of the set:
//   "Kinderfreundlich" / "Child-friendly" and "Linkshänder" / "Left-handers", a "ja" with the rule it rests on, written
//   out here for ja, eingeschraenkt, nein and ungeprueft and checked with changed ratings too; operator's decision of
//   13 December 2026), caption, scope on every header cell, a focusable scroll region named by its caption, a data-label on
//   every cell (the stacked layout of small screens shows it); the calculated columns and values marked "berechnet" /
//   "calculated" (buffer and minimum cord also "nicht in der Praxis geprüft" / "not yet checked in practice"), no other; a
//   fixed checklist of values from the spec and the product files, edge cases included (negative values with U+2212,
//   the range of the Newaner, the Silent Bushcraft set without cord and the rod without hole, zero); the usable share of
//   every set's rod with a decorative bar (aria-hidden) whose widths follow one scale, the longest rod filling it, and none
//   for a rod without both lengths; no volume anywhere on the pages (operator's decision of 11 December 2026: its basis
//   is mixed, it stays in the product files only); the boxes inside the section of the table are no landmarks of
//   their own (div, not aside); the sentences on the dates of the data under the table, with changed data too (one rod,
//   a missing date, nothing to say; no sentence on rod diameters from a photo since 17 December 2026, the marks at the
//   values say it); the status box names the counts of the measurements in one sentence, without a link and without a
//   word on ignition tests, also beside a product with a test of its own (operator's decision of 17 December 2026); the
//   introduction of the table is one paragraph without ignition tests or a rating of quality, and no line on what I
//   measure with (the test method is linked once, in "So teste ich"); the hint box on buffer and minimum cord shows its
//   four sentences, and "Begriffe erklärt" does not repeat two of them; the pages say "getestet" / "Testergebnis" ("tested" / "test result") nowhere;
//   no schema.org Product or Review for them, also beside a product with a test of its own; no internal provenance and
//   no retailer value on the pages or in llms.txt; one manufacturer value only, the material of the Sharpal 129N edges,
//   as a sentence of its own with a link to its source in the note of its row (a material without English text or
//   without source stops the build), no material for the Exotac, no "Referenz-Striker" / "reference striker".
//
// The checklist is written from docs/spec-daten.md and the product files as committed on 11 December 2026; a new import
// with other values has to update it. The delivered site (all pages, Markdown versions, llms.txt) and the stacked
// layout in the browser: tests/e2e/messdaten.spec.ts. The import script: messdaten-import.test.ts.
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import type { CollectionEntry } from 'astro:content';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { collections } from '../../src/content.config';
import { zahlSprache } from '../../src/lib/format';
import { anteilNutzbar, bereich, datenstaende, messdaten, zahlOder } from '../../src/lib/messdaten';
import type { Sprache } from '../../src/lib/sprache';
import { absoluteUrl, url } from '../../src/lib/url';
import Messdaten from '../../src/components/Messdaten.astro';
import Vergleichstest from '../../src/pages/vergleichstest.astro';
import Comparison from '../../src/pages/en/comparison.astro';
import { GET as llmsTxt } from '../../src/pages/llms.txt';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';

type Produkt = CollectionEntry<'produkte'>;
interface Schema {
  safeParse: (wert: unknown) => {
    success: boolean;
    data?: unknown;
    error?: { message: string; issues: { path: PropertyKey[]; message: string }[] };
  };
}
const SCHEMA = collections.produkte.schema as unknown as Schema;

const PRODUKTE_ORDNER = new URL('../../src/content/produkte/', import.meta.url);
/** The product files as the glob loader of the collection reads them: every .json whose name does not start with _. */
const DATEIEN = readdirSync(fileURLToPath(PRODUKTE_ORDNER))
  .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .sort();
const roh = (datei: string): Record<string, unknown> =>
  JSON.parse(readFileSync(new URL(datei, PRODUKTE_ORDNER), 'utf8'));

/** The products as getCollection('produkte') gives them: the data through the schema, the id from the file name. */
function produkteAusDateien(): Produkt[] {
  return DATEIEN.map((datei) => {
    const geprueft = SCHEMA.safeParse(roh(datei));
    if (!geprueft.success) throw new Error(`src/content/produkte/${datei}: ${geprueft.error?.message}`);
    return { id: datei.replace(/\.json$/, ''), collection: 'produkte', data: geprueft.data } as unknown as Produkt;
  });
}

/**
 * getCollection() in vitest reads a stale or missing data store (sammlungen.ts): the articles come from their source
 * files, the products from `stand.produkte` (by default the real product files, read through the schema).
 */
const stand = vi.hoisted(() => ({ produkte: undefined as unknown[] | undefined }));
vi.mock('astro:content', async (original) => {
  const { sammlungAusDateien } = await import('./sammlungen');
  return {
    ...(await original<typeof import('astro:content')>()),
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: unknown[] =
        name === 'blog' || name === 'blog-en'
          ? sammlungAusDateien(name)
          : name === 'produkte'
            ? (stand.produkte ?? produkteAusDateien())
            : [];
      return eintraege.filter((e) => !filter || filter(e));
    },
  };
});
afterEach(() => {
  stand.produkte = undefined;
});

// --- The expected data (docs/spec-daten.md and the product files) ----------------------------------------------------

/** Every product with measurements, by table. */
const IDS = {
  staebe: [
    'stab-bushmen-hardy-xl',
    'stab-ember-rock-xxl',
    'stab-exotac-polystriker-xl',
    'stab-forest-fundamentals-beast-8-zoll',
    'stab-lebe-die-wildnis-xxl',
    'stab-light-my-fire-army',
    'stab-newaner-xxl-ohne-holzgriff',
    'stab-oedland-xxl-20-cm',
    'stab-ours-furtif-xl',
    'stab-outdoor-ninja-the-legend-xxxl',
    'stab-silent-bushcraft-xxxl',
    'stab-wildo-fire-flash-pro-large',
  ],
  striker: [
    'striker-bushmen-hardy-xl',
    'striker-ember-rock-xxl',
    'striker-exotac-polystriker-xl',
    'striker-forest-fundamentals-beast-8-zoll',
    'striker-lebe-die-wildnis-xxl',
    'striker-light-my-fire-army',
    'striker-newaner-xxl',
    'striker-oedland-xxl-20-cm',
    'striker-outdoor-ninja-the-legend-xxxl',
    'striker-sharpal-129n',
    'striker-wildo-fire-flash-pro-large',
  ],
  sets: [
    'set-bushmen-hardy-xl-ab-werk',
    'set-bushmen-hardy-xl-optimiert',
    'set-ember-rock-xxl',
    'set-exotac-polystriker-xl',
    'set-forest-fundamentals-beast-8-zoll',
    'set-lebe-die-wildnis-xxl',
    'set-light-my-fire-army',
    'set-newaner-xxl',
    'set-oedland-xxl-20-cm',
    'set-ours-furtif-xl-wildo-striker',
    'set-outdoor-ninja-the-legend-xxxl',
    'set-silent-bushcraft-xxxl-sharpal-129n',
    'set-wildo-fire-flash-pro-large',
  ],
} as const;
type Tabelle = keyof typeof IDS;
const TABELLEN: Tabelle[] = ['staebe', 'striker', 'sets'];

/** Marks of a calculated column, per language (glossary: "berechnet", "berechnet, nicht in der Praxis geprüft"). */
const B = { de: 'berechnet', en: 'calculated' } as const;
const BU = { de: 'berechnet, nicht in der Praxis geprüft', en: 'calculated, not yet checked in practice' } as const;

/** A column: its key in the checklist, its heading per language and whether it is calculated (B) or BU. */
type Spalte = { key: string; de: string; en: string; mark?: typeof B | typeof BU };
const SPALTEN: Record<Tabelle, Spalte[]> = {
  staebe: [
    { key: 'name', de: 'Stab', en: 'Rod' },
    { key: 'bauart', de: 'Bauart', en: 'Design' },
    { key: 'gesamt', de: 'Gesamtlänge (cm)', en: 'Overall length (cm)' },
    { key: 'stablaenge', de: 'Nutzbare Stablänge (cm)', en: 'Usable rod length (cm)' },
    { key: 'anteil', de: 'Anteil nutzbar (%)', en: 'Usable share (%)', mark: B },
    { key: 'grifflaenge', de: 'Nutzbare Grifflänge (cm)', en: 'Usable handle length (cm)' },
    { key: 'paracord', de: 'Paracordverlängerung (cm)', en: 'Paracord extension (cm)' },
    { key: 'griffstrecke', de: 'Griffstrecke (cm)', en: 'Handle length with extension (cm)', mark: B },
    { key: 'rest', de: 'Rundungsrest (cm)', en: 'Rounding difference (cm)', mark: B },
    { key: 'durchmesser', de: 'Durchmesser (mm)', en: 'Diameter (mm)' },
    { key: 'herkunft', de: 'Herkunft Durchmesser', en: 'Origin of diameter' },
    { key: 'loch', de: 'Loch am Stab (mm)', en: 'Hole in the rod (mm)' },
    { key: 'hinweis', de: 'Hinweis', en: 'Note' },
  ],
  striker: [
    { key: 'name', de: 'Striker', en: 'Striker' },
    { key: 'griff', de: 'Nutzbarer Griff (cm)', en: 'Usable handle (cm)' },
    { key: 'paracord', de: 'Paracordverlängerung (cm)', en: 'Paracord extension (cm)' },
    { key: 'gesamt', de: 'Griff gesamt (cm)', en: 'Total handle length (cm)', mark: B },
    { key: 'kanten', de: 'Scharfe Kanten (Anzahl)', en: 'Sharp edges (number)' },
    { key: 'kantenlaenge', de: 'Kantenlänge (cm)', en: 'Edge length (cm)' },
    { key: 'loch', de: 'Loch am Striker (mm)', en: 'Hole in the striker (mm)' },
    { key: 'hinweis', de: 'Hinweis', en: 'Note' },
  ],
  sets: [
    { key: 'name', de: 'Set', en: 'Set' },
    { key: 'stab', de: 'Stab', en: 'Rod' },
    { key: 'striker', de: 'Striker', en: 'Striker' },
    { key: 'schnur', de: 'Schnur (cm)', en: 'Cord (cm)' },
    { key: 'verlStriker', de: 'Striker-Verlängerung (cm)', en: 'Striker extension (cm)' },
    { key: 'verlStab', de: 'Stab-Verlängerung (cm)', en: 'Rod extension (cm)' },
    { key: 'frei', de: 'Freie Schnurlänge (cm)', en: 'Free cord length (cm)', mark: B },
    { key: 'gesamt', de: 'Stab gesamt (cm)', en: 'Overall rod length (cm)' },
    { key: 'puffer', de: 'Puffer (cm)', en: 'Buffer (cm)', mark: BU },
    { key: 'mindest', de: 'Mindestschnur (cm)', en: 'Minimum cord length (cm)', mark: BU },
    { key: 'messung', de: 'Schnurmessung', en: 'Cord measurement' },
    { key: 'hinweis', de: 'Hinweis', en: 'Note' },
  ],
};

/** A value in both languages; one argument: the same text in both. */
const p = (de: string, en = de) => ({ de, en });
const LEER = p('keine Angabe', 'no data');
const FOTO = p('aus einem Foto vermessen', 'measured from a photo');

/**
 * The checklist: rows with the expected text of some of their cells, per table. The edge cases of the step: negative
 * values with the minus sign U+2212 (Light My Fire Army: free length −2.5, buffer −19; Ödland: buffer −0.8), the range
 * of the Newaner (6 to 7, rod extension of its set with the maximum 7), the Silent Bushcraft set without cord (no
 * free length, no buffer, but a minimum cord) and its rod without hole, zero as a value, the Ours Furtif set with the
 * Wildo striker, the Wildo rod without the retailer's note, decimal comma and point.
 */
const PRUEFLISTE: Record<Tabelle, Record<string, Record<string, { de: string; en: string }>>> = {
  staebe: {
    'stab-newaner-xxl-ohne-holzgriff': {
      name: p('Newaner XXL (ohne Holzgriff)', 'Newaner XXL (without wooden handle)'),
      bauart: p('blanker Stab', 'bare rod'),
      gesamt: p('12,7', '12.7'),
      stablaenge: p('7,7', '7.7'),
      anteil: p('61'),
      grifflaenge: p('5'),
      paracord: p('6 bis 7', '6 to 7'),
      griffstrecke: p('11 bis 12', '11 to 12'),
      rest: p('0'),
      durchmesser: p('12,53', '12.53'),
      herkunft: FOTO,
      loch: p('3,84', '3.84'),
      // The sentence on the volume basis moved to herkunft_intern (the volume is not shown).
      hinweis: p('Paracordverlängerung als Bereich 6 bis 7 cm.', 'Paracord extension as a range of 6 to 7 cm.'),
    },
    'stab-silent-bushcraft-xxxl': {
      name: p('Silent Bushcraft XXXL'),
      bauart: p('Buchenholzgriff', 'beechwood handle'),
      gesamt: p('23,3', '23.3'),
      stablaenge: p('11,7', '11.7'),
      anteil: p('50'),
      grifflaenge: p('11,5', '11.5'),
      paracord: p('0'),
      griffstrecke: p('11,5', '11.5'),
      rest: p('0,1', '0.1'),
      durchmesser: p('12,9', '12.9'),
      herkunft: FOTO,
      loch: LEER,
      hinweis: p('Kein Schnurloch. Rundungsrest 0,1 cm.', 'No cord hole. Rounding difference 0.1 cm.'),
    },
    'stab-wildo-fire-flash-pro-large': {
      name: p('Wildo Fire-Flash Pro Large'),
      bauart: p('separater Griff', 'separate handle'),
      gesamt: p('11'),
      stablaenge: p('6,2', '6.2'),
      anteil: p('56'),
      paracord: p('6,5', '6.5'),
      griffstrecke: p('11,3', '11.3'),
      durchmesser: p('9,25', '9.25'),
      herkunft: p('eigene Messung', 'my own measurement'),
      loch: p('3,08', '3.08'),
      // The retailer's "8,6 mm" of the file is dropped (spec, "Nicht in diesem Schritt").
      hinweis: p('kein Hinweis', 'none'),
    },
    'stab-bushmen-hardy-xl': {
      bauart: p('ganzer Metallstab', 'all-metal rod'),
      gesamt: p('10'),
      stablaenge: p('6'),
      anteil: p('60'),
      grifflaenge: p('4'),
      rest: p('0'),
      durchmesser: p('9,92', '9.92'),
      herkunft: p('eigene Messung', 'my own measurement'),
      loch: p('4,37', '4.37'),
    },
    'stab-oedland-xxl-20-cm': {
      name: p('Ödland XXL 20 cm'),
      gesamt: p('20,3', '20.3'),
      stablaenge: p('11'),
      anteil: p('54'),
      rest: p('0,3', '0.3'),
      durchmesser: p('12,71', '12.71'),
      herkunft: FOTO,
      hinweis: p('Rundungsrest 0,3 cm.', 'Rounding difference 0.3 cm.'),
    },
    'stab-outdoor-ninja-the-legend-xxxl': { durchmesser: p('18,84', '18.84'), anteil: p('53') },
    'stab-exotac-polystriker-xl': { gesamt: p('13,5', '13.5'), stablaenge: p('5'), anteil: p('37') },
    // Only a sentence on the volume basis stood in its note: no note left.
    'stab-ember-rock-xxl': { anteil: p('58'), hinweis: p('kein Hinweis', 'none') },
    'stab-ours-furtif-xl': {
      anteil: p('58'),
      hinweis: p(
        'Loch am Originalstriker 6,01 mm. Ich nutze den Stab mit dem Wildo-Striker.',
        'Hole in the original striker 6.01 mm. I use the rod with the Wildo striker.',
      ),
    },
    'stab-forest-fundamentals-beast-8-zoll': { anteil: p('58') },
    'stab-lebe-die-wildnis-xxl': { anteil: p('59') },
    'stab-light-my-fire-army': { anteil: p('59') },
  },
  striker: {
    'striker-exotac-polystriker-xl': {
      name: p('Exotac polySTRIKER XL'),
      griff: p('5'),
      paracord: p('5,5', '5.5'),
      gesamt: p('10,5', '10.5'),
      kanten: p('4'),
      kantenlaenge: p('0,8', '0.8'),
      loch: p('7,3', '7.3'),
      // "Hartmetall" was a manufacturer value without a source: gone (operator's decision of 11 December 2026).
      hinweis: p('Rastet im Griff ein.', 'Clicks into the handle.'),
    },
    'striker-sharpal-129n': {
      name: p('Sharpal 129N'),
      griff: p('9'),
      paracord: p('2'),
      gesamt: p('11'),
      kanten: p('2'),
      kantenlaenge: p('2'),
      loch: p('4,84', '4.84'),
    },
    'striker-lebe-die-wildnis-xxl': { kanten: p('4'), kantenlaenge: p('9'), loch: p('4,76', '4.76') },
    'striker-wildo-fire-flash-pro-large': {
      griff: p('4,5', '4.5'),
      paracord: p('5,5', '5.5'),
      gesamt: p('10'),
      loch: p('2,74', '2.74'),
      hinweis: p(
        'Separater Griff. Auch am Ours Furtif XL verwendet.',
        'Separate handle. Also used with the Ours Furtif XL.',
      ),
    },
    'striker-light-my-fire-army': { griff: p('3'), paracord: p('7,5', '7.5'), hinweis: p('kein Hinweis', 'none') },
  },
  sets: {
    'set-light-my-fire-army': {
      name: p('Light My Fire Army'),
      stab: p('Light My Fire Army'),
      striker: p('Light My Fire Army'),
      schnur: p('12'),
      verlStriker: p('7,5', '7.5'),
      verlStab: p('7'),
      frei: p('−2,5', '−2.5'),
      gesamt: p('9,5', '9.5'),
      puffer: p('−19'),
      mindest: p('31'),
      messung: p('nachgemessen', 'remeasured'),
      // The date of the note in the format of the language, as in the rest of the page.
      hinweis: p(
        'Schnur am 22. November 2026 nachgemessen (vorher 11 cm mit Fragezeichen).',
        'Cord remeasured on 22 November 2026 (previously 11 cm, marked with a question mark).',
      ),
    },
    'set-newaner-xxl': {
      name: p('Newaner XXL'),
      stab: p('Newaner XXL (ohne Holzgriff)', 'Newaner XXL (without wooden handle)'),
      striker: p('Newaner XXL'),
      schnur: p('21'),
      verlStriker: p('7'),
      verlStab: p('7'),
      frei: p('7'),
      gesamt: p('12,7', '12.7'),
      puffer: p('−12,7', '−12.7'),
      mindest: p('33,7', '33.7'),
      messung: p('ohne Vermerk', 'no note'),
    },
    'set-silent-bushcraft-xxxl-sharpal-129n': {
      name: p('Silent Bushcraft XXXL + Sharpal 129N'),
      stab: p('Silent Bushcraft XXXL'),
      striker: p('Sharpal 129N'),
      schnur: LEER,
      verlStriker: p('2'),
      verlStab: p('0'),
      frei: LEER,
      gesamt: p('23,3', '23.3'),
      puffer: LEER,
      mindest: p('25,3', '25.3'),
      messung: p('keine Schnur', 'no cord'),
      hinweis: p(
        'Kein Loch für Paracord, also keine Verbindung. Der Sharpal 129N ist der Ersatz-Striker.',
        'No hole for paracord, so no tether. The Sharpal 129N is the stand-in striker.',
      ),
    },
    'set-ours-furtif-xl-wildo-striker': {
      name: p('Ours Furtif XL + Wildo-Striker', 'Ours Furtif XL + Wildo striker'),
      stab: p('Ours Furtif XL'),
      striker: p('Wildo Fire-Flash Pro Large'),
      schnur: p('46'),
      verlStriker: p('5,5', '5.5'),
      verlStab: p('4,5', '4.5'),
      frei: p('36'),
      gesamt: p('12'),
      puffer: p('19,5', '19.5'),
      mindest: p('26,5', '26.5'),
      messung: p('extra Test', 'separate trial'),
      hinweis: p(
        'Schnur in einem extra Test definiert. Der Striker ist der Wildo-Striker; die Striker-Verlängerung ist eine Annahme.',
        'Cord length determined in a separate trial. The striker is the Wildo striker; the striker extension is an assumption.',
      ),
    },
    'set-oedland-xxl-20-cm': {
      schnur: p('32,5', '32.5'),
      frei: p('22,5', '22.5'),
      puffer: p('−0,8', '−0.8'),
      mindest: p('33,3', '33.3'),
    },
    'set-bushmen-hardy-xl-ab-werk': {
      name: p('Bushmen Hardy XL, ab Werk', 'Bushmen Hardy XL, as delivered'),
      schnur: p('19'),
      frei: p('7,5', '7.5'),
      puffer: p('−9'),
      mindest: p('28'),
      hinweis: p('Originalschnur.', 'Original cord.'),
    },
    'set-bushmen-hardy-xl-optimiert': {
      name: p('Bushmen Hardy XL, optimiert', 'Bushmen Hardy XL, optimised'),
      schnur: p('28,5', '28.5'),
      puffer: p('0,5', '0.5'),
      hinweis: p('Von mir verlängerte Schnur.', 'Cord extended by me.'),
    },
    'set-forest-fundamentals-beast-8-zoll': { puffer: p('11,7', '11.7'), mindest: p('31,3', '31.3') },
  },
};

/** Per language: page, path, id of the table (h3 and caption), heading, status box and the words it must avoid. */
const FALL = {
  de: {
    seite: Vergleichstest,
    pfad: 'vergleichstest/',
    tabelle: 'sets',
    ueberschrift: 'Sets (13)',
    // The caption is the name of the table, without the prefix "Tabelle:" of the Markdown convention.
    caption: 'Maße der Sets mit Stab, Striker und Schnur',
    alleMasse: 'Alle Maße',
    hinweisPuffer: 'Puffer und Mindestschnur sind berechnet und noch nicht in der Praxis geprüft.',
    produkteH2: 'Produkte im Vergleich',
    box: 'Stand der Tests',
    // The one sentence of the status box after its label (since 17 December 2026).
    status: 'Bisher habe ich die Maße von 12 Stäben, 11 Strikern und 13 Sets gemessen.',
    // The introduction of the table (approved outline of 17 December 2026, item 5).
    einleitung:
      'Die Tabelle zeigt meine eigenen Messungen: Maße, Griffe und Schnurlängen von Stäben, Strikern und Sets. Jedes Set steht in einer Zeile. Unter „Alle Maße“ stehen alle Werte seines Stabs, seines Strikers und seiner Schnur. Die Eignung für Kinder und Linkshänder, ebenfalls unter „Alle Maße“, stufe ich nach festen Regeln aus meinen Messwerten ein. Spalten und Werte mit „berechnet“ sind Rechenwerte aus meinen Messungen, nicht selbst gemessen.',
    // Words on ignition tests and on a rating of quality, which neither the status box nor the introduction has.
    zuendtest: /Zündtest|Qualität/i,
    getestet: /getestet|Testergebnis/i,
    zahl: /^(?:−?\d+(?:,\d+)?(?: bis −?\d+(?:,\d+)?)?|keine Angabe)$/,
    datenstand: [
      'Datenstand Stäbe: Längen, Griffe und Paracordverlängerungen 21. November 2026; Durchmesser 10. November 2026.',
      'Datenstand Striker: Griffe und Paracordverlängerungen 22. November 2026; Kanten 29. September 2026.',
      'Datenstand Schnur: 22. November 2026.',
      'Die Lochdurchmesser habe ich aus einem Foto vermessen.',
    ],
  },
  en: {
    seite: Comparison,
    pfad: 'en/comparison/',
    tabelle: 'sets',
    ueberschrift: 'Sets (13)',
    caption: 'Dimensions of the sets with rod, striker and cord',
    alleMasse: 'All dimensions',
    hinweisPuffer: 'Buffer and minimum cord length are calculated and have not yet been checked in practice.',
    produkteH2: 'Products compared',
    box: 'Status of the tests',
    status: 'So far I have measured the dimensions of 12 rods, 11 strikers and 13 sets.',
    // The English wording may still change in the review of the translation: five sentences like the German, the first
    // on my own measurements, one on the suitability for children and left-handers.
    einleitung:
      /^The table shows my own measurements: [^.]+\. [^.]+\. [^.]+\. [^.]*\bchildren and left-handers\b[^.]*\. [^.]+\.$/,
    zuendtest: /ignition|quality/i,
    getestet: /\btested\b|\btest results?\b/i,
    zahl: /^(?:−?\d+(?:\.\d+)?(?: to −?\d+(?:\.\d+)?)?|no data)$/,
    datenstand: [
      'Rod data as of: lengths, handles and paracord extensions 21 November 2026; diameters 10 November 2026.',
      'Striker data as of: handles and paracord extensions 22 November 2026; edges 29 September 2026.',
      'Cord data as of: 22 November 2026.',
      'I measured the hole diameters from a photo.',
    ],
  },
} as const;
const SPRACHEN: Sprache[] = ['de', 'en'];

/** The columns of the main table (headings with the mark of a calculated value, data-labels of the cells), per language. */
const HAUPT = {
  de: {
    kopf: [
      'Set',
      'Stab gesamt (cm)',
      'Nutzbare Stablänge (cm) Anteil nutzbar (%), berechnet',
      'Durchmesser Stab (mm)',
      'Nutzbarer Griff Striker (cm)',
      'Freie Schnurlänge (cm) berechnet',
    ],
    // The short names of the stacked view of small screens (the unit follows the value there).
    labels: [
      'Stab gesamt',
      'Nutzbar (Anteil berechnet)',
      'Durchmesser Stab',
      'Griff Striker',
      'Freie Schnur (berechnet)',
    ],
  },
  en: {
    kopf: [
      'Set',
      'Overall rod length (cm)',
      'Usable rod length (cm) Usable share (%), calculated',
      'Rod diameter (mm)',
      'Striker usable handle (cm)',
      'Free cord length (cm) calculated',
    ],
    labels: [
      'Overall rod length',
      'Usable (share calculated)',
      'Rod diameter',
      'Striker handle',
      'Free cord (calculated)',
    ],
  },
} as const;
/** Titles of the blocks under "Alle Maße". */
const BLOCKTITEL = {
  de: { stab: 'Stab', striker: 'Striker', schnur: 'Schnur', eignung: 'Eignung' },
  en: { stab: 'Rod', striker: 'Striker', schnur: 'Cord', eignung: 'Suitability' },
} as const;
/** The lines of the block "Eignung" / "Suitability": the two ratings of a set, each value per rating, written out. */
const EIGNUNG = {
  de: {
    kinder: 'Kinderfreundlich',
    links: 'Linkshänder',
    werte: {
      kinder: {
        ja: 'ja (ab 5 Jahren, Stab mindestens 20 cm)',
        eingeschraenkt: 'eingeschränkt',
        nein: 'nein',
        ungeprueft: 'noch nicht geprüft',
      },
      links: {
        ja: 'ja (Striker mit mindestens zwei scharfen Kanten)',
        eingeschraenkt: 'eingeschränkt',
        nein: 'nein',
        ungeprueft: 'noch nicht geprüft',
      },
    },
  },
  en: {
    kinder: 'Child-friendly',
    links: 'Left-handers',
    werte: {
      kinder: {
        ja: 'yes (from age 5, rod at least 20 cm overall)',
        eingeschraenkt: 'limited',
        nein: 'no',
        ungeprueft: 'not checked yet',
      },
      links: {
        ja: 'yes (striker with at least two sharp edges)',
        eingeschraenkt: 'limited',
        nein: 'no',
        ungeprueft: 'not checked yet',
      },
    },
  },
} as const;
type Stufe = keyof (typeof EIGNUNG)['de']['werte']['kinder'];
/** The block "Eignung" of a set as it must read: [label, value] of both ratings (a missing rating is "ungeprueft"). */
const eignungSoll = (sprache: Sprache, data: { kinderfreundlich?: string; linkshaender?: string }) => [
  [EIGNUNG[sprache].kinder, EIGNUNG[sprache].werte.kinder[(data.kinderfreundlich ?? 'ungeprueft') as Stufe]],
  [EIGNUNG[sprache].links, EIGNUNG[sprache].werte.links[(data.linkshaender ?? 'ungeprueft') as Stufe]],
];
/** Whether a rod, a striker or a set has a note of its own to show (the manufacturer sentence of a striker counts). */
const hatHinweis = (id: string) => {
  const datei = roh(`${id}.json`);
  const m = datei.messungen as Record<string, string | undefined>;
  return Boolean(m.notiz?.trim() || (datei.herstellerangaben as Record<string, string> | undefined)?.material);
};
/** The lines of the three blocks of a set in the order of the columns of the old tables; "Hinweis" only where there is a note. */
const blockzeilen = (sid: string, sprache: Sprache) => {
  const mitHinweis = [hatHinweis(SETS[sid].stab), hatHinweis(SETS[sid].striker), hatHinweis(sid)];
  const spalten = [
    SPALTEN.staebe.slice(1),
    SPALTEN.striker.slice(1),
    SPALTEN.sets.filter((x) => !['name', 'stab', 'striker'].includes(x.key)),
  ];
  return spalten.map((liste, k) =>
    liste.filter((x) => x.key !== 'hinweis' || mitHinweis[k]).map((x) => zeilenLabel(x, sprache)),
  );
};
/** The label of a line of a block: the heading of the column, with the mark of a calculated value. */
const zeilenLabel = (s: Spalte, sprache: Sprache) => (s.mark ? `${s[sprache]} ${s.mark[sprache]}` : s[sprache]);
/** Which rod and which striker a set has, and the names of all three in the language, from the product files. */
const SETS = Object.fromEntries(
  IDS.sets.map((id) => {
    const datei = roh(`${id}.json`);
    const name = (x: Record<string, unknown>) => ({ de: String(x.name), en: String(x.name_en ?? x.name) });
    const ref = (feld: string) => (datei.messungen as Record<string, string>)[feld];
    return [
      id,
      {
        stab: ref('stab'),
        striker: ref('striker'),
        name: name(datei),
        stabName: name(roh(`${ref('stab')}.json`)),
        strikerName: name(roh(`${ref('striker')}.json`)),
      },
    ];
  }),
);

/**
 * Internal provenance of the file (program, photo and file names, the internal references the import drops) and the
 * retailer's value: never on a page (spec, "Herkunft auf der Seite" and "Nicht in diesem Schritt").
 */
const INTERN = [
  /\bNotion\b/,
  /\bIMG_\d+/,
  /\bDatenbasis\b/,
  /\.xlsx?\b/i,
  /herkunft_intern/,
  /Legende, Datenstand/,
  /laut (?:Notiz|Rangliste)/,
  /Feuerstahl_Messungen/,
  // The source of the cord notes was the operator's handwritten list: not named on the site.
  /handschriftlich|handwritten/i,
];
const HAENDLER = [/8[,.]6\s*mm/, /Händler nennt/, /\bretailer (?:states|gives|names|says)/i];

/** The source of the one manufacturer value on the pages: the material of the Sharpal 129N edges. */
const SHARPAL_QUELLE = 'https://sharpal.com/products/sharpal-129n-metalkutter-multipurpose-sharpening-tool';
/** The source of the manufacturer's length and diameter of the Beast 8 rod (product file only, not on these pages). */
const BEAST_QUELLE = 'https://forestfundamentals.com/products/beast-fire-starter%E2%84%A2';
/** The note cell of the Sharpal 129N, as delivered: the operator's note, then the manufacturer sentence with its link. */
const SHARPAL_HINWEIS = {
  de: `Ersatz-Striker für den Silent Bushcraft XXXL, der ohne Striker kommt. Sehr stabile und harte Kanten. Kanten laut Hersteller aus Wolframkarbid (<a href="${SHARPAL_QUELLE}">Quelle</a>).`,
  en: `Stand-in striker for the Silent Bushcraft XXXL, which comes without a striker. Very stable and hard edges. Edges made of tungsten carbide according to the manufacturer (<a href="${SHARPAL_QUELLE}">source</a>).`,
};
/** The manufacturer sentence alone: the only place where the tables may say "Hersteller" / "manufacturer". */
const HERSTELLER_SATZ = {
  de: `Kanten laut Hersteller aus Wolframkarbid (<a href="${SHARPAL_QUELLE}">Quelle</a>).`,
  en: `Edges made of tungsten carbide according to the manufacturer (<a href="${SHARPAL_QUELLE}">source</a>).`,
};
/** Materials that stood in notes of the file without a source (Exotac "Hartmetall") or moved to the manufacturer data. */
const MATERIAL = /Hartmetall|carbide|Karbid|Wolfram|tungsten/i;

// --- Reading HTML ----------------------------------------------------------------------------------------------------

/** Text of a piece of HTML: every tag a space, entities decoded, white space collapsed. */
const text = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();

/** The element from the opening tag matched by `start` to the matching closing tag of the same name (nesting counted). */
function element(html: string, start: RegExp): string {
  const m = start.exec(html);
  expect(m, `${start}`).not.toBeNull();
  const name = /^<([a-z0-9]+)/i.exec(m![0])![1];
  const marke = new RegExp(`<(/?)${name}\\b[^>]*>`, 'gi');
  marke.lastIndex = m!.index;
  let tiefe = 0;
  for (let t = marke.exec(html); t; t = marke.exec(html)) {
    tiefe += t[1] ? -1 : 1;
    if (tiefe === 0) return html.slice(m!.index, t.index + t[0].length);
  }
  throw new Error(`no end of ${start}`);
}

/** Attributes of the first tag of a piece of HTML. */
const attribute = (html: string): Record<string, string> => tags(html, /^<([a-z0-9]+)/i.exec(html)![1])[0];

type Zelle = { tag: 'th' | 'td'; attr: Record<string, string>; html: string; text: string };
/** The cells of each row of a piece of HTML, with the attributes of the row. */
const zeilen = (html: string) =>
  [...html.matchAll(/<tr\b([^>]*)>([\s\S]*?)<\/tr>/g)].map(([, attrs, inhalt]) => ({
    attr: attribute(`<tr${attrs}>`),
    zellen: [...inhalt.matchAll(/<(th|td)\b([^>]*)>([\s\S]*?)<\/\1>/g)].map(([, tag, a, h]): Zelle => ({
      tag: tag as 'th' | 'td',
      attr: attribute(`<${tag}${a}>`),
      html: h,
      text: text(h),
    })),
  }));

/** The table with the id of its caption: its region (the scroll frame), caption, header row and body rows. */
function tabelle(html: string, id: string) {
  const region = element(html, new RegExp(`<div\\b[^>]*aria-labelledby="${id}-caption"[^>]*>`));
  const tab = element(region, /<table\b[^>]*>/);
  const caption = element(tab, /<caption\b[^>]*>/);
  return {
    region,
    regionAttr: attribute(region),
    caption: { attr: attribute(caption), text: text(caption) },
    kopf: zeilen(element(tab, /<thead\b[^>]*>/))[0].zellen,
    rumpf: zeilen(element(tab, /<tbody\b[^>]*>/)),
  };
}

/** One line of a block under "Alle Maße": the label (with the mark of a calculated value) and the value. */
type Reihe = { label: string; text: string; html: string };
/** A block under "Alle Maße": its kind (class mess-block-…), the group (attributes), its title and its lines. */
type Block = { art: string; attr: Record<string, string>; titelId: string; titel: string; reihen: Reihe[] };
/** The blocks (rod, striker, cord, suitability) of a details row: every div with the class mess-block. */
function bloecke(html: string): Block[] {
  const start = /<div\b[^>]*class="mess-block(?:\s[^"]*)?"[^>]*>/g;
  return [...html.matchAll(start)].map((m) => {
    const block = element(html.slice(m.index), /<div\b[^>]*class="mess-block(?:\s[^"]*)?"[^>]*>/);
    const titel = element(block, /<h4\b[^>]*class="mess-titel"[^>]*>/);
    return {
      art: /\bmess-block-([a-z]+)\b/.exec(attribute(block).class ?? '')?.[1] ?? '',
      attr: attribute(block),
      titelId: attribute(titel).id,
      titel: text(titel),
      reihen: [...block.matchAll(/<dt\b[^>]*>([\s\S]*?)<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/g)].map(([, dt, dd]) => ({
        label: text(dt),
        text: text(dd),
        html: dd.trim(),
      })),
    };
  });
}

/**
 * The table of the sets: per set the row (set name as row header, five cells) and the details row under it ("Alle Maße"
 * with its summary and its blocks): `bloecke` the three blocks of measurements (rod, striker, cord), `eignung` the block
 * of the ratings, `alle` every block in the order of the page. Rows come in pairs; the check of that is part of the
 * first test.
 */
function satzzeilen(html: string) {
  const tab = tabelle(html, 'sets');
  const paare: {
    zeile: (typeof tab.rumpf)[number];
    details: (typeof tab.rumpf)[number];
    alle: Block[];
    bloecke: Block[];
    eignung: Block | undefined;
  }[] = [];
  for (let i = 0; i + 1 < tab.rumpf.length; i += 2) {
    const alle = bloecke(tab.rumpf[i + 1].zellen[0]?.html ?? '');
    paare.push({
      zeile: tab.rumpf[i],
      details: tab.rumpf[i + 1],
      alle,
      bloecke: alle.filter((b) => b.art !== 'eignung'),
      eignung: alle.find((b) => b.art === 'eignung'),
    });
  }
  return { ...tab, paare };
}

function jsonLd(html: string): Record<string, unknown>[] {
  const knoten = (x: unknown): Record<string, unknown>[] =>
    Array.isArray(x)
      ? x.flatMap(knoten)
      : x && typeof x === 'object'
        ? [x as Record<string, unknown>, ...Object.values(x).flatMap(knoten)]
        : [];
  return [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) =>
    knoten(JSON.parse(m[1])),
  );
}
const typen = (html: string) => jsonLd(html).map((k) => String(k['@type']));

const ORIGIN = new URL(absoluteUrl('')).origin;
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: ORIGIN } });
});
const rendern = (sprache: Sprache) =>
  container.renderToString(FALL[sprache].seite, { request: new Request(new URL(url(FALL[sprache].pfad), ORIGIN)) });

/** The part with the table of the measurements (Messdaten.astro). */
const messteil = (html: string) => element(html, /<div\b[^>]*class="messdaten"[^>]*>/);

/** Column of the usable length with its share (and bar) in the table of the sets. */
const ANTEIL = 2;
/** Overall and usable rod length of each rod, from the product files. */
const STABLAENGEN = Object.fromEntries(
  IDS.staebe.map((id) => {
    const m = roh(`${id}.json`).messungen as Record<string, number>;
    return [id, { gesamt: m.gesamtlaenge_cm, nutzbar: m.nutzbare_stablaenge_cm }];
  }),
);
/** The bar of a cell of the usable share: the svg and its two rects (overall length, usable part). */
const balken = (zelle: Zelle) => ({ svg: tags(zelle.html, 'svg'), rects: tags(zelle.html, 'rect') });
/** A word or unit of a volume: column, label, definition or date of the data. */
const VOLUMEN = /Volumen|\bvolumes?\b|cm³/i;
/** anteilNutzbar() with plain arguments. */
const anteil = (nutzbar?: number, gesamt?: number) =>
  anteilNutzbar({ nutzbare_stablaenge_cm: nutzbar, gesamtlaenge_cm: gesamt });

// --- Synthetic products for the schema and messdaten() ---------------------------------------------------------------

const STAB = {
  name: 'Synthetischer Stab',
  kategorie: 'feuerstahl',
  herstellerangaben: {},
  messungen: {
    tester: 'Funken & Stahl',
    stand: { laengen: '2026-11-21' },
    bauart: 'separater-griff',
    gesamtlaenge_cm: 10,
    paracord_min_cm: 6,
    paracord_max_cm: 7,
    rundungsrest_cm: 0,
    durchmesser_mm: 9.5,
    durchmesser_herkunft: 'foto',
    loch_mm: 4,
    loch_herkunft: 'foto',
    volumen_cm3: 5,
  },
};
const STRIKER = {
  name: 'Synthetischer Striker',
  kategorie: 'striker',
  herstellerangaben: {},
  messungen: {
    tester: 'Funken & Stahl',
    nutzbarer_griff_cm: 3,
    paracord_cm: 7,
    griff_gesamt_cm: 10,
    scharfe_kanten: 2,
    kantenlaenge_cm: 2.5,
    loch_mm: 5,
  },
};
const SET = {
  name: 'Synthetisches Set',
  kategorie: 'set',
  herstellerangaben: {},
  messungen: {
    tester: 'Funken & Stahl',
    stab: 'syn-stab',
    striker: 'syn-striker',
    schnur_cm: 12,
    schnurmessung: 'nachgemessen',
    freie_laenge_cm: -2.5,
    puffer_cm: -19,
    mindestschnur_cm: 31,
  },
};
type Roh = typeof STAB | typeof STRIKER | typeof SET;

/** A raw product with changes in `messungen` (undefined deletes a field). */
function mit<T extends Roh>(basis: T, aenderung: Record<string, unknown>) {
  const neu = structuredClone(basis) as T & Record<string, unknown>;
  for (const [k, v] of Object.entries(aenderung)) {
    if (v === undefined) delete (neu.messungen as Record<string, unknown>)[k];
    else (neu.messungen as Record<string, unknown>)[k] = v;
  }
  return neu;
}

/** The issues of the schema for a raw product, as "path: message"; empty if it passes. */
function fehler(produkt: unknown): string[] {
  const r = SCHEMA.safeParse(produkt);
  return r.success ? [] : r.error!.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
}

/** Entries as getCollection gives them, the raw products through the schema. */
function eintraege(liste: [string, unknown][]): Produkt[] {
  return liste.map(([id, rohdaten]) => {
    const r = SCHEMA.safeParse(rohdaten);
    if (!r.success) throw new Error(`${id}: ${r.error?.message}`);
    return { id, collection: 'produkte', data: r.data } as unknown as Produkt;
  });
}
const GUELTIG: [string, unknown][] = [
  ['syn-stab', STAB],
  ['syn-striker', STRIKER],
  ['syn-set', SET],
];

// --- Tests -----------------------------------------------------------------------------------------------------------

describe('product files with measurements', () => {
  it('pass the schema: 12 rods, 11 strikers and 13 sets with measurements, none with a test of its own', () => {
    const produkte = produkteAusDateien();
    const ids = (kategorie: string) =>
      produkte
        .filter((x) => x.data.kategorie === kategorie && x.data.messungen)
        .map((x) => x.id)
        .sort();
    expect(ids('feuerstahl')).toEqual([...IDS.staebe]);
    expect(ids('striker')).toEqual([...IDS.striker]);
    expect(ids('set')).toEqual([...IDS.sets]);
    expect(
      produkte.filter((x) => x.data.eigenerTest).map((x) => x.id),
      'products with eigenerTest',
    ).toEqual([]);
    for (const x of produkte.filter((y) => y.data.messungen))
      expect(x.data.messungen!.tester, `${x.id}: tester`).toBe('Funken & Stahl');
  });

  it('hold no key that looks like personal data and no retailer value; no spreadsheet is tracked', () => {
    const schluessel = (x: unknown): string[] =>
      x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => [k, ...schluessel(v)]) : [];
    for (const datei of DATEIEN) {
      expect(
        schluessel(roh(datei)).filter((k) => /alter|handkraft|handbreite|person/i.test(k)),
        `${datei}: keys`,
      ).toEqual([]);
      const inhalt = readFileSync(new URL(datei, PRODUKTE_ORDNER), 'utf8');
      for (const muster of HAENDLER) expect(inhalt, `${datei}: ${muster}`).not.toMatch(muster);
    }
    const git = spawnSync('git', ['ls-files', '-z'], {
      cwd: fileURLToPath(new URL('../../../', import.meta.url)),
      encoding: 'utf8',
    });
    expect(git.status, git.stderr).toBe(0);
    const dateien = git.stdout.split('\0').filter(Boolean);
    expect(dateien.length, 'tracked files').toBeGreaterThan(100);
    expect(dateien.filter((d) => /\.(?:xlsx|xlsm|xls|ods)$/i.test(d) || /Feuerstahl_Messungen/i.test(d))).toEqual([]);
  });

  it('hold two sets of manufacturer data, each with its source: the material of the Sharpal 129N with its English text, length and diameter of the Beast 8 rod; none for the Exotac', () => {
    expect(roh('striker-sharpal-129n.json').herstellerangaben).toEqual({
      material: 'Wolframkarbid',
      material_en: 'tungsten carbide',
      quelle_url: SHARPAL_QUELLE,
    });
    expect(new URL(SHARPAL_QUELLE)).toMatchObject({ protocol: 'https:', hostname: 'sharpal.com' });
    // The rod of the Beast 8 set (operator's decision of 13 December 2026, docs/spec-daten.md): 8 inches by 0.5 inch
    // as the manufacturer's page gives them, in mm, apart from the own measurements in `messungen`.
    expect(roh('stab-forest-fundamentals-beast-8-zoll.json').herstellerangaben).toEqual({
      laenge_mm: 203.2,
      durchmesser_mm: 12.7,
      quelle_url: BEAST_QUELLE,
    });
    expect(new URL(BEAST_QUELLE)).toMatchObject({ protocol: 'https:', hostname: 'forestfundamentals.com' });
    // Every other product with measurements: no manufacturer data at all.
    const mitAngaben = DATEIEN.filter((d) => roh(d).messungen)
      .filter((d) => Object.keys(roh(d).herstellerangaben as object).length > 0)
      .sort();
    expect(mitAngaben).toEqual(['stab-forest-fundamentals-beast-8-zoll.json', 'striker-sharpal-129n.json']);
    // The Exotac files say nothing of a material, not even in a note.
    for (const d of [
      'stab-exotac-polystriker-xl.json',
      'striker-exotac-polystriker-xl.json',
      'set-exotac-polystriker-xl.json',
    ])
      expect(readFileSync(new URL(d, PRODUKTE_ORDNER), 'utf8'), d).not.toMatch(MATERIAL);
    // No note of a product with measurements names a material or the reference striker.
    for (const d of DATEIEN.filter((x) => roh(x).messungen)) {
      const m = roh(d).messungen as Record<string, string>;
      expect(`${m.notiz ?? ''} ${m.notiz_en ?? ''}`, d).not.toMatch(MATERIAL);
      expect(`${m.notiz ?? ''} ${m.notiz_en ?? ''}`, d).not.toMatch(/Referenz-?Striker|reference striker/i);
    }
  });

  it('carry no date of the volume, and the schema keeps none: the volume is not shown, its date not used', () => {
    expect(
      DATEIEN.filter((d) => 'volumen' in (((roh(d).messungen as Record<string, unknown>)?.stand as object) ?? {})),
    ).toEqual([]);
    const r = SCHEMA.safeParse(mit(STAB, { stand: { laengen: '2026-11-21', volumen: '2026-11-13' } }));
    expect(r.success).toBe(true);
    expect(Object.keys((r.data as { messungen: { stand: object } }).messungen.stand)).toEqual(['laengen']);
  });

  it('keep the internal provenance to themselves: no page, component or library reads herkunft_intern', () => {
    const src = new URL('../../src/', import.meta.url);
    const leser = readdirSync(fileURLToPath(src), { recursive: true, encoding: 'utf8' })
      .map((d) => d.replace(/\\/g, '/'))
      .filter((d) => /\.(?:astro|ts|mts|js|mjs|md|mdx)$/.test(d) && d !== 'content.config.ts')
      .filter((d) => readFileSync(new URL(d, src), 'utf8').includes('herkunft_intern'));
    expect(leser).toEqual([]);
  });
});

describe('schema of the measurements', () => {
  it('accepts a rod, a striker and a set with their own fields; free length, buffer, rounding remainder below zero; zero', () => {
    for (const [id, produkt] of GUELTIG) expect(fehler(produkt), id).toEqual([]);
    expect(fehler(mit(STAB, { rundungsrest_cm: -0.1, paracord_min_cm: 0, paracord_max_cm: 0 }))).toEqual([]);
  });

  it('accepts a range whose ends are equal or where only one end is given', () => {
    expect(fehler(mit(STAB, { paracord_min_cm: 6.5, paracord_max_cm: 6.5 }))).toEqual([]);
    expect(fehler(mit(STAB, { griffstrecke_min_cm: 10, griffstrecke_max_cm: 10 }))).toEqual([]);
    expect(fehler(mit(STAB, { griffstrecke_min_cm: 10.5, griffstrecke_max_cm: 11 }))).toEqual([]);
    expect(fehler(mit(STAB, { paracord_max_cm: undefined }))).toEqual([]);
    expect(fehler(mit(STAB, { paracord_min_cm: undefined }))).toEqual([]);
    expect(fehler(mit(STAB, { griffstrecke_min_cm: 12 }))).toEqual([]);
  });

  it.each([
    ['a rod with a cord (set field)', mit(STAB, { schnur_cm: 20 }), 'messungen.schnur_cm'],
    ['a rod with sharp edges (striker field)', mit(STAB, { scharfe_kanten: 2 }), 'messungen.scharfe_kanten'],
    ['a rod with a reference to a rod (set field)', mit(STAB, { stab: 'syn-stab' }), 'messungen.stab'],
    ['a striker with a design (rod field)', mit(STRIKER, { bauart: 'blanker-stab' }), 'messungen.bauart'],
    ['a striker with a diameter (rod field)', mit(STRIKER, { durchmesser_mm: 9 }), 'messungen.durchmesser_mm'],
    ['a striker with a buffer (set field)', mit(STRIKER, { puffer_cm: 1 }), 'messungen.puffer_cm'],
    ['a set with a hole', mit(SET, { loch_mm: 4 }), 'messungen.loch_mm'],
    ['a set with a volume (rod field)', mit(SET, { volumen_cm3: 5 }), 'messungen.volumen_cm3'],
    ['a set with a total handle (striker field)', mit(SET, { griff_gesamt_cm: 10 }), 'messungen.griff_gesamt_cm'],
  ])('refuses %s', (_fall, produkt, pfad) => {
    expect(fehler(produkt)).toEqual([
      expect.stringMatching(new RegExp(`^${pfad.replace('.', '\\.')}: .*does not belong`)),
    ]);
  });

  it.each([
    ['a set without a rod', mit(SET, { stab: undefined }), /^messungen: a set needs "stab" and "striker"/],
    ['a set without a striker', mit(SET, { striker: undefined }), /^messungen: a set needs "stab" and "striker"/],
    ['an unknown key (personal data)', mit(STRIKER, { handkraft_kg: 30 }), /^messungen: .*handkraft_kg/],
    ['a negative length', mit(STAB, { gesamtlaenge_cm: -1 }), /^messungen\.gesamtlaenge_cm: /],
    ['a negative minimum cord', mit(SET, { mindestschnur_cm: -1 }), /^messungen\.mindestschnur_cm: /],
    ['half a sharp edge', mit(STRIKER, { scharfe_kanten: 1.5 }), /^messungen\.scharfe_kanten: /],
    [
      'a diameter source not on the list',
      mit(STAB, { durchmesser_herkunft: 'notion' }),
      /^messungen\.durchmesser_herkunft: /,
    ],
    ['a measurement without tester', mit(STAB, { tester: undefined }), /^messungen\.tester: /],
    [
      'a paracord extension whose minimum is larger than its maximum',
      mit(STAB, { paracord_min_cm: 7, paracord_max_cm: 6 }),
      /^messungen\.paracord_min_cm: "paracord_min_cm" must not be larger than "paracord_max_cm"$/,
    ],
    [
      'a paracord extension whose minimum is only 0.1 cm larger than its maximum',
      mit(STAB, { paracord_min_cm: 6.6, paracord_max_cm: 6.5 }),
      /^messungen\.paracord_min_cm: .*must not be larger than "paracord_max_cm"$/,
    ],
    [
      'a handle length with extension whose minimum is larger than its maximum',
      mit(STAB, { griffstrecke_min_cm: 12, griffstrecke_max_cm: 11 }),
      /^messungen\.griffstrecke_min_cm: "griffstrecke_min_cm" must not be larger than "griffstrecke_max_cm"$/,
    ],
  ])('refuses %s', (_fall, produkt, muster) => {
    expect(fehler(produkt)).toEqual([expect.stringMatching(muster)]);
  });
});

describe('messdaten() and its number helpers', () => {
  it('gives the rods, strikers and sets, a set with its rod and striker', () => {
    const { staebe, striker, sets } = messdaten(eintraege(GUELTIG), 'de');
    expect(staebe.map((z) => z.id)).toEqual(['syn-stab']);
    expect(striker.map((z) => z.id)).toEqual(['syn-striker']);
    expect(sets.map((z) => [z.id, z.stab.id, z.striker.id])).toEqual([['syn-set', 'syn-stab', 'syn-striker']]);
  });

  it.each([
    ['a rod that does not exist', { stab: 'stab-gibt-es-nicht' }, /syn-set: rod "stab-gibt-es-nicht"/],
    ['a striker that does not exist', { striker: 'striker-gibt-es-nicht' }, /syn-set: striker "striker-gibt-es-nicht"/],
    ['a striker as its rod', { stab: 'syn-striker' }, /syn-set: rod "syn-striker" is not a rod/],
    ['a rod as its striker', { striker: 'syn-stab' }, /syn-set: striker "syn-stab" is not a striker/],
    ['another set as its rod', { stab: 'syn-set-2' }, /syn-set: rod "syn-set-2" is not a rod/],
    [
      'a rod without measurements',
      { stab: 'syn-stab-ohne' },
      /syn-set: rod "syn-stab-ohne" is not a rod with measurements/,
    ],
  ])('stops the build for a set that names %s, in both languages', (_fall, aenderung, muster) => {
    const ohne = { ...structuredClone(STAB), name: 'Stab ohne Messungen' } as Record<string, unknown>;
    delete ohne.messungen;
    const liste = eintraege([
      ...GUELTIG.filter(([id]) => id !== 'syn-set'),
      ['syn-set', mit(SET, aenderung)],
      ['syn-set-2', SET],
      ['syn-stab-ohne', ohne],
    ]);
    for (const sprache of SPRACHEN) expect(() => messdaten(liste, sprache), sprache).toThrow(muster);
  });

  it('stops the English page when a note has no translation or a translation no note', () => {
    for (const notiz of [{ notiz: 'Deutscher Hinweis.' }, { notiz_en: 'English note.' }]) {
      const liste = eintraege([...GUELTIG.slice(0, 2), ['syn-set', mit(SET, notiz)]]);
      expect(() => messdaten(liste, 'en'), JSON.stringify(notiz)).toThrow(/syn-set: notiz and notiz_en/);
      expect(() => messdaten(liste, 'de'), JSON.stringify(notiz)).not.toThrow();
    }
    const beide = eintraege([...GUELTIG.slice(0, 2), ['syn-set', mit(SET, { notiz: 'Hinweis.', notiz_en: 'Note.' })]]);
    expect(() => messdaten(beide, 'en')).not.toThrow();
  });

  it('writes numbers in the language of the page, negative ones with the real minus sign, ranges with bis / to', () => {
    expect([zahlSprache(-2.5, 'de'), zahlSprache(-2.5, 'en')]).toEqual(['−2,5', '−2.5']);
    expect([zahlSprache(-19, 'de'), zahlSprache(-0.8, 'en'), zahlSprache(12.53, 'de')]).toEqual([
      '−19',
      '−0.8',
      '12,53',
    ]);
    expect([zahlSprache(0, 'de'), zahlSprache(10, 'en')]).toEqual(['0', '10']);
    expect(zahlSprache(-2.5, 'de')).not.toContain('-');
    expect([zahlOder(undefined, 'de', 'keine Angabe'), zahlOder(0, 'en', 'no data')]).toEqual(['keine Angabe', '0']);
    expect([bereich(6, 7, 'de', 'leer'), bereich(6, 7, 'en', 'empty')]).toEqual(['6 bis 7', '6 to 7']);
    expect([bereich(6.5, 6.5, 'de', 'leer'), bereich(6.5, 6.5, 'en', 'empty')]).toEqual(['6,5', '6.5']);
    expect([bereich(undefined, 4.5, 'de', 'leer'), bereich(undefined, undefined, 'en', 'empty')]).toEqual([
      '4,5',
      'empty',
    ]);
    expect(bereich(-1.5, 2, 'de', 'leer')).toBe('−1,5 bis 2');
  });

  it('gives the usable share in whole percent; nothing without both lengths or with an overall length of zero', () => {
    // Rods of the checklist: 37.04, 54.19, 60, 60.63, 52.63 and 50.21 per cent.
    expect([
      anteil(5, 13.5),
      anteil(11, 20.3),
      anteil(6, 10),
      anteil(7.7, 12.7),
      anteil(10, 19),
      anteil(11.7, 23.3),
    ]).toEqual([37, 54, 60, 61, 53, 50]);
    // An exact half up, just below a half down; zero and the whole rod are values.
    expect([anteil(1, 8), anteil(3, 8), anteil(1, 200), anteil(0.1, 40), anteil(0, 12), anteil(12, 12)]).toEqual([
      13, 38, 1, 0, 0, 100,
    ]);
    expect([anteil(undefined, 12), anteil(5, undefined), anteil(undefined, undefined), anteil(5, 0)]).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
  });

  it('rounds an exact half up also where floating point lands just below it (lengths in steps of 0.1 cm)', () => {
    // 2.3 of 4 cm are exactly 57.5 %, but 100 * 2.3 / 4 is 57.49999999999999 in floating point; the same for 11 of
    // 17.6 cm (62.5 %) and 8.7 of 12 cm (72.5 %). Like 1 of 8 cm (12.5 %, 13 above) they round up.
    expect([anteil(2.3, 4), anteil(11, 17.6), anteil(8.7, 12)]).toEqual([58, 63, 73]);
  });

  it('collects each date of a kind of data once, oldest first', () => {
    const zeilen = [
      { id: 'a', name: 'a', m: { stand: { griffe: new Date('2026-11-22') } } },
      { id: 'b', name: 'b', m: { stand: { griffe: new Date('2026-09-29') } } },
      { id: 'c', name: 'c', m: { stand: { griffe: new Date('2026-11-22') } } },
      { id: 'd', name: 'd', m: { stand: {} } },
    ] as unknown as Parameters<typeof datenstaende>[0];
    expect(datenstaende(zeilen, 'griffe').map((d) => d.toISOString().slice(0, 10))).toEqual([
      '2026-09-29',
      '2026-11-22',
    ]);
    expect(datenstaende(zeilen, 'kanten')).toEqual([]);
  });
});

describe.each(SPRACHEN)('comparison page with the measurements (%s)', (sprache) => {
  const fall = FALL[sprache];

  it('has one table with 13 rows, caption, scope, a focusable region and a label on every cell, each row with its details row', async () => {
    const html = await rendern(sprache);
    const teil = messteil(html);
    const h = [...teil.matchAll(/<h3\b([^>]*)>([\s\S]*?)<\/h3>/g)].map(([, a, t]) => [
      attribute(`<h3${a}>`).id,
      text(t),
    ]);
    expect(h).toEqual([[fall.tabelle, fall.ueberschrift]]);
    // The H3 stands in the section of the products (H2), before the next H2.
    const ueberschriften = [...html.matchAll(/<h([23])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => `${m[1]} ${text(m[2])}`);
    const i = ueberschriften.indexOf(`2 ${fall.produkteH2}`);
    expect(i, ueberschriften.join(' | ')).toBeGreaterThanOrEqual(0);
    expect(ueberschriften[i + 1]).toBe(`3 ${fall.ueberschrift}`);
    // No other table of the measurements: no table of rods or strikers any more.
    expect([...teil.matchAll(/<table\b/g)]).toHaveLength(1);

    const tab = satzzeilen(teil);
    expect(tab.regionAttr, 'scroll region').toMatchObject({
      class: 'tabelle-scroll tabelle-stapel',
      tabindex: '0',
      role: 'region',
      'aria-labelledby': `${fall.tabelle}-caption`,
    });
    expect(tab.caption.attr.id, 'caption id').toBe(`${fall.tabelle}-caption`);
    expect(tab.caption.text, 'caption').toBe(fall.caption);
    expect(
      tab.kopf.map((z) => [z.tag, z.attr.scope]),
      'header cells',
    ).toEqual(HAUPT[sprache].kopf.map(() => ['th', 'col']));
    // 13 set rows, each followed by one details row.
    expect(tab.rumpf).toHaveLength(2 * IDS.sets.length);
    expect(tab.paare.map((x) => x.zeile.attr.id)).toEqual(
      [...IDS.sets].sort((a, b) =>
        SETS[a].name[sprache].localeCompare(SETS[b].name[sprache], sprache === 'en' ? 'en-GB' : 'de'),
      ),
    );
    for (const { zeile, details, bloecke: bl, alle, eignung } of tab.paare) {
      const id = zeile.attr.id;
      expect(zeile.zellen.length, `${id}: cells`).toBe(HAUPT[sprache].kopf.length);
      expect([zeile.zellen[0].tag, zeile.zellen[0].attr.scope], `${id}: row header`).toEqual(['th', 'row']);
      // On small screens the header row is hidden and each cell shows its data-label (global.css, .tabelle-stapel).
      expect(
        zeile.zellen.slice(1).map((z) => [z.tag, z.attr['data-label']]),
        `${id}: data-label`,
      ).toEqual(HAUPT[sprache].labels.map((l) => ['td', l]));
      // The details row: one cell across the table with a closed details element, native (no script).
      expect(details.attr.class, `${id}: details row`).toBe('mess-details-zeile');
      expect(
        details.zellen.map((z) => [z.tag, z.attr.colspan]),
        `${id}: details cell`,
      ).toEqual([['td', String(HAUPT[sprache].kopf.length)]]);
      const aufklapp = details.zellen[0].html;
      expect(tags(aufklapp, 'details'), `${id}: details element`).toEqual([{ class: 'mess-aufklapp' }]);
      expect(aufklapp, `${id}: closed`).not.toMatch(/<details\b[^>]*\bopen\b/);
      const summary = element(aufklapp, /<summary\b[^>]*>/);
      // The summary says "Alle Maße" and, for screen readers, for which set (there are 13 of them).
      expect(text(summary), `${id}: summary`).toBe(
        `${fall.alleMasse} ${sprache === 'de' ? 'zu' : 'for'} ${SETS[id].name[sprache]}`,
      );
      expect(text(summary.replace(/<span class="sr-only">[\s\S]*?<\/span>/, '')), `${id}: visible text`).toBe(
        fall.alleMasse,
      );
      expect(aufklapp.match(/<script\b/), `${id}: script`).toBeNull();
      // Four groups named by their titles: rod and striker with their names, then the cord, then the ratings of the set.
      expect(
        alle.map((b) => b.titel),
        `${id}: block titles`,
      ).toEqual([
        `${BLOCKTITEL[sprache].stab}: ${SETS[id].stabName[sprache]}`,
        `${BLOCKTITEL[sprache].striker}: ${SETS[id].strikerName[sprache]}`,
        BLOCKTITEL[sprache].schnur,
        BLOCKTITEL[sprache].eignung,
      ]);
      for (const [k, b] of alle.entries()) {
        const art = (['stab', 'striker', 'schnur', 'eignung'] as const)[k];
        expect(b.attr, `${id}: ${art} group`).toEqual({
          class: `mess-block mess-block-${art}`,
          role: 'group',
          'aria-labelledby': `${id}-${art}`,
        });
        expect(b.titelId, `${id}: ${art} title id`).toBe(`${id}-${art}`);
      }
      // The block of the ratings: the two ratings of the set as its file has them.
      expect(
        eignung?.reihen.map((r) => [r.label, r.text]),
        `${id}: suitability`,
      ).toEqual(eignungSoll(sprache, roh(`${id}.json`)));
      // Every line of the three blocks is one of the columns of the old tables, in their order; no "Hinweis" line
      // (and no "kein Hinweis") where there is no note.
      expect(
        bl.map((b) => b.reihen.map((r) => r.label)),
        `${id}: lines`,
      ).toEqual(blockzeilen(id, sprache));
    }
    // The rods and strikers of all sets: all 12 rods and all 11 strikers are on the page, under a set.
    const namen = (art: 'stab' | 'striker') =>
      new Set(tab.paare.map((x) => x.bloecke[art === 'stab' ? 0 : 1].titel.replace(/^[^:]*: /, '')));
    expect(namen('stab'), 'rods').toEqual(
      new Set(
        IDS.staebe.map((id) =>
          String(roh(`${id}.json`)[sprache === 'en' ? 'name_en' : 'name'] ?? roh(`${id}.json`).name),
        ),
      ),
    );
    expect(namen('striker'), 'strikers').toEqual(
      new Set(
        IDS.striker.map((id) =>
          String(roh(`${id}.json`)[sprache === 'en' ? 'name_en' : 'name'] ?? roh(`${id}.json`).name),
        ),
      ),
    );
  });

  it('marks exactly the calculated columns and values, buffer and minimum cord as not checked in practice', async () => {
    const teil = messteil(await rendern(sprache));
    const tab = satzzeilen(teil);
    expect(
      tab.kopf.map((z) => z.text),
      'columns',
    ).toEqual([...HAUPT[sprache].kopf]);
    // In the main table only the usable length (share) and the free cord length are calculated.
    expect(
      tab.paare[0].zeile.zellen.filter((z) => z.attr['data-label']?.includes(B[sprache])).length,
      'cells marked as calculated',
    ).toBe(2);
    // The lines of the blocks: the seven calculated values of the spec, two of them not checked in practice.
    const ohneHinweis = (labels: string[]) => labels.filter((l) => l !== SPALTEN.sets.at(-1)![sprache]);
    const reihen = ohneHinweis(tab.paare[0].bloecke.flatMap((b) => b.reihen.map((r) => r.label)));
    expect(reihen).toEqual(ohneHinweis(blockzeilen(tab.paare[0].zeile.attr.id, sprache).flat()));
    const markiert = TABELLEN.flatMap((t) => SPALTEN[t].filter((s) => s.mark).map((s) => [s.key, s.mark === BU]));
    expect(markiert).toEqual([
      ['anteil', false],
      ['griffstrecke', false],
      ['rest', false],
      ['gesamt', false],
      ['frei', false],
      ['puffer', true],
      ['mindest', true],
    ]);
  });

  it('shows the values of the checklist, numbers with the decimal separator of the language and a real minus sign', async () => {
    const teil = messteil(await rendern(sprache));
    const tab = satzzeilen(teil);
    const satz = (id: string) => tab.paare.find((x) => x.zeile.attr.id === id)!;
    /** The text of each line of a block by the key of its column in the checklist. */
    const werte = (b: Block, t: Tabelle) =>
      Object.fromEntries(
        SPALTEN[t]
          .filter((s) => !(t === 'sets' ? ['name', 'stab', 'striker'] : ['name']).includes(s.key))
          .map((s) => [s.key, b.reihen.find((r) => r.label === zeilenLabel(s, sprache))?.text]),
      );
    for (const t of TABELLEN) {
      for (const [id, soll] of Object.entries(PRUEFLISTE[t])) {
        // "kein Hinweis" / "none" in the checklist now means: no line at all.
        const sollwerte = Object.fromEntries(
          Object.entries(soll).map(([k, v]) => [
            k,
            k === 'hinweis' && /^(?:kein Hinweis|none)$/.test(v[sprache]) ? undefined : v[sprache],
          ]),
        );
        if (t === 'sets') {
          const z = satz(id);
          const cord = werte(z.bloecke[2], 'sets');
          const ist = {
            name: z.zeile.zellen[0].text,
            stab: z.bloecke[0].titel.replace(/^[^:]*: /, ''),
            striker: z.bloecke[1].titel.replace(/^[^:]*: /, ''),
            ...cord,
          };
          expect(ist, `${t}: ${id}`).toMatchObject(sollwerte);
        } else {
          // A rod or a striker: in the block of every set that has it (a rod of two sets shows the same twice).
          const art = t === 'staebe' ? 'stab' : 'striker';
          const saetze = IDS.sets.filter((sid) => SETS[sid][art] === id);
          expect(saetze.length, `${t}: sets with ${id}`).toBeGreaterThan(0);
          for (const sid of saetze) {
            const b = satz(sid).bloecke[t === 'staebe' ? 0 : 1];
            const ist = { name: b.titel.replace(/^[^:]*: /, ''), ...werte(b, t) };
            expect(ist, `${t}: ${id} in ${sid}`).toMatchObject(sollwerte);
          }
        }
      }
    }
    // The main table: the rod values, the striker's handle and the free cord, as in the blocks (spot checks).
    const haupt = (id: string) => satz(id).zeile.zellen.map((z) => z.text);
    expect(haupt('set-light-my-fire-army')).toEqual(
      ['Light My Fire Army', '9,5', '5,6 59 %', '9,29', '3', '−2,5'].map((w) =>
        sprache === 'en' ? w.replace(/(\d),(\d)/g, '$1.$2') : w,
      ),
    );
    // A set without a cord shows the note of the cord measurement where the free cord length would stand.
    expect(haupt('set-silent-bushcraft-xxxl-sharpal-129n')[5]).toBe(sprache === 'de' ? 'keine Schnur' : 'no cord');
    // Every number cell of the table and every value of the blocks: decimal comma (German) or point (English), U+2212
    // for a minus, or the text for an empty value; no hyphen-minus anywhere.
    const zahlen = tab.paare.flatMap((x) => x.zeile.zellen.filter((z) => /\bzahl\b/.test(z.attr.class ?? '')));
    expect(zahlen.length, 'number cells').toBe(5 * IDS.sets.length);
    const einfach = zahlen
      .filter((z) => z.attr['data-label'] !== HAUPT[sprache].labels[1])
      .map((z) => text(z.html.replace(/<span class="klein mess-marke">[\s\S]*?<\/span>/, '')))
      .filter((w) => !fall.zahl.test(w) && w !== (sprache === 'de' ? 'keine Schnur' : 'no cord'));
    expect(einfach, 'number cells not in the format of the language').toEqual([]);
    const zahlenwerte = tab.paare.flatMap((x) =>
      x.bloecke.flatMap((b) =>
        b.reihen
          .filter((r) => !/hinweis|note|bauart|design|herkunft|origin|messung|measurement/i.test(r.label))
          .map((r) => r.text),
      ),
    );
    expect(
      zahlenwerte.filter((w) => !fall.zahl.test(w)),
      'values of the blocks not in the format of the language',
    ).toEqual([]);
    const alle = tab.paare.flatMap((x) => [
      ...x.zeile.zellen.map((z) => z.text),
      ...x.bloecke.flatMap((b) => b.reihen.map((r) => r.text)),
    ]);
    expect(
      alle.filter((w) => /(?:^|\s)-\d/.test(w)),
      'hyphen-minus before a number',
    ).toEqual([]);
    // Dates in a note as on the rest of the page ("22. November 2026", "22 November 2026"), not "22.11.2026".
    expect(
      alle.filter((w) => /\b\d{1,2}\.\d{1,2}\.\d{4}\b/.test(w)),
      'numeric date',
    ).toEqual([]);
  });

  it('gives each set its rod, striker and cord with their names, and names the dates of the data', async () => {
    const teil = messteil(await rendern(sprache));
    const tab = satzzeilen(teil);
    // The old links from the sets to the rows of the rods and strikers are gone with those rows: nothing links inside
    // the table but the manufacturer source.
    const links = tags(tab.rumpf.map((r) => r.zellen.map((z) => z.html).join(' ')).join(' '), 'a').map((a) => a.href);
    expect(links).toEqual([SHARPAL_QUELLE]);
    for (const { zeile, bloecke: bl } of tab.paare) {
      const id = zeile.attr.id;
      expect(bl[0].titel, `${id}: rod`).toBe(`${BLOCKTITEL[sprache].stab}: ${SETS[id].stabName[sprache]}`);
      expect(bl[1].titel, `${id}: striker`).toBe(`${BLOCKTITEL[sprache].striker}: ${SETS[id].strikerName[sprache]}`);
    }
    const klein = [...teil.matchAll(/<p class="klein">([\s\S]*?)<\/p>/g)].map((m) => text(m[1]));
    expect(klein).toEqual([...fall.datenstand]);
  });

  it("shows the usable share of every set's rod with a decorative bar on one scale: the longest rod fills it", async () => {
    const teil = messteil(await rendern(sprache));
    const tab = satzzeilen(teil);
    // Control: the checklist has the share of every rod; the longest rod is the Silent Bushcraft XXXL.
    expect(
      Object.entries(PRUEFLISTE.staebe)
        .filter(([, w]) => 'anteil' in w)
        .map(([id]) => id)
        .sort(),
    ).toEqual([...IDS.staebe]);
    const laengster = Math.max(...Object.values(STABLAENGEN).map((l) => l.gesamt));
    expect(laengster).toBe(23.3);
    const voll: string[] = [];
    for (const { zeile } of tab.paare) {
      const sid = zeile.attr.id;
      const zelle = zeile.zellen[ANTEIL];
      const { gesamt, nutzbar } = STABLAENGEN[SETS[sid].stab];
      const { svg, rects } = balken(zelle);
      expect(svg, `${sid}: one bar`).toHaveLength(1);
      // Decorative: hidden from assistive technology, not focusable, no role, no text of its own; the number is the text.
      expect(svg[0], `${sid}: bar`).toMatchObject({
        class: 'balken',
        'aria-hidden': 'true',
        focusable: 'false',
        viewbox: '0 0 100 8',
        preserveaspectratio: 'none',
      });
      expect(svg[0].role, `${sid}: role`).toBeUndefined();
      expect(zelle.html, `${sid}: text in the bar`).not.toMatch(/<(?:title|desc|text|foreignObject)\b/i);
      // The cell: the usable length, then the share in whole percent next to its bar.
      const prozent = /(\d+) %/.exec(zelle.html.replace(/<[^>]*>/g, ' '));
      expect(prozent, `${sid}: share`).not.toBeNull();
      expect(zelle.text, `${sid}: share`).toMatch(/^\S+ \d+ %$/);
      expect(
        rects.map((x) => [x.class, x.x, x.y, x.height]),
        `${sid}: overall length, then the usable part on top`,
      ).toEqual([
        ['balken-gesamt', '0', '0', '8'],
        ['balken-nutzbar', '0', '0', '8'],
      ]);
      const [breiteGesamt, breiteNutzbar] = rects.map((x) => Number(x.width));
      expect(breiteGesamt, `${sid}: overall length on the common scale`).toBeCloseTo((100 * gesamt) / laengster, 6);
      expect(breiteNutzbar, `${sid}: usable part on the common scale`).toBeCloseTo((100 * nutzbar) / laengster, 6);
      // The filled part of the bar shows the number of the cell.
      expect(Math.round((100 * breiteNutzbar) / breiteGesamt), `${sid}: bar and number`).toBe(Number(prozent![1]));
      if (breiteGesamt === 100) voll.push(sid);
    }
    expect(voll, 'sets with the rod filling the bar').toEqual(['set-silent-bushcraft-xxxl-sharpal-129n']);
    // Every rod of the checklist has its share (from the file) in the line of the block, too.
    expect(tab.paare.length, 'one bar per set').toBe(IDS.sets.length);
    // No bar outside the column of the share: none in the other cells, none in the blocks.
    expect(
      tab.paare.flatMap((x) =>
        x.zeile.zellen.filter((z, i) => i !== ANTEIL && /<svg\b/.test(z.html)).map(() => x.zeile.attr.id),
      ),
      'bars in other columns',
    ).toEqual([]);
    expect(
      tab.paare.filter((x) => /<svg\b/.test(x.details.zellen[0].html)).map((x) => x.zeile.attr.id),
      'bars in the blocks',
    ).toEqual([]);
  });

  it('a rod without usable or overall length: no share and no bar; the scale follows the longest rod', async () => {
    const produkte = produkteAusDateien();
    const m = (id: string) => produkte.find((x) => x.id === id)!.data.messungen as Record<string, unknown>;
    delete m('stab-wildo-fire-flash-pro-large').nutzbare_stablaenge_cm;
    delete m('stab-exotac-polystriker-xl').gesamtlaenge_cm;
    m('stab-ours-furtif-xl').gesamtlaenge_cm = 46.6; // twice the Silent Bushcraft XXXL: now the longest
    stand.produkte = produkte;
    const tab = satzzeilen(messteil(await rendern(sprache)));
    const zelle = (sid: string) => tab.paare.find((x) => x.zeile.attr.id === sid)!.zeile.zellen[ANTEIL];
    const anteil = (sid: string) =>
      tab.paare
        .find((x) => x.zeile.attr.id === sid)!
        .bloecke[0].reihen.find((r) => r.label.startsWith(SPALTEN.staebe[4][sprache]))!;
    for (const [sid, nutzbar] of [
      ['set-wildo-fire-flash-pro-large', LEER[sprache]],
      ['set-exotac-polystriker-xl', '5'],
    ] as const) {
      // No share and no bar: the cell only has the usable length (or its empty text), the block says no data.
      expect(zelle(sid).text, `${sid}: cell`).toBe(nutzbar);
      expect(balken(zelle(sid)).svg, `${sid}: bar`).toEqual([]);
      expect(anteil(sid).text, `${sid}: share in the block`).toBe(LEER[sprache]);
    }
    const breiten = (sid: string) => balken(zelle(sid)).rects.map((x) => Number(x.width));
    expect(zelle('set-ours-furtif-xl-wildo-striker').text).toBe('7 15 %');
    expect(breiten('set-ours-furtif-xl-wildo-striker')[0]).toBe(100);
    expect(breiten('set-ours-furtif-xl-wildo-striker')[1]).toBeCloseTo((100 * 7) / 46.6, 6);
    expect(breiten('set-silent-bushcraft-xxxl-sharpal-129n')[0]).toBeCloseTo(50, 6);
    expect(breiten('set-silent-bushcraft-xxxl-sharpal-129n')[1]).toBeCloseTo((100 * 11.7) / 46.6, 6);
  });

  it('shows no volume: no column, label, date or definition; the usable share is defined instead', async () => {
    const html = await rendern(sprache);
    const teil = messteil(html);
    // Control: the values stay in the product files; the page has none of them.
    expect(roh('stab-ember-rock-xxl.json').messungen).toMatchObject({ volumen_cm3: 19.66 });
    const ohneSkripte = html.replace(/<script\b[\s\S]*?<\/script>/g, ' ');
    expect(ohneSkripte.match(VOLUMEN), 'page, attributes included').toBeNull();
    expect(text(ohneSkripte).match(/\b(?:19[.,]66|25[.,]76|15[.,]29|27[.,]88)\b/), 'a volume value').toBeNull();
    const definitionen = [...teil.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((m) => text(m[1]));
    expect(
      definitionen.filter((d) =>
        d.startsWith(sprache === 'de' ? 'Anteil nutzbar (berechnet):' : 'Usable share (calculated):'),
      ),
      definitionen.join(' | '),
    ).toHaveLength(1);
  });

  it('has no landmark inside a section: the hint on buffer and minimum cord is a plain box; nothing handwritten', async () => {
    const html = await rendern(sprache);
    // Every section of the page (the labelled ones are regions): no aside or complementary role inside.
    const starts = [...html.matchAll(/<section\b[^>]*>/g)];
    // (4 since the three sections of the old tables became one.)
    expect(starts.length, 'sections (control)').toBeGreaterThanOrEqual(4);
    for (const m of starts) {
      const abschnitt = element(html.slice(m.index), /<section\b[^>]*>/);
      expect(abschnitt.match(/<aside\b|role="complementary"/), `${m[0]}: landmark inside`).toBeNull();
    }
    // The status box of the page stays an aside of its own, outside every section (control).
    const asides = tags(html, 'aside');
    expect(asides.map((a) => a['aria-label'])).toEqual([fall.box]);
    // The hint box in the section of the sets: a div without label or role, with its sentence.
    const sets = element(html, new RegExp(`<section\\b[^>]*aria-labelledby="${fall.tabelle}"[^>]*>`));
    const box = element(sets, /<div\b[^>]*class="box box-hinweis"[^>]*>/);
    expect(attribute(box)).toEqual({ class: 'box box-hinweis' });
    expect(text(box)).toContain(fall.hinweisPuffer);
    // The source of the cord notes is not named (also checked with the internal provenance).
    expect(text(html).match(/handschriftlich|handwritten/i)).toBeNull();
  });

  it('calls the measurements measurements, never tests: status box, no "tested" wording, no Product or Review', async () => {
    const html = await rendern(sprache);
    const box = element(html, new RegExp(`<aside\\b[^>]*aria-label="${fall.box}"[^>]*>`));
    // The status box: its label in bold, then the one sentence with the counts; no link, nothing on ignition tests.
    expect(text(box)).toBe(`${text(element(box, /<strong\b[^>]*>/))} ${fall.status}`);
    expect(text(element(box, /<strong\b[^>]*>/)), 'label of the box').toMatch(/^[^.]+:$/);
    expect(tags(box, 'a'), 'links in the status box').toEqual([]);
    expect(text(box).match(fall.zuendtest), 'ignition tests or quality in the status box').toBeNull();
    // The introduction of the table: one paragraph, without ignition tests or a rating of quality; no second paragraph
    // on what I measure with and no link to the test method in the part of the measurements (it is linked once, in the
    // section "So teste ich").
    const prosa = element(messteil(html), /<div\b[^>]*class="prose"[^>]*>/);
    const absaetze = [...prosa.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map((m) => text(m[1]));
    expect(absaetze, 'paragraphs before the table').toEqual([
      typeof fall.einleitung === 'string' ? fall.einleitung : expect.stringMatching(fall.einleitung),
    ]);
    expect(absaetze[0].match(fall.zuendtest), 'ignition tests or quality in the introduction').toBeNull();
    expect(text(messteil(html))).not.toMatch(sprache === 'de' ? /Womit ich messe/ : /What I measure with/);
    expect(
      tags(messteil(html), 'a')
        .map((a) => a.href)
        .filter((h) => h.includes(sprache === 'de' ? 'testmethode' : 'test-method')),
      'links to the test method in the part of the measurements',
    ).toEqual([]);
    // The whole page: no word of testing for these data (with them alone there is nothing tested on the page).
    const ohneSkripte = html.replace(/<script\b[\s\S]*?<\/script>/g, ' ');
    const beschreibung = tags(html, 'meta').find((m) => m.name === 'description')?.content ?? '';
    expect(text(ohneSkripte).match(fall.getestet), 'page text').toBeNull();
    // A note of the file said "Im Test läuft der Stab ..." ("In the test, the rod is used ..."): the tables say how the
    // operator uses the rod, not that it was tested. The link to "the test method" is no such wording.
    expect(
      text(messteil(html)).match(sprache === 'de' ? /\bim Test\b/i : /\bin the test\b(?! method)/i),
      'tables',
    ).toBeNull();
    expect(beschreibung).not.toMatch(fall.getestet);
    expect(beschreibung).toMatch(
      sprache === 'de' ? /12 Stäben, 11 Strikern und 13 Sets/ : /12 rods, 11 strikers and 13 sets/,
    );
    // It ends with the links to the test method and the calculators (no "Testmethode in Kürze" since 17 December 2026).
    expect(beschreibung).toMatch(
      sprache === 'de'
        ? /13 Sets, mit Links zu Testmethode und Rechnern\.$/
        : /13 sets, [^.]*\btest method\b[^.]*\bcalculators\.$/,
    );
    expect(beschreibung).not.toMatch(/in Kürze|in brief/);
    expect(
      typen(html).filter((x) => /Product|Review|Rating|ItemList/.test(x)),
      'JSON-LD',
    ).toEqual([]);
    expect(typen(html), 'JSON-LD control').toEqual(expect.arrayContaining(['WebPage', 'BreadcrumbList']));
    // No general product table: every product has measurements only.
    expect(html).not.toMatch(sprache === 'de' ? /id="produkte-caption"/ : /id="products-caption"/);
  });

  it('shows no internal provenance and no retailer value', async () => {
    const html = await rendern(sprache);
    for (const muster of [...INTERN, ...HAENDLER]) expect(html, `${muster}`).not.toMatch(muster);
    // The operator's first name stood in a note of the file ("Von Andreas verlängerte Schnur"); the page says "mir".
    expect(text(messteil(html))).not.toMatch(/Andreas/);
    // One manufacturer value is allowed: the sentence on the Sharpal edges with its link, exactly once. Nothing else
    // in the tables names a retailer or a maker.
    const teil = messteil(html);
    expect(teil.split(HERSTELLER_SATZ[sprache]).length - 1, 'the manufacturer sentence').toBe(1);
    expect(
      text(teil.replace(HERSTELLER_SATZ[sprache], ' ')).match(/Händler|retailer|Hersteller|manufacturer/i),
      'retailer or maker besides it',
    ).toBeNull();
  });

  it('shows the material of the Sharpal edges as manufacturer data with its source; no material for the Exotac; no reference striker', async () => {
    const html = await rendern(sprache);
    const teil = messteil(html);
    const tab = satzzeilen(teil);
    const satz = (id: string) => tab.paare.find((x) => x.zeile.attr.id === id)!;
    // The note line of the striker block of the Sharpal's set: the operator's note, then the manufacturer sentence with its one link.
    const sharpal = satz('set-silent-bushcraft-xxxl-sharpal-129n').bloecke[1].reihen.at(-1)!;
    expect(sharpal.label).toBe(SPALTEN.striker.at(-1)![sprache]);
    expect(sharpal.html).toBe(SHARPAL_HINWEIS[sprache]);
    expect(tags(sharpal.html, 'a').map((a) => a.href)).toEqual([SHARPAL_QUELLE]);
    // The source is the one of the product file.
    expect((roh('striker-sharpal-129n.json').herstellerangaben as Record<string, string>).quelle_url).toBe(
      SHARPAL_QUELLE,
    );
    // No material in the row and the blocks of the Exotac set (its rod, striker and cord), nor anywhere else in the
    // table but the Sharpal sentence.
    const exotac = satz('set-exotac-polystriker-xl');
    expect(
      [
        ...exotac.zeile.zellen.map((z) => z.text),
        ...exotac.bloecke.flatMap((b) => [b.titel, ...b.reihen.map((r) => r.text)]),
      ].join(' | '),
      'set-exotac-polystriker-xl',
    ).not.toMatch(/Material|Hartmetall|carbide|Karbid/i);
    expect(text(teil.replace(HERSTELLER_SATZ[sprache], ' ')).match(MATERIAL), 'material in the tables').toBeNull();
    expect(text(html).match(/Hartmetall|cemented carbide/i), 'page').toBeNull();
    // The Sharpal is only a stand-in striker for the Silent Bushcraft, not the reference striker of the test method.
    expect(text(teil).match(/Referenz-?Striker|reference striker/i), 'reference striker in the tables').toBeNull();
    expect(text(teil)).toContain(sprache === 'de' ? 'Ersatz-Striker' : 'stand-in striker');
  });

  it('beside a product with a test of its own: Product only for that one, the measurements stay measurements', async () => {
    const getestet = {
      id: 'synthetisch-getestet',
      collection: 'produkte',
      data: {
        name: 'Synthetisch getestet',
        hersteller: 'Beispiel',
        kategorie: 'feuerstahl',
        herstellerangaben: {},
        linkshaender: 'ungeprueft',
        kinderfreundlich: 'ungeprueft',
        eigenerTest: {
          getestet_am: new Date('2026-12-01T00:00:00Z'),
          tester: 'Test Person',
          gemessen: { laenge_mm: 100 },
          bewertung: { funken: 4 },
        },
      },
    };
    stand.produkte = [...produkteAusDateien(), getestet];
    const html = await rendern(sprache);
    const knoten = jsonLd(html);
    expect(knoten.filter((k) => k['@type'] === 'Product').map((k) => k.name)).toEqual(['Synthetisch getestet']);
    expect(knoten.filter((k) => k['@type'] === 'Review')).toHaveLength(1);
    const teil = messteil(html);
    const tab = satzzeilen(teil);
    const verschieden = (k: 0 | 1) => new Set(tab.paare.map((x) => x.bloecke[k].titel)).size;
    expect([verschieden(0), verschieden(1), tab.paare.length]).toEqual([12, 11, 13]);
    expect(text(teil).match(fall.getestet), 'tables of the measurements').toBeNull();
    // The general table lists the tested product only, not the products with measurements alone.
    const allgemein = element(
      html,
      new RegExp(`<table\\b[^>]*>\\s*<caption id="${sprache === 'de' ? 'produkte' : 'products'}-caption"`),
    );
    expect(zeilen(element(allgemein, /<tbody\b[^>]*>/)).map((r) => r.zellen[0].text)).toEqual(['Synthetisch getestet']);
    // The status box of this branch: the tested count, then the measurements of the others without a word on ignition
    // tests, and the link to the test method page, no longer to the section "So teste ich" (17 December 2026).
    const box = element(html, new RegExp(`<aside\\b[^>]*aria-label="${fall.box}"[^>]*>`));
    expect(text(box).replace(/ \./g, '.')).toBe(
      sprache === 'de'
        ? 'Stand der Tests: 1 von 37 Produkten habe ich selbst getestet. Von weiteren habe ich nur Maße gemessen. Wie, steht in der Testmethode.'
        : 'Test status: I have tested 1 of 37 products myself. For others I have only measured dimensions. The test method explains how.',
    );
    expect(text(box).match(fall.zuendtest), 'ignition tests or quality in the status box').toBeNull();
    expect(tags(box, 'a').map((a) => [a.href, text(element(box, /<a\b[^>]*>/))])).toEqual([
      [url(sprache === 'de' ? 'testmethode/' : 'en/test-method/'), sprache === 'de' ? 'Testmethode' : 'test method'],
    ]);
  });
});

describe('llms.txt with the measurements', () => {
  it('names the table with 12 rods, 11 strikers and 13 sets as measurements, without provenance or retailer value', async () => {
    const inhalt = await (await llmsTxt({} as Parameters<typeof llmsTxt>[0])).text();
    const zeile = inhalt.split('\n').find((z) => z.includes(absoluteUrl('vergleichstest/')));
    expect(zeile).toBeDefined();
    expect(zeile).toContain(
      'Tabelle mit meinen eigenen Maßen von 12 Stäben, 11 Strikern und 13 Sets, je Set aufklappbar',
    );
    // Since 17 December 2026: no word on ignition tests and no summary of the test method (it has its own line).
    expect(zeile).not.toMatch(/Zündtest/);
    expect(zeile).not.toContain('Kurzfassung der Testmethode');
    expect(zeile).toMatch(/\(Puffer und Mindestschnur sind berechnet und noch nicht in der Praxis geprüft\)$/);
    expect(zeile).not.toMatch(/getestet|Testergebnis/);
    for (const muster of [...INTERN, ...HAENDLER]) expect(inhalt, `${muster}`).not.toMatch(muster);
  });
});

describe('sentences on the dates of the data under the table, with changed data', () => {
  type Messungen = Record<string, unknown> & { stand: Record<string, unknown> };
  /** The measurements of one product, or of every product of a category, to change them. */
  const von = (liste: Produkt[], id: string) => liste.find((x) => x.id === id)!.data.messungen as Messungen;
  const alle = (liste: Produkt[], kategorie: string) =>
    liste.filter((x) => x.data.kategorie === kategorie && x.data.messungen).map((x) => x.data.messungen as Messungen);
  const ohne = (m: Messungen, ...felder: string[]) => felder.forEach((f) => delete m[f]);
  type Saetze = Record<Tabelle, string[]>;
  // `loch`: the one sentence on the hole diameters of rods and strikers together, after the sentences of the tables.
  // Where the rod diameters come from (own measurement or photo) has no sentence of its own since 17 December 2026 (the
  // mark "aus Foto" / "from photo" stands at each such value): the scenarios that change it check that none appears.
  const SZENARIEN: {
    fall: string;
    aendern: (liste: Produkt[]) => void;
    de: Saetze;
    en: Saetze;
    loch: Record<Sprache, string[]>;
  }[] = [
    {
      fall: 'one rod diameter from a photo, no date of the diameters, two dates of the lengths, some striker holes from a photo, no date of the edges, no date of the cords',
      aendern: (liste) => {
        for (const id of ['stab-ember-rock-xxl', 'stab-newaner-xxl-ohne-holzgriff', 'stab-silent-bushcraft-xxxl'])
          von(liste, id).durchmesser_herkunft = 'eigene-messung';
        for (const m of alle(liste, 'feuerstahl')) delete m.stand.durchmesser;
        von(liste, 'stab-bushmen-hardy-xl').stand.laengen = new Date('2026-11-22');
        for (const m of alle(liste, 'striker')) delete m.stand.kanten;
        von(liste, 'striker-sharpal-129n').loch_herkunft = 'eigene-messung';
        for (const m of alle(liste, 'set')) delete m.stand.griffe;
      },
      de: {
        staebe: [
          'Datenstand Stäbe: Längen, Griffe und Paracordverlängerungen 21. November 2026 und 22. November 2026.',
        ],
        striker: ['Datenstand Striker: Griffe und Paracordverlängerungen 22. November 2026.'],
        sets: [],
      },
      en: {
        staebe: ['Rod data as of: lengths, handles and paracord extensions 21 November 2026 and 22 November 2026.'],
        striker: ['Striker data as of: handles and paracord extensions 22 November 2026.'],
        sets: [],
      },
      loch: {
        de: ['Einige Lochdurchmesser habe ich aus einem Foto vermessen.'],
        en: ['I measured some hole diameters from a photo.'],
      },
    },
    {
      fall: 'every rod diameter from a photo and nothing else to say on the rods; nothing at all on the strikers',
      aendern: (liste) => {
        for (const m of alle(liste, 'feuerstahl')) {
          m.stand = {};
          if (m.durchmesser_mm !== undefined) m.durchmesser_herkunft = 'foto';
          ohne(m, 'loch_mm', 'loch_herkunft');
        }
        for (const m of alle(liste, 'striker')) {
          m.stand = {};
          ohne(m, 'loch_mm', 'loch_herkunft');
        }
      },
      de: { staebe: [], striker: [], sets: ['Datenstand Schnur: 22. November 2026.'] },
      en: { staebe: [], striker: [], sets: ['Cord data as of: 22 November 2026.'] },
      loch: { de: [], en: [] },
    },
    {
      fall: 'nothing to say on the rods; on the strikers only the date of the edges and no hole from a photo',
      aendern: (liste) => {
        for (const m of alle(liste, 'feuerstahl')) {
          m.stand = {};
          ohne(m, 'durchmesser_mm', 'durchmesser_herkunft', 'loch_mm', 'loch_herkunft');
        }
        for (const m of alle(liste, 'striker')) {
          delete m.stand.griffe;
          if (m.loch_mm !== undefined) m.loch_herkunft = 'eigene-messung';
        }
      },
      de: {
        staebe: [],
        striker: ['Datenstand Striker: Kanten 29. September 2026.'],
        sets: ['Datenstand Schnur: 22. November 2026.'],
      },
      en: {
        staebe: [],
        striker: ['Striker data as of: edges 29 September 2026.'],
        sets: ['Cord data as of: 22 November 2026.'],
      },
      loch: { de: [], en: [] },
    },
    {
      fall: 'no rod diameter from a photo, some rod holes from a photo',
      aendern: (liste) => {
        for (const m of alle(liste, 'feuerstahl'))
          if (m.durchmesser_mm !== undefined) m.durchmesser_herkunft = 'eigene-messung';
        von(liste, 'stab-bushmen-hardy-xl').loch_herkunft = 'eigene-messung';
      },
      de: {
        staebe: [FALL.de.datenstand[0]],
        striker: [FALL.de.datenstand[1]],
        sets: [FALL.de.datenstand[2]],
      },
      en: {
        staebe: [FALL.en.datenstand[0]],
        striker: [FALL.en.datenstand[1]],
        sets: [FALL.en.datenstand[2]],
      },
      loch: {
        de: ['Einige Lochdurchmesser habe ich aus einem Foto vermessen.'],
        en: ['I measured some hole diameters from a photo.'],
      },
    },
  ];

  describe.each(SPRACHEN)('%s', (sprache) => {
    it.each(SZENARIEN)('$fall', async (szenario) => {
      const liste = produkteAusDateien();
      szenario.aendern(liste);
      const html = await container.renderToString(Messdaten, { props: { produkte: liste, sprache } });
      // The sentences under the table, as written (no tags inside, entities decoded): no " ." or ";." left over. They
      // come in the order rods, strikers, cord, holes; one that has nothing to say stays out.
      const abschnitt = element(html, new RegExp(`<section\\b[^>]*aria-labelledby="${FALL[sprache].tabelle}"[^>]*>`));
      const ist = [...abschnitt.matchAll(/<p class="klein">([\s\S]*?)<\/p>/g)].map((m) => entitaeten(m[1]));
      expect(ist).toEqual([...TABELLEN.flatMap((t) => szenario[sprache][t]), ...szenario.loch[sprache]]);
      for (const satz of ist)
        expect(satz, 'left over punctuation or space').not.toMatch(/\s[.;,]|[;,:]\s*\.|\.\.|\s{2}|^\s|\s$|<|>/);
    });
  });
});

describe('test method texts', () => {
  it('name no handwritten list either', () => {
    for (const datei of ['../../src/texte/testmethodik.md', '../../src/texte/en/testmethodik.md'])
      expect(readFileSync(new URL(datei, import.meta.url), 'utf8'), datei).not.toMatch(/handschriftlich|handwritten/i);
  });
});

describe('a manufacturer material in the table needs its English text and its source', () => {
  /** The products with the manufacturer data of one product changed. */
  const mitAngaben = (id: string, angaben: Record<string, string>) => {
    const liste = produkteAusDateien();
    (liste.find((x) => x.id === id)!.data as { herstellerangaben: object }).herstellerangaben = angaben;
    return liste;
  };
  const komponente = (liste: Produkt[], sprache: Sprache) =>
    container.renderToString(Messdaten, { props: { produkte: liste, sprache } });

  it('stops the English page and table without the English text', async () => {
    const liste = mitAngaben('striker-sharpal-129n', { material: 'Wolframkarbid', quelle_url: SHARPAL_QUELLE });
    await expect(komponente(liste, 'en')).rejects.toThrow(
      /striker-sharpal-129n: manufacturer material needs its English text and a source/,
    );
    stand.produkte = liste;
    await expect(rendern('en')).rejects.toThrow(/striker-sharpal-129n: material and material_en must both be present/);
  });

  it('stops both tables without a source', async () => {
    const liste = mitAngaben('striker-sharpal-129n', { material: 'Wolframkarbid', material_en: 'tungsten carbide' });
    for (const sprache of SPRACHEN)
      await expect(komponente(liste, sprache), sprache).rejects.toThrow(
        /striker-sharpal-129n: manufacturer material needs its English text and a source/,
      );
  });

  it('shows a material with both texts and source as the manufacturer sentence with its link (control)', async () => {
    const quelle = 'https://example.org/exotac';
    const liste = mitAngaben('striker-exotac-polystriker-xl', {
      material: 'Hartmetall',
      material_en: 'cemented carbide',
      quelle_url: quelle,
    });
    const html = await komponente(liste, 'de');
    // The note line of the striker block of the Exotac set.
    const satz = satzzeilen(html).paare.find((x) => x.zeile.attr.id === 'set-exotac-polystriker-xl')!;
    expect(satz.bloecke[1].reihen.at(-1)!.html).toBe(
      `Rastet im Griff ein. Kanten laut Hersteller aus Hartmetall (<a href="${quelle}">Quelle</a>).`,
    );
  });
});

// --- Every value in its place, rods and strikers without a set, units, terms -----------------------------------------
//
// - Every value of every rod, striker and set reaches the page, in exactly the right place: the row of each set (its
//   rod's overall and usable length with the share, the rod's diameter, the striker's usable handle, the free cord or
//   "keine Schnur" / "no cord") and the three blocks under "Alle Maße" (rod, striker, cord), each block line by line as
//   a whole. The expected texts come from the product files alone, with number format, share, ranges and the words of
//   the glossary worked out here, not with the helpers of the page; a rod shared by two sets (Bushmen Hardy XL) shows
//   the same block in both. A field of `messungen` that neither the row nor the blocks show (and that is not one of
//   those left out on purpose) fails, so a new field of the import cannot get lost. With changed data too: empty values
//   ("keine Angabe" without a unit, no share and no bar), a striker whose note line is the manufacturer sentence alone,
//   a rod without a note (no line).
// - The unit of the stacked view (data-einheit, shown by ::after in global.css only on small screens) sits on every
//   value that is a number and on nothing else: not on an empty value or "keine Schnur", not on the cell of the usable
//   length (it would follow the share), never in the text of a cell or in a short column name. In the browser:
//   tests/e2e/messdaten.spec.ts.
// - A rod or striker with measurements that is in no set stops the build, in both languages: an extra rod, an extra
//   striker, the rod and striker of a removed set. Not so a rod without measurements, or a set removed whose rod and
//   striker are still in another set (control).
// - "Begriffe erklärt" / "Terms explained": closed as delivered, below the table and the hint box, with every term of
//   the three old tables (the paracord extension of rod and striker in one) and one term for every calculated value,
//   with its mark. The hint box and the sentences on the dates stand outside every collapsible block.
// - No "kein Hinweis" / "none" anywhere on the pages, and no empty value line.

/** The words of the page for the keys of the files (docs/glossar.md), per language; not taken from the component. */
const WOERTER: Record<
  Sprache,
  {
    bauart: Record<string, string>;
    herkunft: Record<string, string>;
    schnurmessung: Record<string, string>;
    /** The marks under a diameter from a photo and under a free cord length that rests on an assumption. */
    foto: string;
    annahme: string;
    bis: string;
    material: (stoff: string) => string;
  }
> = {
  de: {
    bauart: {
      'separater-griff': 'separater Griff',
      'ganzer-metallstab': 'ganzer Metallstab',
      'blanker-stab': 'blanker Stab',
      buchenholzgriff: 'Buchenholzgriff',
    },
    herkunft: { foto: 'aus einem Foto vermessen', 'eigene-messung': 'eigene Messung' },
    schnurmessung: {
      'ohne-vermerk': 'ohne Vermerk',
      nachgemessen: 'nachgemessen',
      'extra-test': 'extra Test',
      'keine-schnur': 'keine Schnur',
    },
    foto: 'aus Foto',
    annahme: 'Annahme',
    bis: 'bis',
    material: (stoff) => `Kanten laut Hersteller aus ${stoff} (Quelle).`,
  },
  en: {
    bauart: {
      'separater-griff': 'separate handle',
      'ganzer-metallstab': 'all-metal rod',
      'blanker-stab': 'bare rod',
      buchenholzgriff: 'beechwood handle',
    },
    herkunft: { foto: 'measured from a photo', 'eigene-messung': 'my own measurement' },
    schnurmessung: {
      'ohne-vermerk': 'no note',
      nachgemessen: 'remeasured',
      'extra-test': 'separate trial',
      'keine-schnur': 'no cord',
    },
    foto: 'from photo',
    annahme: 'assumption',
    bis: 'to',
    material: (stoff) => `Edges made of ${stoff} according to the manufacturer (source).`,
  },
};

/** The fields of `messungen` the row of a set and its blocks show, per category of the product. */
const GEZEIGT: Record<string, string[]> = {
  feuerstahl: [
    'bauart',
    'gesamtlaenge_cm',
    'nutzbare_stablaenge_cm',
    'nutzbare_grifflaenge_cm',
    'paracord_min_cm',
    'paracord_max_cm',
    'griffstrecke_min_cm',
    'griffstrecke_max_cm',
    'rundungsrest_cm',
    'durchmesser_mm',
    'durchmesser_herkunft',
    'loch_mm',
    'notiz',
    'notiz_en',
  ],
  striker: [
    'nutzbarer_griff_cm',
    'paracord_cm',
    'griff_gesamt_cm',
    'scharfe_kanten',
    'kantenlaenge_cm',
    'loch_mm',
    'notiz',
    'notiz_en',
  ],
  set: [
    'stab',
    'striker',
    'schnur_cm',
    'schnurmessung',
    'freie_laenge_cm',
    'striker_verlaengerung_annahme',
    'puffer_cm',
    'mindestschnur_cm',
    'notiz',
    'notiz_en',
  ],
};
/** Left out of the row and the blocks on purpose: shown in the sentences under the table, or never (spec). */
const NICHT_IN_BLOECKEN = ['tester', 'stand', 'loch_herkunft', 'volumen_cm3', 'herkunft_intern'];
/**
 * Left out of the blocks because the note of the set, which the blocks show, says the same in the operator's words: the
 * striker of the set is only a stand-in, not part of the delivery ("Ersatz-Striker", docs/glossar.md: a striker that
 * stands in for a rod without a striker of its own). The flag is for the set finder (docs/spec-daten.md).
 */
const IM_HINWEIS: Record<string, Record<Sprache, string>> = {
  striker_nicht_im_lieferumfang: { de: 'Ersatz-Striker', en: 'stand-in striker' },
};

/** A number as the page writes it, worked out without the helpers of the page: decimal comma or point, U+2212. */
function zahlSoll(wert: unknown, sprache: Sprache): string {
  if (wert === undefined) return LEER[sprache];
  const roh = String(wert);
  // Control: String() gives the format of the page only for these numbers (no exponent, no grouping, two decimals).
  expect(roh, 'a number of the files').toMatch(/^-?\d{1,3}(?:\.\d{1,2})?$/);
  return roh.replace(/^-/, '−').replace('.', sprache === 'de' ? ',' : '.');
}
/** A range "6 bis 7" / "6 to 7", or the one value when both ends are equal or only one is given. */
const spanneSoll = (von: unknown, bis: unknown, sprache: Sprache) =>
  von === undefined || bis === undefined || von === bis
    ? zahlSoll(von ?? bis, sprache)
    : `${zahlSoll(von, sprache)} ${WOERTER[sprache].bis} ${zahlSoll(bis, sprache)}`;
/** The usable share in whole percent, an exact half up, in whole numbers (the files have at most two decimals). */
function anteilSoll(nutzbar: unknown, gesamt: unknown): number | undefined {
  if (typeof nutzbar !== 'number' || typeof gesamt !== 'number' || gesamt <= 0 || nutzbar > gesamt) return undefined;
  const [n, g] = [Math.round(nutzbar * 100), Math.round(gesamt * 100)];
  return Math.floor((200 * n + g) / (2 * g));
}
/** Text of inline HTML as it reads: tags removed without a space, entities decoded, white space collapsed. */
const rein = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();

type Werte = Record<string, unknown>;
/** The id of a reference of a set (a string in the file, { id } through the schema). */
const kennung = (ref: unknown) => (typeof ref === 'string' ? ref : (ref as { id: string }).id);

/**
 * What the row of a set and its three blocks must show, from the data of the products alone: the texts of the row, the
 * units of its value cells (on the cell; for the usable length on its number), the blocks with title and lines
 * (label, text), the links in the blocks.
 */
function sollSatz(produkte: Produkt[], sid: string, sprache: Sprache) {
  const produkt = (id: string) => produkte.find((x) => x.id === id)!;
  const set = produkt(sid);
  const m = set.data.messungen as Werte;
  const stab = produkt(kennung(m.stab));
  const strk = produkt(kennung(m.striker));
  const s = stab.data.messungen as Werte;
  const k = strk.data.messungen as Werte;
  const w = WOERTER[sprache];
  const name = (p: Produkt) => (sprache === 'en' ? (p.data.name_en ?? p.data.name) : p.data.name);
  const z = (wert: unknown) => zahlSoll(wert, sprache);
  const wort = (liste: Record<string, string>, wert: unknown) =>
    wert === undefined ? LEER[sprache] : liste[wert as string];
  const L = (t: Tabelle, key: string) =>
    zeilenLabel(
      SPALTEN[t].find((x) => x.key === key)!,
      sprache,
    );
  const notiz = (x: Werte) => (sprache === 'de' ? x.notiz : x.notiz_en) as string | undefined;
  /** The note line: only with a text. */
  const hinweis = (t: Tabelle, ...teile: (string | undefined)[]) => {
    const satz = teile.filter(Boolean).join(' ');
    return satz ? [[L(t, 'hinweis'), satz]] : [];
  };
  const h = strk.data.herstellerangaben as Record<string, string | undefined>;
  const material = h.material ? w.material((sprache === 'de' ? h.material : h.material_en)!) : undefined;
  const anteil = anteilSoll(s.nutzbare_stablaenge_cm, s.gesamtlaenge_cm);
  const einheit = (wert: unknown, e: 'cm' | 'mm') => (wert === undefined ? null : e);
  return {
    zeile: [
      name(set),
      z(s.gesamtlaenge_cm),
      anteil === undefined ? z(s.nutzbare_stablaenge_cm) : `${z(s.nutzbare_stablaenge_cm)} ${anteil} %`,
      // A diameter from a photo and a free cord length that rests on an assumed striker extension carry a mark.
      [z(s.durchmesser_mm), s.durchmesser_mm !== undefined && s.durchmesser_herkunft === 'foto' ? w.foto : '']
        .filter(Boolean)
        .join(' '),
      z(k.nutzbarer_griff_cm),
      m.freie_laenge_cm === undefined && m.schnurmessung === 'keine-schnur'
        ? w.schnurmessung['keine-schnur']
        : [z(m.freie_laenge_cm), m.freie_laenge_cm !== undefined && m.striker_verlaengerung_annahme ? w.annahme : '']
            .filter(Boolean)
            .join(' '),
    ],
    einheiten: {
      zellen: [
        einheit(s.gesamtlaenge_cm, 'cm'),
        null,
        einheit(s.durchmesser_mm, 'mm'),
        einheit(k.nutzbarer_griff_cm, 'cm'),
        einheit(m.freie_laenge_cm, 'cm'),
      ],
      nutzbar: einheit(s.nutzbare_stablaenge_cm, 'cm'),
      anzahl: [
        s.gesamtlaenge_cm,
        s.nutzbare_stablaenge_cm,
        s.durchmesser_mm,
        k.nutzbarer_griff_cm,
        m.freie_laenge_cm,
      ].filter((x) => x !== undefined).length,
    },
    bloecke: [
      {
        titel: `${BLOCKTITEL[sprache].stab}: ${name(stab)}`,
        zeilen: [
          [L('staebe', 'bauart'), wort(w.bauart, s.bauart)],
          [L('staebe', 'gesamt'), z(s.gesamtlaenge_cm)],
          [L('staebe', 'stablaenge'), z(s.nutzbare_stablaenge_cm)],
          [L('staebe', 'anteil'), z(anteil)],
          [L('staebe', 'grifflaenge'), z(s.nutzbare_grifflaenge_cm)],
          [L('staebe', 'paracord'), spanneSoll(s.paracord_min_cm, s.paracord_max_cm, sprache)],
          [L('staebe', 'griffstrecke'), spanneSoll(s.griffstrecke_min_cm, s.griffstrecke_max_cm, sprache)],
          [L('staebe', 'rest'), z(s.rundungsrest_cm)],
          [L('staebe', 'durchmesser'), z(s.durchmesser_mm)],
          [L('staebe', 'herkunft'), wort(w.herkunft, s.durchmesser_herkunft)],
          [L('staebe', 'loch'), z(s.loch_mm)],
          ...hinweis('staebe', notiz(s)),
        ],
      },
      {
        titel: `${BLOCKTITEL[sprache].striker}: ${name(strk)}`,
        zeilen: [
          [L('striker', 'griff'), z(k.nutzbarer_griff_cm)],
          [L('striker', 'paracord'), z(k.paracord_cm)],
          [L('striker', 'gesamt'), z(k.griff_gesamt_cm)],
          [L('striker', 'kanten'), z(k.scharfe_kanten)],
          [L('striker', 'kantenlaenge'), z(k.kantenlaenge_cm)],
          [L('striker', 'loch'), z(k.loch_mm)],
          ...hinweis('striker', notiz(k), material),
        ],
      },
      {
        titel: BLOCKTITEL[sprache].schnur,
        zeilen: [
          [L('sets', 'schnur'), z(m.schnur_cm)],
          [L('sets', 'verlStriker'), z(k.paracord_cm)],
          // The rod extension of a range is its maximum ("Begriffe erklärt").
          [L('sets', 'verlStab'), z(s.paracord_max_cm)],
          [L('sets', 'frei'), z(m.freie_laenge_cm)],
          [L('sets', 'gesamt'), z(s.gesamtlaenge_cm)],
          [L('sets', 'puffer'), z(m.puffer_cm)],
          [L('sets', 'mindest'), z(m.mindestschnur_cm)],
          [L('sets', 'messung'), wort(w.schnurmessung, m.schnurmessung)],
          ...hinweis('sets', notiz(m)),
        ],
      },
    ],
    eignung: { titel: BLOCKTITEL[sprache].eignung, zeilen: eignungSoll(sprache, set.data) },
    links: material ? [h.quelle_url] : [],
  };
}

/** The same as the page shows it, for one row and its details row (satzzeilen). */
function istSatz(paar: ReturnType<typeof satzzeilen>['paare'][number]) {
  const werte = paar.zeile.zellen.slice(1);
  const wertSpan = (html: string) => tags(html, 'span').find((x) => x.class === 'mess-wert');
  const nutzbar = wertSpan(werte[1]?.html ?? '');
  const zeileHtml = paar.zeile.zellen.map((z) => `<${z.tag} ${Object.keys(z.attr).join(' ')}>${z.html}`).join('');
  return {
    zeile: paar.zeile.zellen.map((z) => z.text),
    einheiten: {
      // On the cell, or (the diameter and the free cord length, which may carry a mark) on the span of the value.
      zellen: werte.map(
        (z, i) => z.attr['data-einheit'] ?? (i === 1 ? null : (wertSpan(z.html)?.['data-einheit'] ?? null)),
      ),
      nutzbar: nutzbar?.['data-einheit'] ?? null,
      anzahl: [...zeileHtml.matchAll(/data-einheit\b/g)].length,
    },
    bloecke: paar.bloecke.map((b) => ({ titel: b.titel, zeilen: b.reihen.map((r) => [r.label, rein(r.html)]) })),
    eignung: paar.eignung && {
      titel: paar.eignung.titel,
      zeilen: paar.eignung.reihen.map((r) => [r.label, rein(r.html)]),
    },
    links: tags(paar.details.zellen[0]?.html ?? '', 'a').map((a) => a.href),
  };
}

describe.each(SPRACHEN)('every value of every rod, striker and set in its place (%s)', (sprache) => {
  it('shows every value in the row of its set and in the right block of "Alle Maße", for every set that has the product', async () => {
    const produkte = produkteAusDateien();
    // Every field of the files is shown by the row or the blocks, or left out on purpose.
    for (const p of produkte.filter((x) => x.data.messungen)) {
      const m = roh(`${p.id}.json`).messungen as Record<string, unknown>;
      const felder = Object.keys(m);
      expect(
        felder.filter(
          (f) => !GEZEIGT[p.data.kategorie].includes(f) && !NICHT_IN_BLOECKEN.includes(f) && !(f in IM_HINWEIS),
        ),
        `${p.id}: fields neither shown nor left out on purpose`,
      ).toEqual([]);
      // A field the note says: the shown note of the set has its words (the note in the language of the page).
      for (const f of felder.filter((x) => x in IM_HINWEIS && m[x] === true))
        expect(String(m[sprache === 'de' ? 'notiz' : 'notiz_en'] ?? ''), `${p.id}: ${f} in the note`).toContain(
          IM_HINWEIS[f][sprache],
        );
    }
    const tab = satzzeilen(messteil(await rendern(sprache)));
    expect(tab.paare.map((x) => x.zeile.attr.id).sort(), 'sets').toEqual([...IDS.sets]);
    for (const paar of tab.paare) {
      const sid = paar.zeile.attr.id;
      expect(istSatz(paar), sid).toEqual(sollSatz(produkte, sid, sprache));
    }
    // Every rod and striker is the block of at least one set (the sets of the files name them all).
    const genannt = (feld: 'stab' | 'striker') => new Set(IDS.sets.map((sid) => SETS[sid][feld]));
    expect([...genannt('stab')].sort(), 'rods in a set').toEqual([...IDS.staebe]);
    expect([...genannt('striker')].sort(), 'strikers in a set').toEqual([...IDS.striker]);
    // The two Bushmen sets share rod and striker: the same blocks in both, the cord their own.
    const [abWerk, optimiert] = ['set-bushmen-hardy-xl-ab-werk', 'set-bushmen-hardy-xl-optimiert'].map(
      (sid) => istSatz(tab.paare.find((x) => x.zeile.attr.id === sid)!).bloecke,
    );
    expect([SETS['set-bushmen-hardy-xl-ab-werk'].stab, SETS['set-bushmen-hardy-xl-optimiert'].stab]).toEqual([
      'stab-bushmen-hardy-xl',
      'stab-bushmen-hardy-xl',
    ]);
    expect(optimiert[0], 'the rod of both Bushmen sets').toEqual(abWerk[0]);
    expect(optimiert[1], 'the striker of both Bushmen sets').toEqual(abWerk[1]);
    expect(optimiert[2], 'the cord of each Bushmen set (control)').not.toEqual(abWerk[2]);
    // No unit in a short column name of the stacked view: the unit follows the value there.
    expect(
      tab.paare
        .flatMap((x) => x.zeile.zellen.map((z) => z.attr['data-label'] ?? ''))
        .filter((l) => /\((?:cm|mm)\)/.test(l)),
    ).toEqual([]);
  });

  it('with changed data: empty values without unit, share or bar; the manufacturer sentence alone as a note; no line without a note', async () => {
    const produkte = produkteAusDateien();
    const m = (id: string) => produkte.find((x) => x.id === id)!.data.messungen as Werte;
    for (const f of ['gesamtlaenge_cm', 'durchmesser_mm', 'durchmesser_herkunft'])
      delete m('stab-light-my-fire-army')[f];
    delete m('stab-exotac-polystriker-xl').bauart;
    delete m('striker-newaner-xxl').nutzbarer_griff_cm;
    delete m('set-newaner-xxl').freie_laenge_cm;
    for (const id of ['striker-sharpal-129n', 'stab-oedland-xxl-20-cm']) {
      delete m(id).notiz;
      delete m(id).notiz_en;
    }
    stand.produkte = produkte;
    const tab = satzzeilen(messteil(await rendern(sprache)));
    for (const paar of tab.paare) {
      const sid = paar.zeile.attr.id;
      expect(istSatz(paar), sid).toEqual(sollSatz(produkte, sid, sprache));
    }
    // Controls: the changes reached the page.
    const zeile = (sid: string) => tab.paare.find((x) => x.zeile.attr.id === sid)!;
    expect(
      zeile('set-light-my-fire-army')
        .zeile.zellen.map((z) => z.text)
        .slice(1, 4),
    ).toEqual([LEER[sprache], sprache === 'de' ? '5,6' : '5.6', LEER[sprache]]);
    expect(balken(zeile('set-light-my-fire-army').zeile.zellen[ANTEIL]).svg, 'bar without overall length').toEqual([]);
    expect(
      zeile('set-newaner-xxl')
        .zeile.zellen.slice(4)
        .map((z) => [z.text, z.attr['data-einheit']]),
    ).toEqual([
      [LEER[sprache], undefined],
      [LEER[sprache], undefined],
    ]);
    expect(rein(zeile('set-silent-bushcraft-xxxl-sharpal-129n').bloecke[1].reihen.at(-1)!.html)).toBe(
      WOERTER[sprache].material(sprache === 'de' ? 'Wolframkarbid' : 'tungsten carbide'),
    );
  });
});

describe.each(SPRACHEN)('the block "Eignung" / "Suitability" with changed ratings (%s)', (sprache) => {
  it('shows each of ja, eingeschraenkt, nein and ungeprueft for both ratings as the file has it, whatever the rule would give', async () => {
    const produkte = produkteAusDateien();
    const setzen = (id: string, kinderfreundlich: Stufe, linkshaender: Stufe) => {
      const p = produkte.find((x) => x.id === id);
      expect(p?.data.messungen, `${id}: measured set`).toBeDefined();
      Object.assign(p!.data, { kinderfreundlich, linkshaender });
    };
    // The Light My Fire Army has a short rod: its "ja" comes from the file, not from the rule.
    setzen('set-light-my-fire-army', 'ja', 'ungeprueft');
    setzen('set-ember-rock-xxl', 'eingeschraenkt', 'nein');
    setzen('set-newaner-xxl', 'nein', 'eingeschraenkt');
    setzen('set-forest-fundamentals-beast-8-zoll', 'ungeprueft', 'ja');
    stand.produkte = produkte;
    const tab = satzzeilen(messteil(await rendern(sprache)));
    const eignung = (sid: string) =>
      tab.paare.find((x) => x.zeile.attr.id === sid)!.eignung?.reihen.map((r) => [r.label, r.text]);
    const e = EIGNUNG[sprache];
    expect(eignung('set-light-my-fire-army')).toEqual([
      [e.kinder, e.werte.kinder.ja],
      [e.links, e.werte.links.ungeprueft],
    ]);
    expect(eignung('set-ember-rock-xxl')).toEqual([
      [e.kinder, e.werte.kinder.eingeschraenkt],
      [e.links, e.werte.links.nein],
    ]);
    expect(eignung('set-newaner-xxl')).toEqual([
      [e.kinder, e.werte.kinder.nein],
      [e.links, e.werte.links.eingeschraenkt],
    ]);
    expect(eignung('set-forest-fundamentals-beast-8-zoll')).toEqual([
      [e.kinder, e.werte.kinder.ungeprueft],
      [e.links, e.werte.links.ja],
    ]);
    // every other row as its file has it, every block of every row in its place
    for (const paar of tab.paare)
      expect(istSatz(paar), paar.zeile.attr.id).toEqual(sollSatz(produkte, paar.zeile.attr.id, sprache));
    // no rating text outside the block of the ratings, and none in the row of the set
    for (const paar of tab.paare) {
      const ausserhalb = [paar.zeile, ...paar.bloecke]
        .map((x) =>
          'zellen' in x
            ? x.zellen.map((z) => z.text).join(' ')
            : x.titel + ' ' + x.reihen.map((r) => r.label + ' ' + r.text).join(' '),
        )
        .join(' ');
      expect(ausserhalb, paar.zeile.attr.id).not.toContain(e.kinder);
      expect(ausserhalb, paar.zeile.attr.id).not.toContain(e.werte.kinder.ja);
    }
  });
});

describe('a rod or striker with measurements that is in no set', () => {
  /** A copy of a product under another id (with its measurements, so in no set). */
  const kopie = (liste: Produkt[], id: string, neu: string) =>
    ({ ...structuredClone(liste.find((x) => x.id === id)!), id: neu }) as Produkt;
  const FAELLE: [string, (liste: Produkt[]) => Produkt[], RegExp][] = [
    ['an extra rod', (l) => [...l, kopie(l, 'stab-light-my-fire-army', 'stab-ohne-set')], /Product stab-ohne-set: /],
    [
      'an extra striker',
      (l) => [...l, kopie(l, 'striker-light-my-fire-army', 'striker-ohne-set')],
      /Product striker-ohne-set: /,
    ],
    [
      'the rod and striker of a removed set',
      (l) => l.filter((x) => x.id !== 'set-newaner-xxl'),
      /Product (?:stab-newaner-xxl-ohne-holzgriff|striker-newaner-xxl): /,
    ],
  ];
  const komponente = (liste: Produkt[], sprache: Sprache) =>
    container.renderToString(Messdaten, { props: { produkte: liste, sprache } });

  describe.each(SPRACHEN)('%s', (sprache) => {
    it.each(FAELLE)('stops the build: %s', async (_fall, aendern, produkt) => {
      const liste = aendern(produkteAusDateien());
      const meldung = new RegExp(`${produkt.source}rod or striker with measurements that is in no set`);
      await expect(komponente(liste, sprache), 'component').rejects.toThrow(meldung);
      stand.produkte = liste;
      await expect(rendern(sprache), 'page').rejects.toThrow(meldung);
    });

    it('does not stop for a rod without measurements, or for a removed set whose rod and striker are in another set (control)', async () => {
      const ohne = kopie(produkteAusDateien(), 'stab-light-my-fire-army', 'stab-ohne-messungen');
      delete (ohne.data as { messungen?: unknown }).messungen;
      stand.produkte = [...produkteAusDateien().filter((x) => x.id !== 'set-bushmen-hardy-xl-optimiert'), ohne];
      const tab = satzzeilen(messteil(await rendern(sprache)));
      expect(tab.paare.map((x) => x.zeile.attr.id)).not.toContain('set-bushmen-hardy-xl-optimiert');
      expect(tab.paare).toHaveLength(IDS.sets.length - 1);
    });
  });
});

/**
 * Buffer and minimum cord in "Begriffe erklärt" (approved outline of 17 December 2026, item 8): the German explanations
 * written out (formula, the sideways position of the striker hand, the rod extension counted twice, buffer = cord minus
 * minimum cord), and the two sentences the hint box below the table says, which "Begriffe erklärt" no longer repeats, in
 * both languages as they stood before (the English ones only to check they are gone).
 */
const PUFFER_BEGRIFFE = {
  puffer: {
    de: 'freie Schnurlänge minus Stab gesamt minus Stab-Verlängerung, also minus die Strecke vom Schnuraustritt an der Hand bis zur Stabspitze. Die seitliche Lage der Strikerhand ist nicht berücksichtigt.',
    weg: {
      de: 'Negativ heißt: Die freie Schnur reicht rechnerisch nicht bis zur Spitze.',
      en: 'Negative means that the free cord does not reach the tip on paper.',
    },
  },
  mindest: {
    de: 'Striker-Verlängerung plus zweimal Stab-Verlängerung plus Stab gesamt. Die Stab-Verlängerung zählt doppelt: Sie liegt in der Hand, und die Schnur tritt erst am Kleinfinger-Ende aus. Der Puffer ist Schnur minus Mindestschnur.',
    weg: {
      de: 'So lang muss die Schnur (einfach) rechnerisch mindestens sein.',
      en: 'This is the minimum length the cord (single length) must have, on paper.',
    },
  },
} as const;
/** The hint box on buffer and minimum cord below the table, unchanged and shown (outline item 7): its four sentences. */
const PUFFER_KASTEN: Record<Sprache, string> = {
  de: 'Puffer und Mindestschnur sind berechnet und noch nicht in der Praxis geprüft. Der Puffer sagt, wie viel Schnur rechnerisch über die Stabspitze hinaus bleibt. Ist er negativ, reicht die freie Schnur rechnerisch nicht bis zur Spitze. Die Mindestschnur ist die Länge, die die Schnur rechnerisch mindestens haben muss.',
  en: 'Buffer and minimum cord length are calculated and have not yet been checked in practice. The buffer shows how much cord is left beyond the tip of the rod, on paper. If it is negative, the free cord does not reach the tip on paper. The minimum cord length is the minimum length the cord must have, on paper.',
};
/** The sentences of a text (split after . ! ? before a space). */
const saetze = (t: string) => t.split(/(?<=[.!?])\s+/);

/** The terms of "Begriffe erklärt": those of the three old tables, the paracord extension of rod and striker in one. */
const BEGRIFFE = {
  de: [
    'Nutzbare Stablänge',
    'Nutzbare Grifflänge',
    'Paracordverlängerung',
    'Griffstrecke (berechnet)',
    'Rundungsrest (berechnet)',
    'Anteil nutzbar (berechnet)',
    'Griff gesamt (berechnet)',
    'Schnur',
    'Striker-Verlängerung',
    'Stab-Verlängerung',
    'Freie Schnurlänge (berechnet)',
    'Stab gesamt',
    'Puffer (berechnet, nicht in der Praxis geprüft)',
    'Mindestschnur (berechnet, nicht in der Praxis geprüft)',
    'Schnurmessung',
  ],
  en: [
    'Usable rod length',
    'Usable handle length',
    'Paracord extension',
    'Handle length with extension (calculated)',
    'Rounding difference (calculated)',
    'Usable share (calculated)',
    'Total handle length (calculated)',
    'Cord',
    'Striker extension',
    'Rod extension',
    'Free cord length (calculated)',
    'Overall rod length',
    'Buffer (calculated, not yet checked in practice)',
    'Minimum cord length (calculated, not yet checked in practice)',
    'Cord measurement',
  ],
} as const;

describe.each(SPRACHEN)('terms, hint box and notes of the table (%s)', (sprache) => {
  const fall = FALL[sprache];

  it('explains every term in "Begriffe erklärt", closed as delivered, below the table and the hint box; box and dates outside every collapsible block', async () => {
    const teil = messteil(await rendern(sprache));
    const begriffe = element(teil, /<details\b[^>]*\bmess-begriffe\b[^>]*>/);
    // Closed: no open attribute, nothing but the class.
    expect(attribute(begriffe)).toEqual({ class: 'mess-aufklapp mess-begriffe' });
    expect(text(element(begriffe, /<summary\b[^>]*>/))).toBe(sprache === 'de' ? 'Begriffe erklärt' : 'Terms explained');
    const eintraege = [...begriffe.matchAll(/<li\b[^>]*>\s*<strong>([\s\S]*?)<\/strong>([\s\S]*?)<\/li>/g)].map(
      ([, kopf, rest]) => ({ begriff: text(kopf).replace(/:$/, ''), erklaerung: text(rest) }),
    );
    expect(
      eintraege.map((e) => e.begriff),
      'terms',
    ).toEqual([...BEGRIFFE[sprache]]);
    expect([...begriffe.matchAll(/<li\b/g)], 'list items').toHaveLength(BEGRIFFE[sprache].length);
    expect(
      eintraege.filter((e) => e.erklaerung.split(' ').length < 5).map((e) => e.begriff),
      'terms without an explanation',
    ).toEqual([]);
    // Every calculated value of the row and the blocks has its term, with the same mark.
    const berechnet = TABELLEN.flatMap((t) => SPALTEN[t].filter((s) => s.mark)).map(
      (s) => `${s[sprache].replace(/ \((?:cm|mm|%)\)$/, '')} (${s.mark![sprache]})`,
    );
    expect(berechnet).toHaveLength(7);
    expect(berechnet.filter((b) => !eintraege.some((e) => e.begriff === b))).toEqual([]);
    // The paracord extension of the striker kept its explanation in the one term for both.
    expect(eintraege.find((e) => e.begriff === BEGRIFFE[sprache][2])!.erklaerung).toMatch(
      sprache === 'de' ? /Am Striker ist es das Stück Paracord/ : /At the striker it is the piece of paracord/,
    );
    // Order: table, hint box, terms, dates. Box and dates are outside every collapsible block (shown as delivered).
    const stelle = (muster: RegExp) => teil.search(muster);
    const reihenfolge = [/<\/table>/, /class="box box-hinweis"/, /\bmess-begriffe\b/, /<p class="klein">/].map(stelle);
    expect(reihenfolge.every((i) => i > 0)).toBe(true);
    expect(
      [...reihenfolge].sort((a, b) => a - b),
      'order of table, box, terms, dates',
    ).toEqual(reihenfolge);
    expect([...teil.matchAll(/<details\b/g)], 'collapsible blocks').toHaveLength(IDS.sets.length + 1);
    const ausserhalb = text(teil.replace(/<details\b[\s\S]*?<\/details>/g, ' '));
    expect(ausserhalb).toContain(fall.hinweisPuffer);
    for (const satz of fall.datenstand) expect(ausserhalb).toContain(satz);
    // The hint box on buffer and minimum cord: its four sentences, shown (outside every collapsible block).
    const kasten = text(element(teil, /<div\b[^>]*class="box box-hinweis"[^>]*>/));
    expect(kasten).toBe(PUFFER_KASTEN[sprache]);
    expect(saetze(kasten), 'sentences of the hint box').toHaveLength(4);
    // Buffer and minimum cord in "Begriffe erklärt": the two sentences of the box are not repeated; the rest stays (in
    // German written out; in English as many sentences as in German).
    for (const [name, begriff] of [
      ['puffer', BEGRIFFE[sprache][12]],
      ['mindest', BEGRIFFE[sprache][13]],
    ] as const) {
      const erklaerung = eintraege.find((e) => e.begriff === begriff)!.erklaerung;
      const soll = PUFFER_BEGRIFFE[name];
      expect(erklaerung, `${begriff}: the sentence of the box`).not.toContain(soll.weg[sprache]);
      if (sprache === 'de') expect(erklaerung, begriff).toBe(soll.de);
      else expect(saetze(erklaerung), `${begriff}: sentences`).toHaveLength(saetze(soll.de).length);
    }
  });

  it('writes no "kein Hinweis" or "none" anywhere and no empty line in the blocks', async () => {
    const html = await rendern(sprache);
    const seite = text(html.replace(/<script\b[\s\S]*?<\/script>/g, ' '));
    expect(seite.match(/\bkein(?:e|en)? Hinweis\b/i), 'kein Hinweis').toBeNull();
    expect(seite.match(/\bnone\b/i), 'none').toBeNull();
    const tab = satzzeilen(messteil(html));
    // Control: there are blocks with a note line and blocks without one.
    const hinweise = tab.paare.flatMap((x) =>
      x.bloecke.map((b) => b.reihen.some((r) => r.label === SPALTEN.sets.at(-1)![sprache])),
    );
    expect(new Set(hinweise)).toEqual(new Set([true, false]));
    expect(
      tab.paare.flatMap((x) =>
        x.bloecke.flatMap((b) =>
          b.reihen.filter((r) => !rein(r.html) || !r.label).map((r) => `${x.zeile.attr.id}: ${r.label}`),
        ),
      ),
      'empty lines',
    ).toEqual([]);
    // Every term of a block has its value: as many dt as dd.
    for (const x of tab.paare) {
      const html = x.details.zellen[0].html;
      expect([...html.matchAll(/<dt\b/g)].length, x.zeile.attr.id).toBe([...html.matchAll(/<dd\b/g)].length);
      expect([...html.matchAll(/<dt\b/g)].length, x.zeile.attr.id).toBe(x.alle.flatMap((b) => b.reihen).length);
    }
  });
});

// --- Marks in the row, old anchors, headers, headings, the sentences on the data (review of 11 December 2026) -------
//
// - The marks of a value that rests on something else: "aus Foto" / "from photo" after the rod diameter of a set whose
//   rod has a diameter measured from a photo, "Annahme" / "assumption" after the free cord length of a set whose
//   striker extension is an assumption (striker_verlaengerung_annahme), in no other cell and nowhere else in the table;
//   after the value (outside the span that carries the unit of the stacked view), one space between them. In the real
//   data: four sets with a rod from a photo, the Ours Furtif set with the assumption (a fixed list, checked against the
//   product files). With changed data: a rod no longer from a photo, a rod from a photo without a diameter, a rod of
//   two sets from a photo (both), the flag false, absent, on another set, on a set without free cord length or without
//   a cord. The schema takes the flag for a set only, as true or false. In the browser (stacked and wide view,
//   accessible names): tests/e2e/messdaten.spec.ts.
// - Old anchors: every id of the comparison pages on main at c1b0ad1 (the last build with the tables of rods, strikers
//   and sets) is on the page exactly once, and no id is there twice. The ids of the two tables that are gone are empty
//   spans in the section of the table, before its heading, and so are the ids of their captions; each rod and striker
//   id an empty span in the row header of one set that has that rod or striker, its own set (Messdaten.astro, heimat):
//   first the set whose id is the product id with "set-" instead of "stab-" / "striker-", then the first set in the
//   order of the table whose rod and striker have the same name, else the first set in the order of the table. Pinned
//   for every rod and striker of the real data (the Wildo striker on the Wildo set, not on the Ours Furtif set before
//   it; the Bushmen rod on "ab Werk"; the Sharpal on the Silent Bushcraft set) and with added sets that tell the three
//   steps apart, the order of the table (by name) apart from the order of the ids.
// - headers: the details cell of each set names the row header of its own set row, an existing th of the table.
// - Headings: one h1, then no level skipped; in the part of the table the h3 of the table, the three block titles of
//   every set and "Begriffe erklärt" as h4, the latter in the summary of its details element.
// - The sentences on the dates: each sentence with a date starts with its group ("Datenstand Stäbe:", "Rod data as
//   of:" ...), none with a bare "Datenstand:" / "Data as of:"; the hole diameters of rods and strikers in one sentence,
//   once on the page, the last one under the table; with changed data too.

type Marke = 'foto' | 'annahme';
/** Column of the rod diameter and of the free cord length in a set row (the row header is column 0). */
const SPALTE_DURCHMESSER = 3;
const SPALTE_FREI = 5;
/** The marks of the real data: [set, column, mark]. */
const MARKEN_ECHT: [string, number, Marke][] = [
  ['set-ember-rock-xxl', SPALTE_DURCHMESSER, 'foto'],
  ['set-newaner-xxl', SPALTE_DURCHMESSER, 'foto'],
  ['set-oedland-xxl-20-cm', SPALTE_DURCHMESSER, 'foto'],
  ['set-ours-furtif-xl-wildo-striker', SPALTE_FREI, 'annahme'],
  ['set-silent-bushcraft-xxxl-sharpal-129n', SPALTE_DURCHMESSER, 'foto'],
];
/** A mark of a cell, as the page writes it (class and text). */
const MARKE = /<span\b[^>]*class="[^"]*\bmess-marke\b[^"]*"[^>]*>([\s\S]*?)<\/span>/g;
/** The marks of the value cells of the set rows: [set, column, text], sorted by set and column. */
const marken = (teil: string) =>
  satzzeilen(teil)
    .paare.flatMap((x) =>
      x.zeile.zellen.flatMap((z, j) =>
        [...z.html.matchAll(MARKE)].map((m): [string, number, string] => [x.zeile.attr.id, j, text(m[1])]),
      ),
    )
    .sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]);
/** The expected marks in the words of the language. */
const markenText = (liste: [string, number, Marke][], sprache: Sprache) =>
  liste.map(([sid, j, w]): [string, number, string] => [sid, j, WOERTER[sprache][w]]);

describe('schema: the assumption of the striker extension', () => {
  it('takes it for a set as true or false, refuses it for a rod or a striker and as text', () => {
    expect(fehler(mit(SET, { striker_verlaengerung_annahme: true }))).toEqual([]);
    expect(fehler(mit(SET, { striker_verlaengerung_annahme: false }))).toEqual([]);
    for (const basis of [STAB, STRIKER])
      expect(fehler(mit(basis, { striker_verlaengerung_annahme: true })), basis.name).toEqual([
        expect.stringMatching(/^messungen\.striker_verlaengerung_annahme: .*does not belong/),
      ]);
    expect(fehler(mit(SET, { striker_verlaengerung_annahme: 'ja' }))).toEqual([
      expect.stringMatching(/^messungen\.striker_verlaengerung_annahme: /),
    ]);
  });
});

describe.each(SPRACHEN)('marks "aus Foto" and "Annahme" in the rows of the sets (%s)', (sprache) => {
  const komponente = (liste: Produkt[]) => container.renderToString(Messdaten, { props: { produkte: liste, sprache } });

  it('marks exactly the diameters from a photo and the free cord length on an assumption, after the value, one space between', async () => {
    // Control: the fixed list is what the product files say (a rod with a diameter from a photo; the flag of a set
    // with a free cord length).
    const ausDaten = IDS.sets.flatMap((sid): [string, number, Marke][] => {
      const m = roh(`${sid}.json`).messungen as Record<string, unknown>;
      const s = roh(`${m.stab}.json`).messungen as Record<string, unknown>;
      return [
        ...(s.durchmesser_mm !== undefined && s.durchmesser_herkunft === 'foto'
          ? [[sid, SPALTE_DURCHMESSER, 'foto'] as [string, number, Marke]]
          : []),
        ...(m.freie_laenge_cm !== undefined && m.striker_verlaengerung_annahme === true
          ? [[sid, SPALTE_FREI, 'annahme'] as [string, number, Marke]]
          : []),
      ];
    });
    expect(ausDaten, 'the list against the product files').toEqual(MARKEN_ECHT);

    const teil = messteil(await rendern(sprache));
    expect(marken(teil)).toEqual(markenText(MARKEN_ECHT, sprache));
    // No mark anywhere else in the part of the table (blocks, terms, sentences).
    expect([...teil.matchAll(/\bmess-marke\b/g)], 'marks in the part of the table').toHaveLength(MARKEN_ECHT.length);
    // A marked cell: the value in its span (which carries the unit of the stacked view), one space, the mark.
    const tab = satzzeilen(teil);
    for (const [sid, j, w] of MARKEN_ECHT) {
      const zelle = tab.paare.find((x) => x.zeile.attr.id === sid)!.zeile.zellen[j];
      const m =
        /^<span class="mess-wert"([^>]*)>([^<]*)<\/span>( )<span class="klein mess-marke">([^<]*)<\/span>$/.exec(
          zelle.html.trim(),
        );
      expect(m, `${sid} ${j}: ${zelle.html}`).not.toBeNull();
      expect(attribute(`<span${m![1]}>`)['data-einheit'], `${sid} ${j}: unit on the value`).toBe(
        j === SPALTE_DURCHMESSER ? 'mm' : 'cm',
      );
      expect(rein(zelle.html), `${sid} ${j}`).toBe(`${m![2]} ${WOERTER[sprache][w]}`);
    }
  });

  /** The cells of the changed data, with their text without a mark: [set, column, German, English]. */
  type Kontrolle = [string, number, string, string];
  const FAELLE: {
    fall: string;
    aendern: (m: (id: string) => Werte) => void;
    soll: [string, number, Marke][];
    ohne: Kontrolle[];
  }[] = [
    {
      fall: 'a rod no longer from a photo, a rod from a photo without a diameter, a rod of two sets from a photo, the flag false, on another set, on a set without free cord length or without a cord',
      aendern: (m) => {
        m('stab-ember-rock-xxl').durchmesser_herkunft = 'eigene-messung';
        delete m('stab-newaner-xxl-ohne-holzgriff').durchmesser_mm;
        m('stab-bushmen-hardy-xl').durchmesser_herkunft = 'foto';
        m('set-ours-furtif-xl-wildo-striker').striker_verlaengerung_annahme = false;
        m('set-wildo-fire-flash-pro-large').striker_verlaengerung_annahme = true;
        m('set-lebe-die-wildnis-xxl').striker_verlaengerung_annahme = true;
        delete m('set-lebe-die-wildnis-xxl').freie_laenge_cm;
        m('set-silent-bushcraft-xxxl-sharpal-129n').striker_verlaengerung_annahme = true;
      },
      soll: [
        ['set-bushmen-hardy-xl-ab-werk', SPALTE_DURCHMESSER, 'foto'],
        ['set-bushmen-hardy-xl-optimiert', SPALTE_DURCHMESSER, 'foto'],
        ['set-oedland-xxl-20-cm', SPALTE_DURCHMESSER, 'foto'],
        ['set-silent-bushcraft-xxxl-sharpal-129n', SPALTE_DURCHMESSER, 'foto'],
        ['set-wildo-fire-flash-pro-large', SPALTE_FREI, 'annahme'],
      ],
      ohne: [
        ['set-ember-rock-xxl', SPALTE_DURCHMESSER, '12,79', '12.79'],
        ['set-newaner-xxl', SPALTE_DURCHMESSER, LEER.de, LEER.en],
        ['set-ours-furtif-xl-wildo-striker', SPALTE_FREI, '36', '36'],
        ['set-lebe-die-wildnis-xxl', SPALTE_FREI, LEER.de, LEER.en],
        ['set-silent-bushcraft-xxxl-sharpal-129n', SPALTE_FREI, 'keine Schnur', 'no cord'],
      ],
    },
    {
      fall: 'the flag absent',
      aendern: (m) => {
        delete m('set-ours-furtif-xl-wildo-striker').striker_verlaengerung_annahme;
      },
      soll: MARKEN_ECHT.filter(([, , w]) => w === 'foto'),
      ohne: [['set-ours-furtif-xl-wildo-striker', SPALTE_FREI, '36', '36']],
    },
  ];

  it.each(FAELLE)('with changed data: $fall', async ({ aendern, soll, ohne }) => {
    const liste = produkteAusDateien();
    aendern((id) => liste.find((x) => x.id === id)!.data.messungen as Werte);
    const html = await komponente(liste);
    expect(marken(html)).toEqual(markenText(soll, sprache));
    // Controls: the changed cells show their value or the text for no value, and nothing else.
    const paare = satzzeilen(html).paare;
    expect(ohne.map(([sid, j]) => [sid, j, paare.find((x) => x.zeile.attr.id === sid)!.zeile.zellen[j].text])).toEqual(
      ohne.map(([sid, j, de, en]) => [sid, j, sprache === 'de' ? de : en]),
    );
  });
});

/**
 * The ids of the comparison pages on main at c1b0ad1 (its build of 11 December 2026), the last with the tables of rods,
 * strikers and sets: page, sections, the three tables and the rows of 12 rods, 11 strikers and 13 sets (the ids of
 * IDS, the same then). Links and bookmarks may point at any of them. The ids of the two captions of the tables that are
 * gone: ALTE_CAPTIONS. Not kept: md-tabelle-1, the region of the table "Messgrößen auf einen Blick" / "Measurements at a
 * glance" in the section "So teste ich", which left the comparison page with the table (approved outline of
 * 17 December 2026, item 10; the table stays on the test method page): WEGGEFALLENE_IDS.
 */
const ALTE_IDS: Record<Sprache, string[]> = {
  de: [
    'hauptmenue',
    'inhalt',
    'produkte',
    'rechner',
    'rechner-alter',
    'rechner-lebensdauer',
    'rechner-titel',
    'so-testen-wir',
    'staebe',
    'striker',
    'sets',
    'sets-caption',
    ...IDS.staebe,
    ...IDS.striker,
    ...IDS.sets,
  ],
  en: [
    'hauptmenue',
    'inhalt',
    'products',
    'calculators',
    'calculators-title',
    'rechner-alter',
    'rechner-lebensdauer',
    'how-i-test',
    'rods',
    'strikers',
    'sets',
    'sets-caption',
    ...IDS.staebe,
    ...IDS.striker,
    ...IDS.sets,
  ],
};
/** Ids of the page on main at c1b0ad1 that are gone on purpose (see ALTE_IDS). */
const WEGGEFALLENE_IDS = ['md-tabelle-1'];
/** The ids of the two tables that are gone (their sections). */
const ALTE_ABSCHNITTE: Record<Sprache, string[]> = { de: ['staebe', 'striker'], en: ['rods', 'strikers'] };
/** The ids of the captions of those two tables on main at c1b0ad1. */
const ALTE_CAPTIONS: Record<Sprache, string[]> = {
  de: ['staebe-caption', 'striker-caption'],
  en: ['rods-caption', 'strikers-caption'],
};
/**
 * The set whose row header carries the old row id of each rod and striker of the real data: its own set. The Bushmen
 * rod and striker are in two sets (both the original pair): "ab Werk", first in the table; the Wildo striker is in the
 * Wildo set and the Ours Furtif set (first in the table): the Wildo set, whose id matches.
 */
const HEIMAT: Record<string, string> = {
  'stab-bushmen-hardy-xl': 'set-bushmen-hardy-xl-ab-werk',
  'stab-ember-rock-xxl': 'set-ember-rock-xxl',
  'stab-exotac-polystriker-xl': 'set-exotac-polystriker-xl',
  'stab-forest-fundamentals-beast-8-zoll': 'set-forest-fundamentals-beast-8-zoll',
  'stab-lebe-die-wildnis-xxl': 'set-lebe-die-wildnis-xxl',
  'stab-light-my-fire-army': 'set-light-my-fire-army',
  'stab-newaner-xxl-ohne-holzgriff': 'set-newaner-xxl',
  'stab-oedland-xxl-20-cm': 'set-oedland-xxl-20-cm',
  'stab-ours-furtif-xl': 'set-ours-furtif-xl-wildo-striker',
  'stab-outdoor-ninja-the-legend-xxxl': 'set-outdoor-ninja-the-legend-xxxl',
  'stab-silent-bushcraft-xxxl': 'set-silent-bushcraft-xxxl-sharpal-129n',
  'stab-wildo-fire-flash-pro-large': 'set-wildo-fire-flash-pro-large',
  'striker-bushmen-hardy-xl': 'set-bushmen-hardy-xl-ab-werk',
  'striker-ember-rock-xxl': 'set-ember-rock-xxl',
  'striker-exotac-polystriker-xl': 'set-exotac-polystriker-xl',
  'striker-forest-fundamentals-beast-8-zoll': 'set-forest-fundamentals-beast-8-zoll',
  'striker-lebe-die-wildnis-xxl': 'set-lebe-die-wildnis-xxl',
  'striker-light-my-fire-army': 'set-light-my-fire-army',
  'striker-newaner-xxl': 'set-newaner-xxl',
  'striker-oedland-xxl-20-cm': 'set-oedland-xxl-20-cm',
  'striker-outdoor-ninja-the-legend-xxxl': 'set-outdoor-ninja-the-legend-xxxl',
  'striker-sharpal-129n': 'set-silent-bushcraft-xxxl-sharpal-129n',
  'striker-wildo-fire-flash-pro-large': 'set-wildo-fire-flash-pro-large',
};
/** The set rows whose row header carries the empty anchor with an id. */
const ankerIn = (html: string, id: string) =>
  satzzeilen(html)
    .paare.filter((x) => x.zeile.zellen[0].tag === 'th' && x.zeile.zellen[0].html.includes(`<span id="${id}"></span>`))
    .map((x) => x.zeile.attr.id);
/** Every id of a page in order, scripts left out. */
const alleIds = (html: string) =>
  [...html.replace(/<script\b[\s\S]*?<\/script>/g, '').matchAll(/<[a-z][a-z0-9-]*\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)]
    .map((m) => /(?:^|\s)id="([^"]*)"/.exec(m[1])?.[1])
    .filter((id): id is string => id !== undefined);
/** The headings of a piece of HTML in order: level, class, text. */
const ueberschriftenVon = (html: string) =>
  [...html.replace(/<script\b[\s\S]*?<\/script>/g, '').matchAll(/<h([1-6])\b([^>]*)>([\s\S]*?)<\/h\1>/g)].map((m) => ({
    stufe: Number(m[1]),
    klasse: attribute(`<h${m[1]}${m[2]}>`).class ?? '',
    text: text(m[3]),
  }));

describe.each(SPRACHEN)('old anchors, headers and headings of the comparison page (%s)', (sprache) => {
  it('keeps every id of the page on main at c1b0ad1 exactly once; no id twice; the old ids where they lead to the table', async () => {
    const html = await rendern(sprache);
    const ids = alleIds(html);
    expect(ids.length, 'ids on the page (control)').toBeGreaterThan(ALTE_IDS[sprache].length);
    const anzahl = (id: string) => ids.filter((x) => x === id).length;
    expect(
      ALTE_IDS[sprache].map((id) => [id, anzahl(id)]).filter(([, n]) => n !== 1),
      'old ids not there exactly once',
    ).toEqual([]);
    expect([...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))], 'ids twice').toEqual([]);
    expect(
      WEGGEFALLENE_IDS.filter((id) => anzahl(id) > 0),
      'ids gone with the table of the test method',
    ).toEqual([]);
    // The sections of the tables that are gone: empty spans in the section of the table, before its heading.
    const abschnitt = element(messteil(html), /<section\b[^>]*aria-labelledby="sets"[^>]*>/);
    const h3 = abschnitt.indexOf('<h3 id="sets">');
    for (const id of ALTE_ABSCHNITTE[sprache]) {
      const stelle = abschnitt.indexOf(`<span id="${id}"></span>`);
      expect(stelle, `${id}: empty span in the section of the table`).toBeGreaterThan(-1);
      expect(stelle, `${id}: before the heading`).toBeLessThan(h3);
    }
    // The rows of the rods and strikers that are gone: an empty span in the row header of a set that has it.
    const tab = satzzeilen(messteil(html));
    for (const [art, liste] of [
      ['stab', IDS.staebe],
      ['striker', IDS.striker],
    ] as const)
      for (const id of liste) {
        const in_ = tab.paare
          .filter((x) => x.zeile.zellen[0].tag === 'th' && x.zeile.zellen[0].html.includes(`<span id="${id}"></span>`))
          .map((x) => x.zeile.attr.id);
        expect(in_, `${id}: row headers with it`).toHaveLength(1);
        expect(SETS[in_[0]][art], `${id}: in the row of ${in_[0]}`).toBe(id);
      }
  });

  it('keeps the ids of the captions of the old tables of rods and strikers once, as empty spans before the table heading', async () => {
    const html = await rendern(sprache);
    const ids = alleIds(html);
    expect(
      ALTE_CAPTIONS[sprache].map((id) => [id, ids.filter((x) => x === id).length]),
      'caption ids and how often',
    ).toEqual(ALTE_CAPTIONS[sprache].map((id) => [id, 1]));
    const abschnitt = element(messteil(html), /<section\b[^>]*aria-labelledby="sets"[^>]*>/);
    for (const id of ALTE_CAPTIONS[sprache]) {
      const stelle = abschnitt.indexOf(`<span id="${id}"></span>`);
      expect(stelle, `${id}: empty span in the section of the table`).toBeGreaterThan(-1);
      expect(stelle, `${id}: before the heading`).toBeLessThan(abschnitt.indexOf('<h3 id="sets">'));
    }
  });

  it('puts the old row id of every rod and striker on its own set: Wildo striker on the Wildo set, Bushmen rod on "ab Werk", Sharpal on Silent Bushcraft', async () => {
    const teil = messteil(await rendern(sprache));
    expect(Object.keys(HEIMAT).sort(), 'every rod and striker (control)').toEqual([...IDS.staebe, ...IDS.striker]);
    expect(Object.fromEntries(Object.keys(HEIMAT).map((id) => [id, ankerIn(teil, id).join(' ')]))).toEqual(HEIMAT);
    // Control: the Ours Furtif set (with the Wildo striker) comes before the Wildo set, "ab Werk" before "optimiert".
    const reihe = satzzeilen(teil).paare.map((x) => x.zeile.attr.id);
    const vor = (a: string, b: string) => reihe.indexOf(a) < reihe.indexOf(b);
    expect(vor('set-ours-furtif-xl-wildo-striker', 'set-wildo-fire-flash-pro-large'), 'Ours Furtif first').toBe(true);
    expect(vor('set-bushmen-hardy-xl-ab-werk', 'set-bushmen-hardy-xl-optimiert'), '"ab Werk" first').toBe(true);
  });

  it('names in the headers of each details cell the row header of its own set, an existing th of the table', async () => {
    const tab = satzzeilen(messteil(await rendern(sprache)));
    const th = new Set(
      [...tab.kopf, ...tab.rumpf.flatMap((r) => r.zellen)].filter((z) => z.tag === 'th').map((z) => z.attr.id),
    );
    const verweise = [...tags(tab.region, 'td'), ...tags(tab.region, 'th')]
      .filter((a) => 'headers' in a)
      .flatMap((a) => a.headers.trim().split(/\s+/));
    expect(verweise, 'headers in the table').toHaveLength(IDS.sets.length);
    expect(
      verweise.filter((v) => !th.has(v)),
      'headers without a th of the table',
    ).toEqual([]);
    for (const { zeile, details } of tab.paare) {
      const id = zeile.attr.id;
      expect([zeile.zellen[0].tag, zeile.zellen[0].attr.scope, zeile.zellen[0].attr.id], id).toEqual([
        'th',
        'row',
        `${id}-name`,
      ]);
      expect(details.zellen[0].attr.headers, id).toBe(`${id}-name`);
    }
  });

  it('skips no heading level; the block titles and "Begriffe erklärt" are h4 under the h3 of the table', async () => {
    const html = await rendern(sprache);
    const h = ueberschriftenVon(html);
    expect(
      h.filter((x) => x.stufe === 1),
      'h1',
    ).toHaveLength(1);
    expect(h[0].stufe, 'first heading').toBe(1);
    expect(
      h.flatMap((x, i) =>
        i > 0 && x.stufe > h[i - 1].stufe + 1 ? [`h${h[i - 1].stufe} → h${x.stufe} ${x.text}`] : [],
      ),
      'levels skipped',
    ).toEqual([]);
    const teil = messteil(html);
    const tab = satzzeilen(teil);
    const begriffe = sprache === 'de' ? 'Begriffe erklärt' : 'Terms explained';
    expect(ueberschriftenVon(teil).map((x) => [x.stufe, x.klasse, x.text])).toEqual([
      [3, '', FALL[sprache].ueberschrift],
      ...tab.paare.flatMap(({ zeile }) => {
        const s = SETS[zeile.attr.id];
        return [
          [4, 'mess-titel', `${BLOCKTITEL[sprache].stab}: ${s.stabName[sprache]}`],
          [4, 'mess-titel', `${BLOCKTITEL[sprache].striker}: ${s.strikerName[sprache]}`],
          [4, 'mess-titel', BLOCKTITEL[sprache].schnur],
          [4, 'mess-titel', BLOCKTITEL[sprache].eignung],
        ];
      }),
      [4, 'aufklapp-titel', begriffe],
    ]);
    // "Begriffe erklärt" is the summary of its details element, the heading all of it.
    const summary = element(element(teil, /<details\b[^>]*\bmess-begriffe\b[^>]*>/), /<summary\b[^>]*>/);
    expect(summary).toBe(`<summary><h4 class="aufklapp-titel">${begriffe}</h4></summary>`);
    expect(teil, 'a block title as a paragraph').not.toMatch(/<p\b[^>]*mess-titel/);
  });
});

describe.each(SPRACHEN)('the old row id of a rod or striker of several sets, with added sets (%s)', (sprache) => {
  /** An added set with its id, name, rod and striker (the measurements of the synthetic set). */
  const zusatz = (id: string, name: string, stab: string, striker: string): [string, unknown] => [
    id,
    { ...mit(SET, { stab, striker }), name },
  ];
  const FAELLE: { fall: string; sets: [string, unknown][]; soll: Record<string, string> }[] = [
    {
      fall: 'the set whose id matches before an original pair first in the table',
      // "AAA Wildo-Paar" is first in the table and has the Wildo rod and striker, a pair by name.
      sets: [
        zusatz(
          'set-aaa-wildo-paar',
          'AAA Wildo-Paar',
          'stab-wildo-fire-flash-pro-large',
          'striker-wildo-fire-flash-pro-large',
        ),
      ],
      soll: {
        'stab-wildo-fire-flash-pro-large': 'set-wildo-fire-flash-pro-large',
        'striker-wildo-fire-flash-pro-large': 'set-wildo-fire-flash-pro-large',
      },
    },
    {
      fall: 'the first original pair before the first set in the table',
      // "AAA Leihgabe" is first in the table and borrows the Bushmen rod; its striker is the Light My Fire one.
      sets: [zusatz('set-aaa-leihgabe', 'AAA Leihgabe', 'stab-bushmen-hardy-xl', 'striker-light-my-fire-army')],
      soll: {
        'stab-bushmen-hardy-xl': 'set-bushmen-hardy-xl-ab-werk',
        'striker-light-my-fire-army': 'set-light-my-fire-army',
      },
    },
    {
      fall: 'neither: the first set in the order of the table (by name), not of the ids',
      // Newaner rod and Sharpal striker: no set id matches, no set has them as a pair. The added set is first in the
      // table by its name and last by its id.
      sets: [zusatz('set-zzz-fremd', 'AAA Fremd', 'stab-newaner-xxl-ohne-holzgriff', 'striker-sharpal-129n')],
      soll: {
        'stab-newaner-xxl-ohne-holzgriff': 'set-zzz-fremd',
        'striker-sharpal-129n': 'set-zzz-fremd',
      },
    },
    {
      fall: 'neither, the added set last in the table and first by its id',
      sets: [zusatz('set-aaa-fremd', 'ZZZ Fremd', 'stab-newaner-xxl-ohne-holzgriff', 'striker-sharpal-129n')],
      soll: {
        'stab-newaner-xxl-ohne-holzgriff': 'set-newaner-xxl',
        'striker-sharpal-129n': 'set-silent-bushcraft-xxxl-sharpal-129n',
      },
    },
  ];

  it.each(FAELLE)('$fall', async ({ sets, soll }) => {
    const liste = [...produkteAusDateien(), ...eintraege(sets)];
    const html = await container.renderToString(Messdaten, { props: { produkte: liste, sprache } });
    expect(Object.fromEntries(Object.keys(soll).map((id) => [id, ankerIn(html, id).join(' ')]))).toEqual(soll);
    // Every other rod and striker where it was, every id once.
    const sonst = Object.keys(HEIMAT).filter((id) => !(id in soll));
    expect(Object.fromEntries(sonst.map((id) => [id, ankerIn(html, id).join(' ')]))).toEqual(
      Object.fromEntries(sonst.map((id) => [id, HEIMAT[id]])),
    );
    const ids = alleIds(html);
    expect([...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))], 'ids twice').toEqual([]);
    // Control: the added set is in the table, where its name puts it.
    const reihe = satzzeilen(html).paare.map((x) => x.zeile.attr.id);
    const [id, eintrag] = sets[0];
    expect(reihe.indexOf(id), 'place of the added set').toBe(
      (eintrag as { name: string }).name.startsWith('AAA') ? 0 : reihe.length - 1,
    );
  });
});

describe.each(SPRACHEN)(
  'the sentences on the dates of the data name their group; the hole diameters once (%s)',
  (sprache) => {
    const PRAEFIX = {
      de: ['Datenstand Stäbe: ', 'Datenstand Striker: ', 'Datenstand Schnur: '],
      en: ['Rod data as of: ', 'Striker data as of: ', 'Cord data as of: '],
    }[sprache];
    const NACKT = { de: /Datenstand:/, en: /(?<!(?:Rod|Striker|Cord) )data as of:/i }[sprache];
    const DATUM = { de: /\d{1,2}\. [A-Z][a-z]+ \d{4}/, en: /\d{1,2} [A-Z][a-z]+ \d{4}/ }[sprache];
    const LOCH = {
      alle: {
        de: 'Die Lochdurchmesser habe ich aus einem Foto vermessen.',
        en: 'I measured the hole diameters from a photo.',
      },
      einige: {
        de: 'Einige Lochdurchmesser habe ich aus einem Foto vermessen.',
        en: 'I measured some hole diameters from a photo.',
      },
    };
    const LOCH_WORT = { de: /Lochdurchmesser/, en: /hole diameters?/ }[sprache];
    /** The sentences under the table of a piece of HTML. */
    const saetze = (html: string) => [...html.matchAll(/<p class="klein">([\s\S]*?)<\/p>/g)].map((m) => text(m[1]));

    it('on the page: one sentence per group with its dates, the hole diameters once, as the last sentence', async () => {
      const html = await rendern(sprache);
      const unter = saetze(messteil(html));
      const mitDatum = unter.filter((s) => DATUM.test(s));
      expect(
        mitDatum.map((s) => PRAEFIX.find((p) => s.startsWith(p)) ?? s),
        'sentences with a date and their group',
      ).toEqual(PRAEFIX);
      const seite = text(html.replace(/<script\b[\s\S]*?<\/script>/g, ' '));
      expect(seite, 'a bare "Datenstand:"').not.toMatch(NACKT);
      expect(unter.at(-1), 'last sentence').toBe(LOCH.alle[sprache]);
      expect(
        unter.filter((s) => LOCH_WORT.test(s)),
        'sentences on the holes',
      ).toEqual([LOCH.alle[sprache]]);
      expect(seite.split(LOCH.alle[sprache]).length - 1, 'the hole sentence on the page').toBe(1);
    });

    it.each([
      {
        fall: 'holes of the rods by my own measurement, of the strikers from a photo',
        aendern: (liste: Produkt[]) => {
          for (const x of liste.filter((p) => p.data.kategorie === 'feuerstahl' && p.data.messungen))
            if ((x.data.messungen as Werte).loch_mm !== undefined)
              (x.data.messungen as Werte).loch_herkunft = 'eigene-messung';
        },
        loch: 'einige' as const,
      },
      {
        fall: 'no rod with a hole, the holes of the strikers from a photo',
        aendern: (liste: Produkt[]) => {
          for (const x of liste.filter((p) => p.data.kategorie === 'feuerstahl' && p.data.messungen)) {
            delete (x.data.messungen as Werte).loch_mm;
            delete (x.data.messungen as Werte).loch_herkunft;
          }
        },
        loch: 'alle' as const,
      },
    ])('with changed data ($fall): the hole sentence once, last', async ({ aendern, loch }) => {
      const liste = produkteAusDateien();
      aendern(liste);
      const unter = saetze(await container.renderToString(Messdaten, { props: { produkte: liste, sprache } }));
      expect(unter.filter((s) => LOCH_WORT.test(s))).toEqual([LOCH[loch][sprache]]);
      expect(unter.at(-1)).toBe(LOCH[loch][sprache]);
      expect(
        unter.filter((s) => DATUM.test(s)).map((s) => PRAEFIX.find((p) => s.startsWith(p)) ?? s),
        'sentences with a date and their group',
      ).toEqual(PRAEFIX);
    });
  },
);
