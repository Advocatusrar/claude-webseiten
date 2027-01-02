#!/usr/bin/env python3
"""Import the operator's measurements (Excel) into the product files of the site.

Spec: docs/spec-daten.md (step 2). Run once per new version of the Excel file the operator delivers:

    python3 -I tools/messdaten-import.py <path to the .xlsx> [--out site/src/content/produkte] [--dry-run]

Needs openpyxl (pip install openpyxl). Reads the sheets "Übersicht" (13 sets), "Striker" (11 strikers),
"Stäbe" (12 rods) and "Legende" and writes one JSON file per product into site/src/content/produkte/:

    stab-<name>.json      category "feuerstahl" (a rod)
    striker-<name>.json   category "striker"
    set-<name>.json       category "set" (references the rod and the striker by file name)

The JSON files are the source afterwards. The Excel file is read only and never copied into the repository.
Running the script again overwrites the files of the same names.

What it does:
- Refuses to run if the name of a sheet or the header of a column contains the stems "person", "handkraft" or
  "handbreite" (so "Personen", "Personendaten", "Handkraft_kg" too), the word "Alter" or a word starting with
  "Alters" ("Altersgruppe"), the compounds "Lebensalter", "Kindesalter", "Kinderalter", "Jugendalter" and
  "Erwachsenenalter" (they are age and nothing else), the English headers "Age" and "Name" (whole word, "Name" of a person), but not "Alternativ" or
  "Schalter": no personal data is imported (spec: no personal data in the repository).
- Checks every header against the expected columns, so a changed file stops the import instead of shifting values.
- Rounds floating point leftovers: cm to 0.1, mm to 0.01, volume to 0.01. The volume is kept in the data but not shown
  on the site (mixed basis, see docs/spec-daten.md); the sentence of the note on its basis goes to `herkunft_intern`.
- Leaves out every field that is empty in the file (no cord, no hole). A value of 0 is a value and stays.
- Checks the file's own arithmetic (handle span, rounding remainder, total handle, free length, buffer, minimum
  cord) and that every set fits its rod and striker, and stops on a difference.
- Takes the notes from the "Hinweis" columns. Each note must be listed in NOTIZEN (German text as it goes into the
  data, English translation); an unknown note stops the import so that nobody publishes an untranslated or unchecked
  text. Retailer values and internal references are not carried over (see NOTIZEN); manufacturer data the operator
  approved with a source is written to `herstellerangaben` (HERSTELLERANGABEN). The operator's ratings of a set for
  children (`kinderfreundlich`) and for left-handers (`linkshaender`) are not in the file as such: they are derived
  from its data by two rules of the operator (KINDER_MIN_GESAMTLAENGE_CM, LINKSHAENDER_MIN_KANTEN); a set that meets no
  rule keeps the default "ungeprueft" (the operator did not rate it "nein"). The operator's assessment of the hardness of
  a rod (`harter_feuerstahl`, HARTE_FEUERSTAEHLE) is no measurement and not in the file either: it is written from the list
  in site/src/data/set-regeln.json, so that the next import does not delete it.
- Keeps the internal provenance of the file (program names, photo names) in `herkunft_intern` for traceability. The
  site never shows it.

Tester and the dates of the data come from the sheet "Legende" ("Datenstand"); the script checks that the dates it
uses are named there (the date of the volume is not used, the volume is not shown). The operator confirmed on 2 January
2027 that the diameters for which the file also names the photo of the measurement sheet (FOTO_MESSBLATT), and all hole
diameters, are the operator's own measurements: the photo shows the handwritten sheet, handed over on 22 November 2026.
Only known entries of the column "Quelle Durchmesser" are accepted (`herkunft_durchmesser()`); any other one stops the
import, and so does another photo named for the hole diameters in the sheet "Legende".
"""

import argparse
import json
import re
import sys
from pathlib import Path

try:
    import openpyxl
except ImportError:  # pragma: no cover
    sys.exit(
        "openpyxl is missing. `python3 -I` ignores the user site-packages (pip install --user): install it system-wide "
        "or run the script with the interpreter that has openpyxl (for example the one of a virtual environment)."
    )

# The operator's rules for the sets that the site reads too (what the set finder says and checks): one file, so that
# the page cannot say something other than what was written here.
REGELN = json.loads(
    (Path(__file__).resolve().parent.parent / "site/src/data/set-regeln.json").read_text(encoding="utf-8")
)

TESTER = "Funken & Stahl"

# Dates of the data per group, from the sheet "Legende" ("Datenstand"), as shown in the file (dd.mm.yyyy) and as ISO.
DATEN = {
    "laengen": ("21.11.2026", "2026-11-21"),  # rods: lengths, handles, paracord extensions
    "durchmesser": ("10.11.2026", "2026-11-10"),  # rods: diameters of eight rods
    # Rods whose "Quelle Durchmesser" is QUELLE_MESSBLATT: the day the photo of the operator's measurement
    # sheet was handed over (the sheet "Legende" gives these diameters no date of their own).
    "durchmesser_messblatt": ("22.11.2026", "2026-11-22"),
    # The volume has a date in the file as well, but it is not shown and the script does not need it: if it disappears
    # from the sheet "Legende", the import goes on.
    "griffe": ("22.11.2026", "2026-11-22"),  # strikers: handles; sets: cord
    "kanten": ("29.09.2026", "2026-09-29"),  # strikers: edges
}

