// The collapsed source list of an article as delivered (QuellenKlappe.astro; operator's decision of 22 December 2026,
// site/CLAUDE.md, "Stil"): on the first published article with more than five sources (from the front matter of the
// source files, artikelquellen.ts), German in mobil-hell,
// - as loaded: the H2 „Quellen“ is visible; under it one closed details whose summary names the number of sources of
//   the front matter („Alle 23 Quellen“); the list holds every source, and none of its entries is visible;
// - in print (emulated, the details left closed): every entry is visible, with a box of its own (the print rule in
//   global.css; on screen the entries are hidden again);
// - a click on the summary opens it and shows every entry, a second click closes it again; with the list open the page
//   passes axe.
// The English article (desktop-dunkel): the summary names the number („All 23 sources“), a click opens it, and the page
// passes axe in the dark scheme (contrast depends on the colour scheme; seiten.spec.ts checks every page as loaded,
// with the list closed). Behaviour only, no layout: the rest in one project each. The markup (H2 outside, closed,
// unchanged at five sources or fewer): tests/unit/quellen-klappe.test.ts.
// The test method folds the details of its procedure the same way (operator's decision of 22 December 2026, the print
// rule .methode > .aufklapp in global.css): on /testmethode/ (mobil-hell) the six blocks are closed as loaded with their
// content hidden, print (emulated, the blocks left closed) shows the content of every block, a click on each summary
// opens it, and with all six open the page passes axe. Which sections fold and how: tests/unit/testmethode.test.ts.
// The buying article folds longer explanations in the text the same way (structure of 2 January 2027, the print rule
// .prose > .aufklapp:has(> .aufklapp-inhalt) in global.css): German in mobil-hell (the markup of both languages, each
// new block with its wrapper .aufklapp-inhalt: tests/unit/kauf-aufbau.test.ts), its folded blocks of the text closed as
// loaded with their content hidden; in print (emulated, the blocks left closed) the five with the wrapper show their
// content and stay closed, the table of the five striker values (no wrapper; the chart above it shows the same values)
// stays hidden; on screen again all hidden. The source list of the article is left to the first test above; a click
// on each block: kauf-artikel.spec.ts.
// Print opens nothing else: on the calculators page (the folded blocks of the calculators, with the wrapper, in
// section.rechner), on the first German product page (with the wrapper, in section.abschnitt) and in the cord article
// (the tables under its charts, .prose > .aufklapp without the wrapper, plus its calculator) every details stays
// closed with its content hidden in print, as on screen (mobil-hell, one page load each; a folded source list, which
// print shows, left aside).
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { artikelPfad, quellenVon, veroeffentlichte } from './artikelquellen';
import type { Sprache } from './hilfen';
import { produkttexteAusQuellen } from './produktquellen';
import { EIN_PROJEKT } from './projekte';

/** The operator's threshold, written out: lists with more than this many sources are collapsed. */
const OFFEN_MAX = 5;

const TEXT: Record<Sprache, { h2: string; summary: (n: number) => string }> = {
  de: { h2: 'Quellen', summary: (n) => `Alle ${n} Quellen` },
  en: { h2: 'Sources', summary: (n) => `All ${n} sources` },
};

/** The first published article of the language with more than OFFEN_MAX sources: its path and number of sources. */
function langeQuellenliste(sprache: Sprache): { pfad: string; anzahl: number } | undefined {
  const a = veroeffentlichte(sprache).find((x) => quellenVon(x).length > OFFEN_MAX);
  return a && { pfad: artikelPfad(a), anzahl: quellenVon(a).length };
}

const ARTIKEL = { de: langeQuellenliste('de'), en: langeQuellenliste('en') };

/** The entries of the source list: how many there are and how many of them are visible with a box of their own. */
const eintraege = (page: Page) =>
  page.locator('main article section.quellen li').evaluateAll((alle) => ({
    anzahl: alle.length,
    sichtbar: alle.filter((li) => {
      const r = li.getBoundingClientRect();
      return li.checkVisibility() && r.width > 0 && r.height > 0;
    }).length,
  }));

async function axe(page: Page): Promise<string[]> {
  const ergebnis = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  return ergebnis.violations.map((v) => `${v.id} (${v.nodes.length}x): ${v.help}`);
}

