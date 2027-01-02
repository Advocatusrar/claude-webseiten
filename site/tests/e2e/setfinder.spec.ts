// The set finder in the browser (/set-finder/, /en/set-finder/), against the operator's approved outline of
// 14 December 2026: the result is visible when the page has loaded, with the start values "ab 18 Jahren" (the age
// stages since 18 December 2026: 5 to 8, 9 to 11, 12 to 14, 15 to 17 and from 18, the minimum rod length of each from
// src/data/rechner.json),
// "Rechtshänder", "Für Anfänger"; on a phone (390 × 844) the heading, the three dropdowns, one below the other, and the
// start of the result (its heading and the name of the best set) lie in the first screen, and the page is at most
// 1620 px (German) and 1600 px (English) high as loaded (nothing folded), since 2 January 2027 (operator's decision: the
// line under the result that leads on, M27 27a; from 25 December 2026 1560 and 1540 px, before 1520 and 1500 px,
// MAX_HOEHE below). Since
// 23 December 2026 these bounds hold for the page without the band of the operator's drawing above the footer (his
// decision; the band: bergzeichnung.spec.ts): the height measured is that of the page
// less the height of the band, which has to be there (one band with the drawing, drawn and with a height), so that
// leaving it out cannot pass unnoticed. The height depends on the font: the page has no font of its own but
// the system font of the reader (--font in global.css), and the browser of the CI draws it in DejaVu Sans, which makes
// the German page about 135 px higher than Inter (HOEHEN below). So the height and the first screen are measured
// again with each font of HOEHEN forced as the page font where it is installed. Changing a dropdown shows the result
// of that combination in the live region, for each of the 40 combinations (sets in order, from
// tests/e2e/setfinder-erwartung.ts, computed from the product files), also after going back to the page; the state
// without any set passes axe, light on the phone and
// dark on the desktop (the start state: seiten.spec.ts, every page in both projects). Without JavaScript a link to the
// comparison overview ("Vergleichsübersicht", the cards of the sets) stands instead of the dropdowns and the result.
// Every set link of every combination leads to a page that exists, the card of the set in the comparison overview by
// its id or a released product page. The supervision sentence of the age groups under 18 (operator, 24 December 2026)
// stands in exactly the results under 18 as the script shows them, and its one link leads to the heading of the
// section on supervision in the delivered article on children. The sentence on the striker edges for beginners and
// under 18 (operator, 25 December 2026): since 28 December 2026 both hands read one sentence where that rule applies
// and the limit of the left-handers is not stricter, as with today's data („Für Anfänger und alle unter 18 zeige ich
// für beide Hände nur Sets, deren Striker mindestens 2 scharfe Kanten hat.“, the number from src/data/set-regeln.json),
// and directly behind it, only with at least one set, „Deshalb kann die Empfehlung gleich bleiben, wenn du die Hand
// wechselst.“. Both stand in exactly those results as the script shows them; the sentence of right-handers alone
// (without „für beide Hände“) stands in none, that of left-handers only where that rule does not apply (from 18 without
// it), so the sharp edges are named exactly once where a filter on them applies, never elsewhere; in English for the
// start result and two results of left-handers from 18 (bug-out bag, beginners). On both start pages on a phone the
// button to the set finder is the first of the hero buttons and lies within the second screen (since 29 December 2026
// below the first, the card „Dein Feuerstahl-Set“ standing before the buttons). What each result says:
// tests/unit/setfinder-seite.test.ts.
// A choice in the fragment of the address (operator, 31 December 2026; „Nach dem Feuerkurs“ links so,
// nach-dem-feuerkurs.spec.ts): „#alter=9-11&hand=links&zweck=handschuhe“ sets the dropdowns as loaded and on
// `hashchange`, each key by itself (one alone, one beside unknown keys or values, percent-encoded), and the result
// region shows the template of that combination; a value no dropdown offers as an option (another case, the text of an
// option, empty, markup, a selector, a broken escape) and a key in another case is ignored, without an error and
// without anything of it in the page. Came a value in, a change of a dropdown writes the whole choice into the
// fragment, without a new history entry, and so does a later fragment without a valid value (the dropdowns stay); else
// (no fragment, or none of its values taken) the address stays as it is, also after the skip link „Zum Inhalt“. With a
// choice in the fragment the skip link puts the focus on the main content and keeps the choice (operator, 31 December
// 2026): reloading after it shows the choice brought in; after it, a change and "back", the dropdowns, the result and
// the address show the last choice, also after reloading, never the one brought in. In English the same for one
// fragment as loaded.
// The language link of the header (operator, 31 December 2026): the link to the set finder in the other language
// carries the whole choice („#alter=…&hand=…&zweck=…“, all three dropdowns) as its fragment once a value came in with
// the fragment (as loaded or on `hashchange`) or the visitor has changed a dropdown, and after reloading and "back" it
// matches the dropdowns as the browser shows them again. Delivered, as loaded without a valid value in the fragment, and
// after the skip link or a fragment without a valid value it stays without a fragment. Followed, the set finder of the
// other language shows that choice, in both directions; there the link back carries it. Only that link: the link to the
// page itself (switcher and main navigation) and the hreflang alternates keep their address. Every link to the other
// set finder in the page is checked, found by its target, never by its text; on a phone (mobil-hell), where the
// switcher sits beside the name; the desktop has the same element.
// The decisions of 1 January 2027 as the script shows the 40 results (German, in the same run through them): the
// sentence „Sets ohne Schnur oder ohne mitgelieferten Striker zeige ich nur als Alternative.“ in exactly the results
// where such a set would be first by the order (erwartung().nurAlternative), and the notes on the striker of a set
// (the Silent Bushcraft up to 14 „zu weich“, from 15 that the Wildo striker only comes in its set, the Outdoor Ninja and
// the Ödland one sharp edge) as often as the result shows those sets; since 2 January 2027 the note on the Wildo striker
// on the Ours Furtif XL + Wildo-Striker too, at every age, so up to 14 exactly as often as the result shows that set;
// the note in normal text, its links too, with a small space (at most 0.5 rem above and below).
// Measured once each: the phone checks set their own viewport and run in mobil-hell only; the HTML checks too; the
// dark state without any set in desktop-dunkel only (projekte.ts).
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { schriftenDesTexts } from './hero-funken';
import { SETFINDER_KNOPF } from './hero-knoepfe';
import type { Sprache } from './hilfen';
import { zahlUndEinheit } from './einheiten';
import { NUR_DESKTOP_DUNKEL, NUR_MOBIL_HELL } from './projekte';
import { BREITE_SCHRIFT, seitenschrift } from './schriftgroesse';
import { SEITENKOPF } from './seitenkoepfe';
import {
  ab15,
  altersstufe,
  AUSWAHL_TEXTE,
  erwartung,
  FELD_TEXTE,
  kantenRegel,
  KOMBINATIONEN,
  kombiSchluessel,
  rohSets,
  setLinks,
  START,
  type Kombination,
  type StrikerHinweis,
} from './setfinder-erwartung';
import { wegUndZurueck } from './zurueck';

const PFAD: Record<Sprache, string> = { de: 'set-finder/', en: 'en/set-finder/' };
const H1: Record<Sprache, string> = {
  de: 'Welches Feuerstahl-Set passt zu dir?',
  en: 'Which ferro rod set suits you?',
};
const PASST: Record<Sprache, string> = { de: 'Passt am besten', en: 'Best fit' };
const OHNE_SKRIPT: Record<Sprache, string> = {
  de: 'Der Set-Finder braucht JavaScript',
  en: 'The set finder needs JavaScript',
};
/**
 * The decisions of 1 January 2027, German, as the text of the result reads them: the last sentence of the rule where a
 * set without cord or striker would be first, and the notes on the striker.
 */
