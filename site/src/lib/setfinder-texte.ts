// The texts of the set finder page in German and British English (docs/glossar.md: set finder, bug-out bag, camping gas
// stove, hard ferro rod), and the sentences that depend on the result: the advantage of a set, the rule sentence of the
// choice. Kept apart from the page so that the wording is in one place and can be tested. The English page is a
// translation of the German one (docs/spec-englisch.md); the first person is the operator's.
//
// Nothing here is a result: places, values and the sets come from src/lib/setfinder.ts. The rule sentences only name the
// rules of the operator (see the head of setfinder.ts), the hardness of a rod as his ASSESSMENT.
import {
  altersgruppeDaten,
  ANFAENGER_UND_UNTER_18_MIN_KANTEN,
  kantenFilter,
  type Altersgruppe,
  type Auswahl,
  type FinderWert,
  type Hand,
  type Treffer,
  type Vorteil,
  type Zweck,
} from './setfinder';
import { zahlSprache } from './format';
import type { Sprache } from './sprache';
import regeln from '../data/set-regeln.json';

/**
 * The limit of the rule for left-handers the page names. One source with the import script (tools/messdaten-import.py,
 * eignung_set()), which rates the sets with it: src/data/set-regeln.json. The minimum rod lengths of the age groups are
 * not here: they come from the age calculator (`altersgruppeDaten()` in src/lib/setfinder.ts, src/data/rechner.json).
 */
export const LINKSHAENDER_MIN_KANTEN = regeln.linkshaender_min_kanten;

/**
 * The number a left-hander reads where the edge filter of beginners and under 18 applies too (`kantenFilter`): the
 * stricter of the two limits, so that the page never states less than it filters.
 */
const LINKSHAENDER_MIT_KANTENFILTER = Math.max(LINKSHAENDER_MIN_KANTEN, ANFAENGER_UND_UNTER_18_MIN_KANTEN);

/** The sentence on the striker edges for left-handers with the number it names. */
const linksDe = (kanten: number): string =>
  `Für Linkshänder zeige ich nur Sets, deren Striker mindestens ${kanten} scharfe Kanten hat.`;
const linksEn = (kanten: number): string =>
  `For left-handers, I show only sets whose striker has at least ${kanten} sharp edges.`;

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
  /** Without JavaScript: no result, a link to the comparison overview. */
  ohneSkript: { text: string; link: string };
  /** The note under the result: the basis of the finder, said once; the data date follows. */
  hinweis: { titel: string; text: string; stand: string };
  /**
   * The line under the result that leads on: two next steps (cord calculator, article on using a rod) and the page on
   * the test method. The words around the three links; wording of the operator, approved on 2 January 2027.
   */
  weiter: { einstieg: string; schnur: string; und: string; benutzen: string; messen: string; methode: string };
  /** The line of a box for the camping gas stove, instead of places. */
  haerte: string;
  /** The parts of the note of a set that comes without a cord and/or without a striker (see `lieferumfangText`). */
  lieferumfang: { ohneSchnur: string; ohneStriker: string };
  /** Advantage: "place 1 of 13 at ..." pieces. */
  vorteil: {
    platz: (platz: number, von: number) => string;
    bei: Record<FinderWert, string>;
    ungeprueft: string;
    /** Instead of `ungeprueft` where the value rests on an assumption, as on the card of the set (Messdaten.astro). */
    annahme: string;
  };
  regel: {
    /** The rule sentence of the purpose. */
    zweck: Record<Zweck, string>;
    /** The rule of the age group: only sets whose rod is at least this long overall (cm). */
    alter: (alter: Altersgruppe) => string;
    links: string;
    /** `links` for a choice where the edge filter of beginners and under 18 applies too, if that limit is stricter. */
    linksMitKantenfilter: string;
    /** The sharp edges of the striker for beginners and under 18 (right-handers), if the limit for left-handers is stricter. */
    kanten: string;
    /** `kanten` and `linksMitKantenfilter` as one sentence, where both name the same number (both hands read it). */
    kantenBeideHaende: string;
    /** Follows `kantenBeideHaende` if at least one set meets the criteria. */
    gleicheEmpfehlung: string;
    /** Last sentence, only where such a set would be first by the order (`Ergebnis.nurAlternative`; 1 January 2027). */
    nurAlternative: string;
    /**
     * The supervision sentence of every age group under 18 (operator, 24 December 2026), linked to the section on
     * supervision of the article on children; `anker` is the id of that heading there.
     */
    aufsicht: { satz: string; anker: string };
  };
}