SPALTEN = {
    "Übersicht": [
        "Set", "Schnur (cm)", "Striker-Verl. (cm)", "Stab-Verl. (cm)", "Freie Länge (cm)", "Stab gesamt (cm)",
        "Puffer (cm)", "Mindestschnur (cm)", "Schnurmessung", "Hinweis",
    ],
    "Striker": [
        "Striker", "Nutzbarer Griff (cm)", "Paracordverl. (cm)", "Griff gesamt (cm)", "Scharfe Kanten",
        "Kantenlänge (cm)", "Loch am Striker (mm)", "Hinweis",
    ],
    "Stäbe": [
        "Stab", "Bauart", "Gesamtlänge (cm)", "Nutzbare Stablänge (cm)", "Nutzbare Grifflänge (cm)",
        "Paracordverl. min (cm)", "Paracordverl. max (cm)", "Griffstrecke min (cm)", "Griffstrecke max (cm)",
        "Rundungsrest (cm)", "Durchmesser (mm)", "Loch am Stab (mm)", "Volumen (cm³)", "Quelle Längen",
        "Quelle Durchmesser", "Hinweis",
    ],
}

# The photo of the operator's measurement sheet. The operator's confirmation (BESTAETIGT_MESSBLATT, it goes into
# `herkunft_intern`) covers this photo only: another photo stops the import behind "eigene Messung, Foto ..." and in
# the hole diameters; another photo alone as the source of a diameter is accepted as `foto`.
FOTO_MESSBLATT = "IMG_0824"
BESTAETIGT_MESSBLATT = "vom Betreiber am 02.01.2027 bestätigt: selbst gemessen, das Foto zeigt sein Messblatt"
HERKUNFT_LOCH = f"Foto {FOTO_MESSBLATT} (Legende, Datenstand; {BESTAETIGT_MESSBLATT})"
# The known entries of the column "Quelle Durchmesser": an own measurement, an own measurement on the measurement
# sheet, and a photo alone (with or without the name of another photo, no "eigene Messung"; the photo of the
# measurement sheet only with "eigene Messung").
QUELLE_MESSUNG = "eigene Messung"
QUELLE_MESSBLATT = f"{QUELLE_MESSUNG}, Foto {FOTO_MESSBLATT}"
QUELLE_NUR_FOTO = re.compile(rf"Foto(?! {FOTO_MESSBLATT}$)( [A-Za-z]+_?\d+)?")

BAUART = {
    "separater Griff": "separater-griff",
    "ganzer Metallstab": "ganzer-metallstab",
    "blanker Stab": "blanker-stab",
    "Buchenholzgriff": "buchenholzgriff",
}
SCHNURMESSUNG = {
    "ohne Vermerk": "ohne-vermerk",
    "nachgemessen": "nachgemessen",
    "extra Test": "extra-test",
    "keine Schnur": "keine-schnur",
}

# Which rod and which striker a set uses, where the set name is not just the name of both. Everything else: the set
# has the name of a rod and a striker that are both in the file.
SET_ZUORDNUNG = {
    "Newaner XXL": ("Newaner XXL (ohne Holzgriff)", "Newaner XXL"),
    "Ours Furtif XL + Wildo-Striker": ("Ours Furtif XL", "Wildo Fire-Flash Pro Large"),
    "Bushmen Hardy XL, ab Werk": ("Bushmen Hardy XL", "Bushmen Hardy XL"),
    "Bushmen Hardy XL, optimiert": ("Bushmen Hardy XL", "Bushmen Hardy XL"),
    "Silent Bushcraft XXXL + Sharpal 129N": ("Silent Bushcraft XXXL", "Sharpal 129N"),
}

# English names (`name_en`), only for names that contain German words of the file's own (docs/glossar.md): "ab Werk",
# "optimiert", "ohne Holzgriff", "Wildo-Striker" and the German unit "Zoll" (English: "inch"). Product names as the
# products are sold stay as they are, also "Ödland XXL 20 cm" and "Lebe die Wildnis XXL".
NAMEN_EN = {
    ("feuerstahl", "Newaner XXL (ohne Holzgriff)"): "Newaner XXL (without wooden handle)",
    ("set", "Ours Furtif XL + Wildo-Striker"): "Ours Furtif XL + Wildo striker",
    ("set", "Bushmen Hardy XL, ab Werk"): "Bushmen Hardy XL, as delivered",
    ("set", "Bushmen Hardy XL, optimiert"): "Bushmen Hardy XL, optimised",
    # "Zoll" is German: the English pages say "inch" (glossary).
    ("feuerstahl", "Forest Fundamentals Beast 8 Zoll"): "Forest Fundamentals Beast 8 (8 inch)",
    ("striker", "Forest Fundamentals Beast 8 Zoll"): "Forest Fundamentals Beast 8 (8 inch)",
    ("set", "Forest Fundamentals Beast 8 Zoll"): "Forest Fundamentals Beast 8 (8 inch)",
}

