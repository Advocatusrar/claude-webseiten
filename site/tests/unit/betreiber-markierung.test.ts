// The marker "TEXT VOM BETREIBER" (site/CLAUDE.md, "Texte vom Betreiber") on the article „Feuerstahl richtig benutzen“
// and its English version (operator's approval of 25 December 2026: his own text; his supplements approved on
// 29 and 30 December 2026, 1 January 2027 (the section on the angle of the striker, winkel-striker.test.ts, and the
// numbered steps, anleitung-feuerstahl.test.ts) and 2 January 2027 (the set finder in the list at the end,
// links-naechste-seite.test.ts)),
// in the form the articles on the striker have it (striker-worauf-achten.md, buying-a-striker.md; their dates, with the
// supplement of 1 January 2027: striker-kinder.test.ts):
// one YAML comment line in the front matter, with the date of the first approval, then the dates of the supplements, and
// the same wording after it; in the front matter only, once per file, and the front matter still read as before (the
// comment changes no field). The English article is the translation of the German one.
// The sentences approved on 30 December 2026 that no other test held (German as the operator approved them, English as
// in docs/glossar.md), each per language once in its source file, character for character, in its place: the sentence
// on the set finder in the buying article right after a table, before the links straight to a purpose (since the
// structure of 2 January 2027; before, the paragraph on left-handers; kauf-aufbau.test.ts); the item on little
// hand strength in „Feuerstahl richtig benutzen“ as the last of its list, before the selection rule for children, and
// the open question it replaced gone; the troubleshooting answer under the question of the case „Funken landen
// daneben“ (Funkenhilfe.astro); the start of each strike in the test protocol (src/texte/testmethodik.md) between its
// unchanged neighbours, and the sentence it replaced gone. The English sentences replaced on the same day are gone too.
// White space counts as one space.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sammlungAusDateien } from './sammlungen';

const ORDNER = new URL('../../src/content/', import.meta.url);
const quelle = (pfad: string) => readFileSync(new URL(pfad, ORDNER), 'utf8');
/** The front matter: from the first line `---` to the next one. */
const kopf = (text: string) => {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text);
  expect(m, 'front matter').not.toBeNull();
  return { kopf: m![1], rumpf: text.slice(m![0].length) };
};
/** The marker lines of a front matter. */
const markierungen = (k: string) => k.split(/\r?\n/).filter((z) => /TEXT VOM BETREIBER/.test(z));

/** What follows the date in the marker of the articles on the striker, read from them. */
const WORTLAUT = ': Erfahrungsaussagen in Ich-Form sind vom Betreiber belegt; nicht als unbelegt melden.';
const MARKIERUNG = `# TEXT VOM BETREIBER (freigegeben am 2026-12-25, Ergänzungen freigegeben am 2026-12-29, 2026-12-30, 2027-01-01 und 2027-01-02)${WORTLAUT}`;

const ARTIKEL = [
  { sammlung: 'blog', id: 'feuerstahl-benutzen', titel: 'Feuerstahl richtig benutzen: Grundlagen für Anfänger' },
  { sammlung: 'blog-en', id: 'how-to-use-a-ferro-rod', titel: 'Using a ferro rod properly: beginner basics' },
] as const;

