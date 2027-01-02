// The angle of the striker in „Feuerstahl richtig benutzen“ and its English version (operator's order of 1 January 2027:
// his two photos of the angle in the article now, the text adapted so that both variants are explained and it is clear
// that the angle has to be matched to the striker; corrected the same day: the words „passenden Winkel“ link to the
// section, the operator's paragraph „Selbst wenn …“ before it, a line on which angle is meant; the same day the outline
// of the numbered steps: the point on the angle in the list on the striker and the checklist gone, step 4 names the
// angle with both ranges and links the section), in the source files.
// German word for word as the operator ordered it, English as translated with docs/glossar.md:
// (1) the description, the point on sparks in „Kurz gesagt“ / "In short" (its words „passenden Winkel“ / "suitable
//     angle" link to the section, to the id of its H3) and step 4 of the numbered steps („Striker ansetzen“ / "Place the
//     striker", its word „Winkel“ / "angle" the other link to the section; no other link to it), each once in the file
//     and between its unchanged neighbours; the wording they replaced gone from the file, the point on the angle in the
//     list on the striker and the point of the checklist among it;
// (2) directly after the list on the striker the operator's unchanged paragraph „Selbst wenn …“ / "Even if …" (it
//     refers to that list), then the H3 „Welcher Winkel passt zu deinem Striker?“ / "Which angle suits your striker?",
//     the line on which angle is meant (between striker and rod, on the side of the tip of the rod), the lead of the
//     flat striker, its photo, the lead of the striker with a 90° edge, its photo and the sentence on how the angles
//     were read, then the next H2, nothing else between them; the H3 once in the article;
// (3) the photos: the same two files in both languages, in this order, each a line of its own, with its alt text word
//     for word, which describes what is seen (striker and rod, the angle marked in the photo as its paragraph names it)
//     and gives no instruction; each paragraph before a photo gives the range of its striker (operator's answer of
//     1 January 2027: flat striker 20° to 30°, striker with a 90° edge 60° to 70°), the angle of its photo within it
//     (21°, 64°), the range of the 90° edge steeper than that of the flat striker, no overlap; the same numbers in both
//     languages;
// (4) no text of either article (every string of the front matter, the description and the FAQ among them, and every
//     line of the body) still tells readers to hold every striker flat: each with „flach“ / "flat" names the flat
//     striker or its pronounced burr („ausgeprägtem Grat“ / "pronounced burr"), and a range of angles stands only in
//     step 4 (both ranges, flat striker first) and in the two paragraphs before the photos (one range each); the
//     ranges of step 4 are those of the two paragraphs, in the order of the photos;
// (5) stand and updatedDate 1 January 2027, since the approval of 2 January 2027 (the set finder in the list at the
//     end, links-naechste-seite.test.ts) that day; in docs/bildnachweise.md both photos with the operator as author and the
//     crops he gave (from 1536 × 1152, 4:3, the size of the file in the repository); the new wording in docs/glossar.md
//     and in the articles (links and bold marks of the Markdown left out), the range of the 90° edge in the remark of
//     the row „Striker mit 90°-Kante“, the rows and remarks they replaced gone (10° to 30°, „Halte ihn steiler“ without
//     a range, the point of the checklist and „Der Winkel richtet sich nach dem Striker“).
// The delivered pages on a phone and the Markdown versions: tests/e2e/winkel-striker.spec.ts; the marker of the operator
// with the date of this approval: betreiber-markierung.test.ts.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bildmasse } from '../e2e/bilddateien';
import type { Sprache } from '../e2e/hilfen';
import { anker } from './abschnitte';
import { sammlungAusDateien } from './sammlungen';

const INHALT = new URL('../../src/content/', import.meta.url);
const BILDER = new URL('../../src/assets/bilder/', import.meta.url);
const DOCS = new URL('../../../docs/', import.meta.url);

