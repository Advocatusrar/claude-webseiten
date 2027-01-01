// Every page the site delivers, with larger type on narrow screens (WCAG 1.4.4 and 1.4.10): the page does not scroll
// sideways, no visible element and no character reaches outside the viewport, and no text is cut off by an ancestor
// that clips its overflow. Horizontal scroll areas (.tabelle-scroll) may scroll, but only inside the viewport, and an
// area that really scrolls must take the keyboard focus. The net under the targeted specs for the navigation
// (nav-schriftgroesse.spec.ts) and the calculators (rechner-schriftgroesse.spec.ts): three such faults were found one
// after the other, each by chance, and this spec looks at every page instead. Widths BREITEN_ALLE_SEITEN (320 and
// 360 px), each with the default font size and with both ways to get larger type (schriftgroesse.ts). What counts as
// visible, clipped or a scroll area: ueberlauf.ts.
//
// One test per page and type size, so the time grows with the number of pages in small steps that the shards of the
// CI share. The pages come from the source (seitenliste.ts), so new pages and articles are checked without a list to
// keep; the first test checks against the crawler (crawl.ts: every sitemap page in both languages, every other page
// the site links to and the 404 page) that they are exactly the pages the site delivers. The second does the same for
// the pages with stacked tables (TABELLEN_SEITEN) and those with the cards of the sets (KARTEN), which
// tabellen-schriftgroesse.spec.ts checks at twice the size.
//
// Not checked on purpose: breaks in the middle of a word. Long compounds in running text, such as
// "Datenverarbeitungsvereinbarung", have to break at 320 px with large type, and hyphenation depends on dictionaries the
// test browser may not have. The controls are checked for that by the targeted specs.
//
// Both start pages also at twice the normal size (VERDOPPELUNGEN) at STARTSEITEN_DOPPELT.breiten (320 px), with the
// same checks: they set the most short pieces side by side (proof strip numbers, target group chips with "(noch keine
// Artikel)"). Kept as a guard against a reported bug in the target group cards that the redesign of 11 December 2026
// removed: "Noch keine Artikel" did not wrap and the page scrolled sideways.
//
// The same at twice the normal size on the pages of DOPPELT_GEMELDET (320 px): the product pages with the cards of
// strengths and weaknesses (EIGENSCHAFTEN, checked against the crawler in the second test) and the article on using a
// rod, each in one page load as loaded, with every collapsible block open and then with BREITE_SCHRIFT (DejaVu Sans, the
// font of the CI) forced, checked to be the font drawn. Reported bug of 31 December 2026: at 320 px and 200 % the points
// of the German page of the Beast 8 pushed it sideways, by 5 px in Inter and 21 px in DejaVu Sans.
//
// Articles whose text begins with the H2 „Kurz gesagt“ / “In short” (KURZ_GESAGT_SEITEN, from the source): in the same
// page load at the default font size, the viewport then set to a phone screen of 390 × 844 px (as CLAUDE.md measures,
// „Übersichtlichkeit bei sichtbaren Änderungen“), the first point of that summary ends on the first screen, as loaded,
// not scrolled (operator, 18 December 2026: „Kurz gesagt“ before the title photo). On the article on using a rod, German
// and English (GANZ_IM_ERSTEN_BILDSCHIRM), the whole summary does, up to the next H2 (operator's approval of
// 23 December 2026, package 10 no. 14: readers get the answer without scrolling); in German it may reach 860 px
// (operator, 24 December 2026), the first point not. Not on the edge (1 January 2027): the same holds with every line
// of text 2 % wider (BREITER), in the page font and with BREITE_SCHRIFT (DejaVu Sans, the font of the CI) forced, there
// with the date line of the article on three lines. Reported bug: in the CI the date line „Veröffentlicht: … ·
// Aktualisiert: …“ ran a little wider than in DejaVu Sans here, took a third line, and the German summary ended at
// 883.09 px (shard 3 of the CI on 1 January 2027).
//
// The tests set their own viewport and measure layout only, so they run in one project (SCHMAL_GROSS in projekte.ts),
// and projekt-gleich.spec.ts checks every page at these widths and type sizes for the same layout in both.
import { readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import { artikelPfad, quellartikel } from './artikelquellen';
import { htmlSeiten, test } from './crawl';
import { schriftenDesTexts } from './hero-funken';
import { ohneBasisPfad, spracheAusPfad, type Sprache } from './hilfen';
import { SCHMAL_GROSS } from './projekte';
import {
  BREITE_SCHRIFT,
  BREITEN_ALLE_SEITEN,
  DOPPELT_GEMELDET,
  EIGENSCHAFTEN,
  KARTEN,
  laden,
  NORMALE_WURZEL,
  SCHRIFTEN,
  STARTSEITEN_DOPPELT,
  VERDOPPELUNGEN,
  type Vergroesserung,
} from './schriftgroesse';
import { ALLE_SEITEN, TABELLEN_SEITEN } from './seitenliste';
import { allesAufklappen, breiteSchrift } from './tabellen';
import { seitenlage, type Seitenlage } from './ueberlauf';

const nachPfad = <T extends { pfad: string }>(a: T, b: T) => (a.pfad < b.pfad ? -1 : a.pfad > b.pfad ? 1 : 0);

test(
  'the pages checked are exactly the HTML pages the site delivers, with their status',
  SCHMAL_GROSS,
  async ({ crawl, baseURL }) => {
    const ohneBasis = (adresse: string) => ohneBasisPfad(adresse, baseURL!);
    const geliefert = htmlSeiten(crawl)
      .map((a) => ({ pfad: ohneBasis(a.url), status: a.status }))
      .sort(nachPfad);
    expect(
      ALLE_SEITEN.map(({ pfad, status }) => ({ pfad, status })),
      'pages from src/ (seitenliste.ts) and pages from the crawler',
    ).toEqual(geliefert);

    // Control: every sitemap page, pages in both languages and the 404 page are among the pages checked.
    const pfade = new Set(ALLE_SEITEN.map((s) => s.pfad));
    expect(
      crawl.sitemap.map(ohneBasis).filter((p) => !pfade.has(p)),
      'sitemap pages not checked',
    ).toEqual([]);
    expect(crawl.sitemap.length, 'sitemap pages').toBeGreaterThan(5);
    expect(pfade.has(ohneBasis(crawl.unbekannt)), '404 page checked').toBe(true);
    expect([...new Set([...pfade].map((p) => spracheAusPfad(p)))].sort(), 'languages checked').toEqual(['de', 'en']);
  },
);

/** An element with both classes of a stacked table area (STAPEL in schriftgroesse.ts) in delivered HTML. */
function hatStapel(html: string): boolean {
  return [...html.matchAll(/<[a-z][^>]*?\sclass\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].some((m) => {
    const klassen = (m[1] ?? m[2]).split(/\s+/);
    return klassen.includes('tabelle-scroll') && klassen.includes('tabelle-stapel');
  });
}

test(
  'the pages with stacked tables found in src/ are exactly the HTML pages the site delivers with stacked tables; the same for the cards of the sets',
  SCHMAL_GROSS,
  async ({ crawl, baseURL }) => {
    const geliefert = htmlSeiten(crawl)
      .filter((a) => hatStapel(a.text ?? ''))
      .map((a) => ohneBasisPfad(a.url, baseURL!))
      .sort();
    expect([...TABELLEN_SEITEN], 'pages with stacked tables from src/ (seitenliste.ts) and from the crawler').toEqual(
      geliefert,
    );
    // Control: the stacked tables of the calculators (in their closed collapsible blocks) are found in the delivered
    // HTML.
    expect(geliefert, 'pages with stacked tables from the crawler').toContain('rechner/');
    // The cards of the sets (KARTEN in schriftgroesse.ts), which tabellen-schriftgroesse.spec.ts checks the same way:
    // exactly on the pages the site delivers with them.
    const mitKarten = htmlSeiten(crawl)
      .filter((a) => /<ul\b[^>]*\sclass="set-karten"/.test(a.text ?? ''))
      .map((a) => ohneBasisPfad(a.url, baseURL!))
      .sort();
    expect([...KARTEN.seiten].sort(), 'pages with the cards of the sets in KARTEN and from the crawler').toEqual(
      mitKarten,
    );
    // The same for the cards of strengths and weaknesses of the product pages (EIGENSCHAFTEN), which this spec checks
    // at twice the size.
    const mitEigenschaften = htmlSeiten(crawl)
      .filter((a) => /<div\b[^>]*\sclass="karte-eig[\s"]/.test(a.text ?? ''))
      .map((a) => ohneBasisPfad(a.url, baseURL!))
      .sort();
    expect(
      [...EIGENSCHAFTEN.seiten].sort(),
      'pages with the cards of strengths and weaknesses in EIGENSCHAFTEN and from the crawler',
    ).toEqual(mitEigenschaften);
  },
);

/** One page load per width with the checks of every page: no sideways scrolling, nothing outside, nothing cut off. */
async function pruefen(
  page: Page,
  seite: { pfad: string; status: number },
  schrift: Vergroesserung,
  breiten: readonly number[],
) {
  for (const breite of breiten) {
    const wo = `/${seite.pfad} at ${breite} px with ${schrift.name}`;
    await test.step(`${breite} px width`, async () => {
      await laden(page, schrift, { pfad: seite.pfad, breite, status: seite.status });
      pruefeLage(await page.evaluate(seitenlage, {}), wo, breite, schrift);
    });
  }
}

/** The checks of every page on one measurement of it (seitenlage), after a control of width, type size and the walk. */
function pruefeLage(l: Seitenlage, wo: string, breite: number, schrift: Vergroesserung) {
  // Control: the viewport has the width and the type the size of this case, and the walk reached the page.
  expect(l.viewport, `${wo}: viewport width`).toBe(breite);
  expect(l.wurzel, `${wo}: root font size`).toBe(schrift.wurzel);
  expect(l.elemente, `${wo}: visible elements measured`).toBeGreaterThan(20);
  expect(l.texte, `${wo}: text nodes measured`).toBeGreaterThan(10);

  expect.soft(l.scrollWidth - l.viewport, `${wo}: horizontal overflow of the page in px`).toBe(0);
  expect.soft(l.ausserhalb, `${wo}: visible elements and characters outside the viewport`).toEqual([]);
  expect.soft(l.abgeschnitten, `${wo}: text cut off by an ancestor with overflow hidden or clip`).toEqual([]);
  expect
    .soft(
      l.scrollbereiche
        .filter((s) => s.ueberstand > 0 && !s.fokussierbar)
        .map((s) => `${s.name}: scrolls ${s.ueberstand} px`),
      `${wo}: horizontal scroll areas that scroll but take no keyboard focus`,
    )
    .toEqual([]);
}

/**
 * A page of DOPPELT_GEMELDET in one load per width: the checks of every page as loaded, with every collapsible block
 * open, and with BREITE_SCHRIFT forced (where it is installed and drawn: the H1, and the points of the cards of
 * strengths and weaknesses where the page has them). Without the font the test notes it and checks no more.
 */
async function pruefenDoppelt(page: Page, seite: { pfad: string; status: number }, schrift: Vergroesserung) {
  for (const breite of DOPPELT_GEMELDET.breiten) {
    const wo = `/${seite.pfad} at ${breite} px with ${schrift.name}`;
    await test.step(`${breite} px width`, async () => {
      await laden(page, schrift, { pfad: seite.pfad, breite, status: seite.status });
      const punkte = await page.locator(EIGENSCHAFTEN.punkte).count();
      // Control: the points of the cards are there on exactly the pages listed with them.
      expect(punkte > 0, `${wo}: points of the cards of strengths and weaknesses`).toBe(
        (EIGENSCHAFTEN.seiten as readonly string[]).includes(seite.pfad),
      );
      pruefeLage(await page.evaluate(seitenlage, {}), `${wo}, as loaded`, breite, schrift);
      await allesAufklappen(page);
      pruefeLage(await page.evaluate(seitenlage, {}), `${wo}, every block open`, breite, schrift);
      // Probed in the H1 and the points: the box „Wo hakt es?“ of the article names Inter before the system font
      // (funkenhilfe.css), so forcing the page font does not reach it where Inter is installed.
      const { installiert, probe } = await breiteSchrift(page, [
        'main h1',
        ...(punkte > 0 ? [EIGENSCHAFTEN.punkte] : []),
      ]);
      if (!installiert) {
        test.info().annotations.push({
          type: `${BREITE_SCHRIFT} not installed`,
          description: `a text set in it is drawn with ${probe.join(', ') || 'nothing'}; not checked in it`,
        });
        return;
      }
      pruefeLage(await page.evaluate(seitenlage, {}), `${wo}, every block open, in ${BREITE_SCHRIFT}`, breite, schrift);
    });
  }
}

/** A phone screen as CLAUDE.md measures the first screen. */
const HANDY = { width: 390, height: 844 };
/**
 * The first line of an article text that begins with the summary, per language: an H2 whose text begins with
 * „Kurz gesagt“ / “In short” as whole words (written out, not taken from src/lib/kurz-gesagt.ts, which is under test).
 */
const KURZ_GESAGT: Record<Sprache, RegExp> = {
  de: /^##[ \t]+Kurz gesagt(?![\p{L}\p{N}])/u,
  en: /^##[ \t]+In short(?![\p{L}\p{N}])/u,
};
/** Published articles whose text begins with „Kurz gesagt“ / “In short” (path without base). */
const KURZ_GESAGT_SEITEN = new Set(
  (['de', 'en'] as const).flatMap((sprache) =>
    quellartikel(sprache)
      .filter((a) => {
        if (a.entwurf) return false;
        const rumpf = readFileSync(a.url, 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '');
        return KURZ_GESAGT[sprache].test(rumpf.split(/\r?\n/).find((z) => z.trim() !== '') ?? '');
      })
      .map(artikelPfad),
  ),
);

/**
 * Articles whose whole „Kurz gesagt“ / “In short” ends on the first screen, not only its first point (path without
 * base), each with the bottom edge in px the section may reach: the article on using a rod, which got the summary on
 * 23 December 2026 (package 10 no. 14). The German one up to 860 px (operator, 24 December 2026, rule in
 * .claude/rules/artikel.md): since that day both languages name four target groups (bushcraft added), and in German that
 * pushes the end of the summary to 858.2 px with Inter and 859.03 px with DejaVu Sans (as in the CI), just below the
 * screen. The English one stays at the height of the screen, and the first point stays on the screen on every page.
 * Each must be one of KURZ_GESAGT_SEITEN (checked below).
 */
const GANZ_IM_ERSTEN_BILDSCHIRM = new Map([
  ['blog/feuerstahl-benutzen/', 860],
  ['en/blog/how-to-use-a-ferro-rod/', HANDY.height],
]);

/**
 * The page as loaded, the viewport set to HANDY: the first point of „Kurz gesagt“ (the first item of the list right
 * after that H2, else the element after it) ends on the first screen; on the pages of GANZ_IM_ERSTEN_BILDSCHIRM every
 * element of the section does (from the H2 up to the next H2 or the end of its div.prose), above the edge of that page.
 * Positions in the page, so scrolling does not count.
 */
async function ersterPunktImErstenBildschirm(page: Page, pfad: string) {
  await page.setViewportSize(HANDY);
  const m = await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
    const h2 = document.querySelector('main article .prose > h2:first-child');
    const danach = h2?.nextElementSibling;
    const punkt = danach?.matches('ul, ol') ? danach.querySelector(':scope > li') : danach;
    const r = punkt?.getBoundingClientRect();
    // the whole section: its elements after the H2, up to the next H2
    let abschnittUnten = NaN;
    let elemente = 0;
    for (let el = danach; el && el.tagName !== 'H2'; el = el.nextElementSibling) {
      const b = el.getBoundingClientRect().bottom + scrollY;
      abschnittUnten = Number.isNaN(abschnittUnten) ? b : Math.max(abschnittUnten, b);
      elemente += 1;
    }
    return {
      viewport: [innerWidth, innerHeight],
      ueberschrift: h2?.textContent?.trim() ?? '',
      punkt: punkt?.textContent?.trim().slice(0, 50) ?? '',
      oben: r ? r.top + scrollY : NaN,
      unten: r ? r.bottom + scrollY : NaN,
      abschnittUnten,
      elemente,
      letzter: (danach?.matches('ul, ol') ? danach.querySelector(':scope > li:last-child') : danach)?.textContent
        ?.trim()
        .slice(0, 50),
    };
  });
  expect(m.viewport, `/${pfad}: viewport`).toEqual([HANDY.width, HANDY.height]);
  expect(m.ueberschrift, `/${pfad}: first H2 of the text`).toMatch(/^(?:Kurz gesagt|In short)(?![\p{L}\p{N}])/u);
  expect(m.punkt, `/${pfad}: first point`).not.toBe('');
  expect(
    m.unten,
    `/${pfad}: first point „${m.punkt}…“ from ${m.oben} to ${m.unten} px, the first screen ends at ${HANDY.height} px`,
  ).toBeLessThanOrEqual(HANDY.height);
  const grenze = GANZ_IM_ERSTEN_BILDSCHIRM.get(pfad);
  if (grenze === undefined) return;
  expect(m.elemente, `/${pfad}: elements of the section after its H2`).toBeGreaterThan(0);
  expect(
    m.abschnittUnten,
    `/${pfad}: the whole „${m.ueberschrift}“ (last point „${m.letzter}…“) ends at ${m.abschnittUnten} px, allowed up to ${grenze} px (the first screen ends at ${HANDY.height} px)`,
  ).toBeLessThanOrEqual(grenze);
  // In BREITE_SCHRIFT: forced, unless the page font is that already (as in the CI), where the first step measures it.
  const inBreiterSchrift = (await schriftenDesTexts(page, [DATUMSZEILE, KURZ_GESAGT_H2])).every((n) =>
    n.startsWith(`${BREITE_SCHRIFT} (`),
  );
  await test.step(`with every line ${BREITER * 100} % wider, in the page font`, () =>
    breiterImErstenBildschirm(page, pfad, grenze, inBreiterSchrift ? BREITE_SCHRIFT : 'the page font'));
  if (inBreiterSchrift) return;
  await page.evaluate(breiter, 0);
  const { installiert, probe } = await breiteSchrift(page, ['main h1', DATUMSZEILE, KURZ_GESAGT_H2]);
  if (!installiert) {
    test.info().annotations.push({
      type: `${BREITE_SCHRIFT} not installed`,
      description: `a text set in it is drawn with ${probe.join(', ') || 'nothing'}; „${m.ueberschrift}“ not checked in it`,
    });
    return;
  }
  await test.step(`with every line ${BREITER * 100} % wider, in ${BREITE_SCHRIFT}`, () =>
    breiterImErstenBildschirm(page, pfad, grenze, BREITE_SCHRIFT));
}

