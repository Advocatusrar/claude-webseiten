// The cord calculator „Wie lang muss die Schnur sein?“ (operator's decision of 27 December 2026, .claude/rules/rechner.md,
// "Schnur-Rechner"): its logic (berechneSchnur in src/lib/rechner.ts), its block `schnur` in src/data/rechner.json, its
// texts (src/lib/rechner-schnur-texte.ts) and the measured parts it offers (schnurTeile in src/lib/rechner-staebe.ts).
//
// pull = 23.62 + 0.786 × overall length of the rod (cm), loop = pull + extension at the rod + extension at the striker +
// reserve (paracord 5, shockcord 0), cut = 2 × (loop + 5 for the knot), rounded up to whole cm. The operator's check
// values: 15/5/7 shockcord loop 47.4 and cut 105, paracord 52.4 and 115; 15/5/2 cut 95 and 105; 9.5/7/7.5 101.2 and
// 111.2 before rounding up. Floating point residue must not round an exact whole number up to the next one (with 30/0.1/
// 0.2 a plain Math.ceil gives 106 instead of 105); the test below compares with exact integer arithmetic in 1/10,000 cm
// on every overall length and rod extension the fields allow. Outside 9.5 to 23.3 cm overall length (the measured
// range) the result says so. Fields: overall length 5 to 30 cm (default 15), extensions 0 to 20 cm (defaults 5 and 7),
// step 0.1.
//
// The parts: the 11 measured rods with a cord hole (Silent Bushcraft has none and is named instead), with the overall
// length and the longest measured extension at the rod (paracord_max_cm), each with the striker of its set (Ours Furtif:
// the Wildo striker, its own is not measured), and the 11 measured strikers with their extension (paracord_cm), Sharpal
// 129N among them; all sorted by name, all from the product files. The page that uses them: rechner-schnur-seite.test.ts.
//
// The check of the holes, for paracord only (operator, 27 December 2026, part A 3 of the order and its second addendum):
// the field „Kleinstes Loch an Stab und Striker“ in mm (1 to 15 mm, step 0.01, no default: it may be empty), filled with
// the smaller hole diameter (loch_mm of the product files) of a measured rod and striker. A cord goes through a hole
// wider than it is: 550er 4 mm and 425er 3 mm (Paracord Planet), 275er 2.4 mm (Atwood Rope), status quelle, their
// sources in the article. One exception, the operator's statement on the Wildo striker: the 425er is soft enough to go
// through from 2.74 mm (its own constant, status regel); the 550er and the 275er are not soft, and the 425er is not
// soft below 2.74 mm. The line of the result: „Durch das kleinste Loch (4,05 mm) passt rechnerisch Paracord bis 4 mm
// (550er).“ (the same for 3 mm (425er) and 2,4 mm (275er)), from 2.74 up to 3 mm „Durch das kleinste Loch (2,74 mm)
// passt Paracord bis 3 mm (425er), weil es weich genug ist.“, below „Durch das kleinste Loch (2,30 mm) passt keins der
// drei Paracords (2,4, 3 und 4 mm).“, empty „Miss das kleinste Loch, dann sagt dir der Rechner, welches Paracord
// passt.“ The operator's check values: Ours Furtif and the Wildo set with the Wildo striker 2.74 mm, 425er; 2.73 mm
// 275er; Light My Fire 4.05 mm, 550er; Lebe die Wildnis 3.24 mm, 425er.
//
// The English texts (SCHNUR_TEXTE.en, since 28 December 2026, docs/glossar.md): the same fields, every one with the
// numbers of its German text and nothing German, written with a decimal point („Cut 105 cm of shock cord.“, „47.4 cm“,
// „9.5 to 23.3 cm“, „23.62 + 0.786 ×“, the hole „(2.74 mm)“); the cord by its number alone („(425)“ for „(425er)“), „on
// paper“ for „rechnerisch“, „Shock cord“ in the choice and lower case in the sentence; the English labels of the four
// fields (SCHNUR_LABELS_EN). The same calculation and rounding as in German (one check value here).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import daten from '../../src/data/rechner.json';
import {
  berechneSchnur,
  passendesParacord,
  type Paracord,
  type SchnurArt,
  type SchnurDaten,
  type SchnurErgebnis,
} from '../../src/lib/rechner';
import { SCHNUR_LABELS_EN, SCHNUR_NAMEN, SCHNUR_TEXTE } from '../../src/lib/rechner-schnur-texte';
import { schnurTeile } from '../../src/lib/rechner-staebe';
import { deutscheStellen } from '../e2e/sprachen';
import { produkteAusDateien, type Produkt } from './produktquellen';
import { zahlen } from './zahlen';

const D = daten.schnur as SchnurDaten;
const t = SCHNUR_TEXTE.de;
const ARTEN: SchnurArt[] = ['shockcord', 'paracord'];

const rechne = (gesamtlaenge_cm: number, stab_cm: number, striker_cm: number, art: SchnurArt, d = D) =>
  berechneSchnur({ gesamtlaenge_cm, stab_cm, striker_cm, art }, d);

/** The paracord for a hole and the line of the result, as the calculator puts them together. */
const passt = (loch_mm: number, paracords: readonly Paracord[] = D.loch.paracords) =>
  passendesParacord(loch_mm, paracords)?.typ;
const lochText = (loch_mm: number) => t.loch(loch_mm, passendesParacord(loch_mm, D.loch.paracords), D.loch.paracords);

/** 2 × (loop + knot) before rounding up, for the check values given before rounding. */
const vorAufrunden = (e: SchnurErgebnis) => 2 * (e.schlaufe_cm + D.knoten.cm);

/**
 * The operator's formula written out with integers in 1/10,000 cm (inputs in tenths of a cm), so without any floating
 * point: loop and cut, the cut rounded up. Not read from rechner.json, which is under test.
 */
function exakt(g10: number, a10: number, b10: number, art: SchnurArt): { schlaufe: number; zuschnitt: number } {
  const reserve = art === 'paracord' ? 50_000 : 0;
  const schlaufe = 236_200 + 786 * g10 + 1_000 * (a10 + b10) + reserve;
  const zuschnitt = 2 * (schlaufe + 50_000);
  return { schlaufe, zuschnitt: Math.floor((zuschnitt + 9_999) / 10_000) };
}

