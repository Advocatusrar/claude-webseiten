// The buying article and its English version in the browser, in the structure of 2 January 2027 (operator's approval,
// .claude/rules/artikel.md, „Aufbau des Kauf-Artikels“; the Markdown sources word for word: tests/unit/kauf-aufbau.test.ts).
// Each language in one project (EIN_PROJEKT: German mobil-hell, English desktop-dunkel), one page load each:
// (1) The folded blocks of the text: six, each under its ## heading, with these summaries in this order, all closed as
//     loaded; of the five new ones the text is hidden then and the statements around them are visible (what the strikes
//     of the hobby test count, the definition, the sentence on the names as a paragraph of its own, exactly (in English
//     from „Spark rod“ on, nothing before it), McCann on softer rods with the note that it is no measurement, the table
//     of the four products, the three points on cold, wet and storage; with the supplements of 2 January 2027 also the
//     larger particles in the buying table and the sentence on the longer handle of the striker). Opened by a click on
//     its summary, each shows its text: the course of the hobby test, the magnesium block, the formulation as a list of
//     two, the names with the names chart loaded as an image, the evidence with its three bold keywords.
// (2) The links straight to a purpose, after the set finder sentence: four, the beginners first, in this order; followed
//     with a click, each opens the set finder of the language at exactly its address (the choice in the fragment), the
//     dropdown of the purpose shows that purpose, age group and hand stay at the values the page starts with, the result
//     shows the sets of that combination (setfinder-erwartung.ts, computed from the product files), and the language
//     link carries the whole choice as its fragment: the choice came in with the fragment, also for the beginners, the
//     purpose the page starts with (setfinder.spec.ts: without a valid value in the fragment it carries none). Back, the
//     article again.
// (3) In the same test, after the purpose links: the paragraph on left-handers ends with the sentence on suitable sets
//     and strikers (approved 2 January 2027), visible back on the article, its one link „Seite für Linkshänder“ / "page
//     for left-handers" last; followed with a click it opens the target group page of the language at exactly its
//     address, with its H1, the box with the link to the set finder for left-handers and the heading of the strikers, as
//     the sentence promises (the page itself: tests/unit/zielgruppe-linkshaender.test.ts, zielgruppen.spec.ts).
// That check-site accepts such a fragment only with values the target page offers: tests/unit/check-site-finder.test.ts;
// the set finder reading any fragment: setfinder.spec.ts; the first item of „Kurz gesagt“ on the first screen at
// 390 × 844: schriftgroesse-alle-seiten.spec.ts.
import { expect, test, type Page } from '@playwright/test';
import { artikelPfad, veroeffentlichte } from './artikelquellen';
import type { Sprache } from './hilfen';
import { EIN_PROJEKT } from './projekte';
import { erwartung, rohSets, type Alter, type Hand, type Zweck } from './setfinder-erwartung';

const ORIGINAL = 'feuerstahl-worauf-achten';

interface Fassung {
  /** Each folded block of the text: the ## heading above it and its summary, in order. */
  klappen: [string, string][];
  /** Statements visible as loaded, each part of a paragraph or list item of the text. */
  sichtbar: string[];
  /** The sentence on the names: a paragraph of its own, visible as loaded, exactly this text (case, nothing before it). */
  namen: string;
  /** The text of each new folded block, hidden as loaded and visible once it is open: summary, start of its text. */
  innen: Record<string, string>;
  /** Links straight to a purpose: text and value of `zweck`. */
  zweck: [string, Zweck][];
  finderH1: string;
  /** The sentence on the page for left-handers, its link text, the page's path, H1, set finder link and H2. */
  links: { satz: string; text: string; pfad: string; h1: string; finder: string; h2: string };
}