/** The first H2 of an article text, where „Kurz gesagt“ / “In short” stands. */
const KURZ_GESAGT_H2 = 'main article .prose > h2:first-child';
/** The date line of an article („Veröffentlicht: … · Aktualisiert: … · Autor: …“). */
const DATUMSZEILE = '.artikel-kopf .meta';
/** How much wider every line of text gets in the check of GANZ_IM_ERSTEN_BILDSCHIRM (operator, 1 January 2027). */
const BREITER = 0.02;

/**
 * Makes every text of the page at least anteil wider, its height unchanged: every element with text of its own gets
 * letter-spacing added, anteil of the mean width of a character of its text (the widest of its text nodes) and 10 % to
 * spare. Undoes an earlier call first (anteil 0: only that). Returns, for the text nodes of the head of the article and
 * of its first section (from KURZ_GESAGT_H2 up to the next H2), the smallest growth of the width of their characters
 * (white space left out, as a space at the end of a line has no width), for a control. Runs in the page.
 */
function breiter(anteil: number): { knoten: number; kleinster: number; text: string } {
  const w = window as unknown as { __breiter?: [ElementCSSInlineStyle, string][] };
  for (const [el, vorher] of w.__breiter ?? []) el.style.letterSpacing = vorher;
  w.__breiter = [];
  if (anteil === 0) return { knoten: 0, kleinster: NaN, text: '' };
  const h2 = document.querySelector('main article .prose > h2:first-child');
  const teile = [document.querySelector('.artikel-kopf'), h2];
  for (let el = h2?.nextElementSibling; el && el.tagName !== 'H2'; el = el.nextElementSibling) teile.push(el);
  const knoten: Text[] = [];
  const gang = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = gang.nextNode() as Text | null; n; n = gang.nextNode() as Text | null) {
    if (n.parentElement && !n.parentElement.closest('script, style, noscript, template') && n.data.trim())
      knoten.push(n);
  }
  const zeilenbreite = (n: Text) => {
    const r = document.createRange();
    r.selectNodeContents(n);
    return [...r.getClientRects()].reduce((summe, k) => summe + k.width, 0);
  };
  /** Width of the characters of a text node that are not white space. */
  const zeichenbreite = (n: Text) => {
    let summe = 0;
    for (let i = 0; i < n.data.length; i++) {
      if (/\s/.test(n.data[i])) continue;
      const r = document.createRange();
      r.setStart(n, i);
      r.setEnd(n, i + 1);
      for (const k of r.getClientRects()) summe += k.width;
    }
    return summe;
  };
  const gemessen = knoten.filter((n) => teile.some((t) => t?.contains(n)));
  const vorher = gemessen.map(zeichenbreite);
  const mittel = new Map<Element, number>();
  for (const n of knoten) {
    const zeichen = n.data.replace(/\s+/g, '').length;
    const breite = zeilenbreite(n);
    // The width of its lines (spaces included) per character that is not white space: at least the mean width of such
    // a character, so the growth of those characters and of the lines is at least the share.
    if (breite > 0) mittel.set(n.parentElement!, Math.max(mittel.get(n.parentElement!) ?? 0, breite / zeichen));
  }
  const werte = [...mittel].map(([el, m]) => ({
    el: el as Element & ElementCSSInlineStyle,
    abstand: getComputedStyle(el).letterSpacing,
    m,
  }));
  for (const { el, abstand, m } of werte) {
    w.__breiter.push([el, el.style.letterSpacing]);
    el.style.letterSpacing = `${(abstand === 'normal' ? 0 : parseFloat(abstand)) + anteil * 1.1 * m}px`;
  }
  let kleinster = Infinity;
  let text = '';
  gemessen.forEach((n, i) => {
    if (vorher[i] === 0) return;
    const zuwachs = zeichenbreite(n) / vorher[i] - 1;
    if (zuwachs < kleinster) [kleinster, text] = [zuwachs, n.data.trim().slice(0, 40)];
  });
  return { knoten: gemessen.length, kleinster, text };
}

