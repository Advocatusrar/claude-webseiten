// The hero of the start page, as approved by the operator: top to bottom the heading "Feuerstahl vergleichen,
// auswählen, verbessern" (only the last word in the accent), a subheading as a paragraph, the intro in one sentence and
// the two buttons. The line above the heading ("Unabhängig. Ohne Werbung. Mit Quellen.") is gone without a trace,
// and the heading starts where the hero padding ends. The subheading reads as one: larger or bolder than the intro,
// far smaller than the heading, in the page font, and with WCAG AA contrast in both colour schemes. Title, meta
// description and JSON-LD of the start page stay as they were (the title is a decision of its own), and so does
// everything below the hero: its sections, the two cards, the safety note, the target groups and the footer.
// On small screens a float beside the upper lines of the heading keeps them narrow, so that the sparks can fan out from
// the end of the last word into the room beside them; the room left for the text is enough for the widest word,
// "vergleichen,": that holds in every font the heading falls back to, no word is cut off or broken, and the subheading
// and the intro run across the full width below the heading and its spark graphic. On wide screens the hero is laid out
// as before, moving and as a still picture.
import { expect, test, type Page } from '@playwright/test';
import { ZIELGRUPPEN, ZIELGRUPPEN_IDS } from '../../src/lib/labels';
import { SITE } from '../../src/site';
import { SEITENNAME } from './hilfen';
import { VERGROESSERUNGEN } from './schriftgroesse';

const UEBERSCHRIFT = 'Feuerstahl vergleichen, auswählen, verbessern';
const AKZENT = 'verbessern';
const UNTERZEILE = 'Geh raus und sei vorbereitet: mit dem Set, das zu deinem Einsatz passt.';
const FLIESSTEXT =
  'Ich teste Feuerstahl, Striker und ihre Verbindung selbst und trenne Herstellerangaben von eigenen Messwerten.';
/** The removed line above the heading and a piece of the old intro. */
const KICKER = /Unabhängig\.\s*Ohne\s+Werbung\.\s*Mit\s+Quellen\./i;
const ALTER_FLIESSTEXT = /unabhängige,\s*deutschsprachige\s+Informationsquelle/i;
/** The widest word of the heading, the one --wort is measured for. */
const BREITESTES_WORT = 'vergleichen,';

/** Unchanged by this change (decision of the operator): claim, title and description of the start page. */
const CLAIM = 'Feuerstahl und Striker unabhängig erklärt';
const TITEL = `${SEITENNAME} | ${CLAIM}`;
const BESCHREIBUNG =
  'Unabhängige Infos und eigener Vergleichstest zu Feuerstahl, Striker und Shockcord. Mit Rechnern zu Lebensdauer und Stabgröße. Ohne Werbung.';

const MOBIL = [320, 360, 390, 640];
const DESKTOP = [641, 1024, 1280];
const ALLE = [...MOBIL, ...DESKTOP];
/** Fonts the heading falls back to on other systems (see the font list --font in global.css), measured where installed. */
const SCHRIFTEN = ['DejaVu Sans', 'Liberation Sans', 'Roboto', 'Noto Sans', 'Inter'];

const normal = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();

async function startseite(page: Page, breite?: number) {
  if (breite !== undefined) await page.setViewportSize({ width: breite, height: page.viewportSize()?.height ?? 800 });
  await page.goto('');
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

/** Waits until a change of style is laid out and painted (the DevTools protocol reports the fonts of the last layout). */
async function ausgelegt(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.body.getBoundingClientRect();
    await new Promise((fertig) => requestAnimationFrame(() => requestAnimationFrame(fertig)));
  });
}

/** The fonts the browser really uses for an element and its descendants (Chromium DevTools protocol). */
async function schriftenVon(page: Page, selektoren: string[]): Promise<Record<string, string[]>> {
  const cdp = await page.context().newCDPSession(page);
  try {
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
    const ergebnis: Record<string, string[]> = {};
    for (const selektor of selektoren) {
      const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: selektor });
      const namen = new Set<string>();
      for (const nodeId of nodeIds) {
        const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
        for (const f of fonts) namen.add(f.familyName);
      }
      ergebnis[selektor] = [...namen];
    }
    return ergebnis;
  } finally {
    await cdp.detach();
  }
}

