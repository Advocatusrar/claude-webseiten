// The calculators on a page of their own, /rechner/ and /en/calculators/ (since 6 December 2026), in the browser.
// - Formula, parameters and the age table are collapsible blocks (details class="aufklapp"), closed as loaded; without
//   JavaScript a click or the keyboard (Enter, Space) on the summary opens a block and shows what is inside, a click
//   closes it again. Every summary is at least 44 px high (a touch target).
// - With every block open, axe finds no WCAG 2.1 A/AA violation (seiten.spec.ts checks the page as loaded, the blocks
//   closed). In both projects: the contrast of what the blocks show depends on the colour scheme.
// - Every page links the calculators in its own language and directly: /rechner/ or /en/calculators/, with the anchor
//   of a calculator (#rechner-lebensdauer, #rechner-alter) or without; no link goes to an old anchor on the comparison
//   page (#rechner, #calculators, and those of the calculators, which stay there as empty spans so that check-site lets
//   such links pass), none turns into "(Artikel folgt)". The test method links both calculators, the privacy policy,
//   the start page and the 404 page link the page, articles link the calculator they speak of, and a link from an
//   article lands on its calculator. That every anchor exists on its page is checked by check-site (npm test).
// The markup of the page (title, description, breadcrumbs, hreflang, headings, the blocks closed as delivered) is
// checked in tests/unit/rechner-seite.test.ts, the calculators themselves in rechner.spec.ts and
// comparison-rechner.spec.ts, the old anchor on the comparison page in vergleichstest.spec.ts. Blocks and links are the
// same in both projects, so those tests run in one (projekte.ts).
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { UNBEKANNT } from './crawl';
import { ohneBasisPfad, seitenAusSitemap, spracheAusPfad, type Sprache } from './hilfen';
import { NUR_MOBIL_HELL } from './projekte';
import { tags } from './sprachen';
import { allesAufklappen } from './tabellen';

/** The calculators page of each language (docs/spec-englisch.md, item 2), written out. */
const SEITE: Record<Sprache, string> = { de: 'rechner/', en: 'en/calculators/' };
/** The anchors of the calculators, the same in both languages. */
const ANKER = ['#rechner-lebensdauer', '#rechner-alter'];
/**
 * The old anchors on the comparison pages, where the calculators stood until 6 December 2026: that of the section and
 * those of the calculators, which stay there as empty spans for bookmarks (vergleichstest.spec.ts).
 */
const ALTE_ANKER = [
  ...['#rechner', ...ANKER].map((a) => `vergleichstest/${a}`),
  ...['#calculators', ...ANKER].map((a) => `en/comparison/${a}`),
];

test.describe('calculators page without JavaScript', { tag: NUR_MOBIL_HELL }, () => {
  test.use({ javaScriptEnabled: false });

  test('the collapsible blocks are closed as loaded and open by click and keyboard, showing formula, parameters and the age table; summaries at least 44 px high', async ({
    page,
  }) => {
    await page.goto(SEITE.de);
    const bloecke = page.locator('details.aufklapp');
    await expect(bloecke).toHaveCount(3);
    const [formel, parameter, alter] = [0, 1, 2].map((i) => bloecke.nth(i));
    const inhalte = {
      formel: formel.locator('ol.formel li'),
      parameter: parameter.locator('table'),
      alter: alter.locator('table tbody tr'),
    };

    // As loaded: closed, nothing of what is inside shown, but the summaries.
    for (const block of [formel, parameter, alter]) await expect(block).not.toHaveAttribute('open');
    await expect(inhalte.formel.first()).toBeHidden();
    await expect(inhalte.parameter).toBeHidden();
    await expect(inhalte.alter.first()).toBeHidden();
    const hoehen = await bloecke
      .locator('summary')
      .evaluateAll((alle) =>
        alle.map((s) => ({ text: (s.textContent ?? '').trim(), hoehe: s.getBoundingClientRect().height })),
      );
    expect(hoehen.map((h) => h.text)).toEqual(['So rechnet der Rechner', 'Parameter', 'Alle Altersgruppen']);
    expect(
      hoehen.filter((h) => h.hoehe < 44),
      'summaries lower than 44 px',
    ).toEqual([]);

    // A click opens the first, Enter the second, Space the third.
    await formel.locator('summary').click();
    await expect(formel).toHaveAttribute('open', '');
    await expect(inhalte.formel.first()).toBeVisible();
    expect(await inhalte.formel.count(), 'steps of the formula').toBeGreaterThanOrEqual(5);
    await parameter.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(parameter).toHaveAttribute('open', '');
    await expect(inhalte.parameter).toBeVisible();
    await expect(parameter.locator('caption')).toBeVisible();
    await alter.locator('summary').focus();
    await page.keyboard.press('Space');
    await expect(alter).toHaveAttribute('open', '');
    await expect(inhalte.alter.first()).toBeVisible();
    await expect(alter.locator('tr.aktiv')).toBeVisible();

    // A click on the summary closes the block again.
    await formel.locator('summary').click();
    await expect(formel).not.toHaveAttribute('open');
    await expect(inhalte.formel.first()).toBeHidden();
  });
});

