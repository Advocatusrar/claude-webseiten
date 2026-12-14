// Supervision note of the age calculator in both languages: never "Keine" / "None", from 16 on it names the published
// article for parents. Structure only, not the wording (tests/e2e/aufsicht.ts). Its label follows the group of each age
// in src/data/rechner.json: "Aufsicht (ungeprüfte Annahme)" / "Supervision (unverified assumption)" for a group that is
// an assumption, plain "Aufsicht" / "Supervision" if its note is a pointer (`aufsicht_status: "verweis"`), while the rod
// values keep the group's status (badge, provisional sentence; "Ohne Angabe" / "Not specified" without status). A group
// whose rod length is the operator's rule (`laenge_status: "regel"`, operator's decision of 13 December 2026: from
// 200 mm for 5 to 15 years) shows the length as "meine Regel" / "my rule" and keeps the status for the diameter; the
// supervision label follows the status as for any group.
// The interface Altersgruppe (src/lib/rechner.ts) is loose on purpose, so the data file may add any field; but a
// field named like a supervision field must be exactly "aufsicht" or "aufsicht_status", the latter with a value the
// interface declares, and "verweis" only for a note naming an article.
import { describe, expect, expectTypeOf, it } from 'vitest';
import { altersAnzeige, type Altersgruppe, type Status } from '../../src/lib/rechner';
import { altersAnzeigeEn, aufsichtEn } from '../../src/lib/rechner-en';
import { veroeffentlichte } from '../e2e/artikelquellen';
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

/** The badge of a group's status in each language; the key '' is a group without status. */
const BADGE: Record<'de' | 'en', Record<string, string>> = {
  de: { annahme: 'Annahme', quelle: 'Quelle', gemessen: 'Eigene Messung', '': 'Ohne Angabe' },
  en: { annahme: 'Assumption', quelle: 'Source', gemessen: 'My own measurement', '': 'Not specified' },
};

/** The badge expected for a status (none, null or empty: "Ohne Angabe" / "Not specified"). */
const badge = (sprache: 'de' | 'en', status: Status | null | undefined) => BADGE[sprache][status ?? ''];

/**
 * The badge of a group whose rod length is the operator's rule (`laenge_status: "regel"`): the rule for the length, the
 * group's status for the diameter. Without the rule the badge of the status alone.
 */
const gruppenBadge = (sprache: 'de' | 'en', g: Pick<Altersgruppe, 'status' | 'laenge_status'>) =>
  g.laenge_status !== 'regel'
    ? badge(sprache, g.status)
    : sprache === 'de'
      ? `Länge: Meine Regel; Durchmesser: ${badge('de', g.status)}`
      : `Length: my rule; diameter: ${badge('en', g.status).toLowerCase()}`;

/** The result of the age calculator in each language, as the server render, the script and the announcement use it. */
const ANZEIGE = { de: altersAnzeige, en: altersAnzeigeEn } as const;

/**
 * A fixed group for the rule, independent of the data file. Without a supervision text: aufsichtEn translates only the
 * texts of the data file, and the text plays no part in the label.
 */
const BASIS: Altersgruppe = {
  von: 9,
  bis: 12,
  laenge_mm: { min: 100, max: 125 },
  durchmesser_mm: { min: 10, max: 13 },
};

/** The group of an age in the data file, found here rather than by the code under test. */
const gruppeFuer = (alter: number) => ALTERSGRUPPEN.find((g) => alter >= g.von && alter <= g.bis);

/** The supervision fields of an age group; any other field named like them would be ignored by the code. */
const AUFSICHT_FELDER = ['aufsicht', 'aufsicht_status'];

