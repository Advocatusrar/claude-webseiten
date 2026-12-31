// The calculators' logic (src/lib/rechner.ts, English presentation in src/lib/rechner-en.ts). The lifetime calculator
// as decided by the operator on 22 December 2026 (.claude/rules/rechner.md, "Lebensdauer-Rechner"): it calculates with
// the usable rod length in cm (no handle subtracted any more) and gives every result as a range, the larger wear per
// strike giving the smaller end; with a single value for the wear it gives single values. The duration is shown in
// weeks with both ends while the smaller end is below one year, else in years with both ends. Rounded: strikes,
// ignitions and weeks to hundreds from 1,000, to tens from 100; years to halves below 10, whole above, "über 100" /
// "over 100" above 100. Where only the smaller end of the weeks rounds to 0 the duration reads "bis zu …" / "up to
// …", where both do "unter 1 Woche" / "under 1 week". The operator's examples: Bushmen Hardy XL about 1,700 to 4,200
// strikes, Forest Fundamentals Beast 8 5,600 to 14,000. German and English show the same numbers.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import daten from '../../src/data/rechner.json';
import { parseFrontmatter } from 'astro/markdown';
import {
  altersAnzeige,
  altersgruppeId,
  altersgruppeText,
  anteilAnnahmen,
  berechneLebensdauer,
  beschreibeWert,
  findeAltersgruppe,
  gruppenImBereich,
  hoechstesAlter,
  jahreGerundet,
  laengeCmText,
  lebensdauerAnzeige,
  lebensdauerParameter,
  lebensdauerStandard,
  quellenAus,
  sinnvollGerundet,
  spanneText,
  WOCHEN_PRO_JAHR,
  type Altersgruppe,
  type Bereich,
  type LebensdauerEingabe,
  type LebensdauerErgebnis,
  type LebensdauerParameter,
  type RechnerDaten,
} from '../../src/lib/rechner';
import {
  altersAnzeigeEn,
  highestAge,
  hinweisEn,
  laengeCmTextEn,
  lebensdauerAnzeigeEn,
  spanneTextEn,
} from '../../src/lib/rechner-en';
import {
  alleAlter,
  gruppeFuer,
  gruppenImBereich as gruppenImBereichSoll,
  gruppenName,
  satzOhneHinweis,
} from '../e2e/altersrechner';

const DATEN = daten as RechnerDaten;

// Fixed parameters, independent of the values in rechner.json: the wear as a range (as the data has it since
// 22 December 2026) and as a single value (once the operator has measured it).
const P: LebensdauerParameter = { dichte_g_cm3: 6, abtrag_mg_pro_zug: { min: 6, max: 15 }, rest_durchmesser_mm: 3 };
const EINZELN: LebensdauerParameter = { ...P, abtrag_mg_pro_zug: { min: 5, max: 5 } };

const eingabe = (
  nutzbare_laenge_cm: number,
  durchmesser_mm: number,
  zuege_pro_zuendung = 5,
  zuendungen_pro_woche = 3,
): LebensdauerEingabe => ({ nutzbare_laenge_cm, durchmesser_mm, zuege_pro_zuendung, zuendungen_pro_woche });

/** Every number of a result, also those inside the ranges. */
const zahlenIn = (erg: LebensdauerErgebnis) =>
  Object.values(erg).flatMap((w) => (typeof w === 'number' ? [w] : w && typeof w === 'object' ? Object.values(w) : []));

/** A measured rod of the product data: usable rod length and diameter (src/content/produkte/<datei>). */
function stab(datei: string): { laenge: number; durchmesser: number } {
  const m = JSON.parse(readFileSync(new URL(`../../src/content/produkte/${datei}`, import.meta.url), 'utf8')).messungen;
  return { laenge: m.nutzbare_stablaenge_cm, durchmesser: m.durchmesser_mm };
}

