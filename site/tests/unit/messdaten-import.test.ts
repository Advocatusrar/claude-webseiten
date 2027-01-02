// The import script tools/messdaten-import.py (docs/spec-daten.md, "Import"): it reads the operator's Excel file and
// writes one JSON file per product, and it stops, writing nothing, when a sheet or a column is named for personal data
// ("Keine Personendaten im Repo"): the stems "person", "handkraft" and "handbreite" anywhere in the name, compounds
// included ("Personendaten", "Handkraft_kg"), the word "Alter" ("Alter_Jahre"), a word starting with "Alters"
// ("Altersgruppe"), the compounds that mean an age ("Lebensalter", "Kinderalter") and the English words "Age" and "Name".
// Names that only contain "alter" or "name" inside another word ("Alternativ", "Schalter", "Gestalter", "Markenname")
// pass. It stops as well, with a message "Import stopped: ..." that names row and column and without a traceback, on a
// cell it cannot use: an empty length the arithmetic needs, text in a number cell, a number of edges that is not whole;
// and when the sheet "Legende" no longer names a date it uses or no longer names the hole diameters with the photo
// („Lochdurchmesser: Foto“, with no name of a photo or with IMG_0824, dates dd.mm.yyyy after it allowed; any other name
// stops it: IMG_0999, DSC_0123, 20261122_101500.jpg, IMG_08245, a second name after IMG_0824).
// The operator's confirmation of 2 January 2027 covers the photo IMG_0824 of his measurement sheet (handed over on
// 22 November 2026) and nothing else: the column „Quelle Durchmesser“ of a rod with a diameter knows „eigene Messung“
// (10 November 2026), „eigene Messung, Foto IMG_0824“ (`eigene-messung`, 22 November 2026, the confirmation behind it in
// herkunft_intern) and a photo alone that is not IMG_0824, without a name („Foto“) or with another one („Foto
// DSC_0123“): `foto`, no date, its source without the confirmation. Anything else stops the import with the rod and the
// text found: „Foto IMG_0824“ alone (the measurement sheet without „eigene Messung“), another photo with „eigene
// Messung“, an empty cell. A rod without a diameter gets no date, origin or source of it (the source is not read). Every
// hole diameter is `eigene-messung`. The workbooks of these cases: ZELLEN (stops) and VARIANTEN (imports).
// The date of the volume it does not use. Checked with
// small synthetic workbooks built here: one valid workbook (a rod, a striker and their set, the values of the Ember Rock
// XXL with floating point leftovers) as the control, the same workbook with a sheet or a column of personal data added,
// and the same workbook with a harmless column added, which must import exactly like the control. A column added after
// the expected ones matters most: the script compares only the expected columns and would ignore the rest. The expected
// files are the committed ones in src/content/produkte. A second valid workbook, without the date of the volume in the
// sheet "Legende", adds the rods Ödland XXL 20 cm and Silent Bushcraft XXXL, whose notes in the file end with a sentence
// on the volume basis (the note keeps the rest, the sentence goes to herkunft_intern: the volume is not shown, its basis
// is mixed; the photo named as the source of their lengths stays internal with the operator's confirmation that the
// lengths were measured), and the rod Bushmen Hardy XL, measured with callipers, whose dates carry no volume. It also
// adds the strikers Sharpal 129N and Exotac polySTRIKER XL and the set Silent Bushcraft XXXL + Sharpal 129N with the
// notes of the file: the material of the Sharpal goes to `herstellerangaben` with its source, the Exotac's "Hartmetall"
// (no source) is dropped, and "Referenz-Striker" becomes "Ersatz-Striker" (operator's decisions of 11 December 2026);
// the set gets `striker_nicht_im_lieferumfang: true` (its striker is only the stand-in, the list of
// src/data/set-regeln.json), no other set has the key.
// A third valid workbook adds the rods Ours Furtif XL and Wildo Fire-Flash Pro Large, the Wildo striker and the two
// sets with them: the Ours Furtif set, whose note in the file says that its striker extension is an assumption
// ("Annahme für die Striker-Verlängerung"), gets `striker_verlaengerung_annahme: true` (the page marks its free cord
// length); the Wildo set, whose note says something else, and the Ember Rock set without a note get no such key. The
// same workbook without the note of the Ours Furtif set: no key either.
// The ratings of a set for children and left-handers are not columns of the file: the script derives them by the two
// rules of the operator (decision of 13 December 2026): a set whose rod is at least 20 cm long overall (rounded to
// 0.1 cm as the script rounds every length) gets `kinderfreundlich: "ja"`, a set whose striker has at least two sharp
// edges `linkshaender: "ja"`; a rule not met gives no key (the default "ungeprueft", never "nein"), and rods and
// strikers never get one. Checked on the function eignung_set() itself (the limits 19.9 / 20.0 cm and 1 / 2 edges,
// empty values), on two workbooks at the limits (19.9 cm with 2 edges, a leftover of 20 cm with 1 edge), and on the
// committed files: every set has exactly the ratings its rod and striker give (expectations derived from the files).
// The operator's assessment that the rod of a set is hard (harter_feuerstahl, decision of 14 December 2026, read by the
// set finder) is no measurement and no column of the file either: the script writes `harter_feuerstahl: "ja"` into the
// files of exactly the sets "Wildo Fire-Flash Pro Large" and "Light My Fire Army" (by the set name in the sheet
// "Übersicht"), never into a rod or striker of the same name and never into another set (no key at all, the default
// "ungeprueft"), and names those two it did not find in a partial file. Checked on the third valid workbook (the Wildo
// set), on the valid workbook with its products renamed "Light My Fire Army", on the valid workbook (neither) and on
// the committed files.
//
// The script needs openpyxl, which only the operator's machine needs. Where python3 has it, the valid workbooks, one
// refusal and the empty cell are real .xlsx files and the script runs as the operator runs it (python3 -I
// tools/messdaten-import.py <xlsx> --out <dir>). Everything else, and everything where python3 has no openpyxl (such as
// the CI, which sets up Node only), goes through a stand-in for openpyxl.load_workbook that reads the same workbooks
// from JSON, and the script runs unchanged through runpy with that stand-in: the checks under test are the script's own,
// not openpyxl's, and openpyxl costs about a third of a second of CPU per run. The title of the describe block says
// which way ran. All runs start together.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { collections } from '../../src/content.config';

const SKRIPT = fileURLToPath(new URL('../../../tools/messdaten-import.py', import.meta.url));
/** Whether python3 has openpyxl: then real workbooks for the cases in ALS_XLSX, otherwise the stand-in for all. */
const ECHT = spawnSync('python3', ['-I', '-c', 'import openpyxl']).status === 0;
/** Cases read from real .xlsx files where python3 has openpyxl: the valid workbooks, a refusal, an empty cell. */
const ALS_XLSX = new Set(['gueltig', 'zwei', 'annahme', 'harmlos', 'p0', 'z0']);
const alsXlsx = (name: string) => ECHT && ALS_XLSX.has(name);

/** Writes each workbook (JSON: sheet name -> rows) as .xlsx: arguments are pairs of JSON file and .xlsx file. */
const ERZEUGER = `
import json, sys, openpyxl
for quelle, ziel in zip(sys.argv[1::2], sys.argv[2::2]):
    wb = openpyxl.Workbook()
    wb.remove(wb.active)
    with open(quelle, encoding="utf-8") as f:
        for name, zeilen in json.load(f).items():
            ws = wb.create_sheet(name)
            for zeile in zeilen:
                ws.append(zeile)
    wb.save(ziel)
`;

/**
 * Runs the script (first argument) with the remaining arguments, openpyxl replaced by a stand-in whose load_workbook
 * reads the workbook from JSON: sheet names in order, cells of a row as values, rows padded to the width of the sheet
 * (as openpyxl gives ws[1] and iter_rows(min_row, max_col, values_only)).
 */
const ERSATZ = `
import json, runpy, sys, types

class Zelle:
    def __init__(self, wert):
        self.value = wert

class Blatt:
    def __init__(self, titel, zeilen):
        self.title = titel
        self.zeilen = zeilen
        self.breite = max((len(z) for z in zeilen), default=0)

    def aufgefuellt(self, zeile, breite):
        return (list(zeile) + [None] * breite)[:breite]

    def __getitem__(self, nr):
        zeile = self.zeilen[nr - 1] if nr <= len(self.zeilen) else []
        return tuple(Zelle(w) for w in self.aufgefuellt(zeile, self.breite))

    def iter_rows(self, min_row=1, max_col=None, values_only=False):
        breite = max_col or self.breite
        for zeile in self.zeilen[min_row - 1:]:
            werte = self.aufgefuellt(zeile, breite)
            yield tuple(werte) if values_only else tuple(Zelle(w) for w in werte)

class Mappe:
    def __init__(self, blaetter):
        self.worksheets = [Blatt(titel, zeilen) for titel, zeilen in blaetter.items()]
        self.sheetnames = [b.title for b in self.worksheets]

    def __getitem__(self, name):
        for b in self.worksheets:
            if b.title == name:
                return b
        raise KeyError(name)

def load_workbook(pfad, **_):
    with open(pfad, encoding="utf-8") as f:
        return Mappe(json.load(f))

sys.modules["openpyxl"] = types.SimpleNamespace(load_workbook=load_workbook)
sys.argv = sys.argv[1:]
runpy.run_path(sys.argv[0], run_name="__main__")
`;