/**
 * The page at HANDY with every line BREITER wider (breiter): the whole first section ends above grenze. In
 * BREITE_SCHRIFT also a control that the date line of the article takes three lines there, the case of the reported
 * bug.
 */
async function breiterImErstenBildschirm(page: Page, pfad: string, grenze: number, schrift: string) {
  const b = await page.evaluate(breiter, BREITER);
  expect(b.knoten, `/${pfad}, ${schrift}: text nodes of the head and the summary`).toBeGreaterThan(10);
  expect(
    b.kleinster,
    `/${pfad}, ${schrift}: smallest growth of a text of the head and the summary („${b.text}“)`,
  ).toBeGreaterThanOrEqual(BREITER);
  const m = await page.evaluate(async () => {
    await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
    const h2 = document.querySelector('main article .prose > h2:first-child');
    let unten = NaN;
    let letzter = '';
    for (let el = h2?.nextElementSibling; el && el.tagName !== 'H2'; el = el.nextElementSibling) {
      const u = el.getBoundingClientRect().bottom + scrollY;
      if (!(u <= unten)) unten = u;
      letzter = (el.matches('ul, ol') ? el.querySelector(':scope > li:last-child') : el)?.textContent ?? '';
    }
    const zeile = document.querySelector('.artikel-kopf .meta');
    const stil = zeile ? getComputedStyle(zeile) : null;
    return {
      viewport: [innerWidth, innerHeight],
      unten,
      letzter: letzter.trim().slice(0, 50),
      datumszeile: zeile && stil ? zeile.getBoundingClientRect().height / parseFloat(stil.lineHeight) : NaN,
    };
  });
  expect(m.viewport, `/${pfad}: viewport`).toEqual([HANDY.width, HANDY.height]);
  if (schrift === BREITE_SCHRIFT)
    expect(
      Math.round(m.datumszeile),
      `/${pfad}, ${schrift}, every line ${BREITER * 100} % wider: lines of the date line (control: the case of the bug)`,
    ).toBeGreaterThanOrEqual(3);
  expect(
    m.unten,
    `/${pfad}, ${schrift}, every line ${BREITER * 100} % wider: the whole summary (last point „${m.letzter}…“) ends at ${m.unten} px, allowed up to ${grenze} px`,
  ).toBeLessThanOrEqual(grenze);
}