describe('berechneLebensdauer', () => {
  it('follows the documented formula step by step with the usable rod length in cm; the larger wear gives the smaller end', () => {
    const erg = berechneLebensdauer(eingabe(7.5, 10), P);
    const volumen = (Math.PI / 4) * (10 ** 2 - 3 ** 2) * 75; // mm³, 7.5 cm = 75 mm, nothing subtracted
    const masse = volumen * 6; // mm³ * g/cm³ = mg
    expect(erg.nutzbar).toBe(true);
    expect(erg.grund).toBeNull();
    expect(erg.volumen_mm3).toBeCloseTo(volumen, 6);
    expect(erg.masse_mg).toBeCloseTo(masse, 6);
    const bereich = (b: Bereich) => [b.min, b.max];
    const nahe = (ist: Bereich, soll: [number, number]) => {
      expect(ist.min).toBeCloseTo(soll[0], 6);
      expect(ist.max).toBeCloseTo(soll[1], 6);
    };
    nahe(erg.zuege, [masse / 15, masse / 6]);
    nahe(erg.zuendungen, [masse / 15 / 5, masse / 6 / 5]);
    nahe(erg.wochen, [masse / 15 / 5 / 3, masse / 6 / 5 / 3]);
    nahe(erg.jahre, [erg.wochen.min / WOCHEN_PRO_JAHR, erg.wochen.max / WOCHEN_PRO_JAHR]);
    for (const b of [erg.zuege, erg.zuendungen, erg.wochen, erg.jahre])
      expect(b.min, `${bereich(b)}`).toBeLessThan(b.max);
    // no field of the former calculation with a handle
    expect(Object.keys(erg).sort()).toEqual(
      ['grund', 'jahre', 'masse_mg', 'nutzbar', 'volumen_mm3', 'wochen', 'zuege', 'zuendungen'].sort(),
    );
  });

  it('converts units correctly: 1 cm³ of a rod with density 1 weighs 1000 mg', () => {
    // d chosen so that pi/4 * d² * L = 1000 mm³ with L = 1 cm usable rod length
    const d = Math.sqrt(1000 / 10 / (Math.PI / 4));
    const erg = berechneLebensdauer(eingabe(1, d, 1, 1), {
      dichte_g_cm3: 1,
      abtrag_mg_pro_zug: { min: 1, max: 1 },
      rest_durchmesser_mm: 0,
    });
    expect(erg.volumen_mm3).toBeCloseTo(1000, 6);
    expect(erg.masse_mg).toBeCloseTo(1000, 6);
    expect(erg.zuege.min).toBeCloseTo(1000, 6);
    expect(erg.zuege.max).toBeCloseTo(1000, 6);
  });

  it('doubles both ends when the usable rod length doubles', () => {
    const a = berechneLebensdauer(eingabe(7.5, 10), P);
    const b = berechneLebensdauer(eingabe(15, 10), P);
    expect(b.zuege.min / a.zuege.min).toBeCloseTo(2, 9);
    expect(b.zuege.max / a.zuege.max).toBeCloseTo(2, 9);
  });

  it('a single value for the wear (once measured) gives single values: both ends equal, in the data as a number, as { min, max } or as { min }', () => {
    const erg = berechneLebensdauer(eingabe(6, 10), EINZELN);
    for (const b of [erg.zuege, erg.zuendungen, erg.wochen, erg.jahre]) expect(b.min).toBe(b.max);
    expect(erg.zuege.min).toBeCloseTo(erg.masse_mg / 5, 9);

    const mit = (wert: unknown) => {
      const d = structuredClone(DATEN) as RechnerDaten;
      d.lebensdauer.parameter.abtrag_mg_pro_zug.wert = wert as number;
      return lebensdauerParameter(d).abtrag_mg_pro_zug;
    };
    expect(mit(6)).toEqual({ min: 6, max: 6 });
    expect(mit({ min: 6, max: 6 })).toEqual({ min: 6, max: 6 });
    expect(mit({ min: 6 })).toEqual({ min: 6, max: 6 });
    expect(mit({ min: 6, max: 15 })).toEqual({ min: 6, max: 15 });
    // without a value nothing is calculated, and nothing is NaN
    expect(mit(null)).toEqual({ min: 0, max: 0 });
    const ohne = structuredClone(DATEN) as RechnerDaten;
    ohne.lebensdauer.parameter.abtrag_mg_pro_zug.wert = null;
    const leer = berechneLebensdauer(lebensdauerStandard(ohne), lebensdauerParameter(ohne));
    expect(leer.grund).toBe('eingabe');
    expect(zahlenIn(leer).every(Number.isFinite)).toBe(true);
  });

  it.each([
    ['no usable rod length', eingabe(0, 10), 'laenge'],
    ['a negative usable rod length', eingabe(-1, 10), 'laenge'],
    ['a usable rod length that is no number', eingabe(Number.NaN, 10), 'laenge'],
    ['diameter equal to the rest diameter', eingabe(6, 3), 'durchmesser'],
    ['diameter below the rest diameter', eingabe(6, 2), 'durchmesser'],
  ] as const)('returns 0 with a reason for %s', (_, e, grund) => {
    const erg = berechneLebensdauer(e, P);
    expect(erg.nutzbar).toBe(false);
    expect(erg.grund).toBe(grund);
    for (const b of [erg.zuege, erg.zuendungen, erg.wochen, erg.jahre]) expect(b).toEqual({ min: 0, max: 0 });
    expect([erg.volumen_mm3, erg.masse_mg]).toEqual([0, 0]);
  });

  it('just above the limits there is a result: 0.01 cm usable rod length, 0.01 mm over the rest diameter', () => {
    expect(berechneLebensdauer(eingabe(0.01, 10), P).nutzbar).toBe(true);
    expect(berechneLebensdauer(eingabe(6, 3.01), P).nutzbar).toBe(true);
  });

  it.each([
    ['no strikes per ignition', eingabe(6, 10, 0, 3), P],
    ['no ignitions per week', eingabe(6, 10, 5, 0), P],
    ['no wear at the smaller end', eingabe(6, 10), { ...P, abtrag_mg_pro_zug: { min: 0, max: 15 } }],
    ['no wear at the larger end', eingabe(6, 10), { ...P, abtrag_mg_pro_zug: { min: 6, max: 0 } }],
    ['no density', eingabe(6, 10), { ...P, dichte_g_cm3: 0 }],
  ] as const)('never returns NaN or Infinity, but the reason "eingabe", for %s', (_, e, p) => {
    const erg = berechneLebensdauer(e, p);
    expect(erg.nutzbar).toBe(false);
    expect(erg.grund).toBe('eingabe');
    expect(zahlenIn(erg).filter((n) => !Number.isFinite(n))).toEqual([]);
  });

  it('stays finite over the whole slider range, as a range with the smaller end first', () => {
    const r = DATEN.lebensdauer.regler;
    const p = lebensdauerParameter(DATEN);
    const enden = (name: string) => [r[name].min, r[name].max];
    let faelle = 0;
    for (const laenge of enden('nutzbare_laenge_cm'))
      for (const durchmesser of enden('durchmesser_mm'))
        for (const zpz of enden('zuege_pro_zuendung'))
          for (const zpw of enden('zuendungen_pro_woche')) {
            const e = eingabe(laenge, durchmesser, zpz, zpw);
            const erg = berechneLebensdauer(e, p);
            expect(erg.nutzbar, JSON.stringify(e)).toBe(true);
            expect(zahlenIn(erg).every(Number.isFinite), JSON.stringify(e)).toBe(true);
            expect(erg.zuege.min, JSON.stringify(e)).toBeLessThan(erg.zuege.max);
            for (const anzeige of [lebensdauerAnzeige(e, erg, p), lebensdauerAnzeigeEn(e, erg, p)])
              for (const text of [anzeige.satz, ...Object.values(anzeige.felder)])
                expect(text, JSON.stringify(e)).not.toMatch(/NaN|undefined|Infinity|null/);
            faelle++;
          }
    expect(faelle).toBe(16);
  });
});