type Zeile = (string | number | null)[];
type Mappe = Record<string, Zeile[]>;

/** The valid workbook: the sheets and columns the script expects, one rod, one striker and their set. */
const GUELTIG: Mappe = {
  Übersicht: [
    [
      'Set',
      'Schnur (cm)',
      'Striker-Verl. (cm)',
      'Stab-Verl. (cm)',
      'Freie Länge (cm)',
      'Stab gesamt (cm)',
      'Puffer (cm)',
      'Mindestschnur (cm)',
      'Schnurmessung',
      'Hinweis',
    ],
    ['Ember Rock XXL', 26, 7, 5, 14, 15.3, -6.3, 32.3, 'ohne Vermerk', null],
  ],
  Striker: [
    [
      'Striker',
      'Nutzbarer Griff (cm)',
      'Paracordverl. (cm)',
      'Griff gesamt (cm)',
      'Scharfe Kanten',
      'Kantenlänge (cm)',
      'Loch am Striker (mm)',
      'Hinweis',
    ],
    // Floating point leftovers as a formula in the file gives them: 10.500000000000002 rounded to 10.5 (cm to 0.1),
    // 6.739999999 to 6.74 (mm to 0.01).
    ['Ember Rock XXL', 3.5, 7, 10.500000000000002, 1, 2.5, 6.739999999, null],
  ],
  Stäbe: [
    [
      'Stab',
      'Bauart',
      'Gesamtlänge (cm)',
      'Nutzbare Stablänge (cm)',
      'Nutzbare Grifflänge (cm)',
      'Paracordverl. min (cm)',
      'Paracordverl. max (cm)',
      'Griffstrecke min (cm)',
      'Griffstrecke max (cm)',
      'Rundungsrest (cm)',
      'Durchmesser (mm)',
      'Loch am Stab (mm)',
      'Volumen (cm³)',
      'Quelle Längen',
      'Quelle Durchmesser',
      'Hinweis',
    ],
    [
      'Ember Rock XXL',
      'blanker Stab',
      15.3,
      8.9,
      6.4,
      5,
      5,
      11.4,
      11.4,
      // A floating point leftover of the rounding remainder (a formula 15.3 - 8.9 - 6.4 computed in another order):
      // rounded to 0 (cm to 0.1).
      1.7763568394002505e-15,
      12.79,
      3.94,
      // Volume rounded to 0.01.
      19.6612,
      'Foto IMG_0824',
      'eigene Messung, Foto IMG_0824',
      'Volumen aus gemessener Gesamtlänge und gemessenem Durchmesser berechnet.',
    ],
  ],
  Legende: [
    ['Begriff', 'Bedeutung'],
    [
      'Datenstand',
      'Längen 21.11.2026, Durchmesser 10.11.2026, Volumen 13.11.2026, Griffe 22.11.2026, Kanten 29.09.2026, Lochdurchmesser: Foto',
    ],
  ],
};

const V_GESAMT = 'Volumen aus gemessener Gesamtlänge und gemessenem Durchmesser berechnet.';
const V_NUTZBAR = 'Volumen aus nutzbarer Stablänge und gemessenem Durchmesser berechnet.';
/** Added to a photo named as the source of the lengths (operator's confirmation of 11 December 2026). */
const BESTAETIGT =
  '(Spalte Quelle Längen; vom Betreiber am 11.12.2026 bestätigt: Längen wie bei den anderen Stäben gemessen, nicht aus dem Foto)';
/**
 * The operator's confirmation of 2 January 2027 behind the photo the file names for a diameter ("eigene Messung, Foto
 * IMG_0824") and for the hole diameters: his own measurements, the photo shows his measurement sheet.
 */
const MESSBLATT = 'vom Betreiber am 02.01.2027 bestätigt: selbst gemessen, das Foto zeigt sein Messblatt';
const DURCHMESSER_MESSBLATT = `eigene Messung, Foto IMG_0824 (${MESSBLATT})`;
const LOCH_MESSBLATT = `Foto IMG_0824 (Legende, Datenstand; ${MESSBLATT})`;

/** What the script writes for the valid workbook (the values of src/content/produkte/*-ember-rock-xxl.json). */
const ERWARTET = {
  'set-ember-rock-xxl.json': {
    name: 'Ember Rock XXL',
    kategorie: 'set',
    herstellerangaben: {},
    messungen: {
      tester: 'Funken & Stahl',
      stand: { griffe: '2026-11-22' },
      stab: 'stab-ember-rock-xxl',
      striker: 'striker-ember-rock-xxl',
      schnur_cm: 26,
      schnurmessung: 'ohne-vermerk',
      freie_laenge_cm: 14,
      puffer_cm: -6.3,
      mindestschnur_cm: 32.3,
    },
  },
  'stab-ember-rock-xxl.json': {
    name: 'Ember Rock XXL',
    kategorie: 'feuerstahl',
    herstellerangaben: {},
    messungen: {
      tester: 'Funken & Stahl',
      // "eigene Messung, Foto IMG_0824": the diameter with the day the photo of the measurement sheet was handed over.
      stand: { laengen: '2026-11-21', durchmesser: '2026-11-22' },
      bauart: 'blanker-stab',
      gesamtlaenge_cm: 15.3,
      nutzbare_stablaenge_cm: 8.9,
      nutzbare_grifflaenge_cm: 6.4,
      paracord_min_cm: 5,
      paracord_max_cm: 5,
      griffstrecke_min_cm: 11.4,
      griffstrecke_max_cm: 11.4,
      rundungsrest_cm: 0,
      durchmesser_mm: 12.79,
      durchmesser_herkunft: 'eigene-messung',
      loch_mm: 3.94,
      loch_herkunft: 'eigene-messung',
      volumen_cm3: 19.66,
      // Its note in the file was only the sentence on the volume basis: no note left.
      herkunft_intern: {
        laengen: `Foto IMG_0824 ${BESTAETIGT}`,
        volumen: V_GESAMT,
        durchmesser: DURCHMESSER_MESSBLATT,
        loch: LOCH_MESSBLATT,
      },
    },
  },
  'striker-ember-rock-xxl.json': {
    name: 'Ember Rock XXL',
    kategorie: 'striker',
    herstellerangaben: {},
    messungen: {
      tester: 'Funken & Stahl',
      stand: { griffe: '2026-11-22', kanten: '2026-09-29' },
      nutzbarer_griff_cm: 3.5,
      paracord_cm: 7,
      griff_gesamt_cm: 10.5,
      scharfe_kanten: 1,
      kantenlaenge_cm: 2.5,
      loch_mm: 6.74,
      loch_herkunft: 'eigene-messung',
    },
  },
};

const mitBlatt = (name: string): Mappe => ({
  ...structuredClone(GUELTIG),
  [name]: [
    ['Nr', 'Wert'],
    [1, 'x'],
  ],
});
/** The valid workbook with one more column after the expected ones in a sheet, with a value in the data row. */
function mitSpalte(blatt: string, spalte: string): Mappe {
  const neu = structuredClone(GUELTIG);
  neu[blatt][0].push(spalte);
  if (neu[blatt][1]) neu[blatt][1].push(42);
  return neu;
}

/** The valid workbook with the value of one cell of the data row changed (the column by its header). */
function mitZelle(blatt: string, spalte: string, wert: string | number | null): Mappe {
  const neu = structuredClone(GUELTIG);
  const i = neu[blatt][0].indexOf(spalte);
  if (i < 0) throw new Error(`no column "${spalte}" in "${blatt}"`);
  neu[blatt][1][i] = wert;
  return neu;
}

/** The valid workbook whose "Legende" names the hole diameters as „Lochdurchmesser: Foto<rest>“ (its end there). */
function mitLochFoto(rest: string): Mappe {
  const neu = structuredClone(GUELTIG);
  if (!String(neu.Legende[1][1]).endsWith('Lochdurchmesser: Foto')) throw new Error('the "Legende" of GUELTIG changed');
  neu.Legende[1][1] = `${String(neu.Legende[1][1])}${rest}`;
  return neu;
}

/**
 * The valid workbook without the date of the volume in the sheet "Legende", with two more rods whose notes end with a
 * sentence on the volume basis and one rod whose diameter is measured with callipers.
 */