# Notes of the "Hinweis" columns: (category, name, note in the file) -> (German text for the data, English text).
# German text None: the note is dropped. The file's notes are the operator's words; changed only where a rule of the
# site requires it: the first person ("Andreas" -> "mir"), no retailer value without a source, no internal reference
# ("laut Notiz", "laut Rangliste"), and what the operator approved himself: on 11 December 2026 he approved the wording
# "Ich nutze den Stab mit dem Wildo-Striker." for the Ours Furtif XL rod (instead of "Im Test läuft der Stab mit dem
# Wildo-Striker."), because he uses that rod together with the Wildo striker; no test is behind it.
D = "Datenbasis, Beobachtungen"
V = "Volumen aus gemessener Gesamtlänge und gemessenem Durchmesser berechnet."
NOTIZEN = {
    ("feuerstahl", "Ödland XXL 20 cm", f"Rundungsrest 0,3 cm. {V}"): (
        "Rundungsrest 0,3 cm.",
        "Rounding difference 0.3 cm.",
    ),
    # Retailer value without a source URL: dropped (operator's decision of 11 December 2026).
    ("feuerstahl", "Wildo Fire-Flash Pro Large", "Händler nennt 8,6 mm Durchmesser."): (None, None),
    ("feuerstahl", "Ember Rock XXL", V): (None, None),
    ("feuerstahl", "Newaner XXL (ohne Holzgriff)", f"Paracordverlängerung als Bereich 6 bis 7 cm. {V}"): (
        "Paracordverlängerung als Bereich 6 bis 7 cm.",
        "Paracord extension as a range of 6 to 7 cm.",
    ),
    (
        "feuerstahl",
        "Ours Furtif XL",
        "Loch am Originalstriker 6,01 mm. Im Test läuft der Stab mit dem Wildo-Striker.",
    ): (
        "Loch am Originalstriker 6,01 mm. Ich nutze den Stab mit dem Wildo-Striker.",
        "Hole in the original striker 6.01 mm. I use the rod with the Wildo striker.",
    ),
    (
        "feuerstahl",
        "Silent Bushcraft XXXL",
        "Kein Schnurloch. Rundungsrest 0,1 cm. Volumen aus nutzbarer Stablänge und gemessenem Durchmesser berechnet.",
    ): (
        "Kein Schnurloch. Rundungsrest 0,1 cm.",
        "No cord hole. Rounding difference 0.1 cm.",
    ),
    ("striker", "Outdoor Ninja The Legend XXXL", "Nur eine Seite scharf."): (
        "Nur eine Seite scharf.",
        "Only one side is sharp.",
    ),
    # The second sentence is not in the file: an addition the operator approved on 24 December 2026.
    ("striker", "Forest Fundamentals Beast 8 Zoll", "Zweite Kante 3,1 cm lang."): (
        "Zweite Kante 3,1 cm lang. Die kürzere ist die Kante für Linkshänder.",
        "Second edge 3.1 cm long. The shorter one is the edge for left-handers.",
    ),
    ("striker", "Wildo Fire-Flash Pro Large", "Separater Griff. Auch am Ours Furtif XL verwendet."): (
        "Separater Griff. Auch am Ours Furtif XL verwendet.",
        "Separate handle. Also used with the Ours Furtif XL.",
    ),
    # The material "Hartmetall" is manufacturer data without a reachable source: dropped (operator's decision of 11
    # December 2026); "rastet im Griff ein" is the operator's own observation.
    ("striker", "Exotac polySTRIKER XL", "Hartmetall, rastet im Griff ein."): (
        "Rastet im Griff ein.",
        "Clicks into the handle.",
    ),
    ("striker", "Newaner XXL", "Kante kaum spürbar."): ("Kante kaum spürbar.", "Edge barely noticeable."),
    ("striker", "Lebe die Wildnis XXL", "Ein Teil der Kanten liegt im Griffbereich."): (
        "Ein Teil der Kanten liegt im Griffbereich.",
        "Some of the edges lie within the handle area.",
    ),
    # "Wolframkarbid" is manufacturer data: it moves to `herstellerangaben` (HERSTELLERANGABEN below). The Sharpal is
    # only a stand-in striker, not the reference striker of the test method (operator's decision of 11 December 2026).
    (
        "striker",
        "Sharpal 129N",
        "Referenz-Striker für den Silent Bushcraft XXXL, der ohne Striker kommt. "
        "Wolframkarbid, sehr stabile und harte Kanten.",
    ): (
        "Ersatz-Striker für den Silent Bushcraft XXXL, der ohne Striker kommt. Sehr stabile und harte Kanten.",
        "Stand-in striker for the Silent Bushcraft XXXL, which comes without a striker. Very stable and hard edges.",
    ),
    (
        "set",
        "Wildo Fire-Flash Pro Large",
        "Schnur am 22.11.2026 nachgemessen (vorher 45 cm mit Fragezeichen).",
    ): (
        "Schnur am 22. November 2026 nachgemessen (vorher 45 cm mit Fragezeichen).",
        "Cord remeasured on 22 November 2026 (previously 45 cm, marked with a question mark).",
    ),
    (
        "set",
        "Newaner XXL",
        "Stab-Verlängerung 6 bis 7 cm, gerechnet mit 7. Mit 6 cm wäre die freie Länge 8,0 cm.",
    ): (
        "Stab-Verlängerung 6 bis 7 cm, gerechnet mit 7. Mit 6 cm wäre die freie Schnurlänge 8,0 cm.",
        "Rod extension 6 to 7 cm, calculated with 7. With 6 cm the free cord length would be 8.0 cm.",
    ),
    (
        "set",
        "Light My Fire Army",
        "Schnur am 22.11.2026 nachgemessen (vorher 11 cm mit Fragezeichen).",
    ): (
        "Schnur am 22. November 2026 nachgemessen (vorher 11 cm mit Fragezeichen).",
        "Cord remeasured on 22 November 2026 (previously 11 cm, marked with a question mark).",
    ),
    (
        "set",
        "Ours Furtif XL + Wildo-Striker",
        "Schnur laut Notiz in einem extra Test definiert. "
        "Striker laut Rangliste der Wildo (Annahme für die Striker-Verlängerung).",
    ): (
        "Schnur in einem extra Test definiert. Der Striker ist der Wildo-Striker; "
        "die Striker-Verlängerung ist eine Annahme.",
        "Cord length determined in a separate trial. The striker is the Wildo striker; the striker extension is an assumption.",
    ),
    ("set", "Bushmen Hardy XL, ab Werk", "Originalschnur."): ("Originalschnur.", "Original cord."),
    ("set", "Bushmen Hardy XL, optimiert", "Von Andreas verlängerte Schnur."): (
        "Von mir verlängerte Schnur.",
        "Cord extended by me.",
    ),
    (
        "set",
        "Silent Bushcraft XXXL + Sharpal 129N",
        "Kein Loch für Paracord, also keine Verbindung. Der Sharpal 129N ist der Referenz-Striker.",
    ): (
        "Kein Loch für Paracord, also keine Verbindung. Der Sharpal 129N ist der Ersatz-Striker.",
        "No hole for paracord, so no tether. The Sharpal 129N is the stand-in striker.",
    ),
}

