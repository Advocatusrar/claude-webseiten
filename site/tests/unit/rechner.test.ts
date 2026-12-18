import { describe, expect, it } from 'vitest';
import daten from '../../src/data/rechner.json';
import {
  altersAnzeige,
  altersgruppeText,
  anteilAnnahmen,
  berechneLebensdauer,
  beschreibeWert,
  findeAltersgruppe,
  gruppenImBereich,
  hoechstesAlter,
  laengeCmText,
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
import { altersAnzeigeEn, highestAge, hinweisEn, laengeCmTextEn, spanneTextEn } from '../../src/lib/rechner-en';
import {
  alleAlter,
  gruppeFuer,
  gruppenImBereich as gruppenImBereichSoll,
  gruppenName,
  satzOhneHinweis,
} from '../e2e/altersrechner';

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
    // for every age group; from 15 a harder rod is allowed too; unchanged from 18 at least 7.5 cm.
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
      'Ab diesem Alter darf es auch ein härterer Stab sein.',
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
