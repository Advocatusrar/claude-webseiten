import { describe, expect, it } from 'vitest';
import {
  datumDeutsch,
  datumEnglisch,
  datumIso,
  datumText,
  mitEinheit,
  zahl,
  zahlEingabe,
  zahlFlexibel,
} from '../../src/lib/format';

describe('format', () => {
  it('formats dates in German without time zone shifts', () => {
    expect(datumDeutsch('2026-10-22')).toBe('22. Oktober 2026');
    expect(datumDeutsch(new Date('2026-01-01'))).toBe('1. Januar 2026');
    expect(datumIso(new Date('2026-10-22'))).toBe('2026-10-22');
  });

  it('formats numbers in German', () => {
    expect(zahl(1234.5, 1)).toBe('1.234,5');
    expect(zahl(8.24, 1)).toBe('8,2');
    expect(zahlFlexibel(6)).toBe('6');
    expect(zahlFlexibel(6.4)).toBe('6,4');
    expect(zahlEingabe(7.5)).toBe('7,5');
    expect(mitEinheit(7.5, 'mm')).toBe('7,5 mm');
    expect(mitEinheit(5)).toBe('5');
  });
});

// British date on English pages: "30 November 2026" (docs/spec-englisch.md, item 1): day without
// leading zero or ordinal, month written out, no comma, no shift by time zone.
describe('English date', () => {
  it.each([
    ['2026-11-30', '30 November 2026'],
    ['2026-01-01', '1 January 2026'],
    ['2026-03-09', '9 March 2026'],
    ['2026-05-31', '31 May 2026'],
    ['2026-12-31', '31 December 2026'],
    ['2028-02-29', '29 February 2028'],
  ])('writes %s as %j', (iso, erwartet) => {
    expect(datumEnglisch(iso)).toBe(erwartet);
    expect(datumEnglisch(new Date(iso))).toBe(erwartet);
  });

  it('keeps the day of a frontmatter date (UTC midnight) and of the last second of a UTC day', () => {
    expect(datumEnglisch(new Date('2026-11-30T00:00:00Z'))).toBe('30 November 2026');
    expect(datumEnglisch(new Date('2026-11-30T23:59:59Z'))).toBe('30 November 2026');
    expect(datumEnglisch('2026-11-30T23:59:59+00:00')).toBe('30 November 2026');
  });

  it('has the form "D Month YYYY" for every month', () => {
    for (let monat = 1; monat <= 12; monat++) {
      const iso = `2026-${String(monat).padStart(2, '0')}-05`;
      expect(datumEnglisch(iso), iso).toMatch(
        /^5 (January|February|March|April|May|June|July|August|September|October|November|December) 2026$/,
      );
    }
  });
});

describe('date in the language of the page', () => {
  it('is British English on English pages and German on German ones', () => {
    expect(datumText('2026-11-30', 'en')).toBe('30 November 2026');
    expect(datumText('2026-11-30', 'de')).toBe('30. November 2026');
    expect(datumText(new Date('2026-03-01'), 'en')).toBe('1 March 2026');
    expect(datumText(new Date('2026-03-01'), 'de')).toBe('1. März 2026');
  });

  it('gives the same text as datumEnglisch and datumDeutsch', () => {
    for (const iso of ['2026-01-01', '2026-10-22', '2026-11-30']) {
      expect(datumText(iso, 'en'), iso).toBe(datumEnglisch(iso));
      expect(datumText(iso, 'de'), iso).toBe(datumDeutsch(iso));
    }
  });
});