# Manufacturer data that is not in the file but was moved out of a note: (category, name) -> `herstellerangaben` of the
# product (always with the source). The page shows it as manufacturer data with a link to the source, never mixed with
# the own measurements. For a striker, `material` is the material of its edges.
HERSTELLERANGABEN = {
    ("striker", "Sharpal 129N"): {
        "material": "Wolframkarbid",
        "material_en": "tungsten carbide",
        "quelle_url": "https://sharpal.com/products/sharpal-129n-metalkutter-multipurpose-sharpening-tool",
    },
    # The rod of the set "Forest Fundamentals Beast 8 Zoll" (operator's approval of 13 December 2026): the variant
    # "8" / 203.2mm (L) x 12.7mm (W)" of the manufacturer's product page, retrieved on 13 December 2026. The page calls
    # the 12.7 mm "W" (width); the site shows it as the diameter of the round rod. The free-text claims of that page
    # (strikes, cord, striker) are no product fields: they stand in the product text (src/content/produkttexte), which
    # no import touches, together with the retrieval date (`hersteller.quelle.abgerufen`; the product has no field for a date).
    ("feuerstahl", "Forest Fundamentals Beast 8 Zoll"): {
        "laenge_mm": 203.2,
        "durchmesser_mm": 12.7,
        "quelle_url": "https://forestfundamentals.com/products/beast-fire-starter%E2%84%A2",
    },
}

# Suitability ratings of a set, derived from the data of the file by two rules the operator decided on 13 December 2026.
# They are not in the Excel file as columns, and a rule that is not met gives no rating: the field stays at its default
# "ungeprueft" (the operator did not rate any set "nein"). Children strike sparks only under supervision, as everywhere
# on the site; the rating says nothing else.
# - Children: a set whose rod is at least this long overall (`gesamtlaenge_cm`, "Stab gesamt") suits children from 5
#   years: `kinderfreundlich: "ja"`.
KINDER_MIN_GESAMTLAENGE_CM = REGELN["kinder_min_gesamtlaenge_cm"]
# - Left-handers: a set whose striker has at least this many sharp edges (`scharfe_kanten`) suits left-handers:
#   `linkshaender: "ja"`.
LINKSHAENDER_MIN_KANTEN = REGELN["linkshaender_min_kanten"]
# Both limits are in src/data/set-regeln.json, which the site reads too: the set finder names the left-hander limit in
# its rule sentence, the page "Nach dem Feuerkurs" the length for children. The minimum rod lengths of the set finder's
# age groups are not this limit, they come from src/data/rechner.json.


def eignung_set(stab, striker):
    """The ratings (field -> "ja") a set earns from the measurements of its rod and its striker."""
    eignung = {}
    gesamt = stab.get("gesamtlaenge_cm")
    if gesamt is not None and gesamt >= KINDER_MIN_GESAMTLAENGE_CM:
        eignung["kinderfreundlich"] = "ja"
    kanten = striker.get("scharfe_kanten")
    if kanten is not None and kanten >= LINKSHAENDER_MIN_KANTEN:
        eignung["linkshaender"] = "ja"
    return eignung


