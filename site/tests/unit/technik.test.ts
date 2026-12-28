// The patterns of tests/e2e/technik.ts with synthetic text blocks (operator's decision of 23 December 2026, site/CLAUDE.md,
// "Stil": children and beginners hold the striker still and pull the rod back, the rod hangs in the air; experienced
// users push). Runs in "npm test"; tests/e2e/technik.spec.ts checks every delivered page.
// Found must be every sentence the operator replaced on 23 December 2026 (package 10, German and English, written out
// below as they stood), the sentence replaced on 28 December 2026 (the tinder pushed away with the striker,
// „wegzuschieben“ / "shoving", in the article on paracord and shock cord; site/CLAUDE.md: no text speaks of it) and a few
// more of the same kind (the infinitive with „zu“, every form of "shove"); not found the sentences that replaced them,
// sentences for experienced users, negations („liegt nicht auf dem Boden“) and words that only look alike (Messschieber,
// stabil, aufzuschieben, shovel, "on grounds relating to", non-flammable ground under the tinder).
import { describe, expect, it } from 'vitest';
import { htmlBloecke, markdownBloecke, technikFunde, type Art } from '../e2e/technik';

type Sprache = 'de' | 'en';

/** The kinds found in one block. */
const arten = (block: string, sprache: Sprache): Art[] => [
  ...new Set(technikFunde([block], sprache).map((f) => f.art)),
];