const ZWEI_STAEBE: Mappe = structuredClone(GUELTIG);
ZWEI_STAEBE.Striker.push(
  [
    'Sharpal 129N',
    9,
    2,
    11,
    2,
    2,
    4.84,
    'Referenz-Striker für den Silent Bushcraft XXXL, der ohne Striker kommt. Wolframkarbid, sehr stabile und harte Kanten.',
  ],
  ['Exotac polySTRIKER XL', 5, 5.5, 10.5, 4, 0.8, 7.3, 'Hartmetall, rastet im Griff ein.'],
);
ZWEI_STAEBE['Übersicht'].push([
  'Silent Bushcraft XXXL + Sharpal 129N',
  null,
  2,
  0,
  null,
  23.3,
  null,
  25.3,
  'keine Schnur',
  'Kein Loch für Paracord, also keine Verbindung. Der Sharpal 129N ist der Referenz-Striker.',
]);
ZWEI_STAEBE.Legende[1][1] =
  'Längen 21.11.2026, Durchmesser 10.11.2026, Griffe 22.11.2026, Kanten 29.09.2026, Lochdurchmesser: Foto';
ZWEI_STAEBE['Stäbe'].push(
  [
    'Bushmen Hardy XL',
    'ganzer Metallstab',
    10,
    6,
    4,
    6.5,
    6.5,
    10.5,
    10.5,
    0,
    9.92,
    4.37,
    7.73,
    'Datenbasis, Beobachtungen',
    'eigene Messung',
    null,
  ],
  [
    'Ödland XXL 20 cm',
    'blanker Stab',
    20.3,
    11,
    9,
    3,
    3,
    12,
    12,
    0.3,
    12.71,
    4.07,
    25.76,
    'Foto IMG_0824',
    'eigene Messung, Foto IMG_0824',
    `Rundungsrest 0,3 cm. ${V_GESAMT}`,
  ],
  [
    'Silent Bushcraft XXXL',
    'Buchenholzgriff',
    23.3,
    11.7,
    11.5,
    0,
    0,
    11.5,
    11.5,
    0.1,
    12.9,
    null,
    15.29,
    'Foto IMG_0824',
    'eigene Messung, Foto IMG_0824',
    `Kein Schnurloch. Rundungsrest 0,1 cm. ${V_NUTZBAR}`,
  ],
);
/** What the script writes for the three rods (the values of src/content/produkte/stab-bushmen-…, stab-oedland-… and stab-silent-…). */
const ERWARTET_ZWEI = {
  'striker-sharpal-129n.json': {
    name: 'Sharpal 129N',
    kategorie: 'striker',
    // The material of the note, as manufacturer data with its source.
    herstellerangaben: {
      material: 'Wolframkarbid',
      material_en: 'tungsten carbide',
      quelle_url: 'https://sharpal.com/products/sharpal-129n-metalkutter-multipurpose-sharpening-tool',
    },
    messungen: {
      tester: 'Funken & Stahl',
      stand: { griffe: '2026-11-22', kanten: '2026-09-29' },
      nutzbarer_griff_cm: 9,
      paracord_cm: 2,
      griff_gesamt_cm: 11,
      scharfe_kanten: 2,
      kantenlaenge_cm: 2,
      loch_mm: 4.84,
      loch_herkunft: 'eigene-messung',
      notiz: 'Ersatz-Striker für den Silent Bushcraft XXXL, der ohne Striker kommt. Sehr stabile und harte Kanten.',
      notiz_en:
        'Stand-in striker for the Silent Bushcraft XXXL, which comes without a striker. Very stable and hard edges.',
    },
  },
  'striker-exotac-polystriker-xl.json': {
    name: 'Exotac polySTRIKER XL',
    kategorie: 'striker',
    herstellerangaben: {},
    messungen: {
      tester: 'Funken & Stahl',
      stand: { griffe: '2026-11-22', kanten: '2026-09-29' },
      nutzbarer_griff_cm: 5,
      paracord_cm: 5.5,
      griff_gesamt_cm: 10.5,
      scharfe_kanten: 4,
      kantenlaenge_cm: 0.8,
      loch_mm: 7.3,
      loch_herkunft: 'eigene-messung',
      notiz: 'Rastet im Griff ein.',
      notiz_en: 'Clicks into the handle.',
    },
  },
  'set-silent-bushcraft-xxxl-sharpal-129n.json': {
    name: 'Silent Bushcraft XXXL + Sharpal 129N',
    kategorie: 'set',
    herstellerangaben: {},
    // Derived by the operator's rules: the rod is 23.3 cm long (at least 20 cm), the Sharpal has 2 sharp edges.
    kinderfreundlich: 'ja',
    linkshaender: 'ja',
    messungen: {
      tester: 'Funken & Stahl',
      stand: { griffe: '2026-11-22' },
      stab: 'stab-silent-bushcraft-xxxl',
      striker: 'striker-sharpal-129n',
      schnurmessung: 'keine-schnur',
      // The Silent Bushcraft XXXL comes without a striker: the Sharpal is the stand-in (set-regeln.json).
      striker_nicht_im_lieferumfang: true,
      mindestschnur_cm: 25.3,
      notiz: 'Kein Loch für Paracord, also keine Verbindung. Der Sharpal 129N ist der Ersatz-Striker.',
      notiz_en: 'No hole for paracord, so no tether. The Sharpal 129N is the stand-in striker.',
    },
  },
  'stab-bushmen-hardy-xl.json': {
    name: 'Bushmen Hardy XL',
    kategorie: 'feuerstahl',
    herstellerangaben: {},
    messungen: {
      tester: 'Funken & Stahl',
      // Lengths and diameter with their dates; no date of the volume.
      stand: { laengen: '2026-11-21', durchmesser: '2026-11-10' },
      bauart: 'ganzer-metallstab',
      gesamtlaenge_cm: 10,
      nutzbare_stablaenge_cm: 6,
      nutzbare_grifflaenge_cm: 4,
      paracord_min_cm: 6.5,
      paracord_max_cm: 6.5,
      griffstrecke_min_cm: 10.5,
      griffstrecke_max_cm: 10.5,
      rundungsrest_cm: 0,
      durchmesser_mm: 9.92,
      durchmesser_herkunft: 'eigene-messung',
      loch_mm: 4.37,
      loch_herkunft: 'eigene-messung',
      volumen_cm3: 7.73,
      herkunft_intern: {
        laengen: 'Datenbasis, Beobachtungen',
        durchmesser: 'eigene Messung',
        loch: LOCH_MESSBLATT,
      },
    },
  },
  'stab-oedland-xxl-20-cm.json': {
    name: 'Ödland XXL 20 cm',
    kategorie: 'feuerstahl',
    herstellerangaben: {},
    messungen: {
      tester: 'Funken & Stahl',
      stand: { laengen: '2026-11-21', durchmesser: '2026-11-22' },
      bauart: 'blanker-stab',
      gesamtlaenge_cm: 20.3,
      nutzbare_stablaenge_cm: 11,
      nutzbare_grifflaenge_cm: 9,
      paracord_min_cm: 3,
      paracord_max_cm: 3,
      griffstrecke_min_cm: 12,
      griffstrecke_max_cm: 12,
      rundungsrest_cm: 0.3,
      durchmesser_mm: 12.71,
      durchmesser_herkunft: 'eigene-messung',
      loch_mm: 4.07,
      loch_herkunft: 'eigene-messung',
      volumen_cm3: 25.76,
      notiz: 'Rundungsrest 0,3 cm.',
      notiz_en: 'Rounding difference 0.3 cm.',
      herkunft_intern: {
        laengen: `Foto IMG_0824 ${BESTAETIGT}`,
        volumen: V_GESAMT,
        durchmesser: DURCHMESSER_MESSBLATT,
        loch: LOCH_MESSBLATT,
      },
    },
  },
  'stab-silent-bushcraft-xxxl.json': {
    name: 'Silent Bushcraft XXXL',
    kategorie: 'feuerstahl',
    herstellerangaben: {},
    messungen: {
      tester: 'Funken & Stahl',
      stand: { laengen: '2026-11-21', durchmesser: '2026-11-22' },
      bauart: 'buchenholzgriff',
      gesamtlaenge_cm: 23.3,
      nutzbare_stablaenge_cm: 11.7,
      nutzbare_grifflaenge_cm: 11.5,
      paracord_min_cm: 0,
      paracord_max_cm: 0,
      griffstrecke_min_cm: 11.5,
      griffstrecke_max_cm: 11.5,
      rundungsrest_cm: 0.1,
      durchmesser_mm: 12.9,
      durchmesser_herkunft: 'eigene-messung',
      volumen_cm3: 15.29,
      notiz: 'Kein Schnurloch. Rundungsrest 0,1 cm.',
      notiz_en: 'No cord hole. Rounding difference 0.1 cm.',
      herkunft_intern: {
        laengen: `Foto IMG_0824 ${BESTAETIGT}`,
        volumen: V_NUTZBAR,
        durchmesser: DURCHMESSER_MESSBLATT,
      },
    },
  },
};

