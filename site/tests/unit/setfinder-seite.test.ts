// The set finder pages /set-finder/ and /en/set-finder/ (docs/spec-englisch.md, change 1.5), rendered with the Astro
// container in German and English with the real product files and product texts, against the operator's approved
// outline of 14 December 2026 (its clarifications win over the first sections):
// - SEO: lang, a title of its own of at most 60 characters with the site name, a description of 50 to 155 characters,
//   canonical, hreflang de, en and x-default, the language switcher, breadcrumbs Start › Set-Finder / Home › Set finder
//   with the matching BreadcrumbList, a WebPage in JSON-LD; one H1 ("Welches Feuerstahl-Set passt zu dir?") and no
//   skipped heading level. llms.txt names the page. (The sitemap: tests/e2e/seiten.spec.ts.)
// - Structure: one sentence under the H1 that does not name the basis (it stands once, in the note below the result:
//   my measurements, my rules and for the gas stove my assessment of hardness, calculated, no rating of quality, and at
//   the end the data date: the newest date of the measurements in the product files, as the start page shows it, and a
//   newer date when the files have one; operator's decisions of 14 December 2026); three native dropdowns with their labels, the choices of the outline and the start values "ab 18 Jahren",
//   "Rechtshänder", "Für Anfänger" (the age groups since 18 December 2026 those of the age calculator, src/data/rechner.json:
//   "5 bis 8 Jahre" … "15 bis 17 Jahre", "ab 18 Jahren" / "Age 5 to 8" … "Age 18 and over"); the result of the start
//   combination in the result region (aria-live), and the result of every one of the 40 combinations as a template, keyed by the values of the dropdowns; without JavaScript
//   the sentence with a link to the comparison overview ("Vergleichsübersicht" / "comparison overview", operator's
//   decision 2 of 18 December 2026: the cards are no table; "Vergleichstabelle" / "comparison table" nowhere on the
//   page). "Kleinkinder" nowhere.
// - Each of the 40 results, in both languages, against the expectation computed from the raw product files
//   (tests/e2e/setfinder-erwartung.ts): the heading "Passt am besten" / "Best fit", the best set and the alternatives
//   in order with their names (the Silent Bushcraft set, without cord and striker, never as the best set), each linked
//   to its released product page or else to its card in the comparison overview; for the gas stove no places, only the line
//   "Harter Feuerstahl (meine Einschätzung)" / "Hard ferro rod (my assessment)" in each box; otherwise their advantages ("Platz x von n bei …", best place first, at most three and two, the buffer with "rechnerisch,
//   nicht in der Praxis geprüft", or, where the buffer of the set rests on an assumed striker extension
//   (`striker_verlaengerung_annahme`, read raw), with „berechnet, Annahme“ / "calculated, assumption" as on its card
//   (operator, 31 December 2026; today the Ours Furtif XL + Wildo-Striker, in exactly the six combinations for
//   beginners from 12 years, both hands, in each language; the second alternative from 18 for right-handers, the case
//   of the finding)); the note "Ohne Schnur, Striker nicht im Lieferumfang." on the Silent Bushcraft set
//   only, in every result where it appears (by its name); "Mehr Sets erfüllen diese Kriterien nicht." with one or two sets; "Kein gemessenes Set erfüllt diese
//   Kriterien." with the link "Alle gemessenen Sets in der Vergleichsübersicht" / "All measured sets in the comparison
//   overview" with none (the gas stove for 5 to 14 years with today's data: both hard sets are shorter than 12 cm; the
//   operator leaves it so); the rule sentence of the choice: the purpose, then the minimum rod length of its age group
//   (every age group filters, the length from src/data/rechner.json; no other group's sentence), then for every age
//   group under 18 the supervision sentence „Nur mit einem Erwachsenen direkt daneben.“ / "Only with an adult right
//   beside them." (operator, 24 December 2026; never from 18), the sentence itself the one link of the rule sentence, to
//   the section „Was bedeutet Aufsicht beim Funkenschlagen?“ / "What does supervision mean when striking sparks?" of
//   the article on children (the id of that heading in the article source, the article published); while the article
//   is a draft the sentence stands without a link; then the sentence on
//   left-handers only where the choice filters, with the limit of src/data/set-regeln.json (its wording read from
//   src/lib/setfinder-texte.ts), or, where the edge rule of 25 December 2026 applies (beginners and every age group
//   under 18) and the limit of the left-handers is not stricter (today both 2), for both hands „Für Anfänger und alle
//   unter 18 zeige ich für beide Hände nur Sets, deren Striker mindestens 2 scharfe Kanten hat.“ / "For beginners and
//   anyone under 18, I show only sets whose striker has at least 2 sharp edges, for either hand." and, only with at
//   least one set, „Deshalb kann die Empfehlung gleich bleiben, wenn du die Hand wechselst.“ / "That is why the
//   recommendation can stay the same if you switch hands." (operator, 28 December 2026; written out, the number from its
//   key in src/data/set-regeln.json; where that note stands, the other hand shows the same sets), so that the edges are
//   named exactly once where a filter on them applies and never elsewhere (right-handers from 18 with the other
//   purposes); the sentence for right-handers only (without „für beide Hände“) nowhere; the rule of the
//   beginners written out (operator, 25 December 2026: the usable rod length); one space between the sentences, also
//   around the link (read without a space for a tag);
//   and nothing the filters guarantee in the boxes (apart from that line of the gas stove).
// - The note says nothing on ignition tests (operator's decision of 17 December 2026: no sentence on the site reports the
//   state of the ignition tests), neither with the product files as they are nor with one test of its own added: the
//   sentence "Zündtests habe ich noch nicht veröffentlicht." / "I have not published ignition tests yet." is gone.
// - German and English: the same 40 combinations with the same sets, places and notes.
// - Under the result (operator, 2 January 2027, M27 27a): one line „Wie es weitergeht: Schnur anpassen und Stab richtig
//   benutzen. Wie ich messe: So teste ich.“ / "What to do next: adjust the cord and use the rod properly. How I measure:
//   How I test." (English as in docs/glossar.md), word for word, once on the page, after the result region and its
//   templates, outside every live region (it is not read again on each choice) and before the note; its three links to
//   the cord calculator in its article (#rechner-schnur, the article has the calculator), to „Feuerstahl richtig
//   benutzen“ / its translation and to the test method of the language. While an article is a draft its words stand
//   without a link (no dead link), the rest of the line as it is.
// The behaviour in the browser (switching, first screen, height, without JavaScript, axe): tests/e2e/setfinder.spec.ts.
import { readdirSync, readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import regeln from '../../src/data/set-regeln.json';
import { absoluteUrl, url } from '../../src/lib/url';
import type { Sprache } from '../../src/lib/sprache';
import SetFinder from '../../src/pages/set-finder.astro';
import SetFinderEn from '../../src/pages/en/set-finder.astro';
import { SETFINDER_TEXTE } from '../../src/lib/setfinder-texte';
import Vergleichstest from '../../src/pages/vergleichstest.astro';
import Startseite from '../../src/pages/index.astro';
import StartseiteEn from '../../src/pages/en/index.astro';
import Comparison from '../../src/pages/en/comparison.astro';
import { GET as llmsTxt } from '../../src/pages/llms.txt';
import { SEITENNAMEN } from '../e2e/hilfen';
import { anker, abschnitte } from './abschnitte';
import { sammlungAusDateien } from './sammlungen';
import { entitaeten } from '../e2e/ich-form';
import {
  ALTER_WERTE,
  altersstufe,
  AUSWAHL_TEXTE,
  erwartung,
  FELD_TEXTE,
  KOMBINATIONEN,
  OHNE_STRIKER_SETS,
  rohSets,
  kantenRegel,
  ab15,
  ANDERER_STRIKER_AB_15,
  STRIKER_HINWEIS_SETS,
  NUR_IM_SET_SETS,
  setLinks,
  START,
  type Alter,
  type Erwartung,
  type Kombination,
  type StrikerHinweis,
  type Wert,
} from '../e2e/setfinder-erwartung';
import { tags } from '../e2e/sprachen';

/** A product given a test of its own (eigenerTest) by one test, otherwise none: the product files as they are. */
const zustand = vi.hoisted(() => ({
  mitEigenemTest: undefined as string | undefined,
  /** A product whose length date is set to a newer day by one test (the data date must follow it). */
  neuerStand: undefined as { id: string; tag: string } | undefined,
  /** Articles (ids in blog and blog-en) made drafts by one test. */
  entwuerfe: [] as string[],
}));

/** getCollection() in vitest reads a stale or missing data store (sammlungen.ts): everything from the source files. */
vi.mock('astro:content', async (original) => {
  const { sammlungAusDateien } = await import('./sammlungen');
  const { produkteAusDateien, produkttexteAusDateien } = await import('./produktquellen');
  return {
    ...(await original<typeof import('astro:content')>()),
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: unknown[] =
        name === 'blog' || name === 'blog-en'
          ? sammlungAusDateien(name).map((a) =>
              zustand.entwuerfe.includes(a.id) ? { ...a, data: { ...a.data, draft: true } } : a,
            )
          : name === 'produkte'
            ? produkteAusDateien().map((p) =>
                p.id === zustand.mitEigenemTest
                  ? {
                      ...p,
                      data: {
                        ...p.data,
                        eigenerTest: { getestet_am: '2026-12-14', tester: 'Test', gemessen: {}, bewertung: 3 },
                      },
                    }
                  : p.id === zustand.neuerStand?.id && p.data.messungen
                    ? {
                        ...p,
                        data: {
                          ...p.data,
                          messungen: {
                            ...p.data.messungen,
                            stand: { ...p.data.messungen.stand, laengen: new Date(zustand.neuerStand.tag) },
                          },
                        },
                      }
                    : p,
              )
            : name === 'produkttexte' || name === 'produkttexte-en'
              ? produkttexteAusDateien(name)
              : [];
      return eintraege.filter((e) => !filter || filter(e));
    },
  };
});

type Komponente = typeof SetFinder;
const SPRACHEN: Sprache[] = ['de', 'en'];
const MONATE: Record<Sprache, string[]> = {
  de: [
    'Januar',
    'Februar',
    'März',
    'April',
    'Mai',
    'Juni',
    'Juli',
    'August',
    'September',
    'Oktober',
    'November',
    'Dezember',
  ],
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
};
const kombiText = (k: Kombination) => `${k.alter}|${k.hand}|${k.zweck}`;