test.describe('Start page hero: wording and order', () => {
  test('the heading reads exactly the approved wording and is the only h1, labelling the hero', async ({ page }) => {
    await startseite(page);
    await expect(page.locator('h1')).toHaveCount(1);
    const h1 = page.locator('section.hero > .hero-inhalt > h1#titel.hero-titel');
    await expect(h1).toHaveCount(1);
    expect(normal(await h1.textContent())).toBe(UEBERSCHRIFT);
    expect(normal(await h1.innerText())).toBe(UEBERSCHRIFT);
    await expect(h1).toHaveAccessibleName(UEBERSCHRIFT);
    await expect(page.getByRole('heading', { level: 1, name: UEBERSCHRIFT, exact: true })).toBeVisible();
    await expect(page.locator('section.hero')).toHaveAttribute('aria-labelledby', 'titel');
    await expect(page.getByRole('region', { name: UEBERSCHRIFT, exact: true })).toHaveCount(1);
  });

  for (const schema of ['light', 'dark'] as const) {
    test(`only the last word "${AKZENT}" is in the accent colour (${schema})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: schema });
      await startseite(page);
      await expect(page.locator('.hero h1 .hero-akzent')).toHaveCount(1);
      await expect(page.locator('.hero h1 .hero-akzent')).toHaveText(AKZENT);
      const woerter = await page.locator('.hero h1').evaluate((h1) => {
        const probe = document.createElement('span');
        probe.style.color = 'var(--spark)';
        document.body.append(probe);
        const funke = getComputedStyle(probe).color;
        probe.remove();
        const liste: { wort: string; farbe: string; akzent: boolean }[] = [];
        const gang = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
        for (let knoten = gang.nextNode() as Text | null; knoten; knoten = gang.nextNode() as Text | null) {
          const el = knoten.parentElement!;
          for (const wort of knoten.data.matchAll(/\S+/g)) {
            liste.push({
              wort: wort[0],
              farbe: getComputedStyle(el).color,
              akzent: el.closest('.hero-akzent') !== null,
            });
          }
        }
        return { funke, liste, ueberschrift: getComputedStyle(h1).color };
      });
      expect(woerter.liste.map((w) => w.wort).join(' ')).toBe(UEBERSCHRIFT);
      expect(woerter.liste.filter((w) => w.akzent).map((w) => w.wort)).toEqual([AKZENT]);
      expect(woerter.liste.at(-1)?.akzent, 'the accent is the last word').toBe(true);
      // The accent word is in --spark, every word before it in the colour of the heading, which is not --spark.
      expect(woerter.liste.filter((w) => w.farbe === woerter.funke).map((w) => w.wort)).toEqual([AKZENT]);
      expect(woerter.ueberschrift).not.toBe(woerter.funke);
      expect(
        woerter.liste.filter((w) => !w.akzent && w.farbe !== woerter.ueberschrift).map((w) => w.wort),
        'words before the accent in another colour than the heading',
      ).toEqual([]);
    });
  }

  test('the spark graphic stays decoration inside the heading and adds no text', async ({ page }) => {
    // Where in the heading the graphic sits is up to the layout (since 30.11.2026 it follows the last word, so that the
    // sparks start at its end); what counts is that there is exactly one, that it is hidden from assistive technology,
    // cannot be focused and adds no text, and that the heading reads and is named exactly as approved.
    await startseite(page);
    await expect(page.locator('svg.hero-funken')).toHaveCount(1);
    const grafik = page.locator('.hero h1 svg.hero-funken');
    await expect(grafik).toHaveCount(1);
    await expect(grafik).toHaveAttribute('aria-hidden', 'true');
    await expect(grafik).toHaveAttribute('focusable', 'false');
    const inhalt = await grafik.evaluate((svg) => ({
      text: svg.textContent ?? '',
      textElemente: [...svg.querySelectorAll('text, tspan, title, desc, foreignObject')].map((e) => e.localName),
      tabindex: [svg, ...svg.querySelectorAll('*')].filter((e) => e.hasAttribute('tabindex')).map((e) => e.localName),
      fokussierbar: [...svg.querySelectorAll('a, [href], [contenteditable]')].map((e) => e.localName),
    }));
    expect(inhalt.text.trim(), 'text inside the graphic').toBe('');
    expect(inhalt.textElemente).toEqual([]);
    expect(inhalt.tabindex, 'elements of the graphic with a tabindex').toEqual([]);
    expect(inhalt.fokussierbar, 'links or editable elements in the graphic').toEqual([]);
    // Nothing in the graphic can take the focus from the keyboard either.
    const fokus = await grafik.evaluate((svg) => {
      const ziele = [svg, ...svg.querySelectorAll('*')] as (SVGElement & { focus(): void })[];
      return ziele.filter((el) => (el.focus(), document.activeElement === el)).map((el) => el.localName);
    });
    expect(fokus, 'elements of the graphic that take the focus').toEqual([]);
    const h1 = page.locator('.hero h1');
    expect(normal(await h1.textContent())).toBe(UEBERSCHRIFT);
    expect(normal(await h1.innerText())).toBe(UEBERSCHRIFT);
    await expect(h1).toHaveAccessibleName(UEBERSCHRIFT);
    expect(normal(await page.locator('.hero h1 .hero-wortlaut').textContent())).toBe(UEBERSCHRIFT);
  });

  test('the hero holds the heading, the subheading, the intro and the buttons, in this order and nothing else', async ({
    page,
  }) => {
    await startseite(page);
    const kinder = await page
      .locator('.hero > .hero-inhalt')
      .evaluate((inhalt) =>
        [...inhalt.children].map((el) => `${el.localName}${[...el.classList].map((c) => `.${c}`).join('')}`),
      );
    expect(kinder).toEqual(['h1.hero-titel', 'p.hero-unter', 'p.lead.hero-lead', 'p.hero-knoepfe']);
    // Also on the screen, top to bottom, without overlap.
    const kaesten = await page
      .locator('.hero > .hero-inhalt > *')
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect()).map((r) => ({ oben: r.top, unten: r.bottom })));
    for (let i = 1; i < kaesten.length; i++) {
      expect(kaesten[i].oben, `element ${i + 1} starts below element ${i}`).toBeGreaterThanOrEqual(
        kaesten[i - 1].unten,
      );
    }
  });

  test('the subheading is a paragraph, not a heading, with exactly the approved wording', async ({ page }) => {
    await startseite(page);
    const unter = page.locator('.hero h1 + p.hero-unter');
    await expect(unter).toHaveCount(1);
    await expect(unter).toBeVisible();
    expect(normal(await unter.textContent())).toBe(UNTERZEILE);
    expect(await unter.evaluate((p) => [p.getAttribute('role'), p.getAttribute('aria-level')])).toEqual([null, null]);
    expect(await unter.evaluate((p) => p.querySelector('*')?.localName ?? null), 'no markup inside').toBeNull();
    // The heading stays the only heading of the hero.
    await expect(page.locator('section.hero').getByRole('heading')).toHaveCount(1);
  });

  test('the intro is exactly the one approved sentence, and the old intro is gone', async ({ page }) => {
    await startseite(page);
    const lead = page.locator('.hero .hero-unter + p.lead.hero-lead');
    await expect(lead).toHaveCount(1);
    expect(normal(await lead.textContent())).toBe(FLIESSTEXT);
    expect(await page.locator('body').textContent()).not.toMatch(ALTER_FLIESSTEXT);
  });

  test('the two buttons are unchanged', async ({ page }) => {
    await startseite(page);
    const knoepfe = page.locator('.hero .hero-lead + p.hero-knoepfe > a');
    await expect(knoepfe).toHaveCount(2);
    await expect(knoepfe.nth(0)).toHaveText('Zum Vergleichstest');
    await expect(knoepfe.nth(0)).toHaveAttribute('class', 'knopf');
    await expect(knoepfe.nth(0)).toHaveAttribute('href', /\/vergleichstest\/$/);
    await expect(knoepfe.nth(1)).toHaveText('Alle Artikel');
    await expect(knoepfe.nth(1)).toHaveAttribute('class', 'knopf knopf-zweit');
    await expect(knoepfe.nth(1)).toHaveAttribute('href', /\/blog\/$/);
  });

  test('the line above the heading is gone: no element, no text, no style rule', async ({ page, request }) => {
    await startseite(page);
    await expect(page.locator('.hero-kicker')).toHaveCount(0);
    expect(await page.locator('html').textContent()).not.toMatch(KICKER);
    const html = await (await request.get('')).text();
    expect(html).not.toMatch(KICKER);
    expect(html).not.toMatch(/hero-kicker/);
    // Neither in the CSSOM (all rules, also inside media and container rules) nor in the delivered stylesheets.
    const css = await page.evaluate(async () => {
      const selektoren: string[] = [];
      const gehe = (regeln: CSSRuleList) => {
        for (const r of regeln) {
          if (r instanceof CSSStyleRule) selektoren.push(r.selectorText);
          if ('cssRules' in r) gehe((r as CSSGroupingRule).cssRules);
        }
      };
      const dateien: string[] = [];
      for (const blatt of document.styleSheets) {
        gehe(blatt.cssRules);
        if (blatt.href) dateien.push(await (await fetch(blatt.href)).text());
      }
      return { selektoren, dateien };
    });
    expect(css.selektoren.length, 'style rules found').toBeGreaterThan(0);
    expect(css.selektoren.filter((s) => s.includes('hero-kicker'))).toEqual([]);
    expect(css.dateien.length, 'stylesheets delivered').toBeGreaterThan(0);
    expect(css.dateien.filter((t) => t.includes('hero-kicker'))).toEqual([]);
  });

  test('the hero text addresses the reader with du, speaks as ich and has no dashes', async ({ page }) => {
    await startseite(page);
    const text = normal(await page.locator('.hero').innerText());
    expect(text).not.toMatch(/[–—]/);
    expect(text).not.toMatch(/(?<![\p{L}])(?:Sie|Ihnen|Ihr|Ihre[mnrs]?)(?![\p{L}])/u);
    expect(text).toMatch(/(?<![\p{L}])Ich(?![\p{L}])/u);
    expect(text).toMatch(/(?<![\p{L}])deinem(?![\p{L}])/u);
  });

  test('the start page loads nothing from other servers', async ({ page, baseURL }) => {
    const fremd: string[] = [];
    const eigen = new URL(baseURL ?? 'http://127.0.0.1/').origin;
    page.on('request', (r) => {
      const u = new URL(r.url());
      if (!['data:', 'blob:'].includes(u.protocol) && u.origin !== eigen) fremd.push(r.url());
    });
    await startseite(page);
    await page.waitForLoadState('networkidle');
    expect(fremd).toEqual([]);
  });
});

/** What follows the hero on the start page (acceptance A5: unchanged by the new hero wording). */
const UNTER_DEM_HERO = {
  abschnitte: [
    'Was dich hier erwartet',
    'Sicherheit zuerst',
    'Einstieg nach Zielgruppe',
    'Themen',
    'Rechner',
    'Neueste Artikel',
  ],
  karten: [
    {
      titel: 'Was du hier findest',
      punkte: [
        'Grundlagenartikel mit Quellen und Stand-Datum',
        'einen Vergleichstest, in dem ich selbst messe',
        'zwei Rechner: Lebensdauer eines Stabs und Stabgröße nach Alter',
      ],
    },
    {
      titel: 'Was du hier nicht findest',
      punkte: [
        'Werbung, Affiliate-Links oder bezahlte Platzierungen',
        'Tracker oder Cookies',
        'erfundene Testergebnisse: Was ich nicht gemessen habe, steht nicht als Messwert da',
      ],
    },
  ],
  sicherheit:
    'Bevor du Funken schlägst: Kläre, ob Feuer an diesem Ort erlaubt ist, achte auf die aktuelle Waldbrandgefahr und halte Wasser zum Löschen bereit. Kinder üben nur mit einem Erwachsenen.',
  fussnote: 'Keine Werbung. Keine Tracker. Keine Cookies.',
  fusslinks: ['Impressum', 'Datenschutz', 'llms.txt'],
};

test.describe('Start page: unchanged around the hero', () => {
  test('the sections below the hero, their cards, the safety note and the footer are unchanged', async ({ page }) => {
    await startseite(page);
    const unten = await page.locator('section.hero').evaluate((hero) => {
      const text = (el: Element | null | undefined) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
      // Every h2 that comes after the hero in document order.
      const abschnitte = [...document.querySelectorAll('h2')]
        .filter((h) => hero.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING)
        .map(text);
      const erwartung = document.getElementById('erwartung')?.closest('section');
      const karten = [...(erwartung?.querySelectorAll('.karte') ?? [])].map((k) => ({
        titel: text(k.querySelector('h3')),
        punkte: [...k.querySelectorAll('li')].map(text),
      }));
      const box = document.getElementById('sicherheit-zuerst')?.closest('aside');
      const zielgruppen = [
        ...(document.getElementById('zielgruppen')?.closest('section')?.querySelectorAll('h3') ?? []),
      ].map(text);
      const fuss = document.querySelector('footer');
      return {
        naechstes: hero.nextElementSibling?.querySelector(':scope > section')?.getAttribute('aria-labelledby') ?? null,
        abschnitte,
        karten,
        sicherheit: text(box?.querySelector('p')),
        zielgruppen,
        fuss: text(fuss),
        fusslinks: [...(fuss?.querySelectorAll('a') ?? [])].map(text),
      };
    });
    expect(unten.naechstes, 'the section right after the hero').toBe('erwartung');
    expect(unten.abschnitte).toEqual(UNTER_DEM_HERO.abschnitte);
    expect(unten.karten).toEqual(UNTER_DEM_HERO.karten);
    expect(unten.sicherheit).toBe(UNTER_DEM_HERO.sicherheit);
    expect(unten.zielgruppen).toEqual(ZIELGRUPPEN_IDS.map((z) => ZIELGRUPPEN[z].name));
    expect(unten.fuss).toContain(UNTER_DEM_HERO.fussnote);
    expect(unten.fusslinks).toEqual(expect.arrayContaining(UNTER_DEM_HERO.fusslinks));
  });

  test('claim, title, meta description and JSON-LD stay as they were', async ({ page }) => {
    expect(SITE.claim).toBe(CLAIM);
    await startseite(page);
    expect(await page.title()).toBe(TITEL);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', BESCHREIBUNG);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', TITEL);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', BESCHREIBUNG);
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((t) => JSON.parse(t));
    const seite = ld.find((d) => d['@type'] === 'WebSite');
    expect(seite?.name).toBe(SEITENNAME);
    expect(seite?.description).toBe(BESCHREIBUNG);
  });
});

test.describe('Start page hero: spacing above the heading', () => {
  for (const breite of ALLE) {
    test(`the heading starts where the hero padding ends, with room above it, at ${breite} px width`, async ({
      page,
    }) => {
      await startseite(page, breite);
      const lage = await page.locator('.hero').evaluate((hero) => {
        const h1 = hero.querySelector('h1')!;
        const s = getComputedStyle(hero);
        return {
          abstand: h1.getBoundingClientRect().top - hero.getBoundingClientRect().top,
          polster: parseFloat(s.paddingTop),
          rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
        };
      });
      // Nothing left over from the removed line (no margin, no empty element) and not glued to the top edge.
      expect(lage.abstand, `gap above the heading; hero padding ${lage.polster} px`).toBeCloseTo(lage.polster, 0);
      expect(lage.abstand).toBeGreaterThanOrEqual(2 * lage.rem);
    });
  }
});

test.describe('Start page hero: the subheading reads as one', () => {
  for (const breite of ALLE) {
    test(`it is larger or bolder than the intro and far smaller than the heading, in the page font, at ${breite} px width`, async ({
      page,
    }) => {
      await startseite(page, breite);
      const m = await page.locator('.hero').evaluate((hero) => {
        const werte = (sel: string) => {
          const s = getComputedStyle(hero.querySelector(sel)!);
          return { groesse: parseFloat(s.fontSize), gewicht: Number(s.fontWeight), familie: s.fontFamily };
        };
        return {
          h1: werte('h1'),
          unter: werte('.hero-unter'),
          lead: werte('.hero-lead'),
          body: getComputedStyle(document.body).fontFamily,
        };
      });
      const lage = JSON.stringify(m);
      expect(m.unter.groesse > m.lead.groesse || m.unter.gewicht > m.lead.gewicht, `larger or bolder; ${lage}`).toBe(
        true,
      );
      expect(m.unter.groesse, `not smaller than the intro; ${lage}`).toBeGreaterThanOrEqual(m.lead.groesse);
      expect(m.unter.groesse, `far smaller than the heading (at most 60 %); ${lage}`).toBeLessThanOrEqual(
        0.6 * m.h1.groesse,
      );
      expect(m.unter.familie, 'font list of the page').toBe(m.body);
      // The font really drawn is the family of the intro (a bold face may carry its style in the family name, such
      // as "Inter Bold"): no font of its own.
      const schriften = await schriftenVon(page, ['.hero-unter', '.hero-lead']);
      expect(schriften['.hero-unter'].length).toBeGreaterThan(0);
      expect(
        schriften['.hero-unter'].filter((u) => !schriften['.hero-lead'].some((l) => u.startsWith(l))),
        `fonts of the subheading not of the family of the intro (${schriften['.hero-lead'].join(', ')})`,
      ).toEqual([]);
    });
  }

  for (const schema of ['light', 'dark'] as const) {
    test(`its colour is a design token of the page (${schema})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: schema });
      await startseite(page);
      const farben = await page.locator('.hero-unter').evaluate((p) => {
        const wurzel = getComputedStyle(document.documentElement);
        const probe = document.createElement('span');
        document.body.append(probe);
        const tokens: Record<string, string> = {};
        for (const name of Array.from(wurzel)) {
          if (!name.startsWith('--')) continue;
          probe.style.color = '';
          probe.style.color = `var(${name})`;
          tokens[name] = getComputedStyle(probe).color;
        }
        probe.remove();
        return { farbe: getComputedStyle(p).color, tokens };
      });
      const passend = Object.entries(farben.tokens)
        .filter(([, f]) => f === farben.farbe)
        .map(([n]) => n);
      expect(passend, `colour ${farben.farbe}`).not.toEqual([]);
    });
  }
});

