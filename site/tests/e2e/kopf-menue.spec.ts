// The site header in the browser (SiteHeader.astro, src/lib/menue.ts, src/lib/mit-skript.js, global.css "Header").
// Below 48rem: the language switcher at the top right beside the name, below them the menu button (aria-expanded,
// aria-controls) and the navigation it folds. The navigation is folded from the first frame: before the script of the
// button has run, the mark set in <head> already folds it, and nothing moves once the script runs. The button opens
// and closes it, Escape closes it and puts the focus back on the button, a click on a link of the menu closes it (also
// where the link does not load another page), and the calculators lead from the comparison page to their page, where
// the menu is folded again and marks that page current. Without JavaScript there is no button and the navigation is
// open. From 48rem: no button, the navigation always shown, and the switcher at the right end behind a thin vertical
// line, in the type size of the navigation. Since the German navigation has seven entries (14 December 2026:
// "Set-Finder" and "Unnützes Wissen" in, "Kontakt" moved to the footer) the row is checked at several widths from 48rem
// to 1280 px (KOPF.breit), with the page font and with each fallback font forced (RUECKFALL in hero-funken.ts) where it
// is installed: name, navigation and switcher side by side in one row, the navigation wrapping its entries between them
// (global.css, "From 48rem one row"), no entry overlapping another or broken across lines, nothing scrolling sideways,
// and one row of entries at 1280 px.
// The entries of the German navigation are written out in hauptnavigation.ts.
// What the header and footer contain is checked in tests/unit/kopf-fuss.test.ts; the navigation with larger type in
// nav-schriftgroesse.spec.ts. These tests set the width themselves and measure layout only, so they run in one project
// (projekte.ts); the pages and widths are in KOPF (schriftgroesse.ts), so projekt-gleich.spec.ts compares them (with
// the page font; a forced font is the same light and dark).
import { expect, test, type Page } from '@playwright/test';
import { DEUTSCHE_EINTRAEGE } from './hauptnavigation';
import { RUECKFALL, schriftenDesTexts } from './hero-funken';
import { NUR_MOBIL_HELL } from './projekte';
import { KOPF, seitenschrift } from './schriftgroesse';
import { SEITENKOPF } from './seitenkoepfe';
import { reihen } from './umbruch';

const KNOPF = '.site-header button.menue-knopf';
const NAV = '.site-header nav#hauptmenue';
const WAHL = '.site-header nav.sprachwahl';

/** Entries of the German navigation, written out in hauptnavigation.ts (not read from src/lib/ui.ts). */
const EINTRAEGE = [...DEUTSCHE_EINTRAEGE];

/** Header boxes and states, measured in one go. */
function kopfLage(page: Page) {
  return page.evaluate(
    ([knopfSel, navSel, wahlSel]) => {
      const box = (el: Element | null) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { links: r.left, oben: r.top, rechts: r.right, unten: r.bottom, breite: r.width, hoehe: r.height };
      };
      const kopf = document.querySelector('.site-header .kopf')!;
      const ks = getComputedStyle(kopf);
      const knopf = document.querySelector(knopfSel);
      const nav = document.querySelector(navSel);
      const wahl = document.querySelector(wahlSel);
      const links = [...(nav?.querySelectorAll('a') ?? [])];
      /** Lines of the text of an element: the tops of its text boxes, those within 2 px counted as one. */
      const zeilen = (el: Element) => {
        const bereich = document.createRange();
        bereich.selectNodeContents(el);
        const oben = [...bereich.getClientRects()]
          .filter((r) => r.width > 0)
          .map((r) => r.top)
          .sort((a, b) => a - b);
        return oben.filter((o, i) => i === 0 || o - oben[i - 1] > 2).length;
      };
      return {
        viewport: document.documentElement.clientWidth,
        seitenBreite: document.documentElement.scrollWidth,
        mitSkript: document.documentElement.classList.contains('mit-skript'),
        knopfSichtbar: !!knopf && knopf.checkVisibility(),
        expanded: knopf?.getAttribute('aria-expanded') ?? null,
        controls: knopf?.getAttribute('aria-controls') ?? null,
        navSichtbar: !!nav && nav.checkVisibility(),
        fokusAufKnopf: document.activeElement === knopf,
        kopf: box(document.querySelector('.site-header')),
        innen: {
          links: kopf.getBoundingClientRect().left + parseFloat(ks.paddingLeft),
          rechts: kopf.getBoundingClientRect().right - parseFloat(ks.paddingRight),
        },
        name: box(document.querySelector('.site-header .site-name')),
        knopf: box(knopf),
        nav: box(nav),
        wahl: box(wahl),
        wahlStrich: wahl
          ? {
              breite: parseFloat(getComputedStyle(wahl).borderLeftWidth),
              stil: getComputedStyle(wahl).borderLeftStyle,
              farbe: getComputedStyle(wahl).borderLeftColor,
            }
          : null,
        wahlSchrift: [...(wahl?.querySelectorAll('a') ?? [])].map((a) => parseFloat(getComputedStyle(a).fontSize)),
        eintraege: links.map((a) => {
          const r = a.getBoundingClientRect();
          return {
            text: (a.textContent ?? '').trim(),
            links: r.left,
            oben: r.top,
            rechts: r.right,
            unten: r.bottom,
            zeilen: zeilen(a),
            aktuell: a.getAttribute('aria-current'),
            schrift: parseFloat(getComputedStyle(a).fontSize),
          };
        }),
      };
    },
    [KNOPF, NAV, WAHL] as const,
  );
}

