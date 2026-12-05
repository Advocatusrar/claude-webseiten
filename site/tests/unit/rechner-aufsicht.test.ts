// Supervision note of the age calculator in both languages: never "Keine" / "None", from 16 on it names the published
// article for parents. Structure only, not the wording (tests/e2e/aufsicht.ts).
import { describe, expect, it } from 'vitest';
import { altersAnzeige } from '../../src/lib/rechner';
import { altersAnzeigeEn, aufsichtEn } from '../../src/lib/rechner-en';
import {
  AB_ALTER_ELTERNARTIKEL,
  ALLE_ALTER,
  ALTERSGRUPPEN,
  artikelName,
  elternartikel,
  KEINE_AUFSICHT,
} from '../e2e/aufsicht';

describe('supervision note of the age calculator', () => {
  it('never says "Keine" or "None", neither in a row of the table nor for an age on the slider', () => {
    for (const [i, g] of ALTERSGRUPPEN.entries()) {
      const gruppe = `group ${i} (${g.von} to ${g.bis})`;
      expect(g.aufsicht?.trim(), gruppe).toBeTruthy();
      expect(g.aufsicht, gruppe).not.toMatch(KEINE_AUFSICHT);
      expect(aufsichtEn(g.aufsicht), gruppe).not.toMatch(KEINE_AUFSICHT);
    }
    for (const alter of ALLE_ALTER) {
      expect(altersAnzeige(alter, ALTERSGRUPPEN).aufsicht, `${alter} Jahre`).not.toMatch(KEINE_AUFSICHT);
      expect(altersAnzeigeEn(alter, ALTERSGRUPPEN).aufsicht, `${alter} years`).not.toMatch(KEINE_AUFSICHT);
    }
  });

  it(`names the published article for parents from age ${AB_ALTER_ELTERNARTIKEL} on, in German and English`, () => {
    const de = elternartikel('de');
    const en = elternartikel('en');
    expect(de?.entwurf, 'German article for parents published').toBe(false);
    expect(en?.entwurf, 'English article for parents published').toBe(false);
    const name = { de: artikelName(de!), en: artikelName(en!) };
    const ab = ALLE_ALTER.filter((alter) => alter >= AB_ALTER_ELTERNARTIKEL);
    expect(ab.length).toBeGreaterThan(0);
    for (const alter of ab) {
      const textEn = altersAnzeigeEn(alter, ALTERSGRUPPEN).aufsicht;
      expect(altersAnzeige(alter, ALTERSGRUPPEN).aufsicht, `${alter} Jahre`).toContain(name.de);
      expect(textEn, `${alter} years`).toContain(name.en);
      expect(textEn, `${alter} years: German title on the English page`).not.toContain(name.de);
    }
  });
});
