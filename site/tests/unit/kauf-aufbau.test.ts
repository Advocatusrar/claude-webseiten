// The buying article (blog/feuerstahl-worauf-achten.md) and its translation (the blog-en article whose `original` it
// is, buying-a-ferro-rod.md) in the structure the operator approved on 2 January 2027 (outline, sentence changes 1 to
// 14, the heading „Was ist ein Feuerstahl und woraus besteht er?“, the names chart folded; .claude/rules/artikel.md,
// „Aufbau des Kauf-Artikels“) with the supplements he approved later that day (the purpose link „Anfänger“ first; the
// sentences „Im Handel steht …“ to „… doppeldeutig.“ gone from the section on what a ferro rod is, as „Kurz gesagt“
// says it; the sentence on the longer handle from the striker article in the item on the striker; the larger particles
// in the cell on hardness, the item on them in „Mehr zur Rezeptur“ gone, its note „Das ist eine Praxisbeschreibung,
// keine Messung.“ after the visible sentence of McCann; in English the sentence on the names starts with „Spark rod, “,
// no „In English, “ before it; in the folded names „„Feuerstein“ ist doppeldeutig: …“ / "The German word for flint is
// ambiguous: …", no longer „Doppeldeutig ist auch …“ / "… ambiguous too: …"; the paragraph on left-handers ends with
// „Passende Sets und Striker findest du auf der [Seite für Linkshänder](../zielgruppe/linkshaender/).“ / "You will find
// suitable sets and strikers on the [page for left-handers](../audience/left-handers/)."; on wet conditions, instead of
// „Unabhängige Belege dafür habe ich nicht gefunden.“ / "I have not found any independent evidence for this.", the
// visible item says only that in two tests this worked only to a limited extent and to wipe a wet rod dry first, and
// every result of the two tests, GearJunkie and CNN Underscored, stands once, in the folded paragraph, as corrected the
// same day; their sources and the item on the test method page: naesse-belege.test.ts), on the Markdown sources
// (sammlungen.ts), no build, no browser:
// (1) the ## headings of each language exactly, in this order (the FAQ follows from the front matter); no section
//     „Was ich selbst teste“ / "What I test myself", no ### in the section on cold, wet and storage.
// (2) „Kurz gesagt“ / "In short": exactly four items, word for word (the first with „(Schaber)“, the third with the
//     explanation of ferrocerium); the items on the handle in the cold and on spark temperatures are gone.
// (3) The buying table: six rows, Produktart, Striker, Durchmesser und Länge, Härte, Griff, Verbindung, in this order and
//     word for word (the approved cells; the new sentence on hardness in the same cell as the link to
//     #passt-jeder-striker-zu-jedem-stab, before it, so the link backs both).
// (4) After the table, in this order and nothing between: the set finder sentence (approved 30 December 2026, also
//     betreiber-markierung.test.ts), the links straight to a purpose, comparison and test method, the three details that
//     do not help comparing (a list), the paragraph on left-handers (with the link to the target group page of the
//     language at its end, once in the file; that it opens that page: kauf-artikel.spec.ts). Each purpose link leads to
//     the set finder page of the language (`../../set-finder/` from an article of either language) with a choice of the
//     dropdown `zweck` that the set finder offers (ZWECKE in src/lib/setfinder.ts), each purpose once: four, the
//     beginners first. That check-site accepts only real choices of the target page: check-site-finder.test.ts; that the
//     choice arrives in the browser: kauf-artikel.spec.ts.
// (5) „Was brauchst du außer dem Stab?“: four items, striker (its first line word for word, the link sentence and the
//     sentence on the longer handle, then its chart and folded table, betreiber-grafiken.test.ts), tether with the empty
//     span #verbindung / #tether at its start, tinder, practice; the last three word for word.
// (6) The folded blocks (<details class="aufklapp"> with its <summary> on the next line): six per language, each in its
//     section, with these summaries in this order; the five new ones wrap their text in <div class="aufklapp-inhalt">
//     (the pattern of the site's other folded blocks) and hold exactly these paragraphs, among them the course of the
//     hobby test (visible stays what the strikes count), the magnesium block, the formulation, the names with the names
//     chart as the last block of its section (diagramm-tabelle.test.ts: no further folded block or table after the
//     chart), the evidence on cold, wet and storage. What stays visible around them, word for word where the operator
//     approved or changed it, by its start where it stays as it was.
// (7) Statements that went (the two items of „Kurz gesagt“, three rows of the table, the merged sections, „Was ich selbst
//     teste“, MacWelch's advice on practice, the grip and cold-hands sentences that are in the table or under practice
//     now, „verschleißen schneller“ a second time, the sentences on „Feuerstahl“ in the shops and its ambiguity, the
//     item of McCann on larger particles, the old cell on hardness, „In English, “ before the names, the old start of
//     the sentence on „Feuerstein“, „Doppeldeutig ist auch“ / "ambiguous too", the missing independent evidence on
//     wet conditions and the earlier wordings of 2 January 2027 on the two tests) are nowhere in the file; statements
//     that the article makes once stand once.
// (8) The Markdown version (artikelAlsMarkdown, src/lib/markdown.ts): a folded block loses the wrapper div and its
//     closing tag, which only give it its padding on the HTML page; every other line stays as written, code included;
//     in the Markdown versions of both real articles no wrapper is left, every <details> is closed, the purpose links are
//     absolute links to the set finder of the language with their choice.
import { describe, expect, it } from 'vitest';
import type { Artikel, ArtikelEn } from '../../src/lib/blog';
import { artikelAlsMarkdown } from '../../src/lib/markdown';
import { ZWECKE } from '../../src/lib/setfinder';
import { absoluteUrl } from '../../src/lib/url';
import { abschnitte, punkte } from './abschnitte';
import { sammlungAusDateien } from './sammlungen';

type Sprache = 'de' | 'en';
const ORIGINAL = 'feuerstahl-worauf-achten';

/** The buying article of a language: the German one by its id, the English one by its `original`. */
const artikel = (sprache: Sprache): Artikel | ArtikelEn | undefined =>
  sprache === 'de'
    ? sammlungAusDateien('blog').find((a) => a.id === ORIGINAL)
    : sammlungAusDateien('blog-en').find((a) => a.data.original === ORIGINAL);

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** A block that stays as it was: matched by its start. */
const beginnt = (start: string) => expect.stringMatching(new RegExp(`^${esc(start)}`));
/** The place of a folded block in the text of its section. */
const klappe = (summary: string) => `⟦${summary}⟧`;

interface Klappe {
  summary: string;
  /** Whether the text stands in <div class="aufklapp-inhalt">, on lines of their own with a blank line inside. */
  huelle: boolean;
  /** The blocks of its text (without the wrapper). */
  bloecke: string[];
}