type KopfLage = Awaited<ReturnType<typeof kopfLage>>;

/**
 * The header row from 48rem at one width: name, navigation and switcher side by side (the navigation starts right of
 * the name and beside it, the switcher at the right end right of every entry, behind a visible vertical line, at the
 * height of the navigation, in its type size), no two entries overlapping, every entry on one line, nothing wider than
 * the viewport; one row of entries from 1280 px. Returns the number of rows of entries, for the messages.
 */
function pruefeZeile(l: KopfLage, breite: number, wo: string): number {
  const text = `${wo}; ${JSON.stringify(l)}`;
  expect(l.navSichtbar, `navigation shown; ${text}`).toBe(true);
  expect(
    l.eintraege.map((e) => e.text),
    `${wo}: entries`,
  ).toEqual(EINTRAEGE);
  expect(l.viewport, `${wo}: viewport width (control)`).toBe(breite);
  expect(l.seitenBreite, `no horizontal scrolling; ${text}`).toBeLessThanOrEqual(l.viewport);
  // The navigation right of the name and beside it (the row itself has not wrapped).
  const navLinks = Math.min(...l.eintraege.map((e) => e.links));
  const navRechts = Math.max(...l.eintraege.map((e) => e.rechts));
  expect(navLinks, `navigation right of the name; ${text}`).toBeGreaterThanOrEqual(l.name!.rechts);
  const navMitte = (l.nav!.oben + l.nav!.unten) / 2;
  expect(navMitte, `navigation beside the name; ${text}`).toBeGreaterThan(l.name!.oben);
  expect(navMitte, `navigation beside the name; ${text}`).toBeLessThan(l.name!.unten);
  // Switcher at the right end, right of every entry, behind a visible vertical line.
  expect(l.wahl!.rechts, `switcher at the right edge; ${text}`).toBeCloseTo(l.innen.rechts, 0);
  expect(l.wahl!.links, `line and switcher right of the navigation; ${text}`).toBeGreaterThanOrEqual(navRechts);
  expect(l.wahlStrich!.breite, `line before the switcher; ${text}`).toBeGreaterThanOrEqual(1);
  expect(l.wahlStrich!.stil).toBe('solid');
  expect(l.wahlStrich!.farbe).not.toMatch(/^(?:transparent|rgba\(\d+, \d+, \d+, 0\))$/);
  const wahlMitte = (l.wahl!.oben + l.wahl!.unten) / 2;
  expect(wahlMitte, `switcher at the height of the navigation; ${text}`).toBeGreaterThan(l.nav!.oben);
  expect(wahlMitte, `switcher at the height of the navigation; ${text}`).toBeLessThan(l.nav!.unten);
  // The same type size as the navigation.
  const navSchrift = [...new Set(l.eintraege.map((e) => e.schrift))];
  expect(navSchrift, 'one type size in the navigation').toHaveLength(1);
  expect([...new Set(l.wahlSchrift)], `type size of the switcher; ${text}`).toEqual(navSchrift);
  // Entries: inside the row, one line each, none overlapping another.
  for (const e of l.eintraege) {
    expect(e.links, `"${e.text}" inside the header; ${text}`).toBeGreaterThanOrEqual(l.innen.links - 0.5);
    expect(e.rechts, `"${e.text}" inside the header; ${text}`).toBeLessThanOrEqual(l.innen.rechts + 0.5);
    expect(e.zeilen, `"${e.text}" on one line; ${text}`).toBe(1);
  }
  const ueberlappend = l.eintraege.flatMap((a, i) =>
    l.eintraege
      .slice(i + 1)
      .filter(
        (b) => a.links < b.rechts - 0.5 && b.links < a.rechts - 0.5 && a.oben < b.unten - 0.5 && b.oben < a.unten - 0.5,
      )
      .map((b) => `"${a.text}" and "${b.text}"`),
  );
  expect(ueberlappend, `overlapping entries; ${text}`).toEqual([]);
  const zeilen = reihen(l.eintraege);
  if (breite >= 1280) expect(zeilen, `${wo}: one row`).toEqual([EINTRAEGE]);
  return zeilen.length;
}