test('the articles that begin with „Kurz gesagt“ / “In short” are found in the source', SCHMAL_GROSS, () => {
  // Control: the four articles of the change of 18 December 2026 are among them, and the article on using a rod
  // (23 December 2026), the pages whose whole summary is checked.
  expect([...KURZ_GESAGT_SEITEN]).toEqual(
    expect.arrayContaining([
      'blog/feuerstahl-mit-kindern/',
      'blog/feuerstahl-worauf-achten/',
      'en/blog/ferro-rods-with-children/',
      'en/blog/buying-a-ferro-rod/',
      ...GANZ_IM_ERSTEN_BILDSCHIRM.keys(),
    ]),
  );
});

for (const seite of ALLE_SEITEN) {
  test.describe(`/${seite.pfad}`, SCHMAL_GROSS, () => {
    for (const schrift of SCHRIFTEN) {
      const kurzGesagt = schrift.wurzel === NORMALE_WURZEL && KURZ_GESAGT_SEITEN.has(seite.pfad);
      test(`with ${schrift.name}: no sideways scrolling, nothing outside the viewport, no text cut off at ${BREITEN_ALLE_SEITEN.join(' and ')} px width${kurzGesagt ? `; the first point of „Kurz gesagt“ / “In short” on the first screen at ${HANDY.width} × ${HANDY.height}` : ''}`, async ({
        page,
      }) => {
        await pruefen(page, seite, schrift, BREITEN_ALLE_SEITEN);
        if (kurzGesagt)
          await test.step(`first point of „Kurz gesagt“ / “In short” at ${HANDY.width} × ${HANDY.height}`, () =>
            ersterPunktImErstenBildschirm(page, seite.pfad));
      });
    }
    if ((DOPPELT_GEMELDET.seiten as readonly string[]).includes(seite.pfad))
      for (const schrift of VERDOPPELUNGEN) {
        test(`with ${schrift.name}: no sideways scrolling, nothing outside the viewport, no text cut off at ${DOPPELT_GEMELDET.breiten.join(' and ')} px width, as loaded, with every block open and in ${BREITE_SCHRIFT}`, async ({
          page,
        }) => {
          await pruefenDoppelt(page, seite, schrift);
        });
      }
    if (!(STARTSEITEN_DOPPELT.seiten as readonly string[]).includes(seite.pfad)) return;
    for (const schrift of VERDOPPELUNGEN) {
      test(`with ${schrift.name}: no sideways scrolling, nothing outside the viewport, no text cut off at ${STARTSEITEN_DOPPELT.breiten.join(' and ')} px width`, async ({
        page,
      }) => {
        await pruefen(page, seite, schrift, STARTSEITEN_DOPPELT.breiten);
      });
    }
  });
}