const ALT: [Sprache, string, Art[]][] = [
  // German, as it stood before 23 December 2026
  ['de', 'Die Zugrichtung zeigt vom Körper und von anderen Menschen weg.', ['zugrichtung']],
  [
    'de',
    'Es schlägt immer nur ein Kind Funken, Zuschauer stehen mit Abstand und nicht in Zugrichtung.',
    ['zugrichtung'],
  ],
  [
    'de',
    'Funken fliegen in Zugrichtung. Sie können trockenes Gras, Laub, Haare oder Kleidung entzünden.',
    ['zugrichtung'],
  ],
  ['de', 'Funken fliegen in Zugrichtung.', ['zugrichtung']],
  ['de', 'Funken fliegen in Zugrichtung. Halte dein Gesicht aus der Flugbahn.', ['zugrichtung']],
  [
    'de',
    'Ist dein Kind Linkshänder, lass es die Hände so verteilen, wie es sich für das Kind sicher anfühlt. Achte nur darauf, dass die Zugrichtung trotzdem vom Körper weg zeigt.',
    ['zugrichtung'],
  ],
  [
    'de',
    'Ohne Zunder üben. Das Kind übt die Bewegung erst einmal trocken. Die Spitze des Stabs steht dabei fest auf dem Boden oder auf einer nicht brennbaren Unterlage.',
    ['boden'],
  ],
  ['de', 'Hat es genug Kraft, den Stab fest auf den Untergrund zu drücken, ohne dass er wegrutscht?', ['boden']],
  ['de', 'Wenn der Stab Kontakt zum Boden hat, sind auch kontrolliertere Funken möglich.', ['boden']],
  [
    'de',
    'Die scharfe Kante sollte in einem Winkel zwischen 10° und 30° mit ausreichend Geschwindigkeit und kontrolliertem Druck am Stab entlanggeschoben werden.',
    ['schieben'],
  ],
  ['de', 'Den Striker mit Kraft und Geschwindigkeit vom Körper wegschieben.', ['schieben']],
  [
    'de',
    'Arbeitsweg: Wie lang ist die Strecke, über die der Striker fährt, und wie nah kommen die Finger der haltenden Hand daran? Lässt sich die Bewegung vom Körper weg ausführen?',
    ['schieben'],
  ],
  // German, as it stood before 28 December 2026 (verbindung-shockcord-worauf-achten, the link text without its target)
  [
    'de',
    'Ein weiterer Punkt ist die Schabtechnik (Artikel zu den Schabtechniken folgt). Bei der Pullback-Technik wird zum Beispiel zwar mehr Paracord für die Bewegung benötigt, dafür ist die Gefahr niedriger, den Zunder mit dem Striker wegzuschieben.',
    ['schieben'],
  ],
  // German, more of the same kind
  ['de', 'Achte darauf, den Zunder nicht mit dem Striker wegzuschieben.', ['schieben']],
  ['de', 'Es braucht Übung, den Striker am Stab entlangzuschieben.', ['schieben']],
  ['de', 'Versuche, den Striker vom Körper wegzuschieben.', ['schieben']],
  ['de', 'Am Anfang fällt es leichter, den Striker am Feuerstahl nach vorn vorzuschieben.', ['schieben']],
  ['de', 'Halte den Striker in der rechten Hand. Zieh vom Körper weg.', ['schieben']],
  ['de', 'Setz den Striker oben an und schieb ihn am Stab nach unten.', ['schieben']],
  ['de', 'Stell den Feuerstab auf einen nicht brennbaren Boden.', ['boden']],
  ['de', 'Den Stab zurückziehen. Er steht dabei fest auf dem Untergrund.', ['boden']],
  ['de', 'Der Stab hat dabei Kontakt zum Boden. Geübte kennen das.', ['boden']],
  ['de', 'Die Funken fliegen in Zugrichtungen, die du nicht erwartest.', ['zugrichtung']],
  // English, as it stood before 23 December 2026
  ['en', 'The direction of the strike points away from the body and from other people.', ['zugrichtung']],
  [
    'en',
    'Only one child strikes sparks at a time; onlookers stand at a distance and not in the direction of the strike.',
    ['zugrichtung'],
  ],
  [
    'en',
    'Sparks fly in the direction of the strike. They can ignite dry grass, leaves, hair or clothing.',
    ['zugrichtung'],
  ],
  ['en', 'Sparks fly in the direction of the strike.', ['zugrichtung']],
  ['en', 'Sparks fly in the direction of the strike. Keep your face out of their path.', ['zugrichtung']],
  [
    'en',
    'If your child is left-handed, let them arrange their hands in whatever way feels safe to them. Just make sure that the direction of the strike still points away from the body.',
    ['zugrichtung'],
  ],
  [
    'en',
    'Practising without tinder. The child first practises the movement dry. The tip of the rod rests firmly on the ground or on a non-flammable base.',
    ['boden'],
  ],
  ['en', 'Do they have enough strength to press the rod firmly onto the ground without it slipping?', ['boden']],
  ['en', 'If the rod is in contact with the ground, more controlled sparks are possible too.', ['boden']],
  [
    'en',
    'The sharp edge should be pushed along the rod at an angle between 10° and 30°, with enough speed and controlled pressure.',
    ['schieben'],
  ],
  ['en', 'Push the striker away from your body with force and speed.', ['schieben']],
  [
    'en',
    'Striking path: How long is the distance over which the striker moves, and how close do the fingers of the holding hand come to it? Can the movement be made away from the body?',
    ['schieben'],
  ],
  // English, as it stood before 28 December 2026 (paracord-or-shock-cord, the link text without its target)
  [
    'en',
    'Another point is the scraping technique (an article on scraping techniques will follow). With the pull-back technique, for example, you need more paracord for the movement, but the risk of shoving the tinder away with the striker is lower.',
    ['schieben'],
  ],
  // English, more of the same kind
  ['en', 'Shove the striker down the rod.', ['schieben']],
  ['en', 'Take care that the striker never shoves the tinder off its base.', ['schieben']],
  ['en', 'Shoved along the ferro rod, the striker throws sparks.', ['schieben']],
  ['en', 'Place the rod on non-flammable ground.', ['boden']],
  ['en', 'Pull the rod back. It rests on the ground while you do so.', ['boden']],
  ['en', 'Inexperienced users push the striker along the rod.', ['schieben']],
  ['en', 'Watch the strike direction of your child.', ['zugrichtung']],
];