/** Workbooks with personal data and the start of the script's message for each. */
const PERSONEN: { fall: string; mappe: Mappe; meldung: string }[] = [
  { fall: 'a sheet "Personen"', mappe: mitBlatt('Personen'), meldung: 'sheet "Personen": personal data' },
  {
    fall: 'a column "Handkraft (kg)" in "Striker"',
    mappe: mitSpalte('Striker', 'Handkraft (kg)'),
    meldung: 'sheet "Striker", column "Handkraft (kg)": personal data',
  },
  {
    fall: 'a column "Alter" in "Stäbe"',
    mappe: mitSpalte('Stäbe', 'Alter'),
    meldung: 'sheet "Stäbe", column "Alter": personal data',
  },
  {
    fall: 'a column "Handbreite (cm)" in "Übersicht"',
    mappe: mitSpalte('Übersicht', 'Handbreite (cm)'),
    meldung: 'sheet "Übersicht", column "Handbreite (cm)": personal data',
  },
  {
    fall: 'a column "Person" in "Legende"',
    mappe: mitSpalte('Legende', 'Person'),
    meldung: 'sheet "Legende", column "Person": personal data',
  },
  {
    fall: 'a sheet "Personendaten" (compound)',
    mappe: mitBlatt('Personendaten'),
    meldung: 'sheet "Personendaten": personal data',
  },
  {
    fall: 'a column "Handkraft_kg" in "Striker" (compound)',
    mappe: mitSpalte('Striker', 'Handkraft_kg'),
    meldung: 'sheet "Striker", column "Handkraft_kg": personal data',
  },
  {
    fall: 'a column "Altersgruppe" in "Stäbe" (word starting with "Alters")',
    mappe: mitSpalte('Stäbe', 'Altersgruppe'),
    meldung: 'sheet "Stäbe", column "Altersgruppe": personal data',
  },
  {
    fall: 'a column "Alter_Jahre" in "Übersicht" (the word "Alter")',
    mappe: mitSpalte('Übersicht', 'Alter_Jahre'),
    meldung: 'sheet "Übersicht", column "Alter_Jahre": personal data',
  },
  {
    fall: 'a column "Lebensalter" in "Übersicht" (a compound that means an age)',
    mappe: mitSpalte('Übersicht', 'Lebensalter'),
    meldung: 'sheet "Übersicht", column "Lebensalter": personal data',
  },
  {
    fall: 'a column "Kinderalter" in "Striker" (a compound that means an age)',
    mappe: mitSpalte('Striker', 'Kinderalter'),
    meldung: 'sheet "Striker", column "Kinderalter": personal data',
  },
  {
    fall: 'a column "Age" in "Stäbe" (English)',
    mappe: mitSpalte('Stäbe', 'Age'),
    meldung: 'sheet "Stäbe", column "Age": personal data',
  },
  {
    fall: 'a column "Name" in "Legende" (English, the name of a person)',
    mappe: mitSpalte('Legende', 'Name'),
    meldung: 'sheet "Legende", column "Name": personal data',
  },
];

/** Workbooks with a cell the script cannot use, and the message that must name row and column. */
const ZELLEN: { fall: string; mappe: Mappe; meldung: string }[] = [
  {
    fall: 'an empty overall length of a rod',
    mappe: mitZelle('Stäbe', 'Gesamtlänge (cm)', null),
    meldung: 'rod "Ember Rock XXL", column "Gesamtlänge (cm)": the cell is empty, but a value is needed',
  },
  {
    fall: 'an empty rod extension of a set',
    mappe: mitZelle('Übersicht', 'Stab-Verl. (cm)', null),
    meldung: 'set "Ember Rock XXL", column "Stab-Verl. (cm)": the cell is empty, but a value is needed',
  },
  {
    fall: 'text in a length cell (decimal comma typed as text)',
    mappe: mitZelle('Striker', 'Nutzbarer Griff (cm)', '3,5'),
    meldung: `striker "Ember Rock XXL", column "Nutzbarer Griff (cm)": not a number: '3,5'`,
  },
  {
    fall: 'text in an optional number cell',
    mappe: mitZelle('Stäbe', 'Durchmesser (mm)', 'ca. 12'),
    meldung: `rod "Ember Rock XXL", column "Durchmesser (mm)": not a number: 'ca. 12'`,
  },
  {
    fall: 'half a sharp edge',
    mappe: mitZelle('Striker', 'Scharfe Kanten', 1.5),
    meldung: 'striker "Ember Rock XXL", column "Scharfe Kanten": not a whole number: 1.5',
  },
  {
    fall: 'the number of edges as text',
    mappe: mitZelle('Striker', 'Scharfe Kanten', 'zwei'),
    meldung: `striker "Ember Rock XXL", column "Scharfe Kanten": not a whole number: 'zwei'`,
  },
  {
    fall: 'a "Legende" without the date of the lengths',
    mappe: {
      ...structuredClone(GUELTIG),
      Legende: [
        ['Begriff', 'Bedeutung'],
        [
          'Datenstand',
          'Durchmesser 10.11.2026, Volumen 13.11.2026, Griffe 22.11.2026, Kanten 29.09.2026, Lochdurchmesser: Foto',
        ],
      ],
    },
    meldung: 'sheet "Legende", "Datenstand": the date 21.11.2026 (laengen) is not named any more',
  },
  {
    // The operator's confirmation of 2 January 2027 covers the hole diameters the file names with the photo of his
    // measurement sheet: a "Legende" that no longer does needs a new look first.
    fall: 'a "Legende" that no longer names the hole diameters with the photo',
    mappe: {
      ...structuredClone(GUELTIG),
      Legende: [
        ['Begriff', 'Bedeutung'],
        [
          'Datenstand',
          'Längen 21.11.2026, Durchmesser 10.11.2026, Volumen 13.11.2026, Griffe 22.11.2026, Kanten 29.09.2026',
        ],
      ],
    },
    meldung:
      'sheet "Legende", "Datenstand": hole diameters are no longer named with the photo of the measurement sheet',
  },
  // The confirmation covers the photo IMG_0824 only: any other name of a photo stops the import, of the form
  // letters_digits or not, a longer number that starts like IMG_0824, and a second name after IMG_0824.
  ...[' IMG_0999', ' DSC_0123', ' 20261122_101500.jpg', ' IMG_08245', ' IMG_0824, IMG_0999'].map((rest) => ({
    // the name first: the title of the test keeps only the start of the case
    fall: `„Foto${rest}“ for the hole diameters in the "Legende"`,
    mappe: mitLochFoto(rest),
    meldung:
      'sheet "Legende", "Datenstand": hole diameters are no longer named with the photo of the measurement sheet',
  })),
  // "Quelle Durchmesser" of a rod with a diameter: only "eigene Messung", "eigene Messung, Foto IMG_0824" and a photo
  // alone are known (2 January 2027).
  {
    fall: 'another photo with "eigene Messung" as the source of a diameter',
    mappe: mitZelle('Stäbe', 'Quelle Durchmesser', 'eigene Messung, Foto IMG_0999'),
    meldung:
      'rod "Ember Rock XXL", column "Quelle Durchmesser": unknown origin of the diameter: "eigene Messung, Foto IMG_0999"',
  },
  {
    fall: 'an empty source of a diameter',
    mappe: mitZelle('Stäbe', 'Quelle Durchmesser', null),
    meldung: 'rod "Ember Rock XXL", column "Quelle Durchmesser": unknown origin of the diameter: ""',
  },
  {
    // The measurement sheet without "eigene Messung": not a photo alone.
    fall: 'the photo IMG_0824 alone as the source of a diameter',
    mappe: mitZelle('Stäbe', 'Quelle Durchmesser', 'Foto IMG_0824'),
    meldung: 'rod "Ember Rock XXL", column "Quelle Durchmesser": unknown origin of the diameter: "Foto IMG_0824"',
  },
];

/**
 * The valid workbook whose rod names `quelle`, a photo alone that is not IMG_0824, as the source of its diameter, and what
 * the script writes for it: the diameter stays "foto", without a date, its source as the file names it, without the
 * operator's confirmation. Everything else as for the valid one (VARIANTEN).
 */