const NUR_ALTERNATIVE = 'Sets ohne Schnur oder ohne mitgelieferten Striker zeige ich nur als Alternative.';
const STRIKER_HINWEIS: Record<StrikerHinweis, string> = {
  zuWeich: 'Stab eigentlich zu weich für diesen Striker, für Kinder und Jugendliche bis 14 Jahre trotzdem empfohlen.',
  eineKante:
    'Der Striker hat nur eine scharfe Kante und wenig Griff. Ich empfehle, den Striker zu ersetzen und die Schnur zu verlängern.',
  // operator, 2 January 2027: from 15, where the set is shown with the Wildo striker
  nurImSet: 'Den Wildo-Striker gibt es nur im Set Wildo Fire-Flash Pro Large.',
};
/** The set shown with the Wildo striker in every age group, by the name the German result gives it (2 January 2027). */
const OURS_WILDO = 'Ours Furtif XL + Wildo-Striker';
/** The first screen of a phone (CLAUDE.md, "Übersichtlichkeit") and the height the outline aims at. */
const HANDY = { width: 390, height: 844 };
/**
 * The operator's bound for the page on a phone, per language, without the band of the drawing above the footer (his
 * decision of 23 December 2026). His estimate "at most about 1500 px high" (14 December 2026), for German 1520 px from
 * 18 December 2026 (the rule sentence for adults); from 25 December 2026 German 1560 px and English 1540 px (his
 * decision: the rule text names the two sharp edges in the start state too); since 2 January 2027 German 1620 px and
 * English 1600 px (his decision: the line under the result that leads on, M27 27a).
 */
const MAX_HOEHE: Record<Sprache, number> = { de: 1620, en: 1600 };
/**
 * The bound of the height as loaded per font, each forced as the page font where it is installed. The operator's
 * bound holds in the fonts close to those of phones: Inter (system-ui on the machine these tests were written on)
 * and Liberation Sans (the metrics of Arial, from the font list of the page; installed in the CI). DejaVu Sans
 * (BREITE_SCHRIFT, the system font of the CI and the widest fallback) draws the page higher, so it has a bound of its
 * own: 1700 px since 14 December 2026, without the band of the drawing since 23 December 2026, unchanged on
 * 25 December 2026 and on 2 January 2027. Measured without the band on 1 January 2027, with the sentence on the two sharp edges and the
 * Silent Bushcraft set with the Wildo striker from 15: German 1498 px (Inter), 1456 px (Liberation Sans) and 1590 px
 * (DejaVu Sans), English 1481 px, 1462 px and 1481 px.
 */
const HOEHEN = (sprache: Sprache) => [
  { schrift: 'Inter', max: MAX_HOEHE[sprache] },
  { schrift: 'Liberation Sans', max: MAX_HOEHE[sprache] },
  { schrift: BREITE_SCHRIFT, max: 1700 },
];
/** Texts of the set finder whose font is checked: heading, labels of the dropdowns, headings of the result. */
const SCHRIFT_PROBEN = ['main h1', '[data-setfinder] label', '[data-setfinder] [aria-live] h2'];
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
/**
 * The supervision sentence of every age group under 18 (operator, 24 December 2026), written out, and the heading of
 * the section of the article on children it links to.
 */
const AUFSICHT: Record<Sprache, { satz: string; ueberschrift: string; artikel: string }> = {
  de: {
    satz: 'Nur mit einem Erwachsenen direkt daneben.',
    ueberschrift: 'Was bedeutet Aufsicht beim Funkenschlagen?',
    artikel: 'blog/feuerstahl-mit-kindern/',
  },
  en: {
    satz: 'Only with an adult right beside them.',
    ueberschrift: 'What does supervision mean when striking sparks?',
    artikel: 'en/blog/ferro-rods-with-children/',
  },
};

/**
 * The sentence on the striker edges of right-handers where the rule for beginners and under 18 applies (operator,
 * 25 December 2026), written out, the number from src/data/set-regeln.json, which no result shows since the limit of
 * the left-handers is not stricter; the sentence both hands read there instead and the note behind it with at least
 * one set (operator, 28 December 2026); and the words that name the sharp edges in any sentence (also in the one for
 * left-handers).
 */
const KANTEN_ZAHL = (
  JSON.parse(readFileSync(new URL('../../src/data/set-regeln.json', import.meta.url), 'utf8')) as {
    anfaenger_und_unter_18_min_kanten: number;
  }
).anfaenger_und_unter_18_min_kanten;
const KANTEN: Record<Sprache, { satz: string; beide: string; gleich: string; wort: RegExp; links: string }> = {
  de: {
    satz: `Für Anfänger und alle unter 18 zeige ich nur Sets, deren Striker mindestens ${KANTEN_ZAHL} scharfe Kanten hat.`,
    beide: `Für Anfänger und alle unter 18 zeige ich für beide Hände nur Sets, deren Striker mindestens ${KANTEN_ZAHL} scharfe Kanten hat.`,
    gleich: 'Deshalb kann die Empfehlung gleich bleiben, wenn du die Hand wechselst.',
    wort: /scharfe Kanten/g,
    links: 'Für Linkshänder zeige ich nur Sets',
  },
  en: {
    satz: `For beginners and anyone under 18, I show only sets whose striker has at least ${KANTEN_ZAHL} sharp edges.`,
    beide: `For beginners and anyone under 18, I show only sets whose striker has at least ${KANTEN_ZAHL} sharp edges, for either hand.`,
    gleich: 'That is why the recommendation can stay the same if you switch hands.',
    wort: /sharp edges/g,
    links: 'For left-handers, I show only sets',
  },
};

const ROH = rohSets();
/**
 * Where the sharp edges are named in the rule sentence: the sentence of right-handers only (nowhere), the sentence of
 * both hands where the rule applies, the note behind it where at least one set meets the criteria, the sentence of
 * left-handers where the rule does not apply.
 */
const kantenSaetze = (k: Kombination, text: string, sprache: Sprache) => {
  const t = KANTEN[sprache];
  const zaehlen = (satz: string) => text.split(satz).length - 1;
  const mitSet = erwartung(ROH, k, sprache).anzahl > 0;
  return {
    satz: zaehlen(t.satz),
    beide: zaehlen(t.beide),
    gleich: zaehlen(t.gleich),
    direkt: zaehlen(`${t.beide} ${t.gleich}`),
    links: zaehlen(t.links),
    genannt: (text.match(t.wort) ?? []).length,
    soll: {
      satz: 0,
      beide: kantenRegel(k) ? 1 : 0,
      gleich: kantenRegel(k) && mitSet ? 1 : 0,
      direkt: kantenRegel(k) && mitSet ? 1 : 0,
      links: k.hand === 'links' && !kantenRegel(k) ? 1 : 0,
      genannt: k.hand === 'links' || kantenRegel(k) ? 1 : 0,
    },
  };
};
/** Whether the edges are named in a result as the rules say (kantenSaetze). */
const kantenWieSoll = (x: ReturnType<typeof kantenSaetze>) =>
  (Object.keys(x.soll) as (keyof typeof x.soll)[]).every((n) => x[n] === x.soll[n]);
/**
 * A combination without any set, from the expectation: the youngest age stage with the gas stove (both hard rods are
 * shorter than its minimum length; the operator leaves it so, 18 December 2026).
 */
const OHNE_TREFFER: Kombination = { alter: '5-8', hand: 'rechts', zweck: 'camping' };
if (erwartung(ROH, OHNE_TREFFER, 'de').treffer.length !== 0) throw new Error('OHNE_TREFFER has sets');
/** The names of the sets a combination shows, in order. */
const namen = (k: Kombination, sprache: Sprache) => erwartung(ROH, k, sprache).treffer.map((t) => t.name[sprache]);

/** The result region: the one live region of the set finder. */
const region = (page: Page) => page.getByRole('main').locator('[data-setfinder] [aria-live]');