/** The newest date of any measurement in the product files (every kind of date, every category), read raw. */
function neuestesDatum(): string {
  const ordner = new URL('../../src/content/produkte/', import.meta.url);
  const tage = readdirSync(ordner)
    .filter((d) => d.endsWith('.json') && !d.startsWith('_'))
    .flatMap((d) => Object.values(JSON.parse(readFileSync(new URL(d, ordner), 'utf8')).messungen?.stand ?? {}))
    .map(String);
  expect(tage.length, 'dates in the files').toBeGreaterThan(10);
  for (const t of tage) expect(t, 'a date of the files').toMatch(/^\d{4}-\d{2}-\d{2}$/);
  return tage.sort().at(-1)!;
}

/** What each language has, written out (approved outline, clarifications 6 and 9, docs/glossar.md "Set-Finder"). */
const FALL: Record<
  Sprache,
  {
    seite: Komponente;
    vergleich: Komponente;
    pfad: string;
    lang: string;
    krumen: [string, string][];
    h1: string;
    /** The title without the site name, and the end of the description (translation check of 14 December 2026). */
    titel: string;
    beschreibung: RegExp;
    passt: string;
    weniger: string;
    keines: string;
    /** The note of a set without cord and without striker in the delivery, and of a set only without cord. */
    ohneSchnur: string;
    nurOhneSchnur: string;
    /** The sentence on ignition tests that stood in the note until 17 December 2026, and words on ignition tests. */
    zuendtests: string;
    zuendWort: RegExp;
    /** The line of a box for the gas stove, and the words before the data date. */
    haerte: string;
    stand: string;
    /** A date as the page writes it. */
    datum: (iso: string) => string;
    platz: RegExp;
    puffer: string;
    /** The addition to the buffer instead of `puffer` where it rests on an assumed striker extension (31 December 2026). */
    pufferAnnahme: string;
    /** The values of the advantage texts, each by a part of its wording. */
    werte: Record<Wert, RegExp>;
    /**
     * The rule sentences: of the purpose, and of the age group, with who it is for (by its ages, written out) and its
     * minimum length from src/data/rechner.json.
     */
    regel: { andere: RegExp; camping: RegExp; alter: (alter: Alter) => string };
    /**
     * The rule of the beginners and the sentence on the striker edges for right-handers where that filter applies
     * (operator, 25 December 2026), written out; the number of edges from src/data/set-regeln.json. `kantenWort` finds
     * any sentence that names the sharp edges (this one and the one for left-handers).
     */
    anfaenger: string;
    kanten: (anzahl: number) => string;
    /**
     * Since 28 December 2026: the sentence both hands read where that filter applies and the limit of the left-handers
     * is not stricter, and the sentence behind it with at least one set (operator).
     */
    kantenBeide: (anzahl: number) => string;
    gleich: string;
    kantenWort: RegExp;
    /** Words of what the filters guarantee: only in the rule sentence, never in the boxes (clarification 7). */
    filterWorte: RegExp;
    /** The basis, said once in the note (clarification 6), and the rest of the note (outline item 6). */
    grundlage: RegExp;
    hinweis: RegExp[];
    /** Without JavaScript: the sentence (its link included) and the text of its link (decision 2 of 18 December 2026). */
    ohneSkript: { satz: string; link: string };
    /**
     * The supervision sentence of every age group under 18 (operator, 24 December 2026), and the section it links to:
     * the heading of the section on supervision in the article on children, and that article (collection, id, path).
     */
    aufsicht: {
      satz: string;
      ueberschrift: string;
      artikel: { sammlung: 'blog' | 'blog-en'; id: string; pfad: string };
    };
    /** The link under "no set meets these criteria". */
    zurUebersicht: string;
    /**
     * Since 1 January 2027 (operator): the last sentence of the rule where a set without cord or striker would be first
     * by the order, and the notes on the striker of a set (written out: text as read, links [text, address]).
     */
    nurAlternative: string;
    strikerHinweise: Record<StrikerHinweis, { text: string; links: [string, string][] }>;
  }
> = {
  de: {
    seite: SetFinder,
    vergleich: Vergleichstest,
    pfad: 'set-finder/',
    lang: 'de-DE',
    krumen: [
      ['Start', ''],
      ['Set-Finder', 'set-finder/'],
    ],
    h1: 'Welches Feuerstahl-Set passt zu dir?',
    titel: 'Set-Finder: Welches Feuerstahl-Set passt?',
    beschreibung: /nach meinen Messwerten am besten passende Feuerstahl-Set und bis zu zwei Alternativen\.$/,
    passt: 'Passt am besten',
    weniger: 'Mehr Sets erfüllen diese Kriterien nicht.',
    keines: 'Kein gemessenes Set erfüllt diese Kriterien.',
    ohneSchnur: 'Ohne Schnur, Striker nicht im Lieferumfang.',
    nurOhneSchnur: 'Ohne Schnur.',
    zuendtests: 'Zündtests habe ich noch nicht veröffentlicht.',
    zuendWort: /Zündtest|Zündung|veröffentlicht/i,
    haerte: 'Harter Feuerstahl (meine Einschätzung)',
    stand: 'Datenstand',
    datum: (iso) => `${Number(iso.slice(8, 10))}. ${MONATE.de[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`,
    platz: /^Platz (\d+) von (\d+) (.+)$/,
    puffer: ', rechnerisch, nicht in der Praxis geprüft',
    pufferAnnahme: ', berechnet, Annahme',
    werte: {
      gesamt: /Gesamtlänge/,
      nutzbar: /nutzbaren? Stablänge/,
      schnur: /Schnurlänge/,
      durchmesser: /Stabdurchmesser/,
      griff: /Griff des Strikers/,
      puffer: /Puffer der Schnur/,
      grifflaenge: /Grifflänge am Stab/,
    },
    regel: {
      andere: /zählt nach meiner Regel: /,
      camping:
        /^Für den Gaskocher zählt nach meiner Einschätzung ein harter Feuerstahl\. Die Reihenfolge folgt der Gesamtplatzierung\./,
      alter: (alter) => {
        const { von, bis, mindestMm } = altersstufe(alter);
        const wer = alter.startsWith('ab')
          ? `Erwachsene ab ${von} Jahren`
          : `${bis >= 15 ? 'Jugendliche' : 'Kinder'} von ${von} bis ${bis} Jahren`;
        return `Für ${wer} zeige ich nur Sets, deren Stab insgesamt mindestens ${String(mindestMm / 10).replace('.', ',')} cm lang ist.`;
      },
    },
    anfaenger:
      'Für Anfänger zählt nach meiner Regel: nutzbare Stablänge, nutzbarer Griff des Strikers und Puffer der Schnur (reicht die Schnur bis zur Stabspitze), gleich gewichtet.',
    kanten: (anzahl) =>
      `Für Anfänger und alle unter 18 zeige ich nur Sets, deren Striker mindestens ${anzahl} scharfe Kanten hat.`,
    kantenBeide: (anzahl) =>
      `Für Anfänger und alle unter 18 zeige ich für beide Hände nur Sets, deren Striker mindestens ${anzahl} scharfe Kanten hat.`,
    gleich: 'Deshalb kann die Empfehlung gleich bleiben, wenn du die Hand wechselst.',
    kantenWort: /scharfe Kanten/g,
    // Whole words only: "hart" is not in "Hartmetall", nor "Kind" in a name.
    filterWorte: /\bLinkshänder|\bKind(?:er)?\b|\bJugendliche|\bErwachsene|\bhart(?:e[nrs]?)?\b|\bEinschätzung\b/i,
    grundlage: /Grundlage sind meine Messungen, meine Regeln und beim Gaskocher meine Einschätzung der Härte\./,
    hinweis: [/Das Ergebnis ist berechnet und keine Bewertung der Qualität\./],
    ohneSkript: {
      satz: 'Der Set-Finder braucht JavaScript. Ohne JavaScript zeige ich dir hier kein Ergebnis, alle gemessenen Sets stehen in der Vergleichsübersicht.',
      link: 'Vergleichsübersicht',
    },
    zurUebersicht: 'Alle gemessenen Sets in der Vergleichsübersicht',
    nurAlternative: 'Sets ohne Schnur oder ohne mitgelieferten Striker zeige ich nur als Alternative.',
    strikerHinweise: {
      zuWeich: {
        text: 'Stab eigentlich zu weich für diesen Striker, für Kinder und Jugendliche bis 14 Jahre trotzdem empfohlen.',
        links: [['trotzdem empfohlen', url('blog/striker-worauf-achten/#passt-jeder-striker-zu-jedem-stab')]],
      },
      eineKante: {
        text: 'Der Striker hat nur eine scharfe Kante und wenig Griff. Ich empfehle, den Striker zu ersetzen und die Schnur zu verlängern.',
        links: [
          [
            'Striker zu ersetzen',
            url(
              'blog/striker-worauf-achten/#meine-drei-besten-striker-im-vergleich-mit-einem-günstigen-multitool-striker',
            ),
          ],
          ['Schnur zu verlängern', url('blog/verbindung-shockcord-worauf-achten/#rechner-schnur')],
        ],
      },
      // operator, 2 January 2027: where the set is shown with the Wildo striker (from 15), where to get that striker
      nurImSet: { text: 'Den Wildo-Striker gibt es nur im Set Wildo Fire-Flash Pro Large.', links: [] },
    },
    aufsicht: {
      satz: 'Nur mit einem Erwachsenen direkt daneben.',
      ueberschrift: 'Was bedeutet Aufsicht beim Funkenschlagen?',
      artikel: { sammlung: 'blog', id: 'feuerstahl-mit-kindern', pfad: 'blog/feuerstahl-mit-kindern/' },
    },
  },
  en: {
    seite: SetFinderEn,
    vergleich: Comparison,
    pfad: 'en/set-finder/',
    lang: 'en-GB',
    krumen: [
      ['Home', 'en/'],
      ['Set finder', 'en/set-finder/'],
    ],
    h1: 'Which ferro rod set suits you?',
    titel: 'Set finder: which ferro rod set suits you?',
    beschreibung: /fits best according to my measurements, plus up to two alternatives\.$/,
    passt: 'Best fit',
    weniger: 'No more sets meet these criteria.',
    keines: 'No measured set meets these criteria.',
    ohneSchnur: 'No cord, striker not included.',
    nurOhneSchnur: 'No cord.',
    zuendtests: 'I have not published ignition tests yet.',
    zuendWort: /ignition|published/i,
    haerte: 'Hard ferro rod (my assessment)',
    stand: 'Data as of',
    datum: (iso) => `${Number(iso.slice(8, 10))} ${MONATE.en[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`,
    platz: /^Rank (\d+) of (\d+) (.+)$/,
    puffer: ', calculated, not yet checked in practice',
    pufferAnnahme: ', calculated, assumption',
    werte: {
      gesamt: /overall rod length/,
      nutzbar: /usable rod length/,
      schnur: /free cord length/,
      durchmesser: /rod diameter/,
      griff: /striker handle/,
      puffer: /cord buffer/,
      grifflaenge: /handle length on the rod/,
    },
    regel: {
      andere: /^For (?:beginners|the bug-out bag|use with gloves), what counts under my rule is: /,
      camping:
        /^For the camping gas stove, what counts in my assessment is a hard ferro rod\. The order follows the overall rank\./,
      alter: (alter) => {
        const { von, bis, mindestMm } = altersstufe(alter);
        const wer = alter.startsWith('ab')
          ? `adults aged ${von} and over`
          : `${bis >= 15 ? 'teenagers' : 'children'} aged ${von} to ${bis}`;
        return `For ${wer}, I show only sets whose rod is at least ${mindestMm / 10} cm long overall.`;
      },
    },
    anfaenger:
      'For beginners, what counts under my rule is: usable rod length, usable striker handle and cord buffer (does the cord reach the rod tip), weighted equally.',
    kanten: (anzahl) =>
      `For beginners and anyone under 18, I show only sets whose striker has at least ${anzahl} sharp edges.`,
    kantenBeide: (anzahl) =>
      `For beginners and anyone under 18, I show only sets whose striker has at least ${anzahl} sharp edges, for either hand.`,
    gleich: 'That is why the recommendation can stay the same if you switch hands.',
    kantenWort: /sharp edges/g,
    // Whole words only: "hard" is not in "Bushmen Hardy XL".
    filterWorte: /\bleft-hand|\bchild(?:ren)?\b|\bteenagers?\b|\badults?\b|\bhard\b|\bassessment\b/i,
    grundlage:
      /The result is based on my measurements, my rules and, for the camping gas stove, my assessment of hardness\./,
    hinweis: [/It is calculated and is not a rating of quality\./],
    ohneSkript: {
      satz: 'The set finder needs JavaScript. Without JavaScript I cannot show you a result here, but all measured sets are in the comparison overview.',
      link: 'comparison overview',
    },
    zurUebersicht: 'All measured sets in the comparison overview',
    nurAlternative: 'I show sets without a cord or without an included striker only as an alternative.',
    strikerHinweise: {
      zuWeich: {
        text: 'Rod actually too soft for this striker, still recommended for children and teenagers up to age 14.',
        links: [['still recommended', url('en/blog/buying-a-striker/#does-every-striker-suit-every-rod')]],
      },
      eineKante: {
        text: 'The striker has only one sharp edge and not much handle. I recommend replacing the striker and lengthening the cord.',
        links: [
          [
            'replacing the striker',
            url('en/blog/buying-a-striker/#my-three-best-strikers-compared-with-a-cheap-multi-tool-striker'),
          ],
          ['lengthening the cord', url('en/blog/paracord-or-shock-cord/#rechner-schnur')],
        ],
      },
      nurImSet: { text: 'The Wildo striker is only sold as part of the Wildo Fire-Flash Pro Large set.', links: [] },
    },
    aufsicht: {
      satz: 'Only with an adult right beside them.',
      ueberschrift: 'What does supervision mean when striking sparks?',
      artikel: { sammlung: 'blog-en', id: 'ferro-rods-with-children', pfad: 'en/blog/ferro-rods-with-children/' },
    },
  },
};