# Operator's ASSESSMENT of the hardness of the rod of a set (decision of 14 December 2026). It is NOT a measurement and
# not in the Excel file: the operator judged these two rods to be hard, and no hardness was measured or tested. The
# script writes `harter_feuerstahl: "ja"` into the files of exactly these sets, because it overwrites every product file
# completely and would otherwise delete the field. Every other set keeps the default "ungeprueft" (the operator did not
# rate any set "nein"). The set finder (site/src/lib/setfinder.ts) offers the purpose "Für den Gaskocher beim Camping"
# only these sets and says on the page that the hardness is the operator's assessment. Names of sets, as in the sheet
# "Übersicht". The list is in src/data/set-regeln.json (the site reads it too: the build stops if the sets rated hard in the
# product files are not exactly these). A name that is not in the file is reported after the import (the file may be a
# partial one).
HARTE_FEUERSTAEHLE = tuple(REGELN["harte_feuerstaehle"])

# Sets whose striker is only a stand-in that is NOT part of the delivery: the Sharpal 129N is the stand-in striker for the
# Silent Bushcraft XXXL, which comes without a striker (the notes of the file say "Referenz-Striker", the site says
# "Ersatz-Striker"; operator's decision of 11 December 2026). The script writes `striker_nicht_im_lieferumfang: true`
# into the measurements of exactly these sets (the set finder shows "striker not included"). Names as in the sheet
# "Übersicht"; the list is in src/data/set-regeln.json.
SETS_OHNE_STRIKER_IM_LIEFERUMFANG = tuple(REGELN["sets_ohne_striker_im_lieferumfang"])


# Sheet and column names of personal data. The stems "person", "handkraft" and "handbreite" count anywhere in the
# name, so compounds are refused too ("Personendaten", "Person_1", "Handkraft_kg"). "Alter" counts as a word of its own
# ("Alter", "Alter_Jahre") or as the start of a word ("Altersgruppe"), but not inside another word ("Alternativ",
# "Schalter"): a letter before it or, after "alter", any letter other than "s" lets the name pass. Compounds that end
# in "alter" are refused only where they mean an age and nothing else (a fixed list: "Lebensalter", "Kinderalter"),
# so "Schalter" and "Gestalter" pass. English: the whole words "Age" and "Name" ("Name" is the name of a person; the
# product columns are called "Stab", "Striker", "Set").
PERSONEN = re.compile(
    r"person|handkraft|handbreite"
    r"|(?<![a-zäöüß])alter(?![a-zäöüß])|(?<![a-zäöüß])alters"
    r"|(?<![a-zäöüß])(?:lebens|kindes|kinder|jugend|erwachsenen)alter(?![a-zäöüß])"
    r"|(?<![a-zäöüß])(?:age|name)(?![a-zäöüß])",
    re.IGNORECASE,
)

UMLAUTE = str.maketrans({"ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss", "Ä": "ae", "Ö": "oe", "Ü": "ue"})


class Fehler(Exception):
    pass


def slug(text: str) -> str:
    text = text.translate(UMLAUTE).lower()
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")


def zahl(wert, stellen):
    """Rounds a floating point leftover; a whole number stays an int. None stays None."""
    if wert is None:
        return None
    if isinstance(wert, bool) or not isinstance(wert, (int, float)):
        raise Fehler(f"not a number: {wert!r}")
    r = round(float(wert), stellen)
    return int(r) if r == int(r) else r


def feld(z, spalte, ort, runden, pflicht=False):
    """A number cell of a row. `pflicht`: the value is needed (arithmetic, display); an empty cell stops the import
    with a message that names the row and the column. A text in a number cell stops it as well."""
    try:
        wert = zahl(z[spalte], runden)
    except Fehler as e:
        raise Fehler(f'{ort}, column "{spalte}": {e}') from None
    if wert is None and pflicht:
        raise Fehler(f'{ort}, column "{spalte}": the cell is empty, but a value is needed')
    return wert


def name_von(z, spalte, blatt):
    name = text(z[spalte])
    if name is None:
        raise Fehler(f'sheet "{blatt}": a row without a name in column "{spalte}"')
    return name


def text(wert):
    if wert is None:
        return None
    t = str(wert).strip()
    return t or None


def fast_gleich(a, b, ort):
    """The file's own arithmetic: equal up to rounding to 0.1."""
    if a is None or b is None or abs(a - b) > 0.051:
        raise Fehler(f"{ort}: {a} and {b} differ")