/** The source list of the open article: its H2 and its one details, with the summary naming `anzahl`. */
async function wieGeladen(page: Page, sprache: Sprache, anzahl: number) {
  const abschnitt = page.locator('main article section.quellen');
  await expect(abschnitt).toHaveCount(1);
  const h2 = abschnitt.locator(':scope > h2');
  await expect(h2).toHaveText(TEXT[sprache].h2);
  await expect(h2).toBeVisible();
  const klappe = abschnitt.locator(':scope > details');
  await expect(klappe).toHaveCount(1);
  await expect(klappe).toHaveJSProperty('open', false);
  await expect(klappe.locator(':scope > summary')).toHaveText(TEXT[sprache].summary(anzahl));
  return klappe;
}

test(
  'German article with more than five sources: H2 visible, the list closed as loaded, every entry in print, opens and closes by click, passes axe open',
  EIN_PROJEKT.de,
  async ({ page }) => {
    const artikel = ARTIKEL.de;
    expect(artikel, `published German article with more than ${OFFEN_MAX} sources`).toBeDefined();
    const { pfad, anzahl } = artikel!;
    await page.goto(pfad);
    const klappe = await wieGeladen(page, 'de', anzahl);
    expect(await eintraege(page), 'as loaded').toEqual({ anzahl, sichtbar: 0 });

    await page.emulateMedia({ media: 'print' });
    await expect.poll(() => eintraege(page), 'in print').toEqual({ anzahl, sichtbar: anzahl });
    await expect(klappe, 'in print, not opened').toHaveJSProperty('open', false);
    await page.emulateMedia({ media: 'screen' });
    await expect.poll(() => eintraege(page), 'on screen again').toEqual({ anzahl, sichtbar: 0 });

    const summary = klappe.locator(':scope > summary');
    await summary.click();
    await expect(klappe).toHaveJSProperty('open', true);
    await expect.poll(() => eintraege(page), 'opened by click').toEqual({ anzahl, sichtbar: anzahl });
    expect(await axe(page), `${pfad} with the sources open`).toEqual([]);
    await summary.click();
    await expect(klappe).toHaveJSProperty('open', false);
    await expect.poll(() => eintraege(page), 'closed by click').toEqual({ anzahl, sichtbar: 0 });
  },
);

test(
  'English article with more than five sources: the summary names their number, opens by click, passes axe open',
  EIN_PROJEKT.en,
  async ({ page }) => {
    const artikel = ARTIKEL.en;
    expect(artikel, `published English article with more than ${OFFEN_MAX} sources`).toBeDefined();
    const { pfad, anzahl } = artikel!;
    await page.goto(pfad);
    const klappe = await wieGeladen(page, 'en', anzahl);
    await klappe.locator(':scope > summary').click();
    await expect(klappe).toHaveJSProperty('open', true);
    await expect.poll(() => eintraege(page), 'opened by click').toEqual({ anzahl, sichtbar: anzahl });
    expect(await axe(page), `${pfad} with the sources open`).toEqual([]);
  },
);

/** The test method page and the number of its folded blocks, written out (which ones: tests/unit/testmethode.test.ts). */
const METHODE = { pfad: 'testmethode/', bloecke: 6 };

/** Each collapsible block of the main content: whether it is open and whether its content is visible with a box. */
const bloecke = (page: Page) =>
  page.locator('main details.aufklapp').evaluateAll((alle) =>
    alle.map((d) => {
      const inhalt = d.querySelector(':scope > .aufklapp-inhalt');
      const r = inhalt?.getBoundingClientRect();
      return {
        offen: (d as HTMLDetailsElement).open,
        sichtbar: !!inhalt && inhalt.checkVisibility() && r!.width > 0 && r!.height > 0,
      };
    }),
  );

test(
  'test method: the six blocks of the procedure closed as loaded, their content in print, each opens by click, passes axe with all open',
  EIN_PROJEKT.de,
  async ({ page }) => {
    const alle = (offen: boolean, sichtbar: boolean) =>
      Array.from({ length: METHODE.bloecke }, () => ({ offen, sichtbar }));
    await page.goto(METHODE.pfad);
    expect(await bloecke(page), 'as loaded').toEqual(alle(false, false));

    await page.emulateMedia({ media: 'print' });
    await expect.poll(() => bloecke(page), 'in print, not opened').toEqual(alle(false, true));
    await page.emulateMedia({ media: 'screen' });
    await expect.poll(() => bloecke(page), 'on screen again').toEqual(alle(false, false));

    for (const summary of await page.locator('main details.aufklapp > summary').all()) await summary.click();
    await expect.poll(() => bloecke(page), 'opened by click').toEqual(alle(true, true));
    expect(await axe(page), `/${METHODE.pfad} with every block open`).toEqual([]);
  },
);