const ORIGIN = new URL(absoluteUrl('')).origin;
let container: AstroContainer;
const seiten = new Map<string, string>();
const ROH = rohSets();

beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: ORIGIN } });
  for (const s of SPRACHEN) {
    const f = FALL[s];
    seiten.set(s, await container.renderToString(f.seite, { request: new Request(seitenUrl(f.pfad)) }));
  }
}, 30_000);

const seitenUrl = (pfad: string) => new URL(url(pfad), ORIGIN).href;

// --- Reading HTML ----------------------------------------------------------------------------------------------------

const text = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .replace(/ ([.,:;])/g, '$1')
    .trim();
/** Text as shown: tags removed without a space, so a missing or a second space around a link stays visible. */
const genau = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();

/** The part from the opening tag matched by `start` to its closing tag `</name>`, nested ones of the same name counted. */
function teil(html: string, start: RegExp, name: string): string {
  const m = start.exec(html);
  expect(m, `${start}`).not.toBeNull();
  const muster = new RegExp(`<(/?)${name}\\b[^>]*>`, 'g');
  muster.lastIndex = m!.index;
  let tiefe = 0;
  for (let t = muster.exec(html); t; t = muster.exec(html)) {
    tiefe += t[1] ? -1 : 1;
    if (tiefe === 0) return html.slice(m!.index, t.index + t[0].length);
  }
  throw new Error(`</${name}> missing after ${start}`);
}

/** Every element `name` (with the class, if given) and its content; those inside a found one are not listed again. */
function elemente(html: string, name: string, klasse?: string) {
  const funde: { attribute: Record<string, string>; inhalt: string }[] = [];
  const kopf = new RegExp(`<${name}\\b[^>]*>`, 'g');
  for (let m = kopf.exec(html); m; m = kopf.exec(html)) {
    const attribute = tags(m[0], name)[0];
    if (klasse !== undefined && !(attribute.class ?? '').split(/\s+/).includes(klasse)) continue;
    const ganz = teil(html.slice(m.index), new RegExp(`^<${name}\\b`), name);
    funde.push({ attribute, inhalt: ganz.slice(m[0].length, -`</${name}>`.length) });
    kopf.lastIndex = m.index + ganz.length;
  }
  return funde;
}

/** The content of the one element whose opening tag matches `start`. */
const inhaltVon = (html: string, start: RegExp, name: string) => {
  const ganz = teil(html, start, name);
  return ganz.slice(ganz.indexOf('>') + 1, -`</${name}>`.length);
};

const main = (html: string) => teil(html, /<main\b[^>]*>/, 'main');
const ohneVorlagen = (html: string) => html.replace(/<template\b[\s\S]*?<\/template>/g, '');

function jsonLd(html: string): Record<string, unknown>[] {
  return [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => {
    const x = JSON.parse(m[1]);
    return Array.isArray(x) ? x : [x];
  });
}

const ueberschriften = (html: string) =>
  [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({ ebene: Number(m[1]), text: text(m[2]) }));

/** The dropdowns of the page: id, name of the field, label, options [value, text, selected]. */
function auswahlen(html: string) {
  return elemente(html, 'select').map((s) => {
    const id = s.attribute.id;
    const label = [...html.matchAll(/<label\b([^>]*)>([\s\S]*?)<\/label>/g)].find(
      ([, attrs]) => tags(`<label${attrs}>`, 'label')[0].for === id,
    );
    return {
      id,
      label: label ? text(label[2]) : undefined,
      optionen: [...s.inhalt.matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/g)].map(([, attrs, inhalt]) => {
        const a = tags(`<option${attrs}>`, 'option')[0];
        return { wert: a.value, text: text(inhalt), gewaehlt: 'selected' in a };
      }),
    };
  });
}

/** Key of a combination as the page has it: the values of the options with the texts of the outline, in dropdown order. */
function schluessel(html: string, sprache: Sprache, k: Kombination): string {
  const t = AUSWAHL_TEXTE[sprache];
  const felder = auswahlen(html);
  const wert = (i: number, txt: string) => felder[i].optionen.find((o) => o.text === txt)!.wert;
  return [wert(0, t.alter[k.alter]), wert(1, t.hand[k.hand]), wert(2, t.zweck[k.zweck])].join('|');
}

/** One rendered result: the sets in order with name, link, advantages and note; the sentences under them. */
function ergebnis(html: string, sprache: Sprache) {
  const f = FALL[sprache];
  const set = (stueck: string) => {
    const name = elemente(stueck, 'p', 'sf-name')[0];
    const link = name ? tags(name.inhalt, 'a') : [];
    return {
      name: name ? text(name.inhalt) : undefined,
      links: link.map((a) => a.href),
      vorteile: elemente(stueck, 'ul', 'sf-vorteile').flatMap((u) =>
        elemente(u.inhalt, 'li').map((l) => text(l.inhalt)),
      ),
      hinweise: elemente(stueck, 'p', 'sf-set-hinweis').map((p) => text(p.inhalt)),
      /** The notes on the striker: text as read, as shown (tags left out without a space), links [text, address]. */
      strikerHinweise: elemente(stueck, 'p', 'sf-striker-hinweis').map((p) => ({
        text: text(p.inhalt),
        genau: genau(p.inhalt),
        links: elemente(p.inhalt, 'a').map((a): [string, string] => [genau(a.inhalt), a.attribute.href]),
      })),
      /** Its class and the classes of its children, in order (where the note stands in the box). */
      teile: [...stueck.matchAll(/<(p|ul)\b[^>]*class="(sf-[a-z-]+)"/g)].map((m) => m[2]),
    };
  };
  const passt = elemente(html, 'div', 'sf-passt');
  const alternativen = elemente(html, 'div', 'sf-alternativen');
  const keines = elemente(html, 'div', 'sf-keines');
  return {
    titel: passt.map((p) => ueberschriften(p.inhalt).map((u) => `h${u.ebene} ${u.text}`)),
    sets: [
      ...passt.map((p) => set(p.inhalt)),
      ...alternativen.flatMap((a) =>
        elemente(elemente(a.inhalt, 'ul', 'sf-alt-liste')[0]?.inhalt ?? '', 'li').map((l) => set(l.inhalt)),
      ),
    ],
    /** The text of the boxes without the notes on the striker (approved words of their own, 1 January 2027). */
    kaesten: [...passt, ...alternativen].map((k) => text(ohneStrikerHinweise(k.inhalt))).join(' '),
    weniger: html.includes(f.weniger),
    keines: keines.map((k) => ({ text: text(k.inhalt), links: tags(k.inhalt, 'a').map((a) => a.href) })),
    regel: elemente(html, 'p', 'sf-regel').map((p) => text(p.inhalt)),
    /** The rule sentence as shown, and its links [href, text]. */
    regelGenau: elemente(html, 'p', 'sf-regel').map((p) => genau(p.inhalt)),
    regelLinks: elemente(html, 'p', 'sf-regel').map((p) =>
      elemente(p.inhalt, 'a').map((a) => [a.attribute.href, genau(a.inhalt)]),
    ),
  };
}

/** HTML without the notes on the striker of a set. */
const ohneStrikerHinweise = (html: string) => html.replace(/<p class="sf-striker-hinweis">[\s\S]*?<\/p>/g, ' ');

/** Whether an age group is under 18 (from its ages in src/data/rechner.json, not from its key). */
const unter18 = (alter: Alter) => altersstufe(alter).von < 18;
/** The address the supervision sentence links to: the section on supervision of the article on children. */
const aufsichtZiel = (sprache: Sprache) =>
  `${url(FALL[sprache].aufsicht.artikel.pfad)}#${anker(FALL[sprache].aufsicht.ueberschrift)}`;

