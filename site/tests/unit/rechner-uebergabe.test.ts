// Taking the inputs of the calculators along to another page (src/lib/rechner-uebergabe.ts, operator, 2 January 2027:
// „Der gewählte Stab geht vom Lebensdauer-Rechner mit zum Schnur-Rechner. Beim Sprachwechsel auf /rechner/, „Nach dem
// Feuerkurs“ und im Schnur-Artikel bleiben alle Eingaben der Rechner stehen. Neu laden danach: Standardwerte. Alter und
// Hand gehen nicht zum Schnur-Rechner …“), run on the markup the pages deliver (rendered with the Astro container, the
// real product files) in a small stand-in for the DOM (mini-dom.ts). What the calculators do on an event is not run here;
// where a test needs it, `wieDerRechner` does the one thing the module relies on: a chosen part fills its values into
// the fields, and the rod of the cord calculator brings the striker of its set. The behaviour with the real scripts:
// tests/e2e/rechner-uebergabe.spec.ts; under the Content-Security-Policy: trusted-types.spec.ts.
// - The markup the module relies on: the same rods with the same ids on /rechner/ and /en/calculators/, those of the
//   cord calculator (German and English the same) are these rods without the one without a cord hole (the Silent
//   Bushcraft XXXL); every number field has a range; the radio groups of the calculators are those the module knows
//   (hand, kind of cord); the link to the cord calculator (data-schnur-link) leads to `#rechner-schnur`, the heading of
//   that calculator; delivered, no link has a fragment with values.
// - Writing: untouched, both links stay as delivered; a measured rod goes on the language link and, as the only value, on
//   the link to the cord calculator; the rod's own values, „Eigener Stab“, age and hand never go there; the own rod's
//   values, number of pulls and strikes, age and hand on the language link, only what differs from the start values
//   and from what the chosen part fills in, numbers with a decimal point; a text that is no number or outside the range
//   of its field is not taken along; back at the start values, the links are as delivered again; no other link of the
//   page changes. On the course page age and hand; in the cord calculator rod, striker (the own one beside a measured
//   rod as an empty value), lengths, kind of cord and a typed hole.
// - Reading: each value that is an option of its field or a number within its range, through the events of the field
//   (a choice: change; a number field: input, then change), in the order rod, striker, radio groups, numbers, so a
//   chosen rod is not thrown out by lengths; lengths a chosen part fills are not taken; the test cases of the order
//   (Beast 8 to the cord calculator, all inputs of /rechner/ to English); anything else ignored (markup, another case,
//   a value of another page such as the age group of the set finder, out of range, no number, empty), without an
//   error. The address then loses the values without a new history entry: after the anchor of a calculator by
//   location.replace to that anchor (the jump), else by history.replaceState to no fragment; read once for all
//   calculators of the page; a fragment without a name of an input of the page (an anchor, the skip link, a choice of
//   the set finder) stays untouched.
// - Nothing of it is announced: an announcement the fields cause while the values are taken over is not made, one after
//   a change by the reader is (ohneAnsage, src/lib/regler.ts).
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { absoluteUrl, url } from '../../src/lib/url';
import type { Sprache } from '../../src/lib/sprache';
import AfterTheCourse from '../../src/pages/en/after-the-fire-lighting-course.astro';
import Calculators from '../../src/pages/en/calculators.astro';
import NachDemFeuerkurs from '../../src/pages/nach-dem-feuerkurs.astro';
import Rechner from '../../src/pages/rechner.astro';
import { adresse, parse, type Elem } from './mini-dom';
import { produkteAusDateien } from './produktquellen';

vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  const { sammlungAusDateien } = await import('./sammlungen');
  const { produkteAusDateien: produkte, produkttexteAusDateien } = await import('./produktquellen');
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: readonly unknown[] =
        name === 'blog' || name === 'blog-en'
          ? sammlungAusDateien(name)
          : name === 'produkte'
            ? produkte()
            : name === 'produkttexte' || name === 'produkttexte-en'
              ? produkttexteAusDateien(name)
              : [];
      return eintraege.filter((e) => !filter || filter(e));
    },
  };
});