describe('berechneSchnur: the check values of the operator', () => {
  it('15 / 5 / 7: shockcord loop 47.4 and cut 105, paracord loop 52.4 and cut 115', () => {
    const shock = rechne(15, 5, 7, 'shockcord');
    expect(shock.zug_cm).toBeCloseTo(35.41, 9);
    expect(Math.round(shock.schlaufe_cm * 10) / 10).toBe(47.4);
    expect(shock.zuschnitt_cm).toBe(105);
    const para = rechne(15, 5, 7, 'paracord');
    expect(para.zug_cm).toBeCloseTo(35.41, 9);
    expect(Math.round(para.schlaufe_cm * 10) / 10).toBe(52.4);
    expect(para.zuschnitt_cm).toBe(115);
  });

  it('15 / 5 / 2: cut 95 (shockcord) and 105 (paracord)', () => {
    expect(rechne(15, 5, 2, 'shockcord').zuschnitt_cm).toBe(95);
    expect(rechne(15, 5, 2, 'paracord').zuschnitt_cm).toBe(105);
  });

  it('9.5 / 7 / 7.5: 101.2 and 111.2 before rounding up, so 102 and 112 cut (rounded up, not to the nearest)', () => {
    const shock = rechne(9.5, 7, 7.5, 'shockcord');
    const para = rechne(9.5, 7, 7.5, 'paracord');
    expect(Math.round(vorAufrunden(shock) * 10) / 10).toBe(101.2);
    expect(Math.round(vorAufrunden(para) * 10) / 10).toBe(111.2);
    expect([shock.zuschnitt_cm, para.zuschnitt_cm]).toEqual([102, 112]);
  });

  it('paracord is always 10 cm longer to cut than shockcord (reserve 5 twice), the pull does not depend on the cord', () => {
    for (const [g, a, b] of [
      [15, 5, 7],
      [9.5, 7, 7.5],
      [23.3, 0, 0],
      [12.7, 7, 7],
    ]) {
      const shock = rechne(g, a, b, 'shockcord');
      const para = rechne(g, a, b, 'paracord');
      expect(para.zug_cm, `${g}/${a}/${b}`).toBe(shock.zug_cm);
      expect(para.zuschnitt_cm - shock.zuschnitt_cm, `${g}/${a}/${b}`).toBe(10);
    }
  });
});

describe('berechneSchnur: rounding up without floating point residue', () => {
  it('a cut that is exactly a whole number stays that number (30 / 0.1 / 0.2: 105, plain Math.ceil gives 106)', () => {
    // control: the residue is there, so a plain Math.ceil would be wrong
    expect(2 * (23.62 + 0.786 * 30 + 0.1 + 0.2 + 5)).toBeGreaterThan(105);
    expect(rechne(30, 0.1, 0.2, 'shockcord').zuschnitt_cm).toBe(105);
    expect(rechne(30, 0.1, 0.7, 'shockcord').zuschnitt_cm).toBe(106);
    expect(exakt(300, 1, 2, 'shockcord').zuschnitt).toBe(105);
  });

  it('equals exact integer arithmetic for every overall length and rod extension the fields allow, both cords', () => {
    const { gesamtlaenge_cm: g, stab_cm: a } = D.regler;
    const zehntel = (r: { min: number; max: number }) =>
      Array.from({ length: Math.round((r.max - r.min) * 10) + 1 }, (_, i) => Math.round(r.min * 10) + i);
    const strikerWerte = [0, 1, 2, 7, 13, 55, 70, 199, 200];
    const falsch: string[] = [];
    let geprueft = 0;
    for (const art of ARTEN)
      for (const g10 of zehntel(g))
        for (const a10 of zehntel(a))
          for (const b10 of strikerWerte) {
            const e = rechne(g10 / 10, a10 / 10, b10 / 10, art);
            const soll = exakt(g10, a10, b10, art);
            geprueft++;
            if (e.zuschnitt_cm !== soll.zuschnitt && falsch.length < 10)
              falsch.push(`${g10 / 10}/${a10 / 10}/${b10 / 10} ${art}: ${e.zuschnitt_cm}, exact ${soll.zuschnitt}`);
          }
    expect(falsch).toEqual([]);
    // control: the whole range of both fields, 251 × 201 values
    expect(geprueft).toBe(2 * 251 * 201 * strikerWerte.length);
  });
});

describe('berechneSchnur: the measured range', () => {
  it('measured from 9.5 to 23.3 cm overall length, both ends included; outside not, the result is still given', () => {
    for (const [g, gemessen] of [
      [9.5, true],
      [23.3, true],
      [15, true],
      [9.4, false],
      [9.49, false],
      [23.31, false],
      [23.4, false],
      [5, false],
      [30, false],
    ] as const) {
      const e = rechne(g, 5, 7, 'shockcord');
      expect(e.gemessen, `${g} cm`).toBe(gemessen);
      expect(Number.isFinite(e.zuschnitt_cm), `${g} cm`).toBe(true);
    }
  });

  it('takes every constant from the data: other values give other results', () => {
    const anders: SchnurDaten = {
      ...D,
      zug: { basis_cm: 20, je_cm_gesamtlaenge: 1, gemessener_bereich_cm: { min: 10, max: 20 } },
      knoten: { ...D.knoten, cm: 6 },
      reserve: { shockcord: { ...D.reserve.shockcord, cm: 1 }, paracord: { ...D.reserve.paracord, cm: 3 } },
    };
    const shock = rechne(15, 5, 7, 'shockcord', anders);
    expect(shock.zug_cm).toBe(35);
    expect(shock.schlaufe_cm).toBe(48);
    expect(shock.zuschnitt_cm).toBe(108);
    expect(rechne(15, 5, 7, 'paracord', anders).zuschnitt_cm).toBe(112);
    expect(rechne(9.5, 5, 7, 'shockcord', anders).gemessen).toBe(false);
    expect(rechne(20, 5, 7, 'shockcord', anders).gemessen).toBe(true);
  });
});

describe('rechner.json, block schnur', () => {
  it('the constants of the operator, its own stand, knot and reserve his rule, nothing marked as measured', () => {
    expect(D.stand).toBe('2026-12-27');
    expect(D.zug).toEqual({
      basis_cm: 23.62,
      je_cm_gesamtlaenge: 0.786,
      gemessener_bereich_cm: { min: 9.5, max: 23.3 },
    });
    expect(D.knoten).toEqual({ cm: 5, status: 'regel' });
    expect(D.reserve).toEqual({ shockcord: { cm: 0, status: 'regel' }, paracord: { cm: 5, status: 'regel' } });
    // the formula is calculated from own measurements, but `gemessen` is set only by people after a measurement
    expect(JSON.stringify(daten.schnur)).not.toMatch(/"status":\s*"gemessen"/);
  });

  it('fields: overall length 5 to 30 cm (default 15), extensions 0 to 20 cm (defaults 5 and 7), step 0.1, in cm', () => {
    const r = D.regler;
    expect(
      Object.fromEntries(Object.entries(r).map(([name, x]) => [name, [x.min, x.max, x.step, x.default, x.einheit]])),
    ).toEqual({
      gesamtlaenge_cm: [5, 30, 0.1, 15, 'cm'],
      stab_cm: [0, 20, 0.1, 5, 'cm'],
      striker_cm: [0, 20, 0.1, 7, 'cm'],
    });
    expect([r.gesamtlaenge_cm.label, r.stab_cm.label, r.striker_cm.label]).toEqual([
      'Gesamtlänge des Stabs',
      'Griffverlängerung am Stab',
      'Griffverlängerung am Striker',
    ]);
    // the measured range lies inside the field, and the default inside the measured range (no hint as loaded)
    const { min, max } = D.zug.gemessener_bereich_cm;
    expect(r.gesamtlaenge_cm.min).toBeLessThan(min);
    expect(r.gesamtlaenge_cm.max).toBeGreaterThan(max);
    expect(rechne(r.gesamtlaenge_cm.default, r.stab_cm.default, r.striker_cm.default, 'shockcord').gemessen).toBe(true);
  });
});