/** The templates of the page: key -> content. */
function vorlagen(html: string): Map<string, string> {
  return new Map(
    [...html.matchAll(/<template\b([^>]*)>([\s\S]*?)<\/template>/g)].map(([, attrs, inhalt]) => [
      tags(`<template${attrs}>`, 'template')[0]['data-kombi'],
      inhalt,
    ]),
  );
}

/** Which addition an advantage text carries: the usual one of the buffer, the one of an assumption, or none. */
type Zusatz = 'ungeprueft' | 'annahme' | undefined;

/** The advantage texts parsed: value (by its wording), place, n, and which addition it carries. */
function vorteile(texte: string[], sprache: Sprache) {
  const f = FALL[sprache];
  return texte.map((t) => {
    const zusatz: Zusatz = t.endsWith(f.puffer) ? 'ungeprueft' : t.endsWith(f.pufferAnnahme) ? 'annahme' : undefined;
    const ohneZusatz = t.slice(
      0,
      t.length - (zusatz === 'ungeprueft' ? f.puffer : zusatz ? f.pufferAnnahme : '').length,
    );
    const m = f.platz.exec(ohneZusatz);
    expect(m, `advantage "${t}"`).not.toBeNull();
    const werte = (Object.keys(f.werte) as Wert[]).filter((w) => f.werte[w].test(m![3]));
    expect(werte, `the value of "${t}"`).toHaveLength(1);
    return { wert: werte[0], platz: Number(m![1]), von: Number(m![2]), zusatz };
  });
}

/** Checks one rendered result against the expectation. */
function pruefe(html: string, soll: Erwartung, sprache: Sprache) {
  const f = FALL[sprache];
  const wo = `${soll.alter}|${soll.hand}|${soll.zweck} (${sprache})`;
  const e = ergebnis(html, sprache);
  const links = setLinks(sprache, ROH);
  const tabelle = url(sprache === 'en' ? 'en/comparison/' : 'vergleichstest/');

  expect(
    e.sets.map((s) => s.name),
    `${wo}: sets in order`,
  ).toEqual(soll.treffer.map((t) => t.name[sprache]));
  for (const [i, s] of e.sets.entries()) {
    const t = soll.treffer[i];
    const name = `${wo}, ${t.id}`;
    expect(s.links, `${name}: link`).toEqual([url(links[t.id])]);
    // Gas stove: the one line on hardness, no places.
    expect(
      s.vorteile.filter((x) => x === f.haerte),
      `${name}: line "${f.haerte}"`,
    ).toEqual(t.haerte ? [f.haerte] : []);
    const v = vorteile(
      s.vorteile.filter((x) => x !== f.haerte),
      sprache,
    );
    expect(
      v.map((x) => x.platz),
      `${name}: places of the advantages, best first; ${s.vorteile.join('; ')}`,
    ).toEqual(t.vorteilPlaetze);
    for (const x of v) {
      expect(t.kandidaten, `${name}: ${JSON.stringify(x)}`).toContainEqual({
        wert: x.wert,
        platz: x.platz,
        von: x.von,
      });
      expect(x.zusatz, `${name}: addition on ${x.wert}`).toBe(
        x.wert !== 'puffer' ? undefined : t.pufferAnnahme ? 'annahme' : 'ungeprueft',
      );
    }
    expect(t.ohneStriker && !t.ohneSchnur, `${name}: without striker but with cord, not in the outline`).toBe(false);
    expect(s.hinweise, `${name}: note of the set`).toEqual(
      t.ohneSchnur && t.ohneStriker ? [f.ohneSchnur] : t.ohneSchnur ? [f.nurOhneSchnur] : [],
    );
    // the note on the striker (1 January 2027): text, as shown and links, in the box of the set, after its other parts
    const sh = t.strikerHinweis && f.strikerHinweise[t.strikerHinweis];
    expect(s.strikerHinweise, `${name}: note on the striker`).toEqual(
      sh ? [{ text: sh.text, genau: sh.text, links: sh.links }] : [],
    );
    if (sh)
      expect(s.teile.at(-1), `${name}: the note on the striker last in its box (${s.teile})`).toBe(
        'sf-striker-hinweis',
      );
  }
  expect(e.titel, `${wo}: heading of the result box`).toEqual(soll.anzahl > 0 ? [[`h2 ${f.passt}`]] : []);
  expect(e.weniger, `${wo}: "${f.weniger}"`).toBe(soll.anzahl > 0 && soll.anzahl < 3);
  expect(e.keines, `${wo}: no set`).toEqual(
    soll.anzahl === 0
      ? [
          {
            text: `${f.keines} ${f.zurUebersicht}`,
            links: [expect.stringMatching(new RegExp(`^${tabelle}(?:#[\\w-]+)?$`))],
          },
        ]
      : [],
  );
  expect(
    e.kaesten.split(f.haerte).join(' '),
    `${wo}: what the filters guarantee stands not in the boxes (but the line of the gas stove)`,
  ).not.toMatch(f.filterWorte);

  expect(e.regel, `${wo}: one rule sentence`).toHaveLength(1);
  const [regel] = e.regel;
  expect(regel, `${wo}: rule of the purpose`).toMatch(soll.zweck === 'camping' ? f.regel.camping : f.regel.andere);
  // the minimum length of the age group, and of no other group; then the sentence on left-handers where it filters (its
  // wording from src/lib/setfinder-texte.ts, the limit of set-regeln.json in it)
  const linksSatz = SETFINDER_TEXTE[sprache].regel.links;
  expect(linksSatz, 'the sentence on left-handers names the limit').toContain(`${regeln.linkshaender_min_kanten} `);
  const zweckSatz = regel.slice(0, regel.indexOf(f.regel.alter(soll.alter)));
  const aufsicht = unter18(soll.alter) ? [f.aufsicht.satz] : [];
  // the edges: where the rule of beginners and under 18 applies and the limit of the left-handers is not stricter,
  // both hands read one sentence, followed by the note on the same recommendation with at least one set (operator,
  // 28 December 2026); else for left-handers their sentence (with the stricter number where that rule applies), for
  // right-handers the one for beginners and under 18 where it applies
  const beide = kantenRegel(soll) && regeln.linkshaender_min_kanten <= regeln.anfaenger_und_unter_18_min_kanten;
  const kanten = beide
    ? [f.kantenBeide(regeln.anfaenger_und_unter_18_min_kanten), ...(soll.anzahl > 0 ? [f.gleich] : [])]
    : soll.hand === 'links'
      ? [kantenRegel(soll) ? SETFINDER_TEXTE[sprache].regel.linksMitKantenfilter : linksSatz]
      : kantenRegel(soll)
        ? [f.kanten(regeln.anfaenger_und_unter_18_min_kanten)]
        : [];
  // last, where a set without cord or striker would be first by the order: the sentence on such sets (1 January 2027)
  const nurAlternative = soll.nurAlternative ? [f.nurAlternative] : [];
  expect(
    regel,
    `${wo}: rule of the purpose, the age group, supervision under 18, the edges, only as an alternative`,
  ).toBe([zweckSatz.trim(), f.regel.alter(soll.alter), ...aufsicht, ...kanten, ...nurAlternative].join(' '));
  expect(regel.split(f.nurAlternative).length - 1, `${wo}: „${f.nurAlternative}“`).toBe(soll.nurAlternative ? 1 : 0);
  expect(
    regel.match(f.kantenWort) ?? [],
    `${wo}: the sharp edges named once where a filter on them applies`,
  ).toHaveLength(soll.hand === 'links' || kantenRegel(soll) ? 1 : 0);
  if (soll.zweck === 'anfaenger') expect(zweckSatz.trim(), `${wo}: rule of the beginners`).toBe(f.anfaenger);
  // As shown: one space between the sentences, also before and after the link.
  expect(e.regelGenau, `${wo}: the rule sentence as shown`).toEqual([regel]);
  for (const andere of ALTER_WERTE.filter((a) => a !== soll.alter))
    expect(regel, `${wo}: rule of the age group ${andere}`).not.toContain(f.regel.alter(andere));
  // Under 18 the supervision sentence is the one link of the rule sentence (the article is published); from 18 none.
  expect(e.regelLinks, `${wo}: links of the rule sentence`).toEqual([
    unter18(soll.alter) ? [[aufsichtZiel(sprache), f.aufsicht.satz]] : [],
  ]);
}

