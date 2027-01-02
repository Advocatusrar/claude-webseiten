// The operator's own measurements of dimensions (docs/spec-daten.md, version 1.2): 12 rods, 11 strikers and 13 sets in
// src/content/produkte (block `messungen`, not `eigenerTest`), shown on /vergleichstest/ and /en/comparison/ as a list of
// 13 cards, one per set (operator's decision of 18 December 2026), the values of each set's rod, striker and cord under
// "Alle Maße" / "All dimensions" of its card.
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
// - Both comparison pages, rendered from the real product files (Astro container): under the h3 "Sets (13)" one
//   sentence on the order of the cards followed word for word by the sentence on the calculation of the rank that the
//   product page shows too (PLATZ_HINWEIS, tests/unit/platz-hinweis.ts) and, since 24 December 2026 (operator), by
//   „Die Gesamtplatzierung ist keine Bewertung der Qualität.“; in the paragraph after it the origin of the sets („Alle
//   gemessenen Sets sind selbst gekauft, keins hat ein Hersteller gestellt.“, only while every product text says
//   `testmuster: selbst-gekauft` and the schema knows no other value) and „Welches Set zu dir passt, zeigt der
//   Set-Finder.“ with its link; each of the three once on the page, not in the head or the meta description (SETS_SAETZE
//   in tests/unit/platz-hinweis.ts); then the sentence on shorter rods; then one list (ul.set-karten) of 13 cards
//   (li.set-karte, the id of the card the id of the set, nothing else in the list), sorted by the overall rank
//   („Gesamtplatzierung“; worked out here from the product files, not with the helpers of the page: five values, larger is
//   better, a missing value the last place, the mean of the places), the better rank first, sets of the same rank by
//   their name in the language of the page (the real data have one such tie, place 5; with added sets the name decides
//   against the id and per language). Each card: the name of the set as h4 (id "<set>-name"; a link to its product page
//   where the page has one), a thumbnail before it only where src/lib/set-fotos.ts has a photo of the set (today the
//   Beast 8, with its alt text per language, 80 px; a key of SET_FOTOS that is no measured set stops pruefeSetFotos()
//   and both comparison pages, the real data pass), a definition list of three values with visible labels:
//   "Gesamtplatzierung" "X von 13, berechnet" / "Overall rank" "X of 13, calculated" (names of the release of 18 December 2026; the
//   comma right after the number, "berechnet" / "calculated" in a small span of its own; operator's decision 6 of
//   18 December 2026), the usable rod length with its unit as one definition and, as a second definition of the same
//   term (dd.set-anteil, decision 1), its usable share marked "berechnet" / "calculated" (shown "58 % berechnet", read
//   "58 % der Gesamtlänge, berechnet" / "58 % of the overall length, calculated": the words after the percentage in a
//   visually hidden span, docs/spec-daten.md change 1.4), then a decorative bar
//   (aria-hidden) whose widths follow one scale, the longest rod filling it, no second definition for a rod without both
//   lengths, and the sharp edges of the striker, unmarked; the
//   marks "Für Kinder geeignet" / "Suitable for children" and "Für Linkshänder geeignet" / "Suitable for left-handed
//   use" only for a rating "ja" (no list at all without one), each a ribbon (band C2, operator's release of 18 December
//   2026): an inline star first, hidden from assistive technology (aria-hidden, not focusable, no title, text or name of
//   its own, no image file), then the words in a span, nothing else in the mark; so the bar is the only other drawing
//   of a card (a card's drawings: its bar and one star per mark); then the closed details "Alle Maße" with the blocks rod,
//   striker and cord (h5) that show all 12 rods and 11 strikers, and a fourth block "Eignung" / "Suitability" with the
//   operator's two ratings of the set: "Kinderfreundlich" / "Child-friendly" and "Linkshänder" / "Left-handers" with
//   the level, a "ja" only as the rule behind the mark ("Für Kinder geeignet, weil" ...), written out here for ja,
//   eingeschraenkt, nein and ungeprueft and checked with changed ratings too; the calculated values marked "berechnet" /
//   "calculated" (the buffer also "nicht in der Praxis geprüft" / "not yet checked in practice"), no other; no minimum
//   cord anywhere on the pages or in llms.txt (operator's decision of 25 December 2026: how much cord a set needs follows
//   from pulling the rod back; `mindestschnur_cm` stays in the product files only, like the volume);
//   a fixed checklist of values from the spec and the product files, edge cases included (negative values with U+2212,
//   the range of the Newaner, the Silent Bushcraft set without cord and the rod without hole, zero); no volume anywhere
//   on the pages (operator's decision of 11 December 2026: its basis is mixed, it stays in the product files only); the
//   boxes inside the section of the cards are no landmarks of their own (div, not aside); the sentences on the dates of
//   the data under the cards, with changed data too (one rod, a missing date, nothing to say; no sentence on rod
//   diameters from a photo since 17 December 2026: the line "Herkunft Durchmesser" of the block "Stab" says it; since
//   2 January 2027 every diameter and hole of the real data is my own measurement, the operator's confirmation, so the
//   real data have no sentence on the hole diameters either and a photo only comes with changed data); the
//   status box names the counts of the measurements in one sentence, without a link and without a word on ignition
//   tests, also beside a product with a test of its own (operator's decision of 17 December 2026);
//   the meta description names a "Produktübersicht" / "product overview" with the counts, no table (decision 2 of
//   18 December 2026); llms.txt an "Übersicht" with one card per set, nowhere a "Vergleichstabelle", and the
//   "Produkttabelle" only while the general product table has a product (a test of its own, or no measurements; with the
//   real data it is empty, checked with each kind added); the introduction is
//   one paragraph on the cards (no "Tabelle", "Zeile", "Spalte" / "table", "row", "column" since the cards), without
//   ignition tests or a rating of quality, and no line on what I measure with (the test method is linked once, in "So
//   teste ich"); the hint box on the buffer shows its three sentences (since 25 December 2026: what the buffer does not
//   tell, how much cord pulling the rod back needs), and "Begriffe erklärt" does not repeat them; the pages say "getestet" / "Testergebnis" ("tested" / "test result") nowhere; no schema.org
//   Product or Review for them, also beside a product with a test of its own; no internal provenance and no retailer
//   value on the pages or in llms.txt; one manufacturer value only, the material of the Sharpal 129N edges, as a
//   sentence of its own with a link to its source in the note line of its striker block (a material without English
//   text or without source stops the build), no material for the Exotac, no "Referenz-Striker" / "reference striker".
// - Since 25 December 2026 (operator): two more values on every card after the sharp edges, "Nutzbarer Griff am Striker"
//   / "Usable striker handle" in cm and "Puffer der Schnur" / "Cord buffer" in cm with a small "berechnet" /
//   "calculated" after the label, not after the value ("keine Schnur" / "no cord" without it for a set without cord, no
//   mark without a value); directly under the name of exactly three cards the note of what differs from the set as sold
//   (Silent Bushcraft from its data in the words of the set finder, Ours Furtif a fixed text, Bushmen optimiert its own
//   note, which its block "Schnur" then does not repeat); a key of SET_HINWEISE that is no measured set stops
//   pruefeSetHinweise() and both pages, also when the real set is removed from the data; in the block "Eignung" for a
//   set rated "ungeprueft" what the operator's rules give from the measured values (the youngest age of
//   src/data/rechner.json whose minimum length the overall rod length reaches, compared without rounding to mm, with the
//   edge rule of the set finder under 18; one sharp edge for left-handers), written out for the real data as the
//   operator listed them and worked out from the data files for changed data; the meaning of a negative buffer once on
//   the page, in the introduction.
// - Since 30 December 2026 (operator): under the marks of the Ödland XXL 20 cm, in the head of its card (not under „Alle
//   Maße“), the note on what its mark for children refers to, quoting that mark, with a link to the three best strikers
//   and one to the cord calculator; on no other card, and not without that mark; a key of MARKEN_HINWEISE that is no
//   measured set stops pruefeSetHinweise() and both pages. The marks and the note in the browser: messdaten.spec.ts.
// - Since 1 January 2027 (operator): at the same place, in normal text, the note on the striker of two more cards
//   (STRIKER_HINWEISE): the Silent Bushcraft XXXL + Sharpal 129N after its marks (the rod actually too soft for this
//   striker, still recommended for children and teenagers up to 14, from 15 with the Wildo striker, and since
//   2 January 2027 that the Wildo striker only comes in the set Wildo Fire-Flash Pro Large; one link), the Outdoor
//   Ninja The Legend XXXL alone in the block, as it has no marks (one sharp edge, little handle; the two links of the
//   Ödland); name, values and places of the Silent Bushcraft card unchanged (with the Sharpal); the Ödland keeps its
//   note; a key of STRIKER_HINWEISE that is no measured set stops pruefeSetHinweise() and both pages. Since
//   2 January 2027 (operator) the Ours Furtif XL + Wildo-Striker, after its mark, only the sentence that the Wildo
//   striker only comes in the set Wildo Fire-Flash Pro Large, without a link.
//
// The checklist is written from docs/spec-daten.md and the product files as committed on 11 December 2026; a new import
// with other values has to update it, and so the fixed order of the cards (ORDNUNG, 18 December 2026). The delivered site
// (all pages, Markdown versions, llms.txt) and the cards in the browser: tests/e2e/messdaten.spec.ts. The import script:
// messdaten-import.test.ts.
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import type { CollectionEntry } from 'astro:content';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { collections } from '../../src/content.config';
import { zahlSprache } from '../../src/lib/format';
import { anteilNutzbar, bereich, datenstaende, messdaten, PLATZ_HINWEIS, zahlOder } from '../../src/lib/messdaten';
import { pruefeSetFotos, SET_FOTOS, type SetFoto } from '../../src/lib/set-fotos';
import { MARKEN_HINWEISE, pruefeSetHinweise, SET_HINWEISE, STRIKER_HINWEISE } from '../../src/lib/set-hinweise';
import type { Sprache } from '../../src/lib/sprache';
import { absoluteUrl, url } from '../../src/lib/url';
import Messdaten from '../../src/components/Messdaten.astro';
import Vergleichstest from '../../src/pages/vergleichstest.astro';
import Comparison from '../../src/pages/en/comparison.astro';
import { GET as llmsTxt } from '../../src/pages/llms.txt';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';
import { PLATZ_SATZ, SETS_SAETZE } from './platz-hinweis';
import { produkttexteAusDateien } from './produktquellen';
import { produkttexteAusQuellen } from '../e2e/produktquellen';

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
    { key: 'messung', de: 'Schnurmessung', en: 'Cord measurement' },
    { key: 'hinweis', de: 'Hinweis', en: 'Note' },
  ],
};

/**
 * The minimum cord, in any form, which no page and no llms.txt names since 25 December 2026 (operator): how much cord
 * a set needs follows from pulling the rod back, not from this length. The product files keep it (MINDESTSCHNUR_DATEN).
 */
const MINDESTSCHNUR =
  /Mindest-?schnur|Mindestlänge\s+(?:der\s+)?Schnur|minimum\s+(?:length\s+(?:of\s+)?(?:the\s+)?)?cord/i;
/** A value in both languages; one argument: the same text in both. */
const p = (de: string, en = de) => ({ de, en });
const LEER = p('keine Angabe', 'no data');
/** The line „Herkunft Durchmesser“ of the block „Stab“: every rod since 2 January 2027 (operator), and a photo (changed data). */
const EIGEN = p('eigene Messung', 'my own measurement');
const FOTO = p('aus einem Foto vermessen', 'measured from a photo');

/**
 * The checklist: rows with the expected text of some of their cells, per table. The edge cases of the step: negative
 * values with the minus sign U+2212 (Light My Fire Army: free length −2.5, buffer −19; Ödland: buffer −0.8), the range
 * of the Newaner (6 to 7, rod extension of its set with the maximum 7), the Silent Bushcraft set without cord (no
 * free length, no buffer) and its rod without hole, zero as a value, the Ours Furtif set with the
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
      herkunft: EIGEN,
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
      herkunft: EIGEN,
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
      herkunft: EIGEN,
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
    },
    'set-bushmen-hardy-xl-ab-werk': {
      name: p('Bushmen Hardy XL, ab Werk', 'Bushmen Hardy XL, as delivered'),
      schnur: p('19'),
      frei: p('7,5', '7.5'),
      puffer: p('−9'),
      hinweis: p('Originalschnur.', 'Original cord.'),
    },
    'set-bushmen-hardy-xl-optimiert': {
      name: p('Bushmen Hardy XL, optimiert', 'Bushmen Hardy XL, optimised'),
      schnur: p('28,5', '28.5'),
      puffer: p('0,5', '0.5'),
      // Its note "Von mir verlängerte Schnur." / "Cord extended by me." stands under the name of the card since
      // 25 December 2026 (HINWEISE_ECHT), so no note line in the block.
      hinweis: p('kein Hinweis', 'none'),
    },
    'set-forest-fundamentals-beast-8-zoll': { puffer: p('11,7', '11.7') },
  },
};
/**
 * The minimum cord of the checklist before 25 December 2026, which the product files keep but no page shows: the Silent
 * Bushcraft set without cord has one too.
 */
const MINDESTSCHNUR_DATEN: Record<string, number> = {
  'set-light-my-fire-army': 31,
  'set-newaner-xxl': 33.7,
  'set-silent-bushcraft-xxxl-sharpal-129n': 25.3,
  'set-ours-furtif-xl-wildo-striker': 26.5,
  'set-oedland-xxl-20-cm': 33.3,
  'set-bushmen-hardy-xl-ab-werk': 28,
  'set-forest-fundamentals-beast-8-zoll': 31.3,
};

/** Per language: page, path, id of the list (h3), heading, sentence on the order, status box and the words it must avoid. */
const FALL = {
  de: {
    seite: Vergleichstest,
    pfad: 'vergleichstest/',
    tabelle: 'sets',
    ueberschrift: 'Sets (13)',
    // The sentence on the order of the cards, before the sentence on the calculation (PLATZ_SATZ).
    sortiert: 'Sortiert nach der Gesamtplatzierung.',
    // The meta description with measurements: an overview, no table (operator's decision 2 of 18 December 2026).
    beschreibung:
      'Feuerstahl-Vergleich: Produktübersicht mit eigenen Maßen von 12 Stäben, 11 Strikern und 13 Sets, mit Links zu Testmethode und Rechnern.',
    vergleichstabelle: /Vergleichstabelle|Tabelle mit meinen/i,
    alleMasse: 'Alle Maße',
    hinweisPuffer: 'Der Puffer ist berechnet und noch nicht in der Praxis geprüft.',
    produkteH2: 'Produkte im Vergleich',
    box: 'Stand der Tests',
    // The one sentence of the status box after its label (since 17 December 2026).
    status: 'Bisher habe ich die Maße von 12 Stäben, 11 Strikern und 13 Sets gemessen.',
    // The introduction of the cards (approved outline of 17 December 2026, revised after its review: what the cards
    // show and that the rest is under "Alle Maße"; no table, row or column any more). Since 23 December 2026 with the
    // reading aid approved by the operator: two examples of "Alle Maße", each with its block (LESEHILFE below). Since
    // 25 December 2026 the meaning of a negative buffer as its last sentence (the one place on the page that says it).
    einleitung:
      'Die Karten zeigen meine eigenen Messungen von Stäben, Strikern und Sets: Maße, Griffe und Schnurlängen. Auf jeder Karte stehen die wichtigsten Werte. Unter „Alle Maße“ findest du alles Weitere, etwa den Durchmesser (Block „Stab“) und die freie Schnurlänge (Block „Schnur“). Die Eignung für Kinder und Linkshänder stufe ich nach festen Regeln aus meinen Messwerten ein. Werte mit „berechnet“ sind Rechenwerte aus meinen Messungen, nicht selbst gemessen. Ein negativer Puffer der Schnur heißt: Die freie Schnur reicht rechnerisch nicht bis zur Stabspitze.',
    // The sentence on a negative buffer (docs/glossar.md), and what marks any sentence on it.
    negativ: 'Ein negativer Puffer der Schnur heißt: Die freie Schnur reicht rechnerisch nicht bis zur Stabspitze.',
    negativWort: /negativ/gi,
    // Words of the table the introduction must not use any more.
    tabellenwort: /Tabelle|Zeile|Spalte/,
    // Words on ignition tests and on a rating of quality, which neither the status box nor the introduction has.
    zuendtest: /Zündtest|Qualität/i,
    getestet: /getestet|Testergebnis/i,
    zahl: /^(?:−?\d+(?:,\d+)?(?: bis −?\d+(?:,\d+)?)?|keine Angabe)$/,
    datenstand: [
      // Since 2 January 2027 (operator): the diameters of Ödland, Ember Rock, Newaner and Silent Bushcraft from his
      // measurement sheet of 22 November 2026, and no sentence on the hole diameters (all of them his own measurements).
      'Datenstand Stäbe: Längen, Griffe und Paracordverlängerungen 21. November 2026; Durchmesser 10. November 2026 und 22. November 2026.',
      'Datenstand Striker: Griffe und Paracordverlängerungen 22. November 2026; Kanten 29. September 2026.',
      'Datenstand Schnur: 22. November 2026.',
    ],
  },
  en: {
    seite: Comparison,
    pfad: 'en/comparison/',
    tabelle: 'sets',
    ueberschrift: 'Sets (13)',
    sortiert: 'Sorted by the overall rank.',
    beschreibung:
      'Ferro rod comparison: product overview with my own dimensions of 12 rods, 11 strikers and 13 sets, with links to the test method and the calculators.',
    vergleichstabelle: /comparison table|table with my own/i,
    alleMasse: 'All dimensions',
    hinweisPuffer: 'The buffer is calculated and has not yet been checked in practice.',
    produkteH2: 'Products compared',
    box: 'Status of the tests',
    status: 'So far I have measured the dimensions of 12 rods, 11 strikers and 13 sets.',
    // The English wording may still change in the review of the translation: six sentences like the German, the first
    // on the cards and my own measurements, the second on the values on each card, the third the reading aid on "All
    // dimensions" (LESEHILFE below), one on the suitability for children and left-handers, the last the sentence on a
    // negative buffer (docs/glossar.md).
    einleitung:
      /^The cards show my own measurements[^.]*\. Each card [^.]*\. [^.]*‘All dimensions’[^.]*\. [^.]*\bchildren and left-handers\b[^.]*\. [^.]+\. A negative cord buffer means that, on paper, the free cord does not reach the tip of the rod\.$/,
    negativ: 'A negative cord buffer means that, on paper, the free cord does not reach the tip of the rod.',
    negativWort: /negative/gi,
    tabellenwort: /\btables?\b|\brows?\b|\bcolumns?\b/i,
    zuendtest: /ignition|quality/i,
    getestet: /\btested\b|\btest results?\b/i,
    zahl: /^(?:−?\d+(?:\.\d+)?(?: to −?\d+(?:\.\d+)?)?|no data)$/,
    datenstand: [
      'Rod data as of: lengths, handles and paracord extensions 21 November 2026; diameters 10 November 2026 and 22 November 2026.',
      'Striker data as of: handles and paracord extensions 22 November 2026; edges 29 September 2026.',
      'Cord data as of: 22 November 2026.',
    ],
  },
} as const;
const SPRACHEN: Sprache[] = ['de', 'en'];

/**
 * The reading aid in the introduction of the cards (operator's wording of 23 December 2026, English its translation):
 * the sentence, and the two examples it names, each a line of a block under "Alle Maße" (the title of the block as the
 * sentence quotes it, before the name of a rod or striker; the start of the label of the line). Since 25 December 2026
 * the usable handle and the buffer, its former examples, are on the card itself; the examples are now values that are
 * only under "Alle Maße" (`karte`: the start of a label of the card the example must not have).
 */
const LESEHILFE: Record<
  Sprache,
  { satz: string; beispiele: { block: string; zeile: RegExp; karte: RegExp }[]; zitat: RegExp }
> = {
  de: {
    satz: 'Unter „Alle Maße“ findest du alles Weitere, etwa den Durchmesser (Block „Stab“) und die freie Schnurlänge (Block „Schnur“).',
    beispiele: [
      { block: 'Stab', zeile: /^Durchmesser \(mm\)/, karte: /^Durchmesser/ },
      { block: 'Schnur', zeile: /^Freie Schnurlänge \(cm\)/, karte: /^Freie Schnur/ },
    ],
    zitat: /\(Block „([^“]+)“\)/g,
  },
  en: {
    satz: 'Under ‘All dimensions’ you will find everything else, such as the diameter (‘Rod’ block) and the free cord length (‘Cord’ block).',
    beispiele: [
      { block: 'Rod', zeile: /^Diameter \(mm\)/, karte: /^Diameter/ },
      { block: 'Cord', zeile: /^Free cord length \(cm\)/, karte: /^Free cord/ },
    ],
    zitat: /\(‘([^’]+)’ block\)/g,
  },
};

/**
 * The sentence „Für ältere Kinder passen auch kürzere Stäbe, siehe Stablänge nach Alter.“ as the test method writes it
 * (src/texte/testmethodik.md, English src/texte/en/testmethodik.md): its text without the Markdown link, the link text
 * and the target of the link on the comparison page (the age calculator of "Nach dem Feuerkurs" in the same language).
 */
const KUERZERE_STAEBE = Object.fromEntries(
  (
    [
      ['de', '../../src/texte/testmethodik.md', /^Für ältere Kinder .*$/m, 'nach-dem-feuerkurs/'],
      [
        'en',
        '../../src/texte/en/testmethodik.md',
        /^Shorter rods also suit older children.*$/m,
        'en/after-the-fire-lighting-course/',
      ],
    ] as const
  ).map(([sprache, datei, zeile, seite]) => {
    const quelle = readFileSync(new URL(datei, import.meta.url), 'utf8').match(zeile)?.[0];
    const link = quelle?.match(/\[([^\]]+)\]\(([^)]+)\)/);
    if (!quelle || !link) throw new Error(`${datei}: no sentence on shorter rods for older children with a link`);
    // Control: the test method links to the same anchor.
    if (!link[2].endsWith(`${seite.replace(/^en\//, '')}#rechner-alter`)) throw new Error(`${datei}: link ${link[2]}`);
    return [
      sprache,
      { satz: quelle.replace(link[0], link[1]).trim(), linktext: link[1], href: `${url(seite)}#rechner-alter` },
    ];
  }),
) as Record<Sprache, { satz: string; linktext: string; href: string }>;

/**
 * The card of a set, per language: the visible labels of its five values (in this order; the buffer with its mark
 * where it has a value, PUFFER below), the rank as it reads
 * ("X von N, berechnet", operator's decision 6 of 18 December 2026) and its figure alone ("X von N"), the usable share
 * as a screen reader reads it ("58 % der Gesamtlänge, berechnet": the words after the percentage are visually hidden,
 * docs/spec-daten.md change 1.4) and as it is shown ("58 % berechnet"), the hidden words alone, the marks for children
 * and left-handers (only for a rating "ja").
 */