/** A photo of the section: its file in src/assets/bilder and the angle marked in it. */
interface Foto {
  datei: string;
  winkel: number;
}
const FOTOS: readonly [Foto, Foto] = [
  { datei: 'winkel-flacher-striker.jpg', winkel: 21 },
  { datei: 'winkel-90-grad-kante.jpg', winkel: 64 },
];
/** The range the operator gave for each striker (1 January 2027), in the order of FOTOS: flat striker, 90° edge. */
const SPANNEN: readonly [[number, number], [number, number]] = [
  [20, 30],
  [60, 70],
];
/** A photo line of the Markdown source: alt text and path. */
const FOTOZEILE = /^!\[([^\]]+)\]\(\.\.\/\.\.\/assets\/bilder\/([^)\s]+)\)$/;

interface Fassung {
  sammlung: 'blog' | 'blog-en';
  id: string;
  description: string;
  /** Points of a list, each a whole line of the body, with the lines right before and after it. */
  punkte: { davor: string; punkt: string; danach: string }[];
  /** The words of the point on sparks and of step 4 (the first two of `punkte`) that link to the section. */
  linktext: [string, string];
  /** Wording the order replaced, gone from the whole file. */
  ersetzt: string[];
  /** The last point of the list on the striker: the operator's paragraph follows it directly, then the section. */
  listenende: string;
  /** The operator's unchanged paragraph right after the list on the striker, before the section. */
  davor: string;
  /** The lines of the section in order, from its H3; a photo stands where FOTOS has it. */
  abschnitt: (string | Foto)[];
  /** The H2 right after the section. */
  folgt: string;
  /** The alt texts of the two photos, word for word, in the order of FOTOS. */
  alt: [string, string];
  /** Words of the flat striker, of every form of „flach“ / "flat", of a range of angles and of the angle marked. */
  muster: {
    flacherStriker: RegExp;
    flach: RegExp;
    spanne: RegExp;
    aufDemFoto: RegExp;
    altWinkel: RegExp;
    altWoerter: RegExp[];
    anweisung: RegExp;
  };
}

