import { describe, expect, it } from 'vitest';
import daten from '../../src/data/rechner.json';
import {
  berechneLebensdauer,
  lebensdauerParameter,
  lebensdauerStandard,
  type RechnerDaten,
} from '../../src/lib/rechner';
import { altersAnzeigeEn, lebensdauerAnzeigeEn } from '../../src/lib/rechner-en';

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
    groups[0].status = 'quelle';
    const supported = altersAnzeigeEn(groups[0].bis, groups);
    expect(supported.satz).toContain('Guide value');
    expect(supported.satz).not.toContain('Provisional');
    expect(supported.status).toBe('Source');
    expect(supported.laenge).toBe(first.laenge);
    expect(supported.durchmesser).toBe(first.durchmesser);
  });
});