const NEU: [Sprache, string][] = [
  // German, as approved on 23 December 2026
  [
    'de',
    'Die scharfe Kante flach zum Stab halten, in einem Winkel zwischen 10° und 30°. Mit ausreichend Geschwindigkeit und kontrolliertem Druck schaben.',
  ],
  [
    'de',
    'Kinder und Anfänger: Den Striker ruhig halten, so stößt diese Hand nicht in den Zunder. Den Stab zurückziehen. Er liegt dabei nicht auf dem Boden auf, sondern hängt in der Luft, damit er sich besser zurückziehen lässt.',
  ],
  ['de', 'Geübte: Den Striker am Stab entlangschieben, vom Körper weg.'],
  ['de', 'Geübte: Hat der Stab beim Schieben Kontakt zum Boden, sind auch kontrolliertere Funken möglich.'],
  ['de', 'Der Striker ist flach gehalten.'],
  ['de', 'Den Striker ruhig halten und den Stab mit Kraft und Geschwindigkeit zurückziehen.'],
  [
    'de',
    'Wenn zu wenige oder keine Funken kommen, das Ganze noch einmal im Stehen und ohne Zunder wiederholen, um es mit mehr Bewegungsfreiheit zu testen.',
  ],
  ['de', 'Ohne Zunder üben. Das Kind übt die Bewegung erst einmal trocken, über einer nicht brennbaren Unterlage.'],
  [
    'de',
    'Striker ruhig halten. Für den Anfang bietet es sich an, den Striker ruhig zu halten und den Stab zurückzuziehen. So bleibt die Hand mit dem Striker an einer Stelle und stößt nicht in den Zunder. Der Stab liegt nicht auf dem Boden auf, er hängt in der Luft. Dann lässt er sich besser zurückziehen.',
  ],
  ['de', 'Hat es genug Kraft, den Striker ruhig zu halten und gleichzeitig den Stab zurückzuziehen?'],
  ['de', 'Achte dann besonders darauf, wohin die Funken fliegen.'],
  ['de', 'Funken können trockenes Gras, Laub, Haare oder Kleidung entzünden.'],
  [
    'de',
    'Die Funken fliegen möglichst zielgerichtet ins Zundernest, nie auf das Kind selbst oder auf andere Menschen.',
  ],
  ['de', 'Es schlägt immer nur ein Kind Funken, Zuschauer stehen mit Abstand und nicht in Flugrichtung der Funken.'],
  ['de', 'Halte dein Gesicht aus der Flugbahn der Funken.'],
  [
    'de',
    'Aufbau: Der Zunder liegt auf der feuerfesten Unterlage hinter einem Windschutz. Zu Beginn jedes Zugs ist die Stabspitze direkt am Zunder. Der Stab liegt nicht auf, er hängt in der Luft.',
  ],
  [
    'de',
    'Arbeitsweg: Wie lang ist die Strecke, an der der Striker schabt, und wie nah kommen die Finger der haltenden Hand daran? Lassen sich die Funken gezielt auf den Zunder richten?',
  ],
  ['de', 'Den Feuerstab möglichst nah am Zunder ansetzen.'],
  // German, as approved on 28 December 2026
  [
    'de',
    'Ein weiterer Punkt ist die Schabtechnik (Artikel zu den Schabtechniken folgt). Bei der Pullback-Technik hältst du zum Beispiel den Striker starr und ziehst den Stab zurück. Dafür wird zwar mehr Paracord für die Bewegung benötigt, aber der Zunder bleibt eher an seinem Platz.',
  ],
  // German, for experienced users, without the rod or the striker in the block, look-alikes of „zuschieben“
  ['de', 'Geübte: Es braucht Übung, den Striker am Stab entlangzuschieben.'],
  ['de', 'Für Geübte ist es leichter, den Striker vom Körper wegzuschieben.'],
  ['de', 'Ein Windstoß reicht, um ein loses Zundernest wegzuschieben.'],
  ['de', 'Den Kauf eines Feuerstahls aufzuschieben lohnt sich nicht.'],
  // German, unchanged and look-alikes
  [
    'de',
    'Kleiner Zunder. Erst wenn die Bewegung sitzt, kommt eine kleine Menge Zunder auf nicht brennbarem Untergrund dazu. Eine kleine Menge brennt schnell wieder ab.',
  ],
  ['de', 'Der Untergrund ist frei von trockenem Gras und Laub.'],
  ['de', 'Durchmesser messe ich mit einem digitalen Messschieber, an drei Stellen des Stabs.'],
  ['de', 'Ein stabiler Griff am Striker hilft.'],
  ['de', 'Anfänger ziehen den Stab zurück, Geübte schieben den Striker am Stab entlang.'],
  ['de', 'Lege den Stab nach dem Üben nicht auf den Boden, sondern in die Tasche.'],
  ['de', 'Und wie bereite ich den Untergrund vor? Den Feuerstahl hatte ich schon.'],
  // English, as approved on 23 December 2026
  [
    'en',
    'Hold the sharp edge flat to the rod, at an angle between 10° and 30°. Scrape with enough speed and controlled pressure.',
  ],
  [
    'en',
    'Children and beginners: hold the striker still, so that this hand does not jab into the tinder. Pull the rod back. It does not rest on the ground while you do so but hangs in the air, which makes it easier to pull back.',
  ],
  ['en', 'Experienced users: push the striker along the rod, away from your body.'],
  [
    'en',
    'Experienced users: if the rod is in contact with the ground while you push, more controlled sparks are possible too.',
  ],
  ['en', 'Hold the striker still and pull the rod back with force and speed.'],
  ['en', 'Practising without tinder. The child first practises the movement dry, over a non-flammable base.'],
  [
    'en',
    'Holding the striker still. To begin with, it makes sense to hold the striker still and pull the rod back. That way the hand with the striker stays in one place and does not jab into the tinder. The rod does not rest on the ground; it hangs in the air. That makes it easier to pull back.',
  ],
  ['en', 'Do they have enough strength to hold the striker still and pull the rod back at the same time?'],
  ['en', 'In that case, pay particular attention to where the sparks fly.'],
  [
    'en',
    'The sparks fly into the tinder nest as accurately as possible, never at the child themselves or at other people.',
  ],
  [
    'en',
    'Only one child strikes sparks at a time; onlookers stand at a distance and not in the flight path of the sparks.',
  ],
  ['en', 'Keep your face out of the flight path of the sparks.'],
  [
    'en',
    'Set-up: The tinder lies on a fireproof surface behind a windbreak. At the start of each strike the rod tip is right at the tinder. The rod does not rest on anything; it hangs in the air.',
  ],
  [
    'en',
    'Striking path: How long is the section the striker scrapes along, and how close do the fingers of the holding hand come to it? Can the sparks be aimed precisely at the tinder?',
  ],
  // English, as approved on 28 December 2026
  [
    'en',
    'Another point is the scraping technique (an article on scraping techniques will follow). With the pull-back technique, for example, you hold the striker still and pull the rod back. You need more paracord for the movement, but the tinder is more likely to stay in place.',
  ],
  // English, for experienced users, without the rod or the striker in the block, look-alikes of "shove"
  ['en', 'Experienced users: shove the striker along the rod, away from your body.'],
  ['en', 'A gust of wind is enough to shove a loose tinder nest aside.'],
  ['en', 'Clear the snow with a shovel before you use the ferro rod.'],
  // English, unchanged and look-alikes
  [
    'en',
    'A little tinder. Only once the movement is second nature is a small amount of tinder added, on non-flammable ground. A small amount burns out quickly.',
  ],
  ['en', 'The ground is clear of dry grass and leaves.'],
  ['en', 'You can object to the processing at any time on grounds relating to your particular situation.'],
  ['en', 'Children pull the rod back; experienced users push the striker along it.'],
  ['en', 'The rod doesn’t touch the ground.'],
  ['en', 'Sparks fly in the direction you aim them.'],
];