/** A usable result with the given weeks (both ends), the rest derived as the calculation would. */
function mitWochen(wochenMin: number, wochenMax: number): LebensdauerErgebnis {
  return {
    nutzbar: true,
    grund: null,
    volumen_mm3: 1000,
    masse_mg: 6000,
    zuege: { min: 15 * wochenMin, max: 15 * wochenMax },
    zuendungen: { min: 3 * wochenMin, max: 3 * wochenMax },
    wochen: { min: wochenMin, max: wochenMax },
    jahre: { min: wochenMin / WOCHEN_PRO_JAHR, max: wochenMax / WOCHEN_PRO_JAHR },
  };
}
const mitJahren = (min: number, max: number) => mitWochen(min * WOCHEN_PRO_JAHR, max * WOCHEN_PRO_JAHR);

/** The German text of a field as it reads in English: numbers in English format, the words translated. */
function aufEnglisch(text: string): string {
  const woerter: Record<string, string> = {
    bis: 'to',
    unter: 'under',
    über: 'over',
    'bis zu': 'up to',
    Woche: 'week',
    Wochen: 'weeks',
    Jahr: 'year',
    Jahre: 'years',
  };
  return text
    .replace(/\d{1,3}(?:\.\d{3})*(?:,\d+)?/g, (z) => z.replace(/\./g, '#').replace(',', '.').replace(/#/g, ','))
    .replace(/bis zu|\p{L}+/gu, (w) => woerter[w] ?? `<${w}>`);
}

describe('lebensdauerAnzeige', () => {
  const real = lebensdauerParameter(DATEN);

  it('the operator’s examples with the real parameters: Bushmen Hardy XL about 1,700 to 4,200 strikes, Beast 8 5,600 to 14,000', () => {
    for (const [datei, zuege, zuegeEn] of [
      ['stab-bushmen-hardy-xl.json', '1.700 bis 4.200', '1,700 to 4,200'],
      ['stab-forest-fundamentals-beast-8-zoll.json', '5.600 bis 14.000', '5,600 to 14,000'],
    ]) {
      const { laenge, durchmesser } = stab(datei);
      const e = eingabe(laenge, durchmesser);
      const erg = berechneLebensdauer(e, real);
      expect(lebensdauerAnzeige(e, erg, real).felder.zuege, datei).toBe(zuege);
      expect(lebensdauerAnzeigeEn(e, erg, real).felder.zuege, datei).toBe(zuegeEn);
    }
  });

  it('the default values (own rod, 6 cm, 10 mm, 5 strikes per ignition, 3 ignitions per week), written out in both languages', () => {
    const e = lebensdauerStandard(DATEN);
    expect(e).toEqual(eingabe(6, 10, 5, 3));
    const erg = berechneLebensdauer(e, real);
    const de = lebensdauerAnzeige(e, erg, real);
    expect(de.satz).toBe('Der Stab reicht für etwa 1.700 bis 4.300 Züge, bei deiner Nutzung also für 2 bis 5,5 Jahre.');
    expect(de.felder).toEqual({
      zuege: '1.700 bis 4.300',
      zuendungen: '340 bis 860',
      dauer: '2 bis 5,5 Jahre',
      volumen_cm3: '4,29',
      masse_g: '25,7',
    });
    const en = lebensdauerAnzeigeEn(e, erg, real);
    expect(en.satz).toBe('The rod will last for about 1,700 to 4,300 strikes, or 2 to 5.5 years with your use.');
    expect(en.felder).toEqual({
      zuege: '1,700 to 4,300',
      zuendungen: '340 to 860',
      dauer: '2 to 5.5 years',
      volumen_cm3: '4.29',
      masse_g: '25.7',
    });
  });

  it('rounds so that nothing looks more exact than it is: hundreds from 1,000, tens from 100, whole numbers below; years to halves below 10, whole above', () => {
    for (const [n, soll] of [
      [0.4, 0],
      [0.5, 1],
      [99.4, 99],
      [99.5, 100],
      [104.9, 100],
      [105, 110],
      [994.9, 990],
      [995, 1000],
      [1049, 1000],
      [1050, 1100],
      [1685.27, 1700],
      [4213.18, 4200],
      [13994.17, 14000],
      [61418.14, 61400],
    ])
      expect(sinnvollGerundet(n), `${n}`).toBe(soll);
    for (const [n, soll] of [
      [1, 1],
      [1.24, 1],
      [1.25, 1.5],
      [2.19, 2],
      [5.48, 5.5],
      [9.74, 9.5],
      [9.75, 10],
      [9.99, 10],
      [10.4, 10],
      [10.5, 11],
      [100.4, 100],
      [100.5, 101],
    ])
      expect(jahreGerundet(n), `${n}`).toBe(soll);
  });

  it.each([
    // [weeks min, weeks max, duration German, duration English]
    [0.1, 0.4, 'unter 1 Woche', 'under 1 week'],
    [0.49, 0.9, 'bis zu 1 Woche', 'up to 1 week'],
    [0.4, 1.6, 'bis zu 2 Wochen', 'up to 2 weeks'],
    [0.2, 150 / 7, 'bis zu 21 Wochen', 'up to 21 weeks'],
    [0.5, 1.2, '1 Woche', '1 week'],
    [1, 1.4, '1 Woche', '1 week'],
    [1, 2.5, '1 bis 3 Wochen', '1 to 3 weeks'],
    [2, 2, '2 Wochen', '2 weeks'],
    [20, 50, '20 bis 50 Wochen', '20 to 50 weeks'],
    [44, 110, '44 bis 110 Wochen', '44 to 110 weeks'],
    // the smaller end just below one year: weeks; at one year: years, both ends
    [WOCHEN_PRO_JAHR - 0.01, 130, '52 bis 130 Wochen', '52 to 130 weeks'],
    [WOCHEN_PRO_JAHR, 2.5 * WOCHEN_PRO_JAHR, '1 bis 2,5 Jahre', '1 to 2.5 years'],
  ])('weeks %s to %s: „%s“, the sentence ending with it', (min, max, de, en) => {
    const erg = mitWochen(min, max);
    const e = eingabe(6, 10);
    const a = lebensdauerAnzeige(e, erg, P);
    const b = lebensdauerAnzeigeEn(e, erg, P);
    expect(a.felder.dauer).toBe(de);
    expect(b.felder.dauer).toBe(en);
    // „… also für bis zu 1 Woche.“
    expect(a.satz).toMatch(new RegExp(`, bei deiner Nutzung also für ${de}\\.$`));
    expect(b.satz).toMatch(new RegExp(`, or ${en} with your use\\.$`));
  });

  it.each([
    // [years min, years max, German, English]
    [1, 1.2, '1 Jahr', '1 year'],
    [1.1, 1.24, '1 Jahr', '1 year'],
    [1.2, 1.3, '1 bis 1,5 Jahre', '1 to 1.5 years'],
    [1.5, 1.5, '1,5 Jahre', '1.5 years'],
    [2.19, 5.48, '2 bis 5,5 Jahre', '2 to 5.5 years'],
    [9.74, 24.4, '9,5 bis 24 Jahre', '9.5 to 24 years'],
    [10, 10.4, '10 Jahre', '10 years'],
    [40.3, 100.7, '40 bis über 100 Jahre', '40 to over 100 years'],
    [94.17, 235.4, '94 bis über 100 Jahre', '94 to over 100 years'],
    [101, 250, 'über 100 Jahre', 'over 100 years'],
    [470.8, 1177, 'über 100 Jahre', 'over 100 years'],
  ])('years %s to %s: „%s“', (min, max, de, en) => {
    const erg = mitJahren(min, max);
    const e = eingabe(6, 10);
    expect(lebensdauerAnzeige(e, erg, P).felder.dauer).toBe(de);
    expect(lebensdauerAnzeigeEn(e, erg, P).felder.dauer).toBe(en);
  });

  it('strikes and ignitions as a range, a single value where both ends read the same; the sentence names strikes and duration', () => {
    const e = eingabe(6, 10);
    const erg = { ...mitJahren(2, 5), zuege: { min: 1640, max: 1649 }, zuendungen: { min: 990, max: 2475 } };
    const de = lebensdauerAnzeige(e, erg, P);
    expect([de.felder.zuege, de.felder.zuendungen]).toEqual(['1.600', '990 bis 2.500']);
    expect(de.satz).toBe('Der Stab reicht für etwa 1.600 Züge, bei deiner Nutzung also für 2 bis 5 Jahre.');
    const en = lebensdauerAnzeigeEn(e, erg, P);
    expect([en.felder.zuege, en.felder.zuendungen]).toEqual(['1,600', '990 to 2,500']);
    expect(en.satz).toBe('The rod will last for about 1,600 strikes, or 2 to 5 years with your use.');
    // a single value for the wear: single values everywhere
    const einzeln = berechneLebensdauer(e, EINZELN);
    const d = lebensdauerAnzeige(e, einzeln, EINZELN);
    for (const feld of ['zuege', 'zuendungen', 'dauer'] as const) expect(d.felder[feld], feld).not.toMatch(/ bis /);
    expect(lebensdauerAnzeigeEn(e, einzeln, EINZELN).satz).not.toMatch(/ to /);
  });

  it.each([
    [
      'laenge',
      eingabe(0, 10),
      'Ergebnis: 0 Züge. Ohne nutzbare Stablänge gibt es nichts abzuschaben.',
      'Result: 0 strikes. Without any usable rod length there is nothing to scrape off.',
    ],
    [
      'durchmesser',
      eingabe(6, 2.5),
      'Ergebnis: 0 Züge. Der Durchmesser von 2,5 mm liegt nicht über dem Rest-Durchmesser von 3 mm, ab dem ein Stab als verbraucht gilt.',
      'Result: 0 strikes. The diameter of 2.5 mm is not greater than the remaining diameter of 3 mm, at which a rod is considered spent.',
    ],
    [
      'eingabe',
      eingabe(6, 10, 0, 3),
      'Ergebnis: 0 Züge. Mit diesen Werten lässt sich nichts berechnen. Bitte prüfe die Eingaben.',
      'Result: 0 strikes. Nothing can be calculated with these values. Please check the inputs.',
    ],
  ] as const)('explains why the result is 0 (%s), every tile 0, no word of a handle', (grund, e, de, en) => {
    const erg = berechneLebensdauer(e, P);
    expect(erg.grund).toBe(grund);
    const a = lebensdauerAnzeige(e, erg, P);
    const b = lebensdauerAnzeigeEn(e, erg, P);
    expect(a.satz).toBe(de);
    expect(b.satz).toBe(en);
    for (const x of [a, b]) {
      expect([x.felder.zuege, x.felder.zuendungen, x.felder.dauer]).toEqual(['0', '0', '0']);
      expect(x.satz).not.toMatch(/Griff|handle/i);
    }
  });

  it('German and English show the same numbers and units, from the slider ends to the measured rods', () => {
    const r = DATEN.lebensdauer.regler;
    const staebe = [
      'stab-bushmen-hardy-xl.json',
      'stab-ember-rock-xxl.json',
      'stab-forest-fundamentals-beast-8-zoll.json',
      'stab-silent-bushcraft-xxxl.json',
    ].map(stab);
    const eingaben: LebensdauerEingabe[] = [
      lebensdauerStandard(DATEN),
      ...staebe.map((s) => eingabe(s.laenge, s.durchmesser)),
      ...staebe.map((s) => eingabe(s.laenge, s.durchmesser, 1, 1)),
      eingabe(r.nutzbare_laenge_cm.min, r.durchmesser_mm.min, r.zuege_pro_zuendung.max, r.zuendungen_pro_woche.max),
      eingabe(r.nutzbare_laenge_cm.min, r.durchmesser_mm.min, 30, 3),
      eingabe(r.nutzbare_laenge_cm.min, r.durchmesser_mm.min, 1, 1),
      eingabe(r.nutzbare_laenge_cm.max, r.durchmesser_mm.max, 1, 1),
      eingabe(r.nutzbare_laenge_cm.max, r.durchmesser_mm.max, 1, 5),
      eingabe(0, 10),
      eingabe(6, 3),
    ];
    const dauern = new Set<string>();
    for (const e of eingaben) {
      const erg = berechneLebensdauer(e, real);
      const de = lebensdauerAnzeige(e, erg, real).felder;
      const en = lebensdauerAnzeigeEn(e, erg, real).felder;
      for (const feld of Object.keys(de) as (keyof typeof de)[])
        expect(en[feld], `${feld} for ${JSON.stringify(e)}: „${de[feld]}“`).toBe(aufEnglisch(de[feld]));
      dauern.add(de.dauer.replace(/[\d.,]+/g, '#'));
    }
    // Control: the cases cover weeks, years, "bis zu", "unter 1", "über 100" and the error case.
    expect([...dauern].sort()).toEqual(
      [
        '#',
        '# bis # Jahre',
        '# bis # Wochen',
        '# bis über # Jahre',
        'bis zu # Woche',
        'unter # Woche',
        'über # Jahre',
      ].sort(),
    );
  });
});

describe('rechner.json', () => {
  it('has slider defaults inside their range', () => {
    const regler = { ...DATEN.lebensdauer.regler, ...DATEN.stablaenge_nach_alter.regler };
    for (const [name, r] of Object.entries(regler)) {
      expect(r.min, name).toBeLessThan(r.max);
      expect(r.default, name).toBeGreaterThanOrEqual(r.min);
      expect(r.default, name).toBeLessThanOrEqual(r.max);
    }
  });

  it('assigns every age of both sliders to exactly one group; the two ranges meet without gap or overlap', () => {
    const { regler, altersgruppen } = DATEN.stablaenge_nach_alter;
    for (const bereich of ['kinder', 'erwachsene'] as const) {
      const r = regler[bereich];
      for (let alter = r.min; alter <= r.max; alter += r.step) {
        const treffer = altersgruppen.filter((g) => alter >= g.von && alter <= g.bis);
        expect(treffer, `${bereich}: Alter ${alter}`).toHaveLength(1);
      }
    }
    // the children's range starts at the youngest group and ends right before the adults' range, which ends at the
    // highest age of the data; no group reaches across the border between them
    expect(regler.kinder.min).toBe(Math.min(...altersgruppen.map((g) => g.von)));
    expect(regler.erwachsene.min).toBe(regler.kinder.max + 1);
    expect(regler.erwachsene.max).toBe(Math.max(...altersgruppen.map((g) => g.bis)));
    for (const g of altersgruppen)
      expect(g.bis <= regler.kinder.max || g.von >= regler.erwachsene.min, `${g.von} to ${g.bis}`).toBe(true);
  });

  it('the operator rule of 18 December 2026, written out: groups, minimum lengths, the note for 15 to 17, the two ranges', () => {
    // Operator's decision of 18 December 2026 ("aktuelle Sichtweise"): the minimum overall length of the rod is his rule
    // for every age group; from 15 a harder rod is allowed too, since 23 December 2026 marked as his assessment ("Nach
    // meiner Einschätzung"), still only for 15 to 17; unchanged from 18 at least 7.5 cm.
    const { regler, altersgruppen, stand } = DATEN.stablaenge_nach_alter;
    expect(altersgruppen.map((g) => [g.von, g.bis, g.laenge_mm])).toEqual([
      [5, 8, { min: 200 }],
      [9, 11, { min: 150 }],
      [12, 14, { min: 120 }],
      [15, 17, { min: 95 }],
      [18, 80, { min: 75 }],
    ]);
    expect(altersgruppen.map((g) => g.laenge_status)).toEqual(altersgruppen.map(() => 'regel'));
    expect(altersgruppen.map((g) => g.hinweis ?? null)).toEqual([
      null,
      null,
      null,
      'Nach meiner Einschätzung darf es ab diesem Alter auch ein härterer Stab sein.',
      null,
    ]);
    expect(stand).toBe('2026-12-18');
    expect([regler.kinder.min, regler.kinder.max, regler.kinder.default]).toEqual([5, 17, 10]);
    expect([regler.erwachsene.min, regler.erwachsene.max, regler.erwachsene.default]).toEqual([18, 80, 30]);
  });

  it('the age groups have only the fields of the rule: no diameter, no supervision, no status, no sentence of the rule', () => {
    // Operator's decision of 18 December 2026: the diameter and the supervision note per group are no part of the age
    // calculator any more, and nothing in it is an assumption.
    for (const g of DATEN.stablaenge_nach_alter.altersgruppen) {
      const gruppe = `${g.von} to ${g.bis}`;
      expect(
        Object.keys(g).filter((feld) => !['von', 'bis', 'laenge_mm', 'laenge_status', 'hinweis'].includes(feld)),
        gruppe,
      ).toEqual([]);
      expect(Object.keys(g.laenge_mm), `${gruppe}: only a minimum length`).toEqual(['min']);
      expect(g.laenge_mm.min, gruppe).toBeGreaterThan(0);
    }
  });

  it('the minimum length gets shorter with each older group, never longer', () => {
    const gruppen = [...DATEN.stablaenge_nach_alter.altersgruppen].sort((a, b) => a.von - b.von);
    for (let i = 1; i < gruppen.length; i++)
      expect(gruppen[i].laenge_mm.min, `${gruppen[i].von} to ${gruppen[i].bis}`).toBeLessThan(
        gruppen[i - 1].laenge_mm.min,
      );
  });

  it('only uses known status values', () => {
    for (const e of Object.values(DATEN.lebensdauer.parameter))
      expect(['annahme', 'quelle', 'gemessen']).toContain(e.status);
    // "regel" only for the rod length of an age group, never as the status of a group or a parameter
    for (const g of DATEN.stablaenge_nach_alter.altersgruppen) {
      expect(g.status, `${g.von} to ${g.bis}: status`).toBeUndefined();
      expect(g.laenge_status, `${g.von} to ${g.bis}: laenge_status`).toBe('regel');
    }
  });

  it('produces a usable default result', () => {
    const erg = berechneLebensdauer(lebensdauerStandard(DATEN), lebensdauerParameter(DATEN));
    expect(erg.nutzbar).toBe(true);
  });

  it('the parameters of the lifetime calculator as decided on 22 December 2026: wear 6 to 15 mg from the hobby test (source as in the buying guide), density and rest diameter assumed, no handle length', () => {
    const { parameter } = DATEN.lebensdauer;
    expect(Object.keys(parameter).sort()).toEqual(['abtrag_mg_pro_zug', 'dichte_g_cm3', 'rest_durchmesser_mm']);
    const abtrag = parameter.abtrag_mg_pro_zug;
    expect([abtrag.wert, abtrag.einheit, abtrag.status]).toEqual([{ min: 6, max: 15 }, 'mg', 'quelle']);
    // 0.1 oz (28.349523125 g per oz) divided by about 460 and 190 strikes, rounded to whole milligrams
    const mg = 0.1 * 28.349523125 * 1000;
    expect([Math.round(mg / 460), Math.round(mg / 190)]).toEqual([6, 15]);
    // Title, address and retrieval date as in the source list of the German buying guide.
    const artikel = parseFrontmatter(
      readFileSync(new URL('../../src/content/blog/feuerstahl-worauf-achten.md', import.meta.url), 'utf8'),
    ).frontmatter as { quellen: { titel: string; url: string; abgerufen: unknown }[] };
    const quelle = artikel.quellen.find((q) => q.url === (abtrag.quelle as { url: string }).url);
    expect(quelle, 'the source of the wear in the buying guide').toBeDefined();
    const tag = (d: unknown) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d));
    expect(abtrag.quelle).toEqual({ titel: quelle!.titel, url: quelle!.url, abgerufen: tag(quelle!.abgerufen) });
    expect([parameter.dichte_g_cm3.wert, parameter.dichte_g_cm3.status]).toEqual([6, 'annahme']);
    expect([parameter.rest_durchmesser_mm.wert, parameter.rest_durchmesser_mm.einheit]).toEqual([3, 'mm']);
    expect(parameter.rest_durchmesser_mm.status).toBe('annahme');
    expect(lebensdauerParameter(DATEN)).toEqual({
      dichte_g_cm3: 6,
      abtrag_mg_pro_zug: { min: 6, max: 15 },
      rest_durchmesser_mm: 3,
    });
  });

  it('the sliders of the lifetime calculator: usable rod length in cm (default 6), diameter in mm (default 10), both with steps of 0.1 and values exact to 0.01', () => {
    const { regler } = DATEN.lebensdauer;
    expect(Object.keys(regler)).toEqual([
      'nutzbare_laenge_cm',
      'durchmesser_mm',
      'zuege_pro_zuendung',
      'zuendungen_pro_woche',
    ]);
    const { nutzbare_laenge_cm: laenge, durchmesser_mm: durchmesser } = regler;
    expect([laenge.label, laenge.einheit, laenge.default, laenge.step, laenge.genau]).toEqual([
      'Nutzbare Stablänge',
      'cm',
      6,
      0.1,
      0.01,
    ]);
    expect([durchmesser.einheit, durchmesser.default, durchmesser.step, durchmesser.genau]).toEqual([
      'mm',
      10,
      0.1,
      0.01,
    ]);
    // a step of 0.01 would make the arrow keys useless; the precision is finer than the step
    for (const r of [laenge, durchmesser]) expect(r.genau!).toBeLessThan(r.step);
    for (const r of [regler.zuege_pro_zuendung, regler.zuendungen_pro_woche]) expect(r.genau).toBeUndefined();
  });
});

