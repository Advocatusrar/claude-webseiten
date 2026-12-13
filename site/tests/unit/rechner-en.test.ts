import { describe, expect, it } from 'vitest';
import daten from '../../src/data/rechner.json';
import {
  berechneLebensdauer,
  lebensdauerParameter,
  lebensdauerStandard,
  type Altersgruppe,
  type RechnerDaten,
} from '../../src/lib/rechner';
import { altersAnzeigeEn, hinweisEn, lebensdauerAnzeigeEn } from '../../src/lib/rechner-en';

const data = daten as RechnerDaten;

describe('English calculator presentation', () => {
  it('distinguishes provisional and supported life estimates without changing numerical output', () => {
    const input = lebensdauerStandard(data);
    const parameters = lebensdauerParameter(data);
    const result = berechneLebensdauer(input, parameters);
    const provisional = lebensdauerAnzeigeEn(input, result, parameters, true);
    const supported = lebensdauerAnzeigeEn(input, result, parameters, false);
    expect(provisional.satz).toContain('provisional assumptions');
    expect(supported.satz).not.toContain('provisional assumptions');
    expect(provisional.felder).toEqual(supported.felder);
    expect(Number(provisional.felder.zuege.replaceAll(',', ''))).toBeGreaterThan(0);
  });

  it('distinguishes assumption and source at age group boundaries', () => {
    const groups = structuredClone(data.stablaenge_nach_alter.altersgruppen);
    const first = altersAnzeigeEn(groups[0].bis, groups);
    const second = altersAnzeigeEn(groups[0].bis + 1, groups);
    expect(first.gruppeIndex).toBe(0);
    expect(second.gruppeIndex).toBe(1);
    expect(first.satz).toContain('Provisional guide value');
    expect(first.aufsicht).toContain('adult');
    // The same group without the operator's rule for the rod length (rechner.json: laenge_status), then from a source:
    // a guide value throughout.
    groups[0].laenge_status = undefined;
    groups[0].status = 'quelle';
    const supported = altersAnzeigeEn(groups[0].bis, groups);
    expect(supported.satz).toContain('Guide value');
    expect(supported.satz).not.toContain('Provisional');
    expect(supported.status).toBe('Source');
    expect(supported.laenge).toBe(first.laenge);
    expect(supported.durchmesser).toBe(first.durchmesser);
  });

  it('a group whose rod length is the rule: "at least 200 mm (my rule)", the diameter still an assumption, the status names both', () => {
    const group: Altersgruppe = {
      von: 5,
      bis: 8,
      laenge_mm: { min: 200 },
      durchmesser_mm: { min: 10, max: 13 },
      status: 'annahme',
      laenge_status: 'regel',
    };
    const shown = altersAnzeigeEn(6, [group]);
    expect(shown.laenge).toBe('at least 200 mm');
    expect(shown.satz).toBe(
      'Guide value for 6 years: rod length at least 200 mm (my rule). Provisional guide value for the diameter (unverified assumption): 10 to 13 mm.',
    );
    expect(shown.status).toBe('Length: my rule; diameter: assumption');
    expect(shown.annahme).toBe(true);
  });

  it('translates the notes of the age groups in the data file, and stops on an unknown one', () => {
    for (const g of data.stablaenge_nach_alter.altersgruppen)
      for (const note of [g.hinweis, g.laenge_hinweis]) {
        const en = hinweisEn(note);
        if (note) expect(en, note).toMatch(/^[A-Z][^äöüÄÖÜß]*\.$/);
        else expect(en).toBe('');
      }
    expect(hinweisEn('Stab mit mindestens 20 cm Gesamtlänge, geeignet für Kinder ab 5 Jahren.')).toBe(
      'A rod at least 20 cm long overall, suitable for children from 5 years.',
    );
    expect(() => hinweisEn('Ein neuer Hinweis.')).toThrow(/Missing English translation/);
  });
});
