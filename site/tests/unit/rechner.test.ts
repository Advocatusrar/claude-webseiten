import { describe, expect, it } from 'vitest';
import daten from '../../src/data/rechner.json';
import {
  altersAnzeige,
  anteilAnnahmen,
  berechneLebensdauer,
  beschreibeWert,
  findeAltersgruppe,
  lebensdauerAnzeige,
  lebensdauerParameter,
  lebensdauerStandard,
  quellenAus,
  spanneText,
  WOCHEN_PRO_JAHR,
  type Altersgruppe,
  type LebensdauerParameter,
  type RechnerDaten,
} from '../../src/lib/rechner';
import { altersAnzeigeEn, spanneTextEn } from '../../src/lib/rechner-en';

const DATEN = daten as RechnerDaten;

// Fixed parameters, independent of the (still preliminary) values in rechner.json.
const P: LebensdauerParameter = {
  dichte_g_cm3: 6,
  abtrag_mg_pro_zug: 5,
  rest_durchmesser_mm: 3,
  griff_laenge_mm: 25,
};

describe('berechneLebensdauer', () => {
  it('follows the documented formula step by step', () => {
    const e = { laenge_mm: 100, durchmesser_mm: 10, zuege_pro_zuendung: 5, zuendungen_pro_woche: 3 };
    const erg = berechneLebensdauer(e, P);
    const volumen = (Math.PI / 4) * (10 ** 2 - 3 ** 2) * 75; // mm³
    const masse = volumen * 6; // mm³ * g/cm³ = mg
    expect(erg.nutzbar).toBe(true);
    expect(erg.nutzbareLaenge_mm).toBe(75);
    expect(erg.volumen_mm3).toBeCloseTo(volumen, 6);
    expect(erg.masse_mg).toBeCloseTo(masse, 6);
    expect(erg.zuege).toBeCloseTo(masse / 5, 6);
    expect(erg.zuendungen).toBeCloseTo(masse / 5 / 5, 6);
    expect(erg.wochen).toBeCloseTo(masse / 5 / 5 / 3, 6);
    expect(erg.jahre).toBeCloseTo(erg.wochen / WOCHEN_PRO_JAHR, 9);
  });

  it('converts units correctly: 1 cm³ of a rod with density 1 weighs 1000 mg', () => {
    // d chosen so that pi/4 * d² * L = 1000 mm³ with L = 10 mm usable length
    const d = Math.sqrt(1000 / 10 / (Math.PI / 4));
    const erg = berechneLebensdauer(
      { laenge_mm: 10, durchmesser_mm: d, zuege_pro_zuendung: 1, zuendungen_pro_woche: 1 },
      { dichte_g_cm3: 1, abtrag_mg_pro_zug: 1, rest_durchmesser_mm: 0, griff_laenge_mm: 0 },
    );
    expect(erg.masse_mg).toBeCloseTo(1000, 6);
    expect(erg.zuege).toBeCloseTo(1000, 6);
  });

  it('doubles the strikes when the usable length doubles', () => {
    const a = berechneLebensdauer(
      { laenge_mm: 75, durchmesser_mm: 10, zuege_pro_zuendung: 5, zuendungen_pro_woche: 3 },
      P,
    );
    const b = berechneLebensdauer(
      { laenge_mm: 125, durchmesser_mm: 10, zuege_pro_zuendung: 5, zuendungen_pro_woche: 3 },
      P,
    );
    expect(b.zuege / a.zuege).toBeCloseTo(2, 9);
  });

  it.each([
    ['rod not longer than the grip', { laenge_mm: 25, durchmesser_mm: 10 }, 'laenge'],
    ['rod shorter than the grip', { laenge_mm: 10, durchmesser_mm: 10 }, 'laenge'],
    ['diameter equal to the rest diameter', { laenge_mm: 100, durchmesser_mm: 3 }, 'durchmesser'],
    ['diameter below the rest diameter', { laenge_mm: 100, durchmesser_mm: 2 }, 'durchmesser'],
  ] as const)('returns 0 with a reason for %s', (_, masse, grund) => {
    const erg = berechneLebensdauer({ ...masse, zuege_pro_zuendung: 5, zuendungen_pro_woche: 3 }, P);
    expect(erg.nutzbar).toBe(false);
    expect(erg.grund).toBe(grund);
    expect(erg.zuege).toBe(0);
    expect(erg.jahre).toBe(0);
  });

  it('never returns NaN or Infinity for invalid input', () => {
    const erg = berechneLebensdauer(
      { laenge_mm: 100, durchmesser_mm: 10, zuege_pro_zuendung: 0, zuendungen_pro_woche: 0 },
      { ...P, abtrag_mg_pro_zug: 0 },
    );
    expect(erg.grund).toBe('eingabe');
    for (const wert of Object.values(erg)) {
      if (typeof wert === 'number') expect(Number.isFinite(wert)).toBe(true);
    }
  });

  it('stays finite over the whole slider range', () => {
    const r = DATEN.lebensdauer.regler;
    const p = lebensdauerParameter(DATEN);
    for (const laenge_mm of [r.laenge_mm.min, r.laenge_mm.max]) {
      for (const durchmesser_mm of [r.durchmesser_mm.min, r.durchmesser_mm.max]) {
        for (const zuege_pro_zuendung of [r.zuege_pro_zuendung.min, r.zuege_pro_zuendung.max]) {
          for (const zuendungen_pro_woche of [r.zuendungen_pro_woche.min, r.zuendungen_pro_woche.max]) {
            const erg = berechneLebensdauer({ laenge_mm, durchmesser_mm, zuege_pro_zuendung, zuendungen_pro_woche }, p);
            const anzeige = lebensdauerAnzeige(
              { laenge_mm, durchmesser_mm, zuege_pro_zuendung, zuendungen_pro_woche },
              erg,
              p,
            );
            expect(anzeige.satz).not.toMatch(/NaN|undefined|Infinity/);
          }
        }
      }
    }
  });
});