const FASSUNG: Record<Sprache, Fassung> = {
  de: {
    klappen: [
      ['Was brauchst du außer dem Stab?', 'Die fünf Werte als Tabelle'],
      ['Wie lange hält ein Feuerstahl?', 'So lief der Hobbytest ab'],
      ['Was ist ein Feuerstahl und woraus besteht er?', 'So nutzt du einen Magnesiumblock'],
      ['Was ist ein Feuerstahl und woraus besteht er?', 'Mehr zur Rezeptur'],
      ['Was ist ein Feuerstahl und woraus besteht er?', 'Die Namen im Überblick'],
      ['Was gilt bei Kälte, Nässe und Lagerung?', 'Belege und Einzelheiten'],
    ],
    sichtbar: [
      'Laut einem Survival-Autor werfen weichere Stäbe größere Partikel, verschleißen aber schneller.',
      'Mit einem längeren Griff lässt sich leichter ausreichend Kraft aufbringen.',
      'Ein härterer Stab kam auf etwa 460 Schläge, bis er etwa 2,8 g verloren hatte, ein weicherer nur auf etwa 190.',
      'Auf dieser Website meint „Feuerstahl“ immer den Ferrocerium-Stab, kurz Ferro-Stab.',
      'Laut dem Survival-Autor John D. McCann ergeben weniger Eisen und mehr Magnesium einen weicheren Stab. Das ist eine Praxisbeschreibung, keine Messung.',
      'Vom eingelassenen Stab. Die Magnesiumspäne sind Brennstoff.',
      'Ein Feuerstahl, dessen Rezeptur Magnesium enthält, ist trotzdem kein Magnesiumblock.',
      'Laut Hersteller funktionieren Feuerstähle auch nass.',
      'Morakniv empfiehlt, Feuerstarter trocken zu lagern.',
    ],
    namen: 'Feuerstab, Ferro Rod, Ferroceriumstab und Mischmetallstab meinen dasselbe: den Ferrocerium-Stab.',
    innen: {
      'So lief der Hobbytest ab': 'Der Tester hat in Zehnerrunden kräftig geschlagen',
      'So nutzt du einen Magnesiumblock': 'Beim Magnesium-Feuerstarter schabst du windgeschützt',
      'Mehr zur Rezeptur': 'Offengelegte Rezepturen handelsüblicher Stäbe',
      'Die Namen im Überblick': '„Feuerstein“ ist doppeldeutig:',
      'Belege und Einzelheiten': 'Kälte: Gründe sind unter anderem',
    },
    zweck: [
      ['Anfänger', 'anfaenger'],
      ['Fluchtrucksack', 'fluchtrucksack'],
      ['Handschuhe', 'handschuhe'],
      ['Gaskocher beim Camping', 'camping'],
    ],
    finderH1: 'Welches Feuerstahl-Set passt zu dir?',
    links: {
      satz: 'Passende Sets und Striker findest du auf der Seite für Linkshänder.',
      text: 'Seite für Linkshänder',
      pfad: 'blog/zielgruppe/linkshaender/',
      h1: 'Feuerstahl und Striker für Linkshänder',
      finder: 'Set-Finder für Linkshänder',
      h2: 'Diese Striker haben mindestens zwei scharfe Kanten',
    },
  },
  en: {
    klappen: [
      ['What do you need besides the rod?', 'The five values as a table'],
      ['How long does a ferro rod last?', 'How the hobby test was run'],
      ['What is a ferro rod and what is it made of?', 'How to use a magnesium block'],
      ['What is a ferro rod and what is it made of?', 'More on the formulation'],
      ['What is a ferro rod and what is it made of?', 'The names at a glance'],
      ['What applies in the cold, in wet conditions and in storage?', 'Evidence and details'],
    ],
    sichtbar: [
      'According to a survival author, softer rods throw larger particles but wear out faster.',
      'With a longer handle, it is easier to apply enough force.',
      'A harder rod reached about 460 strikes before it had lost about 2.8 g, a softer one only about 190.',
      'On this website, ‘ferro rod’ is always short for ferrocerium rod.',
      'According to the survival author John D. McCann, less iron and more magnesium make a softer rod. This is a description from practice, not a measurement.',
      'From the embedded rod. The magnesium shavings are fuel.',
      'A ferro rod whose formulation contains magnesium is nevertheless not a magnesium block.',
      'According to the manufacturers, ferro rods also work when wet.',
      'Morakniv recommends storing fire starters in a dry place.',
    ],
    namen: 'Spark rod, metal match, ferrocerium rod and mischmetal rod all mean the same thing: the ferro rod.',
    innen: {
      'How the hobby test was run': 'The tester struck hard in rounds of ten',
      'How to use a magnesium block': 'With a magnesium fire starter, you scrape',
      'More on the formulation': 'I have not found any disclosed formulations',
      'The names at a glance': 'The German word for flint is ambiguous:',
      'Evidence and details': 'Cold: The reasons include',
    },
    zweck: [
      ['beginners', 'anfaenger'],
      ['bug-out bag', 'fluchtrucksack'],
      ['gloves', 'handschuhe'],
      ['camping gas stove', 'camping'],
    ],
    finderH1: 'Which ferro rod set suits you?',
    links: {
      satz: 'You will find suitable sets and strikers on the page for left-handers.',
      text: 'page for left-handers',
      pfad: 'en/blog/audience/left-handers/',
      h1: 'Ferro rods and strikers for left-handers',
      finder: 'set finder for left-handers',
      h2: 'These strikers have at least two sharp edges',
    },
  },
};

