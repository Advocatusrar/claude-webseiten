// The comparison page shows intro, test status, products, calculators and test method in this order. Since 17 December
// 2026 the status box "Stand der Tests" stands in the text block of the head (the approved outline of package 2): after
// the lead and the jump button, before the photo, which stands beside the text block on wide screens; that the box
// comes before the photo on a phone is measured in messdaten.spec.ts (first screen of a phone, 390 × 844). The
// calculators have a page of their own (/rechner/) since 6 December 2026: the section of the comparison page is a short
// pointer to it, since M38 of package 2 (31 December 2026) right after "Produkte im Vergleich" and before "So teste ich"
// (both languages: tests/unit/vergleichstest-sprung.test.ts), and the old anchors still land there, on both comparison
// pages: that of the section (#rechner, English #calculators) and those of the calculators (#rechner-lebensdauer,
// #rechner-alter, empty spans at the start of the section); near the end of the page the browser scrolls as far as it
// can, so the anchor is at the top of the viewport or the page scrolled to its end, the heading in view either way. On
// a wide screen the jump button to the sets is the only filled control in the first screen (M38; on a phone:
// messdaten.spec.ts). The meta description names what the page has, in both languages. The calculators page and the links to it from other pages:
// rechner-seite.spec.ts.
import { expect, test, type Page } from '@playwright/test';
import { gefuellteImBild } from './gefuellte-knoepfe';
import { NUR_MOBIL_HELL } from './projekte';
import { SEITENKOPF } from './seitenkoepfe';

// "So teste ich": the site speaks in the first person of the operator (decision 4 in docs/zieldefinition.md).
/** The blocks of the page after the breadcrumbs: the head (title, lead, jump button, status box, photo), then the sections. */
const REIHENFOLGE = ['Einleitung', 'Produkte im Vergleich', 'Rechner', 'So teste ich'];
/** The text block of the head, in order: lead, jump button, status box (by its label). */
const KOPF = ['Einleitung', 'Knopf', 'Stand der Tests'];
/** The old anchors of the calculators, which stood on the comparison pages until 6 December 2026 (both languages). */
const RECHNER_ANKER = ['rechner-lebensdauer', 'rechner-alter'];

/** Jumps to `anker` on the page loaded, as a link on the page would, from the top of the page. */
async function springe(page: Page, anker: string) {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.evaluate((a) => {
    location.hash = a;
  }, anker);
}

/**
 * After a jump to `anker`: it is the target and the only element with its id, it is the section `abschnitt` or stands
 * in it, the page has scrolled to it (polled: after loading the browser scrolls a moment later): its top at the top of
 * the viewport, or, where the page ends before it could get there (the section stands near the end since M38 of
 * package 2), the page scrolled to its end with the anchor in view; and the H2 `titel` of the section is in view.
 */
async function gelandet(page: Page, anker: string, abschnitt: string, titel: string) {
  const ziel = page.locator(`#${abschnitt}`);
  await expect(ziel).toHaveJSProperty('tagName', 'SECTION');
  await expect(page.locator(':target')).toHaveId(anker);
  await expect(page.locator(`#${anker}`)).toHaveCount(1);
  if (anker !== abschnitt) await expect(ziel.locator(`#${anker}`), `#${anker} in #${abschnitt}`).toHaveCount(1);
  await expect
    .poll(
      () =>
        page.locator(':target').evaluate((el) => {
          const oben = el.getBoundingClientRect().top;
          const ende = scrollY >= document.documentElement.scrollHeight - innerHeight - 1;
          return Math.abs(oben) <= 1 || (ende && oben > 0 && oben < innerHeight)
            ? 'there'
            : `top ${oben}, at the end ${ende}`;
        }),
      { message: `#${anker} at the top of the viewport, or the page at its end with #${anker} in view` },
    )
    .toBe('there');
  await expect(ziel.getByRole('heading', { level: 2 })).toHaveText(titel);
  await expect(ziel.getByRole('heading', { level: 2 })).toBeInViewport();
}

