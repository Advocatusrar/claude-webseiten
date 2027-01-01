// The patterns of tests/e2e/technik.ts with synthetic text blocks (operator's decision of 23 December 2026, site/CLAUDE.md,
// "Stil": children and beginners hold the striker still and pull the rod back, the rod hangs in the air; experienced
// users push). Runs in "npm test"; tests/e2e/technik.spec.ts checks every delivered page.
// Found must be every sentence the operator replaced on 23 December 2026 (package 10, German and English, written out
// below as they stood), the sentence replaced on 28 December 2026 (the tinder pushed away with the striker,
// „wegzuschieben“ / "shoving", in the article on paracord and shock cord; site/CLAUDE.md: no text speaks of it), the
// set-up of the ignition tests replaced on 30 December 2026 (the tip of the rod right at the tinder at the start;
// .claude/rules/artikel.md: the hand with the striker lies there) and a few more of the same kind (the infinitive with
// „zu“, every form of "shove"); not found the sentences that replaced them, the section on the angle of the striker
// approved on 1 January 2027 (with „Stabspitze“ / "tip of the rod" and „aufsitzt“, no tinder and no ground; as corrected
// the same day; the ranges of both strikers as the operator gave them that day), the numbered steps of that day in the
// same article (the hand with the striker right beside the tinder and the tip only aimed, the rod in the air, children
// and beginners holding the striker still; step 4 with the ranges), the sentence on children in the striker
// article of that day (rod and „drücken“ / "press", no ground), the two sentences of that day on the Silent Bushcraft
// XXXL in the articles on paracord and on children (rod, striker and cord, no ground), sentences for experienced users,
// negations
// („liegt nicht auf dem Boden“, „nicht die Stabspitze“), the tip aimed at the tinder and words that only look alike
// (Messschieber, stabil, aufzuschieben, shovel, "on grounds relating to", non-flammable ground under the tinder).
// The closeness to the tinder counts for the tip only where it belongs to the tip (decision of 30 December 2026): not
// found a sentence in which the hand with the striker lies right beside the tinder and the tip only aims, in either
// order; found the tip right at the tinder in front of or after the closeness, the tip named together with the striker,
// a second closeness that belongs to the tip, and a hand that only holds the tip. Also found: the accusative, the tinder
// nest and the edge of the tinder („ans Zundernest“, „neben das Zundernest“, „an den Rand des Zunders“, "to the edge of
// the tinder") and the troubleshooting case replaced on 30 December 2026, whose tip alone is the tip of the rod because
// its block names the rod; not found a negation right before the closeness, the tip alone in a block without the rod
// and the advice "Tip:".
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
  // The set-up of the ignition tests as it stood before 30 December 2026 (src/texte/testmethodik.md, German and English)
  [
    'de',
    'Aufbau: Der Zunder liegt auf der feuerfesten Unterlage hinter einem Windschutz. Zu Beginn jedes Zugs ist die Stabspitze direkt am Zunder. Der Stab liegt nicht auf, er hängt in der Luft.',
    ['stabspitze'],
  ],
  [
    'en',
    'Set-up: The tinder lies on a fireproof surface behind a windbreak. At the start of each strike the rod tip is right at the tinder. The rod does not rest on anything; it hangs in the air.',
    ['stabspitze'],
  ],
  // The tip of the rod right at the tinder, more of the same kind
  ['de', 'Halte die Spitze des Feuerstahls dicht an den Zunder und zieh den Stab zurück.', ['stabspitze']],
  ['de', 'Setz die Stabspitze knapp neben dem Zundernest an.', ['stabspitze']],
  ['de', 'Die Spitze des Stabs liegt zu Beginn nah am trockenen Zunder.', ['stabspitze']],
  ['en', 'Hold the tip of the ferro rod close to the tinder and pull the rod back.', ['stabspitze']],
  ['en', 'Start with the rod tip just above the tinder nest.', ['stabspitze']],
  // The closeness belongs to the tip (decision of 30 December 2026): before or after it, named together with the
  // striker, a second closeness after the hand's, a hand that only holds
  ['de', 'Die Stabspitze liegt direkt am Zunder.', ['stabspitze']],
  ['de', 'Direkt am Zunder liegt die Stabspitze.', ['stabspitze']],
  ['de', 'Die Stabspitze und der Striker liegen dicht am Zunder.', ['stabspitze']],
  [
    'de',
    'Leg die Hand mit dem Striker dicht neben den Zunder und halte die Stabspitze direkt am Zunder.',
    ['stabspitze'],
  ],
  ['de', 'Halte die Stabspitze mit der rechten Hand dicht an den Zunder.', ['stabspitze']],
  ['en', 'The rod tip lies right at the tinder.', ['stabspitze']],
  ['en', 'Right at the tinder is the rod tip.', ['stabspitze']],
  ['en', 'The rod tip and the striker are right beside the tinder.', ['stabspitze']],
  ['en', 'The tip of the rod and the striker are right beside the tinder.', ['stabspitze']],
  [
    'en',
    'Put the hand holding the striker right beside the tinder and hold the rod tip right at the tinder.',
    ['stabspitze'],
  ],
  ['en', 'Hold the rod tip with your right hand close to the tinder.', ['stabspitze']],
  // The closeness also with the accusative, the tinder nest and the edge of the tinder (30 December 2026)
  ['de', 'Halte die Stabspitze dicht ans Zundernest.', ['stabspitze']],
  ['de', 'Leg die Stabspitze dicht neben das Zundernest.', ['stabspitze']],
  ['de', 'Setz die Stabspitze dicht an den Rand des Zunders.', ['stabspitze']],
  ['en', 'Hold the rod tip close to the edge of the tinder.', ['stabspitze']],
  // The troubleshooting case „Funken landen daneben“ as it stood before 30 December 2026 (Funkenhilfe.astro): the tip
  // alone is the tip of the rod, because the block names the rod
  [
    'de',
    'Setz die Spitze dicht an den Rand des Zunders und richte sie auf die feinen Fasern. Halte den Striker ruhig und zieh den Stab zurück.',
    ['stabspitze'],
  ],
  [
    'en',
    'Set the tip close to the edge of the tinder and point it at the fine fibres. Hold the striker still and pull the rod back.',
    ['stabspitze'],
  ],
];