function nurFoto(quelle: string): { mappe: Mappe; erwartet: Record<string, unknown> } {
  const stab = ERWARTET['stab-ember-rock-xxl.json'];
  return {
    mappe: mitZelle('Stäbe', 'Quelle Durchmesser', quelle),
    erwartet: {
      ...ERWARTET,
      'stab-ember-rock-xxl.json': {
        ...stab,
        messungen: {
          ...stab.messungen,
          stand: { laengen: '2026-11-21' },
          durchmesser_herkunft: 'foto',
          herkunft_intern: { ...stab.messungen.herkunft_intern, durchmesser: quelle },
        },
      },
    },
  };
}
/** A photo with another name than that of the measurement sheet, and one without a name. */
const NUR_FOTO = nurFoto('Foto DSC_0123');
const FOTO_OHNE_NAMEN = nurFoto('Foto');

/** The valid workbook with the rod without a diameter; its source names something unknown, which is then not read. */
const OHNE_DURCHMESSER: Mappe = mitZelle('Stäbe', 'Durchmesser (mm)', null);
OHNE_DURCHMESSER['Stäbe'][1][OHNE_DURCHMESSER['Stäbe'][0].indexOf('Quelle Durchmesser')] = 'unbekannt';
const {
  durchmesser_mm: _mm,
  durchmesser_herkunft: _herkunft,
  ...OHNE_DURCHMESSER_MESSUNGEN
} = ERWARTET['stab-ember-rock-xxl.json'].messungen;
const { durchmesser: _intern, ...OHNE_DURCHMESSER_INTERN } = OHNE_DURCHMESSER_MESSUNGEN.herkunft_intern;

/**
 * Workbooks that import like the valid one but for the files given: a photo alone that is not IMG_0824 as the source of
 * the diameter (with another name, without a name), a rod without a diameter (no date, no origin, no source of it), and
 * a "Legende" that names the photo IMG_0824 of the measurement sheet for the hole diameters, also with a date after it.
 */
const VARIANTEN: { fall: string; name: string; mappe: Mappe; erwartet: Record<string, unknown> }[] = [
  { fall: 'a photo DSC_0123 alone as the source of the diameter', name: 'nurFoto', ...NUR_FOTO },
  { fall: 'a photo without a name as the source of the diameter', name: 'fotoOhneNamen', ...FOTO_OHNE_NAMEN },
  {
    fall: 'a rod without a diameter',
    name: 'ohneDurchmesser',
    mappe: OHNE_DURCHMESSER,
    erwartet: {
      ...ERWARTET,
      'stab-ember-rock-xxl.json': {
        ...ERWARTET['stab-ember-rock-xxl.json'],
        messungen: {
          ...OHNE_DURCHMESSER_MESSUNGEN,
          stand: { laengen: '2026-11-21' },
          herkunft_intern: OHNE_DURCHMESSER_INTERN,
        },
      },
    },
  },
  {
    fall: 'a "Legende" that names the photo IMG_0824 for the hole diameters',
    name: 'legendeMessblatt',
    mappe: {
      ...structuredClone(GUELTIG),
      Legende: [
        ['Begriff', 'Bedeutung'],
        [
          'Datenstand',
          'Längen 21.11.2026, Durchmesser 10.11.2026, Volumen 13.11.2026, Griffe 22.11.2026, Kanten 29.09.2026, Lochdurchmesser: Foto IMG_0824',
        ],
      ],
    },
    erwartet: ERWARTET,
  },
  {
    fall: 'a "Legende" with a date after the photo IMG_0824 of the hole diameters',
    name: 'legendeDatum',
    mappe: mitLochFoto(' IMG_0824, Griffe 22.11.2026'),
    erwartet: ERWARTET,
  },
];

/**
 * Harmless extra columns whose names contain "alter" or "name" inside another word, one in each sheet of one workbook:
 * imported like the control (a refusal names the column).
 */
const HARMLOS: [string, string][] = [
  ['Stäbe', 'Alternativ'],
  ['Striker', 'Schalter'],
  ['Übersicht', 'Gestalter'],
  ['Legende', 'Markenname'],
];
const HARMLOS_MAPPE: Mappe = structuredClone(GUELTIG);
for (const [blatt, spalte] of HARMLOS) {
  HARMLOS_MAPPE[blatt][0].push(spalte);
  HARMLOS_MAPPE[blatt][1].push(42);
}

/**
 * The valid workbook with the rods Ours Furtif XL and Wildo Fire-Flash Pro Large, the Wildo striker and their two sets
 * (the values of the committed files): the note of the Ours Furtif set says that its striker extension is an
 * assumption, the note of the Wildo set does not.
 */
const ANNAHME: Mappe = structuredClone(GUELTIG);
const ANNAHME_HINWEIS =
  'Schnur laut Notiz in einem extra Test definiert. Striker laut Rangliste der Wildo (Annahme für die Striker-Verlängerung).';
ANNAHME['Stäbe'].push(
  [
    'Ours Furtif XL',
    'separater Griff',
    12,
    7,
    5,
    4.5,
    4.5,
    9.5,
    9.5,
    0,
    9.82,
    5.71,
    5.3,
    'Datenbasis, Beobachtungen',
    'eigene Messung',
    'Loch am Originalstriker 6,01 mm. Im Test läuft der Stab mit dem Wildo-Striker.',
  ],
  [
    'Wildo Fire-Flash Pro Large',
    'separater Griff',
    11,
    6.2,
    4.8,
    6.5,
    6.5,
    11.3,
    11.3,
    0,
    9.25,
    3.08,
    4.17,
    'Datenbasis, Beobachtungen',
    'eigene Messung',
    'Händler nennt 8,6 mm Durchmesser.',
  ],
);
ANNAHME.Striker.push([
  'Wildo Fire-Flash Pro Large',
  4.5,
  5.5,
  10,
  2,
  5,
  2.74,
  'Separater Griff. Auch am Ours Furtif XL verwendet.',
]);
ANNAHME['Übersicht'].push(
  ['Ours Furtif XL + Wildo-Striker', 46, 5.5, 4.5, 36, 12, 19.5, 26.5, 'extra Test', ANNAHME_HINWEIS],
  [
    'Wildo Fire-Flash Pro Large',
    22,
    5.5,
    6.5,
    10,
    11,
    -7.5,
    29.5,
    'nachgemessen',
    'Schnur am 22.11.2026 nachgemessen (vorher 45 cm mit Fragezeichen).',
  ],
);
/**
 * The valid workbook with the rod, the striker and the set renamed "Light My Fire Army" (values of the Ember Rock XXL):
 * the set is one of the two the operator assessed as hard, the rod and striker of the same name are not sets.
 */
const LICHT: Mappe = structuredClone(GUELTIG);
for (const blatt of ['Übersicht', 'Striker', 'Stäbe']) LICHT[blatt][1][0] = 'Light My Fire Army';
// The note of the rod is known to the script only for the Ember Rock XXL.
LICHT['Stäbe'][1][LICHT['Stäbe'][0].indexOf('Hinweis')] = null;
/** The note of the script for the sets of HARTE_FEUERSTAEHLE that are not in a file (followed by their names). */
const HART_FEHLT = 'Note: not in the file, so `harter_feuerstahl` is not written for: ';

/** The same workbook without the note of the Ours Furtif set. */
const ANNAHME_OHNE_HINWEIS: Mappe = structuredClone(ANNAHME);
ANNAHME_OHNE_HINWEIS['Übersicht'].find((z) => z[0] === 'Ours Furtif XL + Wildo-Striker')![9] = null;
/** The files the script writes for ANNAHME besides those of the valid workbook: the committed ones. */
const DATEIEN_ANNAHME = [
  'set-ours-furtif-xl-wildo-striker.json',
  'set-wildo-fire-flash-pro-large.json',
  'stab-ours-furtif-xl.json',
  'stab-wildo-fire-flash-pro-large.json',
  'striker-wildo-fire-flash-pro-large.json',
];

/**
 * The valid workbook with the overall rod length of the Ember Rock XXL set to `gesamt` (the usable rod length, the set's
 * overall rod length, buffer and minimum cord changed with it, so the file's own arithmetic holds) and its striker given
 * `kanten` sharp edges.
 */
function anDerGrenze(gesamt: number, kanten: number): Mappe {
  const neu = structuredClone(GUELTIG);
  const spalte = (blatt: string, name: string) => neu[blatt][0].indexOf(name);
  const stab = neu['Stäbe'][1];
  const griff = stab[spalte('Stäbe', 'Nutzbare Grifflänge (cm)')] as number;
  stab[spalte('Stäbe', 'Gesamtlänge (cm)')] = gesamt;
  stab[spalte('Stäbe', 'Nutzbare Stablänge (cm)')] = Math.round((gesamt - griff) * 10) / 10;
  stab[spalte('Stäbe', 'Rundungsrest (cm)')] = 0;
  const set = neu['Übersicht'][1];
  const wert = (name: string) => set[spalte('Übersicht', name)] as number;
  set[spalte('Übersicht', 'Stab gesamt (cm)')] = gesamt;
  set[spalte('Übersicht', 'Puffer (cm)')] =
    Math.round((wert('Freie Länge (cm)') - gesamt - wert('Stab-Verl. (cm)')) * 10) / 10;
  set[spalte('Übersicht', 'Mindestschnur (cm)')] =
    Math.round((wert('Striker-Verl. (cm)') + 2 * wert('Stab-Verl. (cm)') + gesamt) * 10) / 10;
  neu.Striker[1][spalte('Striker', 'Scharfe Kanten')] = kanten;
  return neu;
}
/** 19.9 cm with 2 edges: only the rule for left-handers. */
const GRENZE_199: Mappe = anDerGrenze(19.9, 2);
/** A floating point leftover of 20 cm (rounded to 20.0, as the page shows it) with 1 edge: only the rule for children. */
const GRENZE_200: Mappe = anDerGrenze(19.999999999999996, 1);