describe('technikFunde', () => {
  it.each(ALT)('%s: found in „%s“: %j', (sprache, block, erwartet) => {
    expect(arten(block, sprache)).toEqual(erwartet);
  });

  it.each(NEU)('%s: nothing in „%s“', (sprache, block) => {
    expect(technikFunde([block], sprache)).toEqual([]);
  });

  it('each language only with its own patterns: the German words in an English block are not checked, and back', () => {
    expect(technikFunde(['Funken fliegen in Zugrichtung.'], 'en')).toEqual([]);
    expect(technikFunde(['Sparks fly in the direction of the strike.'], 'de')).toEqual([]);
  });

  it('names the sentence, not the block: the other sentences of a block stay out of the finding', () => {
    expect(
      technikFunde(['Den Stab zurückziehen. Wenn der Stab Kontakt zum Boden hat, kommen mehr Funken.'], 'de'),
    ).toEqual([{ art: 'boden', satz: 'Wenn der Stab Kontakt zum Boden hat, kommen mehr Funken.' }]);
  });

  it('the label for experienced users counts only at the start of its own block', () => {
    expect(arten('Geübte: Den Striker am Stab entlangschieben.', 'de')).toEqual([]);
    expect(technikFunde(['Geübte:', 'Den Striker am Stab entlangschieben.'], 'de')).toHaveLength(1);
    expect(arten('Kinder: Den Striker am Stab entlangschieben. Geübte: schneller.', 'de')).toEqual(['schieben']);
  });
});