test.describe('Vergleichstest', () => {
  test('shows intro, test status, products, calculators and test method in this order; on a wide screen one filled button in the first screen, to the sets', async ({
    page,
  }) => {
    await page.goto('vergleichstest/');

    const bloecke = await page.evaluate(() => {
      const namen: string[] = [];
      // the title, the lead and its photo may stand together in a head block (.seiten-kopf-bild): one block, the intro
      const h1 = document.querySelector('main h1');
      const kopf = h1?.parentElement?.matches('.seiten-kopf-bild') ? h1.parentElement : null;
      for (let el = kopf ?? h1?.nextElementSibling; el; el = el.nextElementSibling) {
        if (el.querySelector(':scope > p.lead, :scope > .prose > p.lead')) namen.push('Einleitung');
        else if (el.matches('aside')) namen.push(el.getAttribute('aria-label') ?? 'aside');
        else if (el.matches('section')) namen.push(el.querySelector(':scope > h2')?.textContent?.trim() ?? 'section');
        else namen.push(el.tagName.toLowerCase());
      }
      // The head: its children (title, text block, photo) and the children of its text block.
      const name = (el: Element) =>
        el.matches('p.lead')
          ? 'Einleitung'
          : el.matches('p.kopf-sprung')
            ? 'Knopf'
            : el.matches('aside')
              ? (el.getAttribute('aria-label') ?? 'aside')
              : el.matches('.prose')
                ? 'Text'
                : el.tagName.toLowerCase();
      return {
        namen,
        kopf: [...(kopf?.children ?? [])].map(name),
        text: [...(kopf?.querySelector(':scope > .prose')?.children ?? [])].map(name),
        asides: document.querySelectorAll('main aside').length,
      };
    });
    expect(bloecke.namen).toEqual(REIHENFOLGE);
    expect(bloecke.kopf, 'the head: title, text block, photo').toEqual(['h1', 'Text', 'picture']);
    expect(bloecke.text, 'the text block of the head').toEqual(KOPF);
    expect(bloecke.asides, 'asides in <main>: the status box only').toBe(1);

    // The visual order matches the document order (no CSS reordering).
    const teile = [
      page.locator('main p.lead'),
      page.locator('main p.kopf-sprung'),
      page.locator('main aside[aria-label="Stand der Tests"]'),
      ...REIHENFOLGE.slice(1).map((titel) =>
        page.locator('main section').filter({ has: page.getByRole('heading', { level: 2, name: titel, exact: true }) }),
      ),
    ];
    const namen = [...KOPF, ...REIHENFOLGE.slice(1)];
    const kaesten = [];
    for (const teil of teile) {
      await expect(teil).toHaveCount(1);
      kaesten.push(await teil.boundingBox());
    }
    const oben = kaesten.map((k) => k?.y ?? NaN);
    for (let i = 1; i < oben.length; i++) expect(oben[i], namen[i]).toBeGreaterThan(oben[i - 1]);

    // On a wide screen the photo stands beside the text block, to the right of the status box (on a phone below it:
    // messdaten.spec.ts).
    if (await page.evaluate(() => matchMedia('(min-width: 40rem)').matches)) {
      // M38: the jump button to the sets the only filled control of the content in the first screen, as loaded (the
      // header marks the current page by a filled pill: gefuellte-knoepfe.ts)
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      expect(await page.evaluate(gefuellteImBild, 'main'), 'filled controls of <main> in the first screen').toEqual([
        { text: 'Zu den gemessenen Sets', href: '#sets', tag: 'A' },
      ]);
      const foto = await page.locator('.seiten-kopf-bild > picture img').boundingBox();
      const kasten = kaesten[2]!;
      expect(foto, 'the photo of the head').not.toBeNull();
      expect(foto!.x, 'the photo right of the status box').toBeGreaterThanOrEqual(kasten.x + kasten.width - 0.5);
      expect(foto!.y, 'the photo beside the text block, not below it').toBeLessThan(kasten.y + kasten.height);
    }
  });

  test(
    'the old anchors still land on the section of the calculators, on the English page too, whose link leads to their page',
    { tag: NUR_MOBIL_HELL },
    async ({ page }) => {
      // Without smooth scrolling: where an anchor lands does not depend on it, and in Chromium a jump right after a
      // smooth scroll has landed often does not scroll at all (12 of 18 jumps, measured on 6 December 2026).
      await page.emulateMedia({ reducedMotion: 'reduce' });

      // English: loaded with the anchor of a calculator (a bookmark), then the other one and that of the section.
      await page.goto(`en/comparison/#${RECHNER_ANKER[0]}`);
      await gelandet(page, RECHNER_ANKER[0], 'calculators', 'Calculators');
      for (const anker of [RECHNER_ANKER[1], 'calculators']) {
        await springe(page, anker);
        await gelandet(page, anker, 'calculators', 'Calculators');
      }

      // German: loaded with the anchor of the section, then those of the calculators.
      await page.goto('vergleichstest/#rechner');
      await gelandet(page, 'rechner', 'rechner', 'Rechner');
      for (const anker of RECHNER_ANKER) {
        await springe(page, anker);
        await gelandet(page, anker, 'rechner', 'Rechner');
      }

      await page.locator('#rechner').getByRole('link', { name: 'Zu den Rechnern' }).click();
      await expect(page).toHaveURL(/\/rechner\/$/);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(SEITENKOPF.rechner.de.h1);
    },
  );

  // The head only, no layout: one project is enough. With measured sets the meta description names the overview of the
  // set cards, "Produktübersicht" / "product overview", not a table (operator's decision 2 of 18 December 2026; the
  // general product table is empty and not on the page), the test method and the calculators. Its exact wording with
  // the real data: tests/unit/messdaten.test.ts.
  test(
    'the meta description names the product overview, test method and calculators, no table, and has at most 155 characters (German and English)',
    { tag: NUR_MOBIL_HELL },
    async ({ page }) => {
      for (const { pfad, woerter, tabelle } of [
        { pfad: 'vergleichstest/', woerter: ['Produktübersicht', 'Testmethode', 'Rechner'], tabelle: /tabelle/i },
        {
          pfad: 'en/comparison/',
          woerter: ['product overview', 'test method', 'calculators'],
          tabelle: /\btables?\b/i,
        },
      ]) {
        await page.goto(pfad);
        const beschreibung = (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';

        expect([...beschreibung].length, `/${pfad}`).toBeGreaterThan(0);
        expect([...beschreibung].length, `/${pfad}`).toBeLessThanOrEqual(155);
        for (const wort of woerter) expect(beschreibung, `/${pfad}: ${wort}`).toContain(wort);
        expect(beschreibung, `/${pfad}: a table`).not.toMatch(tabelle);
        await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', beschreibung);
      }
    },
  );
});