const ORIGIN = new URL(absoluteUrl('')).origin;
/** The pages, written out (docs/spec-englisch.md, item 2). */
const PFAD = {
  rechner: { de: 'rechner/', en: 'en/calculators/' },
  kurs: { de: 'nach-dem-feuerkurs/', en: 'en/after-the-fire-lighting-course/' },
  schnur: { de: 'blog/verbindung-shockcord-worauf-achten/', en: 'en/blog/paracord-or-shock-cord/' },
} as const;
/** Ids of the product files: the rod of the operator's test case, one with the Wildo striker, the one without a hole. */
const BEAST = 'stab-forest-fundamentals-beast-8-zoll';
const OURS = 'stab-ours-furtif-xl';
const OHNE_LOCH = 'stab-silent-bushcraft-xxxl';
const SHARPAL = 'striker-sharpal-129n';

const html: Record<string, string> = {};
beforeAll(async () => {
  const container = await AstroContainer.create({ astroConfig: { site: ORIGIN } });
  const seite = (k: unknown, pfad: string) =>
    container.renderToString(k as typeof Rechner, { request: new Request(new URL(url(pfad), ORIGIN)) });
  html['rechner-de'] = await seite(Rechner, PFAD.rechner.de);
  html['rechner-en'] = await seite(Calculators, PFAD.rechner.en);
  html['kurs-de'] = await seite(NachDemFeuerkurs, PFAD.kurs.de);
  html['kurs-en'] = await seite(AfterTheCourse, PFAD.kurs.en);
  // The cord calculator stands in its article; here the component with a language switcher as the header has it.
  const { default: RechnerSchnur } = await import('../../src/components/RechnerSchnur.astro');
  for (const sprache of ['de', 'en'] as const) {
    const rechner = await container.renderToString(RechnerSchnur, {
      props: sprache === 'en' ? { sprache } : {},
      request: new Request(new URL(url(PFAD.schnur[sprache]), ORIGIN)),
    });
    const link = (s: Sprache) =>
      `<li><a href="${url(PFAD.schnur[s])}" hreflang="${s}" lang="${s}"${s === sprache ? ' aria-current="page"' : ''}>${s.toUpperCase()}</a></li>`;
    html[`schnur-${sprache}`] =
      `<header><nav class="sprachwahl"><ul>${link('de')}${link('en')}</ul></nav></header><main>${rechner}</main>`;
  }
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

type Art = 'rechner' | 'kurs' | 'schnur';

/**
 * The page in the stand-in, at its address with this fragment, as location, history and document; the module loaded
 * afresh (it reads the address once per page). Every input and change on a field is recorded („change ld-stab=…“,
 * „input alt-alter-zahl=45“, „change haendigkeit=links“), the listeners of `vorher` (the calculator) come after the recording.
 */
async function laden(
  art: Art,
  sprache: Sprache,
  fragment = '',
  vorher?: (root: Elem, regler: typeof import('../../src/lib/regler')) => void,
) {
  const doc = parse(html[`${art}-${sprache}`]);
  const a = adresse(`${new URL(url(PFAD[art][sprache]), ORIGIN).href}${fragment}`);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('location', a.location);
  vi.stubGlobal('history', a.history);
  vi.resetModules();
  const regler = await import('../../src/lib/regler');
  const { verbindeUebergabe } = await import('../../src/lib/rechner-uebergabe');
  const rechner = doc.querySelectorAll('[data-rechner]');
  expect(rechner.length, `${art}-${sprache}: calculators`).toBeGreaterThan(0);
  const ereignisse: string[] = [];
  for (const root of rechner) {
    // recorded first, so an event a listener of the calculator causes comes after the one that caused it
    for (const el of root.querySelectorAll('select, input'))
      for (const typ of ['input', 'change'])
        el.addEventListener(typ, () =>
          ereignisse.push(el.type === 'radio' ? `${typ} ${el.name}=${el.value}` : `${typ} ${el.id}=${el.value}`),
        );
    vorher?.(root, regler);
  }
  const geliefert = doc.querySelectorAll('a').map((l) => l.getAttribute('href'));
  return {
    doc,
    a,
    regler,
    ereignisse,
    rechner,
    /** The scripts of the calculators connect, one after the other, each at its end (as on the page). */
    verbinden: () => rechner.forEach((r) => verbindeUebergabe(r as unknown as HTMLElement)),
    feld: (id: string) => doc.querySelector(`#${id}`)!,
    /** The link to the page in the other language and the one to the cord calculator, by target, not by the code's selector. */
    sprachlink: () =>
      sprachlinks(doc)
        .find((l) => l.getAttribute('hreflang') !== sprache)!
        .getAttribute('href')!,
    schnurlink: () =>
      doc
        .querySelectorAll('main a')
        .map((l) => l.getAttribute('href') ?? '')
        .filter((h) => h.includes('#rechner-schnur')),
    /** Every link whose address changed since delivery, with its address now. */
    geaendert: () =>
      doc
        .querySelectorAll('a')
        .map((l, i) => [geliefert[i], l.getAttribute('href')])
        .filter(([vor, jetzt]) => vor !== jetzt),
  };
}

const sprachlinks = (doc: Elem) => doc.querySelectorAll('nav a').filter((l) => l.hasAttribute('hreflang'));

/** The values of a fragment, „#a=1&b=2“, in their order. */
const werteIn = (href: string) => [...new URLSearchParams(href.split('#')[1] ?? '')];

/** The user does something: the events of a reader bubble up to the calculator, where the module listens. */
const bedient = (el: Elem, typ = 'input') => el.dispatchEvent(new Event(typ, { bubbles: true }));

/** Chooses an option, as the reader does, and fills the fields as the calculator does (wieDerRechner). */
function waehle(el: Elem, wert: string) {
  expect(
    el.options.map((o) => o.value),
    `${el.id}: option ${wert}`,
  ).toContain(wert);
  el.value = wert;
  bedient(el, 'change');
}

/** Sets a radio button, as the reader does. */
function knopf(root: Elem, name: string, wert: string) {
  const k = root.querySelectorAll(`input[name="${name}"]`).find((r) => r.value === wert)!;
  expect(k, `${name}=${wert}`).toBeDefined();
  k.checked = true;
  bedient(k, 'change');
}

/** Types a text into a number field, as the reader does. */
function tippe(el: Elem, text: string) {
  el.value = text;
  bedient(el, 'input');
}

/**
 * What the calculator does on a choice, as far as the module relies on it: the chosen part fills the number fields it
 * has a value for (in the language of the page), the own part puts back the reader's own values (the defaults here), the rod of the cord calculator brings the striker of its set, and two
 * measured parts fill the smaller of their holes.
 */
const wieDerRechner = (sprache: Sprache) => (root: Elem) => {
  const zahl = (n: string) => (sprache === 'de' ? n.replace('.', ',') : n);
  for (const wahl of root.querySelectorAll('select[data-stab], select[data-striker]'))
    wahl.addEventListener('change', () => {
      const option = wahl.selectedOptions[0];
      const felder = root
        .querySelectorAll('input[data-zahl]')
        .filter(
          (f) => f.dataset.leer === undefined && wahl.options.some((o) => o.dataset[f.dataset.zahl!] !== undefined),
        );
      // the own part: the values of the reader's own (here the defaults)
      if (!option?.value) {
        for (const f of felder) f.value = f.defaultValue;
        return;
      }
      for (const f of felder) f.value = zahl(option.dataset[f.dataset.zahl!]!);
      const striker = root.querySelector('select[data-striker]');
      if (wahl.hasAttribute('data-stab') && striker && option.dataset.striker) {
        striker.value = option.dataset.striker;
        striker.dispatchEvent(new Event('change'));
      }
      // two measured parts: the smaller of their holes
      const loch = root.querySelector('input[data-zahl="loch_mm"]');
      const teile = root.querySelectorAll('select[data-stab], select[data-striker]').map((w) => w.selectedOptions[0]);
      if (loch && teile.every((t) => t?.dataset.loch_mm !== undefined))
        loch.value = zahl(String(Math.min(...teile.map((t) => Number(t!.dataset.loch_mm)))));
    });
};

describe('the markup the module relies on', () => {
  const optionen = (h: string, sel: string) =>
    parse(h)
      .querySelector(sel)!
      .options.map((o) => o.value);

  it('the same measured rods with the same ids in both languages of /rechner/; the cord calculator has them without the one without a hole, in both languages', () => {
    const de = optionen(html['rechner-de'], '[data-rechner="lebensdauer"] select[data-stab]');
    expect(optionen(html['rechner-en'], '[data-rechner="lebensdauer"] select[data-stab]')).toEqual(de);
    expect(de).toEqual(expect.arrayContaining(['', BEAST, OURS, OHNE_LOCH]));
    const schnur = optionen(html['schnur-de'], 'select[data-stab]');
    expect(optionen(html['schnur-en'], 'select[data-stab]')).toEqual(schnur);
    expect(schnur, 'rods of the cord calculator').toEqual(de.filter((id) => id !== OHNE_LOCH));
    // control: the product file of that rod has no hole
    const silent = produkteAusDateien().find((p) => p.id === OHNE_LOCH)!;
    expect((silent.data.messungen as { loch_mm?: number } | undefined)?.loch_mm).toBeUndefined();
  });

  it('every number field of every calculator has a range, the radio groups are those of the hand and of the cord, and no other', () => {
    const gruppen = new Set<string>();
    for (const name of Object.keys(html)) {
      const doc = parse(html[name]);
      for (const root of doc.querySelectorAll('[data-rechner]')) {
        for (const feld of root.querySelectorAll('input[data-zahl]')) {
          const n = feld.dataset.zahl!;
          const schieber = root.querySelector(`input[data-regler="${n}"]`);
          const [min, max] = [schieber?.min ?? feld.dataset.min, schieber?.max ?? feld.dataset.max].map(Number);
          expect(Number.isFinite(min) && Number.isFinite(max) && min < max, `${name} ${n}: ${min} to ${max}`).toBe(
            true,
          );
        }
        for (const r of root.querySelectorAll('input[type="radio"]')) gruppen.add(r.name);
      }
    }
    expect([...gruppen].sort()).toEqual(['haendigkeit', 'sr-art']);
  });

  it('the link to the cord calculator leads to the heading of that calculator in the article of the language; delivered, no link carries values', () => {
    for (const sprache of ['de', 'en'] as const) {
      const doc = parse(html[`rechner-${sprache}`]);
      expect(
        doc.querySelectorAll('a[data-schnur-link]').map((l) => l.getAttribute('href')),
        `${sprache}: the link with data-schnur-link`,
      ).toEqual([`${url(PFAD.schnur[sprache])}#rechner-schnur`]);
      expect(
        parse(html[`schnur-${sprache}`]).querySelector('[data-rechner="schnur"]')!.getAttribute('aria-labelledby'),
      ).toBe('rechner-schnur');
    }
    for (const name of Object.keys(html))
      expect(
        parse(html[name])
          .querySelectorAll('a')
          .map((l) => l.getAttribute('href') ?? '')
          .filter((h) => /#[^#]*=/.test(h)),
        `${name}: links with values in the fragment as delivered`,
      ).toEqual([]);
  });
});

describe('writing: the language link and the link to the cord calculator', () => {
  it('untouched, both stay as delivered and nothing is done to the address', async () => {
    for (const sprache of ['de', 'en'] as const) {
      const s = await laden('rechner', sprache);
      s.verbinden();
      expect(s.geaendert(), sprache).toEqual([]);
      expect(s.a.aufrufe, sprache).toEqual([]);
    }
  });

  it('the rod of the test case goes on the language link and, as the only value, on the link to the cord calculator; „Eigener Stab“ again, both are as delivered', async () => {
    const s = await laden('rechner', 'de', '', wieDerRechner('de'));
    s.verbinden();
    waehle(s.feld('ld-stab'), BEAST);
    // control: the calculator filled the values of the rod, they differ from the defaults
    expect(s.feld('ld-nutzbare_laenge_cm-zahl').value).not.toBe(s.feld('ld-nutzbare_laenge_cm-zahl').defaultValue);
    expect(s.sprachlink()).toBe(`${url(PFAD.rechner.en)}#stab=${BEAST}`);
    expect(s.schnurlink()).toEqual([`${url(PFAD.schnur.de)}#rechner-schnur&stab=${BEAST}`]);
    expect(s.geaendert(), 'no other link').toHaveLength(2);
    // another rod replaces it, not added
    waehle(s.feld('ld-stab'), OURS);
    expect(s.schnurlink()).toEqual([`${url(PFAD.schnur.de)}#rechner-schnur&stab=${OURS}`]);
    const stab = s.feld('ld-stab');
    stab.value = '';
    for (const f of s.doc.querySelectorAll('[data-rechner="lebensdauer"] input[data-zahl]')) f.value = f.defaultValue;
    bedient(stab, 'change');
    expect(s.geaendert()).toEqual([]);
    expect(s.a.aufrufe).toEqual([]);
  });

  it('own rod, pulls, strikes, age and hand on the language link with a decimal point, only what differs from the start values; the link to the cord calculator keeps its anchor alone', async () => {
    const s = await laden('rechner', 'de');
    s.verbinden();
    tippe(s.feld('ld-nutzbare_laenge_cm-zahl'), '7,55');
    tippe(s.feld('ld-durchmesser_mm-zahl'), '9,5');
    tippe(s.feld('ld-zuege_pro_zuendung-zahl'), '8');
    // the default, written another way: not taken along
    tippe(s.feld('ld-zuendungen_pro_woche-zahl'), '3,0');
    tippe(s.feld('alt-alter-zahl'), '45');
    knopf(s.doc.querySelector('[data-rechner="alter"]')!, 'haendigkeit', 'links');
    const link = s.sprachlink();
    expect(link.split('#')[0]).toBe(url(PFAD.rechner.en));
    expect(Object.fromEntries(werteIn(link))).toEqual({
      nutzbare_laenge_cm: '7.55',
      durchmesser_mm: '9.5',
      zuege_pro_zuendung: '8',
      hand: 'links',
      alter: '45',
    });
    expect(link, 'numbers with a decimal point').not.toMatch(/,|%2C/i);
    expect(s.schnurlink(), 'no lengths, age or hand to the cord calculator').toEqual([
      `${url(PFAD.schnur.de)}#rechner-schnur`,
    ]);
    // „Keine Angabe“ again: the hand goes
    knopf(s.doc.querySelector('[data-rechner="alter"]')!, 'haendigkeit', '');
    expect(Object.keys(Object.fromEntries(werteIn(s.sprachlink())))).not.toContain('hand');
  });

  it('a text that is no number, one outside the range of its field and an empty field are not taken along', async () => {
    const s = await laden('rechner', 'en');
    s.verbinden();
    tippe(s.feld('ld-nutzbare_laenge_cm-zahl'), 'abc');
    tippe(s.feld('ld-durchmesser_mm-zahl'), '25');
    tippe(s.feld('ld-zuege_pro_zuendung-zahl'), '');
    tippe(s.feld('alt-alter-zahl'), '17');
    expect(s.geaendert()).toEqual([]);
    // control: a valid value is
    tippe(s.feld('alt-alter-zahl'), '18.5');
    expect(s.sprachlink()).toBe(`${url(PFAD.rechner.de)}#alter=18.5`);
  });

  it('the course page: age and hand on the language link; its link to the set finder is left to the age calculator', async () => {
    const s = await laden('kurs', 'de');
    s.verbinden();
    tippe(s.feld('alt-alter-zahl'), '13');
    knopf(s.rechner[0], 'haendigkeit', 'links');
    expect(s.sprachlink()).toBe(`${url(PFAD.kurs.en)}#hand=links&alter=13`);
    expect(
      s.geaendert().map(([vor]) => vor),
      'only the language link',
    ).toEqual([url(PFAD.kurs.en)]);
  });

  it('the cord calculator: rod, a striker other than that of its set, the kind of cord and a typed hole; the own striker beside a measured rod as an empty value', async () => {
    const s = await laden('schnur', 'de', '', wieDerRechner('de'));
    s.verbinden();
    waehle(s.feld('sr-stab'), OURS);
    // control: the rod brought the striker of its set, which is not taken along
    const vorgabe = s.feld('sr-striker').value;
    expect(vorgabe).not.toBe('');
    expect(s.sprachlink()).toBe(`${url(PFAD.schnur.en)}#stab=${OURS}`);
    waehle(s.feld('sr-striker'), SHARPAL);
    knopf(s.rechner[0], 'sr-art', 'paracord');
    tippe(s.feld('sr-loch_mm'), '4,5');
    expect(werteIn(s.sprachlink())).toEqual([
      ['stab', OURS],
      ['striker', SHARPAL],
      ['schnur', 'paracord'],
      ['loch_mm', '4.5'],
    ]);
    const striker = s.feld('sr-striker');
    striker.value = '';
    bedient(striker, 'change');
    expect(werteIn(s.sprachlink())).toEqual([
      ['stab', OURS],
      ['striker', ''],
      ['schnur', 'paracord'],
      ['loch_mm', '4.5'],
    ]);
    // in the article there is no link to the cord calculator of its own to change
    expect(s.geaendert()).toHaveLength(1);
  });

  it('the own rod in the cord calculator: its lengths with a decimal point', async () => {
    const s = await laden('schnur', 'de');
    s.verbinden();
    tippe(s.feld('sr-gesamtlaenge_cm'), '12,5');
    tippe(s.feld('sr-stab_cm'), '4,5');
    expect(werteIn(s.sprachlink())).toEqual([
      ['gesamtlaenge_cm', '12.5'],
      ['stab_cm', '4.5'],
    ]);
  });
});

describe('reading: the values in the address', () => {
  it('test case 1: the Beast 8 arriving at the cord calculator is chosen through its change event, lengths beside it are not taken, and the address is the anchor again by location.replace (the jump)', async () => {
    const s = await laden('schnur', 'de', `#rechner-schnur&stab=${BEAST}&gesamtlaenge_cm=12`, wieDerRechner('de'));
    const gesamt = s.feld('sr-gesamtlaenge_cm').defaultValue;
    s.verbinden();
    expect(s.feld('sr-stab').value).toBe(BEAST);
    expect(s.ereignisse[0]).toBe(`change sr-stab=${BEAST}`);
    expect(s.ereignisse, 'the lengths of the address').not.toContain('input sr-gesamtlaenge_cm=12');
    expect(s.feld('sr-gesamtlaenge_cm').value).not.toBe(gesamt);
    expect(s.a.aufrufe).toEqual(['location.replace(#rechner-schnur)']);
    expect(s.a.jetzt()).toBe(`${new URL(url(PFAD.schnur.de), ORIGIN).href}#rechner-schnur`);
    // on this page the language link takes the rod on
    expect(s.sprachlink()).toBe(`${url(PFAD.schnur.en)}#stab=${BEAST}`);
  });

  it('test case 2: the inputs of /rechner/ on /en/calculators/: each through the events of its field, rod first; the address without a fragment, by one history.replaceState for both calculators', async () => {
    const fragment = '#nutzbare_laenge_cm=7.55&durchmesser_mm=9.5&zuege_pro_zuendung=8&hand=links&alter=45';
    const s = await laden('rechner', 'en', fragment);
    s.verbinden();
    expect(s.ereignisse).toEqual([
      'input ld-nutzbare_laenge_cm-zahl=7.55',
      'change ld-nutzbare_laenge_cm-zahl=7.55',
      'input ld-durchmesser_mm-zahl=9.5',
      'change ld-durchmesser_mm-zahl=9.5',
      'input ld-zuege_pro_zuendung-zahl=8',
      'change ld-zuege_pro_zuendung-zahl=8',
      'change haendigkeit=links',
      'input alt-alter-zahl=45',
      'change alt-alter-zahl=45',
    ]);
    expect(s.a.aufrufe).toEqual([`history.replaceState(${new URL(url(PFAD.rechner.en), ORIGIN).pathname})`]);
    // the link back carries them again
    expect(werteIn(s.sprachlink())).toEqual(werteIn(fragment));
    expect(s.schnurlink()).toEqual([`${url(PFAD.schnur.en)}#rechner-schnur`]);
  });

  it('the cord calculator in the order rod, striker, kind of cord, hole; a length the rod fills is not taken', async () => {
    const fragment = `#stab=${OURS}&striker=${SHARPAL}&schnur=paracord&loch_mm=3.5&gesamtlaenge_cm=20`;
    const s = await laden('schnur', 'en', fragment, wieDerRechner('en'));
    s.verbinden();
    expect(s.ereignisse.filter((e) => !e.includes('_cm'))).toEqual([
      `change sr-stab=${OURS}`,
      // the striker of the set, brought by the rod, then the one of the address
      expect.stringMatching(/^change sr-striker=striker-/),
      `change sr-striker=${SHARPAL}`,
      'change sr-art=paracord',
      'input sr-loch_mm=3.5',
      'change sr-loch_mm=3.5',
    ]);
    expect(s.ereignisse).not.toContain('input sr-gesamtlaenge_cm=20');
    expect(s.a.aufrufe).toEqual([`history.replaceState(${new URL(url(PFAD.schnur.en), ORIGIN).pathname})`]);
  });

  it('the own striker beside a measured rod (an empty value) replaces the striker of the set', async () => {
    const s = await laden('schnur', 'de', `#stab=${BEAST}&striker=`, wieDerRechner('de'));
    s.verbinden();
    expect([s.feld('sr-stab').value, s.feld('sr-striker').value]).toEqual([BEAST, '']);
  });

  it('the rod without a hole: the cord calculator ignores it and stays at „Eigener Stab“, without an event; the address is still the anchor again', async () => {
    const s = await laden('schnur', 'de', `#rechner-schnur&stab=${OHNE_LOCH}`);
    s.verbinden();
    expect(s.feld('sr-stab').value).toBe('');
    expect(s.ereignisse).toEqual([]);
    expect(s.a.aufrufe).toEqual(['location.replace(#rechner-schnur)']);
    expect(s.geaendert()).toEqual([]);
  });

  it('anything but an option or a number in the range is ignored, the valid values beside it are taken, nothing of it gets into the page', async () => {
    const boese = '<img src=x onerror=alert(1)>';
    const fragment =
      `#stab=${encodeURIComponent(boese)}&STAB=${BEAST}&alter=17&hand=Links&zuege_pro_zuendung=31` +
      `&zuendungen_pro_woche=0x10&nutzbare_laenge_cm=&durchmesser_mm=9,5&stab=${encodeURIComponent('"]')}&unbekannt=1`;
    const s = await laden('rechner', 'de', fragment);
    s.verbinden();
    expect(s.ereignisse).toEqual(['input ld-durchmesser_mm-zahl=9,5', 'change ld-durchmesser_mm-zahl=9,5']);
    expect(s.feld('ld-stab').value).toBe('');
    const alles = s.doc
      .querySelectorAll('*')
      .flatMap((e) => [
        e.getAttribute('href') ?? '',
        e.getAttribute('value') ?? '',
        e.tagName === 'input' ? e.value : '',
      ]);
    expect(alles.filter((w) => w.includes('<img') || w.includes('onerror'))).toEqual([]);
    expect(s.a.aufrufe).toEqual([`history.replaceState(${new URL(url(PFAD.rechner.de), ORIGIN).pathname})`]);
  });

  it('each page takes only its own form of a value: the age group of the set finder and an age of another range are ignored', async () => {
    for (const [art, alter, genommen] of [
      ['kurs', '12-14', false],
      ['kurs', '45', false],
      ['kurs', '13', true],
      ['rechner', '13', false],
      ['rechner', '45', true],
    ] as const) {
      const s = await laden(art, 'de', `#alter=${alter}&hand=links`);
      s.verbinden();
      expect(s.feld('alt-alter-zahl').value === alter, `${art}: alter=${alter}`).toBe(genommen);
      expect(s.rechner.at(-1)!.querySelector('input[value="links"]')!.checked, `${art}: the hand beside it`).toBe(true);
    }
  });

  it('a fragment without a name of an input of the page stays as it is: an anchor, the skip link, a choice of the set finder', async () => {
    for (const fragment of ['#rechner-alter', '#inhalt', '#zweck=camping', '#rechner-alter&zweck=camping']) {
      const s = await laden('rechner', 'de', fragment);
      s.verbinden();
      expect(s.a.aufrufe, fragment).toEqual([]);
      expect(s.ereignisse, fragment).toEqual([]);
    }
  });

  it('after the anchor of a calculator the values are cleaned to that anchor, after another anchor to no fragment', async () => {
    const mit = await laden('rechner', 'de', '#rechner-alter&alter=45');
    mit.verbinden();
    expect(mit.a.aufrufe).toEqual(['location.replace(#rechner-alter)']);
    expect(mit.feld('alt-alter-zahl').value).toBe('45');
    const ohne = await laden('rechner', 'de', '#inhalt&alter=45');
    ohne.verbinden();
    expect(ohne.a.aufrufe).toEqual([`history.replaceState(${new URL(url(PFAD.rechner.de), ORIGIN).pathname})`]);
    expect(ohne.feld('alt-alter-zahl').value).toBe('45');
  });

  it('nothing is announced while the values are taken over; a change by the reader afterwards is', async () => {
    vi.useFakeTimers();
    let region: Elem | undefined;
    const s = await laden('rechner', 'de', `#stab=${BEAST}&alter=45`, (root, regler) => {
      if (root.getAttribute('data-rechner') !== 'alter') return;
      region = root.querySelector('[data-ansage]')!;
      // the age calculator announces its result on each change of its fields, as the real one does
      const ansage = regler.erstelleAnsage(root as unknown as HTMLElement);
      for (const f of root.querySelectorAll('input')) f.addEventListener('change', () => ansage(`Alter ${f.value}.`));
    });
    s.verbinden();
    expect(s.feld('alt-alter-zahl').value, 'control: taken over').toBe('45');
    vi.advanceTimersByTime(1000);
    expect(region!.textContent).toBe('');
    tippe(s.feld('alt-alter-zahl'), '50');
    bedient(s.feld('alt-alter-zahl'), 'change');
    vi.advanceTimersByTime(400);
    expect(region!.textContent).toBe('Alter 50.');
  });
});