const KARTE = {
  de: {
    labels: [
      'Gesamtplatzierung',
      'Nutzbare Stablänge',
      'Scharfe Kanten am Striker',
      'Nutzbarer Griff am Striker',
      'Puffer der Schnur',
    ],
    platz: (platz: number, von: number) => `${platz} von ${von}, ${B.de}`,
    platzZahl: (platz: number, von: number) => `${platz} von ${von}`,
    anteil: (prozent: number | string) => `${prozent} % der Gesamtlänge, ${B.de}`,
    anteilSichtbar: (prozent: number | string) => `${prozent} % ${B.de}`,
    anteilVon: 'der Gesamtlänge',
    marken: { kinder: 'Für Kinder geeignet', links: 'Für Linkshänder geeignet' },
  },
  en: {
    labels: ['Overall rank', 'Usable rod length', 'Sharp edges on the striker', 'Usable striker handle', 'Cord buffer'],
    platz: (platz: number, von: number) => `${platz} of ${von}, ${B.en}`,
    platzZahl: (platz: number, von: number) => `${platz} of ${von}`,
    anteil: (prozent: number | string) => `${prozent} % of the overall length, ${B.en}`,
    anteilSichtbar: (prozent: number | string) => `${prozent} % ${B.en}`,
    anteilVon: 'of the overall length',
    marken: { kinder: 'Suitable for children', links: 'Suitable for left-handed use' },
  },
} as const;
/** The values of the card by their place: the sharp edges, the usable striker handle and the buffer of the cord. */
const KANTEN = 2;
const GRIFF = 3;
const PUFFER = 4;
/** Whether the card shows a buffer, and so its mark: a set with a cord and a buffer in its data. */
const pufferGezeigt = (m: Record<string, unknown>) => m.schnurmessung !== 'keine-schnur' && m.puffer_cm !== undefined;
/** The word of a value that rests on an assumed striker extension (docs/glossar.md). */
const A = { de: 'Annahme', en: 'assumption' } as const;
/**
 * The mark of a shown buffer on the card: "berechnet", and ", Annahme" after it where the buffer rests on an assumed
 * striker extension (striker_verlaengerung_annahme true; operator, 25 December 2026).
 */
const pufferMarke = (sprache: Sprache, m: Record<string, unknown>) =>
  m.striker_verlaengerung_annahme === true ? `${B[sprache]}, ${A[sprache]}` : B[sprache];
/** The visible labels of the five values of the card of a set (with its `messungen`): the buffer with its mark where it is shown. */
const kartenLabels = (sprache: Sprache, m: Record<string, unknown>) =>
  KARTE[sprache].labels.map((l, j) => (j === PUFFER && pufferGezeigt(m) ? `${l} ${pufferMarke(sprache, m)}` : l));
/** HTML without its visually hidden parts (span.sr-only): what the page shows. */
const gezeigt = (html: string) => html.replace(/<span class="sr-only">[\s\S]*?<\/span>/g, '');
/**
 * The thumbnails of the cards: the sets with a photo (src/lib/set-fotos.ts) and its alt text per language, written out
 * (the same as `bild_alt` of the product texts of the Beast 8, which show the same photo).
 */
const FOTOS: Record<string, Record<Sprache, string>> = {
  'set-forest-fundamentals-beast-8-zoll': {
    de: 'Forest Fundamentals Beast 8 mit Original-Striker und schwarzem Paracord auf einer Baumscheibe im Wald',
    en: 'Forest Fundamentals Beast 8 with its original striker and black paracord on a log slice in the woods',
  },
};
/**
 * The order of the cards for the real data, best rank first, and the rank of each (18 December 2026, worked out from
 * the product files by plaetzeSoll() below and checked against it): Ember Rock XXL and Lebe die Wildnis XXL share
 * place 5 and come by name.
 */
const ORDNUNG: [string, number][] = [
  ['set-silent-bushcraft-xxxl-sharpal-129n', 1],
  ['set-forest-fundamentals-beast-8-zoll', 2],
  ['set-outdoor-ninja-the-legend-xxxl', 3],
  ['set-oedland-xxl-20-cm', 4],
  ['set-ember-rock-xxl', 5],
  ['set-lebe-die-wildnis-xxl', 5],
  ['set-ours-furtif-xl-wildo-striker', 7],
  ['set-bushmen-hardy-xl-optimiert', 8],
  ['set-newaner-xxl', 9],
  ['set-bushmen-hardy-xl-ab-werk', 10],
  ['set-exotac-polystriker-xl', 11],
  ['set-wildo-fire-flash-pro-large', 12],
  ['set-light-my-fire-army', 13],
];
/** Titles of the blocks under "Alle Maße". */
const BLOCKTITEL = {
  de: { stab: 'Stab', striker: 'Striker', schnur: 'Schnur', eignung: 'Eignung' },
  en: { stab: 'Rod', striker: 'Striker', schnur: 'Cord', eignung: 'Suitability' },
} as const;
/**
 * The lines of the block "Eignung" / "Suitability": the two ratings of a set, each value per rating, written out. A "ja"
 * is the mark on the card; in the block it stands as the rule behind it, with a label of its own ([label, value]).
 */
const EIGNUNG = {
  de: {
    kinder: 'Kinderfreundlich',
    links: 'Linkshänder',
    regel: {
      kinder: ['Für Kinder geeignet, weil', 'Gesamtlänge des Stabs mindestens 20 cm, ab 5 Jahren'],
      links: ['Für Linkshänder geeignet, weil', 'Striker mit mindestens zwei scharfen Kanten'],
    },
    werte: { eingeschraenkt: 'eingeschränkt', nein: 'nein', ungeprueft: 'noch nicht geprüft' },
    // For "ungeprueft" with a measured value (operator, 25 December 2026; docs/glossar.md).
    alter: 'Stablänge nach Alter',
    abAlter: (alter: number) => `nach meiner Regel ab ${alter} Jahren lang genug`,
    kantenZusatz: ', im Set-Finder verlange ich unter 18 aber auch mindestens zwei scharfe Kanten',
    eineKante: 'nur eine scharfe Kante am Striker, nach meiner Regel sind mindestens zwei nötig',
  },
  en: {
    kinder: 'Child-friendly',
    links: 'Left-handers',
    regel: {
      kinder: ['Suitable for children because', 'overall length of the rod at least 20 cm, from age 5'],
      links: ['Suitable for left-handed use because', 'striker with at least two sharp edges'],
    },
    werte: { eingeschraenkt: 'limited', nein: 'no', ungeprueft: 'not checked yet' },
    alter: 'Rod length by age',
    abAlter: (alter: number) => `long enough from age ${alter} under my rule`,
    kantenZusatz: ', but in the set finder I also require at least two sharp edges for anyone under 18',
    eineKante: 'only one sharp edge on the striker, my rule requires at least two',
  },
} as const;
type Stufe = 'ja' | keyof (typeof EIGNUNG)['de']['werte'];
/**
 * The rules behind the block "Eignung" for a set without a rating, read from the data files themselves, not from the
 * modules of the page: the sharp edges for left-handers and, in the set finder, for anyone under 18
 * (src/data/set-regeln.json; the words above say "zwei" / "two", checked in the tests), and the age groups of the age
 * calculator with their minimum overall rod length in mm (src/data/rechner.json).
 */
const REGELN = JSON.parse(readFileSync(new URL('../../src/data/set-regeln.json', import.meta.url), 'utf8')) as {
  linkshaender_min_kanten: number;
  anfaenger_und_unter_18_min_kanten: number;
};
const ALTERSGRUPPEN_ROH = (
  JSON.parse(readFileSync(new URL('../../src/data/rechner.json', import.meta.url), 'utf8')) as {
    stablaenge_nach_alter: { altersgruppen: { von: number; laenge_mm: { min: number } }[] };
  }
).stablaenge_nach_alter.altersgruppen.map((g) => ({ von: g.von, mm: g.laenge_mm.min }));
/** The age of an adult in the set finder: the edge rule of the set finder is for anyone younger. */
const ERWACHSEN = 18;
/**
 * The youngest age of the age calculator whose minimum length the overall length of a rod reaches: compared in
 * hundredths of a cm, not rounded to mm (14.95 cm does not reach 150 mm). Undefined without the length or below every
 * group.
 */
function juengstesAlterSoll(gesamtCm: number | undefined): number | undefined {
  if (gesamtCm === undefined) return undefined;
  const alter = ALTERSGRUPPEN_ROH.filter((g) => Math.round(gesamtCm * 100) >= g.mm * 10).map((g) => g.von);
  return alter.length > 0 ? Math.min(...alter) : undefined;
}
/** One line of the block "Eignung" of a rating as it must read: the rule for a "ja", else the label and the level. */
const eignungZeile = (sprache: Sprache, art: 'kinder' | 'links', stufe: Stufe): string[] =>
  stufe === 'ja' ? [...EIGNUNG[sprache].regel[art]] : [EIGNUNG[sprache][art], EIGNUNG[sprache].werte[stufe]];
/**
 * The block "Eignung" of a set as it must read: [label, value] of both ratings (a missing rating is "ungeprueft"), from
 * the ratings, the overall length of its rod and the sharp edges of its striker. For "ungeprueft" with the measured
 * value: the youngest age whose minimum length the rod reaches, with the edge rule of the set finder where the age is
 * under 18 and the striker has fewer sharp edges than it asks for there (a striker without the number does not pass
 * that filter either: `(scharfe_kanten ?? 0) >= 2` in src/lib/setfinder.ts); one sharp edge for left-handers. Without
 * the value (or a rod below every group) it stays "ungeprueft". The operator gave wording for one sharp edge only, so a
 * striker with none has no expectation here.
 */
function eignungSoll(
  sprache: Sprache,
  data: { kinderfreundlich?: string; linkshaender?: string },
  gesamtCm: number | undefined,
  kanten: number | undefined,
): string[][] {
  const e = EIGNUNG[sprache];
  const kinder = (data.kinderfreundlich ?? 'ungeprueft') as Stufe;
  const links = (data.linkshaender ?? 'ungeprueft') as Stufe;
  const alter = kinder === 'ungeprueft' ? juengstesAlterSoll(gesamtCm) : undefined;
  const zuWenig = (min: number) => !((kanten ?? 0) >= min);
  if (links === 'ungeprueft' && kanten === 0) throw new Error('no wording of the operator for a striker without edges');
  // A "ja" for children: the rule, and the edge rule of the set finder after it where the striker does not meet it (the
  // rule starts below 18; operator, 25 December 2026). The mark stays.
  const kinderJa = (): string[] => [
    e.regel.kinder[0],
    e.regel.kinder[1] + (zuWenig(REGELN.anfaenger_und_unter_18_min_kanten) ? e.kantenZusatz : ''),
  ];
  return [
    alter === undefined
      ? kinder === 'ja'
        ? kinderJa()
        : eignungZeile(sprache, 'kinder', kinder)
      : [
          e.alter,
          e.abAlter(alter) +
            (alter < ERWACHSEN && zuWenig(REGELN.anfaenger_und_unter_18_min_kanten) ? e.kantenZusatz : ''),
        ],
    links === 'ungeprueft' && kanten !== undefined && kanten < REGELN.linkshaender_min_kanten
      ? [e.links, e.eineKante]
      : eignungZeile(sprache, 'links', links),
  ];
}
/** eignungSoll() for a set of the product files: its rod's overall length and its striker's sharp edges from the files. */
const eignungAusDateien = (sprache: Sprache, sid: string) => {
  const m = (id: string) => roh(`${id}.json`).messungen as Record<string, number | undefined>;
  return eignungSoll(
    sprache,
    roh(`${sid}.json`),
    m(SETS[sid].stab).gesamtlaenge_cm,
    m(SETS[sid].striker).scharfe_kanten,
  );
};
/**
 * The block "Eignung" of the sets without a rating for children in the real data, as the operator listed the ages
 * (25 December 2026), the sets whose line has the edge rule of the set finder, and those whose striker has one sharp
 * edge only (all without a rating for left-handers).
 */
const ALTER_ECHT: Record<string, number> = {
  'set-outdoor-ninja-the-legend-xxxl': 9,
  'set-ember-rock-xxl': 9,
  'set-lebe-die-wildnis-xxl': 12,
  'set-ours-furtif-xl-wildo-striker': 12,
  'set-newaner-xxl': 12,
  'set-exotac-polystriker-xl': 12,
  'set-bushmen-hardy-xl-ab-werk': 15,
  'set-bushmen-hardy-xl-optimiert': 15,
  'set-wildo-fire-flash-pro-large': 15,
  'set-light-my-fire-army': 15,
};
const KANTEN_ZUSATZ_ECHT = ['set-outdoor-ninja-the-legend-xxxl', 'set-ember-rock-xxl', 'set-newaner-xxl'];
/**
 * The sets rated "ja" for children in the real data (the others are in ALTER_ECHT), and the one among them whose striker
 * has fewer sharp edges than the set finder asks for under 18, so its rule has the edge rule after it (operator,
 * 25 December 2026; the Silent Bushcraft and the Beast 8 have two).
 */
const KINDER_JA_ECHT = [
  'set-forest-fundamentals-beast-8-zoll',
  'set-oedland-xxl-20-cm',
  'set-silent-bushcraft-xxxl-sharpal-129n',
];
const KINDER_JA_ZUSATZ_ECHT = ['set-oedland-xxl-20-cm'];
const EINE_KANTE_ECHT = [
  'set-outdoor-ninja-the-legend-xxxl',
  'set-oedland-xxl-20-cm',
  'set-ember-rock-xxl',
  'set-newaner-xxl',
];
/**
 * The note under the name of a card (operator, 25 December 2026), written out for the real data: the Silent Bushcraft
 * in the words of the set finder (it comes without cord and without striker), the Ours Furtif a fixed text, the Bushmen
 * optimiert its own note. The other cards have none.
 */
const HINWEISE_ECHT: Record<string, Record<Sprache, string>> = {
  'set-silent-bushcraft-xxxl-sharpal-129n': p(
    'Ohne Schnur, Striker nicht im Lieferumfang.',
    'No cord, striker not included.',
  ),
  'set-ours-furtif-xl-wildo-striker': p(
    'Mit dem Wildo-Striker statt des Originalstrikers.',
    'With the Wildo striker instead of the original striker.',
  ),
  'set-bushmen-hardy-xl-optimiert': p('Von mir verlängerte Schnur.', 'Cord extended by me.'),
};
/** The set whose own note is its note under the name, and so not again in its block "Schnur". */
const NOTIZ_AUF_KARTE = 'set-bushmen-hardy-xl-optimiert';
/** The parts of the note of a set without cord or without striker, in the words of the set finder (setfinder.test.ts). */
const LIEFERUMFANG = {
  de: { schnur: 'Ohne Schnur', striker: 'Striker nicht im Lieferumfang' },
  en: { schnur: 'No cord', striker: 'striker not included' },
} as const;
/**
 * The note under the name of a set as it must read, from its id and its data: what it comes without (for every set
 * the data say it of), then the fixed text of the Ours Furtif or the own note of the Bushmen optimiert; null without.
 */
function hinweisSoll(sid: string, m: Record<string, unknown>, sprache: Sprache): string | null {
  const teile = [
    ...(m.schnurmessung === 'keine-schnur' ? [LIEFERUMFANG[sprache].schnur] : []),
    ...(m.striker_nicht_im_lieferumfang === true ? [LIEFERUMFANG[sprache].striker] : []),
  ].join(', ');
  const lieferumfang = teile ? `${teile.charAt(0).toUpperCase()}${teile.slice(1)}.` : '';
  const eigen =
    sid === 'set-ours-furtif-xl-wildo-striker'
      ? HINWEISE_ECHT[sid][sprache]
      : sid === NOTIZ_AUF_KARTE
        ? (m[sprache === 'de' ? 'notiz' : 'notiz_en'] as string | undefined)
        : undefined;
  return [lieferumfang, eigen].filter(Boolean).join(' ') || null;
}
/** The marks on the card of a set as they must read: one per rating "ja", children first; none without a "ja". */
const markenSoll = (sprache: Sprache, data: { kinderfreundlich?: string; linkshaender?: string }) => [
  ...(data.kinderfreundlich === 'ja' ? [KARTE[sprache].marken.kinder] : []),
  ...(data.linkshaender === 'ja' ? [KARTE[sprache].marken.links] : []),
];
/** Whether a rod, a striker or a set has a note of its own to show (the manufacturer sentence of a striker counts). */
const hatHinweis = (id: string) => {
  const datei = roh(`${id}.json`);
  const m = datei.messungen as Record<string, string | undefined>;
  return Boolean(m.notiz?.trim() || (datei.herstellerangaben as Record<string, string> | undefined)?.material);
};
/**
 * The lines of the three blocks of a set in the order of the columns of the old tables; "Hinweis" only where there is a
 * note (not for the set whose note stands under its name).
 */