/** Relative luminance (WCAG 2) of an sRGB colour. */
const luminanz = ([r, g, b]: number[]) => {
  const k = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * k(r) + 0.7152 * k(g) + 0.0722 * k(b);
};
const kontrast = (a: number[], b: number[]) => {
  const [hell, dunkel] = [luminanz(a), luminanz(b)].sort((x, y) => y - x);
  return (hell + 0.05) / (dunkel + 0.05);
};

/** Hero text whose contrast is measured: the subheading (required by its acceptance), the intro and the heading. */
const KONTRAST_TEXTE = [
  { name: 'subheading', selektor: '.hero-unter' },
  { name: 'intro', selektor: '.hero-lead' },
  { name: 'heading', selektor: '.hero-wortlaut' },
  { name: 'accent', selektor: '.hero-akzent' },
];

test.describe('Start page hero: contrast of the text against the painted background', () => {
  for (const schema of ['light', 'dark'] as const) {
    for (const breite of [320, 640, 1280]) {
      test(`the subheading, the intro and the heading reach WCAG AA (${schema}, ${breite} px width)`, async ({
        page,
      }, info) => {
        // The background behind the text is the hero surface with the faint mesh, which drifts (24 s, alternating).
        // It is measured with the text made transparent and the sparks hidden, at the start, the middle and the end of
        // the drift, under every glyph box; the text colour is the computed one. Large text (24 px, or 18.66 px and
        // bold) needs 3:1, other text 4.5:1.
        await page.emulateMedia({ colorScheme: schema, reducedMotion: 'no-preference' });
        await startseite(page, breite);
        const texte = await page.locator('.hero').evaluate((hero, liste) => {
          return liste.map(({ name, selektor }) => {
            const el = hero.querySelector(selektor)!;
            const s = getComputedStyle(el);
            const kaesten: [number, number, number, number][] = [];
            // Only the text nodes that belong to this element itself (the heading without its accent).
            for (const knoten of el.childNodes) {
              if (knoten.nodeType !== Node.TEXT_NODE) continue;
              const t = knoten as Text;
              for (const wort of t.data.matchAll(/\S+/g)) {
                const bereich = document.createRange();
                bereich.setStart(t, wort.index);
                bereich.setEnd(t, wort.index + wort[0].length);
                for (const r of bereich.getClientRects()) {
                  if (r.width > 0 && r.height > 0) kaesten.push([r.left, r.top, r.right, r.bottom]);
                }
              }
            }
            return {
              name,
              farbe: s.color,
              groesse: parseFloat(s.fontSize),
              gewicht: Number(s.fontWeight),
              kaesten,
            };
          });
        }, KONTRAST_TEXTE);
        for (const t of texte) expect(t.kaesten.length, `glyph boxes of the ${t.name}`).toBeGreaterThan(0);

        await page.addStyleTag({
          content:
            '.hero-inhalt, .hero-inhalt * { color: transparent !important; text-shadow: none !important; } ' +
            '.hero-funken { visibility: hidden !important; }',
        });
        const hero = (await page.locator('.hero').boundingBox())!;
        const clip = {
          x: Math.max(0, Math.floor(hero.x)),
          y: Math.max(0, Math.floor(hero.y)),
          width: Math.floor(Math.min(hero.width, breite)),
          height: Math.floor(Math.min(hero.height, (page.viewportSize()?.height ?? 800) - Math.max(0, hero.y))),
        };
        const dekoder = await page.context().newPage();
        try {
          for (const anteil of [0, 0.5, 1]) {
            await page.locator('.hero-flaeche').evaluate((f, a) => {
              for (const anim of f.getAnimations({ subtree: true })) {
                anim.pause();
                const dauer = Number(anim.effect?.getComputedTiming().duration ?? 0);
                anim.currentTime = Math.min(a * dauer, dauer - 1);
              }
            }, anteil);
            const bild = await page.screenshot({ clip });
            const ergebnis = await dekoder.evaluate(
              async ([b64, clip, texte]) => {
                const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
                const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
                const leinwand = new OffscreenCanvas(bitmap.width, bitmap.height);
                const kontext = leinwand.getContext('2d')!;
                kontext.drawImage(bitmap, 0, 0);
                const daten = kontext.getImageData(0, 0, bitmap.width, bitmap.height);
                const massstab = bitmap.width / clip.width;
                return texte.map((t) => {
                  const pixel: number[][] = [];
                  for (const [l, o, r, u] of t.kaesten) {
                    for (let y = Math.ceil((o - clip.y) * massstab); y < Math.floor((u - clip.y) * massstab); y++) {
                      for (let x = Math.ceil((l - clip.x) * massstab); x < Math.floor((r - clip.x) * massstab); x++) {
                        if (x < 0 || y < 0 || x >= bitmap.width || y >= bitmap.height) continue;
                        const i = (y * bitmap.width + x) * 4;
                        pixel.push([daten.data[i], daten.data[i + 1], daten.data[i + 2]]);
                      }
                    }
                  }
                  return pixel;
                });
              },
              [bild.toString('base64'), clip, texte] as const,
            );
            for (const [i, t] of texte.entries()) {
              const rgb = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(t.farbe);
              expect(rgb, `colour of the ${t.name}: ${t.farbe}`).not.toBeNull();
              expect(Number(rgb![4] ?? 1), `the ${t.name} is opaque`).toBe(1);
              const text = [1, 2, 3].map((k) => Number(rgb![k]));
              const pixel = ergebnis[i];
              expect(pixel.length, `background pixels of the ${t.name}`).toBeGreaterThan(0);
              let schlechtester = Infinity;
              let wo: number[] = [];
              for (const p of pixel) {
                const k = kontrast(text, p);
                if (k < schlechtester) [schlechtester, wo] = [k, p];
              }
              const gross = t.groesse >= 24 || (t.groesse >= 18.66 && t.gewicht >= 700);
              const soll = gross ? 3 : 4.5;
              info.annotations.push({
                type: `lowest contrast of the ${t.name}`,
                description: `${schlechtester.toFixed(2)}:1 (needs ${soll}:1), ${t.farbe} on rgb(${wo.join(', ')}) at ${anteil} of the drift`,
              });
              expect(
                schlechtester,
                `${t.name} ${t.farbe} on rgb(${wo.join(', ')}) at ${anteil} of the drift, ${t.groesse} px, weight ${t.gewicht}`,
              ).toBeGreaterThanOrEqual(soll);
            }
          }
        } finally {
          await dekoder.close();
        }
      });
    }
  }
});