/** The blocks of a text: separated by blank lines, trimmed. */
const bloeckeVon = (text: string) =>
  text
    .split(/\n[ \t]*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

/**
 * The folded blocks of a text taken out: each <details class="aufklapp"> with its <summary> on the next line and the
 * closing tag on a line of its own, at the same indentation; in its place „⟦summary⟧“. Any other <details> stays in the
 * text (and fails the comparison of the blocks).
 */
function klappenRaus(text: string): { text: string; klappen: Klappe[] } {
  const klappen: Klappe[] = [];
  const rest = text.replace(
    /^([ \t]*)<details class="aufklapp">\n\1<summary>([^<\n]*)<\/summary>\n([\s\S]*?)\n\1<\/details>[ \t]*$/gm,
    (_, einzug: string, summary: string, innen: string) => {
      const ohneEinzug = innen
        .split('\n')
        .map((z) => (z.startsWith(einzug) ? z.slice(einzug.length) : z))
        .join('\n');
      const m = /^<div class="aufklapp-inhalt">\n[ \t]*\n([\s\S]*)\n[ \t]*\n<\/div>$/.exec(ohneEinzug);
      klappen.push({ summary, huelle: m !== null, bloecke: bloeckeVon(m ? m[1] : ohneEinzug) });
      return `${einzug}${klappe(summary)}`;
    },
  );
  return { text: rest, klappen };
}

/** A section of the Soll: its heading, its blocks (folded blocks as „⟦summary⟧“) and the text of each folded block. */
interface SollAbschnitt {
  titel: string;
  /** Blocks separated by blank lines; for the section on what you need besides the rod, its list items instead. */
  bloecke?: unknown[];
  punkte?: unknown[];
  klappen?: Record<string, unknown[]>;
}

interface Soll {
  abschnitte: SollAbschnitt[];
  /** The buying table of the second section, header first, each row as its cells. */
  tabelle: string[][];
  zweck: { text: string; ziel: string }[];
  /** The summaries of the folded blocks new on 2 January 2027 (with the wrapper). */
  neu: string[];
  weg: string[];
  einmal: string[];
}

const SOLL: Record<Sprache, Soll> = {
  de: {
    abschnitte: [
      {
        titel: 'Kurz gesagt',
        punkte: [
          '- Achte zuerst auf den Striker (Schaber). Der Feuerstahl allein macht kein Feuer: Du brauchst einen Striker oder eine andere harte, scharfe Kante und trockenen Zunder.',
          '- Nach meiner Erfahrung hängen Größe und Anzahl der Funken vor allem von den scharfen Kanten des Strikers ab. Also achte auf Kantenstabilität, 90°-Kanten und hartes Material.',
          '- „Feuerstahl“ meint im Handel meist einen Stab aus Ferrocerium, einer Metallmischung, die beim Schaben Funken bildet. Traditionell heißt aber auch das Stahlstück zum Feuerschlagen so. Lies also genau, was du kaufst.',
          '- Wie lange ein Stab hält, hängt vor allem davon ab, wie viel Material er hat und wie hart er ist. Anschlagzahlen der Hersteller lassen sich kaum vergleichen.',
        ],
      },
      {
        titel: 'Worauf solltest du beim Kauf achten?',
        bloecke: [
          'Die Tabelle fasst zusammen, was du vor dem Kauf prüfen kannst.',
          beginnt('| Eigenschaft | Worauf achten | Warum |\n| --- | --- | --- |\n| Produktart |'),
          'Wähle im [Set-Finder](../../set-finder/) Altersgruppe, Hand und Zweck, dann siehst du, welches meiner gemessenen Feuerstahl-Sets am besten passt.',
          'Direkt zu deinem Zweck: [Anfänger](../../set-finder/#zweck=anfaenger), [Fluchtrucksack](../../set-finder/#zweck=fluchtrucksack), [Handschuhe](../../set-finder/#zweck=handschuhe) oder [Gaskocher beim Camping](../../set-finder/#zweck=camping). Altersgruppe und Hand wählst du dort noch aus.',
          'Alle Ergebnisse veröffentliche ich auf der Seite [Vergleichstest](../../vergleichstest/). Wie ich Produkte grundsätzlich teste, steht auf der Seite [So teste ich](../../testmethode/).',
          'Diese Angaben helfen dir beim Vergleichen nicht:',
          [
            '- **Anschlagzahl:** siehe „[Wie lange hält ein Feuerstahl?](#wie-lange-hält-ein-feuerstahl)“.',
            '- **Funkentemperatur:** Stab, Methode und Messbedingungen der Hersteller sind unbekannt.',
            '- **„Funktioniert auch nass“:** siehe „[Was gilt bei Kälte, Nässe und Lagerung?](#was-gilt-bei-kälte-nässe-und-lagerung)“.',
          ].join('\n'),
          'Ob Linkshänder einen anders geformten Stab oder Griff brauchen, ist bisher nicht belegt. Mehr dazu im Artikel [Feuerstahl für Linkshänder](../feuerstahl-fuer-linkshaender/). Passende Sets und Striker findest du auf der [Seite für Linkshänder](../zielgruppe/linkshaender/).',
        ],
      },
      {
        titel: 'Was brauchst du außer dem Stab?',
        punkte: [
          expect.stringMatching(
            new RegExp(
              `^${esc('- **Striker:** Worauf du beim Striker achtest, steht im Artikel [Striker für Feuerstahl: worauf achten?](../striker-worauf-achten/). Mit einem längeren Griff lässt sich leichter ausreichend Kraft aufbringen.')}\\n\\n  !\\[Balkendiagramm:[\\s\\S]*${esc(klappe('Die fünf Werte als Tabelle'))}$`,
            ),
          ),
          '- <span id="verbindung"></span>**Verbindung:** Welche Schnur passt, steht im Artikel über die [Verbindung mit Shockcord oder Schnur](../verbindung-shockcord-worauf-achten/).',
          '- **Zunder:** Ein Feuerstahl erzeugt Funken, keine Flamme. Du brauchst trockenen, feinfaserigen Zunder. Tim MacWelch (Outdoor Life) nennt zum Beispiel trockene Flusen aus einer reinen Baumwollwäsche wie Badetüchern sowie Samenwolle von Rohrkolben und Seidenpflanze. Wie du ihn vorbereitest, steht unter [Den Zunder vorbereiten](../feuerstahl-benutzen/#den-zunder-vorbereiten).',
          '- **Übung:** Wie du Striker und Stab führst, steht [Schritt für Schritt](../feuerstahl-benutzen/#feuerstahl-benutzen-schritt-für-schritt) im Artikel „Feuerstahl richtig benutzen“. Probier das zu Hause aus, auch mit kalten Händen und mit Handschuhen, bevor du draußen darauf angewiesen bist.',
        ],
        klappen: {
          'Die fünf Werte als Tabelle': [beginnt('Tabelle: Nutzbarer Griff an fünf Strikern'), beginnt('| Striker |')],
        },
      },
      {
        titel: 'Wie lange hält ein Feuerstahl?',
        bloecke: [
          beginnt('Eine verlässliche Zahl gibt es nicht.'),
          beginnt('| Produkt | Anschläge laut Hersteller | Quelle |'),
          beginnt('Die Tabelle zeigt Beispiele für Herstellerangaben, keine Empfehlung.'),
          'Wie weit Herstellerangabe und Praxis auseinanderliegen können, zeigt ein Hobbytest der Prepper-Website Trueprepper. Das ist keine Labormessung. Ein härterer Stab kam auf etwa 460 Schläge, bis er etwa 2,8 g verloren hatte, ein weicherer nur auf etwa 190. Für den weicheren Stab nennt der Hersteller 15.000 Anschläge. Der Tester hält das für stark übertrieben.',
          'Für dich heißt das: Vergleiche Größe und, wenn angegeben, Härte.',
          beginnt('Der [Lebensdauer-Rechner](../../rechner/#rechner-lebensdauer) schätzt'),
          klappe('So lief der Hobbytest ab'),
        ],
        klappen: {
          'So lief der Hobbytest ab': [
            'Der Tester hat in Zehnerrunden kräftig geschlagen und nach jeder Runde gewogen, bis ein Stab 0,1 oz verloren hatte, also etwa 2,8 g.',
          ],
        },
      },
      {
        titel: 'Was ist ein Feuerstahl und woraus besteht er?',
        bloecke: [
          'Auf dieser Website meint „Feuerstahl“ immer den Ferrocerium-Stab, kurz Ferro-Stab. Ferrocerium ist eine pyrophore Legierung aus Seltenerdmetallen, typisch Mischmetall, und Eisen. Hauptbestandteil des Mischmetalls ist Cer. Ziehst du eine harte, scharfe Kante über den Stab, schabst du Ferrocerium ab. Genau diese Teilchen sind die Funken, nicht der Stahl des Strikers.',
          'Feuerstab, Ferro Rod, Ferroceriumstab und Mischmetallstab meinen dasselbe: den Ferrocerium-Stab.',
          'Laut dem Survival-Autor John D. McCann ergeben weniger Eisen und mehr Magnesium einen weicheren Stab. Das ist eine Praxisbeschreibung, keine Messung.',
          'Diese vier Dinge werden leicht verwechselt:',
          [
            '| Produkt | Woraus es besteht | Woher die Funken kommen | Was du zusätzlich brauchst |',
            '| --- | --- | --- | --- |',
            '| Feuerstahl | Ferrocerium | Abgeschabtes Ferrocerium | Striker oder eine andere harte, scharfe Kante, dazu Zunder |',
            '| Magnesium-Feuerstarter | Magnesiumblock mit eingelassenem Stab aus Ferrocerium | Vom eingelassenen Stab. Die Magnesiumspäne sind Brennstoff. | Schaber, Zunder, windgeschützter Platz |',
            '| Feuerstein und Stahl | Harter Stein mit scharfer Kante und ein Stahlstück | Winzige, erhitzte Stahlteilchen, die der Stein abschält | Zunder, der wenig Hitze aufnimmt und hält, etwa Zunderleinen |',
            '| Feuerzeug-Zündstein | Ferrocerium | Ferrocerium, das am rauen Stahlrad abgerieben wird | Ein Feuerzeug |',
          ].join('\n'),
          'Ein Feuerstahl, dessen Rezeptur Magnesium enthält, ist trotzdem kein Magnesiumblock.',
          klappe('So nutzt du einen Magnesiumblock'),
          klappe('Mehr zur Rezeptur'),
          klappe('Die Namen im Überblick'),
        ],
        klappen: {
          'So nutzt du einen Magnesiumblock': [
            'Beim Magnesium-Feuerstarter schabst du windgeschützt ein kleines Häufchen Späne auf den Zunder und zündest es mit Funken vom Stab. Das Magnesium brennt sehr heiß, aber nur kurz. Leg Zunder und Brennmaterial deshalb vorher bereit.',
          ],
          'Mehr zur Rezeptur': [
            'Offengelegte Rezepturen handelsüblicher Stäbe habe ich nicht gefunden. Ein paar Zusammenhänge sind trotzdem beschrieben:',
            [
              '- Zugesetztes Magnesium erhöht laut einer Fachstudie (ACS Omega 2022) die Verbrennungswärme und damit die Funkentemperatur.',
              '- Laut einem US-Patent können weitere Metalle wie Magnesium zulegiert werden.',
            ].join('\n'),
          ],
          'Die Namen im Überblick': [
            '„Feuerstein“ ist doppeldeutig: Der Duden meint damit sowohl das Gestein (Flint) als auch den Zündstein aus einer Cer-Eisen-Legierung im Feuerzeug.',
            'Natürlicher Feuerstein ist ein Kieselgestein aus Siliciumdioxid und mit Ferrocerium chemisch nicht verwandt.',
            'Englische Namen helfen nur bedingt weiter. Der österreichische Hersteller Treibacher, der Zündsteine unter der Marke „auermetall“ herstellt, nennt seine Produkte laut eigener Angabe je nach Einsatz flintstones, firesteels, firestarters oder ferro rod.',
            expect.stringMatching(
              /^!\[Speichendiagramm: [^\]]+\]\(\.\.\/\.\.\/assets\/bilder\/feuerstahl-namen\.svg\)$/,
            ),
          ],
        },
      },
      {
        titel: 'Was gilt bei Kälte, Nässe und Lagerung?',
        bloecke: [
          [
            '- **Kälte:** Laut einem Kongress-Abstract der Physiological Society (2019) ist die manuelle Geschicklichkeit bei Hauttemperaturen unter 15 °C stark beeinträchtigt.',
            '- **Nässe:** Laut Hersteller funktionieren Feuerstähle auch nass. In zwei Tests klappte das nur eingeschränkt. Wisch einen nassen Stab also zuerst trocken.',
            '- **Lagerung:** Morakniv empfiehlt, Feuerstarter trocken zu lagern.',
          ].join('\n'),
          klappe('Belege und Einzelheiten'),
        ],
        klappen: {
          'Belege und Einzelheiten': [
            '**Kälte:** Gründe sind unter anderem eine geringere Durchblutung von Hand und Fingern, eingeschränkte Gelenkbeweglichkeit, kühlere Muskeln und eine langsamere Nervenleitung. Die Tester von Outdoor Life fanden einen Stab ohne Griff „a little hard to grip“, also etwas schwer zu greifen.',
            '**Nässe:** Light My Fire schreibt beim Army 2in1 „waterproof, works when wet and windy“, Morakniv verspricht Feuer „in any kind of weather“. Im Test von GearJunkie war der Feuerstarter UST Sparkie durchnässt „useless“, also unbrauchbar. Mit einem trockenen Tuch abgewischt, funktionierte er sofort wieder. CNN Underscored tauchte 13 Feuerstarter in Wasser. Danach brauchten die meisten mehr als 20 Züge, bis der Zunder brannte, oder sie mussten erst trocknen. Der Zunder muss in jedem Fall trocken sein. Das verlangt schon das Survival-Handbuch der US-Army FM 21-76 von 1992, das inzwischen durch neuere Fassungen ersetzt ist.',
            '**Lagerung:** Ein US-Patent für ein Survival-Werkzeug beschreibt Zündstäbe als stark anfällig für Korrosion und Umwelteinflüsse. Das ist eine Aussage des Anmelders, keine geprüfte Messung. Dazu passt, dass reines Cer an der Luft leicht anläuft und mit Wasser reagiert.',
          ],
        },
      },
      {
        titel: 'Worauf musst du bei der Sicherheit achten?',
        bloecke: [
          beginnt('- Morakniv nennt in seinen Sicherheitshinweisen:'),
          'Die ganze Liste vor dem ersten Funken steht im [Sicherheitscheck](../feuerstahl-benutzen/#worauf-musst-du-bei-der-sicherheit-achten).',
        ],
      },
    ],
    tabelle: [
      ['Eigenschaft', 'Worauf achten', 'Warum'],
      [
        'Produktart',
        'In der Beschreibung prüfen: Stab aus Ferrocerium, Magnesiumblock oder Schlagstahl?',
        'Die Bezeichnungen sind uneinheitlich, siehe „[Was ist ein Feuerstahl und woraus besteht er?](#was-ist-ein-feuerstahl-und-woraus-besteht-er)“.',
      ],
      [
        'Striker',
        'Ist einer mit mindestens zwei scharfen, sauberen Kanten dabei, oder hast du einen passenden?',
        'Ohne harte, scharfe Kante bekommst du keine Funken vom Stab.',
      ],
      [
        'Durchmesser und Länge',
        'Sind Länge und Durchmesser angegeben? Ohne extra Griff geht ein Teil der Länge als Griff verloren. Lieber mehr Material, wenn das Gewicht für dich keine große Rolle spielt. Für Erwachsene mindestens 7,5 cm Gesamtlänge (meine Regel). Für Kinder länger, siehe [Stablänge nach Alter](../../nach-dem-feuerkurs/#rechner-alter).',
        'Je mehr Material, desto mehr kannst du abschaben. Bei gleicher Länge enthält ein doppelt so dicker Stab viermal so viel Material.',
      ],
      [
        'Härte',
        'Angaben des Herstellers lesen, falls es welche gibt. Ein sehr harter Striker passt nicht zu jedem weichen Stab. Meine Einschätzung zu mehreren Stäben steht im Artikel zum [Striker](../striker-worauf-achten/#passt-jeder-striker-zu-jedem-stab).',
        'Laut einem Survival-Autor werfen weichere Stäbe größere Partikel, verschleißen aber schneller.',
      ],
      ['Griff', 'Fest, griffig und groß genug für Handschuhe', 'Mit kalten Händen greifst du deutlich ungeschickter.'],
      [
        'Verbindung',
        'Schnur oder Öse, die Stab und Striker zusammenhält. Die mitgelieferte Schnur ist [wahrscheinlich zu kurz](../verbindung-shockcord-worauf-achten/).',
        'Ein kleines Teil geht draußen schnell verloren.',
      ],
    ],
    zweck: [
      { text: 'Anfänger', ziel: '../../set-finder/#zweck=anfaenger' },
      { text: 'Fluchtrucksack', ziel: '../../set-finder/#zweck=fluchtrucksack' },
      { text: 'Handschuhe', ziel: '../../set-finder/#zweck=handschuhe' },
      { text: 'Gaskocher beim Camping', ziel: '../../set-finder/#zweck=camping' },
    ],
    neu: [
      'So lief der Hobbytest ab',
      'So nutzt du einen Magnesiumblock',
      'Mehr zur Rezeptur',
      'Die Namen im Überblick',
      'Belege und Einzelheiten',
    ],
    weg: [
      'Achte zuerst auf den Striker. ',
      'Der Griff muss auch mit kalten Händen und mit Handschuhen sicher sitzen.',
      'Bei Kälte lässt die Fingerfertigkeit stark nach.',
      'Funkentemperaturen um 3000 °C sind Werbewerte',
      '| Anschlagzahl |',
      'Nicht als Vergleichswert nehmen',
      'Nicht als Kaufkriterium nehmen',
      '„Funktioniert auch nass“ als Herstellerangabe lesen',
      'Was ist mit „Feuerstahl“ gemeint?',
      'Ferro-Stab, Magnesiumblock oder Feuerstein',
      'Ferro-Stab, Magnesiumblock oder Schlagstahl?',
      'Spielt die Rezeptur eine Rolle?',
      'Was ich selbst teste',
      'Meine Schlussfolgerung daraus, nicht aus der Quelle',
      'Ein griffiger, ausreichend großer Griff hilft.',
      'Übe mit kalten Händen und mit Handschuhen, bevor du dich darauf verlässt.',
      'MacWelch rät',
      'Kräftiger und langsamer zu schaben',
      'Eine Schnur hält Stab und Striker zusammen.',
      'Die Ergebnisse veröffentliche ich',
      'verschleißen schneller als härtere',
      'funktionieren Ferro-Stäbe auch nass',
      'Ein Ferro-Stab, dessen Rezeptur',
      'Ein Ferro-Stab erzeugt',
      'Magnesiumblock mit eingelassenem Ferrocerium-Stab',
      'Vom Ferrocerium-Stab.',
      'Ist einer mit scharfer, sauberer Kante dabei',
      'Ein härterer Stab kam auf etwa 460 Schläge, ein weicherer',
      '### ',
      'Im Handel steht „Feuerstahl“',
      'Stahlstück des Schlagfeuerzeugs',
      'Der Begriff ist doppeldeutig.',
      'nach McCanns Darstellung',
      'weiterbrennende',
      'Laut einem Survival-Autor verschleißen weichere Stäbe schneller.',
      'Doppeldeutig ist auch',
      'Unabhängige Belege',
      'unabhängige Tests',
      'Abgetrocknet funktionierten',
      'oder gar nicht',
      'Zwei Tests schränken das ein',
    ],
    einmal: [
      'verschleißen',
      'In zwei Tests klappte das nur eingeschränkt',
      'Wisch einen nassen Stab',
      'UST Sparkie',
      'useless',
      'sofort wieder',
      '13 Feuerstarter',
      'mehr als 20 Züge',
      'Messbedingungen',
      'trocken zu lagern',
      'zulegiert',
      'zusammenhält',
      '15.000',
      'a little hard to grip',
      '](../../vergleichstest/)',
      '](../../testmethode/)',
      'kein Magnesiumblock',
      'Funken, keine Flamme',
      'Das ist keine Labormessung.',
      'mit kalten Händen und mit Handschuhen',
      'größere Partikel',
      'Das ist eine Praxisbeschreibung, keine Messung.',
      'Kraft aufbringen',
      '#zweck=anfaenger',
      'ist doppeldeutig:',
      'Passende Sets und Striker',
      '](../zielgruppe/linkshaender/)',
    ],
  },
  en: {
    abschnitte: [
      {
        titel: 'In short',
        punkte: [
          '- Look at the striker (scraper) first. The ferro rod alone does not make a fire: you need a striker or another hard, sharp edge and dry tinder.',
          '- In my experience, the size and number of sparks depend mainly on the striker’s sharp edges. So look for edge stability, 90° edges and a hard material.',
          '- In German shops, the word for ‘fire steel’ usually means a rod made of ferrocerium, a metal alloy that produces sparks when scraped. Traditionally, though, it also names the piece of steel used for striking fire. So read carefully what you are buying.',
          '- How long a rod lasts depends mainly on how much material it has and how hard it is. Manufacturers’ strike counts can hardly be compared.',
        ],
      },
      {
        titel: 'What should you look for when buying?',
        bloecke: [
          'The table summarises what you can check before buying.',
          beginnt('| Feature | What to look for | Why |\n| --- | --- | --- |\n| Type of product |'),
          'Choose the age group, hand and purpose in the [set finder](../../set-finder/) and see which of my measured ferro rod sets fits best.',
          'Straight to your purpose: [beginners](../../set-finder/#zweck=anfaenger), [bug-out bag](../../set-finder/#zweck=fluchtrucksack), [gloves](../../set-finder/#zweck=handschuhe) or [camping gas stove](../../set-finder/#zweck=camping). You still choose the age group and hand there.',
          'I publish all results on the [comparison](../../comparison/) page. How I test products in general is explained on the page [How I test](../../test-method/).',
          'These details do not help you compare:',
          [
            '- **Strike count:** see ‘[How long does a ferro rod last?](#how-long-does-a-ferro-rod-last)’.',
            '- **Spark temperature:** The manufacturers’ rod, method and measuring conditions are unknown.',
            '- **‘Also works when wet’:** see ‘[What applies in the cold, in wet conditions and in storage?](#what-applies-in-the-cold-in-wet-conditions-and-in-storage)’.',
          ].join('\n'),
          'Whether left-handers need a differently shaped rod or handle has not been shown so far. There is more on this in the article [Ferro rods for left-handers](../ferro-rods-for-left-handers/). You will find suitable sets and strikers on the [page for left-handers](../audience/left-handers/).',
        ],
      },
      {
        titel: 'What do you need besides the rod?',
        punkte: [
          expect.stringMatching(
            new RegExp(
              `^${esc('- **Striker:** The article [Ferro rod striker: what to look for](../buying-a-striker/) explains what to look for in a striker. With a longer handle, it is easier to apply enough force.')}\\n\\n  !\\[Bar chart:[\\s\\S]*${esc(klappe('The five values as a table'))}$`,
            ),
          ),
          '- <span id="tether"></span>**Tether:** The article on the [tether with shock cord or cord](../paracord-or-shock-cord/) explains which cord is suitable.',
          '- **Tinder:** A ferro rod produces sparks, not a flame. You need dry, fine-fibred tinder. Tim MacWelch (Outdoor Life), for example, mentions dry lint from a wash of pure cotton items such as bath towels, as well as the seed fluff of bulrush and milkweed. How to prepare it is described under [Preparing the tinder](../how-to-use-a-ferro-rod/#preparing-the-tinder).',
          '- **Practice:** How to handle striker and rod is shown [step by step](../how-to-use-a-ferro-rod/#how-to-use-a-ferro-rod-step-by-step) in the article ‘Using a ferro rod properly’. Try this out at home, also with cold hands and with gloves, before you have to depend on it outdoors.',
        ],
        klappen: {
          'The five values as a table': [beginnt('Table: Usable handle on five strikers'), beginnt('| Striker |')],
        },
      },
      {
        titel: 'How long does a ferro rod last?',
        bloecke: [
          beginnt('There is no reliable figure.'),
          beginnt('| Product | Strikes according to the manufacturer | Source |'),
          beginnt('The table shows examples of manufacturer specifications, not a recommendation.'),
          'How far apart a manufacturer’s specification and practice can be is shown by a hobby test on the prepper website Trueprepper. This is not a laboratory measurement. A harder rod reached about 460 strikes before it had lost about 2.8 g, a softer one only about 190. For the softer rod, the manufacturer states 15,000 strikes. The tester considers this greatly exaggerated.',
          'For you, this means: compare size and, if stated, hardness.',
          beginnt('The [rod life calculator](../../calculators/#rechner-lebensdauer) estimates'),
          klappe('How the hobby test was run'),
        ],
        klappen: {
          'How the hobby test was run': [
            'The tester struck hard in rounds of ten and weighed the rod after each round until it had lost 0.1 oz, that is about 2.8 g.',
          ],
        },
      },
      {
        titel: 'What is a ferro rod and what is it made of?',
        bloecke: [
          'On this website, ‘ferro rod’ is always short for ferrocerium rod. Ferrocerium is a pyrophoric alloy of rare earth metals, typically mischmetal, and iron. The main component of mischmetal is cerium. When you draw a hard, sharp edge over the rod, you scrape off ferrocerium. It is exactly these particles that are the sparks, not the steel of the striker.',
          'Spark rod, metal match, ferrocerium rod and mischmetal rod all mean the same thing: the ferro rod.',
          'According to the survival author John D. McCann, less iron and more magnesium make a softer rod. This is a description from practice, not a measurement.',
          'These four things are easily confused:',
          [
            '| Product | What it is made of | Where the sparks come from | What you also need |',
            '| --- | --- | --- | --- |',
            '| Ferro rod | Ferrocerium | Scraped-off ferrocerium | Striker or another hard, sharp edge, plus tinder |',
            '| Magnesium fire starter | Magnesium block with an embedded rod made of ferrocerium | From the embedded rod. The magnesium shavings are fuel. | Scraper, tinder, a place sheltered from the wind |',
            '| Flint and steel | Hard stone with a sharp edge and a piece of steel | Tiny, heated steel particles that the stone shaves off | Tinder that catches and holds a little heat, such as char cloth |',
            '| Lighter flint | Ferrocerium | Ferrocerium rubbed off on the rough steel wheel | A lighter |',
          ].join('\n'),
          'A ferro rod whose formulation contains magnesium is nevertheless not a magnesium block.',
          klappe('How to use a magnesium block'),
          klappe('More on the formulation'),
          klappe('The names at a glance'),
        ],
        klappen: {
          'How to use a magnesium block': [
            'With a magnesium fire starter, you scrape a small heap of shavings onto the tinder in a place sheltered from the wind and ignite it with sparks from the rod. The magnesium burns very hot, but only briefly. So have your tinder and fuel ready beforehand.',
          ],
          'More on the formulation': [
            'I have not found any disclosed formulations of commercially available rods. A few relationships have been described nevertheless:',
            [
              '- According to a scientific study (ACS Omega 2022), added magnesium increases the heat of combustion and thus the spark temperature.',
              '- According to a US patent, other metals such as magnesium can be added to the alloy.',
            ].join('\n'),
          ],
          'The names at a glance': [
            'The German word for flint is ambiguous: the German dictionary Duden uses it for both the rock (flint) and the lighter flint made of a cerium-iron alloy.',
            'Natural flint is a siliceous rock made of silicon dioxide and is not chemically related to ferrocerium.',
            'English names are only of limited help. The Austrian manufacturer Treibacher, which makes lighter flints under the brand ‘auermetall’, calls its products flintstones, firesteels, firestarters or ferro rod depending on the use, according to its own information.',
            expect.stringMatching(
              /^!\[Spoke diagram: [^\]]+\]\(\.\.\/\.\.\/assets\/bilder\/feuerstahl-namen-en\.svg\)$/,
            ),
          ],
        },
      },
      {
        titel: 'What applies in the cold, in wet conditions and in storage?',
        bloecke: [
          [
            '- **Cold:** According to a conference abstract from The Physiological Society (2019), manual dexterity is severely impaired at skin temperatures below 15 °C.',
            '- **Wet conditions:** According to the manufacturers, ferro rods also work when wet. In two tests, this worked only to a limited extent. So wipe a wet rod dry first.',
            '- **Storage:** Morakniv recommends storing fire starters in a dry place.',
          ].join('\n'),
          klappe('Evidence and details'),
        ],
        klappen: {
          'Evidence and details': [
            '**Cold:** The reasons include reduced blood flow to the hand and fingers, restricted joint mobility, cooler muscles and slower nerve conduction. The testers at Outdoor Life found a rod without a handle ‘a little hard to grip’.',
            '**Wet conditions:** Light My Fire writes ‘waterproof, works when wet and windy’ for the Army 2in1, and Morakniv promises fire ‘in any kind of weather’. In the GearJunkie test, the UST Sparkie fire starter was ‘useless’ when soaked. Wiped with a dry cloth, it worked again straight away. CNN Underscored dunked 13 fire starters in water. After that, most needed more than 20 strikes before the tinder caught fire, or had to dry first. The tinder must be dry in any case. The US Army survival manual FM 21-76 from 1992, since superseded by newer editions, already required this.',
            '**Storage:** A US patent for a survival tool describes ignition rods as highly susceptible to corrosion and environmental influences. This is a statement by the applicant, not a verified measurement. This is consistent with the fact that pure cerium tarnishes easily in air and reacts with water.',
          ],
        },
      },
      {
        titel: 'What do you need to watch out for regarding safety?',
        bloecke: [
          beginnt('- In its safety information, Morakniv lists:'),
          'The full list before the first spark is in the [safety check](../how-to-use-a-ferro-rod/#what-do-you-need-to-watch-out-for-regarding-safety).',
        ],
      },
    ],
    tabelle: [
      ['Feature', 'What to look for', 'Why'],
      [
        'Type of product',
        'Check in the description: rod made of ferrocerium, magnesium block or striking steel?',
        'The names are inconsistent, see ‘[What is a ferro rod and what is it made of?](#what-is-a-ferro-rod-and-what-is-it-made-of)’.',
      ],
      [
        'Striker',
        'Is one with at least two sharp, clean edges included, or do you have a suitable one?',
        'Without a hard, sharp edge you will not get any sparks from the rod.',
      ],
      [
        'Diameter and length',
        'Are length and diameter stated? Without an extra handle, part of the length is lost as a handle. Prefer more material if weight does not matter much to you. For adults, at least 7.5 cm overall length (my rule). Longer for children, see [rod length by age](../../after-the-fire-lighting-course/#rechner-alter).',
        'The more material, the more you can scrape off. At the same length, a rod twice as thick contains four times as much material.',
      ],
      [
        'Hardness',
        'Read the manufacturer’s information, if there is any. A very hard striker does not suit every soft rod. My assessment of several rods is in the article on the [striker](../buying-a-striker/#does-every-striker-suit-every-rod).',
        'According to a survival author, softer rods throw larger particles but wear out faster.',
      ],
      [
        'Handle',
        'Firm, easy to grip and large enough for gloves',
        'With cold hands, your grip is considerably clumsier.',
      ],
      [
        'Tether',
        'Cord or eyelet that keeps rod and striker together. The supplied cord is [probably too short](../paracord-or-shock-cord/).',
        'A small part is quickly lost outdoors.',
      ],
    ],
    zweck: [
      { text: 'beginners', ziel: '../../set-finder/#zweck=anfaenger' },
      { text: 'bug-out bag', ziel: '../../set-finder/#zweck=fluchtrucksack' },
      { text: 'gloves', ziel: '../../set-finder/#zweck=handschuhe' },
      { text: 'camping gas stove', ziel: '../../set-finder/#zweck=camping' },
    ],
    neu: [
      'How the hobby test was run',
      'How to use a magnesium block',
      'More on the formulation',
      'The names at a glance',
      'Evidence and details',
    ],
    weg: [
      'Look at the striker first.',
      'The handle must sit securely in your hand even with cold hands and with gloves.',
      'In the cold, dexterity drops sharply.',
      'Spark temperatures of around 3000 °C are manufacturers’ advertising values',
      '| Strike count |',
      'Do not use it as a comparison value',
      'Do not use it as a buying criterion',
      'Read ‘also works when wet’ as a manufacturer’s specification',
      'What is meant by ‘fire steel’?',
      'Ferro rod, magnesium block or flint',
      'Check in the description: ferro rod, magnesium block or striking steel?',
      'Does the formulation matter?',
      'What I test myself',
      'My own conclusion from this, not from the source',
      'a handle that is easy to grip and large enough helps',
      'Practise with cold hands and with gloves before you rely on it.',
      'MacWelch advises',
      'Scraping harder and more slowly',
      'A cord keeps rod and striker together.',
      'I publish the results on the',
      'they wear out faster than harder ones',
      'Magnesium block with an embedded ferrocerium rod',
      'From the ferrocerium rod.',
      'Is one with a sharp, clean edge included',
      'A harder rod reached about 460 strikes, a softer one',
      '### ',
      'today mostly stands for a ferrocerium rod',
      'in a strike-a-light',
      'The term is ambiguous.',
      'As McCann describes it',
      'that keep burning',
      'According to a survival author, softer rods wear out faster.',
      'In English, spark rod',
      'ambiguous too',
      'independent evidence',
      'independent tests',
      'Once dried off',
      'or not at all',
      'Two tests qualify this',
    ],
    einmal: [
      'wear out faster',
      'In two tests, this worked only to a limited extent',
      'wipe a wet rod dry',
      'UST Sparkie',
      'useless',
      'straight away',
      '13 fire starters',
      'more than 20 strikes',
      'measuring conditions',
      'in a dry place',
      'added to the alloy',
      'keeps rod and striker together',
      '15,000',
      'a little hard to grip',
      '](../../comparison/)',
      '](../../test-method/)',
      'not a magnesium block',
      'sparks, not a flame',
      'This is not a laboratory measurement.',
      'with cold hands and with gloves',
      'larger particles',
      'This is a description from practice, not a measurement.',
      'enough force',
      '#zweck=anfaenger',
      'flint is ambiguous:',
      'suitable sets and strikers',
      '](../audience/left-handers/)',
    ],
  },
};

