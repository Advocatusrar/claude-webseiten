// Every page from the sitemap: loads, has exactly one H1, no JS errors, no horizontal
// scrolling, and no WCAG 2.1 A/AA violations found by axe. A caption of a photo in an article text (an em right after
// the img in the same paragraph, .prose img + em) is visible below the photo; that it exists is checked by
// bilder.spec.ts. Measured in both projects: the narrow and the wide layout differ.
// Besides, the target group pages with articles that are out of search (operator's decision of 1 January 2027): online,
// linked from the blog filter, but noindex and so no longer in the sitemap; they get the same checks as before.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import {
  veroeffentlichte,
  ZIELGRUPPE_EN,
  ZIELGRUPPEN_IN_SUCHE,
  zielgruppenMitEnglischerSeite,
  zielgruppenPfad,
  zielgruppenVon,
} from './artikelquellen';
import { seitenAusSitemap } from './hilfen';

/** Target group pages out of search with published articles, German and English (path without base). */
const AUSSERHALB_DER_SUCHE = [
  ...Object.keys(ZIELGRUPPE_EN)
    .filter((z) => !ZIELGRUPPEN_IN_SUCHE.includes(z))
    .filter((z) => veroeffentlichte('de').some((a) => zielgruppenVon(a).includes(z)))
    .map((z) => zielgruppenPfad(z, 'de')),
  ...zielgruppenMitEnglischerSeite()
    .filter((z) => !ZIELGRUPPEN_IN_SUCHE.includes(z))
    .map((z) => zielgruppenPfad(z, 'en')),
];

test('the sitemap lists the main pages', async ({ request }) => {
  const seiten = await seitenAusSitemap(request);
  for (const teil of [
    '/vergleichstest/',
    '/testmethode/',
    '/en/test-method/',
    '/rechner/',
    '/en/calculators/',
    '/set-finder/',
    '/en/set-finder/',
    '/blog/',
    '/ueber-mich/',
    '/en/about/',
    '/nach-dem-feuerkurs/',
    '/en/after-the-fire-lighting-course/',
    '/unnuetzes-wissen/',
    '/en/useless-knowledge/',
    '/kontakt/',
    '/impressum/',
    '/datenschutz/',
  ]) {
    expect(
      seiten.some((s) => s.endsWith(teil)),
      teil,
    ).toBe(true);
  }
});

test('all pages are accessible and intact', async ({ page, request }) => {
  test.setTimeout(120_000);
  const sitemap = await seitenAusSitemap(request);
  expect(sitemap.length).toBeGreaterThan(5);
  expect(AUSSERHALB_DER_SUCHE.length, 'Zielgruppenseiten außerhalb der Suche').toBeGreaterThan(0);
  const seiten = [...sitemap, ...AUSSERHALB_DER_SUCHE.filter((p) => !sitemap.some((s) => s.endsWith(`/${p}`)))];

  for (const pfad of seiten) {
    await test.step(pfad, async () => {
      const fehler: string[] = [];
      page.removeAllListeners('pageerror');
      page.on('pageerror', (e) => fehler.push(e.message));

      const antwort = await page.goto(pfad);
      expect(antwort?.status(), pfad).toBe(200);
      await expect(page.locator('h1'), pfad).toHaveCount(1);

      const breite = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(breite, `${pfad}: horizontales Scrollen`).toBeLessThanOrEqual(0);

      const unterschriften = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('.prose img + em')].map((em) => {
          const s = getComputedStyle(em);
          const r = em.getBoundingClientRect();
          const bild = em.previousElementSibling!.getBoundingClientRect();
          const sichtbar =
            s.display !== 'none' && s.visibility === 'visible' && Number(s.opacity) > 0 && r.width > 0 && r.height > 0;
          return { text: em.textContent, sichtbar, unterDemBild: r.top >= bild.bottom - 0.5 };
        }),
      );
      expect(
        unterschriften.filter((u) => !u.sichtbar || !u.unterDemBild),
        `${pfad}: Bildunterschriften nicht sichtbar unter dem Bild`,
      ).toEqual([]);

      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      const verstoesse = axe.violations.map((v) => `${v.id} (${v.nodes.length}x): ${v.help}`);
      expect(verstoesse, pfad).toEqual([]);

      expect(fehler, pfad).toEqual([]);
    });
  }
});