/**
 * Every text of the cord calculator by its field in SCHNUR_TEXTE.de (or the English ones), those with values for the
 * start values (15 / 5 / 7, shockcord). The type makes a new field of the texts fail the type check until it is added
 * here.
 */
function alleTexte(t: typeof SCHNUR_TEXTE.de = SCHNUR_TEXTE.de): Record<keyof typeof t, string[]> {
  const e = rechne(15, 5, 7, 'shockcord');
  return {
    titel: [t.titel],
    einleitung: [t.einleitung],
    stabFrage: [t.stabFrage],
    eigenerStab: [t.eigenerStab],
    stabGeaendert: [t.stabGeaendert],
    strikerFrage: [t.strikerFrage],
    eigenerStriker: [t.eigenerStriker],
    strikerGeaendert: [t.strikerGeaendert],
    messen: [t.messen],
    bereich: [t.bereich(5, 30, 'cm', 15)],
    schnurFrage: [t.schnurFrage],
    ergebnis: [t.ergebnis],
    satz: [t.satz(e, 'shockcord'), t.satz(rechne(15, 5, 7, 'paracord'), 'paracord')],
    schlaufe: [t.schlaufe(e)],
    ungemessen: [t.ungemessen(D)],
    hinweisTitel: [t.hinweisTitel],
    hinweis: [t.hinweis],
    ohneSkript: [t.ohneSkript],
    soRechnet: [t.soRechnet],
    formel: t.formel(D),
    herleitung: [t.herleitung],
    regel: [t.regel(D)],
    ohneLoch: [t.ohneLoch(['Silent Bushcraft XXXL'])],
    markdown: [t.markdown('https://www.example.org/blog/x/#rechner-schnur')],
    loch: [4.05, 3.24, 2.74, 2.41, 2.3, Number.NaN].map((mm) =>
      t.loch(mm, passendesParacord(mm, D.loch.paracords), D.loch.paracords),
    ),
    oursStriker: [t.oursStriker],
    lochHerkunft: [t.lochHerkunft],
  };
}

