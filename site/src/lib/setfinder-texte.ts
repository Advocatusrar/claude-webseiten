// The texts of the set finder page in German and British English (docs/glossar.md: set finder, bug-out bag, camping gas
// stove, hard ferro rod), and the sentences that depend on the result: the advantage of a set, the rule sentence of the
// choice. Kept apart from the page so that the wording is in one place and can be tested. The English page is a
// translation of the German one (docs/spec-englisch.md); the first person is the operator's.
//
// Nothing here is a result: places, values and the sets come from src/lib/setfinder.ts. The rule sentences only name the
// rules of the operator of 14 December 2026 (see the head of setfinder.ts), the hardness of a rod as his ASSESSMENT.
import type { Altersgruppe, Auswahl, FinderWert, Hand, Treffer, Vorteil, Zweck } from './setfinder';
import type { Sprache } from './sprache';
import regeln from '../data/set-regeln.json';

/**
 * The limits of the rules the page names. One source with the import script (tools/messdaten-import.py, eignung_set()),
 * which rates the sets with them: src/data/set-regeln.json.
 */
export const KINDER_MIN_GESAMTLAENGE_CM = regeln.kinder_min_gesamtlaenge_cm;
export const LINKSHAENDER_MIN_KANTEN = regeln.linkshaender_min_kanten;

interface Texte {
  h1: string;
  einleitung: string;
  /** Title and description of the page (<title> without the site name). */
  seitentitel: string;
  beschreibung: string;
  krume: string;
  auswahl: {
    gruppe: string;
    alter: { label: string; optionen: Record<Altersgruppe, string> };
    hand: { label: string; optionen: Record<Hand, string> };
    zweck: { label: string; optionen: Record<Zweck, string> };
  };
  ergebnis: { passt: string; alternativen: string; weniger: string; keines: string; zurTabelle: string };
  /** Without JavaScript: no result, a link to the table. */
  ohneSkript: { text: string; link: string };
  /** The note under the result: the basis of the finder, said once; the second sentence only while no ignition test is published. */
  hinweis: { titel: string; text: string; ohneZuendtests: string; stand: string };
  /** The line of a box for the camping gas stove, instead of places. */
  haerte: string;
  /** The parts of the note of a set that comes without a cord and/or without a striker (see `lieferumfangText`). */
  lieferumfang: { ohneSchnur: string; ohneStriker: string };
  /** Advantage: "place 1 of 13 at ..." pieces. */
  vorteil: {
    platz: (platz: number, von: number) => string;
    bei: Record<FinderWert, string>;
    ungeprueft: string;
  };
  regel: {
    /** The rule sentence of the purpose. */
    zweck: Record<Zweck, string>;
    kinder: string;
    links: string;
  };
}