/** Chooses a combination by the texts of the dropdowns, changing only the fields that differ. */
async function waehlen(page: Page, sprache: Sprache, k: Kombination, vorher?: Kombination) {
  const t = AUSWAHL_TEXTE[sprache];
  const f = FELD_TEXTE[sprache];
  for (const feld of ['alter', 'hand', 'zweck'] as const) {
    if (vorher?.[feld] === k[feld]) continue;
    const text = (t[feld] as Record<string, string>)[k[feld]];
    await page.getByLabel(f[feld], { exact: true }).selectOption({ label: text });
  }
}

/**
 * Waits until the region shows the sets of the combination, in order (the links of the names of the sets; the rule
 * sentence below them has the supervision sentence as a link under 18 since 24 December 2026).
 */
async function zeigt(page: Page, sprache: Sprache, k: Kombination) {
  const soll = namen(k, sprache);
  const links = region(page).locator('.sf-name').getByRole('link');
  if (soll.length > 0) await expect(links, JSON.stringify(k)).toHaveText(soll);
  else
    await expect(region(page), JSON.stringify(k)).toContainText(
      sprache === 'de' ? 'Kein gemessenes Set' : 'No measured set',
    );
}

/** Boxes and state of the page as loaded: heading, dropdowns, start of the result, height, the values chosen. */
function vermessen(page: Page, passt: string) {
  return page.evaluate(async (passtText) => {
    await document.fonts.ready;
    const box = (el: Element | null | undefined) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { oben: r.top, unten: r.bottom, links: r.left, rechts: r.right };
    };
    const finder = document.querySelector('[data-setfinder]')!;
    const live = finder.querySelector('[aria-live]');
    const titel = [...(live?.querySelectorAll('h2') ?? [])].find((h) => h.textContent?.trim() === passtText);
    const baender = [...document.querySelectorAll('.bergband')];
    const band = {
      anzahl: baender.length,
      sichtbar: baender[0]?.checkVisibility() ?? false,
      zeichnung: [...(baender[0]?.querySelectorAll('img') ?? [])].some((i) => /\/zeichnung-berge\./.test(i.src)),
      hoehe: baender[0]?.getBoundingClientRect().height ?? 0,
    };
    return {
      scrollY: window.scrollY,
      hoehe: document.documentElement.scrollHeight,
      band,
      /** The bound of the operator holds for this one (since 23 December 2026). */
      ohneBand: document.documentElement.scrollHeight - band.hoehe,
      seitlich: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      h1: box(document.querySelector('main h1')),
      auswahl: [...finder.querySelectorAll('select')].map((s) => ({
        ...box(s)!,
        text: s.selectedOptions[0]?.textContent?.trim(),
        sichtbar: s.checkVisibility(),
      })),
      live: live ? { politeness: live.getAttribute('aria-live'), sichtbar: live.checkVisibility() } : null,
      titel: box(titel),
      name: box(titel?.parentElement?.querySelector('a')),
      ohneSkriptSichtbar: [...finder.querySelectorAll('p')].some(
        (p) => p.checkVisibility() && /JavaScript/.test(p.textContent ?? ''),
      ),
    };
  }, passt);
}

/**
 * The first phone screen holds the heading, the three dropdowns one below the other and the start of the result.
 * `wo` names the font in the messages, if one is forced.
 */
function ersterBildschirm(l: Awaited<ReturnType<typeof vermessen>>, sprache: Sprache, wo = 'page font') {
  const imBild = (b: { oben: number; unten: number; links: number; rechts: number } | null) =>
    !!b && b.oben >= 0 && b.unten <= HANDY.height && b.links >= 0 && b.rechts <= HANDY.width;
  const text = `${wo}; ${JSON.stringify(l)}`;
  expect(l.scrollY, 'not scrolled').toBe(0);
  expect(imBild(l.h1), `heading in the first screen; ${text}`).toBe(true);
  expect(l.auswahl, 'three dropdowns').toHaveLength(3);
  for (const [i, a] of l.auswahl.entries()) {
    expect(imBild(a) && a.sichtbar, `dropdown ${i + 1} in the first screen; ${text}`).toBe(true);
    if (i > 0) expect(a.oben, `dropdown ${i + 1} below dropdown ${i}`).toBeGreaterThanOrEqual(l.auswahl[i - 1].unten);
  }
  expect(l.auswahl[0].oben, 'dropdowns below the heading').toBeGreaterThanOrEqual(l.h1!.unten);
  expect(imBild(l.titel), `heading "${PASST[sprache]}" of the result in the first screen; ${text}`).toBe(true);
  expect(imBild(l.name), `name of the best set in the first screen; ${text}`).toBe(true);
  expect(l.titel!.oben, 'result below the dropdowns').toBeGreaterThanOrEqual(l.auswahl[2].unten);
  expect(l.seitlich, `sideways scrolling; ${text}`).toBeLessThanOrEqual(0);
}

/**
 * The page as loaded with each font of HOEHEN forced as the page font, where it is installed (checked on the fonts the
 * browser really draws SCHRIFT_PROBEN with): the first screen as above and the height without the band of the drawing
 * (which has to be there) within the bound of the font.
 * At least one font with the operator's bound (MAX_HOEHE) has to be measured, so the check cannot pass by finding no
 * font.
 * The heights per font go into the annotations of the test.
 */
async function hoeheJeSchrift(page: Page, sprache: Sprache) {
  const gemessen: { schrift: string; max: number; hoehe: number; band: number }[] = [];
  const fehlt: string[] = [];
  for (const { schrift, max } of HOEHEN(sprache)) {
    const stil = await seitenschrift(page, schrift);
    const l = await vermessen(page, PASST[sprache]);
    const benutzt = await schriftenDesTexts(page, SCHRIFT_PROBEN);
    if (benutzt.length === 0 || !benutzt.every((f) => f.startsWith(`${schrift} `))) {
      fehlt.push(`${schrift} (drawn with ${benutzt.join(', ')})`);
    } else {
      ersterBildschirm(l, sprache, schrift);
      // control: the band of the drawing is there, so the height without it leaves out something real
      expect(
        { ...l.band, hoehe: l.band.hoehe > 0 },
        `band of the drawing above the footer in ${schrift}; ${JSON.stringify(l.band)}`,
      ).toEqual({ anzahl: 1, sichtbar: true, zeichnung: true, hoehe: true });
      expect(
        l.ohneBand,
        `height of the page as loaded in ${schrift} without the band (${l.hoehe} px less ${l.band.hoehe} px)`,
      ).toBeLessThanOrEqual(max);
      gemessen.push({ schrift, max, hoehe: l.ohneBand, band: l.band.hoehe });
    }
    await stil.evaluate((el) => (el as HTMLStyleElement).remove());
  }
  test.info().annotations.push({
    type: 'height as loaded per font, without the band of the drawing',
    description: [
      ...gemessen.map((g) => `${g.schrift}: ${g.hoehe} px (band ${g.band} px)`),
      ...fehlt.map((f) => `not installed: ${f}`),
    ].join('; '),
  });
  expect(
    gemessen.filter((g) => g.schrift !== BREITE_SCHRIFT && g.max === MAX_HOEHE[sprache]).map((g) => g.schrift),
    `fonts measured against ${MAX_HOEHE[sprache]} px; not installed: ${fehlt.join('; ')}`,
  ).not.toEqual([]);
}

async function axe(page: Page, wo: string) {
  const ergebnis = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  expect(
    ergebnis.violations.map((v) => `${v.id} (${v.nodes.length}x): ${v.help} ${v.nodes.map((n) => n.target).join(' ')}`),
    wo,
  ).toEqual([]);
}