/** The values of `aufsicht_status` that the interface Altersgruppe declares (the typecheck keeps the list complete). */
const AUFSICHT_STATUS = ['verweis'] as const satisfies readonly NonNullable<Altersgruppe['aufsicht_status']>[];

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

  it('labels the supervision line of each age as an assumption unless its group has "verweis"; values keep status', () => {
    for (const alter of ALLE_ALTER) {
      const g = gruppeFuer(alter);
      expect(g, `${alter}: group`).toBeDefined();
      const annahme = g!.status === 'annahme';
      const art = annahme && g!.aufsicht_status !== 'verweis' ? 'annahme' : 'schlicht';
      const de = altersAnzeige(alter, ALTERSGRUPPEN);
      const en = altersAnzeigeEn(alter, ALTERSGRUPPEN);
      expect(de.aufsichtTitel, `${alter} Jahre`).toBe(TITEL.de[art]);
      expect(en.aufsichtTitel, `${alter} years`).toBe(TITEL.en[art]);
      // The rod values follow the status alone (badge, provisional sentence), whatever aufsicht_status says; a rod
      // length of the operator's rule (laenge_status "regel") is a guide value, the diameter keeps the status.
      expect([de.annahme, en.annahme], `${alter}: assumption`).toEqual([annahme, annahme]);
      expect([de.status, en.status], `${alter}: badge`).toEqual([gruppenBadge('de', g!), gruppenBadge('en', g!)]);
      if (g!.laenge_status === 'regel') {
        expect(de.satz, `${alter} Jahre`).toMatch(
          annahme
            ? /^Richtwert für [^(]*: Stablänge ab [^(]* \(meine Regel\)\. Vorläufiger Richtwert für den Durchmesser \(Annahme, nicht belegt\):/
            : /^Richtwert für [^(]*: Stablänge ab [^(]* \(meine Regel\)\. Richtwert für den Durchmesser: [^(]*\.$/,
        );
        expect(en.satz, `${alter} years`).toMatch(
          annahme
            ? /^Guide value for [^(]*: rod length at least [^(]* \(my rule\)\. Provisional guide value for the diameter \(unverified assumption\):/
            : /^Guide value for [^(]*: rod length at least [^(]* \(my rule\)\. Guide value for the diameter: [^(]*\.$/,
        );
      } else {
        expect(de.satz, `${alter} Jahre`).toMatch(
          annahme ? /^Vorläufiger Richtwert für .* \(Annahme, nicht belegt\):/ : /^Richtwert für [^(]*:/,
        );
        expect(en.satz, `${alter} years`).toMatch(
          annahme ? /^Provisional guide value for .* \(unverified assumption\):/ : /^Guide value for [^(]*:/,
        );
      }
    }
  });

  it('aufsicht_status "verweis" drops the assumption suffix from the label and changes nothing else', () => {
    // The fixed group BASIS, with and without the field, under each status and without one (not the data file), and
    // with the rod length of the operator's rule (from 200 mm) under each status and without one ("diameter: not
    // specified").
    const faelle = [
      ...(['annahme', 'quelle', 'gemessen', undefined] satisfies (Status | undefined)[]).map((status) => ({
        status,
        regel: false,
      })),
      ...(['annahme', 'quelle', 'gemessen', undefined] satisfies (Status | undefined)[]).map((status) => ({
        status,
        regel: true,
      })),
    ];
    for (const { status, regel } of faelle) {
      const basis: Altersgruppe = regel ? { ...BASIS, laenge_mm: { min: 200 }, laenge_status: 'regel' } : BASIS;
      for (const sprache of ['de', 'en'] as const) {
        const fall = `${sprache}, status ${status}${regel ? ', length by rule' : ''}`;
        const ohne = ANZEIGE[sprache](basis.von, [{ ...basis, status }]);
        const mit = ANZEIGE[sprache](basis.von, [{ ...basis, status, aufsicht_status: 'verweis' }]);
        expect(ohne.status, `${fall}: badge`).toBe(
          gruppenBadge(sprache, { status, laenge_status: basis.laenge_status }),
        );
        expect(ohne.aufsichtTitel, `${fall}, without`).toBe(
          TITEL[sprache][status === 'annahme' ? 'annahme' : 'schlicht'],
        );
        expect(mit.aufsichtTitel, `${fall}, verweis`).toBe(TITEL[sprache].schlicht);
        expect({ ...mit, aufsichtTitel: '' }, fall).toEqual({ ...ohne, aufsichtTitel: '' });
      }
    }
  });
});

describe('age groups of src/data/rechner.json', () => {
  it('name supervision fields only "aufsicht" or "aufsicht_status" (the code ignores "aufsichtstatus")', () => {
    for (const [i, g] of ALTERSGRUPPEN.entries()) {
      const falsch = Object.keys(g).filter((feld) => /^aufsicht/i.test(feld) && !AUFSICHT_FELDER.includes(feld));
      expect(falsch, `group ${i} (${g.von} to ${g.bis}): misspelt supervision fields`).toEqual([]);
    }
  });

  it('give aufsicht_status only a value the interface declares', () => {
    // Fails the typecheck if the interface declares a value that AUFSICHT_STATUS lacks.
    expectTypeOf<Exclude<NonNullable<Altersgruppe['aufsicht_status']>, (typeof AUFSICHT_STATUS)[number]>>().toBeNever();
    for (const [i, g] of ALTERSGRUPPEN.entries()) {
      if (!('aufsicht_status' in g)) continue;
      expect(AUFSICHT_STATUS, `group ${i} (${g.von} to ${g.bis})`).toContain(g.aufsicht_status);
    }
  });

  it('mark as "verweis" only a note that names a published article, in German and in its English translation', () => {
    const de = veroeffentlichte('de');
    const en = veroeffentlichte('en');
    for (const [i, g] of ALTERSGRUPPEN.entries()) {
      if (g.aufsicht_status !== 'verweis') continue;
      const gruppe = `group ${i} (${g.von} to ${g.bis})`;
      const genannt = de.filter((a) => g.aufsicht?.includes(artikelName(a)));
      expect(
        genannt.map((a) => a.id),
        `${gruppe}: German articles named`,
      ).not.toEqual([]);
      const textEn = aufsichtEn(g.aufsicht);
      const uebersetzt = en.filter(
        (e) => genannt.some((a) => a.id === String(e.daten.original).trim()) && textEn.includes(artikelName(e)),
      );
      expect(
        uebersetzt.map((e) => e.id),
        `${gruppe}: English translation of a named article named`,
      ).not.toEqual([]);
    }
  });
});
