// Supervision note of the age calculator in both languages: never "Keine" / "None", from 16 on it names the published
// article for parents. Structure only, not the wording (tests/e2e/aufsicht.ts). Its label: from 16 on the note is a
// pointer (`aufsicht_status: "verweis"` in src/data/rechner.json), so the line is "Aufsicht" / "Supervision" without
// "(ungeprüfte Annahme)", while the rod values of the group stay assumptions (status, provisional sentence).
import { describe, expect, it } from 'vitest';
import { altersAnzeige, type Altersgruppe, type Status } from '../../src/lib/rechner';
import { altersAnzeigeEn, aufsichtEn } from '../../src/lib/rechner-en';
import {
  AB_ALTER_ELTERNARTIKEL,
  ALLE_ALTER,
  ALTERSGRUPPEN,
  artikelName,
  elternartikel,
  KEINE_AUFSICHT,
} from '../e2e/aufsicht';

/** The label of the supervision line (`aufsichtTitel`): plain, or marked as an unchecked assumption. */
const TITEL = {
  de: { schlicht: 'Aufsicht', annahme: 'Aufsicht (ungeprüfte Annahme)' },
  en: { schlicht: 'Supervision', annahme: 'Supervision (unverified assumption)' },
} as const;

/** The result of the age calculator in each language, as the server render, the script and the announcement use it. */
const ANZEIGE = { de: altersAnzeige, en: altersAnzeigeEn } as const;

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

  it(`labels the supervision line as an assumption only below ${AB_ALTER_ELTERNARTIKEL}; the values stay provisional`, () => {
    const ab = ALLE_ALTER.filter((alter) => alter >= AB_ALTER_ELTERNARTIKEL);
    expect(ab.length).toBeGreaterThan(0);
    expect(ALLE_ALTER.length).toBeGreaterThan(ab.length);
    for (const alter of ALLE_ALTER) {
      const de = altersAnzeige(alter, ALTERSGRUPPEN);
      const en = altersAnzeigeEn(alter, ALTERSGRUPPEN);
      const art = alter >= AB_ALTER_ELTERNARTIKEL ? 'schlicht' : 'annahme';
      expect(de.aufsichtTitel, `${alter} Jahre`).toBe(TITEL.de[art]);
      expect(en.aufsichtTitel, `${alter} years`).toBe(TITEL.en[art]);
      if (alter < AB_ALTER_ELTERNARTIKEL) continue;
      // Only the label changes: the rod values stay an assumption (badge "Annahme", provisional sentence).
      expect([de.annahme, en.annahme], `${alter}: assumption`).toEqual([true, true]);
      expect([de.status, en.status], `${alter}: badge`).toEqual(['Annahme', 'Assumption']);
      expect(de.satz, `${alter} Jahre`).toMatch(/^Vorläufiger Richtwert für .* \(Annahme, nicht belegt\):/);
      expect(en.satz, `${alter} years`).toMatch(/^Provisional guide value for .* \(unverified assumption\):/);
    }
  });

  it('aufsicht_status "verweis" drops the assumption suffix from the label and changes nothing else', () => {
    // Any group of the data file, with and without the field, under each status (independent of the data as it is).
    const basis: Altersgruppe = { ...ALTERSGRUPPEN[0], aufsicht_status: undefined };
    for (const status of ['annahme', 'quelle', 'gemessen'] satisfies Status[]) {
      for (const sprache of ['de', 'en'] as const) {
        const fall = `${sprache}, status ${status}`;
        const ohne = ANZEIGE[sprache](basis.von, [{ ...basis, status }]);
        const mit = ANZEIGE[sprache](basis.von, [{ ...basis, status, aufsicht_status: 'verweis' }]);
        expect(ohne.aufsichtTitel, `${fall}, without`).toBe(
          TITEL[sprache][status === 'annahme' ? 'annahme' : 'schlicht'],
        );
        expect(mit.aufsichtTitel, `${fall}, verweis`).toBe(TITEL[sprache].schlicht);
        expect({ ...mit, aufsichtTitel: '' }, fall).toEqual({ ...ohne, aufsichtTitel: '' });
      }
    }
  });
});