const FASSUNGEN: Record<Sprache, Fassung> = {
  de: {
    sammlung: 'blog',
    id: 'feuerstahl-benutzen',
    description:
      'Glänzendes Metall freilegen, Striker im passenden Winkel ruhig halten, Stab zurückziehen: So schlagen Anfänger die ersten Funken mit dem Feuerstahl.',
    punkte: [
      {
        davor: '- **Zuerst:** der [Sicherheitscheck](#worauf-musst-du-bei-der-sicherheit-achten).',
        punkt:
          '- **So kommen Funken:** Glänzendes Metall freilegen, scharfe Kante im [passenden Winkel](#welcher-winkel-passt-zu-deinem-striker) anlegen. Anfänger: Striker (Schaber) ruhig halten, Stab zurückziehen.',
        danach:
          '- **Funken, aber keine Flamme?** Zunder (leicht Entzündliches wie Watte) [treffen](#funken-kontrolliert-platzieren) und [vorbereiten](#den-zunder-vorbereiten).',
      },
      {
        davor:
          '3. **Hinknien:** Vor dem Zunder knien, um eine möglichst gute Position zu haben, und nah genug herangehen, damit der Funke auch ankommt. Die Hand mit dem Striker liegt dicht neben dem Zunder, die Stabspitze zeigt auf die feinen Fasern. Der Stab liegt nicht auf dem Boden auf, sondern hängt in der Luft, damit er sich besser zurückziehen lässt.',
        punkt:
          '4. **Striker ansetzen:** Die scharfe Kante ist nach unten zum Stab gerichtet. Den Striker möglichst weit oben am Stab ansetzen, nahe am Griff. Der [Winkel](#welcher-winkel-passt-zu-deinem-striker) passt zum Striker: mit ausgeprägtem Grat flach halten, zwischen 20° und 30°, mit 90°-Kante steiler, zwischen 60° und 70°.',
        danach:
          '5. **Stab zurückziehen:** Kinder und Anfänger halten den Striker ruhig, so stößt diese Hand nicht in den Zunder. Den Stab mit Geschwindigkeit und kontrollierter Kraft zurückziehen. Wiederholen, bis der Zunder brennt.',
      },
    ],
    linktext: ['passenden Winkel', 'Winkel'],
    ersetzt: [
      // the point on the angle in the list on the striker and the point of the checklist, both of 1 January 2027, gone
      // with the numbered steps the same day
      'Der Winkel richtet sich nach dem Striker',
      'siehe die beiden Fotos unten',
      'Der Winkel passt zum Striker: mit ausgeprägtem Grat flach halten, mit 90°-Kante steiler.',
      'Striker flach anlegen und ruhig halten',
      'scharfe Kante flach anlegen',
      'Die scharfe Kante flach zum Stab halten, in einem Winkel zwischen 10° und 30°.',
      'Der Striker ist flach gehalten.',
      // the first wording of 1 January 2027, corrected the same day
      'im passenden Winkel anlegen',
      'Halte die scharfe Kante flach',
      'jeweils zur Stabspitze hin',
      'einen flachen Striker flach halten',
      'dessen Kante oben am Stab anliegt',
      // the ranges as they stood before the operator's answer of 1 January 2027 (flat striker 20° to 30°, 90° edge
      // 60° to 70°)
      'zwischen 10° und 30°',
      'Halte ihn steiler. Auf dem Foto',
    ],
    listenende: '- Geübte: Den Striker am Stab entlangschieben, vom Körper weg.',
    davor:
      'Selbst wenn diese ersten Punkte beachtet werden, ist der Erfolg beim Entfachen eines Feuers noch nicht garantiert.',
    abschnitt: [
      '### Welcher Winkel passt zu deinem Striker?',
      'Gemeint ist der Winkel zwischen Striker und Stab, auf der Seite zur Stabspitze.',
      '**Flacher Striker mit ausgeprägtem Grat:** Halte den Striker flach zum Stab, zwischen 20° und 30°. Auf dem Foto sind es etwa 21°.',
      FOTOS[0],
      '**Striker mit 90°-Kante, hier der Sharpal 129N:** Halte ihn steiler, zwischen 60° und 70°. Auf dem Foto sind es etwa 64°.',
      FOTOS[1],
      'Beide Winkel sind am Foto abgelesen.',
    ],
    folgt: '## Funke ist eben nicht gleich Funke',
    alt: [
      'Zwei Hände halten einen dunklen Stab mit hellem Holzgriff und einen flachen Striker, dessen Kante am oberen Ende des Stabs anliegt. Eingezeichnet ist der Winkel zwischen Striker und Stab: etwa 21°.',
      'Ein dunkler Stab mit Holzgriff über einer Baumscheibe. Eine Hand hält von hinten einen Striker mit orangefarbenem Ende, der nahe am Griff auf dem Stab aufsitzt. Eingezeichnet ist der Winkel zwischen Striker und Stab: etwa 64°.',
    ],
    muster: {
      flacherStriker: /(?<!\p{L})(?:flache[nr]?\s+Striker|ausgeprägte[mn]?\s+Grat)(?!\p{L})/iu,
      flach: /(?<!\p{L})flach/iu,
      spanne: /zwischen\s+(\d+)\s*°\s+und\s+(\d+)\s*°/u,
      aufDemFoto: /Auf dem Foto sind es etwa (\d+)\s*°/u,
      altWinkel: /etwa (\d+)\s*°\.$/u,
      altWoerter: [/(?<!\p{L})Striker(?!\p{L})/u, /(?<!\p{L})Stab(?!\p{L})/u, /(?<!\p{L})Winkel(?!\p{L})/u],
      anweisung: /(?<!\p{L})(?:Halte|steiler|passend\w*|richtet sich)(?!\p{L})/u,
    },
  },
  en: {
    sammlung: 'blog-en',
    id: 'how-to-use-a-ferro-rod',
    description:
      'Expose the shiny metal, hold the striker still at a suitable angle, pull the rod back: how beginners strike their first sparks with a ferro rod.',
    punkte: [
      {
        davor: '- **First:** the [safety check](#what-do-you-need-to-watch-out-for-regarding-safety).',
        punkt:
          '- **How to get sparks:** Expose the shiny metal and set the sharp edge at a [suitable angle](#which-angle-suits-your-striker). Beginners: hold the striker (scraper) still, pull the rod back.',
        danach:
          '- **Sparks, but no flame?** [Hit the tinder](#placing-sparks-with-control) (easily ignited material such as cotton wool) and [prepare it](#preparing-the-tinder).',
      },
      {
        davor:
          '3. **Kneel down:** Kneel in front of the tinder to get the best possible position, and get close enough for the spark to reach it. The hand holding the striker is right beside the tinder, and the tip of the rod points at the fine fibres. The rod does not rest on the ground but hangs in the air, which makes it easier to pull back.',
        punkt:
          '4. **Place the striker:** The sharp edge faces down towards the rod. Place the striker as high up the rod as possible, close to the handle. The [angle](#which-angle-suits-your-striker) suits the striker: hold one with a pronounced burr flat, between 20° and 30°, and one with a 90° edge more steeply, between 60° and 70°.',
        danach:
          '5. **Pull the rod back:** Children and beginners hold the striker still, so that this hand does not jab into the tinder. Pull the rod back with speed and controlled force. Repeat until the tinder is burning.',
      },
    ],
    linktext: ['suitable angle', 'angle'],
    ersetzt: [
      // the point on the angle in the list on the striker and the point of the checklist, both of 1 January 2027, gone
      // with the numbered steps the same day
      'The angle depends on the striker',
      'see the two photos below',
      'The angle suits the striker: hold one with a pronounced burr flat, one with a 90° edge more steeply.',
      'set the striker flat',
      'set the sharp edge flat against the rod',
      'Hold the sharp edge flat to the rod, at an angle between 10° and 30°.',
      'The striker is held flat.',
      // the first wording of 1 January 2027, corrected the same day
      'at a suitable angle. Beginners',
      'Hold the sharp edge flat',
      'read off the photo,',
      'in each case towards the tip of the rod',
      'hold a flat striker flat',
      'rests against the top of the rod',
      'depends on the striker, see the two photos below',
      // the ranges as they stood before the operator's answer of 1 January 2027
      'between 10° and 30°',
      'Hold it more steeply. In the photo',
    ],
    listenende: '- Experienced users: push the striker along the rod, away from your body.',
    davor: 'Even if you follow these first points, success in lighting a fire is not yet guaranteed.',
    abschnitt: [
      '### Which angle suits your striker?',
      'This means the angle between striker and rod, on the side facing the tip of the rod.',
      '**Flat striker with a pronounced burr:** Hold the striker flat to the rod, at an angle between 20° and 30°. In the photo it is about 21°.',
      FOTOS[0],
      '**Striker with a 90° edge, here the Sharpal 129N:** Hold it more steeply, at an angle between 60° and 70°. In the photo it is about 64°.',
      FOTOS[1],
      'Both angles were read off the photos.',
    ],
    folgt: '## Not every spark is the same',
    alt: [
      'Two hands hold a dark rod with a light-coloured wooden handle and a flat striker whose edge rests against the upper end of the rod. The angle between striker and rod is marked: about 21°.',
      'A dark rod with a wooden handle above a log slice. A hand behind it holds a striker with an orange end, which sits on the rod close to the handle. The angle between striker and rod is marked: about 64°.',
    ],
    muster: {
      flacherStriker: /\b(?:flat\s+striker|pronounced\s+burr)\b/i,
      flach: /\bflat/i,
      spanne: /between\s+(\d+)\s*°\s+and\s+(\d+)\s*°/,
      aufDemFoto: /In the photo it is about (\d+)\s*°/,
      altWinkel: /about (\d+)\s*°\.$/,
      altWoerter: [/\bstriker\b/i, /\brod\b/i, /\bangle\b/i],
      anweisung: /\b(?:Hold|steeply|suitable|suits|depends on)\b/,
    },
  },
};