describe('texts of the cord calculator', () => {
  it('result sentence and loop, the loop to one decimal, half up', () => {
    const e = rechne(15, 5, 7, 'shockcord');
    expect(t.satz(e, 'shockcord')).toBe('Schneide 105 cm Shockcord ab.');
    expect(t.satz(rechne(15, 5, 7, 'paracord'), 'paracord')).toBe('Schneide 115 cm Paracord ab.');
    expect(t.schlaufe(e)).toBe('Fertige Schlaufe von Loch zu Loch: 47,4 cm');
    // Bushmen Hardy XL with its striker: 42.98 cm, no ",0"
    expect(t.schlaufe(rechne(10, 6.5, 5, 'shockcord'))).toBe('Fertige Schlaufe von Loch zu Loch: 43 cm');
  });

  it('a loop that ends on exactly 5 hundredths is rounded up, also where floating point gives a hair less (44.35)', () => {
    // 23.62 + 0.786 × 5 + 0.4 + 16.4 = 44.35 exactly; in floating point 44.349999999999994
    const e = rechne(5, 0.4, 16.4, 'shockcord');
    expect(exakt(50, 4, 164, 'shockcord').schlaufe).toBe(443_500);
    expect(t.schlaufe(e)).toBe('Fertige Schlaufe von Loch zu Loch: 44,4 cm');
  });

  it('the hint outside the measured range and the formula come from the data', () => {
    expect(t.ungemessen(D)).toBe('Außerhalb von 9,5 bis 23,3 cm Gesamtlänge habe ich nicht gemessen.');
    expect(t.formel(D)).toEqual([
      'Zuglänge in cm = 23,62 + 0,786 × Gesamtlänge des Stabs in cm.',
      'Schlaufe = Zuglänge + Griffverlängerung am Stab + Griffverlängerung am Striker + Reserve.',
      'Zuschnitt = 2 × (Schlaufe + 5 cm für den Knoten), auf ganze cm aufgerundet.',
    ]);
    expect(t.regel(D)).toBe('Reserve: bei Paracord 5 cm, bei Shockcord keine. Reserve und Knoten sind meine Regel.');
    const anders: SchnurDaten = {
      ...D,
      zug: { ...D.zug, basis_cm: 22.5, gemessener_bereich_cm: { min: 8, max: 25.5 } },
      reserve: { ...D.reserve, shockcord: { cm: 1.5, status: 'regel' } },
    };
    expect(t.ungemessen(anders)).toBe('Außerhalb von 8 bis 25,5 cm Gesamtlänge habe ich nicht gemessen.');
    expect(t.formel(anders)[0]).toBe('Zuglänge in cm = 22,5 + 0,786 × Gesamtlänge des Stabs in cm.');
    expect(t.regel(anders)).toContain('bei Shockcord 1,5 cm.');
  });

  it('no dashes as a stylistic device, no "wir"/"uns", the reader addressed with "du"; the cord names in every language', () => {
    const alle = Object.values(alleTexte()).flat();
    for (const text of alle) {
      expect(text, text).not.toMatch(/[–—]/);
      expect(text, text).not.toMatch(/\b(wir|uns|unser\w*|Redaktion)\b/i);
      expect(text, text).not.toMatch(/"/);
    }
    expect(t.bereich(5, 30, 'cm', 15)).toBe('5 bis 30 cm, Standard 15');
    expect(t.ohneLoch(['Silent Bushcraft XXXL'])).toBe('Zur Auswahl fehlt Silent Bushcraft XXXL: kein Schnurloch.');
    expect(SCHNUR_NAMEN).toEqual({
      de: { shockcord: 'Shockcord', paracord: 'Paracord' },
      en: { shockcord: 'Shock cord', paracord: 'Paracord' },
    });
  });

  it('the length is „Zuglänge“, „Zug“ only for trying one; no sentence on wearing the set round the neck (27 December 2026)', () => {
    const texte = alleTexte();
    const alle = [...Object.values(texte).flat(), ...Object.values(D.regler).map((r) => r.label)];
    // „Zug“ as a word of its own: once, in „probiere einen Zug“
    expect(alle.flatMap((s) => s.match(/\bZug\b/g) ?? [])).toEqual(['Zug']);
    expect(texte.hinweis[0]).toMatch(/probiere einen Zug\.$/);
    expect(alle.filter((s) => s.includes('Zuglänge'))).toEqual([
      'Zuglänge in cm = 23,62 + 0,786 × Gesamtlänge des Stabs in cm.',
      'Schlaufe = Zuglänge + Griffverlängerung am Stab + Griffverlängerung am Striker + Reserve.',
      'Die Formel für die Zuglänge ist aus zwölf Stäben berechnet. Sie ergibt eine mittlere Zuglänge, einzelne Züge waren länger. Bei Shockcord gleicht die Dehnung das aus.',
    ]);
    // „Züge“ as a number of pulls stays
    expect(texte.herleitung[0]).toContain('einzelne Züge waren länger');
    for (const s of alle) expect(s, s).not.toMatch(/\bHals\b|\bTrag\b/);
  });
});

const en = SCHNUR_TEXTE.en;
const lochTextEn = (loch_mm: number, paracords: readonly Paracord[] = D.loch.paracords) =>
  en.loch(loch_mm, passendesParacord(loch_mm, paracords), paracords);

describe('the English texts of the cord calculator (28 December 2026)', () => {
  it('the result with a decimal point: cut and loop for the start values and the check value 9.5 / 7 / 7.5', () => {
    expect(en.satz(rechne(15, 5, 7, 'shockcord'), 'shockcord')).toBe('Cut 105 cm of shock cord.');
    expect(en.satz(rechne(15, 5, 7, 'paracord'), 'paracord')).toBe('Cut 115 cm of paracord.');
    expect(en.schlaufe(rechne(15, 5, 7, 'shockcord'))).toBe('Finished loop from hole to hole: 47.4 cm');
    // the operator's check value: 111.2 before rounding up, loop 50.6 cm; a whole loop without ".0" (42.98 cm)
    expect(en.satz(rechne(9.5, 7, 7.5, 'paracord'), 'paracord')).toBe('Cut 112 cm of paracord.');
    expect(en.schlaufe(rechne(9.5, 7, 7.5, 'paracord'))).toBe('Finished loop from hole to hole: 50.6 cm');
    expect(en.schlaufe(rechne(10, 6.5, 5, 'shockcord'))).toBe('Finished loop from hole to hole: 43 cm');
  });

  it('ranges, the hint outside the measured range and the formula with a decimal point, from the data', () => {
    expect(en.bereich(5, 30, 'cm', 15)).toBe('5 to 30 cm, default 15');
    expect(en.bereich(0.5, 20.5, 'cm', 7.5)).toBe('0.5 to 20.5 cm, default 7.5');
    expect(en.bereich(1, 15, 'mm')).toBe('1 to 15 mm');
    expect(en.ungemessen(D)).toBe('I have not measured overall lengths outside 9.5 to 23.3 cm.');
    expect(en.formel(D)).toEqual([
      'Pull length in cm = 23.62 + 0.786 × overall length of the rod in cm.',
      'Loop = pull length + handle extension at the rod + handle extension at the striker + reserve.',
      'Cut length = 2 × (loop + 5 cm for the knot), rounded up to whole cm.',
    ]);
    expect(en.regel(D)).toBe(
      'Reserve: 5 cm with paracord, none with shock cord. The reserve and the knot allowance are my rule.',
    );
    const anders: SchnurDaten = {
      ...D,
      zug: { ...D.zug, basis_cm: 22.5, gemessener_bereich_cm: { min: 8, max: 25.5 } },
      reserve: { ...D.reserve, shockcord: { cm: 1.5, status: 'regel' } },
    };
    expect(en.ungemessen(anders)).toBe('I have not measured overall lengths outside 8 to 25.5 cm.');
    expect(en.formel(anders)[0]).toBe('Pull length in cm = 22.5 + 0.786 × overall length of the rod in cm.');
    expect(en.regel(anders)).toContain('1.5 cm with shock cord.');
  });

  it('the line on the hole: „on paper“, the 425 through the Wildo striker (2.74 mm) because it is soft enough, none, measure', () => {
    expect(lochTextEn(4.05)).toBe('On paper, paracord up to 4 mm (550) fits through the smallest hole (4.05 mm).');
    expect(lochTextEn(3.24)).toBe('On paper, paracord up to 3 mm (425) fits through the smallest hole (3.24 mm).');
    expect(lochTextEn(2.73)).toBe('On paper, paracord up to 2.4 mm (275) fits through the smallest hole (2.73 mm).');
    for (const mm of [2.74, 3])
      expect(lochTextEn(mm), `${mm} mm`).toBe(
        `Paracord up to 3 mm (425) fits through the smallest hole (${mm.toFixed(2)} mm) because it is soft enough.`,
      );
    expect(lochTextEn(2.3)).toBe(
      'None of the three paracords (2.4, 3 and 4 mm) fits through the smallest hole (2.30 mm).',
    );
    expect(lochTextEn(Number.NaN)).toBe(
      'Measure the smallest hole and the calculator will tell you which paracord fits.',
    );
    // the count and the thicknesses from the data
    const vier = [...D.loch.paracords, { typ: '95er', mm: 1.6, status: 'quelle' } as Paracord];
    expect(lochTextEn(1, vier)).toBe(
      'None of the four paracords (1.6, 2.4, 3 and 4 mm) fits through the smallest hole (1.00 mm).',
    );
  });

  it('every text has the numbers of its German one and nothing German; no dashes, straight quotes, „we“ or neck', () => {
    const deutsch = alleTexte(SCHNUR_TEXTE.de);
    const englisch = alleTexte(en);
    const sortiert = (texte: string[], sprache: 'de' | 'en') => texte.flatMap((x) => zahlen(x, sprache)).sort();
    for (const feld of Object.keys(deutsch) as (keyof typeof deutsch)[]) {
      expect(englisch[feld], feld).toHaveLength(deutsch[feld].length);
      expect(sortiert(englisch[feld], 'en'), feld).toEqual(sortiert(deutsch[feld], 'de'));
    }
    const alle = [
      ...Object.values(englisch).flat(),
      ...Object.values(SCHNUR_LABELS_EN),
      ...Object.values(SCHNUR_NAMEN.en),
    ];
    for (const text of alle) {
      // the anchor of the link is the same in both languages (rechner-schnur)
      expect(deutscheStellen(text.replace(/\]\([^)]*\)/g, ']')), text).toEqual([]);
      expect(text, text).not.toMatch(/[–—"“”]/);
      // „Ours Furtif XL“ is a name
      expect(text.replace(/Ours Furtif/g, ''), text).not.toMatch(/\b(we|us|our|ours)\b|\bneck\b/i);
    }
    expect(en.stabGeaendert).toBe('Value changed: the choice is now ‘Your own rod’.');
    expect(en.strikerGeaendert).toBe('Value changed: the choice is now ‘Your own striker’.');
    expect(en.markdown('https://www.example.org/en/blog/x/#rechner-schnur')).toBe(
      'You can work out how long to cut the cord on the article page: [calculator ‘How long does the cord need to be?’](https://www.example.org/en/blog/x/#rechner-schnur).',
    );
  });

  it('the labels of the four fields, one for every field of the block schnur', () => {
    expect(SCHNUR_LABELS_EN).toEqual({
      gesamtlaenge_cm: 'Overall length of the rod',
      stab_cm: 'Handle extension at the rod',
      striker_cm: 'Handle extension at the striker',
      loch_mm: 'Smallest hole in the rod and striker',
    });
    expect(Object.keys(SCHNUR_LABELS_EN).sort()).toEqual([...Object.keys(D.regler), 'loch_mm'].sort());
  });
});

/** The rods of the product files, written out: id, name, overall length, longest extension at the rod, striker of the set. */
const STAEBE: [string, string, number, number, string][] = [
  ['stab-bushmen-hardy-xl', 'Bushmen Hardy XL', 10, 6.5, 'striker-bushmen-hardy-xl'],
  ['stab-ember-rock-xxl', 'Ember Rock XXL', 15.3, 5, 'striker-ember-rock-xxl'],
  ['stab-exotac-polystriker-xl', 'Exotac polySTRIKER XL', 13.5, 3, 'striker-exotac-polystriker-xl'],
  [
    'stab-forest-fundamentals-beast-8-zoll',
    'Forest Fundamentals Beast 8 Zoll',
    20.3,
    2,
    'striker-forest-fundamentals-beast-8-zoll',
  ],
  ['stab-lebe-die-wildnis-xxl', 'Lebe die Wildnis XXL', 12.7, 6, 'striker-lebe-die-wildnis-xxl'],
  ['stab-light-my-fire-army', 'Light My Fire Army', 9.5, 7, 'striker-light-my-fire-army'],
  // extension 6 to 7 cm: the longer one
  ['stab-newaner-xxl-ohne-holzgriff', 'Newaner XXL (ohne Holzgriff)', 12.7, 7, 'striker-newaner-xxl'],
  ['stab-oedland-xxl-20-cm', 'Ödland XXL 20 cm', 20.3, 3, 'striker-oedland-xxl-20-cm'],
  // its own striker is not measured: the set with the Wildo striker
  ['stab-ours-furtif-xl', 'Ours Furtif XL', 12, 4.5, 'striker-wildo-fire-flash-pro-large'],
  [
    'stab-outdoor-ninja-the-legend-xxxl',
    'Outdoor Ninja The Legend XXXL',
    19,
    2.5,
    'striker-outdoor-ninja-the-legend-xxxl',
  ],
  ['stab-wildo-fire-flash-pro-large', 'Wildo Fire-Flash Pro Large', 11, 6.5, 'striker-wildo-fire-flash-pro-large'],
];

/** The strikers of the product files, written out: id, name, extension at the striker. */
const STRIKER: [string, string, number][] = [
  ['striker-bushmen-hardy-xl', 'Bushmen Hardy XL', 5],
  ['striker-ember-rock-xxl', 'Ember Rock XXL', 7],
  ['striker-exotac-polystriker-xl', 'Exotac polySTRIKER XL', 5.5],
  ['striker-forest-fundamentals-beast-8-zoll', 'Forest Fundamentals Beast 8 Zoll', 7],
  ['striker-lebe-die-wildnis-xxl', 'Lebe die Wildnis XXL', 5],
  ['striker-light-my-fire-army', 'Light My Fire Army', 7.5],
  ['striker-newaner-xxl', 'Newaner XXL', 7],
  ['striker-oedland-xxl-20-cm', 'Ödland XXL 20 cm', 7],
  ['striker-outdoor-ninja-the-legend-xxxl', 'Outdoor Ninja The Legend XXXL', 7],
  ['striker-sharpal-129n', 'Sharpal 129N', 2],
  ['striker-wildo-fire-flash-pro-large', 'Wildo Fire-Flash Pro Large', 5.5],
];

/** A fresh copy of the products, changed by `aendern` (a test may then add or drop products). */
function produkte(aendern: (alle: Produkt[]) => Produkt[] = (alle) => alle): Produkt[] {
  return aendern(produkteAusDateien());
}
const messungen = (alle: Produkt[], id: string) => alle.find((p) => p.id === id)!.data.messungen!;
const ref = (id: string) =>
  ({ id, collection: 'produkte' }) as unknown as NonNullable<Produkt['data']['messungen']>['stab'];

describe('schnurTeile: the measured parts of the cord calculator', () => {
  const teile = schnurTeile(produkteAusDateien(), 'de');

  it('the 11 rods with a cord hole, sorted by name, each with overall length, longest extension and the striker of its set', () => {
    expect(teile.staebe.map((s) => [s.id, s.name, s.gesamtlaenge_cm, s.stab_cm, s.striker])).toEqual(STAEBE);
    expect(teile.ohneLoch).toEqual(['Silent Bushcraft XXXL']);
    expect(teile.staebe.map((s) => s.id)).not.toContain('stab-silent-bushcraft-xxxl');
  });

  it('the 11 strikers with a measured extension, sorted by name, Sharpal 129N among them', () => {
    expect(teile.striker.map((s) => [s.id, s.name, s.striker_cm])).toEqual(STRIKER);
  });

  it('control from the files: every rod with a hole is offered with its values, and with the striker of every set it is in', () => {
    const alle = produkteAusDateien();
    const mitLoch = alle.filter((p) => p.data.kategorie === 'feuerstahl' && p.data.messungen?.loch_mm !== undefined);
    expect(teile.staebe.map((s) => s.id).sort()).toEqual(mitLoch.map((p) => p.id).sort());
    for (const s of teile.staebe) {
      const m = messungen(alle, s.id);
      expect([s.gesamtlaenge_cm, s.stab_cm], s.id).toEqual([m.gesamtlaenge_cm, m.paracord_max_cm]);
      const sets = alle.filter((p) => p.data.kategorie === 'set' && p.data.messungen?.stab?.id === s.id);
      expect(sets.length, `${s.id}: sets`).toBeGreaterThan(0);
      for (const set of sets) expect(s.striker, set.id).toBe(set.data.messungen!.striker!.id);
      // the striker of the set is offered too
      expect(
        teile.striker.map((x) => x.id),
        s.id,
      ).toContain(s.striker);
    }
    for (const s of teile.striker) expect(s.striker_cm, s.id).toBe(messungen(alle, s.id).paracord_cm);
  });

  it('every measured rod lies in the measured range and inside the fields, so none shows the hint or is cut off', () => {
    const { min, max } = D.zug.gemessener_bereich_cm;
    for (const s of teile.staebe) {
      expect(s.gesamtlaenge_cm, s.id).toBeGreaterThanOrEqual(min);
      expect(s.gesamtlaenge_cm, s.id).toBeLessThanOrEqual(max);
      expect(s.stab_cm, s.id).toBeLessThanOrEqual(D.regler.stab_cm.max);
    }
    for (const s of teile.striker) expect(s.striker_cm, s.id).toBeLessThanOrEqual(D.regler.striker_cm.max);
  });

  it('every measured value lies on the step of its field (0.1 cm), so the field holds it exactly and the choice stays', () => {
    // A finer value (12.75) would be rounded by the field, and the next change of any other value would make the choice
    // jump to the own part although the reader did not touch it.
    const imRaster = (wert: number, r: { min: number; step: number }) =>
      Math.abs((wert - r.min) / r.step - Math.round((wert - r.min) / r.step)) < 1e-9;
    for (const s of teile.staebe) {
      expect(imRaster(s.gesamtlaenge_cm, D.regler.gesamtlaenge_cm), `${s.id}: ${s.gesamtlaenge_cm}`).toBe(true);
      expect(imRaster(s.stab_cm, D.regler.stab_cm), `${s.id}: ${s.stab_cm}`).toBe(true);
    }
    for (const s of teile.striker)
      expect(imRaster(s.striker_cm, D.regler.striker_cm), `${s.id}: ${s.striker_cm}`).toBe(true);
  });

  it('takes every value from the product data: changed measurements change the list', () => {
    const neu = schnurTeile(
      produkte((alle) => {
        Object.assign(messungen(alle, 'stab-ember-rock-xxl'), { gesamtlaenge_cm: 14.2, paracord_max_cm: 5.5 });
        messungen(alle, 'striker-sharpal-129n').paracord_cm = 3.5;
        return alle;
      }),
      'de',
    );
    expect(neu.staebe.find((s) => s.id === 'stab-ember-rock-xxl')).toMatchObject({
      gesamtlaenge_cm: 14.2,
      stab_cm: 5.5,
    });
    expect(neu.striker.find((s) => s.id === 'striker-sharpal-129n')?.striker_cm).toBe(3.5);
  });

  it('a rod without overall length or extension drops out, a rod without a hole is named; a striker without extension drops out', () => {
    for (const feld of ['gesamtlaenge_cm', 'paracord_max_cm'] as const) {
      const ohne = schnurTeile(
        produkte((alle) => {
          delete messungen(alle, 'stab-ember-rock-xxl')[feld];
          return alle;
        }),
        'de',
      );
      expect(
        ohne.staebe.map((s) => s.id),
        feld,
      ).not.toContain('stab-ember-rock-xxl');
      expect(ohne.staebe, feld).toHaveLength(10);
      expect(ohne.ohneLoch, feld).toEqual(['Silent Bushcraft XXXL']);
    }
    const ohneLoch = schnurTeile(
      produkte((alle) => {
        const m = messungen(alle, 'stab-ember-rock-xxl');
        m.paracord_min_cm = 0;
        m.paracord_max_cm = 0;
        delete m.loch_mm;
        return alle;
      }),
      'de',
    );
    expect(ohneLoch.ohneLoch).toEqual(['Ember Rock XXL', 'Silent Bushcraft XXXL']);
    const ohneStriker = schnurTeile(
      produkte((alle) => {
        delete messungen(alle, 'striker-ember-rock-xxl').paracord_cm;
        return alle;
      }),
      'de',
    );
    expect(ohneStriker.striker.map((s) => s.id)).not.toContain('striker-ember-rock-xxl');
    // the rod of that set then brings no striker, instead of one the list does not have
    expect(ohneStriker.staebe.find((s) => s.id === 'stab-ember-rock-xxl')?.striker).toBe('');
  });

  it('a rod without a set brings no striker; sets that give one rod different strikers stop the build', () => {
    const ohneSet = schnurTeile(
      produkte((alle) => alle.filter((p) => p.id !== 'set-ember-rock-xxl')),
      'de',
    );
    expect(ohneSet.staebe.find((s) => s.id === 'stab-ember-rock-xxl')?.striker).toBe('');
    // the two Bushmen sets name the same striker: no conflict
    expect(teile.staebe.find((s) => s.id === 'stab-bushmen-hardy-xl')?.striker).toBe('striker-bushmen-hardy-xl');
    expect(() =>
      schnurTeile(
        produkte((alle) => {
          messungen(alle, 'set-bushmen-hardy-xl-optimiert').striker = ref('striker-sharpal-129n');
          return alle;
        }),
        'de',
      ),
    ).toThrow(/stab-bushmen-hardy-xl/);
  });
});

/** The article the calculator stands in; its sources hold those of the cord thicknesses. */
const ARTIKEL = readFileSync(
  new URL('../../src/content/blog/verbindung-shockcord-worauf-achten.md', import.meta.url),
  'utf8',
);

/** Every object in a value of the JSON, nested ones included. */
const objekte = (x: unknown): Record<string, unknown>[] =>
  x && typeof x === 'object'
    ? [...(Array.isArray(x) ? [] : [x as Record<string, unknown>]), ...Object.values(x).flatMap(objekte)]
    : [];

describe('rechner.json, block schnur.loch: the field for the hole and the cords', () => {
  it('the field: „Kleinstes Loch an Stab und Striker“, 1 to 15 mm, two decimals, no default (it may be empty)', () => {
    const r = D.loch.regler;
    expect([r.label, r.einheit, r.min, r.max, r.step]).toEqual([
      'Kleinstes Loch an Stab und Striker',
      'mm',
      1,
      15,
      0.01,
    ]);
    expect('default' in r, 'no default').toBe(false);
  });

  it('the three cords: 550er 4 mm and 425er 3 mm (Paracord Planet), 275er 2.4 mm (Atwood Rope), each a source', () => {
    expect(
      D.loch.paracords.map((p) => {
        const q = (p as Paracord & { quelle?: { url: string; abgerufen: string } }).quelle;
        return [p.typ, p.mm, p.status, q?.url, q?.abgerufen];
      }),
    ).toEqual([
      ['550er', 4, 'quelle', 'https://www.paracordplanet.com/cord-comparison-chart/', '2026-12-27'],
      ['425er', 3, 'quelle', 'https://www.paracordplanet.com/cord-comparison-chart/', '2026-12-27'],
      ['275er', 2.4, 'quelle', 'https://atwoodrope.com/products/3-32-tactical-woodland', '2026-12-27'],
    ]);
  });

  it('the sources of the thicknesses are in the source list of the article, opened the same day', () => {
    const frontmatter = ARTIKEL.split(/^---$/m)[1];
    const quellen = [...frontmatter.matchAll(/url:\s*"([^"]+)"\s*\n(?:\s+\w+:.*\n)*?\s+abgerufen:\s*(\S+)/g)].map(
      (m) => [m[1], m[2]],
    );
    expect(quellen.length, 'sources of the article (control)').toBeGreaterThan(0);
    for (const p of D.loch.paracords) {
      const q = (p as Paracord & { quelle: { url: string; abgerufen: string } }).quelle;
      expect(quellen, p.typ).toContainEqual([q.url, q.abgerufen]);
    }
  });

  it('the operator’s statement: the 425er goes through from 2.74 mm, a constant of its own with status regel', () => {
    const mit = objekte(daten.schnur.loch).filter((o) => Object.values(o).includes(2.74));
    expect(mit.length, 'an entry with 2.74 in schnur.loch').toBeGreaterThan(0);
    expect(
      mit.some((o) => Object.values(o).includes('regel')),
      'the entry with 2.74 is the operator’s rule',
    ).toBe(true);
    // the comment names the Wildo striker
    expect(JSON.stringify(daten.schnur)).toMatch(/Wildo/);
  });

  it('only the 425er is soft: from 2.74 mm, the operator’s rule, tried out by him on 27 December 2026', () => {
    const roh = daten.schnur.loch.paracords as (Paracord & { weich?: { kommentar?: string } })[];
    expect(roh.filter((p) => p.weich).map((p) => [p.typ, p.weich?.ab_mm, p.weich?.status])).toEqual([
      ['425er', 2.74, 'regel'],
    ]);
    const kommentar = roh.find((p) => p.weich)?.weich?.kommentar ?? '';
    expect(kommentar).toMatch(/Wildo-Striker/);
    expect(kommentar).toMatch(/vom Betreiber ausprobiert, 27\.12\.2026/i);
  });
});