/** Words of the heading as laid out: their glyph boxes, and whether they lie inside the heading, hero and viewport. */
function woerterDerUeberschrift(page: Page) {
  return page.locator('.hero h1').evaluate((h1) => {
    const hero = h1.closest('.hero')!.getBoundingClientRect();
    const r = h1.getBoundingClientRect();
    const links = Math.max(r.left, hero.left, 0);
    const rechts = Math.min(r.right, hero.right, document.documentElement.clientWidth);
    const woerter: { wort: string; stuecke: number }[] = [];
    const raus: string[] = [];
    const gang = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    for (let knoten = gang.nextNode() as Text | null; knoten; knoten = gang.nextNode() as Text | null) {
      for (const wort of knoten.data.matchAll(/\S+/g)) {
        const bereich = document.createRange();
        bereich.setStart(knoten, wort.index);
        bereich.setEnd(knoten, wort.index + wort[0].length);
        const kaesten = [...bereich.getClientRects()].filter((k) => k.width > 0);
        woerter.push({ wort: wort[0], stuecke: kaesten.length });
        for (const k of kaesten) {
          // Across: the heading, the hero and the viewport. Up and down only the hero clips (the glyph boxes of a tight
          // line height reach a little above and below the heading box, which cuts nothing).
          if (
            k.left < links - 0.5 ||
            k.right > rechts + 0.5 ||
            k.top < hero.top - 0.5 ||
            k.bottom > hero.bottom + 0.5
          ) {
            raus.push(`"${wort[0]}" ${[k.left, k.top, k.right, k.bottom].map((n) => n.toFixed(1)).join(' ')}`);
          }
        }
      }
    }
    return {
      woerter,
      raus,
      ueberschrift: [r.left, r.top, r.right, r.bottom].map((n) => n.toFixed(1)).join(' '),
      scrollWidth: h1.scrollWidth,
      clientWidth: h1.clientWidth,
    };
  });
}