describe('htmlBloecke', () => {
  it('a block per paragraph, list item, cell and heading; inline tags removed without a gap; entities decoded', () => {
    const html =
      '<main><h2 id="x">Kurz gesagt</h2><ul><li><strong>Geübte:</strong> Den Striker am Stab <em>entlang</em>schieben.</li>' +
      '<li>Den Stab zurückziehen.<ul><li>Innen</li></ul></li></ul><p>Der Artikel „<a href="/blog/x/">Titel</a>“&nbsp;hilft.</p>' +
      '<table><tr><td>Zelle&#32;eins</td><td>Zelle zwei</td></tr></table></main>';
    expect(htmlBloecke(html)).toEqual([
      'Kurz gesagt',
      'Geübte: Den Striker am Stab entlangschieben.',
      'Den Stab zurückziehen.',
      'Innen',
      'Der Artikel „Titel“ hilft.',
      'Zelle eins',
      'Zelle zwei',
    ]);
  });

  it('text attributes and the strings of the JSON-LD are blocks of their own; comments, scripts and styles are not read', () => {
    const html =
      '<head><title>Seite</title><meta name="description" content="Stab zurückziehen."><style>p{}</style>' +
      '<script type="application/ld+json">{"@type":"BlogPosting","description":"Funken fliegen in Zugrichtung."}</script>' +
      '<script>const x = "Funken fliegen in Zugrichtung.";</script></head><body><!-- Zugrichtung -->' +
      '<img src="/a.webp" alt="Ein Feuer auf dem Waldboden."></body>';
    const bloecke = htmlBloecke(html);
    expect(bloecke).toEqual(
      expect.arrayContaining([
        'Seite',
        'Stab zurückziehen.',
        'Funken fliegen in Zugrichtung.',
        'Ein Feuer auf dem Waldboden.',
      ]),
    );
    expect(bloecke.filter((b) => b.includes('Zugrichtung'))).toEqual(['Funken fliegen in Zugrichtung.']);
    expect(bloecke.join(' ')).not.toContain('const x');
  });
});

describe('markdownBloecke', () => {
  it('a block per line, without the marks of lists, headings, quotes, bold and links; each table cell a block', () => {
    const md =
      '# Titel\n\n> Kurzbeschreibung.\n\n## Kurz gesagt\n\n- **Geübte:** Den Striker [am Stab](../x/) entlangschieben.\n' +
      '1. **Zuschauen.** Du schlägst Funken.\n\n| Kopf | Zelle mit Stab |\n| --- | --- |\n\nAdresse: https://www.example.org/x/';
    expect(markdownBloecke(md)).toEqual([
      'Titel',
      'Kurzbeschreibung.',
      'Kurz gesagt',
      'Geübte: Den Striker am Stab entlangschieben.',
      'Zuschauen. Du schlägst Funken.',
      'Kopf',
      'Zelle mit Stab',
      '---',
      '---',
      'Adresse:',
    ]);
  });

  it('a feed: the text of each element', () => {
    const xml =
      '<rss><channel><item><title>Titel</title><description>Funken fliegen in Zugrichtung.</description></item></channel></rss>';
    expect(markdownBloecke(xml)).toEqual(['Titel', 'Funken fliegen in Zugrichtung.']);
  });
});
