// Supervision note of the age calculator in both languages: never "Keine" / "None", from 16 on it names the published
// article for parents. Structure only, not the wording (tests/e2e/aufsicht.ts). Its label follows the group of each age
// in src/data/rechner.json: "Aufsicht (ungeprüfte Annahme)" / "Supervision (unverified assumption)" for a group that is
// an assumption, plain "Aufsicht" / "Supervision" if its note is a pointer (`aufsicht_status: "verweis"`), while the rod
// values keep the group's status (badge, provisional sentence). The data file uses only the fields of the interface
// Altersgruppe (src/lib/rechner.ts, read with the TypeScript parser), and "verweis" only for a note naming an article.
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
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

/** The badge of a group's status in each language. */
const BADGE: Record<'de' | 'en', Record<string, string>> = {
  de: { annahme: 'Annahme', quelle: 'Quelle', gemessen: 'Eigene Messung' },
  en: { annahme: 'Assumption', quelle: 'Source', gemessen: 'My own measurement' },
};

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

/** The fields and the values of `aufsicht_status` that the interface Altersgruppe in src/lib/rechner.ts declares. */
function altersgruppeSchnittstelle(): { felder: string[]; aufsichtStatus: string[] } {
  const quelle = readFileSync(new URL('../../src/lib/rechner.ts', import.meta.url), 'utf8');
  const datei = ts.createSourceFile('rechner.ts', quelle, ts.ScriptTarget.Latest);
  const schnittstelle = datei.statements.find(
    (s): s is ts.InterfaceDeclaration => ts.isInterfaceDeclaration(s) && s.name.text === 'Altersgruppe',
  );
  if (!schnittstelle) throw new Error('src/lib/rechner.ts: no interface Altersgruppe');
  const felder = schnittstelle.members.filter(ts.isPropertySignature);
  const status = felder.find((f) => f.name.getText(datei) === 'aufsicht_status')?.type;
  const typen = status && ts.isUnionTypeNode(status) ? status.types : status ? [status] : [];
  return {
    felder: felder.map((f) => f.name.getText(datei)),
    aufsichtStatus: typen.flatMap((t) =>
      ts.isLiteralTypeNode(t) && ts.isStringLiteral(t.literal) ? [t.literal.text] : [],
    ),
  };
}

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
      // The rod values follow the status alone (badge, provisional sentence), whatever aufsicht_status says.
      expect([de.annahme, en.annahme], `${alter}: assumption`).toEqual([annahme, annahme]);
      expect([de.status, en.status], `${alter}: badge`).toEqual([BADGE.de[g!.status!], BADGE.en[g!.status!]]);
      expect(de.satz, `${alter} Jahre`).toMatch(
        annahme ? /^Vorläufiger Richtwert für .* \(Annahme, nicht belegt\):/ : /^Richtwert für [^(]*:/,
      );
      expect(en.satz, `${alter} years`).toMatch(
        annahme ? /^Provisional guide value for .* \(unverified assumption\):/ : /^Guide value for [^(]*:/,
      );
    }
  });

  it('aufsicht_status "verweis" drops the assumption suffix from the label and changes nothing else', () => {
    // The fixed group BASIS, with and without the field, under each status (independent of the data file).
    for (const status of ['annahme', 'quelle', 'gemessen'] satisfies Status[]) {
      for (const sprache of ['de', 'en'] as const) {
        const fall = `${sprache}, status ${status}`;
        const ohne = ANZEIGE[sprache](BASIS.von, [{ ...BASIS, status }]);
        const mit = ANZEIGE[sprache](BASIS.von, [{ ...BASIS, status, aufsicht_status: 'verweis' }]);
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
  const schnittstelle = altersgruppeSchnittstelle();

  it('use only the fields of the interface Altersgruppe (a misspelt "aufsichtstatus" would be ignored)', () => {
    expect(schnittstelle.felder).toContain('aufsicht_status');
    for (const [i, g] of ALTERSGRUPPEN.entries()) {
      const fremd = Object.keys(g).filter((feld) => !schnittstelle.felder.includes(feld));
      expect(fremd, `group ${i} (${g.von} to ${g.bis}): fields not in the interface`).toEqual([]);
    }
  });

  it('give aufsicht_status only a value the interface declares', () => {
    expect(schnittstelle.aufsichtStatus.length, 'declared values').toBeGreaterThan(0);
    for (const [i, g] of ALTERSGRUPPEN.entries()) {
      if (!('aufsicht_status' in g)) continue;
      expect(schnittstelle.aufsichtStatus, `group ${i} (${g.von} to ${g.bis})`).toContain(g.aufsicht_status);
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
