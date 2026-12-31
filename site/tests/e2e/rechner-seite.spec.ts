// The calculators on a page of their own, /rechner/ and /en/calculators/ (since 6 December 2026), in the browser.
// - Formula and parameters are collapsible blocks (details class="aufklapp"), closed as loaded; without JavaScript a
//   click or the keyboard (Enter, Space) on the summary opens a block and shows what is inside, a click closes it
//   again. Every summary is at least 44 px high (a touch target). The age calculator here covers only ages from 18
//   since 18 December 2026 and has no block "Alle Altersgruppen" (that is on "Nach dem Feuerkurs":
//   nach-dem-feuerkurs.spec.ts).
// - With every block open and a measured rod chosen in the lifetime calculator (its line below the choice shown, since
//   22 December 2026), axe finds no WCAG 2.1 A/AA violation (seiten.spec.ts checks the page as loaded, the blocks
//   closed). In both projects: the contrast of what the blocks and the line show depends on the colour scheme.
// - On a phone (390 × 844, as loaded, nothing scrolled) the heading of the lifetime calculator, its one sentence and the
//   choice „Welcher Stab?“ / "Which rod?", the first step in the calculator, are in view (operator's decision of
//   22 December 2026), in both languages. Since M49 of package 2 (31 December 2026) right under the H1 two secondary
//   buttons (p.kopf-sprung, "knopf knopf-zweit"), „Lebensdauer“ and „Stablänge nach Alter“ / "Rod life" and "Rod
//   length by age", the starts of the H2 of the two calculators, to #rechner-lebensdauer and #rechner-alter: they come
//   before the calculators, so the choice is the first step in the calculator, no longer the first of the page. Both
//   buttons are wholly in the first screen too, so that both purposes of the page are seen without scrolling; at 320 px
//   they do not touch each other (side by side or one under the other, apart by at least GAP px) and stay in the
//   viewport; one click on the second brings the H2 of the age calculator into view, as the target of the page.
// - Every page links the calculators in its own language and directly: /rechner/ or /en/calculators/, with the anchor
//   of a calculator (#rechner-lebensdauer, #rechner-alter) or without; no link goes to an old anchor on the comparison
//   page (#rechner, #calculators, and those of the calculators, which stay there as empty spans so that check-site lets
//   such links pass), none turns into "(Artikel folgt)". The test method links the lifetime calculator, the privacy
//   policy and the 404 page link the page, articles link the lifetime calculator, and since 29 December 2026 the start
//   pages link the lifetime calculator („Wie lange hält mein Stab?“ / "How long will my rod last?" in „Was suchst du?“,
//   in place of the button „Zu den Rechnern“ to the page). Since 18 December 2026
//   the texts link the age calculator for children and teenagers on "Nach dem Feuerkurs" (#rechner-alter there), in
//   their own language: the test method and articles of each language do, and the link from the article for parents
//   lands on it. Since 23 December 2026 links may also go to #stab-uebrig, „Wie viel Stab bleibt übrig?“ in the lifetime
//   calculator, which stands only on the calculators pages (since 27 December 2026 neither start page links it: the
//   line „Stab“ / "Rod" of their set leads to the buying guide, checked in betreiber-bilder.spec.ts). That every anchor
//   exists on its page is checked by check-site (npm test).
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
/** „Wie viel Stab bleibt übrig?“ in the lifetime calculator, only on the calculators pages (since 23 December 2026). */
const STAB_UEBRIG = '#stab-uebrig';
/** The age calculator for children and teenagers on the page after the fire-lighting course, per language. */
const ALTERSRECHNER_KINDER: Record<Sprache, string> = {
  de: 'nach-dem-feuerkurs/#rechner-alter',
  en: 'en/after-the-fire-lighting-course/#rechner-alter',
};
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

  test('the collapsible blocks are closed as loaded and open by click and keyboard, showing formula and parameters; summaries at least 44 px high', async ({
    page,
  }) => {
    await page.goto(SEITE.de);
    const bloecke = page.locator('details.aufklapp');
    await expect(bloecke).toHaveCount(2);
    const [formel, parameter] = [0, 1].map((i) => bloecke.nth(i));
    const inhalte = {
      formel: formel.locator('ol.formel li'),
      parameter: parameter.locator('table'),
    };

    // As loaded: closed, nothing of what is inside shown, but the summaries.
    for (const block of [formel, parameter]) await expect(block).not.toHaveAttribute('open');
    await expect(inhalte.formel.first()).toBeHidden();
    await expect(inhalte.parameter).toBeHidden();
    const hoehen = await bloecke
      .locator('summary')
      .evaluateAll((alle) =>
        alle.map((s) => ({ text: (s.textContent ?? '').trim(), hoehe: s.getBoundingClientRect().height })),
      );
    expect(hoehen.map((h) => h.text)).toEqual(['So rechnet der Rechner', 'Parameter']);
    expect(
      hoehen.filter((h) => h.hoehe < 44),
      'summaries lower than 44 px',
    ).toEqual([]);

    // A click opens the first, Enter the second; a click closes the first again and Space opens it once more.
    await formel.locator('summary').click();
    await expect(formel).toHaveAttribute('open', '');
    await expect(inhalte.formel.first()).toBeVisible();
    expect(await inhalte.formel.count(), 'steps of the formula').toBeGreaterThanOrEqual(5);
    await parameter.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(parameter).toHaveAttribute('open', '');
    await expect(inhalte.parameter).toBeVisible();
    await expect(parameter.locator('caption')).toBeVisible();

    // A click on the summary closes the block again, Space opens it.
    await formel.locator('summary').click();
    await expect(formel).not.toHaveAttribute('open');
    await expect(inhalte.formel.first()).toBeHidden();
    await formel.locator('summary').focus();
    await page.keyboard.press('Space');
    await expect(formel).toHaveAttribute('open', '');
    await expect(inhalte.formel.first()).toBeVisible();
  });
});