describe.each(SPRACHEN)('set finder page (%s)', (sprache) => {
  const f = FALL[sprache];
  const html = () => seiten.get(sprache)!;

  it('has its own title and description, canonical, breadcrumbs, JSON-LD WebPage with BreadcrumbList, one H1 and no skipped heading level', async () => {
    const h = html();
    const vergleich = await container.renderToString(f.vergleich, {
      request: new Request(seitenUrl(sprache === 'en' ? 'en/comparison/' : 'vergleichstest/')),
    });
    const titel = (x: string) => text(teil(x, /<title>/, 'title'));
    const beschreibung = (x: string) => tags(x, 'meta').find((m) => m.name === 'description')?.content ?? '';

    expect(tags(h, 'html')[0].lang).toBe(f.lang);
    expect(titel(h)).toBe(`${f.titel} | ${SEITENNAMEN[sprache]}`);
    expect([...titel(h)].length, `title "${titel(h)}"`).toBeLessThanOrEqual(60);
    expect(titel(h)).not.toBe(titel(vergleich));
    const d = beschreibung(h);
    expect([...d].length, `description "${d}"`).toBeGreaterThanOrEqual(50);
    expect([...d].length, `description "${d}"`).toBeLessThanOrEqual(155);
    expect(d).toMatch(f.beschreibung);
    expect(d).not.toBe(beschreibung(vergleich));
    expect(tags(h, 'link').filter((l) => l.rel === 'canonical')).toEqual([
      expect.objectContaining({ href: absoluteUrl(f.pfad) }),
    ]);
    expect(tags(h, 'meta').filter((m) => m.name === 'robots')).toEqual([]);

    const krumen = teil(h, /<nav\b[^>]*class="krumen"[^>]*>/, 'nav');
    expect(
      [...krumen.matchAll(/<li\b([^>]*)>([\s\S]*?)<\/li>/g)].map(([, attrs, inhalt]) => [
        text(inhalt),
        tags(inhalt, 'a')[0]?.href ?? null,
        /aria-current="page"/.test(attrs),
      ]),
    ).toEqual(f.krumen.map(([name, p], i) => (i === 0 ? [name, url(p), false] : [name, null, true])));

    const inhalt = main(h);
    const alle = ueberschriften(ohneVorlagen(inhalt));
    expect(alle.filter((u) => u.ebene === 1)).toEqual([{ ebene: 1, text: f.h1 }]);
    expect(alle[0]).toEqual({ ebene: 1, text: f.h1 });
    const sprung = alle.flatMap((u, i) =>
      i > 0 && u.ebene > alle[i - 1].ebene + 1 ? [`${alle[i - 1].text} → ${u.text}`] : [],
    );
    expect(sprung, 'skipped heading levels').toEqual([]);

    const ld = jsonLd(h);
    expect(ld.filter((x) => x['@type'] === 'WebPage')).toEqual([
      expect.objectContaining({ url: absoluteUrl(f.pfad), inLanguage: f.lang, description: d }),
    ]);
    const liste = ld.filter((x) => x['@type'] === 'BreadcrumbList');
    expect(liste).toHaveLength(1);
    expect(liste[0].itemListElement).toEqual(
      f.krumen.map(([name, p], i) => expect.objectContaining({ position: i + 1, name, item: absoluteUrl(p) })),
    );
  });

  it('names both versions per hreflang (x-default German) and links them in the language switcher', () => {
    const h = html();
    const alternates = tags(h, 'link')
      .filter((l) => l.rel === 'alternate' && 'hreflang' in l)
      .map((l) => [l.hreflang, l.href]);
    expect(alternates.sort()).toEqual(
      [
        ['de', absoluteUrl(FALL.de.pfad)],
        ['en', absoluteUrl(FALL.en.pfad)],
        ['x-default', absoluteUrl(FALL.de.pfad)],
      ].sort(),
    );
    const wahl = tags(teil(h, /<nav\b[^>]*class="sprachwahl"[^>]*>/, 'nav'), 'a').map((a) => [a.hreflang, a.href]);
    expect(wahl).toEqual(SPRACHEN.map((s) => [s, url(FALL[s].pfad)]));
  });

  it('says in one sentence under the H1 what the page does, and its basis only once, in the note below the result', () => {
    const inhalt = ohneVorlagen(main(html()));
    // The paragraph right after the H1.
    const lead = text(teil(inhalt.slice(inhalt.indexOf('</h1>') + 5), /^\s*<p\b[^>]*>/, 'p'));
    expect(lead.split(/(?<=[.!?])\s+/), `one sentence: "${lead}"`).toHaveLength(1);
    expect(lead, 'the lead does not name the basis').not.toMatch(/Messung|Regel|Grundlage|measurements|rule|basis/i);
    const hinweis = elemente(inhalt, 'aside', 'sf-hinweis');
    expect(hinweis).toHaveLength(1);
    const hinweisText = text(hinweis[0].inhalt);
    expect(hinweisText).toMatch(f.grundlage);
    for (const muster of f.hinweis) expect(hinweisText).toMatch(muster);
    // The basis once on the page, in the note: neither the lead nor any result repeats it.
    expect(text(main(html())).match(new RegExp(f.grundlage.source, 'g'))).toHaveLength(1);
    // The note after the result region.
    expect(inhalt.indexOf('sf-hinweis')).toBeGreaterThan(inhalt.indexOf('data-ergebnis'));
    expect(html()).not.toMatch(/Kleinkind/i);
  });

  it('has three native dropdowns with their labels, the choices of the outline and the start values', () => {
    const felder = auswahlen(main(html()));
    const t = AUSWAHL_TEXTE[sprache];
    expect(felder.map((x) => x.label)).toEqual([
      FELD_TEXTE[sprache].alter,
      FELD_TEXTE[sprache].hand,
      FELD_TEXTE[sprache].zweck,
    ]);
    const soll = [t.alter, t.hand, t.zweck];
    const start = [t.alter[START.alter], t.hand[START.hand], t.zweck[START.zweck]];
    for (const [i, feld] of felder.entries()) {
      expect(feld.optionen.map((o) => o.text).sort(), feld.label).toEqual(Object.values(soll[i]).sort());
      expect(
        feld.optionen.filter((o) => o.gewaehlt).map((o) => o.text),
        `${feld.label}: start value`,
      ).toEqual([start[i]]);
      expect(new Set(feld.optionen.map((o) => o.wert)).size, `${feld.label}: values`).toBe(feld.optionen.length);
    }
  });

  it('shows the result of the start combination in a live region, and has the result of every combination as a template', () => {
    const inhalt = main(html());
    const regionen = tags(ohneVorlagen(inhalt), 'div').filter((d) => 'data-ergebnis' in d);
    expect(regionen).toHaveLength(1);
    expect(regionen[0]['aria-live']).toBe('polite');
    const region = [{ inhalt: inhaltVon(inhalt, /<div\b[^>]*\bdata-ergebnis\b[^>]*>/, 'div') }];
    const v = vorlagen(inhalt);
    expect([...v.keys()].sort()).toEqual(KOMBINATIONEN.map((k) => schluessel(inhalt, sprache, k)).sort());
    expect(v.size).toBe(KOMBINATIONEN.length);
    expect(v.size).toBe(40);
    // The region holds what the template of the start combination holds.
    expect(region[0].inhalt.replace(/\s+/g, ' ').trim()).toBe(
      v
        .get(schluessel(inhalt, sprache, START))!
        .replace(/\s+/g, ' ')
        .trim(),
    );
    pruefe(region[0].inhalt, erwartung(ROH, START, sprache), sprache);
  });

  it.each(KOMBINATIONEN.map((k) => [`${k.alter}|${k.hand}|${k.zweck}`, k] as const))(
    '%s: sets, links, advantages, notes and the rule sentence as the rules give them',
    (_, k) => {
      const inhalt = main(html());
      pruefe(vorlagen(inhalt).get(schluessel(inhalt, sprache, k))!, erwartung(ROH, k, sprache), sprache);
    },
  );

  it('the buffer of the set on an assumed striker extension says „berechnet, Annahme“ / "calculated, assumption" in exactly the six combinations of the finding, the other 34 keep the usual addition', () => {
    const inhalt = main(html());
    const v = vorlagen(inhalt);
    const mitAnnahme = ROH.filter((s) => s.pufferAnnahme);
    // with the data of 31 December 2026: one set, the Ours Furtif XL with the Wildo striker
    expect(
      mitAnnahme.map((s) => s.id),
      'sets with the flag',
    ).toEqual(['set-ours-furtif-xl-wildo-striker']);
    const name = mitAnnahme[0].name[sprache];
    /** Per combination: the sets with the assumption on their buffer, and the number of buffers with the usual addition. */
    const befund = KOMBINATIONEN.map((k) => {
      const e = ergebnis(v.get(schluessel(inhalt, sprache, k))!, sprache);
      const alle = e.sets.map((s) => ({
        name: s.name,
        zusatz: vorteile(
          s.vorteile.filter((x) => x !== f.haerte),
          sprache,
        ).map((x) => x.zusatz),
      }));
      return {
        k: kombiText(k),
        annahme: alle.filter((s) => s.zusatz.includes('annahme')).map((s) => s.name),
        ungeprueft: alle.flatMap((s) => s.zusatz).filter((z) => z === 'ungeprueft').length,
        platz: alle.findIndex((s) => s.zusatz.includes('annahme')),
      };
    });
    expect(
      befund.filter((b) => b.annahme.length > 0).map((b) => [b.k, b.annahme]),
      'combinations with the assumption',
    ).toEqual(
      ['12-14', '15-17', 'ab18'].flatMap((alter) =>
        ['rechts', 'links'].map((hand) => [`${alter}|${hand}|anfaenger`, [name]]),
      ),
    );
    // the case of the finding: from 18, right-handers, beginners; the second alternative when it was found, since the
    // Silent Bushcraft set counts with the Wildo striker from 15 (operator, 1 January 2027) the first one
    expect(befund.find((b) => b.k === 'ab18|rechts|anfaenger')?.platz, 'place in the result').toBe(1);
    // the other combinations keep the usual addition wherever a buffer is shown (control: in some of them)
    expect(befund.filter((b) => b.annahme.length === 0)).toHaveLength(34);
    expect(befund.filter((b) => b.annahme.length === 0 && b.ungeprueft > 0).length).toBeGreaterThan(0);
    expect(v.size).toBe(40);
  });

  it('the Silent Bushcraft XXXL set carries the note on cord and striker in every result where it appears, with the Sharpal and with the Wildo striker (1 January 2027), no other set a note', () => {
    const inhalt = main(html());
    const silent = ROH.find((s) => s.name.de === OHNE_STRIKER_SETS[0])!;
    const karte = url(setLinks(sprache, ROH)[silent.id]);
    const namen = [silent.name[sprache], ANDERER_STRIKER_AB_15.name[sprache]];
    const alle = [inhaltVon(inhalt, /<div\b[^>]*\bdata-ergebnis\b[^>]*>/, 'div'), ...vorlagen(inhalt).values()];
    const gesehen = new Set<string>();
    for (const e of alle)
      for (const s of ergebnis(e, sprache).sets) {
        const istSilent = s.links[0] === karte;
        if (istSilent) gesehen.add(s.name!);
        expect(istSilent, `${s.name}: a name of the Silent Bushcraft set, or another set`).toBe(
          namen.includes(s.name!),
        );
        expect(s.hinweise, `note of ${s.name}`).toEqual(istSilent ? [f.ohneSchnur] : []);
      }
    // Control: the set is shown under both names (the templates of both age ranges).
    expect([...gesehen].sort(), 'names of the Silent Bushcraft set shown').toEqual([...namen].sort());
  });

  it('never shows the Silent Bushcraft XXXL set (no cord, no striker in the delivery) as the best set, in any of the 40 combinations, under either name', () => {
    const inhalt = main(html());
    const silentId = ROH.find((s) => s.name.de === OHNE_STRIKER_SETS[0])!.id;
    const silent = url(setLinks(sprache, ROH)[silentId]);
    const v = vorlagen(inhalt);
    const beste = KOMBINATIONEN.map((k) => [kombiText(k), ergebnis(v.get(schluessel(inhalt, sprache, k))!, sprache)]);
    expect(beste.filter(([, e]) => typeof e !== 'string' && e.sets[0]?.links[0] === silent).map(([k]) => k)).toEqual(
      [],
    );
    // Control: it is among the alternatives where it would rank first (the outline's table: bug-out bag, gloves).
    expect(beste.filter(([, e]) => typeof e !== 'string' && e.sets[1]?.links[0] === silent).length).toBeGreaterThan(0);
  });

  it('no set only where the expectation has none: the gas stove for the age groups both hard sets are too short for, each with the link to the overview', () => {
    const inhalt = main(html());
    const v = vorlagen(inhalt);
    const ohne = KOMBINATIONEN.filter((k) => erwartung(ROH, k, sprache).anzahl === 0);
    // with the data of 18 December 2026: 5 to 8, 9 to 11 and 12 to 14 years, each for both hands
    expect(ohne.length, 'combinations without a set').toBeGreaterThan(0);
    expect(ohne.filter((k) => k.zweck !== 'camping').map(kombiText), 'only the gas stove').toEqual([]);
    for (const k of ohne) {
      const e = ergebnis(v.get(schluessel(inhalt, sprache, k))!, sprache);
      expect(e.sets, kombiText(k)).toEqual([]);
      expect(
        e.keines.map((x) => x.text),
        kombiText(k),
      ).toEqual([`${f.keines} ${f.zurUebersicht}`]);
    }
    // and the same purpose from 18 has sets
    expect(erwartung(ROH, { ...START, zweck: 'camping' }, sprache).anzahl).toBeGreaterThan(0);
  });

  it('keeps the words of what the filters guarantee apart from set names (control of the pattern)', () => {
    for (const s of ROH) expect(s.name[sprache], 'a set name').not.toMatch(f.filterWorte);
    expect(regelSatzBeispiel[sprache]).toMatch(f.filterWorte);
  });

  it('without JavaScript: a link to the comparison overview instead of the result', () => {
    const inhalt = ohneVorlagen(main(html()));
    const ohne = elemente(inhalt, 'p', 'sf-ohne-skript');
    expect(ohne).toHaveLength(1);
    // The cards are an overview, no table (operator's decision 2 of 18 December 2026).
    expect(text(ohne[0].inhalt).replace(/ \./g, '.')).toBe(f.ohneSkript.satz);
    expect(text(inhaltVon(ohne[0].inhalt, /<a\b[^>]*>/, 'a')), 'text of the link').toBe(f.ohneSkript.link);
    expect(text(main(html())).match(/Vergleichstabelle|comparison table/i), 'a table named').toBeNull();
    expect(tags(ohne[0].inhalt, 'a').map((a) => a.href)).toEqual([
      expect.stringMatching(
        new RegExp(`^${url(sprache === 'en' ? 'en/comparison/' : 'vergleichstest/')}(?:#[\\w-]+)?$`),
      ),
    ]);
  });
});