/**
 * Each details matching `auswahl` as shown: its summary, whether it is open and whether anything but the summary is
 * visible with a box of its own.
 */
const klappenIn = (page: Page, auswahl: string) =>
  page.locator(auswahl).evaluateAll((alle) =>
    alle.map((d) => ({
      summary: d.querySelector(':scope > summary')?.textContent?.trim() ?? '',
      offen: (d as HTMLDetailsElement).open,
      sichtbar: [...d.children].some((k) => {
        if (k.tagName === 'SUMMARY') return false;
        const r = k.getBoundingClientRect();
        return k.checkVisibility() && r.width > 0 && r.height > 0;
      }),
    })),
  );

/** The folded blocks in the text of the buying article, in order, and whether print shows their content (written out). */
const KAUF = {
  id: 'feuerstahl-worauf-achten',
  klappen: [
    ['Die fünf Werte als Tabelle', false],
    ['So lief der Hobbytest ab', true],
    ['So nutzt du einen Magnesiumblock', true],
    ['Mehr zur Rezeptur', true],
    ['Die Namen im Überblick', true],
    ['Belege und Einzelheiten', true],
  ] as [string, boolean][],
};

test(
  'buying article: the folded blocks of the text closed as loaded, the five with the wrapper show their content in print, the table stays hidden',
  EIN_PROJEKT.de,
  async ({ page }) => {
    const artikel = veroeffentlichte('de').find((a) => a.id === KAUF.id);
    expect(artikel, `published article ${KAUF.id}`).toBeDefined();
    const alle = (druck: boolean) =>
      KAUF.klappen.map(([summary, imDruck]) => ({ summary, offen: false, sichtbar: druck && imDruck }));
    await page.goto(artikelPfad(artikel!));
    const auswahl = 'main article .prose details';
    expect(await klappenIn(page, auswahl), 'as loaded').toEqual(alle(false));

    await page.emulateMedia({ media: 'print' });
    await expect.poll(() => klappenIn(page, auswahl), 'in print, not opened').toEqual(alle(true));
    await page.emulateMedia({ media: 'screen' });
    await expect.poll(() => klappenIn(page, auswahl), 'on screen again').toEqual(alle(false));
  },
);

/**
 * Pages with folded blocks that print leaves closed, and the shape of the blocks each page must have (control). A folded
 * source list, which print shows (first test above), is left out.
 */
const ZU_AUSWAHL = 'main details:not(section.quellen > details)';
const ZU_IM_DRUCK: { pfad: string; form: string }[] = [
  { pfad: 'rechner/', form: 'main section.rechner > details.aufklapp:has(> .aufklapp-inhalt)' },
  {
    pfad: produkttexteAusQuellen('de')[0]?.pfad ?? 'vergleichstest/(no product text)/',
    form: 'main section.abschnitt > details.aufklapp:has(> .aufklapp-inhalt)',
  },
  {
    pfad: 'blog/verbindung-shockcord-worauf-achten/',
    form: 'main .prose > details.aufklapp:not(:has(> .aufklapp-inhalt))',
  },
];

test(
  'print opens no folded block on the calculators page, a product page or in the cord article',
  EIN_PROJEKT.de,
  async ({ page }) => {
    for (const { pfad, form } of ZU_IM_DRUCK) {
      await page.emulateMedia({ media: 'screen' });
      await page.goto(pfad);
      expect(await page.locator(form).count(), `/${pfad}: ${form}`).toBeGreaterThan(0);
      const geladen = await klappenIn(page, ZU_AUSWAHL);
      expect(
        geladen.filter((k) => k.offen || k.sichtbar).map((k) => k.summary),
        `/${pfad}: open or shown as loaded`,
      ).toEqual([]);

      await page.emulateMedia({ media: 'print' });
      // the condition: the page answers the print media (the styles follow at the next query), then compare
      await expect.poll(() => page.evaluate(() => matchMedia('print').matches), `/${pfad}: print`).toBe(true);
      expect(await klappenIn(page, ZU_AUSWAHL), `/${pfad}: in print`).toEqual(geladen);
    }
  },
);