test('calculators page: with every collapsible block open and a measured rod chosen, axe finds no violation', async ({
  page,
}) => {
  await page.goto(SEITE.de);
  await allesAufklappen(page);
  await page.locator('[data-rechner="lebensdauer"] select[data-stab]').selectOption('stab-silent-bushcraft-xxxl');
  await expect(page.locator('#ld-stab-info')).toHaveText('Nutzbare Grifflänge 11,5 cm, kein Schnurloch');
  await expect(page.locator('#ld-stab-info')).toBeVisible();
  // Control: what the blocks hold is shown (the table of the parameters; the age table is on "Nach dem Feuerkurs").
  await expect(page.locator('details.aufklapp table')).toHaveCount(1);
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
    /** The pages with „Wie viel Stab bleibt übrig?“ (its id). */
    const mitStabUebrig: string[] = [];
    /**
     * Per page (path without base) the targets of the links to the calculators page in its main content (not those of
     * header and footer, which every page has): '' for the page, else the anchor.
     */
    const ziele = new Map<string, string[]>();
    /** Per page the links in its main content to the age calculator for children (ALTERSRECHNER_KINDER), by language. */
    const kinderZiele = new Map<string, Sprache[]>();
    for (const pfad of pfade) {
      const antwort = await request.get(pfad);
      expect(antwort.status(), `/${pfad}`).toBe(pfad === UNBEKANNT ? 404 : 200);
      const html = await antwort.text();
      const sprache = pfad === UNBEKANNT ? 'de' : spracheAusPfad(pfad);
      if (html.includes(`id="${STAB_UEBRIG.slice(1)}"`)) mitStabUebrig.push(pfad);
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
        const kinder = (Object.keys(ALTERSRECHNER_KINDER) as Sprache[]).find(
          (s) => ALTERSRECHNER_KINDER[s] === ziel + u.hash,
        );
        if (kinder && kinder !== sprache)
          funde.push(`/${pfad}: link to the age calculator of the other language ${a.href}`);
        if (kinder && imInhalt.has(a.href)) kinderZiele.set(pfad, [...(kinderZiele.get(pfad) ?? []), kinder]);
        if (!Object.values(SEITE).includes(ziel)) continue;
        if (ziel !== SEITE[sprache]) funde.push(`/${pfad}: link to the calculators of the other language ${a.href}`);
        if (u.hash && ![...ANKER, STAB_UEBRIG].includes(u.hash))
          funde.push(`/${pfad}: link to an anchor of no calculator ${a.href}`);
        if (imInhalt.has(a.href)) ziele.set(pfad, [...(ziele.get(pfad) ?? []), u.hash]);
      }
    }
    expect(funde).toEqual([]);

    // Control, from the texts: the test method links the lifetime calculator and the age calculator for children on
    // "Nach dem Feuerkurs", the privacy policy and the 404 page link the page, the start pages the lifetime calculator,
    // and in each language articles link the lifetime calculator and the age calculator for children.
    const verlinkt = (pfad: string) => [...new Set(ziele.get(pfad) ?? [])].sort();
    for (const [pfad, sprache] of [
      ['testmethode/', 'de'],
      ['en/test-method/', 'en'],
    ] as const) {
      expect(verlinkt(pfad), `/${pfad}`).toContain('#rechner-lebensdauer');
      expect(kinderZiele.get(pfad), `/${pfad}: age calculator for children`).toContain(sprache);
    }
    for (const pfad of ['datenschutz/', 'en/privacy/', UNBEKANNT]) {
      expect(verlinkt(pfad), `/${pfad}`).toContain('');
    }
    for (const pfad of ['', 'en/']) expect(verlinkt(pfad), `/${pfad}`).toEqual(['#rechner-lebensdauer']);
    // „Wie viel Stab bleibt übrig?“ only on the calculators pages (the sets of the start pages link articles since
    // 27 December 2026).
    expect(mitStabUebrig.sort(), `pages with ${STAB_UEBRIG}`).toEqual(Object.values(SEITE).sort());
    const istArtikel = (p: string, sprache: Sprache) =>
      spracheAusPfad(p) === sprache && /^(?:en\/)?blog\/(?!zielgruppe\/|audience\/)[^/]+\/$/.test(p);
    for (const sprache of ['de', 'en'] as const) {
      const artikel = [...ziele].filter(([p]) => istArtikel(p, sprache));
      expect(
        [...new Set(artikel.flatMap(([, h]) => h).filter(Boolean))],
        `anchors on the calculators page linked from ${sprache} articles: ${artikel.map(([p]) => p).join(', ')}`,
      ).toContain('#rechner-lebensdauer');
      expect(
        [...kinderZiele].filter(([p]) => istArtikel(p, sprache)).map(([p]) => p),
        `${sprache} articles linking the age calculator for children`,
      ).not.toEqual([]);
    }

    // Followed from the article for parents: the age calculator for children on "Nach dem Feuerkurs", its heading the
    // target and in view.
    await page.goto('blog/feuerstahl-mit-kindern/');
    await page.getByRole('main').locator(`a[href$="${ALTERSRECHNER_KINDER.de}"]`).first().click();
    await expect(page).toHaveURL(/\/nach-dem-feuerkurs\/#rechner-alter$/);
    await expect(page.locator(':target')).toHaveId('rechner-alter');
    await expect(
      page.getByRole('heading', { level: 2, name: 'Stablänge nach Alter: Welche Größe passt?' }),
    ).toBeInViewport();
  },
);