/** Rod length of the age group in cm, as in the sentence of the rule ("7,5", "9,5", "20"). */
const mindestlaengeCm = (alter: Altersgruppe, sprache: Sprache): string =>
  zahlSprache(altersgruppeDaten(alter).mindestlaengeMm / 10, sprache);

/** The age groups' names in the dropdown, from the age spans of the age calculator ("5 bis 8 Jahre", "ab 18 Jahren"). */
const alterOptionenDe = (): Record<Altersgruppe, string> => {
  const text = (alter: Altersgruppe) => {
    const { von, bis } = altersgruppeDaten(alter);
    return alter.startsWith('ab') ? `ab ${von} Jahren` : `${von} bis ${bis} Jahre`;
  };
  return {
    '5-8': text('5-8'),
    '9-11': text('9-11'),
    '12-14': text('12-14'),
    '15-17': text('15-17'),
    ab18: text('ab18'),
  };
};
/** English: "age" before the number (docs/glossar.md), "Age 5 to 8", "Age 18 and over". */
const alterOptionenEn = (): Record<Altersgruppe, string> => {
  const text = (alter: Altersgruppe) => {
    const { von, bis } = altersgruppeDaten(alter);
    return alter.startsWith('ab') ? `Age ${von} and over` : `Age ${von} to ${bis}`;
  };
  return {
    '5-8': text('5-8'),
    '9-11': text('9-11'),
    '12-14': text('12-14'),
    '15-17': text('15-17'),
    ab18: text('ab18'),
  };
};