def lesen(pfad: Path):
    try:
        wb = openpyxl.load_workbook(pfad, data_only=True, read_only=False)
    except Exception as e:  # a missing file, a file that is no .xlsx, a damaged file
        raise Fehler(f"cannot read {pfad.name}: {type(e).__name__}: {e}") from None
    for blatt in wb.sheetnames:
        if PERSONEN.search(blatt):
            raise Fehler(f'sheet "{blatt}": personal data is not imported (sheet "Personen" or similar)')
    for erwartet in (*SPALTEN, "Legende"):
        if erwartet not in wb.sheetnames:
            raise Fehler(f'sheet "{erwartet}" is missing')
    for blatt in wb.worksheets:
        for zelle in blatt[1]:
            if zelle.value is not None and PERSONEN.search(str(zelle.value)):
                raise Fehler(f'sheet "{blatt.title}", column "{zelle.value}": personal data is not imported')
    daten = {}
    for blatt, spalten in SPALTEN.items():
        ws = wb[blatt]
        kopf = [text(c.value) for c in ws[1]][: len(spalten)]
        if kopf != spalten:
            raise Fehler(f'sheet "{blatt}": columns changed\n  expected {spalten}\n  found    {kopf}')
        zeilen = []
        for reihe in ws.iter_rows(min_row=2, max_col=len(spalten), values_only=True):
            if all(v is None for v in reihe):
                continue
            zeilen.append(dict(zip(spalten, reihe)))
        daten[blatt] = zeilen
    legende = {text(a): text(b) for a, b in wb["Legende"].iter_rows(min_row=2, max_col=2, values_only=True)}
    return daten, legende


def legende_pruefen(legende):
    stand = legende.get("Datenstand") or ""
    for schluessel, (de, _iso) in DATEN.items():
        if de not in stand:
            raise Fehler(f'sheet "Legende", "Datenstand": the date {de} ({schluessel}) is not named any more')
    # The operator's confirmation covers the hole diameters the file names with the photo of the measurement sheet. A
    # file that says something else about them needs a new look before they are written as own measurements.
    # The text behind the phrase may name the photo of the measurement sheet and dates, but no other photo name: apart
    # from that name and dates there must be no digit behind the phrase.
    nach_loch = re.findall(r"Lochdurchmesser: Foto([^;\n]*)", stand)
    rest = [re.sub(rf"{FOTO_MESSBLATT}|\d+\.\d+\.\d{{4}}", "", t) for t in nach_loch]
    if not nach_loch or any(re.search(r"\d", t) for t in rest):
        raise Fehler(
            'sheet "Legende", "Datenstand": hole diameters are no longer named with the photo of the measurement sheet'
        )


def notiz(kategorie, name, quelle):
    original = text(quelle)
    if original is None:
        return None, None
    try:
        return NOTIZEN[(kategorie, name, original)]
    except KeyError:
        raise Fehler(f'{kategorie} "{name}": unknown note "{original}": add it (with its English translation) to NOTIZEN')


def ohne_leere(d):
    return {k: v for k, v in d.items() if v is not None}


def produkt(kategorie, name, messungen, eignung=None):
    p = {"name": name}
    en = NAMEN_EN.get((kategorie, name))
    if en:
        p["name_en"] = en
    p["kategorie"] = kategorie
    p["herstellerangaben"] = dict(HERSTELLERANGABEN.get((kategorie, name), {}))
    p.update(eignung or {})
    # Assessment of the operator (no measurement), see HARTE_FEUERSTAEHLE.
    if kategorie == "set" and name in HARTE_FEUERSTAEHLE:
        p["harter_feuerstahl"] = "ja"
    p["messungen"] = ohne_leere(messungen)
    return p


def herkunft_durchmesser(z, ort):
    """The origin of the diameter of a rod, from the column "Quelle Durchmesser": the value of `durchmesser_herkunft`,
    the key of DATEN for its date (None: no date) and the entry of `herkunft_intern`. All None for a rod without a
    diameter, whose source is then not read. A source that is not known stops the import."""
    if z["Durchmesser (mm)"] is None:
        return None, None, None
    quelle = text(z["Quelle Durchmesser"]) or ""
    if quelle == QUELLE_MESSUNG:
        return "eigene-messung", "durchmesser", quelle
    if quelle == QUELLE_MESSBLATT:
        return "eigene-messung", "durchmesser_messblatt", f"{quelle} ({BESTAETIGT_MESSBLATT})"
    if QUELLE_NUR_FOTO.fullmatch(quelle):
        return "foto", None, quelle
    raise Fehler(f'{ort}, column "Quelle Durchmesser": unknown origin of the diameter: "{quelle}"')