/** The ratings of a set by the operator's rules, from the overall length of its rod and the edges of its striker. */
const eignung = (gesamtCm: number | null | undefined, kanten: number | null | undefined) => ({
  ...(gesamtCm != null && gesamtCm >= 20 ? { kinderfreundlich: 'ja' } : {}),
  ...(kanten != null && kanten >= 2 ? { linkshaender: 'ja' } : {}),
});

/** Calls eignung_set() of the script for each [rod, striker] pair (openpyxl replaced, main() not run); prints JSON. */
const EIGNUNG_AUFRUF = `
import json, runpy, sys, types
sys.modules["openpyxl"] = types.SimpleNamespace(load_workbook=None)
m = runpy.run_path(sys.argv[1], run_name="messdaten_import")
paare = json.loads(sys.argv[2])
print(json.dumps({
    "kinder_cm": m["KINDER_MIN_GESAMTLAENGE_CM"],
    "kanten": m["LINKSHAENDER_MIN_KANTEN"],
    "ergebnisse": [m["eignung_set"](stab, striker) for stab, striker in paare],
}))
`;

/**
 * Every note of NOTIZEN of the script, with what its notiz() gives for the note of the file, the way the import reads
 * the column "Hinweis" (openpyxl replaced, main() not run); prints JSON.
 */
const NOTIZEN_AUFRUF = `
import json, runpy, sys, types
sys.modules["openpyxl"] = types.SimpleNamespace(load_workbook=None)
m = runpy.run_path(sys.argv[1], run_name="messdaten_import")
aus = []
for (kategorie, name, original) in m["NOTIZEN"]:
    de, en = m["notiz"](kategorie, name, original)
    aus.append({"kategorie": kategorie, "name": name, "original": original, "de": de, "en": en})
print(json.dumps(aus, ensure_ascii=False))
`;

type Lauf = { status: number | null; stdout: string; stderr: string; dateien: string[]; aus: string };

