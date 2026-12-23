import { describe, expect, it } from 'vitest';
import daten from '../../src/data/rechner.json';
import {
  berechneLebensdauer,
  lebensdauerAnzeige,
  lebensdauerParameter,
  lebensdauerStandard,
  type RechnerDaten,
} from '../../src/lib/rechner';
import { altersAnzeigeEn, hinweisEn, lebensdauerAnzeigeEn } from '../../src/lib/rechner-en';

const data = daten as RechnerDaten;

describe('English calculator presentation', () => {
  it('presents the lifetime as a range in English, from the same calculation, without provisional assumptions any more', () => {
    // Since 22 December 2026 the wear per strike comes from a source (a range), density and rest diameter are
    // assumptions named once in the note "Rough estimate"; the sentence does not speak of assumptions.
    const input = lebensdauerStandard(data);
    const parameters = lebensdauerParameter(data);
    const result = berechneLebensdauer(input, parameters);
    const english = lebensdauerAnzeigeEn(input, result, parameters);
    expect(english.satz).toBe('The rod will last for about 1,700 to 4,300 strikes, or 2 to 5.5 years with your use.');
    expect(english.satz).not.toMatch(/provisional|assum/i);
    expect(Object.keys(english.felder).sort()).toEqual(['dauer', 'masse_g', 'volumen_cm3', 'zuege', 'zuendungen']);
    expect(english.felder.zuendungen).toBe('340 to 860');
    // the same numbers as the German presentation (all cases: rechner.test.ts)
    const german = lebensdauerAnzeige(input, result, parameters);
    const numbers = (t: string, sep: RegExp) => (t.match(/\d[\d.,]*/g) ?? []).map((n) => n.replace(sep, ''));
    for (const field of Object.keys(german.felder) as (keyof typeof german.felder)[])
      expect(numbers(english.felder[field], /,/g), field).toEqual(
        numbers(german.felder[field], /\./g).map((n) => n.replace(',', '.')),
      );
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
    // The note of 15 to 17 is the operator's assessment since 23 December 2026, in English "In my assessment" as in the
    // set finder ("Hard ferro rod (my assessment)"), written out.
    expect(hinweisEn('Nach meiner Einschätzung darf es ab diesem Alter auch ein härterer Stab sein.')).toBe(
      'In my assessment, a harder rod is also allowed from this age.',
    );
    // the notes of the groups before 18 December 2026 are gone with them: their translations too; and the note of
    // 15 to 17 without "Nach meiner Einschätzung" (until 23 December 2026)
    for (const old of [
      'Platzhalter. Wird ersetzt, sobald ich eigene Erfahrungswerte habe.',
      'Stab mit mindestens 20 cm Gesamtlänge, geeignet für Kinder ab 5 Jahren.',
      'Stab mit mindestens 7,5 cm Gesamtlänge.',
      'Ab diesem Alter darf es auch ein härterer Stab sein.',
    ])
      expect(() => hinweisEn(old), old).toThrow(/Missing English translation/);
  });
});