def staebe(zeilen):
    ergebnis = {}
    for z in zeilen:
        name = name_von(z, "Stab", "Stäbe")
        ort = f'rod "{name}"'
        if name in ergebnis:
            raise Fehler(f'rod "{name}" twice')
        bauart = BAUART.get(text(z["Bauart"]))
        if bauart is None:
            raise Fehler(f'rod "{name}": unknown design "{z["Bauart"]}"')
        def f_cm(spalte):
            return feld(z, spalte, ort, 1, pflicht=True)

        gesamt, stablaenge, grifflaenge = f_cm("Gesamtlänge (cm)"), f_cm("Nutzbare Stablänge (cm)"), f_cm("Nutzbare Grifflänge (cm)")
        pmin, pmax = f_cm("Paracordverl. min (cm)"), f_cm("Paracordverl. max (cm)")
        gmin, gmax = f_cm("Griffstrecke min (cm)"), f_cm("Griffstrecke max (cm)")
        rest = f_cm("Rundungsrest (cm)")
        fast_gleich(gmin, grifflaenge + pmin, f"rod {name}: handle span min")
        fast_gleich(gmax, grifflaenge + pmax, f"rod {name}: handle span max")
        fast_gleich(rest, gesamt - stablaenge - grifflaenge, f"rod {name}: rounding remainder")
        loch = feld(z, "Loch am Stab (mm)", ort, 2)
        de, en = notiz("feuerstahl", name, z["Hinweis"])
        quelle_laengen = text(z["Quelle Längen"])
        if quelle_laengen and "Foto" in quelle_laengen:
            # The file names a photo as the source of the lengths of four rods. The operator confirmed on 11 December 2026
            # that these lengths were measured like the others (the site says "eigene Messung").
            quelle_laengen += " (Spalte Quelle Längen; vom Betreiber am 11.12.2026 bestätigt: Längen wie bei den anderen Stäben gemessen, nicht aus dem Foto)"
        # The volume basis of the file is mixed (overall length for some rods, usable length for others) and the volume is
        # not shown on the site: the sentence of the note stays here.
        volumen_basis = next(
            (t for t in re.split(r"(?<=\.)\s+", text(z["Hinweis"]) or "") if t.startswith("Volumen aus")), None
        )
        durchmesser_herkunft, durchmesser_datum, durchmesser_intern = herkunft_durchmesser(z, ort)
        herkunft = ohne_leere(
            {
                "laengen": quelle_laengen,
                "volumen": volumen_basis,
                "durchmesser": durchmesser_intern,
                "loch": HERKUNFT_LOCH if loch is not None else None,
            }
        )
        m = {
            "tester": TESTER,
            "stand": ohne_leere(
                {
                    "laengen": DATEN["laengen"][1],
                    "durchmesser": DATEN[durchmesser_datum][1] if durchmesser_datum else None,
                }
            ),
            "bauart": bauart,
            "gesamtlaenge_cm": gesamt,
            "nutzbare_stablaenge_cm": stablaenge,
            "nutzbare_grifflaenge_cm": grifflaenge,
            "paracord_min_cm": pmin,
            "paracord_max_cm": pmax,
            "griffstrecke_min_cm": gmin,
            "griffstrecke_max_cm": gmax,
            "rundungsrest_cm": rest,
            "durchmesser_mm": feld(z, "Durchmesser (mm)", ort, 2),
            "durchmesser_herkunft": durchmesser_herkunft,
            "loch_mm": loch,
            "loch_herkunft": "eigene-messung" if loch is not None else None,
            "volumen_cm3": feld(z, "Volumen (cm³)", ort, 2),
            "notiz": de,
            "notiz_en": en,
            "herkunft_intern": herkunft,
        }
        ergebnis[name] = m
    return ergebnis


def striker(zeilen):
    ergebnis = {}
    for z in zeilen:
        name = name_von(z, "Striker", "Striker")
        ort = f'striker "{name}"'
        if name in ergebnis:
            raise Fehler(f'striker "{name}" twice')
        griff = feld(z, "Nutzbarer Griff (cm)", ort, 1, pflicht=True)
        para = feld(z, "Paracordverl. (cm)", ort, 1, pflicht=True)
        gesamt = feld(z, "Griff gesamt (cm)", ort, 1, pflicht=True)
        fast_gleich(gesamt, griff + para, f"striker {name}: total handle")
        kanten = z["Scharfe Kanten"]
        if kanten is not None and (
            isinstance(kanten, bool) or not isinstance(kanten, (int, float)) or not float(kanten).is_integer()
        ):
            raise Fehler(f'{ort}, column "Scharfe Kanten": not a whole number: {kanten!r}')
        loch = feld(z, "Loch am Striker (mm)", ort, 2)
        de, en = notiz("striker", name, z["Hinweis"])
        ergebnis[name] = {
            "tester": TESTER,
            "stand": {"griffe": DATEN["griffe"][1], "kanten": DATEN["kanten"][1]},
            "nutzbarer_griff_cm": griff,
            "paracord_cm": para,
            "griff_gesamt_cm": gesamt,
            "scharfe_kanten": None if kanten is None else int(kanten),
            "kantenlaenge_cm": feld(z, "Kantenlänge (cm)", ort, 1),
            "loch_mm": loch,
            "loch_herkunft": "eigene-messung" if loch is not None else None,
            "notiz": de,
            "notiz_en": en,
        }
    return ergebnis


