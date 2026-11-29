// Meta description of a target group page (zielgruppenBeschreibung): the lead sentence
// "Zielgruppe <Name>: Artikel zu Feuerstahl, Striker und Verbindung." plus as many whole
// sentences of the short text as fit into 160 code points; never cut inside a sentence.
// All real texts fit completely, so the limits are tested with synthetic texts. The function
// takes a target group id and reads ZIELGRUPPEN, so the tests swap the text of one group
// and restore it after each test.
import { afterEach, describe, expect, it } from 'vitest';
import { ZIELGRUPPEN, ZIELGRUPPEN_IDS, zielgruppenBeschreibung } from '../../src/lib/labels';

const MAX = 160;
const laenge = (s: string) => [...s].length;
const SATZENDE = /[.!?]$/u;
const vorspann = (name: string) => `Zielgruppe ${name}: Artikel zu Feuerstahl, Striker und Verbindung.`;

const ID = 'einsteiger';
const ORIGINAL = { ...ZIELGRUPPEN[ID] };
const VORSPANN = vorspann(ORIGINAL.name);
/** Code points left for sentences after the lead (each sentence also takes one space). */
const PLATZ = MAX - laenge(VORSPANN);

function mitText(text: string): string {
  ZIELGRUPPEN[ID].text = text;
  return zielgruppenBeschreibung(ID);
}

/** A sentence of exactly `n` code points: one long word and the end mark. */
const satz = (n: number, ende = '.', zeichen = 'a') => `S${zeichen.repeat(n - 2)}${ende}`;

afterEach(() => {
  Object.assign(ZIELGRUPPEN[ID], ORIGINAL);
});

describe('zielgruppenBeschreibung', () => {
  it('keeps only the whole sentences that fit, in their order', () => {
    const s1 = satz(40, '!');
    const s2 = satz(PLATZ - 41 - 1 - 5, '?'); // leaves 5 code points free
    const s3 = satz(10); // needs 11 with the space: does not fit
    const d = mitText(`${s1} ${s2} ${s3}`);

    expect(d).toBe(`${VORSPANN} ${s1} ${s2}`);
    expect(laenge(d)).toBe(MAX - 5);
    expect(d).toMatch(SATZENDE);
    expect(d).not.toContain(s3);
  });

  it('takes a sentence that makes exactly 160 code points', () => {
    const allein = satz(PLATZ - 1);
    expect(mitText(allein)).toBe(`${VORSPANN} ${allein}`);
    expect(laenge(mitText(allein))).toBe(MAX);

    const s1 = satz(40);
    const s2 = satz(PLATZ - 41 - 1);
    expect(mitText(`${s1} ${s2}`)).toBe(`${VORSPANN} ${s1} ${s2}`);
    expect(laenge(mitText(`${s1} ${s2}`))).toBe(MAX);
  });

  it('leaves out a sentence that would make 161 code points', () => {
    expect(mitText(satz(PLATZ))).toBe(VORSPANN);

    const s1 = satz(40);
    expect(mitText(`${s1} ${satz(PLATZ - 41)}`)).toBe(`${VORSPANN} ${s1}`);
  });

  it('counts code points, not UTF-16 units', () => {
    // 𝔞 is one code point but two UTF-16 units
    const s = satz(PLATZ - 1, '.', '𝔞');
    const d = mitText(s);
    expect(d.length, 'UTF-16 length, precondition').toBeGreaterThan(MAX);
    expect(d).toBe(`${VORSPANN} ${s}`);
    expect(laenge(d)).toBe(MAX);
  });

  it('gives only the lead, a complete sentence, if the first sentence alone is too long', () => {
    expect(mitText(satz(PLATZ + 10))).toBe(VORSPANN);
    expect(mitText(`${satz(PLATZ + 10)} ${satz(10)}`)).toBe(VORSPANN);
    expect(VORSPANN).toMatch(SATZENDE);
  });

  it('never ends with a fragment without end mark', () => {
    expect(mitText('Erster Satz. Zweiter Teil ohne Punkt')).toBe(`${VORSPANN} Erster Satz.`);
    expect(mitText('Ganz ohne Satzzeichen')).toBe(VORSPANN);
  });

  it.each(ZIELGRUPPEN_IDS)('%s: lead, at most 160, the short text whole or up to a sentence end', (id) => {
    const info = ZIELGRUPPEN[id];
    const d = zielgruppenBeschreibung(id);
    expect(d.startsWith(`${vorspann(info.name)}`), d).toBe(true);
    expect(laenge(d), d).toBeLessThanOrEqual(MAX);
    expect(d).toMatch(SATZENDE);

    const rest = d.slice(vorspann(info.name).length).trim();
    if (rest !== '') {
      expect(info.text.startsWith(rest), `${id}: Rest ist Anfang des Kurztexts`).toBe(true);
      expect(rest === info.text || info.text[rest.length] === ' ', `${id}: endet an einer Satzgrenze`).toBe(true);
    }
  });
});