describe('passendesParacord: the thickest paracord through the smallest hole', () => {
  it('the operator’s check values: 4.05 mm 550er, 3.24 mm 425er, 2.74 mm 425er (soft enough), 2.73 mm 275er', () => {
    expect([4.05, 3.24, 2.74, 2.73].map((mm) => passt(mm))).toEqual(['550er', '425er', '425er', '275er']);
  });

  it('a hole wider than the cord lets it through, one as wide does not; the 425er from 2.74 mm, by its softness', () => {
    for (const [mm, soll] of [
      [15, '550er'],
      [4.01, '550er'],
      // as wide as the 550er: the 425er
      [4, '425er'],
      [3.01, '425er'],
      // as wide as the 425er or narrower down to 2.74 mm: still the 425er, soft enough
      [3, '425er'],
      [2.75, '425er'],
      [2.74, '425er'],
      // below: the 275er, which is not soft, down to its own thickness
      [2.73, '275er'],
      [2.41, '275er'],
      [2.4, undefined],
      [2.3, undefined],
      [1, undefined],
    ] as const)
      expect(passt(mm), `${mm} mm`).toBe(soll);
  });

  it('an empty field (NaN) gives no cord', () => {
    expect(passendesParacord(Number.NaN, D.loch.paracords)).toBeUndefined();
  });

  it('takes the thicknesses from the data, in any order; the softness of the 425er is not carried over to other cords', () => {
    const anders: Paracord[] = [
      { typ: 'dünn', mm: 1.5, status: 'quelle' },
      { typ: 'dick', mm: 5, status: 'quelle' },
    ];
    expect([5.01, 5, 1.6, 1.5].map((mm) => passt(mm, anders))).toEqual(['dick', 'dünn', 'dünn', undefined]);
    expect([5.01, 5, 1.6, 1.5].map((mm) => passt(mm, [...anders].reverse()))).toEqual([
      'dick',
      'dünn',
      'dünn',
      undefined,
    ]);
    // the cords of the data, reversed: the same result
    expect([4.05, 3.24, 2.73].map((mm) => passt(mm, [...D.loch.paracords].reverse()))).toEqual([
      '550er',
      '425er',
      '275er',
    ]);
  });

  it('the softness comes from the data: another limit moves the border, a soft cord of other data goes through as well', () => {
    const spaeter = D.loch.paracords.map((p) => (p.weich ? { ...p, weich: { ...p.weich, ab_mm: 2.8 } } : p));
    expect([2.8, 2.79, 2.74].map((mm) => passt(mm, spaeter))).toEqual(['425er', '275er', '275er']);
    const ohne: Paracord[] = D.loch.paracords.map((p) => ({ typ: p.typ, mm: p.mm, status: p.status }));
    expect([3.01, 3, 2.74].map((mm) => passt(mm, ohne))).toEqual(['425er', '275er', '275er']);
    const anders: Paracord[] = [
      { typ: 'dünn', mm: 1.5, status: 'quelle', weich: { ab_mm: 1.3, status: 'regel' } },
      { typ: 'dick', mm: 5, status: 'quelle' },
    ];
    expect([5.01, 5, 1.5, 1.3, 1.29].map((mm) => passt(mm, anders))).toEqual([
      'dick',
      'dünn',
      'dünn',
      'dünn',
      undefined,
    ]);
    expect(t.loch(1.3, passendesParacord(1.3, anders), anders)).toBe(
      'Durch das kleinste Loch (1,30 mm) passt Paracord bis 1,5 mm (dünn), weil es weich genug ist.',
    );
    expect(t.loch(1.51, passendesParacord(1.51, anders), anders)).toBe(
      'Durch das kleinste Loch (1,51 mm) passt rechnerisch Paracord bis 1,5 mm (dünn).',
    );
  });
});