def sets(zeilen, stab_daten, striker_daten):
    ergebnis = {}
    for z in zeilen:
        name = name_von(z, "Set", "Übersicht")
        ort = f'set "{name}"'
        if name in ergebnis:
            raise Fehler(f'set "{name}" twice')
        stab_name, striker_name = SET_ZUORDNUNG.get(name, (name, name))
        if stab_name not in stab_daten or striker_name not in striker_daten:
            raise Fehler(f'set "{name}": rod "{stab_name}" or striker "{striker_name}" is not in the file')
        stab, strk = stab_daten[stab_name], striker_daten[striker_name]
        schnur = feld(z, "Schnur (cm)", ort, 1)
        verl_striker = feld(z, "Striker-Verl. (cm)", ort, 1, pflicht=True)
        verl_stab = feld(z, "Stab-Verl. (cm)", ort, 1, pflicht=True)
        stab_gesamt = feld(z, "Stab gesamt (cm)", ort, 1, pflicht=True)
        mindest = feld(z, "Mindestschnur (cm)", ort, 1, pflicht=True)
        frei, puffer = feld(z, "Freie Länge (cm)", ort, 1), feld(z, "Puffer (cm)", ort, 1)
        # The set repeats values of its rod and striker: they must agree.
        fast_gleich(verl_striker, strk["paracord_cm"], f"set {name}: striker extension")
        fast_gleich(verl_stab, stab["paracord_max_cm"], f"set {name}: rod extension (maximum)")
        fast_gleich(stab_gesamt, stab["gesamtlaenge_cm"], f"set {name}: overall rod length")
        fast_gleich(mindest, verl_striker + 2 * verl_stab + stab_gesamt, f"set {name}: minimum cord")
        if schnur is None:
            if frei is not None or puffer is not None:
                raise Fehler(f'set "{name}": free length or buffer without a cord')
        else:
            if frei is None or puffer is None:
                raise Fehler(f'{ort}: a cord without free length or buffer')
            fast_gleich(frei, schnur - verl_striker - verl_stab, f"set {name}: free cord length")
            fast_gleich(puffer, frei - stab_gesamt - verl_stab, f"set {name}: buffer")
        messung = text(z["Schnurmessung"])
        if messung not in SCHNURMESSUNG:
            raise Fehler(f'set "{name}": unknown cord measurement "{messung}"')
        de, en = notiz("set", name, z["Hinweis"])
        # The note of the file says that the striker extension is an assumption; the page marks the free cord length.
        annahme = "Annahme für die Striker-Verlängerung" in (text(z["Hinweis"]) or "")
        ergebnis[name] = {
            "rod": stab_name,
            "striker": striker_name,
            "m": {
                "tester": TESTER,
                "stand": {"griffe": DATEN["griffe"][1]},
                "stab": f"stab-{slug(stab_name)}",
                "striker": f"striker-{slug(striker_name)}",
                "schnur_cm": schnur,
                "schnurmessung": SCHNURMESSUNG[messung],
                "freie_laenge_cm": frei,
                "striker_verlaengerung_annahme": True if annahme else None,
                "striker_nicht_im_lieferumfang": True if name in SETS_OHNE_STRIKER_IM_LIEFERUMFANG else None,
                "puffer_cm": puffer,
                "mindestschnur_cm": mindest,
                "notiz": de,
                "notiz_en": en,
            },
        }
    return ergebnis


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("xlsx", type=Path, help="the operator's Excel file (read only, never copied)")
    ap.add_argument("--out", type=Path, default=Path(__file__).resolve().parent.parent / "site/src/content/produkte")
    ap.add_argument("--dry-run", action="store_true", help="check and report, write nothing")
    args = ap.parse_args()

    try:
        daten, legende = lesen(args.xlsx)
        legende_pruefen(legende)
        stab_daten = staebe(daten["Stäbe"])
        striker_daten = striker(daten["Striker"])
        set_daten = sets(daten["Übersicht"], stab_daten, striker_daten)
    except Fehler as e:
        sys.exit(f"Import stopped: {e}")
    except (TypeError, ValueError, KeyError, AttributeError) as e:  # a cell of a kind this script does not expect
        sys.exit(f"Import stopped: unexpected content in the file ({type(e).__name__}: {e})")

    dateien = {}
    for name, m in stab_daten.items():
        dateien[f"stab-{slug(name)}.json"] = produkt("feuerstahl", name, m)
    for name, m in striker_daten.items():
        dateien[f"striker-{slug(name)}.json"] = produkt("striker", name, m)
    for name, s in set_daten.items():
        dateien[f"set-{slug(name)}.json"] = produkt(
            "set", name, s["m"], eignung_set(stab_daten[s["rod"]], striker_daten[s["striker"]])
        )
    if len(dateien) != len(stab_daten) + len(striker_daten) + len(set_daten):
        sys.exit("Import stopped: two products would get the same file name")
    # A reference must name a file this import writes.
    for datei, p in dateien.items():
        for ref in ("stab", "striker"):
            ziel = p["messungen"].get(ref)
            if ziel is not None and f"{ziel}.json" not in dateien:
                sys.exit(f"Import stopped: {datei}: {ref} {ziel} is not written")

    print(f"{len(stab_daten)} rods, {len(striker_daten)} strikers, {len(set_daten)} sets")
    fehlend = [n for n in HARTE_FEUERSTAEHLE if n not in set_daten]
    if fehlend:
        print("Note: not in the file, so `harter_feuerstahl` is not written for: " + ", ".join(fehlend))
    if args.dry_run:
        print("dry run: nothing written")
        return
    args.out.mkdir(parents=True, exist_ok=True)
    for datei, p in dateien.items():
        (args.out / datei).write_text(json.dumps(p, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"written to {args.out}")
    alt = sorted(
        f.name
        for muster in ("stab-*.json", "striker-*.json", "set-*.json")
        for f in args.out.glob(muster)
        if f.name not in dateien
    )
    if alt:
        print("Not in the file any more (not deleted): " + ", ".join(alt))


if __name__ == "__main__":
    main()