describe('Altersrechner', () => {
  const gruppen = DATEN.stablaenge_nach_alter.altersgruppen;

  it('finds the group at its boundaries', () => {
    for (const g of gruppen) {
      expect(findeAltersgruppe(g.von, gruppen)).toBe(g);
      expect(findeAltersgruppe(g.bis, gruppen)).toBe(g);
    }
  });

  it('never presents an assumption as a recommendation (a fixed group without the rule)', () => {
    const g: Altersgruppe = { von: 5, bis: 8, laenge_mm: { min: 80, max: 100 }, status: 'annahme' };
    for (const anzeige of [altersAnzeige(6, [g]), altersAnzeigeEn(6, [g])]) {
      expect(anzeige.annahme).toBe(true);
      expect(anzeige.satz).toMatch(/Annahme|assumption/);
      expect(anzeige.satz).not.toMatch(/empfehl|recommend/i);
    }
  });

  it('handles an age outside all groups', () => {
    const anzeige = altersAnzeige(200, gruppen);
    expect(anzeige.gruppeIndex).toBe(-1);
    expect(anzeige.satz).toContain('noch kein Richtwert');
    expect(altersAnzeigeEn(200, gruppen).satz).toContain('no guide value yet');
  });

  it('the result has no diameter, no supervision and no origin any more', () => {
    for (const anzeige of [altersAnzeige(10, gruppen), altersAnzeigeEn(10, gruppen), altersAnzeige(200, gruppen)])
      expect(Object.keys(anzeige).sort()).toEqual([
        'annahme',
        'begruendung',
        'gruppeIndex',
        'handmasse',
        'laenge',
        'satz',
      ]);
  });

  it('a group whose rod length is the rule: "ab 20 cm (meine Regel)" from 200 mm, its note after the sentence; without the rule by its status', () => {
    // A fixed group, not the data file.
    const g: Altersgruppe = { von: 5, bis: 8, laenge_mm: { min: 200 }, laenge_status: 'regel' };
    const anzeige = altersAnzeige(6, [g]);
    expect(anzeige.laenge).toBe('ab 20 cm');
    expect(anzeige.satz).toBe('Richtwert für 6 Jahre: Stablänge ab 20 cm (meine Regel).');
    // a length that is not a whole centimetre, with a decimal comma
    expect(altersAnzeige(6, [{ ...g, laenge_mm: { min: 95 } }]).satz).toBe(
      'Richtwert für 6 Jahre: Stablänge ab 9,5 cm (meine Regel).',
    );
    expect(anzeige.annahme).toBe(false);
    expect(altersAnzeige(6, [{ ...g, hinweis: 'Ein Hinweis.' }]).satz).toBe(
      'Richtwert für 6 Jahre: Stablänge ab 20 cm (meine Regel). Ein Hinweis.',
    );
    // the rule wins over a status of the group
    expect(altersAnzeige(6, [{ ...g, status: 'annahme' }]).satz).toBe(anzeige.satz);
    // without the rule: an assumption is provisional, any other status a plain guide value
    const ohne = { ...g, laenge_status: undefined, laenge_mm: { min: 80, max: 100 } };
    expect(altersAnzeige(6, [{ ...ohne, status: 'annahme' }]).satz).toBe(
      'Vorläufiger Richtwert für 6 Jahre (Annahme, nicht belegt): Stablänge 8 bis 10 cm.',
    );
    expect(altersAnzeige(6, [{ ...ohne, status: 'gemessen' }]).satz).toBe(
      'Richtwert für 6 Jahre: Stablänge 8 bis 10 cm.',
    );
  });

  it('the same in English, the note of the data file translated', () => {
    const g: Altersgruppe = { von: 5, bis: 8, laenge_mm: { min: 200 }, laenge_status: 'regel' };
    expect(altersAnzeigeEn(6, [g]).satz).toBe('Guide value for 6 years: rod length at least 20 cm (my rule).');
    expect(altersAnzeigeEn(6, [g]).laenge).toBe('at least 20 cm');
    expect(altersAnzeigeEn(6, [{ ...g, laenge_mm: { min: 95 } }]).satz).toBe(
      'Guide value for 6 years: rod length at least 9.5 cm (my rule).',
    );
    const hinweis = gruppen.find((x) => x.hinweis)?.hinweis;
    expect(hinweis, 'a note in the data file').toBeTruthy();
    expect(altersAnzeigeEn(6, [{ ...g, hinweis }]).satz).toBe(
      `Guide value for 6 years: rod length at least 20 cm (my rule). ${hinweisEn(hinweis)}`,
    );
    const ohne = { ...g, laenge_status: undefined, laenge_mm: { min: 80, max: 100 } };
    expect(altersAnzeigeEn(6, [{ ...ohne, status: 'annahme' }]).satz).toBe(
      'Provisional guide value for 6 years (unverified assumption): rod length 8 to 10 cm.',
    );
    expect(altersAnzeigeEn(6, [{ ...ohne, status: 'quelle' }]).satz).toBe(
      'Guide value for 6 years: rod length 8 to 10 cm.',
    );
  });

  it('real data: the sentence of every age from 5 to 80 names its minimum length; only 15 to 17 add that a harder rod is allowed', () => {
    for (const bereich of ['kinder', 'erwachsene'] as const)
      for (const alter of alleAlter(bereich)) {
        const g = gruppeFuer(alter)!;
        const de = altersAnzeige(alter, gruppen);
        const en = altersAnzeigeEn(alter, gruppen);
        const index = gruppen.findIndex((x) => x.von === g.von && x.bis === g.bis);
        expect(index, `${alter}: group`).toBeGreaterThanOrEqual(0);
        expect([de.gruppeIndex, en.gruppeIndex], `${alter}`).toEqual([index, index]);
        expect(de.satz, `${alter} Jahre`).toBe(`${satzOhneHinweis(alter, 'de')}${g.hinweis ? ` ${g.hinweis}` : ''}`);
        expect(en.satz, `${alter} years`).toBe(
          `${satzOhneHinweis(alter, 'en')}${g.hinweis ? ` ${hinweisEn(g.hinweis)}` : ''}`,
        );
        expect(de.satz.includes('härterer Stab'), `${alter} Jahre: harder rod`).toBe(alter >= 15 && alter <= 17);
        expect(en.satz.includes('harder rod'), `${alter} years: harder rod`).toBe(alter >= 15 && alter <= 17);
        expect(en.annahme || de.annahme, `${alter}: assumption`).toBe(false);
      }
  });

  it('the groups of a slider range: those that touch it, the rest of the list left out', () => {
    const { regler } = DATEN.stablaenge_nach_alter;
    expect(gruppenImBereich(gruppen, regler.kinder)).toEqual(gruppenImBereichSoll('kinder'));
    expect(gruppenImBereich(gruppen, regler.erwachsene)).toEqual(gruppenImBereichSoll('erwachsene'));
    expect(
      gruppenImBereich(gruppen, regler.kinder)
        .map((g) => g.bis)
        .at(-1),
    ).toBe(17);
    expect(gruppenImBereich(gruppen, regler.erwachsene).map((g) => [g.von, g.bis])).toEqual([[18, 80]]);
    // fixed groups: a group reaching into the range from either side counts, one that only borders it does not
    const fest: Altersgruppe[] = [
      { von: 1, bis: 4, laenge_mm: { min: 1 } },
      { von: 3, bis: 6, laenge_mm: { min: 2 } },
      { von: 7, bis: 9, laenge_mm: { min: 3 } },
      { von: 10, bis: 12, laenge_mm: { min: 4 } },
      { von: 13, bis: 20, laenge_mm: { min: 5 } },
    ];
    expect(gruppenImBereich(fest, { min: 5, max: 10 }).map((g) => g.laenge_mm.min)).toEqual([2, 3, 4]);
    expect(gruppenImBereich(fest, { min: 13, max: 13 }).map((g) => g.laenge_mm.min)).toEqual([5]);
  });

  it('names the groups by their ages; only the group reaching the highest age reads "ab", so the last group of children is "15 bis 17 Jahre"', () => {
    const hoechstes = hoechstesAlter(gruppen);
    expect(hoechstes).toBe(80);
    expect(gruppen.map((g) => altersgruppeText(g, hoechstes))).toEqual(gruppen.map((g) => gruppenName(g, 'de')));
    expect(
      altersgruppeText(
        gruppen.find((g) => g.von === 15)!,
        hoechstes,
      ),
    ).toBe('15 bis 17 Jahre');
    expect(altersgruppeText(gruppen.at(-1)!, hoechstes)).toBe('ab 18 Jahren');
    expect(highestAge(gruppen)).toBe(hoechstes);
    expect(hoechstesAlter([])).toBe(0);
  });

  it('gives each group the id of the set finder (also in the fragment of its address, 31 December 2026): "von-bis", the group reaching the highest age "ab" and its youngest age', () => {
    // written out: the values of the age dropdown of the set finder (tests/e2e/setfinder-erwartung.ts)
    expect(gruppen.map((g) => altersgruppeId(g, gruppen))).toEqual(['5-8', '9-11', '12-14', '15-17', 'ab18']);
    const andere: Altersgruppe[] = [
      { von: 3, bis: 6, laenge_mm: { min: 1 } },
      { von: 7, bis: 99, laenge_mm: { min: 2 } },
    ];
    expect(andere.map((g) => altersgruppeId(g, andere))).toEqual(['3-6', 'ab7']);
    // measured against the list it is given: alone, the first group reaches the highest age
    expect(altersgruppeId(andere[0], [andere[0]])).toBe('ab3');
  });
});