/** The rows of the first Markdown table of a text, each as its cells (outer pipes dropped, trimmed), header first. */
function tabelle(text: string): string[][] {
  const zeilen = text.split('\n');
  const start = zeilen.findIndex((z, i) => /^\s*\|/.test(z) && /^\s*\|\s*-{3,}/.test(zeilen[i + 1] ?? ''));
  if (start < 0) return [];
  const rows: string[][] = [];
  for (let i = start; i < zeilen.length && /^\s*\|/.test(zeilen[i]); i++) {
    if (i === start + 1) continue;
    rows.push(
      zeilen[i]
        .trim()
        .replace(/^\||\|$/g, '')
        .split('|')
        .map((z) => z.trim()),
    );
  }
  return rows;
}

/** How often a text stands in another. */
const anzahl = (text: string, teil: string) => text.split(teil).length - 1;

describe.each(['de', 'en'] as const)('the buying article (%s) in the structure of 2 January 2027', (sprache) => {
  const a = artikel(sprache);
  const body = a?.body ?? '';
  const soll = SOLL[sprache];
  const teile = abschnitte(body);
  const zerlegt = teile.map((t) => ({ titel: t.titel, ...klappenRaus(t.text) }));

  it('exists once, published', () => {
    expect(a, `${sprache} article for ${ORIGINAL}`).toBeDefined();
    expect(a!.data.draft).toBe(false);
  });

  it('(1) has exactly these ## sections, in this order', () => {
    expect(teile.map((t) => t.titel)).toEqual(soll.abschnitte.map((s) => s.titel));
  });

  it('(2) to (6) each section holds exactly these blocks or items, the folded blocks in their places', () => {
    for (const [i, s] of soll.abschnitte.entries()) {
      const ist = zerlegt[i];
      expect(ist?.titel, `section ${i + 1}`).toBe(s.titel);
      if (s.bloecke) expect(bloeckeVon(ist.text), `blocks of „${s.titel}“`).toEqual(s.bloecke);
      if (s.punkte) {
        // nothing but the list: every line is part of an item
        expect(ist.text.trim(), `„${s.titel}“ starts with its list`).toMatch(/^- /);
        expect(punkte(ist.text), `items of „${s.titel}“`).toEqual(s.punkte);
      }
      expect(
        ist.klappen.map((k) => k.summary),
        `folded blocks of „${s.titel}“`,
      ).toEqual(Object.keys(s.klappen ?? {}));
      for (const k of ist.klappen) expect(k.bloecke, `text of „${k.summary}“`).toEqual(s.klappen![k.summary]);
    }
  });

  it('(3) the buying table: six rows in the approved order, each word for word', () => {
    const kauf = zerlegt[1];
    expect(kauf?.titel).toBe(soll.abschnitte[1].titel);
    const zeilen = tabelle(kauf.text);
    expect(
      zeilen.slice(1).map((z) => z[0]),
      'first cells',
    ).toEqual(soll.tabelle.slice(1).map((z) => z[0]));
    expect(zeilen).toEqual(soll.tabelle);
    expect(zeilen.length - 1, 'rows').toBe(6);
  });

  it('(3) the sentence on hardness stands in the cell with the link to the striker article, before it', () => {
    const haerte = soll.tabelle[4][1];
    const satz = sprache === 'de' ? 'Ein sehr harter Striker' : 'A very hard striker';
    const link = sprache === 'de' ? '#passt-jeder-striker-zu-jedem-stab)' : '#does-every-striker-suit-every-rod)';
    const zelle = tabelle(zerlegt[1].text)[4][1];
    expect(zelle).toBe(haerte);
    expect(zelle.indexOf(satz), zelle).toBeGreaterThanOrEqual(0);
    expect(zelle.indexOf(satz), zelle).toBeLessThan(zelle.indexOf(link));
  });

  it('(4) the purpose links: the set finder of the language with a choice of `zweck` it offers, each purpose once', () => {
    const block = bloeckeVon(zerlegt[1].text)[3];
    const links = [...block.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)].map((m) => ({ text: m[1], ziel: m[2] }));
    expect(links).toEqual(soll.zweck);
    const werte = links.map((l) => /^\.\.\/\.\.\/set-finder\/#zweck=([a-z]+)$/.exec(l.ziel)?.[1]);
    for (const w of werte) expect(ZWECKE, `zweck=${w}`).toContain(w);
    expect(new Set(werte).size, 'each purpose once').toBe(werte.length);
  });

  it('(6) six folded blocks, all with the class aufklapp; the five new ones in the wrapper div of the site', () => {
    const alle = zerlegt.flatMap((t) => t.klappen);
    expect(anzahl(body, '<details'), 'every <details> in the body').toBe(alle.length);
    expect(anzahl(body, '</details>'), 'every </details> in the body').toBe(alle.length);
    expect(alle).toHaveLength(6);
    expect(alle.filter((k) => k.huelle).map((k) => k.summary)).toEqual(soll.neu);
    expect(anzahl(body, '<div class="aufklapp-inhalt">'), 'wrappers').toBe(soll.neu.length);
  });

  it('(6) the names chart is in the last folded block of its section, as the last block there', () => {
    const abschnitt = zerlegt[4];
    const letzte = abschnitt.klappen.at(-1)!;
    expect(bloeckeVon(abschnitt.text).at(-1)).toBe(klappe(letzte.summary));
    expect(letzte.bloecke.at(-1)).toMatch(/assets\/bilder\/feuerstahl-namen(?:-en)?\.svg\)$/);
    expect(anzahl(body, 'assets/bilder/feuerstahl-namen'), 'the chart once').toBe(1);
  });

  it('(7) what went is nowhere in the file', () => {
    expect(soll.weg.filter((w) => body.includes(w))).toEqual([]);
  });

  it('(7) what the article says once stands once', () => {
    expect(
      soll.einmal.map((t) => [t, anzahl(body, t)]).filter(([, n]) => n !== 1),
      'statements not exactly once',
    ).toEqual([]);
  });
});

