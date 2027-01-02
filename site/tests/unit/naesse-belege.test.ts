// The two independent tests of fire starters when wet, GearJunkie and CNN Underscored (found on 2 January 2027, added
// with the operator's approval of the same day), German and English, on the source files (no build, no browser):
// - the buying article (blog/feuerstahl-worauf-achten.md and its translation blog-en/buying-a-ferro-rod.md) lists each
//   of them once, accessed on 2 January 2027, and both languages list the same addresses in the same order. What the
//   article says of them, and that its old sentence on missing independent evidence is gone: kauf-aufbau.test.ts.
// - the item „Bei Nässe“ / "When wet" of the test method (src/texte/testmethodik.md, src/texte/en/testmethodik.md)
//   stands once and word for word: the manufacturers' claim as before, both tests linked to the addresses of the
//   sources of the buying article, then the specification as it stood before 2 January 2027. „Unabhängige Belege“ /
//   "independent evidence" is nowhere in the file. That the page shows the whole Markdown: testmethode.test.ts.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sammlungAusDateien } from './sammlungen';

type Sprache = 'de' | 'en';

const GEARJUNKIE = 'https://gearjunkie.com/best-camp-emergency-match-lighter-fire-starter';
const CNN = 'https://amp.cnn.com/cnn/cnn-underscored/reviews/best-fire-starter';

const quellen = (sprache: Sprache) =>
  (sprache === 'de'
    ? sammlungAusDateien('blog').find((a) => a.id === 'feuerstahl-worauf-achten')
    : sammlungAusDateien('blog-en').find((a) => a.data.original === 'feuerstahl-worauf-achten')
  )?.data.quellen ?? [];

const METHODE: Record<Sprache, { datei: string; punkt: string; alt: string }> = {
  de: {
    datei: '../../src/texte/testmethodik.md',
    punkt: [
      '- **Bei Nässe:** Laut Herstellern funktionieren ihre Stäbe auch nass, zum Beispiel laut [Light My Fire](https://lightmyfire.com/products/swedish-firesteel-army-2in1).',
      `Im Test von [CNN Underscored](${CNN}) zündeten nasse Feuerstarter dagegen oft erst nach vielen Zügen oder erst, als sie wieder trocken waren. Im Test von [GearJunkie](${GEARJUNKIE}) war ein durchnässter Feuerstarter unbrauchbar, bis er abgewischt war. Deshalb prüfe ich es selbst.`,
      '**Festlegung:** Vor jedem Durchgang liegen Stab und Striker eine Minute vollständig in Leitungswasser. Ich nehme sie heraus, schüttle sie kurz ab und beginne sofort, mit nassen Händen. Der Zunder bleibt trocken, denn laut dem Survival-Handbuch FM 21-76 der US-Army muss er vollständig trocken sein ([FM 21-76, Kapitel Firecraft](https://landsurvival.com/07.htm)). Ich prüfe hier also Stab, Striker und Griff, nicht den Zunder. Den Median aus fünf Durchgängen vergleiche ich mit dem trockenen Median.',
    ].join(' '),
    alt: 'Unabhängige Belege',
  },
  en: {
    datei: '../../src/texte/en/testmethodik.md',
    punkt: [
      '- **When wet:** According to manufacturers, their rods work when wet, for example according to [Light My Fire](https://lightmyfire.com/products/swedish-firesteel-army-2in1).',
      `In the [CNN Underscored](${CNN}) test, however, wet fire starters often lit the tinder only after many strikes, or only once they were dry again. In the [GearJunkie](${GEARJUNKIE}) test, a soaked fire starter was useless until it was wiped dry. I therefore check it myself.`,
      '**Specification:** Before each round, the rod and striker are fully immersed in tap water for one minute. I take them out, briefly shake them off and begin immediately, with wet hands. The tinder stays dry, because according to the US Army survival manual FM 21-76 it must be completely dry ([FM 21-76, Firecraft chapter](https://landsurvival.com/07.htm)). I am therefore testing the rod, striker and handle here, not the tinder. I compare the median of five rounds with the dry median.',
    ].join(' '),
    alt: 'independent evidence',
  },
};

describe('the two tests of fire starters when wet (2 January 2027)', () => {
  it('stand in the sources of the buying article, once each, accessed on 2 January 2027; both languages list the same addresses in the same order', () => {
    const q = { de: quellen('de'), en: quellen('en') };
    for (const sprache of ['de', 'en'] as const) {
      for (const url of [GEARJUNKIE, CNN]) {
        const treffer = q[sprache].filter((e) => e.url === url);
        expect(
          treffer.map((e) => e.abgerufen.toISOString().slice(0, 10)),
          `${sprache}: ${url}`,
        ).toEqual(['2027-01-02']);
      }
    }
    expect(q.en.map((e) => e.url)).toEqual(q.de.map((e) => e.url));
  });

  it.each(['de', 'en'] as const)(
    'are linked in the item on wet conditions of the test method (%s); the specification after them is unchanged',
    (sprache) => {
      const { datei, punkt, alt } = METHODE[sprache];
      const text = readFileSync(new URL(datei, import.meta.url), 'utf8');
      const start = punkt.slice(0, punkt.indexOf(':**') + 3);
      expect(text.split('\n').filter((z) => z.startsWith(start))).toEqual([punkt]);
      expect(text).not.toContain(alt);
    },
  );
});