test.describe('set finder on a phone', { tag: NUR_MOBIL_HELL }, () => {
  test.use({ viewport: HANDY });

  test(`German: as loaded the start values and their result, heading, dropdowns and the start of the result in the first screen, at most ${MAX_HOEHE.de} px high without the band of the drawing (in DejaVu Sans 1700 px); each of the ${KOMBINATIONEN.length} combinations switches the live region; the state without any set passes axe`, async ({
    page,
  }) => {
    const fehler: string[] = [];
    page.on('pageerror', (e) => fehler.push(e.message));
    await page.goto(PFAD.de);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(H1.de);
    const l = await vermessen(page, PASST.de);
    const t = AUSWAHL_TEXTE.de;
    expect(
      l.auswahl.map((a) => a.text),
      'start values',
    ).toEqual([t.alter[START.alter], t.hand[START.hand], t.zweck[START.zweck]]);
    expect(l.live, 'result region').toEqual({ politeness: 'polite', sichtbar: true });
    expect(l.ohneSkriptSichtbar, 'the note for browsers without JavaScript').toBe(false);
    ersterBildschirm(l, 'de');
    await hoeheJeSchrift(page, 'de');
    await zeigt(page, 'de', START);

    // Every combination, one field changed at a time where possible. The text of each result the script shows: number
    // and unit joined by a no-break space (operator decision of 22 December 2026).
    let vorher: Kombination = START;
    const ergebnisse: [Kombination, string][] = [];
    // the look of a note on the striker, in the first result that shows one
    let hinweisStil: { gewichte: number[]; abstand: number[]; groesse: number; sichtbar: boolean } | undefined;
    for (const k of [...KOMBINATIONEN.filter((x) => JSON.stringify(x) !== JSON.stringify(START)), START]) {
      await waehlen(page, 'de', k, vorher);
      await zeigt(page, 'de', k);
      ergebnisse.push([k, (await region(page).textContent()) ?? '']);
      if (!hinweisStil && erwartung(ROH, k, 'de').treffer.some((t) => t.strikerHinweis))
        hinweisStil = await region(page)
          .locator('.sf-striker-hinweis')
          .first()
          .evaluate((p) => {
            const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
            const st = getComputedStyle(p);
            return {
              gewichte: [p, ...p.querySelectorAll('a')].map((x) => Number(getComputedStyle(x).fontWeight)),
              abstand: [st.marginTop, st.marginBottom].map((m) => parseFloat(m) / rem),
              groesse: parseFloat(st.fontSize) / parseFloat(getComputedStyle(p.closest('li, .sf-passt')!).fontSize),
              sichtbar: p.checkVisibility(),
            };
          });
      vorher = k;
    }
    // The decisions of 1 January 2027: the sentence on the sets shown only as an alternative in exactly the results of
    // the expectation (20 of 40), the notes on the striker as often as the result shows their sets.
    const zaehlen = (t: string, satz: string) => t.split(satz).length - 1;
    expect(
      ergebnisse.map(([k, t]) => {
        const e = erwartung(ROH, k, 'de');
        const anzahl = (h: StrikerHinweis) => e.treffer.filter((x) => x.strikerHinweis === h).length;
        return [
          kombiSchluessel(k),
          zaehlen(t, NUR_ALTERNATIVE) === (e.nurAlternative ? 1 : 0),
          zaehlen(t, STRIKER_HINWEIS.zuWeich) === anzahl('zuWeich'),
          zaehlen(t, STRIKER_HINWEIS.eineKante) === anzahl('eineKante'),
          zaehlen(t, STRIKER_HINWEIS.nurImSet) === anzahl('nurImSet'),
        ];
      }),
      'results with the sentence on the alternatives or the notes on the striker where they do not belong, or without them',
    ).toEqual(ergebnisse.map(([k]) => [kombiSchluessel(k), true, true, true, true]));
    // the note on the Wildo striker (2 January 2027) up to 14 only with the Ours Furtif XL + Wildo-Striker, once per
    // box of that set (the Silent Bushcraft has it from 15 only); by the name the result shows
    expect(
      ergebnisse
        .filter(([k, t]) => !ab15(k.alter) && zaehlen(t, STRIKER_HINWEIS.nurImSet) !== zaehlen(t, OURS_WILDO))
        .map(([k, t]) => [kombiSchluessel(k), zaehlen(t, STRIKER_HINWEIS.nurImSet), zaehlen(t, OURS_WILDO)]),
      'results up to 14 with the note on the Wildo striker other than once per box of the Ours Furtif',
    ).toEqual([]);
    expect(
      ergebnisse.some(([k, t]) => !ab15(k.alter) && t.includes(OURS_WILDO)),
      'a result up to 14 with the Ours Furtif (control)',
    ).toBe(true);
    expect(
      ergebnisse.filter(([, t]) => t.includes(NUR_ALTERNATIVE)),
      'results with the sentence (control)',
    ).toHaveLength(20);
    for (const h of Object.values(STRIKER_HINWEIS))
      expect(
        ergebnisse.some(([, t]) => t.includes(h)),
        `a result with „${h}“ (control)`,
      ).toBe(true);
    expect(hinweisStil, 'a note on the striker measured').toBeDefined();
    expect(
      {
        ...hinweisStil!,
        gewichte: hinweisStil!.gewichte.every((g) => g <= 400),
        abstand: hinweisStil!.abstand.every((a) => a <= 0.5 + 1e-3),
        groesse: hinweisStil!.groesse <= 1 + 1e-3,
      },
      `the note on the striker: normal text, small space, not larger than the text of its set (${JSON.stringify(hinweisStil)})`,
    ).toEqual({ gewichte: true, abstand: true, groesse: true, sichtbar: true });
    // The supervision sentence in exactly the results under 18, as the script shows them.
    expect(
      ergebnisse
        .filter(([k, t]) => t.includes(AUFSICHT.de.satz) !== altersstufe(k.alter).von < 18)
        .map(([k]) => JSON.stringify(k)),
      'results with the supervision sentence where it does not belong, or without it under 18',
    ).toEqual([]);
    // The sentence on the striker edges for both hands once in exactly the results where the rule applies, the note on
    // the same recommendation directly behind it where at least one set meets the criteria; the edges named once
    // wherever a filter on them applies, never elsewhere.
    expect(
      ergebnisse.flatMap(([k, t]) => {
        const x = kantenSaetze(k, t, 'de');
        return kantenWieSoll(x) ? [] : [`${JSON.stringify(k)}: ${JSON.stringify(x)}`];
      }),
      'results with the sentence on the striker edges where it does not belong, without it, or twice',
    ).toEqual([]);
    // control: the sentences are shown at all (for both hands 34 of the 40 results), the note not in all of them
    expect(ergebnisse.filter(([, t]) => t.includes(KANTEN.de.beide))).toHaveLength(34);
    const mitHinweis = ergebnisse.filter(([, t]) => t.includes(KANTEN.de.gleich)).length;
    expect(mitHinweis, 'results with the note on the same recommendation').toBeGreaterThan(0);
    expect(mitHinweis, 'results with the note on the same recommendation').toBeLessThan(34);
    const einheiten = zahlUndEinheit(ergebnisse.map(([, t]) => t).join('|'));
    expect(einheiten.offen, 'number and unit with a normal space in the results shown').toEqual([]);
    expect(einheiten.geschuetzt, 'protected units in the results shown (control)').toBeGreaterThan(0);
    await expect(region(page)).toHaveAttribute('aria-live', 'polite');

    await waehlen(page, 'de', OHNE_TREFFER, vorher);
    await zeigt(page, 'de', OHNE_TREFFER);
    // no set link: the link to the overview in the box and, the combination being under 18, the supervision sentence
    await expect(region(page).getByRole('link')).toHaveText([
      'Alle gemessenen Sets in der Vergleichsübersicht',
      AUFSICHT.de.satz,
    ]);
    await axe(page, 'without any set (light)');
    expect(fehler).toEqual([]);
  });

  test('German: back on the page from another one, the result is that of the dropdowns as the browser shows them again', async ({
    page,
  }) => {
    // Chromium without the back-forward cache (as in these tests, and wherever a page is not kept in it) restores the
    // values of the dropdowns when the page is shown again, after it has loaded: the result has to follow them.
    // All three dropdowns away from their start values.
    const k: Kombination = { alter: '12-14', hand: 'links', zweck: 'handschuhe' };
    await page.goto(PFAD.de);
    await waehlen(page, 'de', k, START);
    await zeigt(page, 'de', k);
    await page.goto('vergleichstest/');
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(H1.de);
    await page.waitForLoadState('load');
    const t = AUSWAHL_TEXTE.de;
    const zurueck = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLSelectElement>('[data-setfinder] select')].map((s) =>
        s.selectedOptions[0].textContent?.trim(),
      ),
    );
    // Control: the browser shows the chosen values again (otherwise this would only check the start values).
    expect(zurueck, 'dropdowns as shown again').toEqual([t.alter[k.alter], t.hand[k.hand], t.zweck[k.zweck]]);
    await zeigt(page, 'de', k);
  });

  test(`English: as loaded the start values and their result, heading, dropdowns and the start of the result in the first screen, at most ${MAX_HOEHE.en} px high without the band of the drawing (in DejaVu Sans 1700 px); a dropdown switches the result`, async ({
    page,
  }) => {
    await page.goto(PFAD.en);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(H1.en);
    const l = await vermessen(page, PASST.en);
    const t = AUSWAHL_TEXTE.en;
    expect(
      l.auswahl.map((a) => a.text),
      'start values',
    ).toEqual([t.alter[START.alter], t.hand[START.hand], t.zweck[START.zweck]]);
    ersterBildschirm(l, 'en');
    await hoeheJeSchrift(page, 'en');
    await zeigt(page, 'en', START);
    // the start result (from 18, right-handers, beginners): the sentence on the striker edges for both hands once,
    // with the note behind it
    const start = (await region(page).textContent()) ?? '';
    expect(kantenSaetze(START, start, 'en'), 'start result').toEqual(
      expect.objectContaining({ satz: 0, beide: 1, direkt: 1, genannt: 1 }),
    );
    const k: Kombination = { ...START, hand: 'links', zweck: 'fluchtrucksack' };
    await waehlen(page, 'en', k, START);
    await zeigt(page, 'en', k);
    // left-handers from 18 without the rule for beginners: only their own sentence names the edges
    const links = (await region(page).textContent()) ?? '';
    const x = kantenSaetze(k, links, 'en');
    expect(x, 'left-handers from 18, bug-out bag').toEqual(expect.objectContaining({ satz: 0, beide: 0, genannt: 1 }));
    expect(kantenWieSoll(x), JSON.stringify(x)).toBe(true);
    expect(links).toContain(KANTEN.en.links);
    // left-handers where the rule for beginners applies: the sentence for both hands, not their own
    const anfaenger: Kombination = { ...k, zweck: 'anfaenger' };
    await waehlen(page, 'en', anfaenger, k);
    await zeigt(page, 'en', anfaenger);
    const linksAnfaenger = (await region(page).textContent()) ?? '';
    const y = kantenSaetze(anfaenger, linksAnfaenger, 'en');
    expect(y, 'left-handers from 18, beginners').toEqual(
      expect.objectContaining({ satz: 0, beide: 1, direkt: 1, links: 0, genannt: 1 }),
    );
    expect(kantenWieSoll(y), JSON.stringify(y)).toBe(true);
  });

  // Since 29 December 2026 (operator's choice, variant A, .claude/rules/startseite.md) the card „Dein Feuerstahl-Set“
  // stands in the hero, not made smaller, before the buttons, so on a phone they lie below the first screen on purpose.
  // What holds there instead: the set finder button is visible, the first of the hero buttons as laid out (none above
  // it, none beside it further left), not cut off at either side and wholly within the second screen (top and bottom
  // above 2 × 844 px), as loaded and not scrolled. Text, order in the document, class and target of the buttons, their
  // first screen at 1280 × 850 and that of the heading and the subheading on a phone: hero-wortlaut.spec.ts, so not
  // here once more.
  test(`on both start pages on a phone, as loaded: the set finder button is visible, the first of the hero buttons, not cut off at the sides and wholly within the second screen (above ${2 * HANDY.height} px)`, async ({
    page,
  }) => {
    for (const [pfad, sprache] of [
      ['', 'de'],
      ['en/', 'en'],
    ] as const) {
      await page.goto(pfad);
      const text = SETFINDER_KNOPF[sprache].text;
      await expect(page.locator('.hero a.knopf').filter({ hasText: text }), `/${pfad}: "${text}"`).toBeVisible();
      const m = await page.locator('.hero a.knopf').evaluateAll(async (knoepfe) => {
        await document.fonts.ready;
        return {
          fenster: [innerWidth, innerHeight, scrollY],
          knoepfe: knoepfe.map((k) => {
            const r = k.getBoundingClientRect();
            const text = (k.textContent ?? '').replace(/\s+/g, ' ').trim();
            return { text, oben: r.top, unten: r.bottom, links: r.left, rechts: r.right };
          }),
        };
      });
      const wo = `/${pfad}: ${JSON.stringify(m)}`;
      expect(m.fenster, `/${pfad}: viewport of a phone, not scrolled`).toEqual([HANDY.width, HANDY.height, 0]);
      const b = m.knoepfe.filter((k) => k.text === text);
      expect(b, `/${pfad}: one hero button "${text}"`).toHaveLength(1);
      const [s] = b;
      // Control: the other buttons are measured too, so "the first" compares with something.
      expect(m.knoepfe.length, `/${pfad}: hero buttons`).toBeGreaterThan(1);
      expect(
        m.knoepfe.filter((k) => k !== s && (k.unten <= s.oben || (k.oben < s.unten && k.links < s.links))),
        `/${pfad}: buttons before "${text}" (above it, or beside it further left); ${wo}`,
      ).toEqual([]);
      expect(
        s.oben >= 0 && s.unten < 2 * HANDY.height && s.links >= 0 && s.rechts <= HANDY.width,
        `/${pfad}: "${text}" wholly within the second screen and not cut off at the sides; ${wo}`,
      ).toBe(true);
      test.info().annotations.push({
        type: `set finder button on a phone (${HANDY.width} × ${HANDY.height})`,
        description: `/${pfad}: from ${s.oben.toFixed(1)} to ${s.unten.toFixed(1)} px`,
      });
    }
  });
});