test.describe('site header below 48rem', { tag: NUR_MOBIL_HELL }, () => {
  test(`the menu is folded before its script runs, nothing moves when it does, and button and Escape work at ${KOPF.schmal} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: KOPF.schmal, height: 800 });
    // Hold the script of the menu button back until the folded header has been measured.
    let freigeben!: () => void;
    const freigabe = new Promise<void>((r) => (freigeben = r));
    let angehalten = 0;
    await page.route(/SiteHeader[^/]*\.js(?:\?|$)/, async (route) => {
      angehalten++;
      await freigabe;
      await route.continue();
    });
    await page.goto(KOPF.seite, { waitUntil: 'commit' });
    // The stylesheet is applied (the header is a grid) and the header is in the document.
    await page.waitForFunction(() => {
      const k = document.querySelector('.site-header .kopf');
      return !!k && getComputedStyle(k).display === 'grid' && !!document.querySelector('.site-header .sprachwahl');
    });
    await expect.poll(() => angehalten, 'the script of the menu button was requested and held back').toBe(1);
    const vorher = await kopfLage(page);
    expect(vorher.mitSkript, 'mark set in <head> before the script of the button').toBe(true);
    expect(vorher.knopfSichtbar, 'button before the script').toBe(true);
    expect(vorher.expanded).toBe('false');
    expect(vorher.navSichtbar, 'navigation folded before the script').toBe(false);

    freigeben();
    await page.waitForLoadState('load');
    const nachher = await kopfLage(page);
    expect(nachher.navSichtbar, 'navigation still folded after the script').toBe(false);
    for (const k of ['kopf', 'name', 'knopf', 'wahl'] as const) {
      expect(nachher[k], `${k}: no layout shift once the script runs`).toEqual(vorher[k]);
    }

    // Layout: switcher at the top right beside the name, the button below them at the right end.
    const l = nachher;
    const text = JSON.stringify(l);
    expect(l.controls, 'aria-controls').toBe('hauptmenue');
    expect(l.wahl!.rechts, `switcher at the right edge; ${text}`).toBeCloseTo(l.innen.rechts, 0);
    expect(l.wahl!.links, `switcher right of the name; ${text}`).toBeGreaterThan(l.name!.rechts);
    const wahlMitte = (l.wahl!.oben + l.wahl!.unten) / 2;
    expect(wahlMitte, `switcher beside the name; ${text}`).toBeGreaterThan(l.name!.oben);
    expect(wahlMitte, `switcher beside the name; ${text}`).toBeLessThan(l.name!.unten);
    expect(l.knopf!.oben, `button below the switcher; ${text}`).toBeGreaterThanOrEqual(l.wahl!.unten);
    expect(l.knopf!.rechts, `button at the right edge; ${text}`).toBeCloseTo(l.innen.rechts, 0);
    expect(l.knopf!.hoehe, 'target size of the button').toBeGreaterThanOrEqual(44);

    // Escape while the menu is closed changes nothing.
    await page.keyboard.press('Escape');
    expect((await kopfLage(page)).expanded).toBe('false');

    // Opening: the navigation with all its entries below the button.
    const knopf = page.locator(KNOPF);
    await knopf.click();
    await expect(knopf).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator(NAV)).toBeVisible();
    const offen = await kopfLage(page);
    expect(offen.eintraege.map((e) => e.text)).toEqual(EINTRAEGE);
    expect(offen.nav!.oben, 'navigation below the button').toBeGreaterThanOrEqual(offen.knopf!.unten);

    // Escape from inside the menu closes it and puts the focus back on the button.
    await page.locator(NAV).getByRole('link', { name: 'Blog' }).focus();
    await page.keyboard.press('Escape');
    await expect(knopf).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator(NAV)).toBeHidden();
    await expect(knopf).toBeFocused();

    // The button closes it again too.
    await knopf.click();
    await expect(page.locator(NAV)).toBeVisible();
    await knopf.click();
    await expect(knopf).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator(NAV)).toBeHidden();
  });

  test(`a link of the menu closes it; the calculators lead from the comparison page to their page, where the menu is folded and marks it current, at ${KOPF.schmal} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: KOPF.schmal, height: 800 });
    await page.goto(KOPF.vergleich);
    const knopf = page.locator(KNOPF);
    const rechner = page.locator(NAV).getByRole('link', { name: 'Rechner' });

    // The click on a link closes the menu by itself, not only by loading another page: with the navigation held back
    // (as for a link to an anchor on the same page) the menu closes in the same document.
    await page.evaluate((nav) => {
      const fenster = window as unknown as { __gleich: boolean; __halten: (e: Event) => void };
      fenster.__gleich = true;
      fenster.__halten = (e) => e.preventDefault();
      document.querySelector(nav)!.addEventListener('click', fenster.__halten);
    }, NAV);
    await knopf.click();
    await expect(knopf).toHaveAttribute('aria-expanded', 'true');
    await rechner.click();
    await expect(knopf).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator(NAV)).toBeHidden();
    expect(await page.evaluate(() => (window as unknown as { __gleich?: boolean }).__gleich), 'same document').toBe(
      true,
    );
    await expect(page).toHaveURL(/\/vergleichstest\/$/);

    // Followed: the calculators page, with the menu folded.
    await page.evaluate((nav) => {
      document
        .querySelector(nav)!
        .removeEventListener('click', (window as unknown as { __halten: (e: Event) => void }).__halten);
    }, NAV);
    await knopf.click();
    await rechner.click();
    await expect(page).toHaveURL(/\/rechner\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(SEITENKOPF.rechner.de.h1);
    await expect(knopf).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator(NAV)).toBeHidden();
    // Opened on the calculators page: only the calculators are current, the comparison no longer.
    await knopf.click();
    await expect(page.locator(NAV)).toBeVisible();
    const l = await kopfLage(page);
    expect(l.eintraege.filter((e) => e.aktuell !== null).map((e) => [e.text, e.aktuell])).toEqual([
      ['Rechner', 'page'],
    ]);
  });
});