const DE: Texte = {
  h1: 'Welches Feuerstahl-Set passt zu dir?',
  einleitung: 'Drei Angaben, und ich zeige dir das gemessene Set, das am besten passt.',
  seitentitel: 'Set-Finder: Welches Feuerstahl-Set passt?',
  beschreibung:
    'Wähle Altersgruppe, Hand und Zweck: Der Set-Finder zeigt das nach meinen Messwerten am besten passende Feuerstahl-Set und bis zu zwei Alternativen.',
  krume: 'Set-Finder',
  auswahl: {
    gruppe: 'Meine Auswahl',
    alter: { label: 'Altersgruppe', optionen: { ab16: 'ab 16 Jahren', kind: 'Kind (5 bis 15 Jahre)' } },
    hand: { label: 'Hand', optionen: { rechts: 'Rechtshänder', links: 'Linkshänder' } },
    zweck: {
      label: 'Anwendungszweck',
      optionen: {
        anfaenger: 'Für Anfänger',
        fluchtrucksack: 'Für den Fluchtrucksack (Bug-out-Bag)',
        handschuhe: 'Für Nutzung mit Handschuhen',
        camping: 'Für den Gaskocher beim Camping',
      },
    },
  },
  ergebnis: {
    passt: 'Passt am besten',
    alternativen: 'Alternativen',
    weniger: 'Mehr Sets erfüllen diese Kriterien nicht.',
    keines: 'Kein gemessenes Set erfüllt diese Kriterien.',
    zurTabelle: 'Alle gemessenen Sets in der Vergleichstabelle',
  },
  ohneSkript: {
    text: 'Der Set-Finder braucht JavaScript. Ohne JavaScript zeige ich dir hier kein Ergebnis, alle gemessenen Sets stehen in der',
    link: 'Vergleichstabelle',
  },
  hinweis: {
    titel: 'Hinweis',
    text: 'Grundlage sind meine Messungen, meine Regeln und beim Gaskocher meine Einschätzung der Härte. Das Ergebnis ist berechnet und keine Bewertung der Qualität.',
    ohneZuendtests: 'Zündtests habe ich noch nicht veröffentlicht.',
    stand: 'Datenstand',
  },
  haerte: 'Harter Feuerstahl (meine Einschätzung)',
  lieferumfang: { ohneSchnur: 'Ohne Schnur', ohneStriker: 'Striker nicht im Lieferumfang' },
  vorteil: {
    platz: (platz, von) => `Platz ${platz} von ${von}`,
    bei: {
      gesamt: 'bei der Gesamtlänge des Stabs',
      nutzbar: 'bei der nutzbaren Stablänge',
      schnur: 'bei der freien Schnurlänge (berechnet)',
      durchmesser: 'beim Stabdurchmesser',
      griff: 'beim nutzbaren Griff des Strikers',
      grifflaenge: 'bei der nutzbaren Grifflänge am Stab',
      puffer: 'beim Puffer der Schnur',
    },
    ungeprueft: 'rechnerisch, nicht in der Praxis geprüft',
  },
  regel: {
    zweck: {
      anfaenger:
        'Für Anfänger zählt nach meiner Regel: Gesamtlänge des Stabs, nutzbarer Griff des Strikers und Puffer der Schnur (reicht die Schnur bis zur Stabspitze), gleich gewichtet.',
      fluchtrucksack:
        'Für den Fluchtrucksack zählt nach meiner Regel: Gesamtlänge des Stabs plus die Werte für Handschuhe, gleich gewichtet; bei Gleichstand gewinnt ein Stab mit eigenem Griff.',
      handschuhe:
        'Für die Nutzung mit Handschuhen zählt nach meiner Regel: nutzbarer Griff des Strikers, nutzbare Grifflänge am Stab und Stabdurchmesser, gleich gewichtet; bei Gleichstand gewinnt ein Stab mit eigenem Griff.',
      camping:
        'Für den Gaskocher zählt nach meiner Einschätzung ein harter Feuerstahl. Die Reihenfolge folgt dem Gesamtplatz nach Messwerten.',
    },
    kinder: `Für Kinder ab 5 Jahren zeige ich nur Sets, deren Stab insgesamt mindestens ${KINDER_MIN_GESAMTLAENGE_CM} cm lang ist.`,
    links: `Für Linkshänder zeige ich nur Sets, deren Striker mindestens ${LINKSHAENDER_MIN_KANTEN} scharfe Kanten hat.`,
  },
};