const DE: Texte = {
  h1: 'Welches Feuerstahl-Set passt zu dir?',
  einleitung: 'Drei Angaben, und ich zeige dir das gemessene Set, das am besten passt.',
  seitentitel: 'Set-Finder: Welches Feuerstahl-Set passt?',
  beschreibung:
    'Wähle Altersgruppe, Hand und Zweck: Der Set-Finder zeigt das nach meinen Messwerten am besten passende Feuerstahl-Set und bis zu zwei Alternativen.',
  krume: 'Set-Finder',
  auswahl: {
    gruppe: 'Meine Auswahl',
    alter: { label: 'Altersgruppe', optionen: alterOptionenDe() },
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
    zurTabelle: 'Alle gemessenen Sets in der Vergleichsübersicht',
  },
  ohneSkript: {
    text: 'Der Set-Finder braucht JavaScript. Ohne JavaScript zeige ich dir hier kein Ergebnis, alle gemessenen Sets stehen in der',
    link: 'Vergleichsübersicht',
  },
  hinweis: {
    titel: 'Hinweis',
    text: 'Grundlage sind meine Messungen, meine Regeln und beim Gaskocher meine Einschätzung der Härte. Das Ergebnis ist berechnet und keine Bewertung der Qualität.',
    stand: 'Datenstand',
  },
  // TEXT VOM BETREIBER (freigegeben am 2027-01-02)
  weiter: {
    einstieg: 'Wie es weitergeht:',
    schnur: 'Schnur anpassen',
    und: 'und',
    benutzen: 'Stab richtig benutzen',
    messen: 'Wie ich messe:',
    methode: 'So teste ich',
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
    annahme: 'berechnet, Annahme',
  },
  regel: {
    zweck: {
      anfaenger:
        'Für Anfänger zählt nach meiner Regel: nutzbare Stablänge, nutzbarer Griff des Strikers und Puffer der Schnur (reicht die Schnur bis zur Stabspitze), gleich gewichtet.',
      fluchtrucksack:
        'Für den Fluchtrucksack zählt nach meiner Regel: Gesamtlänge des Stabs plus die Werte für Handschuhe, gleich gewichtet; bei Gleichstand gewinnt ein Stab mit eigenem Griff.',
      handschuhe:
        'Für die Nutzung mit Handschuhen zählt nach meiner Regel: nutzbarer Griff des Strikers, nutzbare Grifflänge am Stab und Stabdurchmesser, gleich gewichtet; bei Gleichstand gewinnt ein Stab mit eigenem Griff.',
      camping:
        'Für den Gaskocher zählt nach meiner Einschätzung ein harter Feuerstahl. Die Reihenfolge folgt der Gesamtplatzierung.',
    },
    alter: (alter) => {
      const { von, bis } = altersgruppeDaten(alter);
      const wer =
        alter === 'ab18'
          ? `Erwachsene ab ${von} Jahren`
          : `${bis >= 15 ? 'Jugendliche' : 'Kinder'} von ${von} bis ${bis} Jahren`;
      return `Für ${wer} zeige ich nur Sets, deren Stab insgesamt mindestens ${mindestlaengeCm(alter, 'de')} cm lang ist.`;
    },
    links: linksDe(LINKSHAENDER_MIN_KANTEN),
    linksMitKantenfilter: linksDe(LINKSHAENDER_MIT_KANTENFILTER),
    kanten: `Für Anfänger und alle unter 18 zeige ich nur Sets, deren Striker mindestens ${ANFAENGER_UND_UNTER_18_MIN_KANTEN} scharfe Kanten hat.`,
    kantenBeideHaende: `Für Anfänger und alle unter 18 zeige ich für beide Hände nur Sets, deren Striker mindestens ${ANFAENGER_UND_UNTER_18_MIN_KANTEN} scharfe Kanten hat.`,
    gleicheEmpfehlung: 'Deshalb kann die Empfehlung gleich bleiben, wenn du die Hand wechselst.',
    nurAlternative: 'Sets ohne Schnur oder ohne mitgelieferten Striker zeige ich nur als Alternative.',
    aufsicht: {
      satz: 'Nur mit einem Erwachsenen direkt daneben.',
      anker: 'was-bedeutet-aufsicht-beim-funkenschlagen',
    },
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
    alter: { label: 'Age group', optionen: alterOptionenEn() },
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
    zurTabelle: 'All measured sets in the comparison overview',
  },
  ohneSkript: {
    text: 'The set finder needs JavaScript. Without JavaScript I cannot show you a result here, but all measured sets are in the',
    link: 'comparison overview',
  },
  hinweis: {
    titel: 'Note',
    text: 'The result is based on my measurements, my rules and, for the camping gas stove, my assessment of hardness. It is calculated and is not a rating of quality.',
    stand: 'Data as of',
  },
  // Translation of the text by the operator (approved on 2027-01-02)
  weiter: {
    einstieg: 'What to do next:',
    schnur: 'adjust the cord',
    und: 'and',
    benutzen: 'use the rod properly',
    messen: 'How I measure:',
    methode: 'How I test',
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
    annahme: 'calculated, assumption',
  },
  regel: {
    zweck: {
      anfaenger:
        'For beginners, what counts under my rule is: usable rod length, usable striker handle and cord buffer (does the cord reach the rod tip), weighted equally.',
      fluchtrucksack:
        'For the bug-out bag, what counts under my rule is: overall rod length plus the values for gloves, weighted equally; in a tie, a rod with a handle of its own wins.',
      handschuhe:
        'For use with gloves, what counts under my rule is: usable striker handle, usable handle length on the rod and rod diameter, weighted equally; in a tie, a rod with a handle of its own wins.',
      camping:
        'For the camping gas stove, what counts in my assessment is a hard ferro rod. The order follows the overall rank.',
    },
    alter: (alter) => {
      const { von, bis } = altersgruppeDaten(alter);
      const who =
        alter === 'ab18'
          ? `adults aged ${von} and over`
          : `${bis >= 15 ? 'teenagers' : 'children'} aged ${von} to ${bis}`;
      return `For ${who}, I show only sets whose rod is at least ${mindestlaengeCm(alter, 'en')} cm long overall.`;
    },
    links: linksEn(LINKSHAENDER_MIN_KANTEN),
    linksMitKantenfilter: linksEn(LINKSHAENDER_MIT_KANTENFILTER),
    kanten: `For beginners and anyone under 18, I show only sets whose striker has at least ${ANFAENGER_UND_UNTER_18_MIN_KANTEN} sharp edges.`,
    kantenBeideHaende: `For beginners and anyone under 18, I show only sets whose striker has at least ${ANFAENGER_UND_UNTER_18_MIN_KANTEN} sharp edges, for either hand.`,
    gleicheEmpfehlung: 'That is why the recommendation can stay the same if you switch hands.',
    nurAlternative: 'I show sets without a cord or without an included striker only as an alternative.',
    aufsicht: {
      satz: 'Only with an adult right beside them.',
      anker: 'what-does-supervision-mean-when-striking-sparks',
    },
  },
};

