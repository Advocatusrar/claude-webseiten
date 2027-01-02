// M39 of package 5 (operator, 2 January 2027): one text column and one sign for every collapsible block.
// - The sign: every collapsible block of the site (every details of every delivered page whose HTML has one; the pages
//   from the source, seitenliste.ts, the control that the calculators, the comparison cards, the test method and the
//   troubleshooting „Wo hakt es?“ / "Where is it going wrong?" of the article on using a ferro rod are among them)
//   shows the same arrow before the text of its summary, as the rule of .aufklapp in global.css draws it: a ::before
//   with empty content, 0.5rem square, a 2 px solid border right and bottom in the colour of the summary's text (none
//   at the top and left), turned by −45° while closed and by 45° while open, the text starting after it; no list marker,
//   no ::after on the summary, and inside the summary no empty element and no pseudo-element that draws anything (the
//   plus and minus of the troubleshooting, a span with two bars, were such a sign). Measured closed, then open, at
//   the width of the phone (360 px) and at 1280 px, one page load per page.
// - The text column: at 1280 and 1920 px the heading and the first paragraph of /testmethode/ start and end exactly
//   where those of an article do (the article on using a ferro rod), in each language (before, the test method
//   started at 80 px and the articles at 255 px, at 1280 px); the calculators, the comparison page and the set finder
//   keep the wide frame (control: their heading starts further left). The tables of the test method, among them the
//   one with five columns, do not scroll sideways at 390, 1280 and 1920 px and are as wide as its text column on the
//   desktop (with the wide frame they were as wide: the text column of .prose, 70ch).
// - The same text column on /unnuetzes-wissen/ and /en/useless-knowledge/ (operator, 2 January 2027): at 1280 and
//   1920 px their heading and first paragraph start and end where those of the article of the language do.
// Layout and computed styles only, set widths: each test in one project (projekte.ts).
import { expect, test, type Page } from '@playwright/test';
import { NUR_DESKTOP_DUNKEL, NUR_MOBIL_HELL } from './projekte';
import { ALLE_SEITEN } from './seitenliste';

/** The widths of the sign: the phone of the project and the desktop. */
const BREITEN_ZEICHEN = [360, 1280];
/** The kinds of collapsible block the site has (control), by the class of the details. */
const ARTEN = ['aufklapp', 'mess-aufklapp', 'fs-hilfe-detail'];
/** Pages that must be among those with a collapsible block (control): the finding of M39. */
const MIT_AUFKLAPPER = [
  'testmethode/',
  'en/test-method/',
  'blog/feuerstahl-benutzen/',
  'en/blog/how-to-use-a-ferro-rod/',
];
/** The arrow of global.css, written out: size in rem, borders top, right, bottom, left, angle closed and open. */
const PFEIL = {
  inhalt: '""',
  groesse: [0.5, 0.5],
  rand: ['0px none', '2px solid', '2px solid', '0px none'],
  zu: -45,
  offen: 45,
};

/** Every summary of the page as laid out, in one call: the look of its ::before, and what else could draw a sign. */
const zeichen = (page: Page) =>
  page.evaluate(() => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const winkel = (t: string) => {
      if (t === 'none') return 0;
      const m = new DOMMatrixReadOnly(t);
      return Math.round((Math.atan2(m.b, m.a) * 180) / Math.PI);
    };
    return [...document.querySelectorAll('details > summary')].map((s) => {
      const d = s.parentElement as HTMLDetailsElement;
      const st = getComputedStyle(s);
      const vor = getComputedStyle(s, '::before');
      const rand = (seite: 'Top' | 'Right' | 'Bottom' | 'Left') =>
        `${vor.getPropertyValue(`border-${seite.toLowerCase()}-width`)} ${vor.getPropertyValue(`border-${seite.toLowerCase()}-style`)}`;
      // where the visible text of the summary starts (not a text for screen readers only, positioned out of the
      // flow), from the inner left edge of the summary, in rem
      const texte: number[] = [];
      const gang = document.createTreeWalker(s, NodeFilter.SHOW_TEXT);
      for (let n = gang.nextNode(); n; n = gang.nextNode()) {
        if (!(n.textContent ?? '').trim()) continue;
        let versteckt = false;
        for (let e = n.parentElement; e && e !== s; e = e.parentElement)
          if (getComputedStyle(e).position === 'absolute') versteckt = true;
        if (versteckt) continue;
        const bereich = document.createRange();
        bereich.selectNodeContents(n);
        texte.push(...[...bereich.getClientRects()].map((k) => k.left));
      }
      const anfang = Math.min(...texte);
      const innenLinks = s.getBoundingClientRect().left + parseFloat(st.borderLeftWidth) + parseFloat(st.paddingLeft);
      const innen = [...s.querySelectorAll('*')];
      return {
        art: d.className,
        text: (s.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40),
        offen: d.open,
        inhalt: vor.content,
        anzeige: vor.display,
        lage: vor.position,
        groesse: [parseFloat(vor.width) / rem, parseFloat(vor.height) / rem],
        rand: [rand('Top'), rand('Right'), rand('Bottom'), rand('Left')],
        farbe: vor.borderRightColor === st.color && vor.borderBottomColor === st.color,
        winkel: winkel(vor.transform),
        abstand: (anfang - innenLinks) / rem,
        pfeilBreite: parseFloat(vor.width) / rem,
        nach: getComputedStyle(s, '::after').content,
        marke: st.display === 'list-item' && st.listStyleType !== 'none',
        leer: innen
          .filter((e) => (e.textContent ?? '').trim() === '' && !e.querySelector('img, svg'))
          .map((e) => `${e.tagName.toLowerCase()}.${e.className}`),
        zeichnet: innen
          .filter((e) => ['::before', '::after'].some((p) => getComputedStyle(e, p).content !== 'none'))
          .map((e) => `${e.tagName.toLowerCase()}.${e.className}`),
      };
    });
  });