test.describe('site header without JavaScript', { tag: NUR_MOBIL_HELL }, () => {
  test.use({ javaScriptEnabled: false });

  test(`has no menu button, and the navigation is open with all its entries, at ${KOPF.schmal} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: KOPF.schmal, height: 800 });
    await page.goto(KOPF.seite);
    const l = await kopfLage(page);
    expect(l.mitSkript, 'no mark without JavaScript').toBe(false);
    expect(l.knopfSichtbar, 'no menu button').toBe(false);
    await expect(page.getByRole('button', { name: 'Menü' })).toHaveCount(0);
    expect(l.navSichtbar, 'navigation open').toBe(true);
    await expect(page.locator(NAV).getByRole('link')).toHaveText(EINTRAEGE);
    for (const name of EINTRAEGE) await expect(page.locator(NAV).getByRole('link', { name })).toBeVisible();
  });
});

test.describe('site header from 48rem', { tag: NUR_MOBIL_HELL }, () => {
  test(`the button shows up to ${KOPF.grenze - 1} px and not from ${KOPF.grenze} px; name, navigation and switcher share one row without overlap, the switcher at the right end behind a line, in the type size of the navigation, at ${KOPF.breit.join(', ')} px, also in each fallback font`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: KOPF.grenze - 1, height: 800 });
    await page.goto(KOPF.seite);
    const schmal = await kopfLage(page);
    expect([schmal.knopfSichtbar, schmal.navSichtbar], `${KOPF.grenze - 1} px: button, navigation`).toEqual([
      true,
      false,
    ]);

    for (const breite of KOPF.breit) {
      await test.step(`${breite} px`, async () => {
        await page.setViewportSize({ width: breite, height: 800 });
        await expect.poll(async () => (await kopfLage(page)).knopfSichtbar, `${breite} px: no button`).toBe(false);
        const l = await kopfLage(page);
        pruefeZeile(l, breite, `${breite} px`);
        // On the start page only its own entry is current.
        expect(l.eintraege.filter((e) => e.aktuell !== null).map((e) => e.text)).toEqual(['Start']);
        // Escape has nothing to close here.
        await page.keyboard.press('Escape');
        expect((await kopfLage(page)).navSichtbar, `${breite} px: navigation after Escape`).toBe(true);
      });
    }

    // The same row with each fallback font forced as the page font, where it is installed (checked on the name and
    // the entries): a wider font must not push the entries over each other, out of the row or onto two lines.
    for (const schrift of RUECKFALL) {
      await test.step(`in ${schrift}`, async () => {
        const stil = await seitenschrift(page, schrift);
        const benutzt = await schriftenDesTexts(page, ['.site-header .site-name', '.site-header .site-nav a']);
        if (benutzt.length === 0 || !benutzt.every((f) => f.startsWith(`${schrift} `))) {
          test.info().annotations.push({
            type: `header in ${schrift} not checked`,
            description: `${schrift} is not installed: drawn with ${benutzt.join(', ')}`,
          });
        } else {
          const reihenJeBreite: string[] = [];
          for (const breite of KOPF.breit) {
            await page.setViewportSize({ width: breite, height: 800 });
            await expect.poll(async () => (await kopfLage(page)).viewport, `${breite} px`).toBe(breite);
            reihenJeBreite.push(
              `${breite} px: ${pruefeZeile(await kopfLage(page), breite, `${breite} px in ${schrift}`)}`,
            );
          }
          test
            .info()
            .annotations.push({ type: `rows of entries in ${schrift}`, description: reihenJeBreite.join(', ') });
        }
        await stil.evaluate((el) => (el as HTMLStyleElement).remove());
      });
    }
  });
});

test(
  'llms.txt links the start page as "Start", as the menu names it, and the page about me',
  { tag: NUR_MOBIL_HELL },
  async ({ request, baseURL }) => {
    const antwort = await request.get('llms.txt');
    expect(antwort.status()).toBe(200);
    const text = await antwort.text();
    const basis = baseURL!.replace(/\/?$/, '/');
    const zeilen = text.split('\n');
    for (const [name, pfad] of [
      [EINTRAEGE[0], ''],
      ['Über mich', 'ueber-mich/'],
    ]) {
      const treffer = zeilen.filter((z) => z.startsWith(`- [${name}](`));
      expect(treffer, `entry "${name}"`).toHaveLength(1);
      expect(new URL(/\]\(([^)]+)\)/.exec(treffer[0])![1]).pathname, `target of "${name}"`).toBe(
        new URL(pfad, basis).pathname,
      );
    }
    // the old name of the menu entry is no link text any more (the word itself may appear in an article description)
    expect(text).not.toContain('[Basecamp]');
  },
);