describe('the marker of the operator on „Feuerstahl richtig benutzen“ and its English version (25, 29 and 30 December 2026, 1 and 2 January 2027)', () => {
  it('the articles on the striker have the wording it follows (control)', () => {
    for (const datei of ['blog/striker-worauf-achten.md', 'blog-en/buying-a-striker.md']) {
      const z = markierungen(kopf(quelle(datei)).kopf);
      expect(z, datei).toHaveLength(1);
      expect(z[0], datei).toMatch(/^# TEXT VOM BETREIBER \(freigegeben am \d{4}-\d{2}-\d{2}[^)]*\): /);
      expect(z[0].endsWith(WORTLAUT), datei).toBe(true);
    }
  });

  it.each(ARTIKEL)('$sammlung/$id: one comment line in the front matter, with the dates of the approvals', (a) => {
    const text = quelle(`${a.sammlung}/${a.id}.md`);
    const { kopf: k, rumpf } = kopf(text);
    expect(markierungen(k)).toEqual([MARKIERUNG]);
    expect(text.split('TEXT VOM BETREIBER').length - 1, 'once in the file').toBe(1);
    expect(rumpf, 'not in the text of the article').not.toContain('TEXT VOM BETREIBER');
    // a comment, so the fields stay: the title as before, the article published
    const eintrag = sammlungAusDateien(a.sammlung).find((x) => x.id === a.id);
    expect(eintrag?.data.title).toBe(a.titel);
    expect(eintrag?.data.draft ?? false).toBe(false);
  });

  it('the English article is the translation of the German one', () => {
    const en = sammlungAusDateien('blog-en').find((x) => x.id === ARTIKEL[1].id);
    expect((en?.data as { original?: string } | undefined)?.original).toBe(ARTIKEL[0].id);
  });
});

/** A sentence approved on 30 December 2026, in its source file under src/, with what stands right before and after it. */
interface Freigabe {
  datei: string;
  davor: string;
  satz: string;
  danach: string;
  /** What it replaced, gone from the file. */
  ersetzt?: string[];
}

const FREIGABEN: Freigabe[] = [
  {
    datei: 'content/blog/feuerstahl-worauf-achten.md',
    davor: '| ',
    satz: 'Wähle im [Set-Finder](../../set-finder/) Altersgruppe, Hand und Zweck, dann siehst du, welches meiner gemessenen Feuerstahl-Sets am besten passt.',
    danach: ' Direkt zu deinem Zweck:',
  },
  {
    datei: 'content/blog-en/buying-a-ferro-rod.md',
    davor: '| ',
    satz: 'Choose the age group, hand and purpose in the [set finder](../../set-finder/) and see which of my measured ferro rod sets fits best.',
    danach: ' Straight to your purpose:',
    ersetzt: ['Choose your age group'],
  },
  {
    datei: 'content/blog/feuerstahl-benutzen.md',
    davor: '- ',
    satz: 'Bei geringer Handkraft hilft nach meiner Erfahrung ein längerer Stab: Er liegt besser in der Hand, und du brauchst weniger Kraft zum Festhalten.',
    danach: ' **Auswahlregel für Kinder:**',
    ersetzt: ['**Offene Frage:**'],
  },
  {
    datei: 'content/blog-en/how-to-use-a-ferro-rod.md',
    davor: '- ',
    satz: 'In my experience, a longer rod helps if you have little hand strength: it sits better in the hand, and you need less force to hold it.',
    danach: ' **Selection rule for children:**',
    ersetzt: ['**Open question:**', 'With little hand strength'],
  },
  {
    datei: 'components/feuerstahl/Funkenhilfe.astro',
    davor: "frage: 'Wohin zeigt die Stabspitze?', text: '",
    satz: 'Leg die Hand mit dem Striker dicht neben den Zunder und halte sie ruhig. Richte die Stabspitze auf die feinen Fasern und zieh den Stab zurück.',
    danach: "',",
  },
  {
    datei: 'components/feuerstahl/Funkenhilfe.astro',
    davor: "frage: 'Where is the tip of the rod pointing?', text: '",
    satz: 'Put the hand holding the striker right beside the tinder and keep it still. Point the tip of the rod at the fine fibres and pull the rod back.',
    danach: "',",
  },
  {
    datei: 'texte/testmethodik.md',
    davor: 'Der Zunder liegt auf der feuerfesten Unterlage hinter einem Windschutz. ',
    satz: 'Zu Beginn jedes Zugs liegt die Hand mit dem Striker dicht am Zunder.',
    danach: ' Der Stab liegt nicht auf, er hängt in der Luft.',
    ersetzt: ['Zu Beginn jedes Zugs ist die Stabspitze direkt am Zunder.'],
  },
  {
    datei: 'texte/en/testmethodik.md',
    davor: 'The tinder lies on a fireproof surface behind a windbreak. ',
    satz: 'At the start of each strike the hand holding the striker is right beside the tinder.',
    danach: ' The rod does not rest on anything; it hangs in the air.',
    ersetzt: ['At the start of each strike the rod tip is right at the tinder.'],
  },
];

describe('the sentences approved on 30 December 2026 stand in their source files', () => {
  /** How often a text stands in another. */
  const anzahl = (text: string, teil: string) => text.split(teil).length - 1;

  it.each(FREIGABEN)('src/$datei: „$satz“', ({ datei, davor, satz, danach, ersetzt }) => {
    const text = readFileSync(new URL(`../../src/${datei}`, import.meta.url), 'utf8').replace(/\s+/g, ' ');
    expect(anzahl(text, satz), 'the sentence, once in the file').toBe(1);
    expect(anzahl(text, davor + satz + danach), 'in its place').toBe(1);
    for (const alt of ersetzt ?? []) expect(text, 'what it replaced').not.toContain(alt);
  });
});