test('calculators page: with every collapsible block open, axe finds no violation', async ({ page }) => {
  await page.goto(SEITE.de);
  await allesAufklappen(page);
  // Control: what the blocks hold is shown.
  await expect(page.locator('details.aufklapp table')).toHaveCount(2);
  for (const tabelle of await page.locator('details.aufklapp table').all()) await expect(tabelle).toBeVisible();
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(axe.violations.map((v) => `${v.id} (${v.nodes.length}x): ${v.help}`)).toEqual([]);
});

test(
  'every page links the calculators directly in its own language; a link from an article lands on its calculator',
  { tag: NUR_MOBIL_HELL },
  async ({ page, request, baseURL }) => {
    const pfade = [...(await seitenAusSitemap(request)).map((p) => ohneBasisPfad(p, baseURL!)), UNBEKANNT];
    const funde: string[] = [];
    /**
     * Per page (path without base) the targets of the links to the calculators page in its main content (not those of
     * header and footer, which every page has): '' for the page, else the anchor.
     */
    const ziele = new Map<string, string[]>();
    for (const pfad of pfade) {
      const antwort = await request.get(pfad);
      expect(antwort.status(), `/${pfad}`).toBe(pfad === UNBEKANNT ? 404 : 200);
      const html = await antwort.text();
      const sprache = pfad === UNBEKANNT ? 'de' : spracheAusPfad(pfad);
      // A link with a wrong path below /blog/ silently turns into "(Artikel folgt)" text.
      for (const m of html.matchAll(/<span class="(?:[^"]* )?folgt(?: [^"]*)?">([^<]*)<\/span>/g)) {
        if (/rechner|calculator/i.test(m[1])) funde.push(`/${pfad}: "${m[1]}" is no link`);
      }
      const inhalt = /<main\b[\s\S]*?<\/main>/.exec(html)?.[0] ?? '';
      expect(inhalt, `/${pfad}: main`).not.toBe('');
      const imInhalt = new Set(tags(inhalt, 'a').map((a) => a.href));
      // Links to another page: no anchor on the same page (skip link) and not the language switcher (hreflang), whose
      // links on the calculators pages lead to the calculators of the other language.
      for (const a of tags(html, 'a')) {
        if (a.href === undefined || a.href.startsWith('#') || a.hreflang !== undefined) continue;
        const u = new URL(a.href, new URL(pfad, baseURL!.replace(/\/?$/, '/')));
        const ziel = ohneBasisPfad(u.href, baseURL!);
        if (ALTE_ANKER.includes(ziel + u.hash)) funde.push(`/${pfad}: link to the old anchor ${a.href}`);
        if (!Object.values(SEITE).includes(ziel)) continue;
        if (ziel !== SEITE[sprache]) funde.push(`/${pfad}: link to the calculators of the other language ${a.href}`);
        if (u.hash && !ANKER.includes(u.hash)) funde.push(`/${pfad}: link to an anchor of no calculator ${a.href}`);
        if (imInhalt.has(a.href)) ziele.set(pfad, [...(ziele.get(pfad) ?? []), u.hash]);
      }
    }
    expect(funde).toEqual([]);

    // Control, from the texts of this change: the test method links both calculators, the privacy policy, the start
    // page and the 404 page link the page, and in each language articles link each calculator.
    const verlinkt = (pfad: string) => [...new Set(ziele.get(pfad) ?? [])].sort();
    expect(verlinkt('testmethode/'), '/testmethode/').toEqual(expect.arrayContaining(ANKER));
    expect(verlinkt('en/test-method/'), '/en/test-method/').toEqual(expect.arrayContaining(ANKER));
    for (const pfad of ['datenschutz/', 'en/privacy/', '', 'en/', UNBEKANNT]) {
      expect(verlinkt(pfad), `/${pfad}`).toContain('');
    }
    for (const sprache of ['de', 'en'] as const) {
      const artikel = [...ziele].filter(
        ([p]) => spracheAusPfad(p) === sprache && /^(?:en\/)?blog\/(?!zielgruppe\/|audience\/)[^/]+\/$/.test(p),
      );
      expect(
        [...new Set(artikel.flatMap(([, h]) => h).filter(Boolean))].sort(),
        `anchors linked from ${sprache} articles: ${artikel.map(([p]) => p).join(', ')}`,
      ).toEqual([...ANKER].sort());
    }

    // Followed from the article for parents: the age calculator, its heading the target and in view.
    await page.goto('blog/feuerstahl-mit-kindern/');
    await page.getByRole('main').locator('a[href$="rechner/#rechner-alter"]').first().click();
    await expect(page).toHaveURL(/\/rechner\/#rechner-alter$/);
    await expect(page.locator(':target')).toHaveId('rechner-alter');
    await expect(
      page.getByRole('heading', { level: 2, name: 'Stablänge nach Alter: Welche Größe passt?' }),
    ).toBeInViewport();
  },
);