/** The two jump buttons under the H1 of the calculators page (M49), per language, in order. */
const SPRUENGE: Record<Sprache, [string, string][]> = {
  de: [
    ['Lebensdauer', '#rechner-lebensdauer'],
    ['Stablänge nach Alter', '#rechner-alter'],
  ],
  en: [
    ['Rod life', '#rechner-lebensdauer'],
    ['Rod length by age', '#rechner-alter'],
  ],
};
/** The least room between the two jump buttons, in px, at 320 px. */
const GAP = 4;

test.describe('calculators page on a phone', { tag: NUR_MOBIL_HELL }, () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the two jump buttons under the H1, the heading of the lifetime calculator, its sentence and the choice of the rod are in the first screen; the buttons apart at 320 px; the second leads to the age calculator; in both languages', async ({
    page,
  }) => {
    for (const [sprache, auswahl] of [
      ['de', 'Welcher Stab?'],
      ['en', 'Which rod?'],
    ] as const) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(SEITE[sprache]);
      // M49: the jump paragraph right after the H1, its two secondary buttons, each named like the start of the H2 it
      // leads to
      const spruenge = page.locator('main h1 + p.kopf-sprung').getByRole('link');
      expect(
        await spruenge.evaluateAll((as) =>
          as.map((a) => {
            const ziel = document.getElementById(decodeURIComponent((a.getAttribute('href') ?? '').slice(1)));
            return {
              text: (a.textContent ?? '').replace(/\s+/g, ' ').trim(),
              href: a.getAttribute('href'),
              klasse: a.className,
              ziel: ziel ? `${ziel.tagName} ${(ziel.textContent ?? '').trim().split(':')[0]}` : null,
            };
          }),
        ),
        `${sprache}: the jump buttons under the H1`,
      ).toEqual(
        SPRUENGE[sprache].map(([text, href]) => ({ text, href, klasse: 'knopf knopf-zweit', ziel: `H2 ${text}` })),
      );
      for (const [text] of SPRUENGE[sprache])
        await expect(
          page.getByRole('link', { name: text, exact: true }),
          `${sprache}: the button „${text}“ in the first screen`,
        ).toBeInViewport({ ratio: 1 });
      const rechner = page.locator('[data-rechner="lebensdauer"]');
      const teile = {
        heading: rechner.getByRole('heading', { level: 2 }),
        sentence: rechner.locator('h2 + p'),
        label: rechner.locator('label[for="ld-stab"]'),
        choice: rechner.getByRole('combobox', { name: auswahl }),
      };
      expect(await page.evaluate(() => [innerWidth, innerHeight, scrollY])).toEqual([390, 844, 0]);
      for (const [name, teil] of Object.entries(teile))
        await expect(teil, `${sprache}: ${name}`).toBeInViewport({ ratio: 1 });

      // 320 px: the two buttons apart, side by side or one under the other, both in the viewport
      await page.setViewportSize({ width: 320, height: 844 });
      await page.waitForFunction(() => document.documentElement.clientWidth === 320);
      const [a, b] = await spruenge.evaluateAll((as) =>
        as.map((x) => {
          const r = x.getBoundingClientRect();
          return { links: r.left, rechts: r.right, oben: r.top, unten: r.bottom };
        }),
      );
      const abstand = Math.max(b!.links - a!.rechts, b!.oben - a!.unten);
      expect(
        abstand,
        `${sprache}: room between the two buttons at 320 px; ${JSON.stringify([a, b])}`,
      ).toBeGreaterThanOrEqual(GAP);
      expect(
        [a!.links >= 0, b!.links >= 0, a!.rechts <= 320, b!.rechts <= 320],
        `${sprache}: both buttons in the viewport at 320 px`,
      ).toEqual([true, true, true, true]);

      // one click on the second button: the H2 of the age calculator is the target and in view
      await page.setViewportSize({ width: 390, height: 844 });
      const [alter, anker] = SPRUENGE[sprache][1]!;
      const h2 = page.locator(`h2${anker}`);
      await expect(h2, `${sprache}: the H2 of the age calculator out of view before (control)`).not.toBeInViewport();
      await page.getByRole('link', { name: alter, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${anker}$`));
      await expect(page.locator(':target'), `${sprache}: the target`).toHaveId(anker.slice(1));
      await expect(h2, `${sprache}: the H2 of the age calculator in view`).toBeInViewport();
    }
  });
});