test.describe('Start page heading: no word cut off or broken', () => {
  for (const breite of ALLE) {
    test(`at ${breite} px width every word is whole, on one line, inside the heading, the hero and the viewport`, async ({
      page,
    }) => {
      await startseite(page, breite);
      const lage = await woerterDerUeberschrift(page);
      expect(lage.woerter.map((w) => w.wort).join(' ')).toBe(UEBERSCHRIFT);
      expect(lage.raus, `heading ${lage.ueberschrift}`).toEqual([]);
      expect(
        lage.woerter.filter((w) => w.stuecke !== 1).map((w) => `${w.wort}: ${w.stuecke} pieces`),
        'words broken across lines',
      ).toEqual([]);
      expect(lage.scrollWidth).toBeLessThanOrEqual(lage.clientWidth);
    });
  }

  for (const schrift of ['DejaVu Sans', 'Liberation Sans', 'Inter']) {
    test(`in ${schrift} forced on the heading every word is whole and inside at mobile widths`, async ({ page }) => {
      for (const breite of MOBIL) {
        await test.step(`${breite} px width`, async () => {
          await startseite(page, breite);
          await page.addStyleTag({ content: `.hero-titel { font-family: '${schrift}' }` });
          await ausgelegt(page);
          const benutzt = (await schriftenVon(page, ['.hero h1 .hero-wortlaut']))['.hero h1 .hero-wortlaut'];
          test.skip(
            !benutzt.every((f) => f.startsWith(schrift)),
            `${schrift} is not installed (${benutzt.join(', ')})`,
          );
          const lage = await woerterDerUeberschrift(page);
          expect.soft(lage.raus, `${breite} px, heading ${lage.ueberschrift}`).toEqual([]);
          expect
            .soft(
              lage.woerter.filter((w) => w.stuecke !== 1).map((w) => `${w.wort}: ${w.stuecke} pieces`),
              `${breite} px: words broken across lines`,
            )
            .toEqual([]);
          expect.soft(lage.scrollWidth, `${breite} px`).toBeLessThanOrEqual(lage.clientWidth);
        });
      }
    });
  }
});