/** The source of an article: raw text, the entry of its collection and the non-empty lines of its body. */
function quelle(f: Fassung) {
  const roh = readFileSync(new URL(`${f.sammlung}/${f.id}.md`, INHALT), 'utf8');
  const eintrag = sammlungAusDateien(f.sammlung).find((e) => e.id === f.id);
  if (!eintrag) throw new Error(`src/content/${f.sammlung}/${f.id}.md: not in the collection`);
  const zeilen = (eintrag.body ?? '')
    .split(/\r?\n/)
    .map((z) => z.trimEnd())
    .filter((z) => z.trim() !== '');
  return { roh, daten: eintrag.data as unknown as Record<string, unknown>, zeilen };
}

/** Every string of a value of the front matter (nested lists and objects included). */
const texte = (wert: unknown): string[] =>
  typeof wert === 'string'
    ? [wert]
    : Array.isArray(wert)
      ? wert.flatMap(texte)
      : wert !== null && typeof wert === 'object' && !(wert instanceof Date)
        ? Object.values(wert).flatMap(texte)
        : [];

const istFoto = (x: string | Foto): x is Foto => typeof x !== 'string';
/** The line of the article right before the line of a photo (its paragraph names the angle the photo shows), or null. */
const absatzVor = (zeilen: string[], datei: string) => {
  const i = zeilen.findIndex((z) => FOTOZEILE.exec(z)?.[2] === datei);
  return i > 0 ? zeilen[i - 1] : null;
};
/** Links of a Markdown line: their words and targets. */
const links = (zeile: string) =>
  [...zeile.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)].map((m) => ({ text: m[1], ziel: m[2] }));