describe('the line on the hole', () => {
  it('rechnerisch for a hole wider than the cord, with the diameter to two decimals', () => {
    expect(lochText(4.05)).toBe('Durch das kleinste Loch (4,05 mm) passt rechnerisch Paracord bis 4 mm (550er).');
    expect(lochText(3.24)).toBe('Durch das kleinste Loch (3,24 mm) passt rechnerisch Paracord bis 3 mm (425er).');
    expect(lochText(4)).toBe('Durch das kleinste Loch (4,00 mm) passt rechnerisch Paracord bis 3 mm (425er).');
    expect(lochText(2.41)).toBe('Durch das kleinste Loch (2,41 mm) passt rechnerisch Paracord bis 2,4 mm (275er).');
    expect(lochText(15)).toBe('Durch das kleinste Loch (15,00 mm) passt rechnerisch Paracord bis 4 mm (550er).');
  });

  it('from 2.74 up to 3 mm: the 425er, because it is soft enough (second addendum of 27 December 2026)', () => {
    for (const mm of [2.74, 2.9, 3])
      expect(lochText(mm), `${mm} mm`).toBe(
        `Durch das kleinste Loch (${String(mm.toFixed(2)).replace('.', ',')} mm) passt Paracord bis 3 mm (425er), weil es weich genug ist.`,
      );
    expect(lochText(3.01)).toBe('Durch das kleinste Loch (3,01 mm) passt rechnerisch Paracord bis 3 mm (425er).');
  });

  it('none of the three, with their thicknesses from the data; an empty field asks the reader to measure', () => {
    expect(lochText(2.3)).toBe('Durch das kleinste Loch (2,30 mm) passt keins der drei Paracords (2,4, 3 und 4 mm).');
    expect(lochText(2.4)).toBe('Durch das kleinste Loch (2,40 mm) passt keins der drei Paracords (2,4, 3 und 4 mm).');
    expect(lochText(Number.NaN)).toBe('Miss das kleinste Loch, dann sagt dir der Rechner, welches Paracord passt.');
    const anders = D.loch.paracords.map((p) => (p.typ === '275er' ? { ...p, mm: 2.2 } : p));
    expect(t.loch(2, passendesParacord(2, anders), anders)).toBe(
      'Durch das kleinste Loch (2,00 mm) passt keins der drei Paracords (2,2, 3 und 4 mm).',
    );
  });

  it('how many cords none of fits through comes from the data, as a word', () => {
    const keins = (paracords: Paracord[]) => t.loch(1, passendesParacord(1, paracords), paracords);
    const zwei = D.loch.paracords.filter((p) => p.typ !== '275er');
    expect(keins(zwei)).toBe('Durch das kleinste Loch (1,00 mm) passt keins der zwei Paracords (3 und 4 mm).');
    const vier = [...D.loch.paracords, { typ: '95er', mm: 1.6, status: 'quelle' } as Paracord];
    expect(keins(vier)).toBe(
      'Durch das kleinste Loch (1,00 mm) passt keins der vier Paracords (1,6, 2,4, 3 und 4 mm).',
    );
  });

  it('the two folded sentences: the preset Wildo striker of the Ours Furtif XL, the holes my own measurements (2 January 2027)', () => {
    expect(t.oursStriker).toBe(
      'Beim Ours Furtif XL ist der Wildo-Striker voreingestellt, die Griffverlängerung am Originalstriker habe ich nicht gemessen.',
    );
    expect([t.lochHerkunft, en.lochHerkunft]).toEqual([
      'Die Lochdurchmesser meiner Sets habe ich selbst gemessen.',
      'I measured the hole diameters of my sets myself.',
    ]);
    // The sentence is fixed text: it holds only while every hole of the product files is an own measurement.
    const loecher = produkteAusDateien().filter((p) => p.data.messungen?.loch_mm !== undefined);
    expect(loecher.length, 'rods and strikers with a hole (control)').toBeGreaterThan(0);
    expect(
      loecher.filter((p) => p.data.messungen!.loch_herkunft !== 'eigene-messung').map((p) => p.id),
      'holes that are not my own measurement',
    ).toEqual([]);
  });

  it('the range of a field without a default names no default', () => {
    expect(t.bereich(1, 15, 'mm')).toBe('1 bis 15 mm');
    expect(t.bereich(0, 20, 'cm', 5)).toBe('0 bis 20 cm, Standard 5');
  });
});