describe('lebensdauerAnzeige', () => {
  it('formats German numbers and marks preliminary assumptions', () => {
    const e = { laenge_mm: 100, durchmesser_mm: 10, zuege_pro_zuendung: 5, zuendungen_pro_woche: 3 };
    const anzeige = lebensdauerAnzeige(e, berechneLebensdauer(e, P), P, { annahmen: true });
    // 6432 strikes -> rounded to tens, German thousands separator
    expect(anzeige.felder.zuege).toBe('6.430');
    expect(anzeige.felder.jahre).toBe('8,2');
    expect(anzeige.satz).toMatch(/^Mit den vorläufigen Annahmen/);
  });

  it('explains why the result is 0', () => {
    const e = { laenge_mm: 20, durchmesser_mm: 10, zuege_pro_zuendung: 5, zuendungen_pro_woche: 3 };
    const anzeige = lebensdauerAnzeige(e, berechneLebensdauer(e, P), P);
    expect(anzeige.satz).toContain('im Griff stecken');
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

  it('assigns every age on the slider to exactly one group', () => {
    const { regler, altersgruppen } = DATEN.stablaenge_nach_alter;
    for (let alter = regler.alter.min; alter <= regler.alter.max; alter += regler.alter.step) {
      const treffer = altersgruppen.filter((g) => alter >= g.von && alter <= g.bis);
      expect(treffer, `Alter ${alter}`).toHaveLength(1);
    }
  });

  it('has min <= max in every closed range; open ("ab") only the rod length of the operator rule', () => {
    for (const g of DATEN.stablaenge_nach_alter.altersgruppen) {
      const gruppe = `${g.von} to ${g.bis}`;
      if (g.laenge_mm.max === undefined) expect(g.laenge_status, `${gruppe}: open length`).toBe('regel');
      else expect(g.laenge_mm.min, gruppe).toBeLessThanOrEqual(g.laenge_mm.max);
      expect(g.durchmesser_mm.max, `${gruppe}: diameter range closed`).toBeDefined();
      expect(g.durchmesser_mm.min, gruppe).toBeLessThanOrEqual(g.durchmesser_mm.max!);
    }
  });

  it('gives every group the operator rule as rod length: from 200 mm up to 15 years, from 75 mm from 16; status "regel"', () => {
    // Operator's decisions of 13 December 2026: a rod of at least 20 cm overall length suits children from age 5; from
    // age 16 at least 7.5 cm. No upper limit. The group's own status stays for the diameter (and the supervision label).
    const gruppen = DATEN.stablaenge_nach_alter.altersgruppen;
    expect(gruppen.map((g) => g.laenge_status)).toEqual(gruppen.map(() => 'regel'));
    expect(gruppen.map((g) => [g.von, g.bis, g.laenge_mm])).toEqual(
      gruppen.map((g) => [g.von, g.bis, { min: g.bis <= 15 ? 200 : 75 }]),
    );
    expect(Math.min(...gruppen.map((g) => g.von))).toBe(5);
    expect(gruppen.filter((g) => g.laenge_mm.min === 75).map((g) => g.von)).toEqual([16]);
    for (const g of gruppen)
      expect(g.laenge_hinweis, `${g.von} to ${g.bis}`).toMatch(
        g.bis <= 15 ? /mindestens 20 cm Gesamtlänge.*ab 5 Jahren/ : /mindestens 7,5 cm Gesamtlänge/,
      );
    // the status of the diameter stays the group's own: today an assumption everywhere
    expect(gruppen.map((g) => g.status)).toEqual(gruppen.map(() => 'annahme'));
  });

  it('only uses known status values', () => {
    const alle = [...Object.values(DATEN.lebensdauer.parameter), ...DATEN.stablaenge_nach_alter.altersgruppen];
    for (const e of alle) expect(['annahme', 'quelle', 'gemessen']).toContain(e.status);
    // "regel" only for the rod length of an age group, never as the status of a group or a parameter
    for (const g of DATEN.stablaenge_nach_alter.altersgruppen)
      if (g.laenge_status !== undefined) expect(['regel']).toContain(g.laenge_status);
  });

  it('produces a usable default result', () => {
    const erg = berechneLebensdauer(lebensdauerStandard(DATEN), lebensdauerParameter(DATEN));
    expect(erg.nutzbar).toBe(true);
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

  it('never presents an assumption as a recommendation', () => {
    for (const g of gruppen.filter((x) => x.status === 'annahme')) {
      const anzeige = altersAnzeige(g.von, gruppen);
      expect(anzeige.annahme).toBe(true);
      expect(anzeige.satz).toMatch(/Annahme/);
      expect(anzeige.satz).not.toMatch(/empfehl/i);
    }
  });

  it('handles an age outside all groups', () => {
    const anzeige = altersAnzeige(200, gruppen);
    expect(anzeige.gruppeIndex).toBe(-1);
    expect(anzeige.satz).toContain('noch kein Richtwert');
  });

  it('a group whose rod length is the rule: "ab 200 mm (meine Regel)", the diameter still an assumption, the badge names both', () => {
    // A fixed group, not the data file.
    const g: Altersgruppe = {
      von: 5,
      bis: 8,
      laenge_mm: { min: 200 },
      durchmesser_mm: { min: 10, max: 13 },
      status: 'annahme',
      laenge_status: 'regel',
    };
    const anzeige = altersAnzeige(6, [g]);
    expect(anzeige.laenge).toBe('ab 200 mm');
    expect(anzeige.durchmesser).toBe('10 bis 13 mm');
    expect(anzeige.satz).toBe(
      'Richtwert für 6 Jahre: Stablänge ab 200 mm (meine Regel). Vorläufiger Richtwert für den Durchmesser (Annahme, nicht belegt): 10 bis 13 mm.',
    );
    expect(anzeige.status).toBe('Länge: Meine Regel; Durchmesser: Annahme');
    expect(anzeige.annahme).toBe(true);
    // without the rule the same group is an assumption throughout
    const ohne = altersAnzeige(6, [{ ...g, laenge_status: undefined, laenge_mm: { min: 80, max: 100 } }]);
    expect(ohne.satz).toMatch(/^Vorläufiger Richtwert für 6 Jahre \(Annahme, nicht belegt\): Stablänge 80 bis 100 mm/);
    expect(ohne.status).toBe('Annahme');
  });

  // The diameter of a rule group follows the group's own status: provisional only as an assumption, otherwise a plain
  // guide value; without a status the badge says so for the diameter ("Ohne Angabe" / "not specified").
  it.each([
    ['annahme', true, 'Vorläufiger Richtwert für den Durchmesser (Annahme, nicht belegt)', 'Annahme'],
    ['quelle', false, 'Richtwert für den Durchmesser', 'Quelle'],
    ['gemessen', false, 'Richtwert für den Durchmesser', 'Eigene Messung'],
    [undefined, false, 'Richtwert für den Durchmesser', 'Ohne Angabe'],
  ] as const)(
    'a rule group with diameter status %s: the diameter sentence follows that status (de)',
    (status, annahme, satz, badge) => {
      const g: Altersgruppe = {
        von: 5,
        bis: 8,
        laenge_mm: { min: 200 },
        durchmesser_mm: { min: 10, max: 13 },
        status,
        laenge_status: 'regel',
      };
      const anzeige = altersAnzeige(6, [g]);
      expect(anzeige.satz).toBe(`Richtwert für 6 Jahre: Stablänge ab 200 mm (meine Regel). ${satz}: 10 bis 13 mm.`);
      expect(anzeige.status).toBe(`Länge: Meine Regel; Durchmesser: ${badge}`);
      expect(anzeige.annahme).toBe(annahme);
      if (!annahme) expect(anzeige.satz).not.toMatch(/Annahme|Vorläufig|nicht belegt/);
    },
  );

  it.each([
    ['annahme', true, 'Provisional guide value for the diameter (unverified assumption)', 'assumption'],
    ['quelle', false, 'Guide value for the diameter', 'source'],
    ['gemessen', false, 'Guide value for the diameter', 'my own measurement'],
    [undefined, false, 'Guide value for the diameter', 'not specified'],
  ] as const)(
    'a rule group with diameter status %s: the diameter sentence follows that status (en)',
    (status, annahme, satz, badge) => {
      const g: Altersgruppe = {
        von: 5,
        bis: 8,
        laenge_mm: { min: 200 },
        durchmesser_mm: { min: 10, max: 13 },
        status,
        laenge_status: 'regel',
      };
      const anzeige = altersAnzeigeEn(6, [g]);
      expect(anzeige.satz).toBe(`Guide value for 6 years: rod length at least 200 mm (my rule). ${satz}: 10 to 13 mm.`);
      expect(anzeige.status).toBe(`Length: my rule; diameter: ${badge}`);
      expect(anzeige.annahme).toBe(annahme);
      if (!annahme) expect(anzeige.satz).not.toMatch(/assumption|provisional|unverified/i);
      // without the rule, a group without status is "Not specified" as a whole
      if (status === undefined)
        expect(altersAnzeigeEn(6, [{ ...g, laenge_status: undefined, laenge_mm: { min: 80, max: 100 } }]).status).toBe(
          'Not specified',
        );
    },
  );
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