test(
  'every collapsible block of the site shows the same arrow before its text, closed and open, on the phone and the desktop, and no other sign',
  { tag: NUR_MOBIL_HELL },
  async ({ page, request }) => {
    test.setTimeout(90_000);
    // the pages with a collapsible block, from their delivered HTML
    const seiten = (
      await Promise.all(
        ALLE_SEITEN.filter((s) => s.status === 200).map(async (s) => {
          const html = await (await request.get(s.pfad)).text();
          return /<summary\b/.test(html) ? s.pfad : undefined;
        }),
      )
    ).filter((p): p is string => p !== undefined);
    for (const p of MIT_AUFKLAPPER)
      expect(seiten, `${p} among the pages with a collapsible block (control)`).toContain(p);

    const abweichend: unknown[] = [];
    const arten = new Set<string>();
    let gemessen = 0;
    for (const pfad of seiten) {
      await page.setViewportSize({ width: BREITEN_ZEICHEN[0], height: 800 });
      await page.goto(pfad);
      for (const breite of BREITEN_ZEICHEN) {
        await page.setViewportSize({ width: breite, height: 800 });
        for (const offen of [false, true]) {
          await page.evaluate((auf) => {
            for (const d of document.querySelectorAll('details')) d.open = auf;
          }, offen);
          const alle = await zeichen(page);
          expect(alle.length, `${pfad}: summaries`).toBeGreaterThan(0);
          for (const z of alle) {
            gemessen++;
            arten.add(z.art.split(/\s+/)[0]);
            const ok =
              z.offen === offen &&
              z.inhalt === PFEIL.inhalt &&
              z.anzeige !== 'none' &&
              z.lage === 'static' &&
              z.groesse.every((g, i) => Math.abs(g - PFEIL.groesse[i]) < 0.01) &&
              JSON.stringify(z.rand) === JSON.stringify(PFEIL.rand) &&
              z.farbe &&
              z.winkel === (offen ? PFEIL.offen : PFEIL.zu) &&
              z.abstand >= z.pfeilBreite &&
              z.nach === 'none' &&
              !z.marke &&
              z.leer.length === 0 &&
              z.zeichnet.length === 0;
            if (!ok) abweichend.push({ pfad, fenster: breite, ...z });
          }
        }
      }
    }
    expect(abweichend, 'collapsible blocks with another sign than the arrow').toEqual([]);
    expect([...arten].sort(), 'kinds of collapsible block measured (control)').toEqual([...ARTEN].sort());
    expect(gemessen, 'summaries measured (control)').toBeGreaterThan(4 * seiten.length);
  },
);

/** The text pages of M39 per language: the test method and an article. */
const TEXTSEITEN = [
  { methode: 'testmethode/', artikel: 'blog/feuerstahl-benutzen/' },
  { methode: 'en/test-method/', artikel: 'en/blog/how-to-use-a-ferro-rod/' },
];
/** The pages that keep the wide frame (control). */
const BREITER_RAHMEN = ['rechner/', 'vergleichstest/', 'set-finder/'];
const BREITEN_SPALTE = [1280, 1920];
/** Sub-pixel tolerance in px. */
const TOLERANZ = 0.5;

/** The heading and the first paragraph of the text, and the frames of the tables, as laid out, in one call. */
const spalte = (page: Page) =>
  page.evaluate(() => {
    const kante = (e: Element | null) => {
      const k = e?.getBoundingClientRect();
      return k ? [k.left, k.right] : null;
    };
    return {
      h1: kante(document.querySelector('main h1')),
      absatz: kante(document.querySelector('main .prose > p')),
      tabellen: [...document.querySelectorAll('main .tabelle-scroll')].map((f) => ({
        spalten: f.querySelectorAll('thead th').length,
        kante: kante(f),
        scrollt: f.scrollWidth - f.clientWidth,
      })),
    };
  });