/** A word of what the filters guarantee, as the rule sentences say it: the patterns must find it. */
const regelSatzBeispiel: Record<Sprache, string> = {
  de: 'Für den Gaskocher zählt nach meiner Einschätzung ein harter Feuerstahl.',
  en: 'For the camping gas stove, what counts in my assessment is a hard ferro rod.',
};

describe.each(SPRACHEN)('set finder page, the decisions of 1 January 2027 (%s)', (sprache) => {
  const f = FALL[sprache];
  const inhalt = () => main(seiten.get(sprache)!);
  const ergebnisVon = (k: Kombination) => ergebnis(vorlagen(inhalt()).get(schluessel(inhalt(), sprache, k))!, sprache);
  const idVon = (link: string | undefined) =>
    Object.entries(setLinks(sprache, ROH)).find(([, p]) => url(p) === link)?.[0];

  it('M1: in each of the 40 results the set on place 1 of the order follows from the text of the page: the best set, or where the rule says that sets without cord or striker are only an alternative, the first alternative, with its note on cord and striker; that sentence exactly there', () => {
    const befund = KOMBINATIONEN.map((k) => {
      const e = ergebnisVon(k);
      const mitSatz = e.regel[0].includes(f.nurAlternative);
      const hergeleitet = mitSatz ? e.sets[1] : e.sets[0];
      return {
        k: kombiText(k),
        mitSatz,
        hergeleitet: idVon(hergeleitet?.links[0]),
        mitHinweis: hergeleitet ? hergeleitet.hinweise.length > 0 : false,
      };
    });
    const soll = KOMBINATIONEN.map((k) => {
      const x = erwartung(ROH, k, sprache);
      return {
        k: kombiText(k),
        mitSatz: x.nurAlternative,
        hergeleitet: x.reihenfolge[0],
        mitHinweis: x.nurAlternative,
      };
    });
    expect(befund).toEqual(soll);
    // the finding: 20 of 40 with the sentence, and it stands after the rest of the rule, at its end
    expect(befund.filter((b) => b.mitSatz)).toHaveLength(20);
    for (const k of KOMBINATIONEN.filter((x) => erwartung(ROH, x, sprache).nurAlternative))
      expect(ergebnisVon(k).regel[0].endsWith(` ${f.nurAlternative}`), kombiText(k)).toBe(true);
    // the start result does not have it: the height of the page as loaded stays
    expect(genau(inhaltVon(inhalt(), /<div\b[^>]*\bdata-ergebnis\b[^>]*>/, 'div'))).not.toContain(f.nurAlternative);
  });

  it('M2: the Silent Bushcraft XXXL up to 14 with the Sharpal and its note „zu weich“, from 15 with the Wildo striker and the note that it only comes in the set Wildo Fire-Flash Pro Large (2 January 2027), the same card of the 13 sets; places never of more than 13', () => {
    const silent = ROH.find((s) => s.name.de === ANDERER_STRIKER_AB_15.set)!;
    const karte = url(setLinks(sprache, ROH)[silent.id]);
    const befund = KOMBINATIONEN.flatMap((k) =>
      ergebnisVon(k)
        .sets.filter((s) => s.links[0] === karte)
        .map((s) => [kombiText(k), s.name, s.strikerHinweise.map((h) => h.text)]),
    );
    expect(befund).toEqual(
      KOMBINATIONEN.filter((k) => erwartung(ROH, k, sprache).treffer.some((t) => t.id === silent.id)).map((k) => [
        kombiText(k),
        ab15(k.alter) ? ANDERER_STRIKER_AB_15.name[sprache] : silent.name[sprache],
        ab15(k.alter) ? [f.strikerHinweise.nurImSet.text] : [f.strikerHinweise.zuWeich.text],
      ]),
    );
    // control: up to 14 and from 15 both shown, on both sides of the boundary (12 to 14 and 15 to 17)
    const gezeigt = KOMBINATIONEN.filter((k) => ergebnisVon(k).sets.some((s) => s.links[0] === karte));
    expect(new Set(gezeigt.map((k) => ab15(k.alter)))).toEqual(new Set([true, false]));
    for (const alter of ['12-14', '15-17'] as const)
      expect(
        gezeigt.some((k) => k.alter === alter),
        `${alter}: the set shown`,
      ).toBe(true);
    // every place "von 13" at most, and the number of sets with the value: 13 or, for the cord values, 12
    const von = KOMBINATIONEN.flatMap((k) =>
      ergebnisVon(k).sets.flatMap((s) =>
        vorteile(
          s.vorteile.filter((x) => x !== f.haerte),
          sprache,
        ).map((v) => v.von),
      ),
    );
    expect(Math.max(...von)).toBe(13);
    expect([...new Set(von)].sort()).toEqual([12, 13]);
    // the links of all results go to at most the 13 cards or pages of the measured sets
    const ziele = new Set(KOMBINATIONEN.flatMap((k) => ergebnisVon(k).sets.map((s) => s.links[0])));
    expect(
      [...ziele].every((z) => idVon(z) !== undefined),
      [...ziele].join(', '),
    ).toBe(true);
  });

  it('the note from 15 (2 January 2027) names the one measured set of that name that brings the striker of anderer_striker_ab_15 with its own rod (not a combination such as „Ours Furtif XL + Wildo-Striker“), and the card of the Silent Bushcraft in the comparison ends with the same sentence', async () => {
    const SET = 'Wildo Fire-Flash Pro Large';
    expect(f.strikerHinweise.nurImSet.text, 'names the set').toContain(SET);
    expect(
      regeln.anderer_striker_ab_15.map((r) => r.striker),
      'the striker from 15 in src/data/set-regeln.json',
    ).toEqual([ANDERER_STRIKER_AB_15.striker]);
    const ordner = new URL('../../src/content/produkte/', import.meta.url);
    const produkte = readdirSync(ordner)
      .filter((d) => d.endsWith('.json') && !d.startsWith('_'))
      .map((d) => JSON.parse(readFileSync(new URL(d, ordner), 'utf8')) as Record<string, unknown>);
    const sets = produkte.filter((p) => p.kategorie === 'set' && p.name === SET);
    expect(sets, `the set ${SET}`).toHaveLength(1);
    const m = sets[0].messungen as { striker?: string; stab?: string } | undefined;
    expect(m?.striker, 'its striker').toBe(ANDERER_STRIKER_AB_15.striker);
    expect(m?.stab, 'its rod').toBe('stab-wildo-fire-flash-pro-large');
    // one source (src/lib/set-hinweise.ts): the card says it too, as the last sentence of its note
    const vergleich = await container.renderToString(f.vergleich, {
      request: new Request(seitenUrl(sprache === 'en' ? 'en/comparison/' : 'vergleichstest/')),
    });
    const silent = ROH.find((x) => x.name.de === ANDERER_STRIKER_AB_15.set)!.id;
    const karte = inhaltVon(vergleich, new RegExp(`<li\\b[^>]*\\bid="${silent}"[^>]*>`), 'li');
    const hinweis = elemente(karte, 'p', 'set-marken-hinweis').map((p) => text(p.inhalt));
    expect(hinweis, 'the note on the card').toHaveLength(1);
    expect(hinweis[0].endsWith(` ${f.strikerHinweise.nurImSet.text}`), hinweis[0]).toBe(true);
    expect(hinweis[0].split(f.strikerHinweise.nurImSet.text), 'once').toHaveLength(2);
  });

  it('the Ours Furtif XL + Wildo-Striker (2 January 2027): the one other measured set with the Wildo striker, and its card in the comparison, which shows the set with that striker, has the same sentence as its only note under the marks, without a link', async () => {
    // read raw: the sets measured with the striker of anderer_striker_ab_15, other than the set that comes with it
    const ordner = new URL('../../src/content/produkte/', import.meta.url);
    const mitWildo = readdirSync(ordner)
      .filter((d) => d.endsWith('.json') && !d.startsWith('_'))
      .map((d) => JSON.parse(readFileSync(new URL(d, ordner), 'utf8')) as Record<string, unknown>)
      .filter(
        (p) =>
          p.kategorie === 'set' &&
          (p.messungen as { striker?: string } | undefined)?.striker === ANDERER_STRIKER_AB_15.striker &&
          p.name !== 'Wildo Fire-Flash Pro Large',
      )
      .map((p) => String(p.name));
    expect(mitWildo, 'sets with the Wildo striker that do not come with it').toEqual(NUR_IM_SET_SETS);
    const vergleich = await container.renderToString(f.vergleich, {
      request: new Request(seitenUrl(sprache === 'en' ? 'en/comparison/' : 'vergleichstest/')),
    });
    const wildo = JSON.parse(readFileSync(new URL(`${ANDERER_STRIKER_AB_15.striker}.json`, ordner), 'utf8')) as {
      name: string;
    };
    for (const name of NUR_IM_SET_SETS) {
      const id = ROH.find((x) => x.name.de === name)!.id;
      const karte = inhaltVon(vergleich, new RegExp(`<li\\b[^>]*\\bid="${id}"[^>]*>`), 'li');
      expect(
        elemente(karte, 'h5', 'mess-titel').map((h) => text(h.inhalt)),
        `${name}: the card shows the Wildo striker`,
      ).toContain(`Striker: ${wildo.name}`);
      const hinweis = elemente(karte, 'p', 'set-marken-hinweis');
      expect(
        hinweis.map((p) => text(p.inhalt)),
        `${name}: the note under the marks`,
      ).toEqual([f.strikerHinweise.nurImSet.text]);
      expect(hinweis[0].inhalt, `${name}: no link in it`).not.toMatch(/<a\b/);
    }
  });

  it('M2, M3: the notes on the striker in normal text, as worded, with their links, in exactly the results where the Outdoor Ninja, the Ödland, the Silent Bushcraft (up to 14 „zu weich“, from 15 the Wildo only in its set) or the Ours Furtif XL + Wildo-Striker (the Wildo only in its set, at every age, 2 January 2027) appear, and nowhere else on the page', () => {
    const ids = STRIKER_HINWEIS_SETS.map((n) => ROH.find((s) => s.name.de === n)!.id);
    const silent = ROH.find((x) => x.name.de === ANDERER_STRIKER_AB_15.set)!.id;
    const ours = NUR_IM_SET_SETS.map((n) => ROH.find((s) => s.name.de === n)!.id);
    let gesehen = 0;
    const silentGesehen = new Set<boolean>();
    const oursGesehen = new Set<boolean>();
    for (const k of KOMBINATIONEN) {
      const e = ergebnisVon(k);
      for (const s of e.sets) {
        const id = idVon(s.links[0])!;
        const soll = ids.includes(id)
          ? [f.strikerHinweise.eineKante.text]
          : id === silent
            ? [ab15(k.alter) ? f.strikerHinweise.nurImSet.text : f.strikerHinweise.zuWeich.text]
            : ours.includes(id)
              ? [f.strikerHinweise.nurImSet.text]
              : [];
        if (ids.includes(id)) gesehen++;
        if (id === silent) silentGesehen.add(ab15(k.alter));
        if (ours.includes(id)) oursGesehen.add(ab15(k.alter));
        expect(
          s.strikerHinweise.map((h) => h.text),
          `${kombiText(k)}: ${s.name}`,
        ).toEqual(soll);
      }
    }
    // control: the Outdoor Ninja and the Ödland are shown (from 18, the bug-out bag and gloves), the Silent Bushcraft
    // up to 14 and from 15
    expect(gesehen, 'results with the Outdoor Ninja or the Ödland').toBeGreaterThan(1);
    expect(silentGesehen, 'the Silent Bushcraft up to 14 and from 15').toEqual(new Set([false, true]));
    // the Ours Furtif shown up to 14 (12 to 14) too, where the Silent Bushcraft has no note on the Wildo
    expect(oursGesehen, 'the Ours Furtif XL + Wildo-Striker up to 14 and from 15').toEqual(new Set([false, true]));
    // not bold, no heading: a paragraph of plain text and links only
    const alle = [...inhalt().matchAll(/<p class="sf-striker-hinweis">([\s\S]*?)<\/p>/g)].map((m) => m[1]);
    expect(alle.length, 'notes on the striker in the page (control)').toBeGreaterThan(0);
    for (const h of alle) expect(h.replace(/<a\b[^>]*>|<\/a>/g, ''), 'only text and links').not.toMatch(/</);
    // each wording only in its paragraph
    for (const w of Object.values(f.strikerHinweise))
      expect(
        text(inhalt().replace(/<p class="sf-striker-hinweis">[\s\S]*?<\/p>/g, ' ')),
        'outside the notes',
      ).not.toContain(w.text.slice(0, 30));
  });
});

