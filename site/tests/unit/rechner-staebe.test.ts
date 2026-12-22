// The measured rods the lifetime calculator offers under „Welcher Stab?“ / "Which rod?" (src/lib/rechner-staebe.ts,
// operator's decision of 22 December 2026, .claude/rules/rechner.md): every rod of src/content/produkte/stab-*.json with
// a measured usable rod length and diameter, both exactly as measured (12.79 mm, 11.7 cm, not rounded to a slider
// step), sorted by name, the English page with the English names. Each has a line with the usable handle length and the
// paracord extension at the rod, all from the product data: „kein Schnurloch“ / "no cord hole" instead of 0 cm for a
// rod without a hole (Silent Bushcraft), a range where the extension varies (Newaner: 6 to 7 cm). Nothing of it is
// fixed in the code: changed product data change the list. How the page uses the list: rechner-seite.test.ts and
// tests/e2e/rechner.spec.ts.
import { describe, expect, it } from 'vitest';
import { rechnerStaebe } from '../../src/lib/rechner-staebe';
import type { Sprache } from '../../src/lib/sprache';
import { produkteAusDateien, type Produkt } from './produktquellen';

/** The rods of the product files, written out: file, usable rod length (cm), diameter (mm), line DE and EN. */
const ERWARTET: [string, number, number, string, string][] = [
  [
    'stab-bushmen-hardy-xl',
    6,
    9.92,
    'Nutzbare Grifflänge 4 cm, Paracordverlängerung am Stab 6,5 cm',
    'Usable handle length 4 cm, paracord extension at the rod 6.5 cm',
  ],
  [
    'stab-ember-rock-xxl',
    8.9,
    12.79,
    'Nutzbare Grifflänge 6,4 cm, Paracordverlängerung am Stab 5 cm',
    'Usable handle length 6.4 cm, paracord extension at the rod 5 cm',
  ],
  [
    'stab-exotac-polystriker-xl',
    5,
    7.97,
    'Nutzbare Grifflänge 8,5 cm, Paracordverlängerung am Stab 3 cm',
    'Usable handle length 8.5 cm, paracord extension at the rod 3 cm',
  ],
  [
    'stab-forest-fundamentals-beast-8-zoll',
    11.7,
    12.7,
    'Nutzbare Grifflänge 8,6 cm, Paracordverlängerung am Stab 2 cm',
    'Usable handle length 8.6 cm, paracord extension at the rod 2 cm',
  ],
  [
    'stab-lebe-die-wildnis-xxl',
    7.5,
    12.77,
    'Nutzbare Grifflänge 5,2 cm, Paracordverlängerung am Stab 6 cm',
    'Usable handle length 5.2 cm, paracord extension at the rod 6 cm',
  ],
  [
    'stab-light-my-fire-army',
    5.6,
    9.29,
    'Nutzbare Grifflänge 3,9 cm, Paracordverlängerung am Stab 7 cm',
    'Usable handle length 3.9 cm, paracord extension at the rod 7 cm',
  ],
  [
    'stab-newaner-xxl-ohne-holzgriff',
    7.7,
    12.53,
    'Nutzbare Grifflänge 5 cm, Paracordverlängerung am Stab 6 bis 7 cm',
    'Usable handle length 5 cm, paracord extension at the rod 6 to 7 cm',
  ],
  [
    'stab-oedland-xxl-20-cm',
    11,
    12.71,
    'Nutzbare Grifflänge 9 cm, Paracordverlängerung am Stab 3 cm',
    'Usable handle length 9 cm, paracord extension at the rod 3 cm',
  ],
  [
    'stab-ours-furtif-xl',
    7,
    9.82,
    'Nutzbare Grifflänge 5 cm, Paracordverlängerung am Stab 4,5 cm',
    'Usable handle length 5 cm, paracord extension at the rod 4.5 cm',
  ],
  [
    'stab-outdoor-ninja-the-legend-xxxl',
    10,
    18.84,
    'Nutzbare Grifflänge 9 cm, Paracordverlängerung am Stab 2,5 cm',
    'Usable handle length 9 cm, paracord extension at the rod 2.5 cm',
  ],
  [
    'stab-silent-bushcraft-xxxl',
    11.7,
    12.9,
    'Nutzbare Grifflänge 11,5 cm, kein Schnurloch',
    'Usable handle length 11.5 cm, no cord hole',
  ],
  [
    'stab-wildo-fire-flash-pro-large',
    6.2,
    9.25,
    'Nutzbare Grifflänge 4,8 cm, Paracordverlängerung am Stab 6,5 cm',
    'Usable handle length 4.8 cm, paracord extension at the rod 6.5 cm',
  ],
];

const produkte = produkteAusDateien();
const name = (p: Produkt, sprache: Sprache) => (sprache === 'en' ? (p.data.name_en ?? p.data.name) : p.data.name);