/** The texts of the chosen options of the three dropdowns, in the order age, hand, purpose. */
const gewaehlt = (page: Page) =>
  page
    .locator('[data-setfinder] select')
    .evaluateAll((s) => s.map((x) => (x as HTMLSelectElement).selectedOptions[0]?.textContent?.trim()));

/**
 * The dropdowns show the combination, and the result region the result of it: its sets in order and the text of its
 * template (two combinations may show the same sets). Waits for both.
 */
async function zeigtWahl(page: Page, sprache: Sprache, k: Kombination, wann: string) {
  const t = AUSWAHL_TEXTE[sprache];
  await expect
    .poll(() => gewaehlt(page), `dropdowns ${wann}`)
    .toEqual([t.alter[k.alter], t.hand[k.hand], t.zweck[k.zweck]]);
  await zeigt(page, sprache, k);
  const vorlage = await page
    .locator(`[data-setfinder] template[data-kombi="${kombiSchluessel(k)}"]`)
    .evaluate((v) => (v as HTMLTemplateElement).content.textContent ?? '');
  expect(vorlage.trim().length, `template of ${kombiSchluessel(k)} (control)`).toBeGreaterThan(20);
  await expect(region(page), `result ${wann}`).toHaveText(vorlage.replace(/\s+/g, ' ').trim());
}