/** Runs python3 with the arguments; resolves with exit status and output. */
function python(args: string[]): Promise<Omit<Lauf, 'dateien' | 'aus'>> {
  return new Promise((fertig, fehler) => {
    const kind = spawn('python3', args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    kind.stdout.on('data', (d) => (stdout += d));
    kind.stderr.on('data', (d) => (stderr += d));
    kind.on('error', fehler);
    kind.on('close', (status) => fertig({ status, stdout, stderr }));
  });
}

let ordner: string;
const laeufe = new Map<string, Lauf>();

beforeAll(async () => {
  ordner = mkdtempSync(join(tmpdir(), 'messdaten-import-'));
  const faelle: [string, Mappe][] = [
    ['gueltig', GUELTIG],
    ...VARIANTEN.map((v): [string, Mappe] => [v.name, v.mappe]),
    ['zwei', ZWEI_STAEBE],
    ['harmlos', HARMLOS_MAPPE],
    ['annahme', ANNAHME],
    ['annahmeOhne', ANNAHME_OHNE_HINWEIS],
    ['licht', LICHT],
    ['grenze199', GRENZE_199],
    ['grenze200', GRENZE_200],
    ...PERSONEN.map((p, i): [string, Mappe] => [`p${i}`, p.mappe]),
    ...ZELLEN.map((z, i): [string, Mappe] => [`z${i}`, z.mappe]),
  ];
  for (const [name, mappe] of faelle) writeFileSync(join(ordner, `${name}.json`), JSON.stringify(mappe));
  if (ECHT) {
    const erzeugt = await python([
      '-I',
      '-c',
      ERZEUGER,
      ...faelle
        .filter(([name]) => alsXlsx(name))
        .flatMap(([name]) => [join(ordner, `${name}.json`), join(ordner, `${name}.xlsx`)]),
    ]);
    expect(erzeugt.status, erzeugt.stderr).toBe(0);
  }
  await Promise.all(
    faelle.map(async ([name]) => {
      const aus = join(ordner, `aus-${name}`);
      mkdirSync(aus);
      const lauf = await python(
        alsXlsx(name)
          ? ['-I', SKRIPT, join(ordner, `${name}.xlsx`), '--out', aus]
          : ['-I', '-c', ERSATZ, SKRIPT, join(ordner, `${name}.json`), '--out', aus],
      );
      laeufe.set(name, { ...lauf, aus, dateien: readdirSync(aus).sort() });
    }),
  );
}, 30_000);

afterAll(() => {
  if (ordner) rmSync(ordner, { recursive: true, force: true });
});

const PRODUKTE = new URL('../../src/content/produkte/', import.meta.url);

/**
 * Checks a run that must have imported a valid workbook: exit 0, the counts, exactly the expected files, accepted by the
 * schema.
 */
function wieErwartet(lauf: Lauf, erwartet: Record<string, unknown> = ERWARTET, anzahl = '1 rods, 1 strikers, 1 sets') {
  expect(lauf.status, lauf.stderr).toBe(0);
  expect(lauf.stdout).toContain(anzahl);
  expect(lauf.dateien).toEqual(Object.keys(erwartet).sort());
  const schema = collections.produkte.schema as unknown as { safeParse: (x: unknown) => { success: boolean } };
  for (const datei of lauf.dateien) {
    const inhalt = JSON.parse(readFileSync(join(lauf.aus, datei), 'utf8'));
    expect(inhalt, datei).toEqual(erwartet[datei]);
    expect(schema.safeParse(inhalt).success, `${datei}: schema`).toBe(true);
  }
}

describe(`tools/messdaten-import.py (${ECHT ? `real .xlsx files read with openpyxl for ${[...ALS_XLSX].join(', ')}, the rest through a stand-in` : 'openpyxl replaced by a stand-in'})`, () => {
  it('imports the valid workbook: one file per product, floating point leftovers rounded, accepted by the schema', () => {
    wieErwartet(laeufe.get('gueltig')!);
  });

  it('expects what src/content/produkte holds: the committed files are the output of the script', () => {
    for (const [datei, inhalt] of Object.entries({ ...ERWARTET, ...ERWARTET_ZWEI }))
      expect(JSON.parse(readFileSync(new URL(datei, PRODUKTE), 'utf8')), datei).toEqual(inhalt);
  });

  it('"eigene Messung, Foto IMG_0824" (only that photo, the measurement sheet) is an own measurement of 22 November 2026 with the confirmation; another photo alone stays "foto" without a date (2 January 2027)', () => {
    // The valid workbook: "eigene Messung, Foto IMG_0824" (checked whole in the first test), spelled out.
    const lies = (name: string) =>
      JSON.parse(readFileSync(join(laeufe.get(name)!.aus, 'stab-ember-rock-xxl.json'), 'utf8')).messungen;
    const eigen = lies('gueltig');
    expect([eigen.durchmesser_herkunft, eigen.stand.durchmesser, eigen.herkunft_intern.durchmesser]).toEqual([
      'eigene-messung',
      '2026-11-22',
      DURCHMESSER_MESSBLATT,
    ]);
    // Another photo alone (the whole files: VARIANTEN): the rod's diameter "foto", no date, the photo without the
    // confirmation.
    const foto = lies('nurFoto');
    expect(foto.durchmesser_herkunft).toBe('foto');
    expect(Object.keys(foto.stand), 'dates of the rod').toEqual(['laengen']);
    expect(foto.herkunft_intern.durchmesser).toBe('Foto DSC_0123');
  });

  it('runs without the date of the volume in the "Legende" and writes no such date', () => {
    const lauf = laeufe.get('zwei')!;
    wieErwartet(lauf, { ...ERWARTET, ...ERWARTET_ZWEI }, '4 rods, 3 strikers, 2 sets');
    // Control: the workbook names no volume date; the rod measured with callipers has the date of its diameter.
    expect(ZWEI_STAEBE.Legende[1][1]).not.toMatch(/Volumen|13\.11\.2026/);
    const bushmen = JSON.parse(readFileSync(join(lauf.aus, 'stab-bushmen-hardy-xl.json'), 'utf8')).messungen;
    expect(bushmen.stand).toEqual({ laengen: '2026-11-21', durchmesser: '2026-11-10' });
  });

  it('keeps a note without its sentence on the volume basis, which goes to herkunft_intern with the length source', () => {
    const lauf = laeufe.get('zwei')!;
    wieErwartet(lauf, { ...ERWARTET, ...ERWARTET_ZWEI }, '4 rods, 3 strikers, 2 sets');
    // Spelled out beside the whole files: no note keeps a word of the volume, the basis of each stays internal.
    for (const datei of [
      'stab-oedland-xxl-20-cm.json',
      'stab-silent-bushcraft-xxxl.json',
      'stab-ember-rock-xxl.json',
    ]) {
      const m = JSON.parse(readFileSync(join(lauf.aus, datei), 'utf8')).messungen;
      expect([m.notiz ?? '', m.notiz_en ?? ''].join(' '), `${datei}: note`).not.toMatch(/Volum|cm³/i);
      expect(m.herkunft_intern.volumen, `${datei}: volume basis`).toMatch(/^Volumen aus /);
      expect(m.herkunft_intern.laengen, `${datei}: length source`).toContain('vom Betreiber am 11.12.2026 bestätigt');
    }
  });

  it('moves the material of the Sharpal to its manufacturer data with the source, drops the Exotac material, calls the Sharpal a stand-in striker', () => {
    const lauf = laeufe.get('zwei')!;
    expect(lauf.status, lauf.stderr).toBe(0);
    const lies = (datei: string) => JSON.parse(readFileSync(join(lauf.aus, datei), 'utf8'));
    const sharpal = lies('striker-sharpal-129n.json');
    expect(sharpal.herstellerangaben).toEqual(ERWARTET_ZWEI['striker-sharpal-129n.json'].herstellerangaben);
    const exotac = lies('striker-exotac-polystriker-xl.json');
    expect(exotac.herstellerangaben).toEqual({});
    // Only the Sharpal gets manufacturer data; no note keeps a material or the reference striker.
    for (const datei of lauf.dateien) {
      const p = lies(datei);
      if (datei !== 'striker-sharpal-129n.json') expect(p.herstellerangaben, datei).toEqual({});
      const notizen = `${p.messungen.notiz ?? ''} ${p.messungen.notiz_en ?? ''}`;
      expect(notizen, datei).not.toMatch(/Hartmetall|carbide|Karbid|Wolfram|tungsten/i);
      expect(notizen, datei).not.toMatch(/Referenz-?Striker|reference striker/i);
    }
  });

  it('marks the free cord length of a set whose note says the striker extension is an assumption, and only that one', () => {
    const lauf = laeufe.get('annahme')!;
    const committed = Object.fromEntries(
      DATEIEN_ANNAHME.map((datei) => [datei, JSON.parse(readFileSync(new URL(datei, PRODUKTE), 'utf8'))]),
    );
    // The whole files: those of the valid workbook and, for the new products, the committed ones.
    wieErwartet(lauf, { ...ERWARTET, ...committed }, '3 rods, 2 strikers, 3 sets');
    const messungen = (datei: string) => JSON.parse(readFileSync(join(lauf.aus, datei), 'utf8')).messungen;
    expect(messungen('set-ours-furtif-xl-wildo-striker.json').striker_verlaengerung_annahme).toBe(true);
    // Control: the committed file has it, and its note still says so.
    expect(committed['set-ours-furtif-xl-wildo-striker.json'].messungen.striker_verlaengerung_annahme).toBe(true);
    expect(committed['set-ours-furtif-xl-wildo-striker.json'].messungen.notiz).toContain(
      'die Striker-Verlängerung ist eine Annahme',
    );
    // A set with another note and one without a note: no key at all (not false, not null).
    for (const datei of ['set-wildo-fire-flash-pro-large.json', 'set-ember-rock-xxl.json'])
      expect(Object.keys(messungen(datei)), datei).not.toContain('striker_verlaengerung_annahme');
    // The rods and strikers never get it.
    for (const datei of lauf.dateien.filter((d) => !d.startsWith('set-')))
      expect(Object.keys(messungen(datei)), datei).not.toContain('striker_verlaengerung_annahme');
  });

  it('does not mark the free cord length of that set when its note is gone', () => {
    const lauf = laeufe.get('annahmeOhne')!;
    expect(lauf.status, lauf.stderr).toBe(0);
    const set = JSON.parse(readFileSync(join(lauf.aus, 'set-ours-furtif-xl-wildo-striker.json'), 'utf8')).messungen;
    expect(Object.keys(set)).not.toContain('striker_verlaengerung_annahme');
    // Control: the rest of the set is as before, its note gone.
    expect(set.freie_laenge_cm).toBe(36);
    expect(Object.keys(set)).not.toContain('notiz');
  });

  it.each(VARIANTEN)('imports $fall like the valid workbook but for the files it changes', ({ name, erwartet }) => {
    wieErwartet(laeufe.get(name)!, erwartet);
  });

  it(`imports a workbook with the columns ${HARMLOS.map(([, spalte]) => `"${spalte}"`).join(', ')} like the valid one`, () => {
    // The extra columns are not imported: the files are those of the valid workbook.
    wieErwartet(laeufe.get('harmlos')!);
  });

  it('rates a set by the operator rules at the limits: rod from 20.0 cm (not 19.9) for children, from 2 edges (not 1) for left-handers; empty values rate nothing', async () => {
    const laengen = [undefined, null, 0, 15.3, 19.9, 19.99, 20, 20.0, 20.3, 23.3];
    const kanten = [undefined, null, 0, 1, 2, 4];
    const paare = laengen.flatMap((g) =>
      kanten.map((k) => [g === undefined ? {} : { gesamtlaenge_cm: g }, k === undefined ? {} : { scharfe_kanten: k }]),
    );
    const lauf = await python(['-I', '-c', EIGNUNG_AUFRUF, SKRIPT, JSON.stringify(paare)]);
    expect(lauf.status, lauf.stderr).toBe(0);
    const aus = JSON.parse(lauf.stdout) as { kinder_cm: number; kanten: number; ergebnisse: unknown[] };
    // the limits the operator decided
    expect([aus.kinder_cm, aus.kanten]).toEqual([20, 2]);
    expect(aus.ergebnisse).toHaveLength(paare.length);
    paare.forEach(([stab, striker], i) =>
      expect(aus.ergebnisse[i], JSON.stringify([stab, striker])).toEqual(
        eignung(
          (stab as { gesamtlaenge_cm?: number | null }).gesamtlaenge_cm,
          (striker as { scharfe_kanten?: number | null }).scharfe_kanten,
        ),
      ),
    );
    // control: both, each alone and none occur
    const arten = new Set(
      aus.ergebnisse.map((e) =>
        Object.keys(e as object)
          .sort()
          .join('+'),
      ),
    );
    expect([...arten].sort()).toEqual(['', 'kinderfreundlich', 'kinderfreundlich+linkshaender', 'linkshaender']);
  });

  it.each([
    { fall: '19.9 cm, 2 edges', name: 'grenze199', mappe: GRENZE_199, roh: 19.9, gesamt: 19.9, kanten: 2 },
    {
      fall: '20 cm (a leftover rounded to 20.0), 1 edge',
      name: 'grenze200',
      mappe: GRENZE_200,
      roh: 19.999999999999996,
      gesamt: 20,
      kanten: 1,
    },
  ])('writes the ratings into the set file only, at the limits: $fall', ({ name, mappe, roh, gesamt, kanten }) => {
    const lauf = laeufe.get(name)!;
    expect(lauf.status, lauf.stderr).toBe(0);
    expect(lauf.dateien).toEqual(Object.keys(ERWARTET).sort());
    const lies = (datei: string) => JSON.parse(readFileSync(join(lauf.aus, datei), 'utf8'));
    // the workbook is at the limit: the rod length as the files hold it, the edges of the striker
    expect(lies('stab-ember-rock-xxl.json').messungen.gesamtlaenge_cm).toBe(gesamt);
    expect(lies('striker-ember-rock-xxl.json').messungen.scharfe_kanten).toBe(kanten);
    // control: the workbook holds the raw value (the leftover below 20), the file the rounded one
    expect(mappe['Stäbe'][1][mappe['Stäbe'][0].indexOf('Gesamtlänge (cm)')]).toBe(roh);
    const set = lies('set-ember-rock-xxl.json');
    const { kinderfreundlich, linkshaender, ...rest } = set;
    expect({ kinderfreundlich, linkshaender }).toEqual({
      kinderfreundlich: gesamt >= 20 ? 'ja' : undefined,
      linkshaender: kanten >= 2 ? 'ja' : undefined,
    });
    // everything else of the set as for the valid workbook but the values that follow the length
    expect({ ...rest, messungen: { ...rest.messungen, puffer_cm: 0, mindestschnur_cm: 0 } }).toEqual({
      ...ERWARTET['set-ember-rock-xxl.json'],
      messungen: { ...ERWARTET['set-ember-rock-xxl.json'].messungen, puffer_cm: 0, mindestschnur_cm: 0 },
    });
    const schema = collections.produkte.schema as unknown as { safeParse: (x: unknown) => { success: boolean } };
    for (const datei of lauf.dateien) {
      const p = lies(datei);
      expect(schema.safeParse(p).success, `${datei}: schema`).toBe(true);
      if (!datei.startsWith('set-')) {
        expect(Object.keys(p), datei).not.toContain('kinderfreundlich');
        expect(Object.keys(p), datei).not.toContain('linkshaender');
      }
    }
  });

  it('the committed files: every measured set has exactly the ratings its rod and striker give by the rules, no rod or striker has one', () => {
    const dateien = readdirSync(PRODUKTE).filter((d) => d.endsWith('.json'));
    const lies = (datei: string) => JSON.parse(readFileSync(new URL(datei, PRODUKTE), 'utf8'));
    const sets = dateien.filter((d) => d.startsWith('set-')).map(lies);
    expect(sets.length, 'sets').toBeGreaterThan(0);
    for (const set of sets) {
      if (!set.messungen) continue;
      const stab = lies(`${set.messungen.stab}.json`).messungen;
      const striker = lies(`${set.messungen.striker}.json`).messungen;
      expect(
        { kinderfreundlich: set.kinderfreundlich, linkshaender: set.linkshaender },
        `${set.name}: rod ${stab.gesamtlaenge_cm} cm, striker ${striker.scharfe_kanten} edges`,
      ).toEqual({
        kinderfreundlich: undefined,
        linkshaender: undefined,
        ...eignung(stab.gesamtlaenge_cm, striker.scharfe_kanten),
      });
    }
    for (const datei of dateien.filter((d) => !d.startsWith('set-'))) {
      const p = lies(datei);
      if (!p.messungen) continue;
      expect([p.kinderfreundlich, p.linkshaender], datei).toEqual([undefined, undefined]);
    }
  });

  it.each([
    {
      fall: 'the Wildo Fire-Flash Pro Large',
      name: 'annahme',
      hart: 'set-wildo-fire-flash-pro-large.json',
      fehlt: 'Light My Fire Army',
    },
    {
      fall: 'the Light My Fire Army',
      name: 'licht',
      hart: 'set-light-my-fire-army.json',
      fehlt: 'Wildo Fire-Flash Pro Large',
    },
    {
      fall: 'neither',
      name: 'gueltig',
      hart: undefined,
      fehlt: 'Wildo Fire-Flash Pro Large, Light My Fire Army',
    },
  ])(
    'writes the assessment "hard rod" into the file of the set only, for $fall, and names the assessed set not in the file',
    ({ name, hart, fehlt }) => {
      const lauf = laeufe.get(name)!;
      expect(lauf.status, lauf.stderr).toBe(0);
      const lies = (datei: string) => JSON.parse(readFileSync(join(lauf.aus, datei), 'utf8'));
      const mit = lauf.dateien.filter((d) => 'harter_feuerstahl' in lies(d));
      expect(mit, 'files with harter_feuerstahl').toEqual(hart === undefined ? [] : [hart]);
      if (hart !== undefined) {
        expect(lies(hart).harter_feuerstahl).toBe('ja');
        // control: rod and striker of the same name were written, without the key
        const namen = lauf.dateien.map((d) => [d, lies(d).name, lies(d).kategorie]);
        expect(
          namen
            .filter(([, n]) => n === lies(hart).name)
            .map(([, , k]) => k)
            .sort(),
        ).toEqual(['feuerstahl', 'set', 'striker']);
      }
      const schema = collections.produkte.schema as unknown as { safeParse: (x: unknown) => { success: boolean } };
      for (const datei of lauf.dateien) expect(schema.safeParse(lies(datei)).success, `${datei}: schema`).toBe(true);
      expect(lauf.stdout.split('\n').filter((z) => z.startsWith('Note: not in the file'))).toEqual([
        `${HART_FEHLT}${fehlt}`,
      ]);
    },
  );

  it('the committed files: exactly the Wildo Fire-Flash Pro Large and the Light My Fire Army carry the assessment "hard rod", no other product has the key', () => {
    const dateien = readdirSync(PRODUKTE).filter((d) => d.endsWith('.json') && !d.startsWith('_'));
    const lies = (datei: string) => JSON.parse(readFileSync(new URL(datei, PRODUKTE), 'utf8'));
    const mit = dateien
      .filter((d) => 'harter_feuerstahl' in lies(d))
      .map((d) => [lies(d).name, lies(d).kategorie, lies(d).harter_feuerstahl]);
    expect(mit.sort()).toEqual([
      ['Light My Fire Army', 'set', 'ja'],
      ['Wildo Fire-Flash Pro Large', 'set', 'ja'],
    ]);
  });

  it('the committed files: exactly the Silent Bushcraft XXXL + Sharpal 129N has no striker in the delivery, no other product has the key', () => {
    const dateien = readdirSync(PRODUKTE).filter((d) => d.endsWith('.json') && !d.startsWith('_'));
    const lies = (datei: string) => JSON.parse(readFileSync(new URL(datei, PRODUKTE), 'utf8'));
    const mit = dateien
      .filter(
        (d) =>
          'striker_nicht_im_lieferumfang' in (lies(d).messungen ?? {}) || 'striker_nicht_im_lieferumfang' in lies(d),
      )
      .map((d) => [lies(d).name, lies(d).kategorie, lies(d).messungen?.striker_nicht_im_lieferumfang]);
    expect(mit).toEqual([['Silent Bushcraft XXXL + Sharpal 129N', 'set', true]]);
  });

  it('the committed files carry every note of NOTIZEN as the script writes it, the addition to the Beast 8 striker included (24 December 2026)', () => {
    // NOTIZEN of the script and what its notiz() gives for each note of the file (openpyxl replaced, main() not run).
    const lauf = spawnSync('python3', ['-I', '-c', NOTIZEN_AUFRUF, SKRIPT], { encoding: 'utf8' });
    expect(lauf.status, lauf.stderr).toBe(0);
    const notizen: { kategorie: string; name: string; original: string; de: string | null; en: string | null }[] =
      JSON.parse(lauf.stdout);
    expect(notizen.length, 'notes in NOTIZEN (control)').toBeGreaterThan(10);
    const dateien = readdirSync(PRODUKTE).filter((d) => d.endsWith('.json') && !d.startsWith('_'));
    const lies = (datei: string) => JSON.parse(readFileSync(new URL(datei, PRODUKTE), 'utf8'));
    const abweichungen = notizen.flatMap((n) => {
      const treffer = dateien.filter((d) => lies(d).kategorie === n.kategorie && lies(d).name === n.name);
      if (treffer.length !== 1) return [[n.kategorie, n.name, `${treffer.length} files`]];
      const m = lies(treffer[0]).messungen ?? {};
      const ist = [m.notiz ?? null, m.notiz_en ?? null];
      return JSON.stringify(ist) === JSON.stringify([n.de, n.en]) ? [] : [[treffer[0], ist, [n.de, n.en]]];
    });
    expect(abweichungen, 'files whose note is not the one of NOTIZEN').toEqual([]);
    // The addition of 24 December 2026, written out: a new import keeps it.
    expect(
      notizen
        .filter((n) => n.kategorie === 'striker' && n.name === 'Forest Fundamentals Beast 8 Zoll')
        .map((n) => [n.original, n.de, n.en]),
    ).toEqual([
      [
        'Zweite Kante 3,1 cm lang.',
        'Zweite Kante 3,1 cm lang. Die kürzere ist die Kante für Linkshänder.',
        'Second edge 3.1 cm long. The shorter one is the edge for left-handers.',
      ],
    ]);
  });

  it.each(PERSONEN.map((p, i) => ({ ...p, name: `p${i}` })))(
    'refuses a workbook with $fall and writes nothing',
    ({ name, meldung }) => {
      const lauf = laeufe.get(name)!;
      expect(lauf.status, lauf.stdout).not.toBe(0);
      expect(lauf.stderr).toContain(`Import stopped: ${meldung} is not imported`);
      expect(lauf.stderr).not.toMatch(/Traceback/);
      expect(lauf.dateien, 'files written').toEqual([]);
    },
  );

  it.each(ZELLEN.map((z, i) => ({ ...z, name: `z${i}` })))(
    'stops on $fall with a clear message, without a traceback, and writes nothing',
    ({ name, meldung }) => {
      const lauf = laeufe.get(name)!;
      expect(lauf.status, lauf.stdout).toBe(1);
      expect(lauf.stderr.trim()).toBe(`Import stopped: ${meldung}`);
      expect(lauf.dateien, 'files written').toEqual([]);
    },
  );
});