const EN: Texte = {
  h1: 'Which ferro rod set suits you?',
  einleitung: 'Three choices, and I will show you the measured set that fits best.',
  seitentitel: 'Set finder: which ferro rod set suits you?',
  beschreibung:
    'Choose age group, hand and purpose: the set finder shows the ferro rod set that fits best according to my measurements, plus up to two alternatives.',
  krume: 'Set finder',
  auswahl: {
    gruppe: 'My choice',
    alter: { label: 'Age group', optionen: { ab16: 'Age 16 and over', kind: 'Child (age 5 to 15)' } },
    hand: { label: 'Hand', optionen: { rechts: 'Right-hander', links: 'Left-hander' } },
    zweck: {
      label: 'Purpose',
      optionen: {
        anfaenger: 'For beginners',
        fluchtrucksack: 'For the bug-out bag',
        handschuhe: 'For use with gloves',
        camping: 'For the camping gas stove',
      },
    },
  },
  ergebnis: {
    passt: 'Best fit',
    alternativen: 'Alternatives',
    weniger: 'No more sets meet these criteria.',
    keines: 'No measured set meets these criteria.',
    zurTabelle: 'All measured sets in the comparison table',
  },
  ohneSkript: {
    text: 'The set finder needs JavaScript. Without JavaScript I cannot show you a result here, but all measured sets are in the',
    link: 'comparison table',
  },
  hinweis: {
    titel: 'Note',
    text: 'The result is based on my measurements, my rules and, for the camping gas stove, my assessment of hardness. It is calculated and is not a rating of quality.',
    ohneZuendtests: 'I have not published ignition tests yet.',
    stand: 'Data as of',
  },
  haerte: 'Hard ferro rod (my assessment)',
  lieferumfang: { ohneSchnur: 'No cord', ohneStriker: 'striker not included' },
  vorteil: {
    platz: (platz, von) => `Rank ${platz} of ${von}`,
    bei: {
      gesamt: 'for overall rod length',
      nutzbar: 'for usable rod length',
      schnur: 'for free cord length (calculated)',
      durchmesser: 'for rod diameter',
      griff: 'for usable striker handle',
      grifflaenge: 'for usable handle length on the rod',
      puffer: 'for cord buffer',
    },
    ungeprueft: 'calculated, not yet checked in practice',
  },
  regel: {
    zweck: {
      anfaenger:
        'For beginners, what counts under my rule is: overall rod length, usable striker handle and cord buffer (does the cord reach the rod tip), weighted equally.',
      fluchtrucksack:
        'For the bug-out bag, what counts under my rule is: overall rod length plus the values for gloves, weighted equally; in a tie, a rod with a handle of its own wins.',
      handschuhe:
        'For use with gloves, what counts under my rule is: usable striker handle, usable handle length on the rod and rod diameter, weighted equally; in a tie, a rod with a handle of its own wins.',
      camping:
        'For the camping gas stove, what counts in my assessment is a hard ferro rod. The order follows the overall rank by measurements.',
    },
    kinder: `For children from age 5, I show only sets whose rod is at least ${KINDER_MIN_GESAMTLAENGE_CM} cm long overall.`,
    links: `For left-handers I show only sets whose striker has at least ${LINKSHAENDER_MIN_KANTEN} sharp edges.`,
  },
};

export const SETFINDER_TEXTE: Record<Sprache, Texte> = { de: DE, en: EN };

/**
 * The text of one advantage: "Platz 1 von 13 bei der Gesamtlänge des Stabs"; for the buffer, which is calculated and not
 * checked in practice, with that added after a comma. The value itself is not repeated (the page stays short on a phone;
 * it stands in the comparison table), `Vorteil.messwert` keeps it.
 */
export function vorteilText(v: Vorteil, sprache: Sprache): string {
  const t = SETFINDER_TEXTE[sprache].vorteil;
  const grundtext = `${t.platz(v.platz, v.von)} ${t.bei[v.wert]}`;
  return v.ungeprueft ? `${grundtext}, ${t.ungeprueft}` : grundtext;
}

/**
 * The note of a set that comes without a cord and/or without a striker: the parts that apply, in one sentence ("Ohne Schnur,
 * Striker nicht im Lieferumfang." / "No cord, striker not included."). Empty if neither applies.
 */
export function lieferumfangText(t: Pick<Treffer, 'ohneSchnur' | 'ohneStriker'>, sprache: Sprache): string {
  const l = SETFINDER_TEXTE[sprache].lieferumfang;
  const teile = [...(t.ohneSchnur ? [l.ohneSchnur] : []), ...(t.ohneStriker ? [l.ohneStriker] : [])];
  if (teile.length === 0) return '';
  const satz = teile.join(', ');
  return `${satz.charAt(0).toLocaleUpperCase(sprache === 'en' ? 'en-GB' : 'de')}${satz.slice(1)}.`;
}

/**
 * The rule sentence of a choice: the rule of the purpose, then, only where the choice filters, the sentences on children
 * and left-handers. This is the only place that says what the filters guarantee (the boxes do not repeat it).
 */
export function regelText(a: Auswahl, sprache: Sprache): string {
  const t = SETFINDER_TEXTE[sprache].regel;
  return [t.zweck[a.zweck], ...(a.alter === 'kind' ? [t.kinder] : []), ...(a.hand === 'links' ? [t.links] : [])].join(
    ' ',
  );
}