test.describe('Start page heading on small screens: the float beside the upper lines leaves room for the widest word', () => {
  test(`--wort and the container query agree, and the room beside the float fits "${BREITESTES_WORT}" in every installed fallback font`, async ({
    page,
  }, info) => {
    await startseite(page, 360);
    const css = await page.locator('.hero h1').evaluate((h1) => {
      const s = getComputedStyle(h1);
      const em = parseFloat(s.fontSize);
      const abfragen: string[] = [];
      const gehe = (regeln: CSSRuleList) => {
        for (const r of regeln) {
          if (r instanceof CSSContainerRule && [...r.cssRules].some((x) => x.cssText.includes('hero-wortlaut'))) {
            abfragen.push(r.conditionText);
          }
          if ('cssRules' in r) gehe((r as CSSGroupingRule).cssRules);
        }
      };
      for (const blatt of document.styleSheets) gehe(blatt.cssRules);
      // The room the upper lines of the heading really get beside the float, as laid out: a box that starts a block
      // formatting context next to a float is narrowed to the room beside it (CSS 2.1, 9.5), so a probe of that kind
      // at the top of the heading is as wide as that room, whatever the float is made of.
      const probe = document.createElement('span');
      probe.style.cssText = 'display: flow-root; height: 0; margin: 0; padding: 0; border: 0';
      h1.prepend(probe);
      const frei = probe.getBoundingClientRect().width;
      probe.remove();
      const innen = h1.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      return {
        wort: s.getPropertyValue('--wort').trim(),
        abfragen,
        frei: frei / em,
        innen: innen / em,
      };
    });
    info.annotations.push({ type: 'css', description: JSON.stringify(css) });
    const wort = /^([\d.]+)em$/.exec(css.wort);
    expect(wort, `--wort on the heading: "${css.wort}"`).not.toBeNull();
    const wortEm = Number(wort![1]);
    expect(css.abfragen, 'container queries for the wording').toHaveLength(1);
    const abfrage = /^\(width >= ([\d.]+)em\)$/.exec(css.abfragen[0]);
    expect(abfrage, `container query "${css.abfragen[0]}"`).not.toBeNull();
    expect(Number(abfrage![1]), 'number of the container query').toBe(wortEm);

    // Every word of the heading, set like the heading in each font (size, weight, letter-spacing of the heading),
    // in em. A font counts only if the browser really draws the probe with it.
    const kandidaten = [...SCHRIFTEN, null];
    await page.locator('.hero h1').evaluate(
      (h1, [kandidaten, woerter]) => {
        kandidaten.forEach((schrift, i) => {
          woerter.forEach((w, j) => {
            const probe = document.createElement('span');
            probe.className = 'wortprobe';
            probe.id = `wortprobe-${i}-${j}`;
            probe.textContent = w;
            probe.style.cssText =
              'position: absolute; left: 0; top: 0; white-space: nowrap; visibility: hidden; text-transform: none;' +
              (schrift === null ? '' : `font-family: '${schrift}';`);
            h1.append(probe);
          });
        });
      },
      [kandidaten, UEBERSCHRIFT.split(' ')] as const,
    );
    const woerter = UEBERSCHRIFT.split(' ');
    const selektoren = kandidaten.flatMap((_, i) => woerter.map((__, j) => `#wortprobe-${i}-${j}`));
    const breiten = await page.locator('.hero h1').evaluate((h1) => {
      const em = parseFloat(getComputedStyle(h1).fontSize);
      const m: Record<string, number> = {};
      for (const p of h1.querySelectorAll<HTMLElement>('.wortprobe')) m[p.id] = p.getBoundingClientRect().width / em;
      return m;
    });
    await ausgelegt(page);
    const schriften = await schriftenVon(page, selektoren);
    const gemessen: Record<string, Record<string, number>> = {};
    const fehlt: string[] = [];
    kandidaten.forEach((schrift, i) => {
      const benutzt = new Set(woerter.flatMap((_, j) => schriften[`#wortprobe-${i}-${j}`]));
      const name = schrift ?? `used by the page: ${[...benutzt].join(', ')}`;
      if (benutzt.size !== 1 || (schrift !== null && ![...benutzt][0].startsWith(schrift))) {
        fehlt.push(`${name} (drawn with ${[...benutzt].join(', ') || 'nothing'})`);
        return;
      }
      gemessen[name] = Object.fromEntries(woerter.map((w, j) => [w, breiten[`wortprobe-${i}-${j}`]]));
    });
    info.annotations.push(
      { type: 'widths in em', description: JSON.stringify(gemessen) },
      { type: 'fonts not installed', description: fehlt.join('; ') || 'none' },
    );
    expect(Object.keys(gemessen).length, `fonts measured; not installed: ${fehlt.join('; ')}`).toBeGreaterThanOrEqual(
      3,
    );
    expect(
      Object.keys(gemessen).some((n) => n.startsWith('used by the page')),
      'the font of the page itself',
    ).toBe(true);

    let breitestes = 0;
    for (const [schrift, w] of Object.entries(gemessen)) {
      const sortiert = Object.entries(w).sort((a, b) => b[1] - a[1]);
      expect(sortiert[0][0], `widest word in ${schrift}: ${JSON.stringify(w)}`).toBe(BREITESTES_WORT);
      breitestes = Math.max(breitestes, sortiert[0][1]);
    }
    // Control: at 360 px the float is there, so the upper lines are narrower than the heading.
    expect(css.frei, `room beside the float in em; heading ${css.innen.toFixed(3)} em wide`).toBeLessThan(
      css.innen - 0.01,
    );
    // Beside the float the upper lines have the room measured above: the widest word fits in every font.
    expect(
      css.frei,
      `room beside the float in em; widest "${BREITESTES_WORT}" ${breitestes.toFixed(3)} em`,
    ).toBeGreaterThanOrEqual(breitestes);
    // And --wort was measured for this word, not left over: at most 0.4em more room than needed.
    expect(css.frei - breitestes, 'spare room beside the float in em').toBeLessThanOrEqual(0.4);
  });

  for (const breite of MOBIL) {
    test(`the subheading and the intro run across the full width below the spark graphic at ${breite} px width`, async ({
      page,
    }) => {
      await startseite(page, breite);
      const lage = await page.locator('.hero-inhalt').evaluate((inhalt) => {
        const s = getComputedStyle(inhalt);
        const innen = inhalt.getBoundingClientRect();
        const links = innen.left + parseFloat(s.paddingLeft);
        const rechts = innen.right - parseFloat(s.paddingRight);
        const svg = inhalt.querySelector('h1 .hero-funken')!.getBoundingClientRect();
        const h1 = inhalt.querySelector('h1')!.getBoundingClientRect();
        const kasten = (sel: string) => {
          const r = inhalt.querySelector(sel)!.getBoundingClientRect();
          return { links: r.left, rechts: r.right, oben: r.top };
        };
        return {
          links,
          rechts,
          svg: { unten: svg.bottom, breite: svg.width },
          h1unten: h1.bottom,
          unter: kasten('.hero-unter'),
          lead: kasten('.hero-lead'),
        };
      });
      const text = JSON.stringify(lage);
      expect(lage.svg.breite, `the spark graphic is there; ${text}`).toBeGreaterThan(0);
      expect(lage.h1unten, `the heading holds the spark graphic; ${text}`).toBeGreaterThanOrEqual(lage.svg.unten - 0.5);
      for (const [name, k] of [
        ['subheading', lage.unter],
        ['intro', lage.lead],
      ] as const) {
        expect(k.oben, `${name} starts below the spark graphic; ${text}`).toBeGreaterThanOrEqual(lage.svg.unten - 0.5);
        expect(k.links, `${name} starts at the left edge; ${text}`).toBeCloseTo(lage.links, 0);
        expect(k.rechts, `${name} reaches the right edge; ${text}`).toBeCloseTo(lage.rechts, 0);
      }
    });
  }

  for (const v of VERGROESSERUNGEN) {
    test(`the subheading and the intro run below the spark graphic at 640 px width with ${v.name}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 640, height: 800 });
      await v.einstellen(page);
      await page.goto('');
      await v.nachLaden?.(page);
      const lage = await page.locator('.hero-inhalt').evaluate((inhalt) => ({
        svg: inhalt.querySelector('h1 .hero-funken')!.getBoundingClientRect().toJSON() as DOMRect,
        unter: inhalt.querySelector('.hero-unter')!.getBoundingClientRect().toJSON() as DOMRect,
        lead: inhalt.querySelector('.hero-lead')!.getBoundingClientRect().toJSON() as DOMRect,
        rechts: inhalt.getBoundingClientRect().right - parseFloat(getComputedStyle(inhalt).paddingRight),
      }));
      const text = JSON.stringify(lage);
      expect(lage.svg.width, `the spark graphic is there; ${text}`).toBeGreaterThan(0);
      expect(lage.unter.top, text).toBeGreaterThanOrEqual(lage.svg.bottom - 0.5);
      expect(lage.lead.top, text).toBeGreaterThanOrEqual(lage.svg.bottom - 0.5);
      expect(lage.unter.right, text).toBeCloseTo(lage.rechts, 0);
      expect(lage.lead.right, text).toBeCloseTo(lage.rechts, 0);
    });
  }
});

/**
 * Wide screens for the layout check: DESKTOP plus a tablet and both sides of 952 px, where the hero is 56em wide and
 * the graphic is placed anew (see global.css). Also as a still picture: with reduced motion a hero below 56em moves the
 * graphic right of the buttons, so far that it reaches out of the hero at 641 px, which must not let the page scroll.
 */
const DESKTOP_LAYOUT = [641, 768, 951, 952, 1024, 1280];

test.describe('Start page hero on wide screens: layout intact', () => {
  for (const [breite, bewegung] of DESKTOP_LAYOUT.flatMap((b) =>
    (['no-preference', 'reduce'] as const).map((m) => [b, m] as const),
  )) {
    const name =
      bewegung === 'no-preference' ? `${breite} px width` : `${breite} px width with prefers-reduced-motion: reduce`;
    test(`text block and graphic sit as before at ${name}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: bewegung });
      await startseite(page, breite);
      expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(
        bewegung === 'reduce',
      );
      const lage = await page.locator('.hero').evaluate((hero) => {
        const h = hero.getBoundingClientRect();
        const schraege =
          parseFloat(getComputedStyle(hero).paddingBottom) - parseFloat(getComputedStyle(hero).paddingTop);
        const svg = hero.querySelector('.hero-funken')!;
        const sv = getComputedStyle(svg);
        const inhalt = [...hero.querySelectorAll('.hero-inhalt > *')].map(
          (el) => el.getBoundingClientRect().toJSON() as DOMRect,
        );
        return {
          hero: h.toJSON() as DOMRect,
          schraege,
          grafik: {
            box: svg.getBoundingClientRect().toJSON() as DOMRect,
            position: sv.position,
            z: sv.zIndex,
            float: sv.float,
          },
          inhalt,
          ueberlauf: document.documentElement.scrollWidth - window.innerWidth,
        };
      });
      const text = JSON.stringify(lage);
      expect(lage.ueberlauf, 'horizontal scrolling').toBeLessThanOrEqual(0);
      // The graphic is a picture behind the text, not in the text flow (on small screens it sits beside the last word).
      expect([lage.grafik.position, lage.grafik.z, lage.grafik.float]).toEqual(['absolute', '-1', 'none']);
      expect(lage.grafik.box.width, text).toBeGreaterThan(0);
      // Its bottom sits on the slanted edge of the hero (padding-bottom minus padding-top is the slant).
      expect(lage.grafik.box.bottom, text).toBeCloseTo(lage.hero.bottom - lage.schraege, 0);
      // The text block keeps its order and stays inside the hero, above the slant, from the same left edge.
      for (const [i, k] of lage.inhalt.entries()) {
        expect(k.left, `element ${i + 1}; ${text}`).toBeCloseTo(lage.inhalt[0].left, 0);
        expect(k.right, `element ${i + 1}; ${text}`).toBeLessThanOrEqual(lage.hero.right);
        expect(k.bottom, `element ${i + 1}; ${text}`).toBeLessThanOrEqual(lage.hero.bottom - lage.schraege);
        if (i > 0) expect(k.top, `element ${i + 1}; ${text}`).toBeGreaterThanOrEqual(lage.inhalt[i - 1].bottom);
      }
      expect(lage.inhalt[0].top, text).toBeGreaterThan(lage.hero.top);
    });
  }
});