describe('the data date at the end of the note', () => {
  const hinweisVon = (h: string) => elemente(ohneVorlagen(main(h)), 'aside', 'sf-hinweis')[0]?.inhalt ?? '';
  /** The date of the proof strip of a start page (section.nachweis). */
  const startDatum = (h: string) =>
    tags(teil(h, /<section\b[^>]*class="nachweis"[^>]*>/, 'section'), 'time')[0]?.datetime;

  it('ends the note with the newest date of the measurements, the date the start page shows', async () => {
    const tag = neuestesDatum();
    for (const s of SPRACHEN) {
      const f = FALL[s];
      const hinweis = hinweisVon(seiten.get(s)!);
      // The whole note: its title, the basis, the sentence on quality, then the data date right after it.
      expect(text(hinweis), s).toMatch(
        new RegExp(`^[^.:]+: ${f.grundlage.source} ${f.hinweis[0].source} ${f.stand} ${f.datum(tag)}\\.$`),
      );
      expect(
        tags(hinweis, 'time').map((t) => t.datetime),
        s,
      ).toEqual([tag]);
      const start = await container.renderToString(s === 'de' ? Startseite : StartseiteEn, {
        request: new Request(seitenUrl(s === 'de' ? '' : 'en/')),
      });
      expect(startDatum(start), `${s}: date of the start page`).toBe(tag);
    }
  });

  it('follows the data: a newer date in a product file is the new data date', async () => {
    zustand.neuerStand = { id: ROH[0].id, tag: '2026-12-07' };
    try {
      for (const s of SPRACHEN) {
        const f = FALL[s];
        const h = await container.renderToString(f.seite, { request: new Request(seitenUrl(f.pfad)) });
        expect(text(hinweisVon(h)), s).toMatch(new RegExp(`${f.stand} ${f.datum('2026-12-07')}\\.$`));
      }
    } finally {
      zustand.neuerStand = undefined;
    }
  });
});

describe('no sentence on ignition tests in the note (17 December 2026)', () => {
  const hinweisVon = (h: string) => text(elemente(ohneVorlagen(main(h)), 'aside', 'sf-hinweis')[0]?.inhalt ?? '');

  it('neither while no product has a test of its own nor when one has; the rest of the note stays', async () => {
    const pruefe = (h: string, s: Sprache, wann: string) => {
      const f = FALL[s];
      const hinweis = hinweisVon(h);
      // Control: the note is there, with its basis and the sentence on quality.
      expect(hinweis, `${s}, ${wann}`).toMatch(f.grundlage);
      for (const muster of f.hinweis) expect(hinweis, `${s}, ${wann}`).toMatch(muster);
      expect(hinweis, `${s}, ${wann}: the old sentence`).not.toContain(f.zuendtests);
      expect(hinweis.match(f.zuendWort), `${s}, ${wann}: a word on ignition tests`).toBeNull();
      // Nor anywhere else on the page, the 40 results included.
      expect(text(main(h)).match(/Zündtest|ignition/i), `${s}, ${wann}: the page`).toBeNull();
    };
    for (const s of SPRACHEN) pruefe(seiten.get(s)!, s, 'the product files');
    zustand.mitEigenemTest = ROH.find((s) => s.name.de === OHNE_STRIKER_SETS[0])!.id;
    try {
      for (const s of SPRACHEN) {
        const f = FALL[s];
        pruefe(
          await container.renderToString(f.seite, { request: new Request(seitenUrl(f.pfad)) }),
          s,
          'with a test of its own',
        );
      }
    } finally {
      zustand.mitEigenemTest = undefined;
    }
  });
});

describe('set finder in German and English', () => {
  it('has the same 40 combinations with the same sets, places and notes in both languages', () => {
    const struktur = (sprache: Sprache) => {
      const inhalt = main(seiten.get(sprache)!);
      const v = vorlagen(inhalt);
      return KOMBINATIONEN.map((k) => {
        const e = ergebnis(v.get(schluessel(inhalt, sprache, k))!, sprache);
        const zuId = Object.fromEntries(Object.entries(setLinks(sprache, ROH)).map(([id, p]) => [url(p), id]));
        return {
          k,
          sets: e.sets.map((s) => ({
            id: zuId[s.links[0]],
            vorteile: s.vorteile.map((x) => (x === FALL[sprache].haerte ? 'haerte' : vorteile([x], sprache)[0])),
            hinweise: s.hinweise.length,
          })),
          weniger: e.weniger,
          keines: e.keines.length,
          regel: e.regel.length,
        };
      });
    };
    const de = struktur('de');
    expect(de.some((x) => x.sets.length > 0)).toBe(true);
    expect(struktur('en')).toEqual(de);
  });
});