describe('helpers', () => {
  it('klappenRaus: folded blocks with and without the wrapper, indented ones, and the rest of the text', () => {
    const text = [
      'Davor.',
      '',
      '<details class="aufklapp">',
      '<summary>Mehr</summary>',
      '<div class="aufklapp-inhalt">',
      '',
      'Innen eins.',
      '',
      '- Punkt',
      '',
      '</div>',
      '</details>',
      '',
      '- Liste',
      '',
      '  <details class="aufklapp">',
      '  <summary>Werte</summary>',
      '',
      '  | A |',
      '  | --- |',
      '',
      '  </details>',
      '',
      '<details open>',
      '<summary>Anders</summary>',
      '</details>',
    ].join('\n');
    const { text: rest, klappen } = klappenRaus(text);
    expect(klappen).toEqual([
      { summary: 'Mehr', huelle: true, bloecke: ['Innen eins.', '- Punkt'] },
      { summary: 'Werte', huelle: false, bloecke: ['| A |\n| --- |'] },
    ]);
    expect(bloeckeVon(rest)).toEqual([
      'Davor.',
      '⟦Mehr⟧',
      '- Liste',
      '⟦Werte⟧',
      '<details open>\n<summary>Anders</summary>\n</details>',
    ]);
  });

  it('tabelle: header and rows of the first table, without the delimiter line', () => {
    expect(tabelle('Text\n\n| A | B |\n| --- | --- |\n| a [x](#y) | b |\n\n| C |\n| --- |\n| c |')).toEqual([
      ['A', 'B'],
      ['a [x](#y)', 'b'],
    ]);
  });
});