/** The whole choice as the fragment of the address, in the order age, hand, purpose. */
const fragmentVon = (k: Kombination) => `#alter=${k.alter}&hand=${k.hand}&zweck=${k.zweck}`;

/** Loads the set finder of a language with a fragment as a new document (not as a change of the fragment). */
async function mitFragment(page: Page, sprache: Sprache, hash: string) {
  await page.goto('about:blank');
  await page.goto(`${PFAD[sprache]}${hash}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(H1[sprache]);
}

/**
 * Sets the fragment in the page and waits until the page has handled its hashchange (a listener added now runs after
 * the one of the script).
 */
const fragmentSetzen = (page: Page, hash: string) =>
  page.evaluate(
    (h) =>
      new Promise<void>((fertig) => {
        addEventListener('hashchange', () => setTimeout(fertig), { once: true });
        location.hash = h;
      }),
    hash,
  );

/**
 * Does `schritt` and waits until the page has handled the hashchange it causes (a listener added before it runs after
 * the one of the script); the page stays the same document.
 */
async function mitHashchange(page: Page, schritt: () => Promise<unknown>) {
  await page.evaluate(() => {
    const w = window as typeof window & { hashchangeFertig?: Promise<void> };
    w.hashchangeFertig = new Promise((fertig) =>
      addEventListener('hashchange', () => setTimeout(fertig), { once: true }),
    );
  });
  await schritt();
  const gleich = await page.evaluate(() => {
    const fertig = (window as typeof window & { hashchangeFertig?: Promise<void> }).hashchangeFertig;
    return fertig ? fertig.then(() => true) : false;
  });
  expect(gleich, 'the same document after the hashchange').toBe(true);
}

/**
 * Follows the skip link „Zum Inhalt“ (Base.astro, href="#inhalt") by keyboard: it adds an entry to the history, and the
 * focus is on the main content once the page has handled the hashchange.
 */
async function sprunglink(page: Page, wann: string) {
  const link = page.getByRole('link', { name: 'Zum Inhalt', exact: true });
  const eintraege = await page.evaluate(() => history.length);
  await link.focus();
  await mitHashchange(page, () => link.press('Enter'));
  await expect(page.locator('main#inhalt'), `the focus after the skip link ${wann}`).toBeFocused();
  expect(await page.evaluate(() => history.length), `an entry of the skip link ${wann} (control)`).toBe(eintraege + 1);
}

/** The other language. */
const ANDERE: Record<Sprache, Sprache> = { de: 'en', en: 'de' };
/** The switcher by its name on a page of each language, and its link to each language (Sprachwahl.astro, src/lib/ui.ts). */
const SPRACHWAHL: Record<Sprache, string> = { de: 'Sprache', en: 'Language' };
const SPRACHLINK: Record<Sprache, string> = { de: 'DE (Deutsch)', en: 'EN (English)' };

/**
 * The fragments of the links and alternates of the page, by their target (path), each fragment once: of the links to
 * the set finder in the other language, of those to this set finder (own language link, main navigation; the skip link
 * „#inhalt“ aside) and of the hreflang alternates of both. `anderer` counts the links to the other set finder.
 */
function finderVerweise(page: Page, sprache: Sprache, baseURL: string | undefined) {
  const pfad = (s: Sprache) => new URL(PFAD[s], baseURL!.replace(/\/?$/, '/')).pathname;
  return page.evaluate(
    ([eigen, ander]) => {
      const ziele = [...document.querySelectorAll<HTMLAnchorElement | HTMLLinkElement>('a[href], link[hreflang][href]')]
        .filter((a) => !a.getAttribute('href')!.startsWith('#'))
        .map((a) => ({ art: a.localName, url: new URL(a.href) }));
      const fragmente = (art: string, pfade: string[]) => [
        ...new Set(ziele.filter((z) => z.art === art && pfade.includes(z.url.pathname)).map((z) => z.url.hash)),
      ];
      return {
        anderer: ziele.filter((z) => z.art === 'a' && z.url.pathname === ander).length,
        ander: fragmente('a', [ander]),
        eigen: fragmente('a', [eigen]),
        alternate: fragmente('link', [eigen, ander]),
      };
    },
    [pfad(sprache), pfad(ANDERE[sprache])],
  );
}

/**
 * Every link to the set finder in the other language carries this fragment ("" for none), and the links to this page
 * and the alternates none (waits for it).
 */
async function sprachlinkIst(page: Page, sprache: Sprache, baseURL: string | undefined, hash: string, wann: string) {
  await expect
    .poll(async () => {
      const v = await finderVerweise(page, sprache, baseURL);
      return { ...v, anderer: v.anderer > 0 };
    }, `links to the set finders ${wann}`)
    .toEqual({ anderer: true, ander: [hash], eigen: [''], alternate: [''] });
}

/** What a fragment as loaded gives: the combination shown, and whether any of its values came in. */
const FRAGMENTE: { fall: string; hash: string; k: Kombination; uebernommen: boolean }[] = [
  {
    fall: 'age and hand, as the page after the fire-lighting course links',
    hash: '#alter=9-11&hand=links',
    k: { alter: '9-11', hand: 'links', zweck: START.zweck },
    uebernommen: true,
  },
  {
    fall: 'all three',
    hash: '#alter=5-8&hand=links&zweck=handschuhe',
    k: { alter: '5-8', hand: 'links', zweck: 'handschuhe' },
    uebernommen: true,
  },
  { fall: 'the hand alone', hash: '#hand=links', k: { ...START, hand: 'links' }, uebernommen: true },
  {
    fall: 'a valid age beside a hand and a purpose no dropdown offers',
    hash: '#alter=12-14&hand=mitte&zweck=x',
    k: { ...START, alter: '12-14' },
    uebernommen: true,
  },
  {
    fall: 'a valid purpose after an unknown key',
    hash: '#farbe=rot&zweck=camping',
    k: { ...START, zweck: 'camping' },
    uebernommen: true,
  },
  { fall: 'a percent-encoded age', hash: '#alter=15%2D17', k: { ...START, alter: '15-17' }, uebernommen: true },
  {
    fall: 'values no dropdown offers: a number, the text of an option, an empty one',
    hash: '#alter=99&hand=Linksh%C3%A4nder&zweck=',
    k: START,
    uebernommen: false,
  },
  {
    fall: 'markup, a selector and a broken escape as values',
    hash: '#alter=%3Cimg%20src%3Dx%20onerror%3D%22window.__fragment%3D1%22%3E&hand=%22%5D%2C*&zweck=%',
    k: START,
    uebernommen: false,
  },
  { fall: 'the keys in another case', hash: '#ALTER=9-11&Hand=links', k: START, uebernommen: false },
];

test.describe('set finder: a choice in the fragment of the address', { tag: NUR_MOBIL_HELL }, () => {
  test('German: as loaded, the dropdowns take each value of the fragment that is an option and show its result; anything else is ignored; a change writes the whole choice into the fragment only if a value came in, without a new history entry; the language link carries the whole choice if a value came in, and after the change', async ({
    page,
    baseURL,
  }) => {
    const fehler: string[] = [];
    page.on('pageerror', (e) => fehler.push(e.message));
    page.on('dialog', (d) => {
      fehler.push(`dialog: ${d.message()}`);
      void d.dismiss();
    });
    for (const f of FRAGMENTE) {
      await test.step(f.fall, async () => {
        await mitFragment(page, 'de', f.hash);
        await zeigtWahl(page, 'de', f.k, `with ${f.hash}`);
        await sprachlinkIst(page, 'de', baseURL, f.uebernommen ? fragmentVon(f.k) : '', `as loaded with ${f.hash}`);
        // nothing of a value in the page: no element made from it, no script run
        expect(
          await page.evaluate(() => ({
            bild: document.querySelectorAll('img[src="x"]').length,
            skript: '__fragment' in window,
          })),
          `markup of ${f.hash}`,
        ).toEqual({ bild: 0, skript: false });
        // a change: the age to another group, so the result changes too
        const adresse = page.url();
        const eintraege = await page.evaluate(() => history.length);
        const danach: Kombination = { ...f.k, alter: f.k.alter === '15-17' ? '5-8' : '15-17' };
        await waehlen(page, 'de', danach, f.k);
        await zeigtWahl(page, 'de', danach, `after a change with ${f.hash}`);
        await sprachlinkIst(page, 'de', baseURL, fragmentVon(danach), `after a change with ${f.hash}`);
        if (f.uebernommen) await expect(page).toHaveURL(`${adresse.split('#')[0]}${fragmentVon(danach)}`);
        else expect(page.url(), 'the address with a fragment none of whose values came in').toBe(adresse);
        expect(await page.evaluate(() => history.length), 'entries in the history').toBe(eintraege);
      });
    }
    expect(fehler).toEqual([]);
  });

  test('German: without a fragment the address stays as it is, also after the skip link; a fragment set later sets the dropdowns (only what it names, only valid values) and from then on follows the choice, also after a fragment without a valid value; the language link follows the dropdowns', async ({
    page,
    baseURL,
  }) => {
    const fehler: string[] = [];
    page.on('pageerror', (e) => fehler.push(e.message));
    await page.goto(PFAD.de);
    const adresse = page.url();
    expect(new URL(adresse).hash, 'no fragment (control)').toBe('');
    const eintraege = await page.evaluate(() => history.length);
    const k: Kombination = { ...START, hand: 'links', zweck: 'fluchtrucksack' };
    await waehlen(page, 'de', k, START);
    await zeigtWahl(page, 'de', k, 'after a change without a fragment');
    expect(page.url(), 'the address without a fragment after a change').toBe(adresse);
    expect(await page.evaluate(() => history.length), 'entries in the history').toBe(eintraege);
    // nor after the skip link: its fragment stays, the dropdowns too
    await sprunglink(page, 'without a fragment');
    expect(page.url(), 'the address after the skip link without a fragment').toBe(`${adresse}#inhalt`);
    await zeigtWahl(page, 'de', k, 'after the skip link without a fragment');

    // A fragment set in the page: its values are taken over, the other dropdowns stay as they are.
    await fragmentSetzen(page, '#alter=5-8&zweck=camping');
    const k2: Kombination = { ...k, alter: '5-8', zweck: 'camping' };
    await zeigtWahl(page, 'de', k2, 'after the fragment changed');
    await sprachlinkIst(page, 'de', baseURL, fragmentVon(k2), 'after the fragment changed');
    await fragmentSetzen(page, '#hand=rechts');
    const k3: Kombination = { ...k2, hand: 'rechts' };
    await zeigtWahl(page, 'de', k3, 'after the fragment named only the hand');
    // values no dropdown offers change no dropdown; since a choice came in, the address shows the choice of the
    // dropdowns instead (so reloading shows it)
    await fragmentSetzen(page, '#alter=xyz&hand=quer');
    await zeigtWahl(page, 'de', k3, 'after a fragment without a valid value');
    await sprachlinkIst(page, 'de', baseURL, fragmentVon(k3), 'after a fragment without a valid value');
    await expect(page, 'the address after a fragment without a valid value').toHaveURL(`${adresse}${fragmentVon(k3)}`);
    // since a fragment came in, a change writes the whole choice into it
    const k4: Kombination = { ...k3, zweck: 'anfaenger' };
    await waehlen(page, 'de', k4, k3);
    await zeigtWahl(page, 'de', k4, 'after a change');
    await expect(page).toHaveURL(`${adresse}${fragmentVon(k4)}`);
    expect(fehler).toEqual([]);
  });

  test('German: with a choice in the fragment, the skip link puts the focus on the main content and keeps the choice: reloading then shows the choice brought in (B); after a change, "back" and reloading show the last choice, never the one brought in (A); the language link carries what the dropdowns show', async ({
    page,
    baseURL,
  }) => {
    const fehler: string[] = [];
    page.on('pageerror', (e) => fehler.push(e.message));
    // as the page after the fire-lighting course links
    const hash = '#alter=9-11&hand=links';
    const k: Kombination = { alter: '9-11', hand: 'links', zweck: START.zweck };

    await test.step('B: the skip link, then reloading', async () => {
      await mitFragment(page, 'de', hash);
      await zeigtWahl(page, 'de', k, `with ${hash}`);
      await sprunglink(page, '(B)');
      await zeigtWahl(page, 'de', k, 'after the skip link');
      await page.reload();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(H1.de);
      await zeigtWahl(page, 'de', k, 'after the skip link and reloading');
      await sprachlinkIst(page, 'de', baseURL, fragmentVon(k), '(B) after the skip link and reloading');
    });

    await test.step('A: the skip link, a change, then "back"', async () => {
      await mitFragment(page, 'de', hash);
      const geladen = page.url();
      await zeigtWahl(page, 'de', k, `with ${hash}`);
      await sprunglink(page, '(A)');
      const k2: Kombination = { ...k, alter: '15-17' };
      await waehlen(page, 'de', k2, k);
      await zeigtWahl(page, 'de', k2, 'after a change');
      await mitHashchange(page, () => page.goBack());
      await zeigtWahl(page, 'de', k2, 'after the change and "back"');
      await sprachlinkIst(page, 'de', baseURL, fragmentVon(k2), '(A) after the change and "back"');
      // the address shows the last choice too
      await expect(page, 'the address after "back"').toHaveURL(`${geladen.split('#')[0]}${fragmentVon(k2)}`);
      await page.reload();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(H1.de);
      await zeigtWahl(page, 'de', k2, 'after "back" and reloading');
      await sprachlinkIst(page, 'de', baseURL, fragmentVon(k2), '(A) after "back" and reloading');
      // control: "back" led to the entry the page was loaded with, the one before it is not the set finder
      await page.goBack();
      await expect(page, 'the entry before the page as loaded').toHaveURL('about:blank');
    });
    expect(fehler).toEqual([]);
  });

  test('the language link: delivered and untouched without a fragment, also after the skip link and a fragment without a valid value; after a change, reloading and "back" the choice of the dropdowns; followed, the other language shows that choice, and its link back carries it, in both directions', async ({
    page,
    baseURL,
  }) => {
    const fehler: string[] = [];
    page.on('pageerror', (e) => fehler.push(e.message));
    // Delivered: every link to a set finder without a fragment, the switcher with the pair of pages.
    const basis = new URL(baseURL!.replace(/\/?$/, '/')).pathname;
    for (const sprache of ['de', 'en'] as const) {
      const html = await (await page.request.get(PFAD[sprache])).text();
      const nav = /<nav class="sprachwahl"[\s\S]*?<\/nav>/.exec(html)?.[0] ?? '';
      expect(
        [...nav.matchAll(/\shref="([^"]*)"/g)].map((m) => m[1]),
        `${sprache}: the switcher as delivered`,
      ).toEqual([`${basis}${PFAD.de}`, `${basis}${PFAD.en}`]);
      expect(
        [...html.matchAll(/\shref="([^"]*set-finder\/[^"]*)"/g)].map((m) => m[1]).filter((h) => h.includes('#')),
        `${sprache}: links to a set finder with a fragment as delivered`,
      ).toEqual([]);
    }

    await page.goto(PFAD.de);
    await zeigtWahl(page, 'de', START, 'as loaded');
    await sprachlinkIst(page, 'de', baseURL, '', 'as loaded');
    await sprunglink(page, 'without a fragment');
    await sprachlinkIst(page, 'de', baseURL, '', 'after the skip link');
    await fragmentSetzen(page, '#alter=99&hand=quer');
    await zeigtWahl(page, 'de', START, 'after a fragment without a valid value');
    await sprachlinkIst(page, 'de', baseURL, '', 'after a fragment without a valid value');

    // A change: the whole choice, also the dropdown left at its start value.
    const k: Kombination = { alter: '12-14', hand: 'links', zweck: START.zweck };
    await waehlen(page, 'de', k, START);
    await zeigtWahl(page, 'de', k, 'after a change');
    await sprachlinkIst(page, 'de', baseURL, fragmentVon(k), 'after a change');
    // Reloading: Chromium restores no dropdown then (control: the start values), so the link is as delivered again.
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(H1.de);
    await zeigtWahl(page, 'de', START, 'after reloading');
    await sprachlinkIst(page, 'de', baseURL, '', 'after reloading');
    // "Back" from another page: the browser shows the dropdowns again, without a change event (control), and the link
    // follows them.
    await waehlen(page, 'de', k, START);
    await zeigtWahl(page, 'de', k, 'after a change after reloading');
    await wegUndZurueck(page);
    await zeigtWahl(page, 'de', k, 'back from another page');
    await sprachlinkIst(page, 'de', baseURL, fragmentVon(k), 'back from another page');

    // Followed on the phone: the English set finder shows the choice, its link back carries it.
    const sprachlink = (sprache: Sprache) =>
      page
        .getByRole('navigation', { name: SPRACHWAHL[sprache], exact: true })
        .getByRole('link', { name: SPRACHLINK[ANDERE[sprache]], exact: true });
    await sprachlink('de').click();
    await expect(page).toHaveURL(new URL(`${PFAD.en}${fragmentVon(k)}`, baseURL!.replace(/\/?$/, '/')).href);
    await zeigtWahl(page, 'en', k, 'in English after the language link');
    await sprachlinkIst(page, 'en', baseURL, fragmentVon(k), 'in English as loaded');
    // A change there, then back to German by the link: the last choice.
    const k2: Kombination = { ...k, alter: '5-8', zweck: 'camping' };
    await waehlen(page, 'en', k2, k);
    await zeigtWahl(page, 'en', k2, 'in English after a change');
    await sprachlinkIst(page, 'en', baseURL, fragmentVon(k2), 'in English after a change');
    await sprachlink('en').click();
    await expect(page).toHaveURL(new URL(`${PFAD.de}${fragmentVon(k2)}`, baseURL!.replace(/\/?$/, '/')).href);
    await zeigtWahl(page, 'de', k2, 'in German after the language link');
    await sprachlinkIst(page, 'de', baseURL, fragmentVon(k2), 'in German after the language link');
    expect(fehler).toEqual([]);
  });

  test('English: as loaded, the dropdowns take the values of the fragment and show their result', async ({ page }) => {
    const k: Kombination = { alter: '9-11', hand: 'links', zweck: 'handschuhe' };
    await mitFragment(page, 'en', fragmentVon(k));
    await zeigtWahl(page, 'en', k, `with ${fragmentVon(k)}`);
  });
});