const NEU: [Sprache, string][] = [
  // German, as approved on 23 December 2026 (the first and the fifth replaced on 1 January 2027, see below)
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
  // German, as approved on 30 December 2026 (the hand with the striker right at the tinder at the start)
  [
    'de',
    'Aufbau: Der Zunder liegt auf der feuerfesten Unterlage hinter einem Windschutz. Zu Beginn jedes Zugs liegt die Hand mit dem Striker dicht am Zunder. Der Stab liegt nicht auf, er hängt in der Luft.',
  ],
  [
    'de',
    'Leg die Hand mit dem Striker dicht neben den Zunder und halte sie ruhig. Richte die Stabspitze auf die feinen Fasern und zieh den Stab zurück.',
  ],
  [
    'de',
    'Arbeitsweg: Wie lang ist die Strecke, an der der Striker schabt, und wie nah kommen die Finger der haltenden Hand daran? Lassen sich die Funken gezielt auf den Zunder richten?',
  ],
  ['de', 'Den Feuerstab möglichst nah am Zunder ansetzen.'],
  // German, the tip of the rod: aimed at the tinder, negated, for experienced users (30 December 2026)
  ['de', 'Dicht am Zunder liegt die Hand mit dem Striker, nicht die Stabspitze.'],
  ['de', 'Richte die Stabspitze auf den Zunder und zieh den Stab zurück.'],
  ['de', 'Wohin zeigt die Stabspitze?'],
  ['de', 'Geübte: Setz die Stabspitze direkt am Zunder auf und schieb den Striker am Stab entlang.'],
  // German, the hand with the striker beside the tinder, the tip only aimed, in one sentence (30 December 2026)
  ['de', 'Leg die Hand mit dem Striker dicht neben den Zunder und richte die Stabspitze auf die feinen Fasern.'],
  ['de', 'Richte die Stabspitze auf die feinen Fasern und leg die Hand mit dem Striker dicht neben den Zunder.'],
  ['de', 'Am Anfang liegt die Striker-Hand dicht am Zunder, die Stabspitze zeigt auf die Fasern.'],
  // German, the closeness negated; the tip alone in a block without the rod (30 December 2026)
  ['de', 'Die Stabspitze liegt nicht direkt am Zunder.'],
  ['de', 'Setz die Spitze dicht an den Rand des Zunders.'],
  // German, as approved on 1 January 2027 (the angle of the striker, „Feuerstahl richtig benutzen“), with the alt texts
  // of its two photos
  [
    'de',
    'Glänzendes Metall freilegen, Striker im passenden Winkel ruhig halten, Stab zurückziehen: So schlagen Anfänger die ersten Funken mit dem Feuerstahl.',
  ],
  [
    'de',
    'So kommen Funken: Glänzendes Metall freilegen, scharfe Kante im passenden Winkel anlegen. Anfänger: Striker (Schaber) ruhig halten, Stab zurückziehen.',
  ],
  ['de', 'Gemeint ist der Winkel zwischen Striker und Stab, auf der Seite zur Stabspitze.'],
  [
    'de',
    'Der Winkel richtet sich nach dem Striker, siehe die beiden Fotos unten. Mit ausreichend Geschwindigkeit und kontrolliertem Druck schaben.',
  ],
  [
    'de',
    'Flacher Striker mit ausgeprägtem Grat: Halte den Striker flach zum Stab, zwischen 20° und 30°. Auf dem Foto sind es etwa 21°.',
  ],
  [
    'de',
    'Striker mit 90°-Kante, hier der Sharpal 129N: Halte ihn steiler, zwischen 60° und 70°. Auf dem Foto sind es etwa 64°.',
  ],
  ['de', 'Beide Winkel sind am Foto abgelesen.'],
  ['de', 'Der Winkel passt zum Striker: mit ausgeprägtem Grat flach halten, mit 90°-Kante steiler.'],
  [
    'de',
    'Zwei Hände halten einen dunklen Stab mit hellem Holzgriff und einen flachen Striker, dessen Kante am oberen Ende des Stabs anliegt. Eingezeichnet ist der Winkel zwischen Striker und Stab: etwa 21°.',
  ],
  [
    'de',
    'Ein dunkler Stab mit Holzgriff über einer Baumscheibe. Eine Hand hält von hinten einen Striker mit orangefarbenem Ende, der nahe am Griff auf dem Stab aufsitzt. Eingezeichnet ist der Winkel zwischen Striker und Stab: etwa 64°.',
  ],
  // German, as approved on 1 January 2027 (the numbered steps in „Feuerstahl richtig benutzen“, steps 3 to 5 and the
  // first tip, bold keywords without their marks): the hand with the striker beside the tinder, the tip only aimed, the
  // rod in the air; the striker held still
  [
    'de',
    'Hinknien: Vor dem Zunder knien, um eine möglichst gute Position zu haben, und nah genug herangehen, damit der Funke auch ankommt. Die Hand mit dem Striker liegt dicht neben dem Zunder, die Stabspitze zeigt auf die feinen Fasern. Der Stab liegt nicht auf dem Boden auf, sondern hängt in der Luft, damit er sich besser zurückziehen lässt.',
  ],
  [
    'de',
    'Striker ansetzen: Die scharfe Kante ist nach unten zum Stab gerichtet. Den Striker möglichst weit oben am Stab ansetzen, nahe am Griff. Der Winkel passt zum Striker: mit ausgeprägtem Grat flach halten, zwischen 20° und 30°, mit 90°-Kante steiler, zwischen 60° und 70°.',
  ],
  [
    'de',
    'Stab zurückziehen: Kinder und Anfänger halten den Striker ruhig, so stößt diese Hand nicht in den Zunder. Den Stab mit Geschwindigkeit und kontrollierter Kraft zurückziehen. Wiederholen, bis der Zunder brennt.',
  ],
  [
    'de',
    'Wenn zu wenige oder keine Funken kommen, das Ganze noch einmal im Stehen und ohne Zunder wiederholen, um es mit mehr Bewegungsfreiheit zu testen. Dafür ein Stück von Zunder und Holz weggehen.',
  ],
  // German, as approved on 1 January 2027 (the striker article, „Passt jeder Striker zu jedem Stab?“): rod and „drücken“,
  // but no ground
  [
    'de',
    'Den Silent Bushcraft XXXL mit dem Sharpal empfehle ich für Kinder und Jugendliche bis 14 Jahre trotzdem: Beide haben einen großen Griff, das hilft bei wenig Handkraft. Kinder und Jugendliche drücken weniger fest, deshalb fällt der weiche Stab bei ihnen weniger ins Gewicht.',
  ],
  // German, as approved on 1 January 2027 (the articles on paracord, „Profitipps“, the whole item with the link text
  // without its target, and on children, the cell of the row „Verbindung“): rod, striker and cord, no ground, no pushing
  [
    'de',
    'Ein langer Strikergriff spart Schnur. Mit dem Sharpal 129N reichten 50 cm Schlaufenlänge rechnerisch bei allen 60 Zügen. Für sehr weiche Stäbe passt er nach meiner Einschätzung aber nicht. Bei mir sind das Ours Furtif XL, Exotac polySTRIKER XL und Silent Bushcraft XXXL. Beim Silent Bushcraft XXXL mache ich für Kinder eine Ausnahme.',
  ],
  [
    'de',
    'Eine Schnur zwischen Stab und Striker. Beim Silent Bushcraft XXXL geht das nicht, der Stab hat kein Loch dafür.',
  ],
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
  // English, as approved on 23 December 2026 (the first replaced on 1 January 2027, see below)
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
  // English, as approved on 30 December 2026
  [
    'en',
    'Set-up: The tinder lies on a fireproof surface behind a windbreak. At the start of each strike the hand holding the striker is right beside the tinder. The rod does not rest on anything; it hangs in the air.',
  ],
  [
    'en',
    'Put the hand holding the striker right beside the tinder and keep it still. Point the tip of the rod at the fine fibres and pull the rod back.',
  ],
  [
    'en',
    'Striking path: How long is the section the striker scrapes along, and how close do the fingers of the holding hand come to it? Can the sparks be aimed precisely at the tinder?',
  ],
  ['en', 'Place the rod as close to the tinder as possible.'],
  // English, the tip of the rod: aimed at the tinder, negated, for experienced users (30 December 2026)
  ['en', 'Right beside the tinder is the hand holding the striker, not the rod tip.'],
  ['en', 'Point the tip of the rod at the tinder and pull the rod back.'],
  ['en', 'Where is the tip of the rod pointing?'],
  ['en', 'Experienced users: set the rod tip right at the tinder and push the striker down the rod.'],
  // English, the hand with the striker beside the tinder, the tip only aimed, in one sentence (30 December 2026)
  ['en', 'Put the hand holding the striker right beside the tinder and point the tip of the rod at the fine fibres.'],
  ['en', 'Point the tip of the rod at the fine fibres and put the hand holding the striker right beside the tinder.'],
  ['en', 'At the start the striker is close to the tinder and the rod tip points at the fibres.'],
  // English, the closeness negated; the tip alone in a block without the rod; "Tip:" is advice, not the tip of the rod
  ['en', 'The rod tip is not right at the tinder.'],
  ['en', 'Set the tip close to the edge of the tinder.'],
  ['en', 'Tip: hold the rod close to the tinder.'],
  // English, as approved on 1 January 2027 (the angle of the striker, "Using a ferro rod properly"), with the alt texts of
  // its two photos
  [
    'en',
    'Expose the shiny metal, hold the striker still at a suitable angle, pull the rod back: how beginners strike their first sparks with a ferro rod.',
  ],
  [
    'en',
    'How to get sparks: Expose the shiny metal and set the sharp edge at a suitable angle. Beginners: hold the striker (scraper) still, pull the rod back.',
  ],
  ['en', 'This means the angle between striker and rod, on the side facing the tip of the rod.'],
  [
    'en',
    'The angle depends on the striker (see the two photos below). Scrape with enough speed and controlled pressure.',
  ],
  [
    'en',
    'Flat striker with a pronounced burr: Hold the striker flat to the rod, at an angle between 20° and 30°. In the photo it is about 21°.',
  ],
  [
    'en',
    'Striker with a 90° edge, here the Sharpal 129N: Hold it more steeply, at an angle between 60° and 70°. In the photo it is about 64°.',
  ],
  ['en', 'Both angles were read off the photos.'],
  ['en', 'The angle suits the striker: hold one with a pronounced burr flat, one with a 90° edge more steeply.'],
  [
    'en',
    'Two hands hold a dark rod with a light-coloured wooden handle and a flat striker whose edge rests against the upper end of the rod. The angle between striker and rod is marked: about 21°.',
  ],
  [
    'en',
    'A dark rod with a wooden handle above a log slice. A hand behind it holds a striker with an orange end, which sits on the rod close to the handle. The angle between striker and rod is marked: about 64°.',
  ],
  // English, as approved on 1 January 2027 (the numbered steps in "Using a ferro rod properly", steps 3 to 5 and the
  // first tip, bold keywords without their marks)
  [
    'en',
    'Kneel down: Kneel in front of the tinder to get the best possible position, and get close enough for the spark to reach it. The hand holding the striker is right beside the tinder, and the tip of the rod points at the fine fibres. The rod does not rest on the ground but hangs in the air, which makes it easier to pull back.',
  ],
  [
    'en',
    'Place the striker: The sharp edge faces down towards the rod. Place the striker as high up the rod as possible, close to the handle. The angle suits the striker: hold one with a pronounced burr flat, between 20° and 30°, and one with a 90° edge more steeply, between 60° and 70°.',
  ],
  [
    'en',
    'Pull the rod back: Children and beginners hold the striker still, so that this hand does not jab into the tinder. Pull the rod back with speed and controlled force. Repeat until the tinder is burning.',
  ],
  [
    'en',
    'If too few sparks or none at all come, repeat the whole thing standing up and without tinder, to try it with more freedom of movement. Move a little way away from the tinder and wood to do this.',
  ],
  // English, as approved on 1 January 2027 (the striker article, "Does every striker suit every rod?"): rod and "press",
  // but no ground
  [
    'en',
    'I still recommend the Silent Bushcraft XXXL with the Sharpal for children and teenagers up to age 14: both have a large handle, which helps when hand strength is limited. Children and teenagers press less hard, so the soft rod matters less for them.',
  ],
  // English, as approved on 1 January 2027 (the articles on paracord, "Pro tips", and on children, the row "Tether")
  [
    'en',
    'A long striker handle saves cord. With the Sharpal 129N, a loop length of 50 cm was enough on paper for all 60 strikes. In my assessment, however, the Sharpal does not suit very soft rods. In my case, these are the Ours Furtif XL, Exotac polySTRIKER XL and Silent Bushcraft XXXL. For children, I make an exception with the Silent Bushcraft XXXL.',
  ],
  [
    'en',
    'A cord between rod and striker. This is not possible with the Silent Bushcraft XXXL, because its rod has no hole for it.',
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