/** A German article with the given Markdown text (for artikelAlsMarkdown). */
function synthetisch(body: string): Artikel {
  return {
    id: 'synthetischer-artikel',
    collection: 'blog',
    body,
    data: {
      title: 'Ein synthetischer Artikel',
      description: 'Eine Beschreibung mit genug Zeichen für das Schema, damit die Seite sie zeigt.',
      pubDate: new Date('2026-11-30T00:00:00Z'),
      stand: new Date('2026-12-01T00:00:00Z'),
      autor: 'Andreas Bauer',
      themen: ['feuerstahl'],
      zielgruppen: ['outdoor'],
      testbasiert: false,
      quellen: [{ titel: 'Quelle', url: 'https://www.example.org/quelle/', abgerufen: new Date('2026-11-30') }],
      faq: [],
      draft: false,
    },
  } as unknown as Artikel;
}

/** The text part of a Markdown version: after the description, before the sources. */
function textteil(md: string): string {
  const start = md.indexOf('\n> ');
  return md.slice(md.indexOf('\n\n', start) + 2, md.lastIndexOf('\n## Quellen')).trim();
}

describe('(8) the Markdown version: folded blocks without the wrapper div', () => {
  const klappeMit = (innen: string) =>
    [
      '<details class="aufklapp">',
      '<summary>Mehr</summary>',
      '<div class="aufklapp-inhalt">',
      '',
      innen,
      '',
      '</div>',
      '</details>',
    ].join('\n');

  it('the wrapper and its closing tag go, summary, text and the blank lines stay', () => {
    const body = `## Abschnitt\n\nDavor.\n\n${klappeMit('Innen mit **fett** und einer Liste:\n\n- Punkt')}\n\nDanach.`;
    expect(textteil(artikelAlsMarkdown(synthetisch(body), ['synthetischer-artikel']))).toBe(
      [
        '## Abschnitt',
        '',
        'Davor.',
        '',
        '<details class="aufklapp">',
        '<summary>Mehr</summary>',
        '',
        'Innen mit **fett** und einer Liste:',
        '',
        '- Punkt',
        '',
        '</details>',
        '',
        'Danach.',
      ].join('\n'),
    );
  });

  it('two blocks one after the other: both lose their wrapper', () => {
    const body = `${klappeMit('Eins.')}\n\n${klappeMit('Zwei.')}`;
    const text = textteil(artikelAlsMarkdown(synthetisch(body), ['synthetischer-artikel']));
    expect(text).not.toContain('<div');
    expect(text).not.toContain('</div>');
    expect(anzahl(text, '<details class="aufklapp">\n<summary>Mehr</summary>\n\n')).toBe(2);
    expect(anzahl(text, '\n\n</details>')).toBe(2);
  });

  it('code keeps the wrapper as written; another div and a </div> not right before </details> stay', () => {
    const code = ['```html', '<div class="aufklapp-inhalt">', '</div>', '</details>', '```'].join('\n');
    const andere = ['<div class="box">', '', 'Kasten.', '', '</div>', '', '</details>'].join('\n');
    const body = `${code}\n\nSo: \`<div class="aufklapp-inhalt">\`\n\n${andere}`;
    expect(textteil(artikelAlsMarkdown(synthetisch(body), ['synthetischer-artikel']))).toBe(body);
  });

  it.each(['de', 'en'] as const)(
    '%s: the Markdown version of the real article has no wrapper left, every block closed',
    (sprache) => {
      const a = artikel(sprache)!;
      const md = artikelAlsMarkdown(a, [a.id], {}, sprache);
      expect(md).not.toContain('aufklapp-inhalt');
      expect(anzahl(md, '<div'), '<div').toBe(0);
      expect(anzahl(md, '</div>'), '</div>').toBe(0);
      expect(anzahl(md, '<details class="aufklapp">')).toBe(6);
      expect(anzahl(md, '</details>')).toBe(6);
      // the folded text is in the Markdown version: the course of the hobby test
      expect(md).toContain(
        SOLL[sprache].abschnitte[3].klappen![Object.keys(SOLL[sprache].abschnitte[3].klappen!)[0]][0],
      );
      // the purpose links as absolute links to the set finder of the language, with their choice
      const finder = absoluteUrl(sprache === 'de' ? 'set-finder/' : 'en/set-finder/');
      for (const { text, ziel } of SOLL[sprache].zweck)
        expect(md, text).toContain(`[${text}](${finder}${ziel.slice(ziel.indexOf('#'))})`);
    },
  );
});