describe('schnurTeile: the holes of the measured parts', () => {
  const teile = schnurTeile(produkteAusDateien(), 'de');

  it('every rod and striker offered has its hole (loch_mm of its product file), nothing else is listed', () => {
    const alle = produkteAusDateien();
    const angeboten = [...teile.staebe, ...teile.striker].map((s) => s.id);
    expect(Object.keys(teile.loecher).sort()).toEqual([...angeboten].sort());
    for (const id of angeboten) expect(teile.loecher[id], id).toBe(messungen(alle, id).loch_mm);
    // control: the values of the operator's check
    expect(teile.loecher['stab-ours-furtif-xl']).toBe(5.71);
    expect(teile.loecher['striker-wildo-fire-flash-pro-large']).toBe(2.74);
    expect(teile.loecher['striker-light-my-fire-army']).toBe(4.05);
  });

  it('every hole lies inside the field (1 to 15 mm) and on its step (0.01 mm)', () => {
    const r = D.loch.regler;
    for (const [id, mm] of Object.entries(teile.loecher)) {
      expect(mm, id).toBeGreaterThanOrEqual(r.min);
      expect(mm, id).toBeLessThanOrEqual(r.max);
      expect(Math.abs((mm - r.min) / r.step - Math.round((mm - r.min) / r.step)), `${id}: ${mm}`).toBeLessThan(1e-9);
    }
  });

  it('the operator’s check: each rod with the striker of its set, the smaller hole and the cord through it', () => {
    const paare = Object.fromEntries(
      teile.staebe.map((s) => {
        const mm = Math.min(teile.loecher[s.id], teile.loecher[s.striker]);
        return [s.id, [mm, passt(mm)]];
      }),
    );
    expect(paare['stab-ours-furtif-xl']).toEqual([2.74, '425er']);
    expect(paare['stab-wildo-fire-flash-pro-large']).toEqual([2.74, '425er']);
    expect(paare['stab-light-my-fire-army']).toEqual([4.05, '550er']);
    expect(paare['stab-lebe-die-wildnis-xxl']).toEqual([3.24, '425er']);
  });

  it('takes the holes from the product data: a changed hole changes the list, a part without one has none', () => {
    const neu = schnurTeile(
      produkte((alle) => {
        messungen(alle, 'striker-sharpal-129n').loch_mm = 3.33;
        delete messungen(alle, 'striker-ember-rock-xxl').loch_mm;
        return alle;
      }),
      'de',
    );
    expect(neu.loecher['striker-sharpal-129n']).toBe(3.33);
    expect('striker-ember-rock-xxl' in neu.loecher).toBe(false);
    // the striker stays in the choice: its extension is measured
    expect(neu.striker.map((s) => s.id)).toContain('striker-ember-rock-xxl');
  });
});