describe('ranges as text', () => {
  it('an open range (no max) reads "ab …" / "at least …"; closed and single values as before', () => {
    expect(spanneText({ min: 200 })).toBe('ab 200 mm');
    expect(spanneText({ min: 10, max: 13 })).toBe('10 bis 13 mm');
    expect(spanneText({ min: 12, max: 12 })).toBe('12 mm');
    expect(spanneText(undefined)).toBe('keine Angabe');
    expect(spanneTextEn({ min: 200 })).toBe('at least 200 mm');
    expect(spanneTextEn({ min: 10, max: 13 })).toBe('10 to 13 mm');
    expect(spanneTextEn({ min: 12, max: 12 })).toBe('12 mm');
    expect(beschreibeWert({ min: 200, einheit: 'mm' })).toBe('ab 200 mm');
    expect(beschreibeWert({ min: 10, max: 13, einheit: 'mm' })).toBe('10 bis 13 mm');
  });

  it('the age calculator writes the lengths of the data (mm) in centimetres, German with a comma, English with a point', () => {
    expect(laengeCmText({ min: 200 })).toBe('ab 20 cm');
    expect(laengeCmText({ min: 95 })).toBe('ab 9,5 cm');
    expect(laengeCmText({ min: 75 })).toBe('ab 7,5 cm');
    expect(laengeCmText({ min: 80, max: 100 })).toBe('8 bis 10 cm');
    expect(laengeCmText({ min: 120, max: 120 })).toBe('12 cm');
    expect(laengeCmText(undefined)).toBe('keine Angabe');
    expect(laengeCmTextEn({ min: 200 })).toBe('at least 20 cm');
    expect(laengeCmTextEn({ min: 95 })).toBe('at least 9.5 cm');
    expect(laengeCmTextEn({ min: 75 })).toBe('at least 7.5 cm');
    expect(laengeCmTextEn({ min: 80, max: 100 })).toBe('8 to 10 cm');
    expect(laengeCmTextEn({ min: 120, max: 120 })).toBe('12 cm');
    expect(laengeCmTextEn(undefined)).toBe('not specified');
    // the real groups: no length rounded away
    for (const g of DATEN.stablaenge_nach_alter.altersgruppen) {
      expect(laengeCmText(g.laenge_mm), `${g.von} to ${g.bis}`).toBe(
        `ab ${String(g.laenge_mm.min / 10).replace('.', ',')} cm`,
      );
      expect(laengeCmTextEn(g.laenge_mm), `${g.von} to ${g.bis}`).toBe(`at least ${g.laenge_mm.min / 10} cm`);
    }
  });
});

describe('helpers', () => {
  it('counts assumptions', () => {
    expect(anteilAnnahmen([{ status: 'annahme' }, { status: 'annahme' }])).toBe('alle');
    expect(anteilAnnahmen([{ status: 'annahme' }, { status: 'quelle' }])).toBe('einige');
    expect(anteilAnnahmen([{ status: 'gemessen' }])).toBe('keine');
  });

  it('normalises sources in all supported shapes', () => {
    expect(quellenAus(null, '')).toEqual([]);
    expect(quellenAus('https://www.example.org/x')).toEqual([
      { titel: 'example.org', url: 'https://www.example.org/x' },
    ]);
    expect(quellenAus({ titel: 'DIN', url: 'javascript:alert(1)' })).toEqual([
      { titel: 'DIN', url: undefined, abgerufen: undefined },
    ]);
    expect(quellenAus([{ title: 'A', url: 'https://a.example' }, 'Buch'])).toHaveLength(2);
  });
});