describe.each(['de', 'en'] as const)('the angle of the striker, %s', (sprache) => {
  const f = FASSUNGEN[sprache];
  const q = quelle(f);

  it('the description, the point in „Kurz gesagt“ and step 4, each once and in its place; the replaced wording gone, the point on the angle in the list on the striker and that of the checklist among it', () => {
    expect(q.daten.description, 'description').toBe(f.description);
    for (const { davor, punkt, danach } of f.punkte) {
      const i = q.zeilen.indexOf(punkt);
      expect(i, `„${punkt}“`).toBeGreaterThan(0);
      expect(
        q.zeilen.filter((z) => z === punkt),
        `„${punkt}“: once`,
      ).toHaveLength(1);
      expect([q.zeilen[i - 1], q.zeilen[i + 1]], `„${punkt}“: its neighbours`).toEqual([davor, danach]);
    }
    for (const alt of f.ersetzt) expect(q.roh, 'replaced').not.toContain(alt);
  });

  it('the words „passenden Winkel“ / "suitable angle" of „Kurz gesagt“ and „Winkel“ / "angle" of step 4 link to the H3 of the section, the only links to it; the id of no other heading', () => {
    const h3 = (f.abschnitt[0] as string).replace(/^###\s+/, '');
    const ziel = `#${anker(h3)}`;
    // the point on sparks and step 4 as they stand in the article: the line after the neighbour before each
    for (const [n, punkt] of f.punkte.entries()) {
      const vorher = q.zeilen.indexOf(punkt.davor);
      expect(vorher, `„${punkt.davor}“`).toBeGreaterThan(0);
      expect(
        links(q.zeilen[vorher + 1]).filter((l) => l.ziel === ziel),
        `the link in „${q.zeilen[vorher + 1]}“`,
      ).toEqual([{ text: f.linktext[n], ziel }]);
    }
    expect(
      q.zeilen.flatMap(links).filter((l) => l.ziel === ziel || l.ziel.endsWith(ziel)),
      'every link to the section: „Kurz gesagt“, then step 4',
    ).toEqual(f.linktext.map((text) => ({ text, ziel })));
    const ueberschriften = q.zeilen.filter((z) => /^#{2,6}\s/.test(z)).map((z) => anker(z.replace(/^#+\s+/, '')));
    expect(
      ueberschriften.filter((a) => a === anker(h3)),
      'headings with that id',
    ).toHaveLength(1);
  });

  it('right after the list on the striker the operator’s paragraph, then the section: H3, which angle is meant, flat striker, photo, 90° edge, photo, how the angles were read; then the next H2', () => {
    const start = q.zeilen.indexOf(f.listenende);
    expect(start, `„${f.listenende}“`).toBeGreaterThan(0);
    const teil = q.zeilen.slice(start + 1, start + 1 + 1 + f.abschnitt.length + 1);
    const gelesen = teil.map((z, n) => {
      const soll = f.abschnitt[n - 1];
      if (soll === undefined || !istFoto(soll)) return z;
      const m = FOTOZEILE.exec(z);
      return m ? { datei: m[2], winkel: Number(f.muster.altWinkel.exec(m[1])?.[1]) } : z;
    });
    expect(gelesen, 'the lines after the list').toEqual([f.davor, ...f.abschnitt, f.folgt]);
    const h3 = f.abschnitt[0] as string;
    expect(
      q.zeilen.filter((z) => z === h3),
      'the H3 once',
    ).toHaveLength(1);
    expect(
      q.zeilen.filter((z) => z === f.davor),
      'the operator’s paragraph once',
    ).toHaveLength(1);
  });

  it('the photos: the same files in both languages, each with its alt text word for word, which describes striker, rod and the angle of its paragraph and gives no instruction; each angle within the range of its striker (20° to 30°, 60° to 70°)', () => {
    const fotos = q.zeilen.map((z) => FOTOZEILE.exec(z)).filter((m) => m !== null && m[2].startsWith('winkel-'));
    expect(
      fotos.map((m) => m![2]),
      'the photos of the angle in the article',
    ).toEqual(FOTOS.map((b) => b.datei));
    expect(
      fotos.map((m) => m![1]),
      'the alt texts',
    ).toEqual(f.alt);
    // every line of the article that is not a photo
    const saetze = q.zeilen.filter((z) => !FOTOZEILE.test(z));
    /** The angles the paragraphs before the photos name, read from the article. */
    const winkel: number[] = [];
    for (const [n, m] of fotos.entries()) {
      const alt = m![1];
      const imAlt = Number(f.muster.altWinkel.exec(alt)?.[1]);
      expect(imAlt, `${m![2]}: the angle marked, at the end of the alt text`).toBe(FOTOS[n].winkel);
      for (const wort of f.muster.altWoerter) expect(alt, `${m![2]}: ${wort}`).toMatch(wort);
      expect(alt, `${m![2]}: no instruction`).not.toMatch(f.muster.anweisung);
      for (const satz of saetze) expect(satz, `${m![2]}: not the text`).not.toContain(alt);
      // the same angle as the paragraph right before the photo in the article
      const absatz = absatzVor(q.zeilen, m![2]);
      const imAbsatz = Number(f.muster.aufDemFoto.exec(absatz ?? '')?.[1]);
      expect(imAbsatz, `${m![2]}: the paragraph before it („${absatz}“)`).toBe(imAlt);
      winkel.push(imAbsatz);
    }
    // the range in the paragraph before each photo, read from the article (its numbers word for word: the lines of the
    // section above): the one the operator gave for its striker, the angle of its photo within it
    const spannen = FOTOS.map((b) => {
      const absatz = absatzVor(q.zeilen, b.datei);
      const treffer = [...(absatz ?? '').matchAll(new RegExp(f.muster.spanne.source, 'gu'))];
      expect(treffer, `${b.datei}: one range in its paragraph („${absatz}“)`).toHaveLength(1);
      return [Number(treffer[0]![1]), Number(treffer[0]![2])] as [number, number];
    });
    expect(spannen, 'the ranges: flat striker, 90° edge').toEqual(SPANNEN);
    for (const [n, [von, bis]] of spannen.entries())
      expect(winkel[n] >= von && winkel[n] <= bis, `${FOTOS[n].datei}: ${winkel[n]}° within ${von}° to ${bis}°`).toBe(
        true,
      );
    // the 90° edge is held more steeply: its whole range above that of the flat striker, its photo too
    expect(spannen[1][0], `90° edge from ${spannen[1][0]}°, above ${spannen[0][1]}°`).toBeGreaterThan(spannen[0][1]);
    expect(winkel[1], `90° edge: ${winkel[1]}° steeper than ${spannen[0][1]}°`).toBeGreaterThan(spannen[0][1]);
  });

  it('no text of the article tells readers to hold every striker flat: each with „flach“ / "flat" names the flat striker or its pronounced burr, a range of angles only in step 4 and in the two paragraphs before the photos, step 4 with the ranges of both', () => {
    const alle = [...texte(q.daten), ...q.zeilen];
    const flach = alle.filter((t) => f.muster.flach.test(t));
    expect(flach.length, 'texts with „flach“ / "flat" (control)').toBeGreaterThanOrEqual(2);
    expect(
      flach.filter((t) => !f.muster.flacherStriker.test(t)),
      'flat without the flat striker',
    ).toEqual([]);
    const spannen = alle.filter((t) => new RegExp(f.muster.spanne.source, 'u').test(t));
    expect(
      spannen,
      'a range of angles: only in step 4 and in the paragraphs before the photos, flat striker and 90° edge',
    ).toEqual([f.punkte[1].punkt, ...FOTOS.map((b) => absatzVor(q.zeilen, b.datei))]);
    /** The ranges of a text, in order. */
    const bereiche = (t: string | null) =>
      [...(t ?? '').matchAll(new RegExp(f.muster.spanne.source, 'gu'))].map((m) => [Number(m[1]), Number(m[2])]);
    expect(bereiche(f.punkte[1].punkt), 'step 4: the ranges of the flat striker and of the 90° edge').toEqual(
      FOTOS.flatMap((b) => bereiche(absatzVor(q.zeilen, b.datei))),
    );
    expect(bereiche(f.punkte[1].punkt), 'step 4: the ranges the operator gave').toEqual(SPANNEN);
  });

  it('stand and updatedDate 2 January 2027, the later approval', () => {
    const tag = (d: unknown) => (d instanceof Date ? d.toISOString().slice(0, 10) : d);
    expect([tag(q.daten.stand), tag(q.daten.updatedDate)]).toEqual(['2027-01-02', '2027-01-02']);
  });
});

describe('the photos of the angle in docs/bildnachweise.md and the new wording in docs/glossar.md', () => {
  const nachweise = readFileSync(new URL('bildnachweise.md', DOCS), 'utf8');
  /** The crops the operator gave: from 1536 × 1152, left/top/width/height. */
  const ZUSCHNITTE: Record<string, [number, number, number, number]> = {
    'winkel-flacher-striker.jpg': [300, 360, 1000, 750],
    'winkel-90-grad-kante.jpg': [110, 90, 1200, 900],
  };

  it.each(FOTOS.map((b) => b.datei))(
    '%s: own photo of the operator, in both articles; its crop as he gave it, 4:3, the size of the file',
    (datei) => {
      const zeile = nachweise.split('\n').filter((z) => z.startsWith(`| \`bilder/${datei}\``));
      expect(zeile, 'its row').toHaveLength(1);
      expect(zeile[0]).toContain('eigenes Foto, Andreas Bauer, Januar 2027');
      expect(zeile[0]).toContain('`/blog/feuerstahl-benutzen/`');
      expect(zeile[0]).toContain('`/en/blog/how-to-use-a-ferro-rod/`');
      const name = datei.replace(/\./g, '\\.');
      const m = new RegExp(
        `^- \`${name}\`: (\\d+)/(\\d+)/(\\d+)/(\\d+) aus (\\d+) × (\\d+), 4:3, (\\d+) × (\\d+)`,
        'm',
      ).exec(nachweise);
      expect(m, 'its crop').not.toBeNull();
      const [links, oben, breite, hoehe, W, H, zielB, zielH] = m!.slice(1).map(Number);
      expect([links, oben, breite, hoehe], 'the crop of the operator').toEqual(ZUSCHNITTE[datei]);
      expect([W, H], 'from the original').toEqual([1536, 1152]);
      expect(links + breite <= W && oben + hoehe <= H, 'inside the original').toBe(true);
      expect(breite * 3, '4:3').toBe(hoehe * 4);
      expect(bildmasse(readFileSync(new URL(datei, BILDER))), 'the file').toEqual([{ breite: zielB, hoehe: zielH }]);
      expect([zielB, zielH], 'the size of the crop').toEqual([breite, hoehe]);
    },
  );

  /** German wording of the order and its English term: a row of the glossary, and each in its article. */
  const BEGRIFFE: [string, string][] = [
    ['im passenden Winkel', 'at a suitable angle'],
    ['Welcher Winkel passt zu deinem Striker?', 'Which angle suits your striker?'],
    ['Flacher Striker mit ausgeprägtem Grat', 'flat striker with a pronounced burr'],
    ['Striker mit 90°-Kante', 'striker with a 90° edge'],
    // the sentences corrected on 1 January 2027, a row each
    [
      'Gemeint ist der Winkel zwischen Striker und Stab, auf der Seite zur Stabspitze.',
      'This means the angle between striker and rod, on the side facing the tip of the rod.',
    ],
    [
      'Halte den Striker flach zum Stab, zwischen 20° und 30°.',
      'Hold the striker flat to the rod, at an angle between 20° and 30°.',
    ],
    ['Beide Winkel sind am Foto abgelesen.', 'Both angles were read off the photos.'],
    // step 4 of the numbered steps (1 January 2027), with both ranges
    [
      'Der Winkel passt zum Striker: mit ausgeprägtem Grat flach halten, zwischen 20° und 30°, mit 90°-Kante steiler, zwischen 60° und 70°.',
      'The angle suits the striker: hold one with a pronounced burr flat, between 20° and 30°, and one with a 90° edge more steeply, between 60° and 70°.',
    ],
  ];
  /**
   * The row of the first wording, replaced the same day; the ranges and the remark before the operator's answer; the
   * point of the checklist without the ranges and the point on the angle in the list on the striker, both gone with the
   * numbered steps the same day.
   */
  const GLOSSAR_ERSETZT = [
    'mit ausgeprägtem Grat flach halten, mit 90°-Kante steiler.',
    'hold one with a pronounced burr flat, one with a 90° edge more steeply.',
    'Der Winkel richtet sich nach dem Striker',
    'The angle depends on the striker',
    'Winkel am Foto abgelesen, zur Stabspitze hin',
    'angle read off the photo, towards the tip of the rod',
    'zwischen 10° und 30°',
    'between 10° and 30°',
    '„Halte ihn steiler“',
    '„Hold it more steeply“',
  ];
  /** The sentence on the 90° edge, German and English: in the remark of the row „Striker mit 90°-Kante“. */
  const STEILER: [string, string] = [
    'Halte ihn steiler, zwischen 60° und 70°.',
    'Hold it more steeply, at an angle between 60° and 70°.',
  ];
  const zeilen = readFileSync(new URL('glossar.md', DOCS), 'utf8')
    .split('\n')
    .filter((z) => z.startsWith('|'))
    .map((z) =>
      z
        .split('|')
        .slice(1, -1)
        .map((c) => c.trim()),
    );
  /** The text of an article as read: the words of its links, without bold marks. */
  const gelesen = (f: Fassung) =>
    quelle(f)
      .zeilen.join('\n')
      .replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1')
      .replace(/\*\*/g, '')
      .toLowerCase();
  const de = gelesen(FASSUNGEN.de);
  const en = gelesen(FASSUNGEN.en);

  it.each(BEGRIFFE)('„%s“ / "%s": in the glossary, and each in its article', (deutsch, englisch) => {
    expect(
      zeilen.filter(
        (z) => z[0]?.toLowerCase().startsWith(deutsch.toLowerCase()) && z[1]?.toLowerCase() === englisch.toLowerCase(),
      ),
      'its row',
    ).toHaveLength(1);
    expect(de, 'German article').toContain(deutsch.toLowerCase());
    expect(en, 'English article').toContain(englisch.toLowerCase());
  });

  it('the row of the first wording („zur Stabspitze hin“ / "towards the tip of the rod"), the old ranges, the point of the checklist and the point on the angle in the list on the striker gone from the glossary', () => {
    const glossar = readFileSync(new URL('glossar.md', DOCS), 'utf8');
    for (const alt of GLOSSAR_ERSETZT) expect(glossar).not.toContain(alt);
  });

  it('the sentence on the 90° edge with its range: in the remark of the row „Striker mit 90°-Kante“, German and English paired, each in its article', () => {
    const [deutsch, englisch] = STEILER;
    const zeile = zeilen.filter((z) => z[0] === 'Striker mit 90°-Kante' && z[1] === 'striker with a 90° edge');
    expect(zeile, 'its row').toHaveLength(1);
    expect(zeile[0][2], 'its remark').toContain(`„${deutsch}“: „${englisch}“`);
    expect(de, 'German article').toContain(deutsch.toLowerCase());
    expect(en, 'English article').toContain(englisch.toLowerCase());
  });
});