export const SETFINDER_TEXTE: Record<Sprache, Texte> = { de: DE, en: EN };

/**
 * The text of one advantage: "Platz 1 von 13 bei der Gesamtlänge des Stabs"; for the buffer, which is calculated and not
 * checked in practice, with that added after a comma, or, if it rests on an assumption, with "berechnet, Annahme" as on
 * the card of the set (operator, 31 December 2026). The value itself is not repeated (the page stays short on a phone;
 * it stands in the comparison overview), `Vorteil.messwert` keeps it.
 */
export function vorteilText(v: Vorteil, sprache: Sprache): string {
  const t = SETFINDER_TEXTE[sprache].vorteil;
  const grundtext = `${t.platz(v.platz, v.von)} ${t.bei[v.wert]}`;
  const zusatz = v.annahme ? t.annahme : v.ungeprueft ? t.ungeprueft : undefined;
  return zusatz ? `${grundtext}, ${zusatz}` : grundtext;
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
 * The rule sentence of a choice in its parts, in this order: the rule of the purpose and the minimum rod length of the
 * age group (every age group filters), then the supervision sentence (only under 18, the page links it) and the
 * sentence on the striker edges: for left-handers theirs (`links`, with the stricter number where the filter of
 * beginners and under 18 applies too), for right-handers the one for beginners and under 18 where that filter applies
 * (`kanten`), so the edges are named once. Where that filter applies and its number is the one left-handers get too,
 * both hands read the same sentence in `kanten`, followed, if `treffer` (number of sets that meet the criteria) is
 * not 0, by the note that the recommendation can stay the same with the other hand. This is the only place that says
 * what the filters guarantee (the boxes do not repeat it).
 */
export function regelTeile(
  a: Auswahl,
  sprache: Sprache,
  treffer = 0,
): { filter: string; aufsicht?: string; links?: string; kanten?: string } {
  const t = SETFINDER_TEXTE[sprache].regel;
  const beideHaende = kantenFilter(a) && LINKSHAENDER_MIT_KANTENFILTER === ANFAENGER_UND_UNTER_18_MIN_KANTEN;
  const kanten = beideHaende
    ? [t.kantenBeideHaende, ...(treffer > 0 ? [t.gleicheEmpfehlung] : [])].join(' ')
    : a.hand === 'rechts' && kantenFilter(a)
      ? t.kanten
      : undefined;
  return {
    filter: `${t.zweck[a.zweck]} ${t.alter(a.alter)}`,
    aufsicht: a.alter === 'ab18' ? undefined : t.aufsicht.satz,
    links: a.hand === 'links' && !beideHaende ? (kantenFilter(a) ? t.linksMitKantenfilter : t.links) : undefined,
    kanten,
  };
}
