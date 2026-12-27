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
import { describe, expect, it } from 'vitest';
import daten from '../../src/data/rechner.json';
import { berechneSchnur, type SchnurArt, type SchnurDaten, type SchnurErgebnis } from '../../src/lib/rechner';
import { SCHNUR_NAMEN, SCHNUR_TEXTE } from '../../src/lib/rechner-schnur-texte';
import { schnurTeile } from '../../src/lib/rechner-staebe';
import { produkteAusDateien, type Produkt } from './produktquellen';

const D = daten.schnur as SchnurDaten;
const t = SCHNUR_TEXTE.de;
const ARTEN: SchnurArt[] = ['shockcord', 'paracord'];

const rechne = (gesamtlaenge_cm: number, stab_cm: number, striker_cm: number, art: SchnurArt, d = D) =>
  berechneSchnur({ gesamtlaenge_cm, stab_cm, striker_cm, art }, d);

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
 * Every text of the cord calculator by its field in SCHNUR_TEXTE.de, those with values for the start values (15 / 5 / 7,
 * shockcord). The type makes a new field of the texts fail the type check until it is added here.
 */
function alleTexte(): Record<keyof typeof t, string[]> {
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
    expect(SCHNUR_NAMEN).toEqual({ shockcord: 'Shockcord', paracord: 'Paracord' });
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