describe('the supervision sentence under 18 and the article on children (operator, 24 December 2026)', () => {
  it.each(SPRACHEN)(
    '%s: links the heading of the section on supervision in the published article, by the id Astro gives it',
    (sprache) => {
      const { satz, ueberschrift, artikel } = FALL[sprache].aufsicht;
      const a = sammlungAusDateien(artikel.sammlung).find((x) => x.id === artikel.id);
      expect(a, `${artikel.sammlung}/${artikel.id}`).toBeDefined();
      expect(a!.data.draft ?? false, `${artikel.id} published`).toBe(false);
      const titel = abschnitte(a!.body ?? '').map((x) => x.titel);
      expect(
        titel.filter((t) => t === ueberschrift),
        `the heading „${ueberschrift}“ in ${artikel.id}`,
      ).toHaveLength(1);
      // The id is the heading's own: no other heading of the article has it.
      expect(titel.filter((t) => anker(t) === anker(ueberschrift))).toHaveLength(1);
      // The page links exactly there, in every result under 18 (the anchor of src/lib/setfinder-texte.ts).
      const inhalt = main(seiten.get(sprache)!);
      const v = vorlagen(inhalt);
      const ziele = new Set(
        KOMBINATIONEN.filter((k) => unter18(k.alter)).flatMap((k) =>
          ergebnis(v.get(schluessel(inhalt, sprache, k))!, sprache).regelLinks[0].map((l) => JSON.stringify(l)),
        ),
      );
      expect([...ziele].map((l) => JSON.parse(l))).toEqual([[aufsichtZiel(sprache), satz]]);
      expect(aufsichtZiel(sprache)).toMatch(/#[\p{Ll}\p{N}-]+$/u);
    },
  );

  it.each(SPRACHEN)(
    '%s: while the article on children is a draft, the sentence stands in every result under 18 without a link, from 18 not at all',
    async (sprache) => {
      const f = FALL[sprache];
      // A German draft has no published translation (artikelpaare.ts refuses one), so the English one goes too.
      zustand.entwuerfe =
        sprache === 'de' ? [FALL.de.aufsicht.artikel.id, FALL.en.aufsicht.artikel.id] : [FALL.en.aufsicht.artikel.id];
      try {
        const inhalt = main(await container.renderToString(f.seite, { request: new Request(seitenUrl(f.pfad)) }));
        const v = vorlagen(inhalt);
        const zustaende = KOMBINATIONEN.map((k) => {
          const e = ergebnis(v.get(schluessel(inhalt, sprache, k))!, sprache);
          return [kombiText(k), e.regelGenau[0].includes(f.aufsicht.satz), e.regelLinks];
        });
        expect(zustaende).toEqual(KOMBINATIONEN.map((k) => [kombiText(k), unter18(k.alter), [[]]]));
        expect(inhalt, 'a link to the article').not.toContain(url(f.aufsicht.artikel.pfad));
        // the start result (from 18) has no supervision sentence either
        expect(genau(inhaltVon(inhalt, /<div\b[^>]*\bdata-ergebnis\b[^>]*>/, 'div'))).not.toContain(f.aufsicht.satz);
      } finally {
        zustand.entwuerfe = [];
      }
    },
  );
});

describe('the sentence on the striker edges for beginners and under 18 (operator, 25 December 2026; both hands since 28 December 2026)', () => {
  it.each(SPRACHEN)(
    '%s: the sentence for both hands in exactly the results where the rule applies, of both hands, once each; the note on the same recommendation behind it in exactly those with at least one set; the sentence for right-handers only nowhere; the one for left-handers only where the rule does not apply',
    (sprache) => {
      const f = FALL[sprache];
      // with today's data the limit of the left-handers (2) is not stricter: both hands read the one sentence
      expect(regeln.linkshaender_min_kanten).toBeLessThanOrEqual(regeln.anfaenger_und_unter_18_min_kanten);
      const beide = f.kantenBeide(regeln.anfaenger_und_unter_18_min_kanten);
      const nurRechts = f.kanten(regeln.anfaenger_und_unter_18_min_kanten);
      const nurLinks = SETFINDER_TEXTE[sprache].regel.links;
      const inhalt = main(seiten.get(sprache)!);
      const v = vorlagen(inhalt);
      const regelVon = (k: Kombination) => ergebnis(v.get(schluessel(inhalt, sprache, k))!, sprache).regel[0];
      const anzahl = (satz: string, k: Kombination) => regelVon(k).split(satz).length - 1;
      const mit = (satz: string) =>
        KOMBINATIONEN.filter((k) => {
          expect(anzahl(satz, k), `${kombiText(k)}: „${satz}“ once at most`).toBeLessThanOrEqual(1);
          return anzahl(satz, k) === 1;
        }).map(kombiText);
      const mitSet = (k: Kombination) => erwartung(ROH, k, sprache).anzahl > 0;

      expect(mit(beide)).toEqual(KOMBINATIONEN.filter(kantenRegel).map(kombiText));
      // 34 of 40: beginners at every age and under 18 for every purpose, both hands
      expect(mit(beide)).toHaveLength(34);
      expect(mit(f.gleich)).toEqual(KOMBINATIONEN.filter((k) => kantenRegel(k) && mitSet(k)).map(kombiText));
      // directly behind the sentence for both hands, as its own sentence
      for (const k of KOMBINATIONEN.filter((x) => kantenRegel(x) && mitSet(x)))
        expect(regelVon(k), kombiText(k)).toContain(`${beide} ${f.gleich}`);
      // the results without a set under that rule are there (the gas stove for 5 to 14 years): the note is left out
      expect(
        KOMBINATIONEN.filter((k) => kantenRegel(k) && !mitSet(k)).map(kombiText),
        'results without a set under the rule',
      ).not.toEqual([]);
      expect(mit(nurRechts), 'the sentence for right-handers only').toEqual([]);
      expect(mit(nurLinks)).toEqual(KOMBINATIONEN.filter((k) => k.hand === 'links' && !kantenRegel(k)).map(kombiText));
      // the start result (from 18, right-handers, beginners) has both sentences
      expect(genau(inhaltVon(inhalt, /<div\b[^>]*\bdata-ergebnis\b[^>]*>/, 'div'))).toContain(`${beide} ${f.gleich}`);
      // the number is that of the data, 2 (the operator, 25 December 2026; anchored in setfinder.test.ts)
      expect(beide).toContain(` ${regeln.anfaenger_und_unter_18_min_kanten} `);
    },
  );

  it.each(SPRACHEN)(
    '%s: where the note on the same recommendation stands, the result of the other hand shows the same sets in the same order',
    (sprache) => {
      const f = FALL[sprache];
      const inhalt = main(seiten.get(sprache)!);
      const v = vorlagen(inhalt);
      const sets = (k: Kombination) =>
        ergebnis(v.get(schluessel(inhalt, sprache, k))!, sprache).sets.map((x) => [x.name, x.links]);
      const mitHinweis = KOMBINATIONEN.filter((k) =>
        ergebnis(v.get(schluessel(inhalt, sprache, k))!, sprache).regel[0].includes(f.gleich),
      );
      expect(mitHinweis.length, 'results with the note').toBeGreaterThan(0);
      for (const k of mitHinweis) {
        const andere = { ...k, hand: k.hand === 'links' ? 'rechts' : 'links' } as Kombination;
        expect(sets(k).length, kombiText(k)).toBeGreaterThan(0);
        expect(sets(andere), `${kombiText(k)} and ${kombiText(andere)}`).toEqual(sets(k));
      }
    },
  );
});

describe('llms.txt', () => {
  it('names the set finder with its address', async () => {
    const text = await (await llmsTxt({} as never)).text();
    const zeilen = text.split('\n').filter((z) => z.startsWith('- [Set-Finder]('));
    expect(zeilen).toHaveLength(1);
    expect(zeilen[0]).toContain(`(${absoluteUrl('set-finder/')})`);
    // Without JavaScript the link leads to the overview of the cards (decision 2 of 18 December 2026).
    expect(zeilen[0]).toMatch(/\(braucht JavaScript, ohne steht ein Link zur Vergleichsübersicht da\)$/);
  });
});

describe('the line under the result that leads on (operator, 2 January 2027)', () => {
  /** The line, written out, and its links (text, path with anchor), German as approved, English as in docs/glossar.md. */
  const WEITER = {
    de: {
      text: 'Wie es weitergeht: Schnur anpassen und Stab richtig benutzen. Wie ich messe: So teste ich.',
      links: [
        ['Schnur anpassen', 'blog/verbindung-shockcord-worauf-achten/#rechner-schnur'],
        ['Stab richtig benutzen', 'blog/feuerstahl-benutzen/'],
        ['So teste ich', 'testmethode/'],
      ],
      artikel: { sammlung: 'blog', schnur: 'verbindung-shockcord-worauf-achten', benutzen: 'feuerstahl-benutzen' },
    },
    en: {
      text: 'What to do next: adjust the cord and use the rod properly. How I measure: How I test.',
      links: [
        ['adjust the cord', 'en/blog/paracord-or-shock-cord/#rechner-schnur'],
        ['use the rod properly', 'en/blog/how-to-use-a-ferro-rod/'],
        ['How I test', 'en/test-method/'],
      ],
      artikel: { sammlung: 'blog-en', schnur: 'paracord-or-shock-cord', benutzen: 'how-to-use-a-ferro-rod' },
    },
  } as const;

  /** The lines of the page (p.sf-weiter), each with its text as shown and its links, and where it stands. */
  const zeilen = (h: string, sprache: Sprache) =>
    elemente(main(h), 'p', 'sf-weiter').map((p) => ({
      text: genau(p.inhalt),
      links: tags(p.inhalt, 'a').map((a, i) => [
        genau(elemente(p.inhalt, 'a')[i].inhalt),
        new URL(a.href, seitenUrl(FALL[sprache].pfad)).href,
      ]),
    }));

  it.each(SPRACHEN)(
    '%s: word for word, once, after the result region and its templates, outside every live region and before the note; its three links',
    (sprache) => {
      const soll = WEITER[sprache];
      const h = seiten.get(sprache)!;
      expect(zeilen(h, sprache)).toEqual([{ text: soll.text, links: soll.links.map(([t, p]) => [t, seitenUrl(p)]) }]);
      const inhalt = main(h);
      const zeile = inhalt.search(/<p\b[^>]*class="sf-weiter"/);
      const region = teil(inhalt, /<div\b[^>]*\bdata-ergebnis\b[^>]*>/, 'div');
      const ergebnisEnde = inhalt.indexOf(region) + region.length;
      const letzteVorlage = inhalt.lastIndexOf('</template>');
      const hinweis = inhalt.search(/<aside\b[^>]*class="[^"]*\bsf-hinweis\b/);
      expect(
        {
          nachErgebnis: zeile > ergebnisEnde,
          nachVorlagen: zeile > letzteVorlage,
          vorHinweis: zeile < hinweis && hinweis > 0,
        },
        'where the line stands',
      ).toEqual({ nachErgebnis: true, nachVorlagen: true, vorHinweis: true });
      // inside no live region: every element with aria-live closes before the line or opens after it
      for (const live of elemente(inhalt, 'div').filter((d) => d.attribute['aria-live'] !== undefined))
        expect(live.inhalt, 'a live region with the line').not.toContain('sf-weiter');
      for (const vorlage of elemente(inhalt, 'template'))
        expect(vorlage.inhalt, 'a template with the line').not.toContain('sf-weiter');
      // the target of the first link has the cord calculator, whose heading is the anchor
      const schnur = sammlungAusDateien(soll.artikel.sammlung).find((a) => a.id === soll.artikel.schnur)!;
      expect([schnur.data.draft, /^<!--[ \t]*rechner-schnur[ \t]*-->[ \t]*$/m.test(schnur.body ?? '')]).toEqual([
        false,
        true,
      ]);
      const benutzen = sammlungAusDateien(soll.artikel.sammlung).find((a) => a.id === soll.artikel.benutzen)!;
      expect(benutzen.data.draft, `${soll.artikel.benutzen} published`).toBe(false);
    },
  );

  it.each(SPRACHEN)(
    '%s: while the articles are drafts their words stand without a link, the rest of the line as it is',
    async (sprache) => {
      const soll = WEITER[sprache];
      // A German draft has no published translation (artikelpaare.ts), so in German both go.
      zustand.entwuerfe =
        sprache === 'de'
          ? [WEITER.de.artikel.schnur, WEITER.en.artikel.schnur, WEITER.de.artikel.benutzen, WEITER.en.artikel.benutzen]
          : [WEITER.en.artikel.schnur, WEITER.en.artikel.benutzen];
      try {
        const h = await container.renderToString(FALL[sprache].seite, {
          request: new Request(seitenUrl(FALL[sprache].pfad)),
        });
        expect(zeilen(h, sprache)).toEqual([
          { text: soll.text, links: [[soll.links[2][0], seitenUrl(soll.links[2][1])]] },
        ]);
      } finally {
        zustand.entwuerfe = [];
      }
    },
  );
});