/** A copy of the products with the measurements of one product changed. */
function geaendert(id: string, aendern: (m: NonNullable<Produkt['data']['messungen']>) => void): Produkt[] {
  return produkteAusDateien().map((p) => {
    if (p.id === id) aendern(p.data.messungen!);
    return p;
  });
}

describe.each(['de', 'en'] as const)('rods of the lifetime calculator (%s)', (sprache) => {
  const staebe = rechnerStaebe(produkte, sprache);

  it('are the 12 measured rods of the product files, sorted by name, with exactly the measured length and diameter and their line', () => {
    const ordnung = sprache === 'en' ? 'en-GB' : 'de';
    const soll = ERWARTET.map(([id, laenge, durchmesser, de, en]) => {
      const produkt = produkte.find((p) => p.id === id);
      expect(produkt, id).toBeDefined();
      return {
        id,
        name: name(produkt!, sprache),
        nutzbare_laenge_cm: laenge,
        durchmesser_mm: durchmesser,
        zeile: sprache === 'de' ? de : en,
      };
    }).sort((a, b) => a.name.localeCompare(b.name, ordnung));
    expect(staebe).toEqual(soll);
    expect(staebe).toHaveLength(12);
    // Control from the files: every product of kind "feuerstahl" with a usable rod length and a diameter is in the list.
    const gemessen = produkte.filter(
      (p) =>
        p.data.kategorie === 'feuerstahl' &&
        p.data.messungen?.nutzbare_stablaenge_cm !== undefined &&
        p.data.messungen?.durchmesser_mm !== undefined,
    );
    expect(staebe.map((s) => s.id).sort()).toEqual(gemessen.map((p) => p.id).sort());
    for (const s of staebe) {
      const m = gemessen.find((p) => p.id === s.id)!.data.messungen!;
      expect([s.nutzbare_laenge_cm, s.durchmesser_mm], s.id).toEqual([m.nutzbare_stablaenge_cm, m.durchmesser_mm]);
    }
  });

  it('the rod without a cord hole says so instead of 0 cm; a varying extension reads as a range', () => {
    const silent = staebe.find((s) => s.id === 'stab-silent-bushcraft-xxxl')!;
    expect(silent.zeile).toMatch(sprache === 'de' ? /, kein Schnurloch$/ : /, no cord hole$/);
    expect(silent.zeile).not.toMatch(/\b0 cm/);
    const newaner = staebe.find((s) => s.id === 'stab-newaner-xxl-ohne-holzgriff')!;
    expect(newaner.zeile).toMatch(sprache === 'de' ? / 6 bis 7 cm$/ : / 6 to 7 cm$/);
  });

  it('takes every value from the product data: changed measurements change the list, a rod without length or diameter drops out', () => {
    const id = 'stab-bushmen-hardy-xl';
    const neu = rechnerStaebe(
      geaendert(id, (m) => {
        m.nutzbare_stablaenge_cm = 6.25;
        m.durchmesser_mm = 9.87;
        m.nutzbare_grifflaenge_cm = 4.4;
        m.paracord_min_cm = 5;
        m.paracord_max_cm = 8;
      }),
      sprache,
    ).find((s) => s.id === id)!;
    expect(neu).toMatchObject({
      nutzbare_laenge_cm: 6.25,
      durchmesser_mm: 9.87,
      zeile:
        sprache === 'de'
          ? 'Nutzbare Grifflänge 4,4 cm, Paracordverlängerung am Stab 5 bis 8 cm'
          : 'Usable handle length 4.4 cm, paracord extension at the rod 5 to 8 cm',
    });
    for (const feld of ['nutzbare_stablaenge_cm', 'durchmesser_mm'] as const) {
      const ohne = rechnerStaebe(
        geaendert(id, (m) => delete m[feld]),
        sprache,
      );
      expect(
        ohne.map((s) => s.id),
        `without ${feld}`,
      ).not.toContain(id);
      expect(ohne).toHaveLength(11);
    }
  });

  it('a line without the handle length starts with a capital; without handle and extension there is no line', () => {
    const id = 'stab-ember-rock-xxl';
    const ohneGriff = rechnerStaebe(
      geaendert(id, (m) => delete m.nutzbare_grifflaenge_cm),
      sprache,
    ).find((s) => s.id === id)!;
    expect(ohneGriff.zeile).toBe(
      sprache === 'de' ? 'Paracordverlängerung am Stab 5 cm' : 'Paracord extension at the rod 5 cm',
    );
    const ohneAlles = rechnerStaebe(
      geaendert(id, (m) => {
        delete m.nutzbare_grifflaenge_cm;
        delete m.paracord_min_cm;
        delete m.paracord_max_cm;
      }),
      sprache,
    ).find((s) => s.id === id)!;
    expect(ohneAlles.zeile).toBe('');
  });
});