test.describe('set finder without JavaScript', { tag: NUR_MOBIL_HELL }, () => {
  test.use({ javaScriptEnabled: false });

  test('shows a link to the comparison overview instead of the dropdowns and the result', async ({ page }) => {
    await page.goto(PFAD.de);
    const hinweis = page.getByText(OHNE_SKRIPT.de);
    await expect(hinweis).toBeVisible();
    await expect(page.getByRole('main').getByRole('combobox')).toHaveCount(0);
    await expect(region(page)).toBeHidden();
    await expect(page.getByRole('heading', { name: PASST.de })).toHaveCount(0);
    const link = hinweis.getByRole('link');
    await expect(link).toHaveCount(1);
    // The cards are an overview, no table (operator's decision 2 of 18 December 2026).
    await expect(link).toHaveAccessibleName('Vergleichsübersicht');
    await link.click();
    await expect(page).toHaveURL(/\/vergleichstest\/(?:#[\w-]+)?$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(SEITENKOPF.vergleichstest.de.h1);
    const anker = new URL(page.url()).hash.slice(1);
    if (anker) await expect(page.locator(`[id="${anker}"]`)).toHaveCount(1);
  });
});

test.describe('set finder dark', { tag: NUR_DESKTOP_DUNKEL }, () => {
  test('the state without any set passes axe', async ({ page }) => {
    await page.goto(PFAD.de);
    await waehlen(page, 'de', OHNE_TREFFER, START);
    await zeigt(page, 'de', OHNE_TREFFER);
    await axe(page, 'without any set (dark)');
  });
});

test(
  'every set link of every combination leads to a page that exists: the card of the set in the comparison overview by its id, or its released product page; the supervision sentence links the heading of its section in the article on children',
  { tag: NUR_MOBIL_HELL },
  async ({ request }) => {
    for (const sprache of ['de', 'en'] as const) {
      const html = await (await request.get(PFAD[sprache])).text();
      const hrefs = new Set(
        [...html.matchAll(/<div class="[^"]*\bsf-(?:passt|alternativen|keines)\b[\s\S]*?<\/div>/g)].flatMap((m) =>
          [...m[0].matchAll(/href="([^"]+)"/g)].map((h) => h[1]),
        ),
      );
      // Control: the links the expectation names for the sets shown are among them.
      const soll = new Set(
        KOMBINATIONEN.flatMap((k) => erwartung(ROH, k, sprache).treffer.map((t) => setLinks(sprache, ROH)[t.id])),
      );
      expect(soll.size, sprache).toBeGreaterThan(3);
      const seiten = new Map<string, string>();
      for (const href of hrefs) {
        const [pfad, anker] = href.split('#');
        if (!seiten.has(pfad)) {
          const antwort = await request.get(pfad);
          expect(antwort.status(), `${sprache}: ${pfad}`).toBe(200);
          seiten.set(pfad, await antwort.text());
        }
        if (anker)
          expect(seiten.get(pfad)!.match(new RegExp(`\\sid="${anker}"`, 'g')), `${sprache}: ${href}`).toHaveLength(1);
      }
      for (const p of soll)
        expect(
          [...hrefs].map((h) => h.replace(/^\//, '')).some((h) => h.endsWith(p)),
          `${sprache}: ${p}`,
        ).toBe(true);

      // The links of the rule sentences: only the supervision sentence, to the heading of its section in the article.
      const regelLinks = [...html.matchAll(/<p class="sf-regel">([\s\S]*?)<\/p>/g)].flatMap((m) =>
        [...m[1].matchAll(/<a\b[^>]*\shref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((a) => `${a[1]} ${a[2]}`),
      );
      const aufsicht = AUFSICHT[sprache];
      expect(regelLinks.length, `${sprache}: links in the rule sentences (one per result under 18)`).toBe(
        KOMBINATIONEN.filter((k) => altersstufe(k.alter).von < 18).length,
      );
      const ziele = [...new Set(regelLinks)];
      expect(ziele, `${sprache}: one target and text`).toHaveLength(1);
      const [href, text] = [ziele[0].slice(0, ziele[0].indexOf(' ')), ziele[0].slice(ziele[0].indexOf(' ') + 1)];
      expect(text, sprache).toBe(aufsicht.satz);
      const [pfad, anker] = href.split('#');
      expect(pfad.endsWith(`/${aufsicht.artikel}`), `${sprache}: ${href}`).toBe(true);
      const artikel = await request.get(pfad);
      expect(artikel.status(), `${sprache}: ${pfad}`).toBe(200);
      const ueberschriften = [
        ...(await artikel.text()).matchAll(
          new RegExp(`<(h[2-6])\\b[^>]*\\sid="${anker}"[^>]*>([\\s\\S]*?)</\\1>`, 'g'),
        ),
      ].map((m) => m[2].replace(/<[^>]*>/g, '').trim());
      expect(ueberschriften, `${sprache}: the target of ${href}`).toEqual([aufsicht.ueberschrift]);
    }
  },
);