const blockzeilen = (sid: string, sprache: Sprache) => {
  const mitHinweis = [
    hatHinweis(SETS[sid].stab),
    hatHinweis(SETS[sid].striker),
    hatHinweis(sid) && sid !== NOTIZ_AUF_KARTE,
  ];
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
/**
 * The sentence the operator added to the note of the Beast 8 striker on 24 December 2026 (not in his file; written by
 * tools/messdaten-import.py, NOTIZEN): the one place outside the block "Eignung" that names left-handers.
 */
const BEAST_LINKS_NOTIZ: Record<Sprache, string> = {
  de: 'Die kürzere ist die Kante für Linkshänder.',
  en: 'The shorter one is the edge for left-handers.',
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

/** One line of a block under "Alle Maße": the label (with the mark of a calculated value) and the value. */
type Reihe = { label: string; text: string; html: string };
/**
 * A block under "Alle Maße": its kind (class mess-block-…), the group (attributes), the level, id and text of its
 * title, and its lines.
 */
type Block = {
  art: string;
  attr: Record<string, string>;
  stufe: number;
  titelId: string;
  titel: string;
  reihen: Reihe[];
};
/** The blocks (rod, striker, cord, suitability) of a details element: every div with the class mess-block. */
function bloecke(html: string): Block[] {
  const start = /<div\b[^>]*class="mess-block(?:\s[^"]*)?"[^>]*>/g;
  return [...html.matchAll(start)].map((m) => {
    const block = element(html.slice(m.index), /<div\b[^>]*class="mess-block(?:\s[^"]*)?"[^>]*>/);
    const titel = element(block, /<h[1-6]\b[^>]*class="mess-titel"[^>]*>/);
    return {
      art: /\bmess-block-([a-z]+)\b/.exec(attribute(block).class ?? '')?.[1] ?? '',
      attr: attribute(block),
      stufe: Number(/^<h([1-6])/.exec(titel)![1]),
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

/** One definition (dd) of a value of a card: its attributes, its content as HTML and as it reads (tags left out). */
type Definition = { attr: Record<string, string>; html: string; text: string };
/**
 * One value of the card of a set: the class of its row, its visible label (dt), its definitions (every dd after the dt,
 * in order: the usable rod length has two, the figure and its share), their text as it reads (the definitions joined
 * by a space) and the HTML of all of them, the dd tags included.
 */
type Kartenwert = { klasse: string; label: string; dtHtml: string; text: string; html: string; dds: Definition[] };
/**
 * The card of a set (li.set-karte): its attributes and id, the ids of the empty anchors at its start, its head
 * (div.set-karte-kopf) with the name (h4), the note under it (p.set-karte-hinweis: its HTML and text, null if there is
 * none), the images, the values (dl.set-karte-werte), the marks (ul.set-marken, null if there is none) and the note
 * under them (p.set-marken-hinweis: its HTML, text and links, null if there is none), its details
 * element "Alle Maße" with summary and blocks (`bloecke` the three blocks of
 * measurements, `eignung` the block of the ratings, `alle` every block in the order of the page), and what else is in
 * it (`rest`, the card without anchors, head and details: should be nothing).
 */
type Karte = {
  attr: Record<string, string>;
  id: string;
  html: string;
  anker: string[];
  kopf: string;
  kopfAttr: Record<string, string>;
  name: { attr: Record<string, string>; html: string; text: string; stufe: number };
  hinweis: { attr: Record<string, string>; html: string; text: string } | null;
  bilder: Record<string, string>[];
  werte: Kartenwert[];
  werteHtml: string;
  marken: string[] | null;
  markenHinweis: { html: string; text: string; links: [string, string][] } | null;
  details: string;
  alle: Block[];
  bloecke: Block[];
  eignung: Block | undefined;
  rest: string;
};
/** The children of an element given as its HTML: each child element as a whole (nesting counted), and text between. */
function kinder(html: string): { elemente: string[]; text: string } {
  const innen = html.slice(html.indexOf('>') + 1, html.lastIndexOf('</'));
  const elemente: string[] = [];
  let text = '';
  let rest = innen;
  while (rest.trim() !== '') {
    const offen = rest.indexOf('<');
    if (offen === -1) {
      text += rest;
      break;
    }
    text += rest.slice(0, offen);
    rest = rest.slice(offen);
    const kind = element(rest, /^<[a-z][a-z0-9]*\b[^>]*>/i);
    elemente.push(kind);
    rest = rest.slice(kind.length);
  }
  return { elemente, text: text.trim() };
}
/**
 * The list of the cards of the sets: its attributes, every child of the list (each must be a card), the text between
 * them and the cards in the order of the page.
 */
function kartenliste(html: string) {
  const liste = element(html, /<ul\b[^>]*class="set-karten"[^>]*>/);
  const { elemente, text: zwischen } = kinder(liste);
  const karten = elemente.map((li): Karte => {
    const kopf = element(li, /<div\b[^>]*class="set-karte-kopf(?:\s[^"]*)?"[^>]*>/);
    const name = element(kopf, /<h[1-6]\b[^>]*>/);
    const dl = element(kopf, /<dl\b[^>]*class="set-karte-werte"[^>]*>/);
    const ul = /<ul\b[^>]*class="set-marken"/.test(kopf) ? element(kopf, /<ul\b[^>]*class="set-marken"[^>]*>/) : null;
    const hinweis = /\bset-karte-hinweis\b/.test(li) ? element(li, /<[a-z]+\b[^>]*\bset-karte-hinweis\b[^>]*>/) : null;
    const markenHinweis = /\bset-marken-hinweis\b/.test(li)
      ? element(li, /<[a-z]+\b[^>]*\bset-marken-hinweis\b[^>]*>/)
      : null;
    const details = /<details\b/.test(li) ? element(li, /<details\b[^>]*>/) : '';
    const alle = bloecke(details);
    const ankerHtml = /^<li\b[^>]*>((?:<span id="[^"]*"><\/span>)*)/.exec(li)![1];
    return {
      attr: attribute(li),
      id: attribute(li).id,
      html: li,
      anker: [...ankerHtml.matchAll(/<span id="([^"]*)"><\/span>/g)].map((m) => m[1]),
      kopf,
      kopfAttr: attribute(kopf),
      name: { attr: attribute(name), html: name, text: text(name), stufe: Number(/^<h([1-6])/.exec(name)![1]) },
      hinweis: hinweis === null ? null : { attr: attribute(hinweis), html: hinweis, text: text(hinweis) },
      bilder: tags(kopf, 'img'),
      werte: kinder(dl).elemente.map((div) => {
        const m = /^<div\b[^>]*>\s*<dt\b[^>]*>([\s\S]*?)<\/dt>([\s\S]*)<\/div>$/.exec(div);
        expect(m, `a value of the card: ${div}`).not.toBeNull();
        // After the term only definitions, nothing between them.
        const { elemente, text: zwischen } = kinder(`<x>${m![2]}</x>`);
        expect(zwischen, `text between the definitions: ${div}`).toBe('');
        expect(
          elemente.filter((e) => !/^<dd\b/.test(e)),
          `other elements than dd after the term: ${div}`,
        ).toEqual([]);
        const dds = elemente.map((dd): Definition => {
          const innen = dd.slice(dd.indexOf('>') + 1, dd.lastIndexOf('</dd>'));
          return { attr: attribute(dd), html: innen, text: rein(innen) };
        });
        return {
          klasse: attribute(div).class ?? '',
          label: text(m![1]),
          dtHtml: m![1].replace(/\s+/g, ' ').trim(),
          text: dds.map((d) => d.text).join(' '),
          html: m![2].trim(),
          dds,
        };
      }),
      werteHtml: dl,
      marken: ul === null ? null : kinder(ul).elemente.map((x) => text(x)),
      markenHinweis:
        markenHinweis === null
          ? null
          : {
              html: markenHinweis,
              text: text(markenHinweis).replace(/ (?=[.,])/g, ''),
              links: [...markenHinweis.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(
                ([tag, , innen]): [string, string] => [text(innen), attribute(tag).href],
              ),
            },
      details,
      alle,
      bloecke: alle.filter((b) => b.art !== 'eignung'),
      eignung: alle.find((b) => b.art === 'eignung'),
      rest: li
        .replace(/^<li\b[^>]*>/, '')
        .replace(/<\/li>$/, '')
        .replace(ankerHtml, '')
        .replace(kopf, '')
        .replace(details, '')
        .trim(),
    };
  });
  return { attr: attribute(liste), html: liste, zwischen, karten };
}
/** The cards of the sets, in the order of the page. */
const karten = (html: string) => kartenliste(html).karten;
/** The card of a set by its id. */
const karteVon = (html: string | Karte[], id: string) => {
  const k = (typeof html === 'string' ? karten(html) : html).find((x) => x.id === id);
  expect(k, `the card of ${id}`).toBeDefined();
  return k!;
};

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

/** The part with the cards of the measurements (Messdaten.astro). */
const messteil = (html: string) => element(html, /<div\b[^>]*class="messdaten"[^>]*>/);

/** The value of the usable rod length (with its share and bar) on the card of a set: the second of its three. */
const ANTEIL = 1;
/** Overall and usable rod length of each rod, from the product files. */
const STABLAENGEN = Object.fromEntries(
  IDS.staebe.map((id) => {
    const m = roh(`${id}.json`).messungen as Record<string, number>;
    return [id, { gesamt: m.gesamtlaenge_cm, nutzbar: m.nutzbare_stablaenge_cm }];
  }),
);
/** The bar of a piece of HTML (the value of the usable share): the svg and its two rects (overall length, usable part). */
const balken = (wert: { html: string }) => ({ svg: tags(wert.html, 'svg'), rects: tags(wert.html, 'rect') });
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

describe('the thumbnails of the sets (src/lib/set-fotos.ts)', () => {
  it('are each under the id of a measured set, with an alt text in both languages, and listed in docs/bildnachweise.md for the card', () => {
    const eintraege = Object.entries(SET_FOTOS);
    expect(eintraege.length, 'photos (control)').toBeGreaterThan(0);
    // An id that is no measured set would show nothing (src/lib/set-fotos.ts): every key is one of the 13.
    const gemessen = new Set<string>(IDS.sets);
    expect(
      eintraege.map(([id]) => id).filter((id) => !gemessen.has(id)),
      'keys that are no measured set',
    ).toEqual([]);
    for (const id of Object.keys(SET_FOTOS))
      expect(roh(`${id}.json`), `${id}: a set with measurements`).toMatchObject({ kategorie: 'set' });
    const nachweise = readFileSync(new URL('../../../docs/bildnachweise.md', import.meta.url), 'utf8');
    for (const [id, foto] of eintraege) {
      expect(foto.bild.width > 0 && foto.bild.height > 0, `${id}: an image of the repository`).toBe(true);
      expect(foto.alt.de.trim().length, `${id}: German alt text`).toBeGreaterThan(10);
      expect(foto.alt.en.trim().length, `${id}: English alt text`).toBeGreaterThan(10);
      expect(foto.alt.en, `${id}: the English alt text translated`).not.toBe(foto.alt.de);
      // The file of the photo has its row in the credits, which names the card of the set as a place of use.
      const datei = /([^/?]+\.(?:jpe?g|png|webp|avif))(?:\?|$)/i.exec(foto.bild.src)?.[1];
      expect(datei, `${id}: file of the photo in ${foto.bild.src}`).toBeDefined();
      const zeile = nachweise.split('\n').find((z) => z.startsWith(`| \`bilder/${datei}\``));
      expect(zeile, `${id}: row of ${datei} in docs/bildnachweise.md`).toBeDefined();
      expect(zeile, `${id}: the card as a place of use`).toContain(`#${id}`);
    }
  });

  // pruefeSetFotos() stops the build for a key of SET_FOTOS that is no measured set (a typo would show the photo nowhere);
  // the comparison pages call it with the sets of the whole collection. SET_FOTOS is changed in place for a test and
  // restored after it.
  const FOTO_SET = 'set-forest-fundamentals-beast-8-zoll';
  const fotos = SET_FOTOS as Record<string, SetFoto>;
  const echt = { ...SET_FOTOS };
  afterEach(() => {
    for (const id of Object.keys(fotos)) if (!(id in echt)) delete fotos[id];
    Object.assign(fotos, echt);
  });

  it('pruefeSetFotos() passes for the real data, and with no measured set at all (no cards, nothing to check)', () => {
    expect(Object.keys(SET_FOTOS), 'photos (control)').toContain(FOTO_SET);
    expect(() => pruefeSetFotos(IDS.sets)).not.toThrow();
    expect(() => pruefeSetFotos(messdaten(produkteAusDateien(), 'de').sets.map((x) => x.id))).not.toThrow();
    expect(() => pruefeSetFotos([])).not.toThrow();
  });

  it.each([
    ['the id of the rod of a set', 'stab-forest-fundamentals-beast-8-zoll'],
    ['the id of the striker of a set', 'striker-forest-fundamentals-beast-8-zoll'],
    ['a set id with a typo', 'set-forest-fundamentals-beast-8'],
    ['an id that is no product', 'set-gibt-es-nicht'],
  ])('pruefeSetFotos() throws for a key that is %s, and names it', (_, id) => {
    fotos[id] = SET_FOTOS[FOTO_SET];
    expect(() => pruefeSetFotos(IDS.sets)).toThrow(`"${id}"`);
    // The real key is not named.
    expect(() => pruefeSetFotos(IDS.sets)).not.toThrow(`"${FOTO_SET}"`);
  });

  it('pruefeSetFotos() throws for the photo of a set that is not among the measured sets, and names every such key', () => {
    expect(() => pruefeSetFotos(IDS.sets.filter((id) => id !== FOTO_SET))).toThrow(`"${FOTO_SET}"`);
    fotos['set-gibt-es-nicht'] = SET_FOTOS[FOTO_SET];
    expect(() => pruefeSetFotos(IDS.sets.filter((id) => id !== FOTO_SET))).toThrow(
      `"${FOTO_SET}", "set-gibt-es-nicht"`,
    );
  });

  it.each(SPRACHEN)('a key that is no measured set stops the comparison page (%s)', async (sprache) => {
    // Control: the page renders with the real photos.
    await expect(rendern(sprache)).resolves.toContain('class="set-karte-bild"');
    fotos['stab-forest-fundamentals-beast-8-zoll'] = SET_FOTOS[FOTO_SET];
    await expect(rendern(sprache)).rejects.toThrow('"stab-forest-fundamentals-beast-8-zoll"');
  });
});

describe('the note under the name of a set (src/lib/set-hinweise.ts, operator 25 December 2026)', () => {
  // pruefeSetHinweise() stops the build for a key of SET_HINWEISE that is no measured set (the note would show nowhere);
  // the comparison pages call it with the sets of the whole collection. SET_HINWEISE is changed in place for a test and
  // restored after it. The texts on the cards: the tests of the cards (HINWEISE_ECHT).
  const hinweise = SET_HINWEISE as Record<string, Record<Sprache, string> | 'notiz'>;
  const echt = { ...SET_HINWEISE };
  afterEach(() => {
    for (const id of Object.keys(hinweise)) if (!(id in echt)) delete hinweise[id];
    Object.assign(hinweise, echt);
  });

  it('pruefeSetHinweise() passes for the real data and without a measured set; throws for a key that is no measured set, naming every such key', () => {
    // The fixed entries: the Ours Furtif and the Bushmen optimiert (the Silent Bushcraft follows from its data).
    expect(Object.keys(SET_HINWEISE).sort(), 'keys (control)').toEqual([
      'set-bushmen-hardy-xl-optimiert',
      'set-ours-furtif-xl-wildo-striker',
    ]);
    expect(() => pruefeSetHinweise(IDS.sets)).not.toThrow();
    expect(() => pruefeSetHinweise(messdaten(produkteAusDateien(), 'en').sets.map((x) => x.id))).not.toThrow();
    expect(() => pruefeSetHinweise([])).not.toThrow();
    // The set of an entry no longer measured, and a key that is the rod of a set.
    expect(() => pruefeSetHinweise(IDS.sets.filter((id) => id !== 'set-bushmen-hardy-xl-optimiert'))).toThrow(
      '"set-bushmen-hardy-xl-optimiert"',
    );
    hinweise['stab-ours-furtif-xl'] = 'notiz';
    expect(() => pruefeSetHinweise(IDS.sets)).toThrow('"stab-ours-furtif-xl"');
    expect(() => pruefeSetHinweise(IDS.sets)).not.toThrow('"set-ours-furtif-xl-wildo-striker"');
    expect(() => pruefeSetHinweise(IDS.sets.filter((id) => id !== 'set-ours-furtif-xl-wildo-striker'))).toThrow(
      '"set-ours-furtif-xl-wildo-striker", "stab-ours-furtif-xl"',
    );
  });

  it.each(SPRACHEN)(
    'a set of a note removed from the data, or a key with a typo, stops the comparison page (%s)',
    async (sprache) => {
      // Control: the page renders with the real notes.
      await expect(rendern(sprache)).resolves.toContain('class="set-karte-hinweis"');
      stand.produkte = produkteAusDateien().filter((x) => x.id !== 'set-bushmen-hardy-xl-optimiert');
      await expect(rendern(sprache)).rejects.toThrow('"set-bushmen-hardy-xl-optimiert"');
      stand.produkte = undefined;
      hinweise['set-ours-furtif-xl'] = echt['set-ours-furtif-xl-wildo-striker'];
      await expect(rendern(sprache)).rejects.toThrow('"set-ours-furtif-xl"');
    },
  );
});

describe('the note under the marks of the Ödland XXL 20 cm (src/lib/set-hinweise.ts, MARKEN_HINWEISE, operator 30 December 2026)', () => {
  // Only on this card, under its marks in the head (not in „Alle Maße“), and only while it has the mark for children,
  // which it quotes word for word as the card shows it. MARKEN_HINWEISE is changed in place for a test and restored
  // after it; pruefeSetHinweise() checks its keys as those of SET_HINWEISE.
  const OEDLAND = 'set-oedland-xxl-20-cm';
  const SILENT = 'set-silent-bushcraft-xxxl-sharpal-129n';
  const NINJA = 'set-outdoor-ninja-the-legend-xxxl';
  const OURS = 'set-ours-furtif-xl-wildo-striker';
  const SOLL: Record<Sprache, { text: string; links: [string, string][] }> = {
    de: {
      text: '„Für Kinder geeignet“ bezieht sich auf die Stablänge. Ich empfehle, den Striker zu ersetzen und die Schnur zu verlängern.',
      links: [
        [
          'Striker zu ersetzen',
          url(
            'blog/striker-worauf-achten/#meine-drei-besten-striker-im-vergleich-mit-einem-günstigen-multitool-striker',
          ),
        ],
        ['Schnur zu verlängern', url('blog/verbindung-shockcord-worauf-achten/#rechner-schnur')],
      ],
    },
    en: {
      text: '‘Suitable for children’ refers to the rod length. I recommend replacing the striker and lengthening the cord.',
      links: [
        [
          'replacing the striker',
          url('en/blog/buying-a-striker/#my-three-best-strikers-compared-with-a-cheap-multi-tool-striker'),
        ],
        ['lengthening the cord', url('en/blog/paracord-or-shock-cord/#rechner-schnur')],
      ],
    },
  };
  const markenHinweise = MARKEN_HINWEISE as Record<string, (typeof MARKEN_HINWEISE)[string]>;
  const echt = { ...MARKEN_HINWEISE };
  afterEach(() => {
    for (const id of Object.keys(markenHinweise)) if (!(id in echt)) delete markenHinweise[id];
    Object.assign(markenHinweise, echt);
  });
  /** The block of the marks in the head of a card: its tag, class and children (tag and class), null without one. */
  const block = (k: Karte) =>
    /\bset-marken-block\b/.test(k.kopf)
      ? kinder(element(k.kopf, /<div\b[^>]*class="set-marken-block"[^>]*>/)).elemente.map((e) => {
          const a = attribute(e);
          return `${/^<([a-z0-9]+)/i.exec(e)![1]}.${a.class}`;
        })
      : null;

  it.each(SPRACHEN)(
    'real data (%s): on the Ödland card only, right under its marks in the head, quoting its mark, with its two links',
    async (sprache) => {
      const liste = karten(messteil(await rendern(sprache)));
      const k = karteVon(liste, OEDLAND);
      expect(k.marken, 'the marks of the Ödland (control: "ja" for children)').toEqual([KARTE[sprache].marken.kinder]);
      expect(k.markenHinweis?.text, 'the note').toBe(SOLL[sprache].text);
      expect(k.markenHinweis?.links, 'its links: text and target').toEqual(SOLL[sprache].links);
      // the mark it quotes is the mark of the card, from the same source
      const [auf, zu] = sprache === 'de' ? ['„', '“'] : ['‘', '’'];
      expect(k.markenHinweis!.text.startsWith(`${auf}${k.marken![0]}${zu} `), 'quotes the mark of the card').toBe(true);
      // in the head, in the block of the marks right after their list; not folded away under „Alle Maße“
      expect(block(k), 'the block of the marks').toEqual(['ul.set-marken', 'p.set-marken-hinweis']);
      expect(k.kopf.includes(k.markenHinweis!.html), 'in the head').toBe(true);
      expect(k.details, 'not in the details').not.toContain('set-marken-hinweis');
      // no other card has it; besides it only the three cards with a note on the striker (1 and 2 January 2027, their
      // own tests below), every other card with marks has only its list in the block
      expect(
        liste.filter((x) => x.markenHinweis?.text === SOLL[sprache].text).map((x) => x.id),
        'cards with this note',
      ).toEqual([OEDLAND]);
      expect(
        liste.filter((x) => x.markenHinweis).map((x) => x.id),
        'cards with a note under the marks',
      ).toEqual([SILENT, NINJA, OEDLAND, OURS]);
      for (const x of liste.filter((y) => ![OEDLAND, SILENT, NINJA, OURS].includes(y.id)))
        expect(block(x), x.id).toEqual(x.marken === null ? null : ['ul.set-marken']);
      expect(
        liste.filter((x) => x.id !== OEDLAND && x.marken?.includes(KARTE[sprache].marken.kinder)).length,
        'other cards with the mark for children (control)',
      ).toBeGreaterThan(0);
    },
  );

  it.each(SPRACHEN)(
    'changed ratings (%s): without the mark for children no note, with both marks the note once, after both',
    async (sprache) => {
      const mk = KARTE[sprache].marken;
      const mitStufen = (kinderfreundlich: string, linkshaender: string) =>
        produkteAusDateien().map((p) =>
          p.id === OEDLAND ? ({ ...p, data: { ...p.data, kinderfreundlich, linkshaender } } as Produkt) : p,
        );
      const faelle: [string, string, string[] | null, boolean][] = [
        ['eingeschraenkt', 'ungeprueft', null, false],
        ['nein', 'ja', [mk.links], false],
        ['ungeprueft', 'nein', null, false],
        ['ja', 'ja', [mk.kinder, mk.links], true],
      ];
      for (const [kinderfreundlich, linkshaender, marken, mitHinweis] of faelle) {
        stand.produkte = mitStufen(kinderfreundlich, linkshaender);
        const k = karteVon(karten(messteil(await rendern(sprache))), OEDLAND);
        const fall = `children ${kinderfreundlich}, left-handers ${linkshaender}`;
        expect(k.marken, `${fall}: marks`).toEqual(marken);
        expect(k.markenHinweis?.text ?? null, `${fall}: note`).toBe(mitHinweis ? SOLL[sprache].text : null);
        expect(block(k), `${fall}: block of the marks`).toEqual(
          marken === null ? null : mitHinweis ? ['ul.set-marken', 'p.set-marken-hinweis'] : ['ul.set-marken'],
        );
      }
    },
  );

  it('pruefeSetHinweise() checks the keys of MARKEN_HINWEISE too: the Ödland no longer measured, or a key with a typo, throws and names it', () => {
    expect(Object.keys(MARKEN_HINWEISE), 'keys (control)').toEqual([OEDLAND]);
    expect(() => pruefeSetHinweise(IDS.sets)).not.toThrow();
    expect(() => pruefeSetHinweise(IDS.sets.filter((id) => id !== OEDLAND))).toThrow(`"${OEDLAND}"`);
    markenHinweise['set-oedland-xxl-20'] = echt[OEDLAND];
    expect(() => pruefeSetHinweise(IDS.sets)).toThrow('"set-oedland-xxl-20"');
    expect(() => pruefeSetHinweise(IDS.sets)).not.toThrow(`"${OEDLAND}"`);
  });

  it.each(SPRACHEN)('a key of MARKEN_HINWEISE with a typo stops the comparison page (%s)', async (sprache) => {
    await expect(rendern(sprache), 'control').resolves.toContain('class="set-marken-hinweis"');
    markenHinweise['stab-oedland-xxl-20-cm'] = echt[OEDLAND];
    await expect(rendern(sprache)).rejects.toThrow('"stab-oedland-xxl-20-cm"');
  });
});

describe('the notes on the striker on the cards (src/lib/set-hinweise.ts, STRIKER_HINWEISE, operator 1 January 2027)', () => {
  const SILENT = 'set-silent-bushcraft-xxxl-sharpal-129n';
  const NINJA = 'set-outdoor-ninja-the-legend-xxxl';
  const OEDLAND = 'set-oedland-xxl-20-cm';
  const OURS = 'set-ours-furtif-xl-wildo-striker';
  const ZU_WEICH: Record<Sprache, [string, string]> = {
    de: ['trotzdem', url('blog/striker-worauf-achten/#passt-jeder-striker-zu-jedem-stab')],
    en: ['still', url('en/blog/buying-a-striker/#does-every-striker-suit-every-rod')],
  };
  const SOLL: Record<Sprache, Record<string, { text: string; links: [string, string][] }>> = {
    de: {
      [SILENT]: {
        text: 'Der Stab ist für diesen Striker eigentlich zu weich: große Späne, wenige Funken. Für Kinder und Jugendliche bis 14 Jahre empfehle ich das Set trotzdem, ab 15 Jahren mit dem Wildo-Striker. Den Wildo-Striker gibt es nur im Set Wildo Fire-Flash Pro Large.',
        links: [ZU_WEICH.de],
      },
      [NINJA]: {
        text: 'Der Striker hat nur eine scharfe Kante und wenig Griff. Ich empfehle, den Striker zu ersetzen und die Schnur zu verlängern.',
        links: [
          [
            'Striker zu ersetzen',
            url(
              'blog/striker-worauf-achten/#meine-drei-besten-striker-im-vergleich-mit-einem-günstigen-multitool-striker',
            ),
          ],
          ['Schnur zu verlängern', url('blog/verbindung-shockcord-worauf-achten/#rechner-schnur')],
        ],
      },
      // operator, 2 January 2027: the sentence of the Silent Bushcraft card alone, no link
      [OURS]: { text: 'Den Wildo-Striker gibt es nur im Set Wildo Fire-Flash Pro Large.', links: [] },
    },
    en: {
      [SILENT]: {
        text: 'The rod is actually too soft for this striker: large shavings, few sparks. I still recommend the set for children and teenagers up to age 14; from age 15, I recommend it with the Wildo striker. The Wildo striker is only sold as part of the Wildo Fire-Flash Pro Large set.',
        links: [ZU_WEICH.en],
      },
      [NINJA]: {
        text: 'The striker has only one sharp edge and not much handle. I recommend replacing the striker and lengthening the cord.',
        links: [
          [
            'replacing the striker',
            url('en/blog/buying-a-striker/#my-three-best-strikers-compared-with-a-cheap-multi-tool-striker'),
          ],
          ['lengthening the cord', url('en/blog/paracord-or-shock-cord/#rechner-schnur')],
        ],
      },
      [OURS]: { text: 'The Wildo striker is only sold as part of the Wildo Fire-Flash Pro Large set.', links: [] },
    },
  };
  const strikerHinweise = STRIKER_HINWEISE as Record<string, (typeof STRIKER_HINWEISE)[string]>;
  const echt = { ...STRIKER_HINWEISE };
  afterEach(() => {
    for (const id of Object.keys(strikerHinweise)) if (!(id in echt)) delete strikerHinweise[id];
    Object.assign(strikerHinweise, echt);
  });
  const block = (k: Karte) =>
    /\bset-marken-block\b/.test(k.kopf)
      ? kinder(element(k.kopf, /<div\b[^>]*class="set-marken-block"[^>]*>/)).elemente.map((e) => {
          const a = attribute(e);
          return `${/^<([a-z0-9]+)/i.exec(e)![1]}.${a.class}`;
        })
      : null;

  it.each(SPRACHEN)(
    'real data (%s): on the Silent Bushcraft card and the Ours Furtif XL + Wildo-Striker card after their marks, on the Outdoor Ninja card alone in the block of the marks; as worded, with their links, in the head, not under „Alle Maße“, in normal text',
    async (sprache) => {
      const liste = karten(messteil(await rendern(sprache)));
      for (const id of [SILENT, NINJA, OURS]) {
        const k = karteVon(liste, id);
        expect(k.markenHinweis?.text, `${id}: the note`).toBe(SOLL[sprache][id].text);
        expect(k.markenHinweis?.links, `${id}: its links`).toEqual(SOLL[sprache][id].links);
        expect(k.kopf.includes(k.markenHinweis!.html), `${id}: in the head`).toBe(true);
        expect(k.details, `${id}: not in the details`).not.toContain('set-marken-hinweis');
        // a paragraph of text and links only: nothing bold, no other element
        const innen = k.markenHinweis!.html.replace(/^<p\b[^>]*>|<\/p>$/g, '');
        expect(innen.replace(/<a\b[^>]*>|<\/a>/g, ''), `${id}: only text and links`).not.toMatch(/</);
      }
      // the Silent Bushcraft has marks (for children, for left-handers), the note after them; the Outdoor Ninja none
      expect(karteVon(liste, SILENT).marken?.length, 'marks of the Silent Bushcraft (control)').toBeGreaterThan(0);
      expect(block(karteVon(liste, SILENT))).toEqual(['ul.set-marken', 'p.set-marken-hinweis']);
      expect(karteVon(liste, NINJA).marken, 'marks of the Outdoor Ninja (control)').toBeNull();
      expect(block(karteVon(liste, NINJA))).toEqual(['p.set-marken-hinweis']);
      // the Ours Furtif has its mark for left-handers, the note after it
      expect(karteVon(liste, OURS).marken?.length, 'marks of the Ours Furtif (control)').toBeGreaterThan(0);
      expect(block(karteVon(liste, OURS))).toEqual(['ul.set-marken', 'p.set-marken-hinweis']);
      // the Ödland keeps its note under the mark, not the one of the set finder
      expect(karteVon(liste, OEDLAND).markenHinweis?.text).not.toBe(SOLL[sprache][NINJA].text);
      // the text of the note on the striker of the Ninja stands on no other card
      expect(
        liste.filter((k) => k.markenHinweis?.text === SOLL[sprache][NINJA].text).map((k) => k.id),
        'cards with the note on one sharp edge',
      ).toEqual([NINJA]);
    },
  );

  it.each(SPRACHEN)(
    'real data (%s): the card of the Silent Bushcraft keeps its name, its striker and its values with the Sharpal (the Wildo only in the set finder from 15)',
    async (sprache) => {
      const k = karteVon(karten(messteil(await rendern(sprache))), SILENT);
      expect(k.name.text).toBe('Silent Bushcraft XXXL + Sharpal 129N');
      expect(k.bloecke[1].titel).toMatch(/: Sharpal 129N$/);
      const sharpal = roh('striker-sharpal-129n.json').messungen as Record<string, number>;
      const griff = k.werte.find((w) => /Griff am Striker|striker handle/i.test(w.label));
      expect(griff?.text.replace(/\u00a0/g, ' '), 'the usable striker handle on the card').toBe(
        `${zahlSprache(sharpal.nutzbarer_griff_cm, sprache)} cm`,
      );
      // the overall rank as the page computes it with the Sharpal: the first card (place 1 of 13)
      expect(k.werte[0].text).toMatch(sprache === 'de' ? /^1 von 13, berechnet$/ : /^1 of 13, calculated$/);
    },
  );

  it.each(SPRACHEN)(
    'changed ratings (%s): the note on the striker does not follow the marks; a card without marks shows it alone, the Ödland without its mark none',
    async (sprache) => {
      const mit = (aenderung: Record<string, Record<string, string>>) =>
        produkteAusDateien().map((p) =>
          aenderung[p.id] ? ({ ...p, data: { ...p.data, ...aenderung[p.id] } } as Produkt) : p,
        );
      stand.produkte = mit({
        [SILENT]: { kinderfreundlich: 'ungeprueft', linkshaender: 'ungeprueft' },
        [NINJA]: { kinderfreundlich: 'ja' },
        [OEDLAND]: { kinderfreundlich: 'ungeprueft' },
        [OURS]: { linkshaender: 'ungeprueft' },
      });
      const liste = karten(messteil(await rendern(sprache)));
      expect(block(karteVon(liste, SILENT)), 'Silent Bushcraft without marks').toEqual(['p.set-marken-hinweis']);
      expect(karteVon(liste, SILENT).markenHinweis?.text).toBe(SOLL[sprache][SILENT].text);
      expect(block(karteVon(liste, NINJA)), 'Outdoor Ninja with a mark').toEqual([
        'ul.set-marken',
        'p.set-marken-hinweis',
      ]);
      expect(karteVon(liste, NINJA).markenHinweis?.text).toBe(SOLL[sprache][NINJA].text);
      expect(karteVon(liste, OEDLAND).markenHinweis, 'the Ödland without its mark').toBeNull();
      expect(block(karteVon(liste, OURS)), 'Ours Furtif without marks').toEqual(['p.set-marken-hinweis']);
      expect(karteVon(liste, OURS).markenHinweis?.text).toBe(SOLL[sprache][OURS].text);
    },
  );

  it('pruefeSetHinweise() checks the keys of STRIKER_HINWEISE too: a set no longer measured, or a key with a typo, throws and names it', () => {
    expect(Object.keys(STRIKER_HINWEISE).sort(), 'keys (control)').toEqual([SILENT, OEDLAND, NINJA, OURS].sort());
    expect(() => pruefeSetHinweise(IDS.sets)).not.toThrow();
    expect(() => pruefeSetHinweise(IDS.sets.filter((id) => id !== NINJA))).toThrow(`"${NINJA}"`);
    strikerHinweise['set-outdoor-ninja-legend-xxxl'] = echt[NINJA];
    expect(() => pruefeSetHinweise(IDS.sets)).toThrow('"set-outdoor-ninja-legend-xxxl"');
  });

  it.each(SPRACHEN)('a key of STRIKER_HINWEISE with a typo stops the comparison page (%s)', async (sprache) => {
    await expect(rendern(sprache), 'control').resolves.toContain('class="set-marken-hinweis"');
    strikerHinweise['stab-silent-bushcraft-xxxl'] = echt[SILENT];
    await expect(rendern(sprache)).rejects.toThrow('"stab-silent-bushcraft-xxxl"');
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

  it('has one list of 13 cards under the h3, sorted by the overall rank and then by name; nothing but cards in the list', async () => {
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
    // No table at all in the part of the measurements any more, and no unit of the former stacked view.
    expect([...teil.matchAll(/<table\b/g)], 'tables').toHaveLength(0);
    expect(teil, 'data-einheit / data-label of the former table').not.toMatch(/\bdata-(?:einheit|label)\b/);
    // One list of cards, in the section of the sets, after the h3 and the sentence on the order.
    const abschnitt = element(teil, new RegExp(`<section\\b[^>]*aria-labelledby="${fall.tabelle}"[^>]*>`));
    expect([...teil.matchAll(/<ul\b[^>]*class="set-karten"/g)], 'lists of cards').toHaveLength(1);
    const liste = kartenliste(abschnitt);
    expect(liste.attr, 'the list').toEqual({ class: 'set-karten' });
    expect(abschnitt.indexOf(liste.html), 'the list after the h3').toBeGreaterThan(abschnitt.indexOf('<h3 id="sets">'));
    expect(liste.zwischen, 'text in the list outside the cards').toBe('');
    expect(
      liste.karten.map((k) => [/^<li\b/.test(k.html), k.attr.class]),
      'children of the list: cards',
    ).toEqual(IDS.sets.map(() => [true, 'set-karte']));
    // 13 cards, the id of each the id of its set, each once; best rank first, the same rank by name (ORDNUNG for the
    // real data, and the same worked out from the product files).
    const ids = liste.karten.map((k) => k.id);
    expect([...ids].sort(), 'the sets of the cards').toEqual([...IDS.sets]);
    expect(ids, 'order of the cards').toEqual(ORDNUNG.map(([id]) => id));
    expect(ids, 'order of the cards from the product files').toEqual(ordnungSoll(produkteAusDateien(), sprache));
    expect(
      ORDNUNG.map(([id, platz]) => [id, platz]),
      'ranks of the real data against the product files (control)',
    ).toEqual(ORDNUNG.map(([id]) => [id, plaetzeSoll(produkteAusDateien()).get(id)]));
    // Control: the real data have a tie, decided by the name.
    expect(ORDNUNG.filter(([, p]) => p === 5).map(([id]) => id)).toEqual([
      'set-ember-rock-xxl',
      'set-lebe-die-wildnis-xxl',
    ]);
    // The sentence on the order, then the sentence on the calculation of the rank, word for word as on the product page
    // (one source, PLATZ_HINWEIS), then that the rank is no rating of quality (24 December 2026); then the paragraph on
    // the origin of the sets and the set finder (24 December 2026); after it, once for the whole list, the sentence that
    // shorter rods also suit older children (operator, 18 December 2026; the marks "Für Kinder geeignet" keep the rule of
    // 20 cm from 5 years), in the wording of the test method, linked to the age calculator of "Nach dem Feuerkurs".
    // Between the heading and the list only these three paragraphs.
    const zwischen = abschnitt.slice(abschnitt.indexOf('</h3>'), abschnitt.indexOf(liste.html));
    const absaetze = [...zwischen.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/g)].map(([, a, t]) => [
      attribute(`<p${a}>`).class,
      text(t),
    ]);
    const kuerzer = KUERZERE_STAEBE[sprache];
    const neu = SETS_SAETZE[sprache];
    expect(
      absaetze.map(([klasse]) => klasse),
      'between the heading and the list: the sentence on the order, the one on origin and set finder, the one on shorter rods',
    ).toEqual(['set-sortierung', 'set-sortierung', 'set-sortierung']);
    expect(absaetze[0][1], 'the sentence on the order').toBe(
      `${fall.sortiert} ${PLATZ_SATZ[sprache]} ${neu.keineBewertung}`,
    );
    // Word for word, also around the link (no space before the full stop): tags removed without a space.
    const ohneTags = (h: string) =>
      entitaeten(h.replace(/<[^>]*>/g, ''))
        .replace(/\s+/g, ' ')
        .trim();
    const absatzHtml = [...zwischen.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map(([, h]) => h);
    expect(ohneTags(absatzHtml[1] ?? ''), 'origin and set finder: wording').toBe(
      `${neu.herkunft} ${neu.setFinder.satz}`,
    );
    expect(
      [...(absatzHtml[1] ?? '').matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, a, t]) => [
        attribute(`<a${a}>`).href,
        text(t),
      ]),
      'origin and set finder: the link',
    ).toEqual([[url(neu.setFinder.pfad), neu.setFinder.link]]);
    const kuerzerHtml = absatzHtml[2] ?? '';
    expect(ohneTags(kuerzerHtml), 'shorter rods: wording').toBe(kuerzer.satz);
    expect(
      [...kuerzerHtml.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, a, t]) => [attribute(`<a${a}>`).href, text(t)]),
      'shorter rods: the link',
    ).toEqual([[kuerzer.href, kuerzer.linktext]]);
    // Once on the page (the test method has it on its own page), and the only link of the page to the age calculator of
    // "Nach dem Feuerkurs" (the section "Rechner" links only the calculators page since this sentence came).
    expect(ohneTags(html).split(kuerzer.satz).length - 1, 'shorter rods on the comparison page').toBe(1);
    expect(
      [...html.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)].filter(([, h]) => h === kuerzer.href),
      'links to the age calculator of "Nach dem Feuerkurs" on the page',
    ).toHaveLength(1);
    expect(PLATZ_HINWEIS[sprache], 'PLATZ_HINWEIS of src/lib/messdaten.ts').toBe(PLATZ_SATZ[sprache]);
    expect(text(html).split(PLATZ_SATZ[sprache]).length - 1, 'the sentence on the calculation on the page').toBe(1);
  });

  it('gives every card its frame of parts: anchors, head with name (h4) and its note, values and marks, then "Alle Maße" closed with four groups (h5)', async () => {
    const teil = messteil(await rendern(sprache));
    const liste = karten(teil);
    for (const k of liste) {
      const id = k.id;
      const soll = roh(`${id}.json`);
      expect(k.rest, `${id}: anything else in the card`).toBe('');
      // The head: name as h4 (id "<set>-name"; no product page in the unit tests, so text), then the five values
      // with their visible labels, then the marks (only for a "ja").
      expect(k.name.stufe, `${id}: level of the name`).toBe(4);
      expect(k.name.attr, `${id}: the name`).toEqual({ class: 'set-karte-name', id: `${id}-name` });
      expect(k.name.text, `${id}: the name`).toBe(SETS[id].name[sprache]);
      expect(k.kopf.indexOf(k.name.html), `${id}: name before the values`).toBeLessThan(k.kopf.indexOf(k.werteHtml));
      // The note of the three sets that differ from the set as sold (operator, 25 December 2026): a paragraph right
      // after the name, in the head before the values (so on the closed card), nothing else in it; no note on the
      // other cards.
      const hinweis = HINWEISE_ECHT[id]?.[sprache] ?? null;
      expect(k.hinweis?.text ?? null, `${id}: the note under the name`).toBe(hinweis);
      if (k.hinweis) {
        expect(k.hinweis.attr, `${id}: the note`).toEqual({ class: 'set-karte-hinweis' });
        expect(/^<p\b/.test(k.hinweis.html), `${id}: the note a paragraph`).toBe(true);
        expect(kinder(k.hinweis.html).elemente, `${id}: elements in the note`).toEqual([]);
        const nachName = k.kopf.slice(k.kopf.indexOf(k.name.html) + k.name.html.length);
        expect(nachName.trimStart().startsWith(k.hinweis.html), `${id}: the note right after the name`).toBe(true);
        expect(nachName.indexOf(k.hinweis.html), `${id}: the note before the values`).toBeLessThan(
          nachName.indexOf(k.werteHtml),
        );
      }
      expect(attribute(k.werteHtml), `${id}: the list of values`).toEqual({ class: 'set-karte-werte' });
      expect(
        k.werte.map((w) => [w.klasse, w.label]),
        `${id}: the values and their labels`,
      ).toEqual(
        kartenLabels(sprache, soll.messungen as Record<string, unknown>).map((l, j) => [
          j === ANTEIL ? 'set-wert set-wert-nutzbar' : 'set-wert',
          l,
        ]),
      );
      // One definition per value; the usable rod length a second one, its share (dd.set-anteil), every rod of the real
      // data has both lengths (operator's decision 1 of 18 December 2026: percentage and bar on a line of their own).
      expect(
        k.werte.map((w) => w.dds.map((d) => d.attr)),
        `${id}: the definitions of the values`,
      ).toEqual([[{}], [{}, { class: 'set-anteil' }], [{}], [{}], [{}]]);
      expect(k.marken, `${id}: marks`).toEqual(markenSoll(sprache, soll).length > 0 ? markenSoll(sprache, soll) : null);
      // The thumbnail where src/lib/set-fotos.ts has a photo of the set, else none.
      expect(k.bilder.length, `${id}: thumbnails`).toBe(id in FOTOS ? 1 : 0);
      expect(k.kopfAttr.class, `${id}: head`).toBe(
        id in FOTOS ? 'set-karte-kopf set-karte-kopf-bild' : 'set-karte-kopf',
      );
      // "Alle Maße": one details element under the head, closed, native (no script).
      expect([...k.html.matchAll(/<details\b/g)], `${id}: details elements`).toHaveLength(1);
      expect(k.html.indexOf(k.details), `${id}: details after the head`).toBeGreaterThan(k.html.indexOf(k.kopf));
      expect(tags(k.details, 'details'), `${id}: details element`).toEqual([{ class: 'mess-aufklapp set-details' }]);
      expect(k.details, `${id}: closed`).not.toMatch(/<details\b[^>]*\bopen\b/);
      expect(k.html.match(/<script\b/), `${id}: script`).toBeNull();
      const summary = element(k.details, /<summary\b[^>]*>/);
      // The summary says "Alle Maße" and, for screen readers, for which set (there are 13 of them).
      expect(text(summary), `${id}: summary`).toBe(
        `${fall.alleMasse} ${sprache === 'de' ? 'zu' : 'for'} ${SETS[id].name[sprache]}`,
      );
      expect(text(summary.replace(/<span class="sr-only">[\s\S]*?<\/span>/, '')), `${id}: visible text`).toBe(
        fall.alleMasse,
      );
      // Four groups named by their titles (h5 under the h4 of the card): rod and striker with their names, then the
      // cord, then the ratings of the set.
      expect(
        k.alle.map((b) => [b.stufe, b.titel]),
        `${id}: block titles`,
      ).toEqual([
        [5, `${BLOCKTITEL[sprache].stab}: ${SETS[id].stabName[sprache]}`],
        [5, `${BLOCKTITEL[sprache].striker}: ${SETS[id].strikerName[sprache]}`],
        [5, BLOCKTITEL[sprache].schnur],
        [5, BLOCKTITEL[sprache].eignung],
      ]);
      for (const [j, b] of k.alle.entries()) {
        const art = (['stab', 'striker', 'schnur', 'eignung'] as const)[j];
        expect(b.attr, `${id}: ${art} group`).toEqual({
          class: `mess-block mess-block-${art}`,
          role: 'group',
          'aria-labelledby': `${id}-${art}`,
        });
        expect(b.titelId, `${id}: ${art} title id`).toBe(`${id}-${art}`);
      }
      // The block of the ratings: the two ratings of the set as its file has them, "ungeprueft" with what the rules
      // give from the measured values.
      expect(
        k.eignung?.reihen.map((r) => [r.label, r.text]),
        `${id}: suitability`,
      ).toEqual(eignungAusDateien(sprache, id));
      // Every line of the three blocks is one of the columns of the old tables, in their order; no "Hinweis" line
      // (and no "kein Hinweis") where there is no note.
      expect(
        k.bloecke.map((b) => b.reihen.map((r) => r.label)),
        `${id}: lines`,
      ).toEqual(blockzeilen(id, sprache));
    }
    // The rods and strikers of all sets: all 12 rods and all 11 strikers are on the page, under a set.
    const namen = (art: 'stab' | 'striker') =>
      new Set(liste.map((x) => x.bloecke[art === 'stab' ? 0 : 1].titel.replace(/^[^:]*: /, '')));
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

  it('marks exactly the calculated values, the buffer as not checked in practice', async () => {
    const liste = karten(messteil(await rendern(sprache)));
    // On the card three values are calculated, each with its mark in a small span: the rank ("X von 13, berechnet", the
    // comma right after the number, no space before it; operator's decision 6 of 18 December 2026), the usable
    // share (its own definition: the percent with its mark, then the bar) and the buffer of the cord, its mark after
    // the label, not after the value (25 December 2026; none for a set without cord), "berechnet, Annahme" where the
    // buffer rests on an assumed striker extension (the Ours Furtif; the word nowhere else on the card). The other
    // labels, the figure of the usable rod length, the sharp edges and the usable handle carry none.
    const raum = (html: string) => html.replace(/\s+/g, ' ').trim();
    const ohneSchnur: string[] = [];
    const mitAnnahme: string[] = [];
    for (const k of liste) {
      const m = roh(`${k.id}.json`).messungen as Record<string, unknown>;
      const puffer = pufferGezeigt(m);
      if (!puffer) ohneSchnur.push(k.id);
      if (puffer && m.striker_verlaengerung_annahme === true) mitAnnahme.push(k.id);
      expect(
        k.werte.map((w) => w.label.includes(B[sprache])),
        `${k.id}: labels with the mark`,
      ).toEqual([false, false, false, false, puffer]);
      const [rang, nutzbar, kanten, griff, pufferWert] = k.werte;
      // The buffer: its label, then the small mark in a span of its own; the value a number with its unit, a no-break
      // space between them (src/lib/einheiten.ts), the minus sign U+2212; for a set without cord "keine Schnur".
      expect(pufferWert.dtHtml, `${k.id}: the label of the buffer`).toBe(
        puffer
          ? `${KARTE[sprache].labels[PUFFER]} <span class="klein">${pufferMarke(sprache, m)}</span>`
          : KARTE[sprache].labels[PUFFER],
      );
      // "Annahme" on the closed card only in the mark of the buffer of such a set: in its head (name, note, values,
      // marks) once or never.
      expect(
        [...k.kopf.matchAll(new RegExp(`\\b${A[sprache]}\\b`, 'gi'))].length,
        `${k.id}: "${A[sprache]}" on the card`,
      ).toBe(mitAnnahme.at(-1) === k.id ? 1 : 0);
      expect(pufferWert.dds[0].html, `${k.id}: the buffer without a mark`).toMatch(
        puffer
          ? /^<span class="set-zahl">−?\d+(?:[.,]\d+)?\u00a0cm<\/span>$/
          : new RegExp(`^<span class="set-zahl">${WOERTER[sprache].schnurmessung['keine-schnur']}</span>$`),
      );
      expect(griff.dtHtml, `${k.id}: the label of the usable handle`).toBe(KARTE[sprache].labels[GRIFF]);
      expect(griff.dds[0].html, `${k.id}: the usable handle with its unit, without a mark`).toMatch(
        /^<span class="set-zahl">\d+(?:[.,]\d+)?\u00a0cm<\/span>$/,
      );
      const platz = ORDNUNG.find(([id]) => id === k.id)![1];
      expect(raum(rang.dds[0].html), `${k.id}: the rank, its comma and its mark`).toBe(
        `<span class="set-zahl">${KARTE[sprache].platzZahl(platz, IDS.sets.length)}</span>` +
          `<span class="set-komma">,</span> <span class="klein set-berechnet">${B[sprache]}</span>`,
      );
      expect(rang.text, `${k.id}: the rank as it reads`).toBe(KARTE[sprache].platz(platz, IDS.sets.length));
      expect(nutzbar.dds[0].html, `${k.id}: the usable rod length without a mark`).toMatch(
        /^<span class="set-zahl">[^<]+<\/span>$/,
      );
      // The share: the percent with its mark first, then the bar, nothing else. Between the percent and its mark the
      // words a screen reader hears and the page does not show ("58 % der Gesamtlänge, berechnet", shown "58 %
      // berechnet"; docs/spec-daten.md change 1.4), with the comma, in the class of visually hidden text.
      const anteil = kinder(`<x>${nutzbar.dds[1].html}</x>`);
      expect(anteil.text, `${k.id}: text in the share outside its parts`).toBe('');
      expect(
        anteil.elemente.map((e) => /^<([a-z]+)\b/.exec(e)![1]),
        `${k.id}: the parts of the share`,
      ).toEqual(['span', 'svg']);
      expect(raum(anteil.elemente[0]), `${k.id}: the share, the hidden words and its mark`).toMatch(
        new RegExp(
          `^<span class="set-prozent">\\d+ % <span class="sr-only">${KARTE[sprache].anteilVon},</span> ` +
            `<span class="klein">${B[sprache]}</span></span>$`,
        ),
      );
      // Percent and sign joined by a no-break space (operator decision of 22 December 2026, src/lib/einheiten.ts).
      const prozent = /^<span class="set-prozent">(\d+)\u00a0%/.exec(anteil.elemente[0])![1];
      expect(rein(anteil.elemente[0]), `${k.id}: the share as read`).toBe(KARTE[sprache].anteil(prozent));
      expect(rein(gezeigt(anteil.elemente[0])), `${k.id}: the share as shown`).toBe(
        KARTE[sprache].anteilSichtbar(prozent),
      );
      // The hidden words only there: one visually hidden part in the values of the card.
      expect([...k.werteHtml.matchAll(/class="sr-only"/g)].length, `${k.id}: hidden text in the values`).toBe(1);
      expect(attribute(anteil.elemente[1]).class, `${k.id}: the bar after the share`).toBe('balken');
      expect(kanten.html, `${k.id}: the sharp edges without a mark`).not.toContain(B[sprache]);
      expect(
        [...k.werteHtml.matchAll(new RegExp(`>${B[sprache]}(?:, ${A[sprache]})?<`, 'g'))].length,
        `${k.id}: marks on the card`,
      ).toBe(puffer ? 3 : 2);
    }
    expect(ohneSchnur, 'cards without a buffer: the set without cord (control)').toEqual([
      'set-silent-bushcraft-xxxl-sharpal-129n',
    ]);
    expect(mitAnnahme, 'cards with the buffer on an assumption (control)').toEqual(ANNAHME_ECHT);
    // The lines of the blocks: the six calculated values of the spec shown, one of them not checked in practice (the
    // minimum cord is not shown since 25 December 2026).
    const ohneHinweis = (labels: string[]) => labels.filter((l) => l !== SPALTEN.sets.at(-1)![sprache]);
    const reihen = ohneHinweis(liste[0].bloecke.flatMap((b) => b.reihen.map((r) => r.label)));
    expect(reihen).toEqual(ohneHinweis(blockzeilen(liste[0].id, sprache).flat()));
    const markiert = TABELLEN.flatMap((t) => SPALTEN[t].filter((s) => s.mark).map((s) => [s.key, s.mark === BU]));
    expect(markiert).toEqual([
      ['anteil', false],
      ['griffstrecke', false],
      ['rest', false],
      ['gesamt', false],
      ['frei', false],
      ['puffer', true],
    ]);
  });

  it('shows the values of the checklist, numbers with the decimal separator of the language and a real minus sign', async () => {
    const teil = messteil(await rendern(sprache));
    const liste = karten(teil);
    const satz = (id: string) => karteVon(liste, id);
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
            name: z.name.text,
            stab: z.bloecke[0].titel.replace(/^[^:]*: /, ''),
            striker: z.bloecke[1].titel.replace(/^[^:]*: /, ''),
            ...cord,
            // The free cord length and the buffer of a set whose striker extension is an assumption carry the mark
            // (checked below).
            frei: cord.frei?.replace(new RegExp(` ${WOERTER[sprache].annahme}$`), ''),
            puffer: cord.puffer?.replace(new RegExp(` ${WOERTER[sprache].annahme}$`), ''),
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
    // The cards: rank, usable rod length with unit, share and its mark, sharp edges, usable handle and buffer with
    // their unit (spot checks: a negative buffer, the set without cord, a decimal handle and a positive buffer).
    const karte = (id: string) => satz(id).werte.map((w) => w.text);
    const dezimal = (w: string) => (sprache === 'en' ? w.replace(/(\d),(\d)/g, '$1.$2') : w);
    expect(karte('set-light-my-fire-army')).toEqual([
      KARTE[sprache].platz(13, 13),
      `${dezimal('5,6')} cm ${KARTE[sprache].anteil(59)}`,
      '2',
      '3 cm',
      '−19 cm',
    ]);
    expect(karte('set-silent-bushcraft-xxxl-sharpal-129n')).toEqual([
      KARTE[sprache].platz(1, 13),
      `${dezimal('11,7')} cm ${KARTE[sprache].anteil(50)}`,
      '2',
      '9 cm',
      WOERTER[sprache].schnurmessung['keine-schnur'],
    ]);
    expect(karte('set-lebe-die-wildnis-xxl')[KANTEN], 'four sharp edges').toBe('4');
    expect(karte('set-ours-furtif-xl-wildo-striker').slice(GRIFF), 'handle and buffer with a decimal').toEqual([
      `${dezimal('4,5')} cm`,
      `${dezimal('19,5')} cm`,
    ]);
    // Every number of the cards and every value of the blocks: decimal comma (German) or point (English), U+2212 for a
    // minus, or the text for an empty value; no hyphen-minus anywhere.
    const kartenzahlen = liste.flatMap((k) => [
      k.werte[KANTEN].text,
      text(element(k.werte[ANTEIL].html, /<span\b[^>]*class="set-zahl"[^>]*>/)).replace(/ cm$/, ''),
      k.werte[GRIFF].text.replace(/ cm$/, ''),
      ...(k.werte[PUFFER].text === WOERTER[sprache].schnurmessung['keine-schnur']
        ? []
        : [k.werte[PUFFER].text.replace(/ cm$/, '')]),
    ]);
    expect(kartenzahlen.length, 'numbers of the cards').toBe(4 * IDS.sets.length - 1);
    expect(
      kartenzahlen.filter((w) => !fall.zahl.test(w)),
      'numbers of the cards not in the format of the language',
    ).toEqual([]);
    expect(
      liste
        .map((k) => k.werte[0].text)
        .filter((w) => !new RegExp(`^\\d+ ${sprache === 'de' ? 'von' : 'of'} 13, ${B[sprache]}$`).test(w)),
      'ranks not "X von 13, berechnet" / "X of 13, calculated"',
    ).toEqual([]);
    const zahlenwerte = liste.flatMap((x) =>
      x.bloecke.flatMap((b) =>
        b.reihen
          .filter((r) => !/hinweis|note|bauart|design|herkunft|origin|messung|measurement/i.test(r.label))
          .map((r) => text(r.html.replace(/<span class="klein mess-marke">[\s\S]*?<\/span>/, ''))),
      ),
    );
    expect(
      zahlenwerte.filter((w) => !fall.zahl.test(w)),
      'values of the blocks not in the format of the language',
    ).toEqual([]);
    const alle = liste.flatMap((x) => [
      ...x.werte.map((w) => w.text),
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
    const liste = karten(teil);
    // Nothing links inside the cards but the manufacturer source (the product pages are not in the collections of the
    // unit tests; the link of a name with a product page: its own test below) and the notes under the marks (their
    // links: the tests of those notes; the Ours Furtif, 2 January 2027, has none).
    const links = liste.flatMap((k) =>
      tags(k.markenHinweis ? k.html.replace(k.markenHinweis.html, '') : k.html, 'a').map((a) => a.href),
    );
    expect(links).toEqual([SHARPAL_QUELLE]);
    expect(
      liste.filter((k) => k.markenHinweis).map((k) => [k.id, k.markenHinweis!.links.length]),
      'cards with a note under the marks, and its links',
    ).toEqual([
      ['set-silent-bushcraft-xxxl-sharpal-129n', 1],
      ['set-outdoor-ninja-the-legend-xxxl', 2],
      ['set-oedland-xxl-20-cm', 2],
      ['set-ours-furtif-xl-wildo-striker', 0],
    ]);
    for (const { id, bloecke: bl } of liste) {
      expect(bl[0].titel, `${id}: rod`).toBe(`${BLOCKTITEL[sprache].stab}: ${SETS[id].stabName[sprache]}`);
      expect(bl[1].titel, `${id}: striker`).toBe(`${BLOCKTITEL[sprache].striker}: ${SETS[id].strikerName[sprache]}`);
    }
    const klein = [...teil.matchAll(/<p class="klein">([\s\S]*?)<\/p>/g)].map((m) => text(m[1]));
    expect(klein).toEqual([...fall.datenstand]);
  });

  it('links the name of a set with a product page to that page, in the h4; the names of the others stay text', async () => {
    const pfad = sprache === 'de' ? 'vergleichstest/beispiel-set/' : 'en/comparison/example-set/';
    const html = await container.renderToString(Messdaten, {
      props: { produkte: produkteAusDateien(), sprache, produktseiten: { 'set-newaner-xxl': pfad } },
    });
    const liste = karten(html);
    const mitLink = liste.filter((k) => /<a\b/.test(k.name.html));
    expect(mitLink.map((k) => k.id)).toEqual(['set-newaner-xxl']);
    expect(mitLink[0].name.html).toBe(
      `<h4 class="set-karte-name" id="set-newaner-xxl-name"><a href="${url(pfad)}">${SETS['set-newaner-xxl'].name[sprache]}</a></h4>`,
    );
    // The name links once: no other link to the product page in the card.
    expect(tags(mitLink[0].html, 'a').filter((a) => a.href === url(pfad))).toHaveLength(1);
  });

  it('shows the thumbnail of a set only where src/lib/set-fotos.ts has its photo: before the name, 80 px, with its alt text', async () => {
    const liste = karten(messteil(await rendern(sprache)));
    expect(Object.keys(SET_FOTOS).sort(), 'sets with a photo (control)').toEqual(Object.keys(FOTOS).sort());
    for (const k of liste) {
      if (!(k.id in FOTOS)) {
        expect(k.bilder, `${k.id}: images`).toEqual([]);
        expect(k.kopf, `${k.id}: picture`).not.toMatch(/<picture\b/);
        continue;
      }
      const [bild] = k.bilder;
      expect(bild.alt, `${k.id}: alt text`).toBe(FOTOS[k.id][sprache]);
      expect(SET_FOTOS[k.id].alt[sprache], `${k.id}: alt text in set-fotos.ts`).toBe(FOTOS[k.id][sprache]);
      expect([bild.class, bild.sizes, bild.loading], `${k.id}: the image`).toEqual(['set-karte-bild', '80px', 'lazy']);
      expect(Number(bild.width) > 0 && Number(bild.height) > 0, `${k.id}: width and height against layout shifts`).toBe(
        true,
      );
      // Built from the file in the repository (astro:assets), AVIF with WebP, no foreign server.
      const quellen = [...tags(k.kopf, 'source').map((x) => x.srcset), bild.srcset, bild.src].join(' ');
      expect(quellen, `${k.id}: sources`).not.toMatch(/https?:\/\//);
      expect(tags(k.kopf, 'source').map((x) => x.type)).toEqual(['image/avif']);
      // (the built page has a .webp file, the container of the unit tests the image endpoint with f=webp)
      expect(bild.src, `${k.id}: fallback`).toMatch(/\.webp(?:\?|$)|[?&]f=webp(?:&|$)/);
      // Before the name in the head, in a picture of its own.
      const picture = element(k.kopf, /<picture\b[^>]*>/);
      expect(k.kopf.indexOf(picture), `${k.id}: picture before the name`).toBeLessThan(k.kopf.indexOf(k.name.html));
      expect(k.name.html, `${k.id}: no image in the heading`).not.toMatch(/<img\b/);
    }
    expect(liste.filter((k) => k.bilder.length > 0).map((k) => k.id)).toEqual(Object.keys(FOTOS));
  });

  it("shows the usable share of every set's rod with a decorative bar on one scale: the longest rod fills it", async () => {
    const teil = messteil(await rendern(sprache));
    const liste = karten(teil);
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
    for (const k of liste) {
      const sid = k.id;
      const wert = k.werte[ANTEIL];
      const { gesamt, nutzbar } = STABLAENGEN[SETS[sid].stab];
      const { svg, rects } = balken(wert);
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
      expect(wert.html, `${sid}: text in the bar`).not.toMatch(/<(?:title|desc|text|foreignObject)\b/i);
      // The value: the usable length with its unit, then the share in whole percent with its mark, next to its bar.
      const prozent = /(\d+)\u00a0%/.exec(wert.html.replace(/<[^>]*>/g, ' '));
      expect(prozent, `${sid}: share`).not.toBeNull();
      expect(wert.text, `${sid}: share as read`).toMatch(
        new RegExp(`^\\S+ cm \\d+ % ${KARTE[sprache].anteilVon}, ${B[sprache]}$`),
      );
      expect(rein(gezeigt(wert.dds[1].html)), `${sid}: share as shown`).toBe(
        KARTE[sprache].anteilSichtbar(prozent![1]),
      );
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
      // The filled part of the bar shows the number of the value.
      expect(Math.round((100 * breiteNutzbar) / breiteGesamt), `${sid}: bar and number`).toBe(Number(prozent![1]));
      if (breiteGesamt === 100) voll.push(sid);
    }
    expect(voll, 'sets with the rod filling the bar').toEqual(['set-silent-bushcraft-xxxl-sharpal-129n']);
    expect(liste.length, 'one bar per set').toBe(IDS.sets.length);
    // No bar outside the value of the share: none in the other values, none in the blocks or anywhere else in the card.
    expect(
      liste.flatMap((k) => k.werte.filter((w, j) => j !== ANTEIL && /<svg\b/.test(w.html)).map(() => k.id)),
      'bars in other values',
    ).toEqual([]);
    // Only bars count as bars: the drawings of a card are its one bar and, in its marks, one star per mark (the stars
    // of the ribbons, checked in the test of the marks), nothing else.
    expect(
      liste
        .filter(
          (k) =>
            JSON.stringify(tags(k.html, 'svg').map((s) => s.class)) !==
            JSON.stringify(['balken', ...(k.marken ?? []).map(() => 'set-marke-stern')]),
        )
        .map((k) => [k.id, tags(k.html, 'svg').map((s) => s.class)]),
      'cards with another drawing than their bar and the stars of their marks',
    ).toEqual([]);
    expect(
      liste.filter((k) => (k.marken ?? []).length > 0).length,
      'cards with marks, so with stars beside the bar (control)',
    ).toBeGreaterThan(0);
  });

  it('gives each mark the form of a ribbon: a star hidden from assistive technology, then its words in a span, nothing else', async () => {
    const liste = karten(messteil(await rendern(sprache)));
    const mitMarken = liste.filter((k) => k.marken !== null);
    expect(mitMarken.flatMap((k) => k.marken!).length, 'marks on the page (control)').toBeGreaterThan(1);
    const name = (e: string) => /^<([a-z0-9]+)/i.exec(e)![1].toLowerCase();
    for (const k of mitMarken) {
      const marken = kinder(element(k.kopf, /<ul\b[^>]*class="set-marken"[^>]*>/)).elemente;
      expect(
        marken.map((li) => [name(li), attribute(li)]),
        `${k.id}: the marks, list items without attributes`,
      ).toEqual(marken.map(() => ['li', {}]));
      for (const [i, li] of marken.entries()) {
        const wo = `${k.id}, mark ${i + 1}`;
        const { elemente, text: lose } = kinder(li);
        expect([elemente.map(name), lose], `${wo}: the star, then the words, no loose text`).toEqual([
          ['svg', 'span'],
          '',
        ]);
        const [stern, worte] = elemente;
        // Decoration: hidden from assistive technology and not focusable, no role, label or title of its own, drawn
        // inline (one path in the colour of the text, no image file and no reference to another one).
        expect(attribute(stern), `${wo}: the star`).toEqual({
          class: 'set-marke-stern',
          viewbox: '0 0 24 24',
          'aria-hidden': 'true',
          focusable: 'false',
        });
        expect(kinder(stern).elemente.map(name), `${wo}: inside the star`).toEqual(['path']);
        expect(Object.keys(attribute(kinder(stern).elemente[0])).sort(), `${wo}: the path`).toEqual(['d', 'fill']);
        expect(attribute(kinder(stern).elemente[0]).fill, `${wo}: its colour`).toBe('currentColor');
        expect(text(stern), `${wo}: text in the star`).toBe('');
        // The words: a span without attributes, its text the mark (what the list item gives assistive technology).
        expect(attribute(worte), `${wo}: the span`).toEqual({});
        expect(text(worte), `${wo}: the words`).toBe(k.marken![i]);
        expect(text(li), `${wo}: the text of the mark, the words alone`).toBe(k.marken![i]);
      }
    }
  });

  it('a rod without usable or overall length: no share and no bar; the scale follows the longest rod', async () => {
    const produkte = produkteAusDateien();
    const m = (id: string) => produkte.find((x) => x.id === id)!.data.messungen as Record<string, unknown>;
    delete m('stab-wildo-fire-flash-pro-large').nutzbare_stablaenge_cm;
    delete m('stab-exotac-polystriker-xl').gesamtlaenge_cm;
    m('stab-ours-furtif-xl').gesamtlaenge_cm = 46.6; // twice the Silent Bushcraft XXXL: now the longest
    stand.produkte = produkte;
    const liste = karten(messteil(await rendern(sprache)));
    const wert = (sid: string) => karteVon(liste, sid).werte[ANTEIL];
    const anteil = (sid: string) =>
      karteVon(liste, sid).bloecke[0].reihen.find((r) => r.label.startsWith(SPALTEN.staebe[4][sprache]))!;
    for (const [sid, nutzbar] of [
      ['set-wildo-fire-flash-pro-large', LEER[sprache]],
      ['set-exotac-polystriker-xl', '5 cm'],
    ] as const) {
      // No share and no bar: the value only has the usable length (or its empty text, without unit), the block says no
      // data.
      expect(wert(sid).text, `${sid}: value`).toBe(nutzbar);
      expect(balken(wert(sid)).svg, `${sid}: bar`).toEqual([]);
      expect(wert(sid).html, `${sid}: share`).not.toMatch(/set-anteil|set-prozent/);
      expect(wert(sid).dds.length, `${sid}: definitions`).toBe(1);
      expect(anteil(sid).text, `${sid}: share in the block`).toBe(LEER[sprache]);
    }
    expect(
      wert('set-ours-furtif-xl-wildo-striker').dds.map((d) => d.attr),
      'with a share (control)',
    ).toEqual([{}, { class: 'set-anteil' }]);
    const breiten = (sid: string) => balken(wert(sid)).rects.map((x) => Number(x.width));
    expect(wert('set-ours-furtif-xl-wildo-striker').text).toBe(`7 cm ${KARTE[sprache].anteil(15)}`);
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

  it('has no landmark inside a section: the hint on the buffer is a plain box; nothing handwritten', async () => {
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

  it('the reading aid of the introduction names two lines of "Alle Maße" by their blocks, and every card has both (23 December 2026)', async () => {
    const teil = messteil(await rendern(sprache));
    const prosa = element(teil, /<div\b[^>]*class="prose"[^>]*>/);
    const einleitung = [...prosa.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map((m) => text(m[1]));
    const { satz, beispiele, zitat } = LESEHILFE[sprache];
    expect(
      einleitung.flatMap((a) => a.split(/(?<=[.!?])\s+(?=\p{Lu})/u)),
      'the reading aid, a sentence of the introduction',
    ).toContain(satz);
    // The blocks the sentence quotes, in its order, are those of the examples.
    expect([...satz.matchAll(zitat)].map((m) => m[1])).toEqual(beispiele.map((b) => b.block));
    const liste = karten(teil);
    expect(liste.length, 'cards').toBeGreaterThan(0);
    const fehlen = liste.flatMap((k) =>
      beispiele
        .filter(({ block, zeile }) => {
          const b = k.alle.filter((x) => x.titel === block || x.titel.startsWith(`${block}: `));
          return b.length !== 1 || b[0].reihen.filter((r) => zeile.test(r.label)).length !== 1;
        })
        .map(({ block, zeile }) => `${k.id}: block „${block}“ with a line ${zeile}`),
    );
    expect(fehlen, 'lines of the reading aid missing on a card').toEqual([]);
    // "alles Weitere": the examples are not among the values on the card (the usable handle and the buffer, the
    // examples until 25 December 2026, are on it since then).
    expect(
      liste.flatMap((k) =>
        k.werte.filter((w) => beispiele.some((b) => b.karte.test(w.label))).map((w) => `${k.id}: ${w.label}`),
      ),
      'examples of the reading aid on the card',
    ).toEqual([]);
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
    expect(absaetze, 'paragraphs before the cards').toEqual([
      typeof fall.einleitung === 'string' ? fall.einleitung : expect.stringMatching(fall.einleitung),
    ]);
    expect(absaetze[0].match(fall.zuendtest), 'ignition tests or quality in the introduction').toBeNull();
    // The cards replaced the table: the introduction speaks of cards, no longer of a table, its rows or columns.
    expect(absaetze[0].match(fall.tabellenwort), 'table, row or column in the introduction').toBeNull();
    expect(absaetze[0]).toMatch(sprache === 'de' ? /\bKarten?\b/ : /\bcards?\b/);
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

  it('calls the cards an overview: the meta description a product overview with the counts, no "Vergleichstabelle" on the page', async () => {
    const html = await rendern(sprache);
    const meta = tags(html, 'meta');
    const beschreibung = meta.filter((m) => m.name === 'description').map((m) => m.content);
    expect(beschreibung, 'meta description').toEqual([fall.beschreibung]);
    expect(
      meta.filter((m) => m.property === 'og:description').map((m) => m.content),
      'og:description',
    ).toEqual([fall.beschreibung]);
    // SEO duties (skill seo-check): 50 to 160 characters.
    expect([...fall.beschreibung].length, 'length of the description').toBeGreaterThanOrEqual(50);
    expect([...fall.beschreibung].length, 'length of the description').toBeLessThanOrEqual(160);
    expect(fall.beschreibung, 'a table in the description').not.toMatch(sprache === 'de' ? /tabelle/i : /\btable\b/i);
    const sichtbar = text(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' '));
    expect(sichtbar.match(fall.vergleichstabelle), 'the cards called a table on the page').toBeNull();
    expect(html.match(fall.vergleichstabelle), 'the cards called a table in the HTML').toBeNull();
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
    // Besides it only the sentence that no manufacturer supplied a set (24 December 2026), once, above the cards.
    const herkunft = SETS_SAETZE[sprache].herkunft;
    expect(teil.split(herkunft).length - 1, 'the sentence on the origin of the sets').toBe(1);
    expect(
      text(teil.replace(HERSTELLER_SATZ[sprache], ' ').replace(herkunft, ' ')).match(
        /Händler|retailer|Hersteller|manufacturer/i,
      ),
      'retailer or maker besides them',
    ).toBeNull();
  });

  it('says each of the three sentences of 24 December 2026 once, under "Sets (13)": not in the head, not in the meta description or the structured data', async () => {
    const html = await rendern(sprache);
    const neu = SETS_SAETZE[sprache];
    const ohneTags = (h: string) =>
      entitaeten(h.replace(/<[^>]*>/g, ''))
        .replace(/\s+/g, ' ')
        .trim();
    const sichtbar = ohneTags(html.replace(/<(script|style|head)\b[\s\S]*?<\/\1>/g, ' '));
    const abschnitt = ohneTags(element(messteil(html), /<section\b[^>]*aria-labelledby="sets"[^>]*>/));
    for (const satz of [neu.keineBewertung, neu.herkunft, neu.setFinder.satz]) {
      expect(sichtbar.split(satz).length - 1, `„${satz}“ on the page`).toBe(1);
      expect(abschnitt, `„${satz}“ in the section of the sets`).toContain(satz);
    }
    // nothing of them before the section of the products (the head with lead and status box), nor in the head of the
    // document (title, description, og) or the JSON-LD
    const vorher = ohneTags(html.slice(0, html.search(/<h2\b[^>]*>\s*(?:Produkte im Vergleich|Products compared)/)));
    expect(vorher.length, 'the part before the products (control)').toBeGreaterThan(100);
    const kopf = html.match(/<head\b[\s\S]*?<\/head>/)?.[0] ?? '';
    const ld = JSON.stringify(jsonLd(html));
    for (const stueck of [
      'Bewertung der Qualität',
      'rating of quality',
      'selbst gekauft',
      'bought all',
      neu.setFinder.satz,
    ])
      expect([vorher, kopf, ld].filter((x) => x.includes(stueck)).length, `„${stueck}“ above or in the head`).toBe(0);
  });

  it('shows the material of the Sharpal edges as manufacturer data with its source; no material for the Exotac; no reference striker', async () => {
    const html = await rendern(sprache);
    const teil = messteil(html);
    const satz = (id: string) => karteVon(teil, id);
    // The note line of the striker block of the Sharpal's set: the operator's note, then the manufacturer sentence with its one link.
    const sharpal = satz('set-silent-bushcraft-xxxl-sharpal-129n').bloecke[1].reihen.at(-1)!;
    expect(sharpal.label).toBe(SPALTEN.striker.at(-1)![sprache]);
    expect(sharpal.html).toBe(SHARPAL_HINWEIS[sprache]);
    expect(tags(sharpal.html, 'a').map((a) => a.href)).toEqual([SHARPAL_QUELLE]);
    // The source is the one of the product file.
    expect((roh('striker-sharpal-129n.json').herstellerangaben as Record<string, string>).quelle_url).toBe(
      SHARPAL_QUELLE,
    );
    // No material on the card and in the blocks of the Exotac set (its rod, striker and cord), nor anywhere else in the
    // cards but the Sharpal sentence.
    const exotac = satz('set-exotac-polystriker-xl');
    expect(
      [
        exotac.name.text,
        ...exotac.werte.map((w) => w.text),
        ...(exotac.marken ?? []),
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
    const liste = karten(teil);
    const verschieden = (k: 0 | 1) => new Set(liste.map((x) => x.bloecke[k].titel)).size;
    expect([verschieden(0), verschieden(1), liste.length]).toEqual([12, 11, 13]);
    // The tested product has no card: the cards are the sets with measurements, in the same order.
    expect(liste.map((x) => x.id)).toEqual(ORDNUNG.map(([id]) => id));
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

describe('the sentence that all measured sets are bought myself (operator, 24 December 2026)', () => {
  // „Alle gemessenen Sets sind selbst gekauft, keins hat ein Hersteller gestellt.“ is a fixed text of the comparison
  // pages. It may stand only while no product is marked as supplied: every product text (the product pages of the sets)
  // in both languages says `testmuster: selbst-gekauft`, and the schema knows no other origin. A new value of the field
  // (a set supplied by a manufacturer) fails here, and the sentence has to go in both languages
  // (.claude/rules/vergleichstest.md).
  it('every product text says testmuster "selbst-gekauft", and the schema of both collections takes no other origin', () => {
    const texte = (['produkttexte', 'produkttexte-en'] as const).flatMap((name) =>
      produkttexteAusDateien(name).map((t) => [`${name}/${t.id}`, (t.data as { testmuster: string }).testmuster]),
    );
    expect(texte.length, 'product texts (control)').toBeGreaterThan(1);
    expect(texte.filter(([, wert]) => wert !== 'selbst-gekauft')).toEqual([]);
    for (const name of ['produkttexte', 'produkttexte-en'] as const) {
      const schema = collections[name].schema as unknown as {
        shape: { testmuster: { options?: readonly string[] } };
        safeParse: (x: unknown) => { success: boolean };
      };
      expect(schema.shape.testmuster.options, `${name}: the values of testmuster`).toEqual(['selbst-gekauft']);
      // control: a real text as written passes, the same text with another origin or without one does not
      const roh = produkttexteAusQuellen(name === 'produkttexte' ? 'de' : 'en')[0].daten;
      expect(schema.safeParse(roh).success, `${name}: a real text`).toBe(true);
      for (const anders of ['vom-hersteller-gestellt', 'gestellt', undefined])
        expect(schema.safeParse({ ...roh, testmuster: anders }).success, `${name}: testmuster ${anders}`).toBe(false);
    }
  });

  it.each(SPRACHEN)('%s: the comparison page says it, as SETS_SAETZE has it', async (sprache) => {
    const html = await rendern(sprache);
    expect(text(html).split(SETS_SAETZE[sprache].herkunft).length - 1).toBe(1);
  });
});

describe('llms.txt with the measurements', () => {
  /** llms.txt and its line on the comparison page. */
  const vergleichZeile = async () => {
    const inhalt = await (await llmsTxt({} as Parameters<typeof llmsTxt>[0])).text();
    const zeilen = inhalt.split('\n').filter((z) => z.includes(`(${absoluteUrl('vergleichstest/')})`));
    expect(zeilen, 'lines on the comparison page').toHaveLength(1);
    return { inhalt, zeile: zeilen[0] };
  };
  /** What the line says of the cards: the overview with the counts of the real data. */
  const UEBERSICHT =
    'Stand der Tests; Übersicht mit meinen eigenen Maßen von 12 Stäben, 11 Strikern und 13 Sets, je Set eine Karte mit aufklappbaren Details (der Puffer ist berechnet und noch nicht in der Praxis geprüft)';
  /** The general product table as llms.txt announces it, while it has a product. */
  const PRODUKTTABELLE = 'Produkttabelle (Herstellerangaben getrennt von eigenen Messwerten) und ';

  it('names the overview with 12 rods, 11 strikers and 13 sets, one card per set, as measurements, without provenance or retailer value; no product table while it is empty', async () => {
    // Control: the general product table of the comparison pages is empty with the real data (it lists the products
    // with a test of their own and those without measurements; every product file has measurements, none a test).
    expect(
      DATEIEN.filter((d) => roh(d).eigenerTest !== undefined || roh(d).messungen === undefined),
      'products of the general table (control)',
    ).toEqual([]);
    const { inhalt, zeile } = await vergleichZeile();
    // The cards are an overview, not a table (operator's decision 2 of 18 December 2026). The product table is
    // announced only while it has a product (an empty table is not on the page): the line is the status and the cards.
    expect(zeile).toBe(`- [Vergleichstest](${absoluteUrl('vergleichstest/')}): ${UEBERSICHT}`);
    expect(zeile.match(/tabelle/gi), 'tables in the line').toBeNull();
    expect(inhalt.match(/Vergleichstabelle|comparison table/i), 'llms.txt').toBeNull();
    expect(inhalt, 'the product table anywhere in llms.txt').not.toMatch(/Produkttabelle|product table/i);
    // Since 17 December 2026: no word on ignition tests and no summary of the test method (it has its own line).
    expect(zeile).not.toMatch(/Zündtest/);
    expect(zeile).not.toContain('Kurzfassung der Testmethode');
    expect(zeile).toMatch(/\(der Puffer ist berechnet und noch nicht in der Praxis geprüft\)$/);
    // No minimum cord anywhere in llms.txt (operator, 25 December 2026).
    expect(inhalt.match(MINDESTSCHNUR), 'the minimum cord in llms.txt').toBeNull();
    expect(zeile).not.toMatch(/getestet|Testergebnis/);
    for (const muster of [...INTERN, ...HAENDLER]) expect(inhalt, `${muster}`).not.toMatch(muster);
  });

  /** Products that put the general product table on the page: each added to the real data on its own. */
  const ALLGEMEIN: [string, (produkte: Produkt[]) => Produkt[]][] = [
    [
      'a rod with a test of its own and no measurements',
      (produkte) => [
        ...produkte,
        {
          id: 'synthetisch-getestet',
          collection: 'produkte',
          data: {
            name: 'Synthetisch getestet',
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
        } as unknown as Produkt,
      ],
    ],
    [
      'a striker without measurements and without a test',
      (produkte) => [
        ...produkte,
        {
          id: 'synthetisch-ohne-messungen',
          collection: 'produkte',
          data: {
            name: 'Synthetisch ohne Messungen',
            kategorie: 'striker',
            herstellerangaben: {},
            linkshaender: 'ungeprueft',
            kinderfreundlich: 'ungeprueft',
          },
        } as unknown as Produkt,
      ],
    ],
    [
      'a measured set that has a test of its own too',
      (produkte) =>
        produkte.map((x) =>
          x.id === 'set-newaner-xxl'
            ? ({
                ...x,
                data: {
                  ...x.data,
                  eigenerTest: {
                    getestet_am: new Date('2026-12-01T00:00:00Z'),
                    tester: 'Test Person',
                    gemessen: {},
                    bewertung: { funken: 3 },
                  },
                },
              } as Produkt)
            : x,
        ),
    ],
  ];
  it.each(ALLGEMEIN)('announces the product table once, before the status, as soon as it has %s', async (_, mit) => {
    stand.produkte = mit(produkteAusDateien());
    expect(
      (stand.produkte as Produkt[]).filter((x) => x.data.eigenerTest || !x.data.messungen).length,
      'products of the general table (control)',
    ).toBe(1);
    const { inhalt, zeile } = await vergleichZeile();
    // The counts of the cards stay those of the measured products; the product table comes first, once.
    expect(zeile).toBe(`- [Vergleichstest](${absoluteUrl('vergleichstest/')}): ${PRODUKTTABELLE}${UEBERSICHT}`);
    expect(zeile.match(/tabelle/gi), 'tables in the line').toEqual(['tabelle']);
    expect(inhalt.match(/Produkttabelle/g), 'the product table in llms.txt').toEqual(['Produkttabelle']);
    expect(inhalt.match(/Vergleichstabelle|comparison table/i), 'llms.txt').toBeNull();
  });
});

describe('sentences on the dates of the data under the cards, with changed data', () => {
  type Messungen = Record<string, unknown> & { stand: Record<string, unknown> };
  /** The measurements of one product, or of every product of a category, to change them. */
  const von = (liste: Produkt[], id: string) => liste.find((x) => x.id === id)!.data.messungen as Messungen;
  const alle = (liste: Produkt[], kategorie: string) =>
    liste.filter((x) => x.data.kategorie === kategorie && x.data.messungen).map((x) => x.data.messungen as Messungen);
  const ohne = (m: Messungen, ...felder: string[]) => felder.forEach((f) => delete m[f]);
  type Saetze = Record<Tabelle, string[]>;
  // `loch`: the one sentence on the hole diameters of rods and strikers together, after the sentences of the tables.
  // Where the rod diameters come from (own measurement or photo) has no sentence of its own since 17 December 2026 (the
  // line "Herkunft Durchmesser" of the block "Stab" says it): the scenarios that change it check that none appears.
  // Since 2 January 2027 (operator) every diameter and hole of the real data is an own measurement: the scenarios give
  // some of them a photo.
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
        von(liste, 'stab-oedland-xxl-20-cm').durchmesser_herkunft = 'foto';
        for (const m of alle(liste, 'feuerstahl')) delete m.stand.durchmesser;
        von(liste, 'stab-bushmen-hardy-xl').stand.laengen = new Date('2026-11-22');
        for (const m of alle(liste, 'striker')) delete m.stand.kanten;
        // every striker hole from a photo but that of the Sharpal
        for (const m of alle(liste, 'striker')) if (m.loch_mm !== undefined) m.loch_herkunft = 'foto';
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
        // every rod hole from a photo but that of the Bushmen; the diameters and the striker holes as in the real data
        for (const m of alle(liste, 'feuerstahl')) if (m.loch_mm !== undefined) m.loch_herkunft = 'foto';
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
      // The sentences under the cards, as written (no tags inside, entities decoded): no " ." or ";." left over. They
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
    const satz = karteVon(html, 'set-exotac-polystriker-xl');
    expect(satz.bloecke[1].reihen.at(-1)!.html).toBe(
      `Rastet im Griff ein. Kanten laut Hersteller aus Hartmetall (<a href="${quelle}">Quelle</a>).`,
    );
  });
});

// --- Every value in its place, rods and strikers without a set, order, terms ----------------------------------------
//
// - Every value of every rod, striker and set reaches the page, in exactly the right place: the card of each set (its
//   name, its rank among all sets, its rod's usable length with unit, share and bar, the sharp edges of its striker,
//   the marks of its ratings "ja") and the four blocks under "Alle Maße" (rod, striker, cord, suitability), each block
//   line by line as a whole, the mark "Annahme" / "assumption" after the free cord length of a set whose striker
//   extension is an assumption. The expected texts come from the product files alone, with number format, share,
//   ranges, the rank (plaetzeSoll) and the words of the glossary worked out here, not with the helpers of the page; a
//   rod shared by two sets (Bushmen Hardy XL) shows the same block in both. A field of `messungen` that neither the
//   card nor the blocks show (and that is not one of those left out on purpose) fails, so a new field of the import
//   cannot get lost. With changed data too: empty values ("keine Angabe" without a unit, no share and no bar), a striker
//   whose note line is the manufacturer sentence alone, a rod without a note (no line), the ranks and the order of the
//   cards that follow from the changes.
// - The order of the cards with ties made on purpose (sets added with the values of another set): the same rank, then
//   the name in the language of the page decides, not the id and not the order of the files; a rank shared by three.
// - A rod or striker with measurements that is in no set stops the build, in both languages: an extra rod, an extra
//   striker, the rod and striker of a removed set. Not so a rod without measurements, or a set removed whose rod and
//   striker are still in another set (control).
// - "Begriffe erklärt" / "Terms explained": closed as delivered, below the cards and the hint box, with every term of
//   the three old tables (the paracord extension of rod and striker in one) and one term for every calculated value,
//   with its mark; the usable rod length explained in the words of the test method (operator's decision of 22 December
//   2026). The hint box and the sentences on the dates stand outside every collapsible block.
// - No "kein Hinweis" / "none" anywhere on the pages, and no empty value line.

/** The words of the page for the keys of the files (docs/glossar.md), per language; not taken from the component. */
const WOERTER: Record<
  Sprache,
  {
    bauart: Record<string, string>;
    herkunft: Record<string, string>;
    schnurmessung: Record<string, string>;
    /** The former mark of a diameter from a photo (no longer on the cards) and the mark after a free cord length that rests on an assumption. */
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

/** The fields of `messungen` the card of a set and its blocks show, per category of the product. */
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
    'notiz',
    'notiz_en',
  ],
};
/**
 * Left out of the card and the blocks on purpose: shown in the sentences under the cards, or never (spec; the minimum
 * cord never since 25 December 2026).
 */
const NICHT_IN_BLOECKEN = ['tester', 'stand', 'loch_herkunft', 'volumen_cm3', 'herkunft_intern', 'mindestschnur_cm'];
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
 * The rank of every set by measurements, worked out from the products alone (not with the helpers of the page): for
 * each of five values (usable rod length, overall rod length, free cord length, rod diameter, usable striker handle)
 * the place of a set is 1 plus the number of sets with a larger value (values the same to 0.01 share a place), a
 * missing value the last place (the number of sets); the rank is 1 plus the number of sets whose places add up to less
 * (all sets have five places, so the sum orders as the mean does). Set id to rank.
 */
function plaetzeSoll(produkte: Produkt[]): Map<string, number> {
  const sets = produkte.filter((x) => x.data.kategorie === 'set' && x.data.messungen);
  const m = (id: string) => produkte.find((x) => x.id === id)!.data.messungen as Werte;
  const werte = new Map(
    sets.map((x) => {
      const w = x.data.messungen as Werte;
      const s = m(kennung(w.stab));
      const k = m(kennung(w.striker));
      return [
        x.id,
        [s.nutzbare_stablaenge_cm, s.gesamtlaenge_cm, w.freie_laenge_cm, s.durchmesser_mm, k.nutzbarer_griff_cm].map(
          (v) => (v === undefined ? undefined : Math.round(Number(v) * 100)),
        ),
      ];
    }),
  );
  const summe = new Map(
    sets.map((x) => [
      x.id,
      werte
        .get(x.id)!
        .reduce(
          (sum: number, v, i) =>
            sum +
            (v === undefined ? sets.length : 1 + sets.filter((y) => (werte.get(y.id)![i] ?? -Infinity) > v).length),
          0,
        ),
    ]),
  );
  return new Map(sets.map((x) => [x.id, 1 + sets.filter((y) => summe.get(y.id)! < summe.get(x.id)!).length]));
}
/** The ids of the sets in the order their cards must have: rank, then the name in the language of the page. */
function ordnungSoll(produkte: Produkt[], sprache: Sprache): string[] {
  const plaetze = plaetzeSoll(produkte);
  const name = (p: Produkt) => (sprache === 'en' ? (p.data.name_en ?? p.data.name) : p.data.name);
  return produkte
    .filter((x) => x.data.kategorie === 'set' && x.data.messungen)
    .sort(
      (a, b) =>
        plaetze.get(a.id)! - plaetze.get(b.id)! || name(a).localeCompare(name(b), sprache === 'en' ? 'en-GB' : 'de'),
    )
    .map((x) => x.id);
}

/**
 * What the card of a set and its four blocks must show, from the data of the products alone: name, the note under it,
 * the five values of the card (rank, usable rod length with unit and share, sharp edges, usable handle with unit, buffer
 * with unit and its mark on the label, or "keine Schnur"), the marks, the blocks with title and lines
 * (label, text; the free cord length with its mark "Annahme" where the striker extension is an assumption), the block
 * of the ratings, the links in the blocks.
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
  const sets = produkte.filter((x) => x.data.kategorie === 'set' && x.data.messungen).length;
  const cm = (wert: unknown) => (wert === undefined ? LEER[sprache] : `${z(wert)} cm`);
  const nutzbar = cm(s.nutzbare_stablaenge_cm);
  const labels = kartenLabels(sprache, m);
  return {
    name: name(set),
    hinweis: hinweisSoll(sid, m, sprache),
    werte: [
      [labels[0], KARTE[sprache].platz(plaetzeSoll(produkte).get(sid)!, sets)],
      [labels[1], anteil === undefined ? nutzbar : `${nutzbar} ${KARTE[sprache].anteil(anteil)}`],
      [labels[KANTEN], z(k.scharfe_kanten)],
      [labels[GRIFF], cm(k.nutzbarer_griff_cm)],
      [labels[PUFFER], m.schnurmessung === 'keine-schnur' ? w.schnurmessung['keine-schnur'] : cm(m.puffer_cm)],
    ],
    marken: markenSoll(sprache, set.data),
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
          // A free cord length that rests on an assumed striker extension carries the mark, after one space.
          [
            L('sets', 'frei'),
            m.freie_laenge_cm !== undefined && m.striker_verlaengerung_annahme === true
              ? `${z(m.freie_laenge_cm)} ${w.annahme}`
              : z(m.freie_laenge_cm),
          ],
          [L('sets', 'gesamt'), z(s.gesamtlaenge_cm)],
          // So does the buffer (operator, 25 December 2026).
          [
            L('sets', 'puffer'),
            m.puffer_cm !== undefined && m.striker_verlaengerung_annahme === true
              ? `${z(m.puffer_cm)} ${w.annahme}`
              : z(m.puffer_cm),
          ],
          [L('sets', 'messung'), wort(w.schnurmessung, m.schnurmessung)],
          // The own note that stands under the name is not repeated here.
          ...hinweis('sets', sid === NOTIZ_AUF_KARTE ? undefined : notiz(m)),
        ],
      },
    ],
    eignung: {
      titel: BLOCKTITEL[sprache].eignung,
      zeilen: eignungSoll(
        sprache,
        set.data,
        s.gesamtlaenge_cm as number | undefined,
        k.scharfe_kanten as number | undefined,
      ),
    },
    links: material ? [h.quelle_url] : [],
  };
}

/** The same as the page shows it, for the card of one set (kartenliste). */
function istSatz(karte: Karte) {
  return {
    name: karte.name.text,
    hinweis: karte.hinweis?.text ?? null,
    werte: karte.werte.map((x) => [x.label, x.text]),
    marken: karte.marken ?? [],
    bloecke: karte.bloecke.map((b) => ({ titel: b.titel, zeilen: b.reihen.map((r) => [r.label, rein(r.html)]) })),
    eignung: karte.eignung && {
      titel: karte.eignung.titel,
      zeilen: karte.eignung.reihen.map((r) => [r.label, rein(r.html)]),
    },
    links: tags(karte.details, 'a').map((a) => a.href),
  };
}

describe.each(SPRACHEN)('every value of every rod, striker and set in its place (%s)', (sprache) => {
  it('shows every value on the card of its set and in the right block of "Alle Maße", for every set that has the product', async () => {
    const produkte = produkteAusDateien();
    // Every field of the files is shown by the card or the blocks, or left out on purpose.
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
    const liste = karten(messteil(await rendern(sprache)));
    expect(liste.map((x) => x.id).sort(), 'sets').toEqual([...IDS.sets]);
    for (const karte of liste) expect(istSatz(karte), karte.id).toEqual(sollSatz(produkte, karte.id, sprache));
    // Every rod and striker is the block of at least one set (the sets of the files name them all).
    const genannt = (feld: 'stab' | 'striker') => new Set(IDS.sets.map((sid) => SETS[sid][feld]));
    expect([...genannt('stab')].sort(), 'rods in a set').toEqual([...IDS.staebe]);
    expect([...genannt('striker')].sort(), 'strikers in a set').toEqual([...IDS.striker]);
    // The two Bushmen sets share rod and striker: the same blocks in both, the cord their own.
    const [abWerk, optimiert] = ['set-bushmen-hardy-xl-ab-werk', 'set-bushmen-hardy-xl-optimiert'].map(
      (sid) => istSatz(karteVon(liste, sid)).bloecke,
    );
    expect([SETS['set-bushmen-hardy-xl-ab-werk'].stab, SETS['set-bushmen-hardy-xl-optimiert'].stab]).toEqual([
      'stab-bushmen-hardy-xl',
      'stab-bushmen-hardy-xl',
    ]);
    expect(optimiert[0], 'the rod of both Bushmen sets').toEqual(abWerk[0]);
    expect(optimiert[1], 'the striker of both Bushmen sets').toEqual(abWerk[1]);
    expect(optimiert[2], 'the cord of each Bushmen set (control)').not.toEqual(abWerk[2]);
    // Controls of the real data: both marks, one mark, none (the marks only for a "ja").
    expect(
      ['set-forest-fundamentals-beast-8-zoll', 'set-oedland-xxl-20-cm', 'set-newaner-xxl'].map(
        (sid) => karteVon(liste, sid).marken,
      ),
    ).toEqual([[KARTE[sprache].marken.kinder, KARTE[sprache].marken.links], [KARTE[sprache].marken.kinder], null]);
  });

  it('with changed data: empty values without unit, share or bar; the manufacturer sentence alone as a note; no line without a note; ranks and order follow', async () => {
    const produkte = produkteAusDateien();
    const m = (id: string) => produkte.find((x) => x.id === id)!.data.messungen as Werte;
    for (const f of ['gesamtlaenge_cm', 'durchmesser_mm', 'durchmesser_herkunft'])
      delete m('stab-light-my-fire-army')[f];
    delete m('stab-exotac-polystriker-xl').bauart;
    delete m('stab-ember-rock-xxl').nutzbare_stablaenge_cm;
    delete m('striker-newaner-xxl').nutzbarer_griff_cm;
    delete m('striker-newaner-xxl').scharfe_kanten;
    delete m('set-newaner-xxl').freie_laenge_cm;
    for (const id of ['striker-sharpal-129n', 'stab-oedland-xxl-20-cm', 'set-bushmen-hardy-xl-optimiert']) {
      delete m(id).notiz;
      delete m(id).notiz_en;
    }
    // A second set without cord (its buffer stays in the file) and a set without a buffer.
    m('set-wildo-fire-flash-pro-large').schnurmessung = 'keine-schnur';
    delete m('set-oedland-xxl-20-cm').puffer_cm;
    // A diameter from a photo, which no rod of the real data has since 2 January 2027 (operator).
    m('stab-newaner-xxl-ohne-holzgriff').durchmesser_herkunft = 'foto';
    stand.produkte = produkte;
    const liste = karten(messteil(await rendern(sprache)));
    for (const karte of liste) expect(istSatz(karte), karte.id).toEqual(sollSatz(produkte, karte.id, sprache));
    // Control of the photo: the line "Herkunft Durchmesser" of the Newaner says it, written out.
    const herkunft = zeilenLabel(
      SPALTEN.staebe.find((x) => x.key === 'herkunft')!,
      sprache,
    );
    expect(
      karteVon(liste, 'set-newaner-xxl')
        .bloecke[0].reihen.filter((r) => r.label === herkunft)
        .map((r) => r.text),
      'the line of the Newaner rod',
    ).toEqual([FOTO[sprache]]);
    // Controls of the note and the buffer: the note of a set without cord follows from its data; without its own note
    // the Bushmen optimiert has none under the name and none in the block; the buffer of a set without cord is "keine
    // Schnur" and without a value "keine Angabe", in neither case with the mark.
    const wildo = karteVon(liste, 'set-wildo-fire-flash-pro-large');
    expect(wildo.hinweis?.text, 'the note of a second set without cord').toBe(
      sprache === 'de' ? 'Ohne Schnur.' : 'No cord.',
    );
    expect(
      [wildo, karteVon(liste, 'set-oedland-xxl-20-cm')].map((k) => [k.werte[PUFFER].label, k.werte[PUFFER].text]),
      'buffer without cord, buffer without a value',
    ).toEqual([
      [KARTE[sprache].labels[PUFFER], WOERTER[sprache].schnurmessung['keine-schnur']],
      [KARTE[sprache].labels[PUFFER], LEER[sprache]],
    ]);
    const optimiert = karteVon(liste, NOTIZ_AUF_KARTE);
    expect(optimiert.hinweis, 'no note under the name without the own note').toBeNull();
    expect(
      optimiert.bloecke[2].reihen.map((r) => r.label),
      'no note line',
    ).not.toContain(SPALTEN.sets.at(-1)![sprache]);
    expect(karteVon(liste, 'set-newaner-xxl').werte[GRIFF].text, 'without usable handle').toBe(LEER[sprache]);
    expect(
      liste.map((x) => x.id),
      'order of the cards',
    ).toEqual(ordnungSoll(produkte, sprache));
    // Controls: the changes reached the page, and the ranks changed.
    expect(
      liste.map((x) => x.id),
      'order of the cards changed (control)',
    ).not.toEqual(ORDNUNG.map(([id]) => id));
    expect(karteVon(liste, 'set-light-my-fire-army').werte[ANTEIL].text, 'without overall length').toBe(
      sprache === 'de' ? '5,6 cm' : '5.6 cm',
    );
    expect(balken(karteVon(liste, 'set-light-my-fire-army').werte[ANTEIL]).svg, 'bar without overall length').toEqual(
      [],
    );
    expect(karteVon(liste, 'set-ember-rock-xxl').werte[ANTEIL].text, 'without usable length').toBe(LEER[sprache]);
    expect(karteVon(liste, 'set-newaner-xxl').werte[2].text, 'without sharp edges').toBe(LEER[sprache]);
    expect(rein(karteVon(liste, 'set-silent-bushcraft-xxxl-sharpal-129n').bloecke[1].reihen.at(-1)!.html)).toBe(
      WOERTER[sprache].material(sprache === 'de' ? 'Wolframkarbid' : 'tungsten carbide'),
    );
  });
});

describe.each(SPRACHEN)('the order of the cards with ties made on purpose (%s)', (sprache) => {
  /** A set added with the measurements of another set (so the same five values and the same rank), its own name. */
  const kopie = (liste: Produkt[], von: string, id: string, name: string, nameEn?: string) => {
    const vorlage = structuredClone(liste.find((x) => x.id === von)!);
    const data = { ...vorlage.data, name, name_en: nameEn } as Produkt['data'];
    if (nameEn === undefined) delete (data as { name_en?: string }).name_en;
    return { ...vorlage, id, data } as Produkt;
  };

  it('puts sets of the same rank in the order of their names in the language of the page, not of their ids', async () => {
    const echt = produkteAusDateien();
    // Three sets with the values of the Newaner: their names before it, after it, and in German after but in English
    // before it; their ids the other way round.
    const liste = [
      ...echt,
      kopie(echt, 'set-newaner-xxl', 'set-zzz-anfang', 'AAA Anfang'),
      kopie(echt, 'set-newaner-xxl', 'set-aaa-ende', 'ZZZ Ende'),
      kopie(echt, 'set-newaner-xxl', 'set-mmm-sprache', 'Zebra Kopie', 'Aardvark copy'),
    ];
    stand.produkte = liste;
    const gerendert = karten(messteil(await rendern(sprache)));
    const ids = gerendert.map((k) => k.id);
    const gleich = ['set-newaner-xxl', 'set-zzz-anfang', 'set-aaa-ende', 'set-mmm-sprache'];
    const plaetze = plaetzeSoll(liste);
    expect(new Set(gleich.map((id) => plaetze.get(id))).size, 'one rank for the four (control)').toBe(1);
    expect(
      ids.filter((id) => gleich.includes(id)),
      'the four of the same rank',
    ).toEqual(
      sprache === 'de'
        ? ['set-zzz-anfang', 'set-newaner-xxl', 'set-mmm-sprache', 'set-aaa-ende']
        : ['set-zzz-anfang', 'set-mmm-sprache', 'set-newaner-xxl', 'set-aaa-ende'],
    );
    // Next to each other, where their rank puts them, the whole list as worked out from the products.
    const start = ids.indexOf('set-zzz-anfang');
    expect(ids.slice(start, start + 4).sort(), 'the four together').toEqual([...gleich].sort());
    expect(ids, 'the whole order').toEqual(ordnungSoll(liste, sprache));
    // Their rank on each card is the same, the next rank is skipped (1, 2, 2, 4).
    const platz = plaetze.get('set-newaner-xxl')!;
    for (const id of gleich) expect(karteVon(gerendert, id).werte[0].text, id).toBe(KARTE[sprache].platz(platz, 16));
    const danach = ids[start + 4];
    expect(plaetze.get(danach), 'the rank after the four').toBe(platz + 4);
  });
});

describe.each(SPRACHEN)('the block "Eignung" / "Suitability" and the marks with changed ratings (%s)', (sprache) => {
  it('shows each of ja, eingeschraenkt, nein and ungeprueft for both ratings as the file has it, whatever the rule would give; a mark only for "ja"', async () => {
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
    // The Silent Bushcraft has "ja" for both in its file: "eingeschraenkt" takes both marks away.
    setzen('set-silent-bushcraft-xxxl-sharpal-129n', 'eingeschraenkt', 'eingeschraenkt');
    stand.produkte = produkte;
    const liste = karten(messteil(await rendern(sprache)));
    const eignung = (sid: string) => karteVon(liste, sid).eignung?.reihen.map((r) => [r.label, r.text]);
    const marken = (sid: string) => karteVon(liste, sid).marken;
    const e = EIGNUNG[sprache];
    const mk = KARTE[sprache].marken;
    expect(eignung('set-light-my-fire-army')).toEqual([[...e.regel.kinder], [e.links, e.werte.ungeprueft]]);
    expect(marken('set-light-my-fire-army')).toEqual([mk.kinder]);
    expect(eignung('set-ember-rock-xxl')).toEqual([
      [e.kinder, e.werte.eingeschraenkt],
      [e.links, e.werte.nein],
    ]);
    expect(marken('set-ember-rock-xxl'), 'no list of marks without a "ja"').toBeNull();
    expect(eignung('set-newaner-xxl')).toEqual([
      [e.kinder, e.werte.nein],
      [e.links, e.werte.eingeschraenkt],
    ]);
    expect(marken('set-newaner-xxl')).toBeNull();
    // "ungeprueft" for children with a rod of 20.3 cm and a striker with two sharp edges: what the rule gives (25 December
    // 2026), the youngest group of the age calculator, no edge rule.
    expect(eignung('set-forest-fundamentals-beast-8-zoll')).toEqual([[e.alter, e.abAlter(5)], [...e.regel.links]]);
    expect(marken('set-forest-fundamentals-beast-8-zoll')).toEqual([mk.links]);
    expect(eignung('set-silent-bushcraft-xxxl-sharpal-129n')).toEqual([
      [e.kinder, e.werte.eingeschraenkt],
      [e.links, e.werte.eingeschraenkt],
    ]);
    expect(marken('set-silent-bushcraft-xxxl-sharpal-129n')).toBeNull();
    // every other card as its file has it, every block of every card in its place
    for (const karte of liste) expect(istSatz(karte), karte.id).toEqual(sollSatz(produkte, karte.id, sprache));
    // No "ja" and no "yes" as a level: a "ja" is the mark, the block only says why.
    for (const karte of liste)
      expect(
        karte.eignung!.reihen.map((r) => r.text).filter((t) => /^(?:ja|yes)\b/i.test(t)),
        karte.id,
      ).toEqual([]);
    // No rating text outside its place: the marks only in the list of marks of the head (and quoted in the note right
    // under them, the Ödland's only: its own test), the labels and rules of the block only in the block "Eignung";
    // nothing of them in the name, the values or the other blocks.
    // the Ödland keeps its "ja" and so its note; the notes on the striker do not depend on the ratings (1 January 2027)
    expect(
      liste.filter((k) => k.markenHinweis).map((k) => k.id),
      'cards with a note under the marks (the Ödland keeps its "ja")',
    ).toEqual([
      'set-silent-bushcraft-xxxl-sharpal-129n',
      'set-outdoor-ninja-the-legend-xxxl',
      'set-oedland-xxl-20-cm',
      'set-ours-furtif-xl-wildo-striker',
    ]);
    for (const karte of liste) {
      const ohneListe =
        karte.marken === null
          ? karte.kopf
          : karte.kopf.replace(element(karte.kopf, /<ul\b[^>]*class="set-marken"/), ' ');
      const kopfOhneMarken = text(karte.markenHinweis ? ohneListe.replace(karte.markenHinweis.html, ' ') : ohneListe);
      const ausserhalb = [
        kopfOhneMarken,
        ...karte.bloecke.flatMap((b) => [b.titel, ...b.reihen.map((r) => `${r.label} ${r.text}`)]),
      ].join(' ');
      // The one exception: the operator's note on the Beast 8 striker names the edge for left-handers (24 December
      // 2026), in its note line.
      const ohneNotiz = ausserhalb.split(BEAST_LINKS_NOTIZ[sprache]).join(' ');
      expect(ausserhalb.split(BEAST_LINKS_NOTIZ[sprache]).length - 1, `${karte.id}: the note on the edge`).toBe(
        karte.id === 'set-forest-fundamentals-beast-8-zoll' ? 1 : 0,
      );
      for (const wort of [
        mk.kinder,
        mk.links,
        e.kinder,
        e.links,
        e.regel.kinder[1],
        e.regel.links[1],
        e.alter,
        e.eineKante,
        e.kantenZusatz.slice(2),
      ])
        expect(ohneNotiz, `${karte.id}: ${wort}`).not.toContain(wort);
    }
    // In the head, the marks come after the values.
    const karte = karteVon(liste, 'set-light-my-fire-army');
    expect(karte.kopf.indexOf('class="set-marken"'), 'marks after the values').toBeGreaterThan(
      karte.kopf.indexOf(karte.werteHtml),
    );
  });
});

describe.each(SPRACHEN)(
  'the block "Eignung" / "Suitability" of the sets without a rating (operator, 25 December 2026) (%s)',
  (sprache) => {
    const e = EIGNUNG[sprache];
    const zeilen = (liste: Karte[], sid: string) => karteVon(liste, sid).eignung?.reihen.map((r) => [r.label, r.text]);

    it('the real data: the age from which the rod is long enough, the edge rule of the set finder under 18, one sharp edge for left-handers, as the operator listed them; the files still say "ungeprueft"', async () => {
      // Controls: the words say "zwei" / "two" sharp edges and "unter 18" / "under 18", as the data files have it.
      expect([REGELN.linkshaender_min_kanten, REGELN.anfaenger_und_unter_18_min_kanten], 'edges of the rules').toEqual([
        2, 2,
      ]);
      expect(ALTERSGRUPPEN_ROH.at(-1), 'the group from 18 (control)').toMatchObject({ von: ERWACHSEN });
      const liste = karten(messteil(await rendern(sprache)));
      expect(liste.map((k) => k.id).sort(), 'cards').toEqual([...IDS.sets]);
      expect(
        IDS.sets.filter((id) => !(id in ALTER_ECHT)),
        'the sets rated "ja" for children (control)',
      ).toEqual(KINDER_JA_ECHT);
      for (const { id } of liste) {
        const datei = roh(`${id}.json`);
        // The ratings of the file stay as they are: "ungeprueft" (or none) where the block says what the rules give.
        if (id in ALTER_ECHT)
          expect(datei.kinderfreundlich ?? 'ungeprueft', `${id}: children in the file`).toBe('ungeprueft');
        else expect(datei.kinderfreundlich, `${id}: children in the file`).toBe('ja');
        if (EINE_KANTE_ECHT.includes(id))
          expect(datei.linkshaender ?? 'ungeprueft', `${id}: left-handers in the file`).toBe('ungeprueft');
        else expect(datei.linkshaender, `${id}: left-handers in the file`).toBe('ja');
        const soll = [
          id in ALTER_ECHT
            ? [e.alter, e.abAlter(ALTER_ECHT[id]) + (KANTEN_ZUSATZ_ECHT.includes(id) ? e.kantenZusatz : '')]
            : [e.regel.kinder[0], e.regel.kinder[1] + (KINDER_JA_ZUSATZ_ECHT.includes(id) ? e.kantenZusatz : '')],
          EINE_KANTE_ECHT.includes(id) ? [e.links, e.eineKante] : [...e.regel.links],
        ];
        expect(zeilen(liste, id), id).toEqual(soll);
        // The operator's list is what the rules give from the data files (rechner.json, set-regeln.json, the products).
        expect(eignungAusDateien(sprache, id), `${id}: the list against the data files`).toEqual(soll);
        // A "ja" keeps its mark on the card, with the edge rule behind the rule too.
        expect(karteVon(liste, id).marken?.includes(KARTE[sprache].marken.kinder) ?? false, `${id}: the mark`).toBe(
          KINDER_JA_ECHT.includes(id),
        );
      }
    });

    it('with changed data: the age groups at their limits without rounding to mm, no edge rule from 18, "noch nicht geprüft" without the measured value', async () => {
      const produkte = produkteAusDateien();
      const m = (id: string) => produkte.find((x) => x.id === id)!.data.messungen as Werte;
      m('stab-exotac-polystriker-xl').gesamtlaenge_cm = 14.95; // 149.5 mm: not 150 (rounded to mm it would be age 9)
      m('stab-lebe-die-wildnis-xxl').gesamtlaenge_cm = 15; // exactly 150 mm
      m('stab-light-my-fire-army').gesamtlaenge_cm = 7.5; // exactly 75 mm, the group from 18
      m('stab-wildo-fire-flash-pro-large').gesamtlaenge_cm = 9.49; // 94.9 mm: not 95
      m('stab-ember-rock-xxl').gesamtlaenge_cm = 9; // from 18, its striker one sharp edge
      delete m('stab-newaner-xxl-ohne-holzgriff').gesamtlaenge_cm;
      delete m('striker-outdoor-ninja-the-legend-xxxl').scharfe_kanten;
      // Behind a "ja" for children: one edge gives the edge rule, two do not, a missing number gives it.
      m('striker-forest-fundamentals-beast-8-zoll').scharfe_kanten = 1;
      m('striker-oedland-xxl-20-cm').scharfe_kanten = 2;
      delete m('striker-sharpal-129n').scharfe_kanten;
      stand.produkte = produkte;
      const liste = karten(messteil(await rendern(sprache)));
      const alter = (n: number, zusatz = false) => [e.alter, e.abAlter(n) + (zusatz ? e.kantenZusatz : '')];
      const ja = (zusatz = false) => [e.regel.kinder[0], e.regel.kinder[1] + (zusatz ? e.kantenZusatz : '')];
      const fall: [string, string[][]][] = [
        ['set-exotac-polystriker-xl', [alter(12), [...e.regel.links]]],
        ['set-lebe-die-wildnis-xxl', [alter(9), [...e.regel.links]]],
        ['set-light-my-fire-army', [alter(18), [...e.regel.links]]],
        ['set-wildo-fire-flash-pro-large', [alter(18), [...e.regel.links]]],
        ['set-ember-rock-xxl', [alter(18), [e.links, e.eineKante]]],
        // Without the overall length nothing to say for children; the striker still has one sharp edge.
        [
          'set-newaner-xxl',
          [
            [e.kinder, e.werte.ungeprueft],
            [e.links, e.eineKante],
          ],
        ],
        // Without the number of edges: "noch nicht geprüft" for left-handers; for children the edge rule of the set
        // finder, which does not offer it under 18 either (`(scharfe_kanten ?? 0) >= 2`).
        ['set-outdoor-ninja-the-legend-xxxl', [alter(9, true), [e.links, e.werte.ungeprueft]]],
        // "ja" for children, the rule with or without the edge rule; for left-handers a "ja" stays the rule, and
        // "ungeprueft" with two edges has nothing more to say.
        ['set-forest-fundamentals-beast-8-zoll', [ja(true), [...e.regel.links]]],
        ['set-oedland-xxl-20-cm', [ja(), [e.links, e.werte.ungeprueft]]],
        ['set-silent-bushcraft-xxxl-sharpal-129n', [ja(true), [...e.regel.links]]],
      ];
      for (const [sid, soll] of fall) expect(zeilen(liste, sid), sid).toEqual(soll);
      // Every card in its place with these data, the other sets as before.
      for (const karte of liste) expect(istSatz(karte), karte.id).toEqual(sollSatz(produkte, karte.id, sprache));
    });
  },
);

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
      // "ab Werk", whose rod and striker stay in the set "optimiert" (that one has a note in src/lib/set-hinweise.ts,
      // so removing it stops the build for that reason: tested with the notes).
      stand.produkte = [...produkteAusDateien().filter((x) => x.id !== 'set-bushmen-hardy-xl-ab-werk'), ohne];
      const liste = karten(messteil(await rendern(sprache)));
      expect(liste.map((x) => x.id)).not.toContain('set-bushmen-hardy-xl-ab-werk');
      expect(liste).toHaveLength(IDS.sets.length - 1);
      // The rank counts the twelve sets that are left.
      expect(liste[0].werte[0].text).toBe(KARTE[sprache].platz(1, IDS.sets.length - 1));
    });
  });
});

/**
 * The buffer in "Begriffe erklärt" (approved outline of 17 December 2026, item 8): the German explanation written out
 * (formula, the sideways position of the striker hand), and the sentence the hint box below the table says, which
 * "Begriffe erklärt" no longer repeats, in both languages as it stood before (the English one only to check it is
 * gone). The term of the minimum cord is gone with it since 25 December 2026 (operator).
 */
const PUFFER_BEGRIFFE = {
  puffer: {
    de: 'freie Schnurlänge minus Stab gesamt minus Stab-Verlängerung, also minus die Strecke vom Schnuraustritt an der Hand bis zur Stabspitze. Die seitliche Lage der Strikerhand ist nicht berücksichtigt.',
    weg: {
      de: 'Negativ heißt: Die freie Schnur reicht rechnerisch nicht bis zur Spitze.',
      en: 'Negative means that the free cord does not reach the tip on paper.',
    },
  },
} as const;
/**
 * The hint box on the buffer below the cards, shown (outline item 7): its three sentences, in the operator's words of
 * 25 December 2026 (the buffer alone; the last sentence says what it does not tell: how much cord pulling the rod back
 * needs). Its former sentence on a negative buffer is the last sentence of the introduction since the same day
 * (FALL.negativ).
 */
const PUFFER_KASTEN: Record<Sprache, string> = {
  de: 'Der Puffer ist berechnet und noch nicht in der Praxis geprüft. Er sagt, wie viel Schnur rechnerisch über die Stabspitze hinaus bleibt. Wie viel Schnur du beim Zurückziehen des Stabs brauchst, sagt er nicht.',
  en: 'The buffer is calculated and has not yet been checked in practice. It shows how much cord is left beyond the tip of the rod, on paper. It does not tell you how much cord you need when you pull the rod back.',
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
    'Cord measurement',
  ],
} as const;

/**
 * The explanation of the usable rod length as the test method writes it under "Begriffe" / "Terms"
 * (src/texte/testmethodik.md, English src/texte/en/testmethodik.md): "Begriffe erklärt" says the same, in the same words
 * (operator's decision of 22 December 2026: the part of the rod that is left for scraping).
 */
const STABLAENGE_METHODE = Object.fromEntries(
  (
    [
      ['de', '../../src/texte/testmethodik.md', 'Nutzbare Stablänge'],
      ['en', '../../src/texte/en/testmethodik.md', 'Usable rod length'],
    ] as const
  ).map(([sprache, datei, begriff]) => {
    const erklaerung = readFileSync(new URL(datei, import.meta.url), 'utf8').match(
      new RegExp(`^- \\*\\*${begriff}:\\*\\* (.+)$`, 'm'),
    )?.[1];
    if (!erklaerung) throw new Error(`${datei}: no term „${begriff}“`);
    return [sprache, erklaerung.trim()];
  }),
) as Record<Sprache, string>;

describe.each(SPRACHEN)('terms, hint box and notes under the cards (%s)', (sprache) => {
  const fall = FALL[sprache];

  it('explains every term in "Begriffe erklärt" (the usable rod length as the test method does), closed as delivered, below the cards and the hint box; box and dates outside every collapsible block; a negative buffer explained once, in the introduction', async () => {
    const html = await rendern(sprache);
    const teil = messteil(html);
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
    expect(berechnet).toHaveLength(6);
    expect(berechnet.filter((b) => !eintraege.some((e) => e.begriff === b))).toEqual([]);
    // The usable rod length in the words of the test method.
    expect(eintraege.find((e) => e.begriff === BEGRIFFE[sprache][0])?.erklaerung, 'usable rod length').toBe(
      STABLAENGE_METHODE[sprache],
    );
    // The paracord extension of the striker kept its explanation in the one term for both.
    expect(eintraege.find((e) => e.begriff === BEGRIFFE[sprache][2])!.erklaerung).toMatch(
      sprache === 'de' ? /Am Striker ist es das Stück Paracord/ : /At the striker it is the piece of paracord/,
    );
    // Order: cards, hint box, terms, dates. Box and dates are outside every collapsible block (shown as delivered).
    const stelle = (muster: RegExp) => teil.search(muster);
    const ende = teil.indexOf(kartenliste(teil).html) + kartenliste(teil).html.length;
    const reihenfolge = [ende, ...[/class="box box-hinweis"/, /\bmess-begriffe\b/, /<p class="klein">/].map(stelle)];
    expect(reihenfolge.every((i) => i > 0)).toBe(true);
    expect(
      [...reihenfolge].sort((a, b) => a - b),
      'order of cards, box, terms, dates',
    ).toEqual(reihenfolge);
    expect([...teil.matchAll(/<details\b/g)], 'collapsible blocks').toHaveLength(IDS.sets.length + 1);
    const ausserhalb = text(teil.replace(/<details\b[\s\S]*?<\/details>/g, ' '));
    expect(ausserhalb).toContain(fall.hinweisPuffer);
    for (const satz of fall.datenstand) expect(ausserhalb).toContain(satz);
    // The hint box on the buffer: its three sentences, shown (outside every collapsible block).
    const kasten = text(element(teil, /<div\b[^>]*class="box box-hinweis"[^>]*>/));
    expect(kasten).toBe(PUFFER_KASTEN[sprache]);
    expect(saetze(kasten), 'sentences of the hint box').toHaveLength(3);
    // What a negative buffer means stands once on the page, in the introduction before the cards (25 December 2026):
    // not in the box, not in "Begriffe erklärt", nowhere else, opened or closed.
    const seite = text(html.replace(/<(script|style|head)\b[\s\S]*?<\/\1>/g, ' '));
    expect(seite.split(fall.negativ).length - 1, 'the sentence on a negative buffer on the page').toBe(1);
    const einleitung = text(element(teil, /<div\b[^>]*class="prose"[^>]*>/));
    expect(einleitung.endsWith(fall.negativ), 'the sentence the last one of the introduction').toBe(true);
    expect(seite.match(fall.negativWort), 'words on a negative value on the page').toHaveLength(1);
    expect(kasten.match(fall.negativWort), 'a negative buffer in the box').toBeNull();
    // No minimum cord on the page (operator, 25 December 2026): not in its text, attributes, head or scripts, opened or
    // closed. The product files keep it (the values of the former checklist), and the buffer stays (controls).
    expect(html.match(MINDESTSCHNUR), 'the minimum cord on the page').toBeNull();
    const mitMindest = IDS.sets.filter((sid) => (roh(`${sid}.json`).messungen as Werte).mindestschnur_cm !== undefined);
    expect(mitMindest, 'sets with a minimum cord in their file (control)').toEqual([...IDS.sets]);
    expect(
      Object.keys(MINDESTSCHNUR_DATEN).map((sid) => [sid, (roh(`${sid}.json`).messungen as Werte).mindestschnur_cm]),
      'the minimum cord kept in the files (control)',
    ).toEqual(Object.entries(MINDESTSCHNUR_DATEN));
    expect(kasten.startsWith(fall.hinweisPuffer), 'the buffer in the box (control)').toBe(true);
    // The buffer in "Begriffe erklärt": the sentence of the box is not repeated; the rest stays (in German written out;
    // in English as many sentences as in German).
    for (const [name, begriff] of [['puffer', BEGRIFFE[sprache][12]]] as const) {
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
    const liste = karten(messteil(html));
    // Control: there are blocks with a note line and blocks without one.
    const hinweise = liste.flatMap((x) =>
      x.bloecke.map((b) => b.reihen.some((r) => r.label === SPALTEN.sets.at(-1)![sprache])),
    );
    expect(new Set(hinweise)).toEqual(new Set([true, false]));
    expect(
      liste.flatMap((x) =>
        [...x.werte, ...x.alle.flatMap((b) => b.reihen)]
          .filter((r) => !rein(r.html) || !r.label)
          .map((r) => `${x.id}: ${r.label}`),
      ),
      'empty lines',
    ).toEqual([]);
    // Every term of a block and of the card has its value: as many dt as dd in the blocks; in the head one dd per term
    // and the share of the usable rod length as a second one (every rod of the real data has both lengths).
    for (const x of liste) {
      const html = x.details;
      expect([...html.matchAll(/<dt\b/g)].length, x.id).toBe([...html.matchAll(/<dd\b/g)].length);
      expect([...html.matchAll(/<dt\b/g)].length, x.id).toBe(x.alle.flatMap((b) => b.reihen).length);
      expect([...x.kopf.matchAll(/<dd\b/g)].length, `${x.id}: head`).toBe(KARTE[sprache].labels.length + 1);
      expect([...x.kopf.matchAll(/<dt\b/g)].length, `${x.id}: head`).toBe(KARTE[sprache].labels.length);
      expect(
        x.werte.flatMap((w) => w.dds).filter((d) => !d.text),
        `${x.id}: empty definitions in the head`,
      ).toEqual([]);
    }
  });
});

// --- The mark "Annahme", old anchors, headings, the sentences on the data (review of 11 December 2026, cards of 18 December 2026)
//
// - The mark of a value that rests on an assumption: "Annahme" / "assumption" after the free cord length and after the
//   buffer (operator, 25 December 2026) in the block "Schnur" / "Cord" of a set whose striker extension is an assumption
//   (striker_verlaengerung_annahme), each where the set has the value, nowhere else in the blocks or in the part of the
//   cards; after the value, one space between, in a span of its own. On the closed card the buffer of such a set says
//   "berechnet, Annahme" after its label (checked with the marks of the card above). In the real data: the Ours Furtif
//   set (checked against the product files). With changed data: the flag false, absent, on another set, on a set
//   without free cord length, without buffer or without a cord. The former mark "aus Foto" / "from photo" of a diameter from a
//   photo is gone with the table (operator's decision of 18 December 2026): the line "Herkunft Durchmesser" of the block
//   "Stab" says it (checked with every value in sollSatz, a rod from a photo with changed data since the real data have
//   none, 2 January 2027), and the word stands nowhere in the part of the cards. The
//   schema takes the flag for a set only, as true or false. In the browser: tests/e2e/messdaten.spec.ts.
// - Old anchors: every id of the comparison pages on main at c1b0ad1 (the last build with the tables of rods, strikers
//   and sets) is on the page exactly once, and no id is there twice. The ids of the two tables that are gone and of their
//   captions are empty spans in the section of the cards, before its heading; the id of the caption of the set table
//   ("sets-caption") an empty span in that section after the heading; each set id the card of the set, "<set>-name" its
//   h4; each rod and striker id an empty span at the start of the card of one set that has that rod or striker, its own
//   set (Messdaten.astro, heimat): first the set whose id is the product id with "set-" instead of "stab-" /
//   "striker-", then the first set by name whose rod and striker have the same name, else the first set by name (in the
//   language of the page; not the order of the cards, which follows the rank, so an anchor does not move when a rank
//   changes). Pinned for every rod and striker of the real data (the Wildo striker on the Wildo set, not on the Ours
//   Furtif set; the Bushmen rod on "ab Werk"; the Sharpal on the Silent Bushcraft set) and with added sets that tell
//   the three steps apart, and the order by name apart from the order of the ids and of the cards.
// - Each group of "Alle Maße" is labelled by the h5 of its own card ("<set>-<block>", existing, once).
// - Headings: one h1, then no level skipped; in the part of the cards the h3 of the list, per card the name as h4 and
//   the four block titles as h5, then "Begriffe erklärt" as h4, in the summary of its details element.
// - The sentences on the dates: each sentence with a date starts with its group ("Datenstand Stäbe:", "Rod data as
//   of:" ...), none with a bare "Datenstand:" / "Data as of:"; a sentence on the hole diameters of rods and strikers
//   only where a hole is from a photo, one for both, once, the last one under the cards: with changed data, as the real
//   data have no hole from a photo since 2 January 2027 (no such sentence on the page).

/** The sets of the real data whose free cord length and buffer rest on an assumed striker extension (the mark "Annahme"). */
const ANNAHME_ECHT = ['set-ours-furtif-xl-wildo-striker'];
/** The marks of a piece of HTML, as the page writes them (class and text). */
const MARKE = /<span\b[^>]*class="[^"]*\bmess-marke\b[^"]*"[^>]*>([\s\S]*?)<\/span>/g;
/**
 * Every mark in the cards: [set, place, text], the place the block and line it stands in ("schnur: <label>"), or
 * "kopf" for the head of the card, sorted by set.
 */
const marken = (html: string) =>
  karten(html)
    .flatMap((k) => [
      ...[...k.kopf.matchAll(MARKE)].map((m): [string, string, string] => [k.id, 'kopf', text(m[1])]),
      ...k.alle.flatMap((b) =>
        b.reihen.flatMap((r) =>
          [...`${r.label} ${r.html}`.matchAll(MARKE)].map((m): [string, string, string] => [
            k.id,
            `${b.art}: ${r.label.replace(MARKE, '').trim()}`,
            text(m[1]),
          ]),
        ),
      ),
    ])
    .sort((a, b) => a[0].localeCompare(b[0]));
/** The lines the mark "Annahme" may stand in: the free cord length and the buffer, in the block "Schnur". */
type AnnahmeZeile = 'frei' | 'puffer';
/** Where the mark "Annahme" stands for a line: its label in the block "Schnur". */
const annahmeOrt = (sprache: Sprache, key: AnnahmeZeile) =>
  `schnur: ${zeilenLabel(
    SPALTEN.sets.find((x) => x.key === key)!,
    sprache,
  )}`;
/** The expected marks: the mark "Annahme" in the given lines of each set (free cord length before buffer, as in the block). */
const annahmeMarken = (soll: [string, AnnahmeZeile[]][], sprache: Sprache) =>
  [...soll]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .flatMap(([sid, zeilen]) =>
      zeilen.map((key): [string, string, string] => [sid, annahmeOrt(sprache, key), WOERTER[sprache].annahme]),
    );
/** The real data: both lines of each set of ANNAHME_ECHT. */
const ANNAHME_ZEILEN_ECHT = ANNAHME_ECHT.map((sid): [string, AnnahmeZeile[]] => [sid, ['frei', 'puffer']]);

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

describe.each(SPRACHEN)('the mark "Annahme" in the block "Schnur" of the cards; no mark "aus Foto" (%s)', (sprache) => {
  const komponente = (liste: Produkt[]) => container.renderToString(Messdaten, { props: { produkte: liste, sprache } });

  it('marks exactly the free cord length and the buffer on an assumption, after the value, one space between; "aus Foto" nowhere', async () => {
    // Control: the fixed list is what the product files say (the flag of a set with a free cord length or a buffer),
    // and each of them has both.
    const ausDaten = IDS.sets.filter((sid) => {
      const m = roh(`${sid}.json`).messungen as Record<string, unknown>;
      return (m.freie_laenge_cm !== undefined || m.puffer_cm !== undefined) && m.striker_verlaengerung_annahme === true;
    });
    expect(ausDaten, 'the list against the product files').toEqual(ANNAHME_ECHT);
    for (const sid of ANNAHME_ECHT) {
      const m = roh(`${sid}.json`).messungen as Record<string, unknown>;
      expect([m.freie_laenge_cm, m.puffer_cm].includes(undefined), `${sid}: free cord length and buffer`).toBe(false);
    }
    // Control: since 2 January 2027 (operator) no rod of the real data has a diameter from a photo; the changed data
    // below give two rods one.
    expect(
      IDS.staebe.filter(
        (id) => (roh(`${id}.json`).messungen as Record<string, unknown>).durchmesser_herkunft === 'foto',
      ).length,
      'rods with a diameter from a photo (control)',
    ).toBe(0);

    const teil = messteil(await rendern(sprache));
    expect(marken(teil)).toEqual(annahmeMarken(ANNAHME_ZEILEN_ECHT, sprache));
    // No mark anywhere else in the part of the cards (head, other blocks, terms, sentences).
    expect([...teil.matchAll(/\bmess-marke\b/g)], 'marks in the part of the cards').toHaveLength(
      2 * ANNAHME_ECHT.length,
    );
    // The former mark of a diameter from a photo: not as a word, nor as a mark.
    expect(text(teil), 'the mark "aus Foto"').not.toContain(WOERTER[sprache].foto);
    // A marked line: the value, one space, the mark in its span, nothing else; the buffer of the Ours Furtif 19.5 cm.
    const werte: string[] = [];
    for (const [sid, zeilen] of ANNAHME_ZEILEN_ECHT)
      for (const key of zeilen) {
        const ort = annahmeOrt(sprache, key);
        const zeile = karteVon(teil, sid).bloecke[2].reihen.find((r) => `schnur: ${r.label}` === ort)!;
        const m = /^([^<]*)( )<span class="klein mess-marke">([^<]*)<\/span>$/.exec(zeile.html);
        expect(m, `${sid}, ${ort}: ${zeile.html}`).not.toBeNull();
        expect(m![2], `${sid}, ${ort}: one space`).toBe(' ');
        expect(FALL[sprache].zahl.test(m![1]), `${sid}, ${ort}: the value before the mark`).toBe(true);
        expect(rein(zeile.html), `${sid}, ${ort}`).toBe(`${m![1]} ${WOERTER[sprache].annahme}`);
        werte.push(m![1]);
      }
    expect(werte, 'the marked values of the real data').toEqual(sprache === 'de' ? ['36', '19,5'] : ['36', '19.5']);
  });

  /** A set and the text of its free cord length and of its buffer in its block (de, en), the mark included. */
  type Kontrolle = [string, [string, string], [string, string]];
  /** The label of the buffer on the closed card: with "berechnet, Annahme", with "berechnet", or the bare label. */
  type PufferLabel = 'annahme' | 'berechnet' | 'ohne';
  const FAELLE: {
    fall: string;
    aendern: (m: (id: string) => Werte) => void;
    soll: [string, AnnahmeZeile[]][];
    zeilen: Kontrolle[];
    karte: [string, PufferLabel][];
  }[] = [
    {
      fall: 'the flag false, on another set, on a set without free cord length, without buffer or without a cord; two rods from a photo',
      aendern: (m) => {
        m('stab-ember-rock-xxl').durchmesser_herkunft = 'foto';
        m('stab-bushmen-hardy-xl').durchmesser_herkunft = 'foto';
        m('set-ours-furtif-xl-wildo-striker').striker_verlaengerung_annahme = false;
        m('set-wildo-fire-flash-pro-large').striker_verlaengerung_annahme = true;
        m('set-lebe-die-wildnis-xxl').striker_verlaengerung_annahme = true;
        delete m('set-lebe-die-wildnis-xxl').freie_laenge_cm;
        m('set-oedland-xxl-20-cm').striker_verlaengerung_annahme = true;
        delete m('set-oedland-xxl-20-cm').puffer_cm;
        m('set-silent-bushcraft-xxxl-sharpal-129n').striker_verlaengerung_annahme = true;
      },
      soll: [
        ['set-wildo-fire-flash-pro-large', ['frei', 'puffer']],
        ['set-lebe-die-wildnis-xxl', ['puffer']],
        ['set-oedland-xxl-20-cm', ['frei']],
      ],
      zeilen: [
        ['set-ours-furtif-xl-wildo-striker', ['36', '36'], ['19,5', '19.5']],
        ['set-lebe-die-wildnis-xxl', [LEER.de, LEER.en], ['−3,7 Annahme', '−3.7 assumption']],
        ['set-oedland-xxl-20-cm', ['22,5 Annahme', '22.5 assumption'], [LEER.de, LEER.en]],
        ['set-silent-bushcraft-xxxl-sharpal-129n', [LEER.de, LEER.en], [LEER.de, LEER.en]],
      ],
      karte: [
        ['set-ours-furtif-xl-wildo-striker', 'berechnet'],
        ['set-wildo-fire-flash-pro-large', 'annahme'],
        ['set-lebe-die-wildnis-xxl', 'annahme'],
        ['set-oedland-xxl-20-cm', 'ohne'],
        ['set-silent-bushcraft-xxxl-sharpal-129n', 'ohne'],
      ],
    },
    {
      fall: 'the flag absent',
      aendern: (m) => {
        delete m('set-ours-furtif-xl-wildo-striker').striker_verlaengerung_annahme;
      },
      soll: [],
      zeilen: [['set-ours-furtif-xl-wildo-striker', ['36', '36'], ['19,5', '19.5']]],
      karte: [['set-ours-furtif-xl-wildo-striker', 'berechnet']],
    },
  ];

  it.each(FAELLE)('with changed data: $fall', async ({ aendern, soll, zeilen, karte }) => {
    const liste = produkteAusDateien();
    aendern((id) => liste.find((x) => x.id === id)!.data.messungen as Werte);
    const html = await komponente(liste);
    expect(marken(html)).toEqual(annahmeMarken(soll, sprache));
    expect(text(html), 'the mark "aus Foto"').not.toContain(WOERTER[sprache].foto);
    // Control: a rod from a photo says so in its line "Herkunft Durchmesser", not as a mark.
    const fotoStaebe = liste.filter(
      (x) =>
        x.data.kategorie === 'feuerstahl' && (x.data.messungen as Werte | undefined)?.durchmesser_herkunft === 'foto',
    ).length;
    expect(text(html).includes(WOERTER[sprache].herkunft.foto), 'the line of a rod from a photo').toBe(fotoStaebe > 0);
    // Controls: the changed lines show their value or the text for no value, and nothing else.
    const zeile = (sid: string, key: AnnahmeZeile) =>
      karteVon(html, sid).bloecke[2].reihen.find((r) => `schnur: ${r.label}` === annahmeOrt(sprache, key))!.text;
    const j = sprache === 'de' ? 0 : 1;
    expect(zeilen.map(([sid]) => [sid, zeile(sid, 'frei'), zeile(sid, 'puffer')])).toEqual(
      zeilen.map(([sid, frei, puffer]) => [sid, frei[j], puffer[j]]),
    );
    // The label of the buffer on the closed card follows the flag where the card shows a buffer.
    const label = KARTE[sprache].labels[PUFFER];
    const pufferLabel: Record<PufferLabel, string> = {
      annahme: `${label} ${B[sprache]}, ${A[sprache]}`,
      berechnet: `${label} ${B[sprache]}`,
      ohne: label,
    };
    expect(karte.map(([sid]) => [sid, karteVon(html, sid).werte[PUFFER].label])).toEqual(
      karte.map(([sid, art]) => [sid, pufferLabel[art]]),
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
 * The set whose card carries the old row id of each rod and striker of the real data: its own set. The Bushmen rod and
 * striker are in two sets (both the original pair): "ab Werk", first by name; the Wildo striker is in the Wildo set and
 * the Ours Furtif set (first by name): the Wildo set, whose id matches.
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
/** The cards that carry the empty anchor with an id at their start (before the head). */
const ankerIn = (html: string, id: string) =>
  karten(html)
    .filter((k) => k.anker.includes(id))
    .map((k) => k.id);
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

describe.each(SPRACHEN)('old anchors, labels and headings of the comparison page (%s)', (sprache) => {
  it('keeps every id of the page on main at c1b0ad1 exactly once; no id twice; the old ids where they lead to the cards', async () => {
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
    // The sections of the tables that are gone: empty spans in the section of the cards, before its heading.
    const abschnitt = element(messteil(html), /<section\b[^>]*aria-labelledby="sets"[^>]*>/);
    const h3 = abschnitt.indexOf('<h3 id="sets">');
    for (const id of ALTE_ABSCHNITTE[sprache]) {
      const stelle = abschnitt.indexOf(`<span id="${id}"></span>`);
      expect(stelle, `${id}: empty span in the section of the cards`).toBeGreaterThan(-1);
      expect(stelle, `${id}: before the heading`).toBeLessThan(h3);
    }
    // The caption of the set table that is gone: an empty span in the section, after the heading, before the cards.
    const caption = abschnitt.indexOf('<span id="sets-caption"></span>');
    expect(caption, 'sets-caption: empty span after the heading').toBeGreaterThan(h3);
    expect(caption, 'sets-caption: before the cards').toBeLessThan(abschnitt.indexOf('<ul class="set-karten"'));
    // Every set id is its card, and "<set>-name" (the row header of the table) its name.
    const liste = karten(messteil(html));
    expect(liste.map((k) => k.id).sort()).toEqual([...IDS.sets]);
    for (const k of liste) expect(k.name.attr.id, k.id).toBe(`${k.id}-name`);
    // The rows of the rods and strikers that are gone: an empty span at the start of the card of a set that has it.
    for (const [art, ids] of [
      ['stab', IDS.staebe],
      ['striker', IDS.striker],
    ] as const)
      for (const id of ids) {
        const in_ = ankerIn(messteil(html), id);
        expect(in_, `${id}: cards with it`).toHaveLength(1);
        expect(SETS[in_[0]][art], `${id}: on the card of ${in_[0]}`).toBe(id);
      }
  });

  it('keeps the ids of the captions of the old tables of rods and strikers once, as empty spans before the heading', async () => {
    const html = await rendern(sprache);
    const ids = alleIds(html);
    expect(
      ALTE_CAPTIONS[sprache].map((id) => [id, ids.filter((x) => x === id).length]),
      'caption ids and how often',
    ).toEqual(ALTE_CAPTIONS[sprache].map((id) => [id, 1]));
    const abschnitt = element(messteil(html), /<section\b[^>]*aria-labelledby="sets"[^>]*>/);
    for (const id of ALTE_CAPTIONS[sprache]) {
      const stelle = abschnitt.indexOf(`<span id="${id}"></span>`);
      expect(stelle, `${id}: empty span in the section of the cards`).toBeGreaterThan(-1);
      expect(stelle, `${id}: before the heading`).toBeLessThan(abschnitt.indexOf('<h3 id="sets">'));
    }
  });

  it('puts the old row id of every rod and striker on its own set: Wildo striker on the Wildo set, Bushmen rod on "ab Werk", Sharpal on Silent Bushcraft', async () => {
    const teil = messteil(await rendern(sprache));
    expect(Object.keys(HEIMAT).sort(), 'every rod and striker (control)').toEqual([...IDS.staebe, ...IDS.striker]);
    expect(Object.fromEntries(Object.keys(HEIMAT).map((id) => [id, ankerIn(teil, id).join(' ')]))).toEqual(HEIMAT);
    // Only those anchors at the start of a card, nothing else.
    expect(
      karten(teil)
        .flatMap((k) => k.anker)
        .sort(),
    ).toEqual(Object.keys(HEIMAT).sort());
    // Control: by name the Ours Furtif set (with the Wildo striker) comes before the Wildo set, "ab Werk" before
    // "optimiert"; in the order of the cards "optimiert" and the Ours Furtif set come first, so the order of the cards
    // does not decide.
    const vor = (reihe: string[], a: string, b: string) => reihe.indexOf(a) < reihe.indexOf(b);
    const nachName = [...IDS.sets].sort((a, b) =>
      SETS[a].name[sprache].localeCompare(SETS[b].name[sprache], sprache === 'en' ? 'en-GB' : 'de'),
    );
    expect(
      vor(nachName, 'set-ours-furtif-xl-wildo-striker', 'set-wildo-fire-flash-pro-large'),
      'Ours Furtif first',
    ).toBe(true);
    expect(vor(nachName, 'set-bushmen-hardy-xl-ab-werk', 'set-bushmen-hardy-xl-optimiert'), '"ab Werk" first').toBe(
      true,
    );
    const reihe = karten(teil).map((k) => k.id);
    expect(
      vor(reihe, 'set-bushmen-hardy-xl-optimiert', 'set-bushmen-hardy-xl-ab-werk'),
      'cards: "optimiert" first',
    ).toBe(true);
  });

  it('labels each group of "Alle Maße" by the h5 of its own card, an existing id, once', async () => {
    const html = await rendern(sprache);
    const ids = alleIds(html);
    const liste = karten(messteil(html));
    const verweise = liste.flatMap((k) => k.alle.map((b) => [k.id, b.attr['aria-labelledby']]));
    expect(verweise, 'labelled groups').toHaveLength(4 * IDS.sets.length);
    for (const k of liste) {
      const eigene = [...k.html.matchAll(/<h5\b[^>]*\bid="([^"]*)"/g)].map((m) => m[1]);
      for (const b of k.alle) {
        expect(eigene, `${k.id}: ${b.art} labelled by a heading of its card`).toContain(b.attr['aria-labelledby']);
        expect(
          ids.filter((x) => x === b.attr['aria-labelledby']),
          `${k.id}: ${b.art} once`,
        ).toHaveLength(1);
      }
    }
  });

  it('skips no heading level; per card the name an h4 and the block titles h5, "Begriffe erklärt" an h4 under the h3', async () => {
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
    const liste = karten(teil);
    const begriffe = sprache === 'de' ? 'Begriffe erklärt' : 'Terms explained';
    expect(ueberschriftenVon(teil).map((x) => [x.stufe, x.klasse, x.text])).toEqual([
      [3, '', FALL[sprache].ueberschrift],
      ...liste.flatMap(({ id }) => {
        const s = SETS[id];
        return [
          [4, 'set-karte-name', s.name[sprache]],
          [5, 'mess-titel', `${BLOCKTITEL[sprache].stab}: ${s.stabName[sprache]}`],
          [5, 'mess-titel', `${BLOCKTITEL[sprache].striker}: ${s.strikerName[sprache]}`],
          [5, 'mess-titel', BLOCKTITEL[sprache].schnur],
          [5, 'mess-titel', BLOCKTITEL[sprache].eignung],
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
      fall: 'the set whose id matches before an original pair first by name',
      // "AAA Wildo-Paar" is first by name and has the Wildo rod and striker, a pair by name.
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
      fall: 'the first original pair before the first set by name',
      // "AAA Leihgabe" is first by name and borrows the Bushmen rod; its striker is the Light My Fire one.
      sets: [zusatz('set-aaa-leihgabe', 'AAA Leihgabe', 'stab-bushmen-hardy-xl', 'striker-light-my-fire-army')],
      soll: {
        'stab-bushmen-hardy-xl': 'set-bushmen-hardy-xl-ab-werk',
        'striker-light-my-fire-army': 'set-light-my-fire-army',
      },
    },
    {
      fall: 'neither: the first set by name, not by id and not in the order of the cards',
      // Newaner rod and Sharpal striker: no set id matches, no set has them as a pair. The added set is first by its
      // name, last by its id, and its card is far down (its values are poor).
      sets: [zusatz('set-zzz-fremd', 'AAA Fremd', 'stab-newaner-xxl-ohne-holzgriff', 'striker-sharpal-129n')],
      soll: {
        'stab-newaner-xxl-ohne-holzgriff': 'set-zzz-fremd',
        'striker-sharpal-129n': 'set-zzz-fremd',
      },
    },
    {
      fall: 'neither, the added set last by name and first by its id',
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
    // Control: the added set has its card, where its rank and name put it.
    const reihe = karten(html).map((k) => k.id);
    expect(reihe, 'order of the cards').toEqual(ordnungSoll(liste, sprache));
    expect(reihe, 'the added set').toContain(sets[0][0]);
  });

  it('control: the added set of "neither" is not the first card, so the first by name is not the first card', async () => {
    const [fall] = FAELLE.filter((f) => f.sets[0][0] === 'set-zzz-fremd');
    const liste = [...produkteAusDateien(), ...eintraege(fall.sets)];
    expect(ordnungSoll(liste, sprache).indexOf('set-zzz-fremd')).toBeGreaterThan(0);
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
    /** The sentences under the cards of a piece of HTML. */
    const saetze = (html: string) => [...html.matchAll(/<p class="klein">([\s\S]*?)<\/p>/g)].map((m) => text(m[1]));
    /** Gives every striker hole of the list a photo as its origin (none has one in the real data since 2 January 2027). */
    const strikerLoecherAusFoto = (liste: Produkt[]) => {
      for (const x of liste.filter((p) => p.data.kategorie === 'striker' && p.data.messungen))
        if ((x.data.messungen as Werte).loch_mm !== undefined) (x.data.messungen as Werte).loch_herkunft = 'foto';
    };

    it('on the page: one sentence per group with its dates; no sentence on the hole diameters, all my own measurements (2 January 2027)', async () => {
      const html = await rendern(sprache);
      const unter = saetze(messteil(html));
      const mitDatum = unter.filter((s) => DATUM.test(s));
      expect(
        mitDatum.map((s) => PRAEFIX.find((p) => s.startsWith(p)) ?? s),
        'sentences with a date and their group',
      ).toEqual(PRAEFIX);
      const seite = text(html.replace(/<script\b[\s\S]*?<\/script>/g, ' '));
      expect(seite, 'a bare "Datenstand:"').not.toMatch(NACKT);
      // Control: the real data have holes, none of them from a photo.
      const loecher = produkteAusDateien()
        .map((x) => x.data.messungen as Werte | undefined)
        .filter((m) => m?.loch_mm !== undefined);
      expect(loecher.length, 'rods and strikers with a hole (control)').toBeGreaterThan(0);
      expect(
        loecher.filter((m) => m!.loch_herkunft !== 'eigene-messung'),
        'holes not my own measurement',
      ).toEqual([]);
      expect(unter.at(-1), 'last sentence').toMatch(new RegExp(`^${PRAEFIX[2]}`));
      expect(
        unter.filter((s) => LOCH_WORT.test(s)),
        'sentences on the holes',
      ).toEqual([]);
      for (const satz of [LOCH.alle[sprache], LOCH.einige[sprache]])
        expect(seite, 'a hole sentence on the page').not.toContain(satz);
    });

    it.each([
      {
        fall: 'holes of the rods by my own measurement, of the strikers from a photo',
        aendern: (liste: Produkt[]) => strikerLoecherAusFoto(liste),
        loch: 'einige' as const,
      },
      {
        fall: 'no rod with a hole, the holes of the strikers from a photo',
        aendern: (liste: Produkt[]) => {
          strikerLoecherAusFoto(liste);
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