const ROH = rohSets();

/** Each folded block of the text as shown: the ## heading above it, its summary, whether it is open, its text shown. */
const klappen = (page: Page) =>
  page.locator('main .prose details').evaluateAll((alle) =>
    alle.map((d) => {
      const ueberschriften = [...document.querySelectorAll('main .prose h2')].filter(
        (h) => h.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
      const inhalt = d.querySelector(':scope > .aufklapp-inhalt');
      return {
        ueber: ueberschriften.at(-1)?.textContent?.trim() ?? '',
        summary: d.querySelector(':scope > summary')?.textContent?.trim() ?? '',
        offen: (d as HTMLDetailsElement).open,
        klasse: d.className,
        inhaltSichtbar: inhalt ? (inhalt as HTMLElement).checkVisibility() : null,
        text: (inhalt?.textContent ?? '').replace(/\s+/g, ' ').trim(),
      };
    }),
  );

for (const sprache of ['de', 'en'] as const) {
  const f = FASSUNG[sprache];
  const artikel = veroeffentlichte(sprache).find((a) => (sprache === 'de' ? a.id : a.daten.original) === ORIGINAL);

  test.describe(`the buying article (${sprache}) in the browser`, EIN_PROJEKT[sprache], () => {
    test('(1) the folded blocks: in their sections, closed as loaded, the statements around them visible; each opens and shows its text', async ({
      page,
    }) => {
      expect(artikel, `published buying article (${sprache})`).toBeDefined();
      await page.goto(artikelPfad(artikel!));

      const geladen = await klappen(page);
      expect(geladen.map((k) => [k.ueber, k.summary])).toEqual(f.klappen);
      expect(
        geladen.filter((k) => k.offen || k.klasse !== 'aufklapp').map((k) => k.summary),
        'open or other class',
      ).toEqual([]);
      const neu = geladen.filter((k) => k.summary in f.innen);
      expect(neu.map((k) => k.summary)).toEqual(Object.keys(f.innen));
      expect(
        neu.filter((k) => k.inhaltSichtbar !== false).map((k) => k.summary),
        'text shown while closed',
      ).toEqual([]);
      for (const satz of f.sichtbar)
        await expect(
          page.locator('main .prose').locator('p, li, td').filter({ hasText: satz }).first(),
          satz,
        ).toBeVisible();
      await expect(
        page.locator('main .prose p').getByText(f.namen, { exact: true }),
        `the sentence on the names, exactly: ${f.namen}`,
      ).toBeVisible();

      for (const summary of Object.keys(f.innen))
        await page.locator('main .prose summary', { hasText: summary }).click();
      await expect
        .poll(async () => (await klappen(page)).filter((k) => k.summary in f.innen && k.offen).length, 'opened')
        .toBe(neu.length);
      const offen = await klappen(page);
      for (const [summary, start] of Object.entries(f.innen)) {
        const k = offen.find((x) => x.summary === summary)!;
        expect(k.inhaltSichtbar, `text of „${summary}“ shown when open`).toBe(true);
        expect(k.text.startsWith(start), `„${summary}“: ${k.text.slice(0, 80)}`).toBe(true);
      }
      // the formulation as a list of two, the names chart as a loaded image, the evidence with three bold keywords
      const klappe = (summary: string) =>
        page.locator('main .prose details', { has: page.locator(':scope > summary', { hasText: summary }) });
      const [rezeptur, namen, belege] = [3, 4, 5].map((i) => klappe(f.klappen[i][1]));
      await expect(rezeptur.locator('li')).toHaveCount(2);
      const bild = namen.locator('img[src*="feuerstahl-namen"]');
      await expect(bild).toBeVisible();
      await expect.poll(() => bild.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
      await expect(belege.locator('p > strong:first-child')).toHaveCount(3);
    });

    test('(2) the links straight to a purpose open the set finder with that purpose chosen and its result; (3) the link to the page for left-handers opens it', async ({
      page,
      baseURL,
    }) => {
      expect(artikel, `published buying article (${sprache})`).toBeDefined();
      const adresse = artikelPfad(artikel!);
      await page.goto(adresse);
      const links = page.locator('main .prose a[href*="set-finder/#"]');
      await expect(links).toHaveText(f.zweck.map(([text]) => text));
      const finder = new URL(sprache === 'de' ? 'set-finder/' : 'en/set-finder/', baseURL!.replace(/\/?$/, '/')).href;

      for (const [n, [text, zweck]] of f.zweck.entries()) {
        await links.nth(n).click();
        await expect(page, text).toHaveURL(`${finder}#zweck=${zweck}`);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(f.finderH1);
        const felder = () =>
          page
            .locator('[data-setfinder] select')
            .evaluateAll((s) =>
              Object.fromEntries(
                (s as HTMLSelectElement[]).map((x) => [
                  x.dataset.feld,
                  { wert: x.value, start: [...x.options].find((o) => o.defaultSelected)?.value ?? x.options[0]?.value },
                ]),
              ),
            );
        await expect.poll(async () => (await felder()).zweck?.wert, `${text}: purpose`).toBe(zweck);
        const { alter, hand } = await felder();
        expect([alter.wert, hand.wert], `${text}: age group and hand at their start values`).toEqual([
          alter.start,
          hand.start,
        ]);
        const soll = erwartung(ROH, { alter: alter.wert as Alter, hand: hand.wert as Hand, zweck }, sprache).treffer;
        expect(soll.length, `${text}: sets expected (control)`).toBeGreaterThan(0);
        await expect(
          page.getByRole('main').locator('[data-setfinder] [aria-live] .sf-name').getByRole('link'),
          `${text}: result`,
        ).toHaveText(soll.map((t) => t.name[sprache]));
        const wahl = `#alter=${alter.wert}&hand=${hand.wert}&zweck=${zweck}`;
        await expect
          .poll(
            () =>
              page
                .locator('.sprachwahl a[hreflang]:not([aria-current])')
                .evaluateAll((a) => (a as HTMLAnchorElement[]).map((x) => new URL(x.href).hash)),
            `${text}: the language link carries the choice`,
          )
          .toEqual([wahl]);
        await page.goBack();
        await expect(page).toHaveURL(new URL(adresse, baseURL!.replace(/\/?$/, '/')).href);
      }

      // (3) the sentence on the page for left-handers, its one link, followed to that page
      const absatz = page.locator('main .prose p').filter({ hasText: f.links.satz });
      await expect(absatz, f.links.satz).toBeVisible();
      await expect(absatz.getByRole('link').last(), 'the last link of the paragraph').toHaveText(f.links.text);
      // strict: exactly one link of that name in the paragraph
      await absatz.getByRole('link', { name: f.links.text, exact: true }).click();
      await expect(page, f.links.text).toHaveURL(new URL(f.links.pfad, baseURL!.replace(/\/?$/, '/')).href);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(f.links.h1);
      await expect(
        page.getByRole('main').getByRole('link', { name: f.links.finder, exact: true }),
        'the set finder for left-handers',
      ).toBeVisible();
      await expect(
        page.getByRole('main').getByRole('heading', { level: 2, name: f.links.h2, exact: true }),
      ).toBeVisible();
    });
  });
}
