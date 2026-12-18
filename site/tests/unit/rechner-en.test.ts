import { describe, expect, it } from 'vitest';
import daten from '../../src/data/rechner.json';
import {
  berechneLebensdauer,
  lebensdauerParameter,
  lebensdauerStandard,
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

  it('distinguishes the rule, an assumption and a source at age group boundaries', () => {
    const groups = structuredClone(data.stablaenge_nach_alter.altersgruppen);
    const first = altersAnzeigeEn(groups[0].bis, groups);
    const second = altersAnzeigeEn(groups[0].bis + 1, groups);
    expect(first.gruppeIndex).toBe(0);
    expect(second.gruppeIndex).toBe(1);
    expect(first.satz).toContain('(my rule)');
    expect(first.satz).not.toMatch(/provisional|assumption|diameter|supervis/i);
    expect(second.laenge).not.toBe(first.laenge);
    // The same group without the operator's rule for the rod length (rechner.json: laenge_status): from a source a
    // guide value, as an assumption a provisional one; the length stays.
    groups[0].laenge_status = undefined;
    groups[0].status = 'quelle';
    const supported = altersAnzeigeEn(groups[0].bis, groups);
    expect(supported.satz).toMatch(/^Guide value /);
    expect(supported.satz).not.toMatch(/Provisional|my rule/);
    expect(supported.laenge).toBe(first.laenge);
    groups[0].status = 'annahme';
    const provisional = altersAnzeigeEn(groups[0].bis, groups);
    expect(provisional.satz).toMatch(/^Provisional guide value .* \(unverified assumption\)/);
    expect(provisional.annahme).toBe(true);
  });

  it('translates the notes of the age groups in the data file, and stops on an unknown or an old one', () => {
    const notes = data.stablaenge_nach_alter.altersgruppen.map((g) => g.hinweis).filter(Boolean);
    expect(notes.length, 'notes in the data file').toBeGreaterThan(0);
    for (const note of notes) expect(hinweisEn(note), String(note)).toMatch(/^[A-Z][^äöüÄÖÜß]*\.$/);
    expect(hinweisEn(undefined)).toBe('');
    expect(hinweisEn(null)).toBe('');
    expect(() => hinweisEn('Ein neuer Hinweis.')).toThrow(/Missing English translation/);
    // the notes of the groups before 18 December 2026 are gone with them: their translations too
    for (const old of [
      'Platzhalter. Wird ersetzt, sobald ich eigene Erfahrungswerte habe.',
      'Stab mit mindestens 20 cm Gesamtlänge, geeignet für Kinder ab 5 Jahren.',
      'Stab mit mindestens 7,5 cm Gesamtlänge.',
    ])
      expect(() => hinweisEn(old), old).toThrow(/Missing English translation/);
  });
});