test(
  'the test method has the text column of the articles at 1280 and 1920 px, in both languages; the calculators, the comparison page and the set finder keep the wide frame; its tables do not scroll sideways and are as wide as its text column',
  { tag: NUR_DESKTOP_DUNKEL },
  async ({ page }) => {
    const gleich = (a: number[] | null, b: number[] | null) =>
      !!a && !!b && a.every((x, i) => Math.abs(x - b[i]) <= TOLERANZ);
    const messen = async (pfad: string, breiten: number[]) => {
      await page.setViewportSize({ width: breiten[0], height: 900 });
      await page.goto(pfad);
      const je: Record<number, Awaited<ReturnType<typeof spalte>>> = {};
      for (const b of breiten) {
        await page.setViewportSize({ width: b, height: 900 });
        je[b] = await spalte(page);
      }
      return je;
    };
    /** Where the heading of the German article starts, per width. */
    const artikelLinks: Record<number, number> = {};
    for (const { methode, artikel: a } of TEXTSEITEN) {
      const m = await messen(methode, [...BREITEN_SPALTE, 390]);
      const t = await messen(a, BREITEN_SPALTE);
      for (const b of BREITEN_SPALTE) {
        expect
          .soft(
            { h1: gleich(m[b].h1, t[b].h1), absatz: gleich(m[b].absatz, t[b].absatz) },
            `${methode} and ${a} at ${b} px: heading ${JSON.stringify(m[b].h1)} / ${JSON.stringify(t[b].h1)}, paragraph ${JSON.stringify(m[b].absatz)} / ${JSON.stringify(t[b].absatz)}`,
          )
          .toEqual({ h1: true, absatz: true });
        artikelLinks[b] ??= t[b].h1![0];
      }
      // the tables: at least the one with five columns (control); none scrolls; on the desktop as wide as the column
      expect(Math.max(...m[1280].tabellen.map((x) => x.spalten)), `${methode}: the widest table (control)`).toBe(5);
      for (const b of [...BREITEN_SPALTE, 390])
        expect
          .soft(
            m[b].tabellen.filter((x) => x.scrollt > 0 || (b !== 390 && !gleich(x.kante, m[b].absatz))),
            `${methode} at ${b} px: tables that scroll sideways or are not as wide as the text column ${JSON.stringify(m[b].absatz)}`,
          )
          .toEqual([]);
    }
    for (const pfad of BREITER_RAHMEN) {
      const r = await messen(pfad, BREITEN_SPALTE);
      for (const b of BREITEN_SPALTE) {
        expect
          .soft(r[b].h1![0], `${pfad} at ${b} px: the heading left of that of the articles (${artikelLinks[b]} px)`)
          .toBeLessThan(artikelLinks[b] - 50);
      }
    }
  },
);

/** The useless knowledge per language, with the article whose text column it has (2 January 2027). */
const WISSEN = [
  { seite: 'unnuetzes-wissen/', artikel: 'blog/feuerstahl-benutzen/' },
  { seite: 'en/useless-knowledge/', artikel: 'en/blog/how-to-use-a-ferro-rod/' },
];

test(
  'the useless knowledge has the text column of the articles at 1280 and 1920 px, in both languages',
  { tag: NUR_DESKTOP_DUNKEL },
  async ({ page }) => {
    /** Left and right edge of the heading and of the first paragraph of the text, per width, one page load. */
    const kanten = async (pfad: string) => {
      await page.setViewportSize({ width: BREITEN_SPALTE[0], height: 900 });
      await page.goto(pfad);
      const je: Record<number, { h1: number[] | null; absatz: number[] | null }> = {};
      for (const b of BREITEN_SPALTE) {
        await page.setViewportSize({ width: b, height: 900 });
        je[b] = await page.evaluate(() => {
          const kante = (e: Element | null) => {
            const k = e?.getBoundingClientRect();
            return k ? [k.left, k.right] : null;
          };
          return {
            h1: kante(document.querySelector('main h1')),
            absatz: kante(document.querySelector('main .prose p')),
          };
        });
      }
      return je;
    };
    const gleich = (a: number[] | null, b: number[] | null) =>
      !!a && !!b && a.every((x, i) => Math.abs(x - b[i]) <= TOLERANZ);
    for (const { seite, artikel } of WISSEN) {
      const w = await kanten(seite);
      const a = await kanten(artikel);
      for (const b of BREITEN_SPALTE)
        expect
          .soft(
            { h1: gleich(w[b].h1, a[b].h1), absatz: gleich(w[b].absatz, a[b].absatz) },
            `${seite} and ${artikel} at ${b} px: heading ${JSON.stringify(w[b].h1)} / ${JSON.stringify(a[b].h1)}, paragraph ${JSON.stringify(w[b].absatz)} / ${JSON.stringify(a[b].absatz)}`,
          )
          .toEqual({ h1: true, absatz: true });
    }
  },
);
