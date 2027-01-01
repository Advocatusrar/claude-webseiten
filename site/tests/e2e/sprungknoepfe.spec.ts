// The two buttons under the title of four articles, German and English (operator, 30 December 2026: „größer“;
// src/components/Sprungknoepfe.astro, src/lib/sprungknoepfe.ts), as delivered:
// (1) On a phone (390 × 844, as loaded, not scrolled; each language in one project, so the German page light and the
//     English one dark): directly under the H1 one row with exactly the two links of the operator's order (on
//     „Feuerstahl richtig benutzen“ since 1 January 2027 „Zur Anleitung“ / "To the steps" first), in order,
//     each its text and its target written out here (an anchor of the article, the heading there; the set finder of the
//     language, its H1); the first a filled button (a background of its own, not the page's), the second the secondary
//     one (no background, an outline drawn as an inset shadow); each at least 44 px high and wide, side by side, inside
//     the row, the row inside the head; both wholly on the first screen (CLAUDE.md, „Übersichtlichkeit“: the next step
//     without scrolling); the page does not scroll sideways. The spacing between the head and the text: on „Feuerstahl
//     richtig benutzen“ / "Using a ferro rod properly" tighter than without the buttons (head and label without a
//     bottom margin, the first H2 with --space-3 above it, as before with the text links), in the three other articles
//     exactly as without them (the row taken out of the page in the same load and measured again). From the keyboard
//     (focus, Enter) each button brings its target into view and sets the address, or opens the set finder; not on the
//     article on using a rod, whose jump targets feuerstahl-praxis.spec.ts follows with every in-page link of the page.
// (2) The delivered HTML (requests, one project): the row on exactly these eight article pages, none on the other
//     published articles; the Markdown versions have no link with the text of a button (the buttons are not part of
//     them).
// (3) Large type on a narrow screen (browser font size 32 px, 200 % text zoom, at 320 px; one project): nothing of the
//     row reaches past its inner edge, nothing of it outside the viewport or cut off (ueberlauf.ts, the row as a frame),
//     every button still at least 44 px high, the page does not scroll sideways. 24 px at 320 and 360 px for every page:
//     schriftgroesse-alle-seiten.spec.ts; axe in both colour schemes: seiten.spec.ts.
// The guard against an id that is no published article and the rendering of the table: tests/unit/sprungknoepfe.test.ts.
import { expect, test, type Page } from '@playwright/test';
import { artikelPfad, markdownPfad, veroeffentlichte } from './artikelquellen';
import type { Sprache } from './hilfen';
import { EIN_PROJEKT, SCHMAL_GROSS } from './projekte';
import { browserSchrift, DOPPELTE_WURZEL, laden } from './schriftgroesse';
import { seitenlage } from './ueberlauf';

/** A button: its text, its target (an anchor of the article, or a page path without base) and the heading there. */
type Knopf = { text: string; ziel: string; ueberschrift: string };
interface Artikel {
  sprache: Sprache;
  pfad: string;
  knoepfe: [Knopf, Knopf];
  /** The tight spacing between title and text (only the article on using a rod). */
  eng: boolean;
}

const ARTIKEL: Artikel[] = [
  {
    sprache: 'de',
    pfad: 'blog/feuerstahl-benutzen/',
    eng: true,
    knoepfe: [
      // since 1 January 2027 the numbered steps instead of the checklist
      {
        text: 'Zur Anleitung',
        ziel: '#feuerstahl-benutzen-schritt-für-schritt',
        ueberschrift: 'Feuerstahl benutzen: Schritt für Schritt',
      },
      { text: 'Zur Fehlersuche', ziel: '#fehlersuche', ueberschrift: 'Wo hakt es?' },
    ],
  },
  {
    sprache: 'de',
    pfad: 'blog/feuerstahl-worauf-achten/',
    eng: false,
    knoepfe: [
      { text: 'Zum Set-Finder', ziel: 'set-finder/', ueberschrift: 'Welches Feuerstahl-Set passt zu dir?' },
      {
        text: 'Zur Lebensdauer',
        ziel: '#wie-lange-hält-ein-feuerstahl',
        ueberschrift: 'Wie lange hält ein Feuerstahl?',
      },
    ],
  },
  {
    sprache: 'de',
    pfad: 'blog/striker-worauf-achten/',
    eng: false,
    knoepfe: [
      {
        text: 'Zu den Messwerten',
        ziel: '#was-zeigen-meine-messungen-an-elf-strikern',
        ueberschrift: 'Was zeigen meine Messungen an elf Strikern?',
      },
      {
        text: 'Zu meinen drei besten Strikern',
        ziel: '#meine-drei-besten-striker-im-vergleich-mit-einem-günstigen-multitool-striker',
        ueberschrift: 'Meine drei besten Striker im Vergleich mit einem günstigen Multitool-Striker',
      },
    ],
  },
  {
    sprache: 'de',
    pfad: 'blog/verbindung-shockcord-worauf-achten/',
    eng: false,
    knoepfe: [
      { text: 'Zum Schnur-Rechner', ziel: '#rechner-schnur', ueberschrift: 'Wie lang muss die Schnur sein?' },
      { text: 'Zu den Messwerten', ziel: '#messwerte-im-detail', ueberschrift: 'Messwerte im Detail' },
    ],
  },
  {
    sprache: 'en',
    pfad: 'en/blog/how-to-use-a-ferro-rod/',
    eng: true,
    knoepfe: [
      {
        text: 'To the steps',
        ziel: '#how-to-use-a-ferro-rod-step-by-step',
        ueberschrift: 'How to use a ferro rod: step by step',
      },
      { text: 'To troubleshooting', ziel: '#troubleshooting', ueberschrift: 'Where is it going wrong?' },
    ],
  },
  {
    sprache: 'en',
    pfad: 'en/blog/buying-a-ferro-rod/',
    eng: false,
    knoepfe: [
      { text: 'To the set finder', ziel: 'en/set-finder/', ueberschrift: 'Which ferro rod set suits you?' },
      {
        text: 'How long a rod lasts',
        ziel: '#how-long-does-a-ferro-rod-last',
        ueberschrift: 'How long does a ferro rod last?',
      },
    ],
  },
  {
    sprache: 'en',
    pfad: 'en/blog/buying-a-striker/',
    eng: false,
    knoepfe: [
      {
        text: 'To the measurements',
        ziel: '#what-do-my-measurements-of-eleven-strikers-show',
        ueberschrift: 'What do my measurements of eleven strikers show?',
      },
      {
        text: 'To my three best strikers',
        ziel: '#my-three-best-strikers-compared-with-a-cheap-multi-tool-striker',
        ueberschrift: 'My three best strikers compared with a cheap multi-tool striker',
      },
    ],
  },
  {
    sprache: 'en',
    pfad: 'en/blog/paracord-or-shock-cord/',
    eng: false,
    knoepfe: [
      { text: 'To the cord calculator', ziel: '#rechner-schnur', ueberschrift: 'How long does the cord need to be?' },
      { text: 'To the measurements', ziel: '#the-measurements-in-detail', ueberschrift: 'The measurements in detail' },
    ],
  },
];

const HANDY = { width: 390, height: 844 };
/** The smallest size of a target (WCAG 2.5.5, and min-height of the buttons). */
const MIN = 44;

/** Head, row and buttons as laid out, read in one pass; with the spacing to the text with and without the row. */
function kopfLage() {
  const kasten = (el: Element | null | undefined) => {
    const r = el?.getBoundingClientRect();
    return r
      ? { links: r.left, rechts: r.right, oben: r.top, unten: r.bottom, breite: r.width, hoehe: r.height }
      : null;
  };
  const kopf = document.querySelector('main article > .artikel-kopf');
  const h1 = kopf?.querySelector(':scope > h1');
  const reihe = h1?.nextElementSibling as HTMLElement | null | undefined;
  const kennzeichnung = kopf?.querySelector(':scope > .kennzeichnung');
  const erstes = kopf?.nextElementSibling?.matches('.prose') ? kopf.nextElementSibling.firstElementChild : null;
  const stil = (el: Element | null | undefined, p: string) => (el ? getComputedStyle(el).getPropertyValue(p) : '');
  /** The spacing between the label (the last line of the head) and the first element of the text, and the margins. */
  const abstand = () => ({
    px:
      Math.round(
        ((erstes?.getBoundingClientRect().top ?? NaN) - (kennzeichnung?.getBoundingClientRect().bottom ?? NaN)) * 10,
      ) / 10,
    kopf: stil(kopf, 'margin-bottom'),
    kennzeichnung: stil(kennzeichnung, 'margin-bottom'),
    erstes: `${erstes?.localName} ${stil(erstes, 'margin-top')}`,
  });
  const knoepfe = [...(reihe?.children ?? [])].map((a) => {
    const c = getComputedStyle(a);
    return {
      tag: a.localName,
      klassen: [...a.classList].sort().join(' '),
      text: (a.textContent ?? '').replace(/\s+/g, ' ').trim(),
      href: decodeURIComponent(a.getAttribute('href') ?? ''),
      kasten: kasten(a)!,
      hintergrund: c.backgroundColor,
      schatten: c.boxShadow,
    };
  });
  const lage = {
    reihen: document.querySelectorAll('.sprungknoepfe').length,
    reiheNachH1: reihe?.classList.contains('sprungknoepfe') ?? false,
    reihe: kasten(reihe),
    kopf: kasten(kopf),
    knoepfe,
    seite: getComputedStyle(document.body).backgroundColor,
    scrollY,
    fenster: [innerWidth, innerHeight],
    ueberstand: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    space3: getComputedStyle(document.documentElement).getPropertyValue('--space-3').trim(),
    wurzel: parseFloat(getComputedStyle(document.documentElement).fontSize),
    mit: abstand(),
    ohne: abstand(),
  };
  // The same page without the row: taken out, measured, put back.
  if (reihe && h1) {
    reihe.remove();
    lage.ohne = abstand();
    h1.after(reihe);
  }
  return lage;
}

/** Alpha of a computed colour (rgb() is opaque). */
const alpha = (farbe: string) => {
  const m = /rgba?\(([^)]*)\)/.exec(farbe);
  if (!m) return farbe === 'transparent' ? 0 : 1;
  const teile = m[1].split(/[\s,/]+/).filter(Boolean);
  return teile.length > 3 ? Number(teile[3]) : 1;
};

/** Whether the page has stopped scrolling: the same position two frames later. */
const ruhig = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<boolean>((fertig) => {
        const y = scrollY;
        requestAnimationFrame(() => requestAnimationFrame(() => fertig(scrollY === y)));
      }),
  );

for (const a of ARTIKEL) {
  test.describe(`/${a.pfad}`, EIN_PROJEKT[a.sprache], () => {
    test.use({ viewport: HANDY });

    test(`the two buttons under the title on a phone: text, order, target, filled and outlined, at least ${MIN} px, on the first screen; the spacing to the text ${a.eng ? 'tight' : 'as without them'}${a.eng ? '' : '; Enter brings each target'}`, async ({
      page,
      baseURL,
    }) => {
      // without smooth scrolling (global.css scrolls smoothly only without a preference): each jump lands at once
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(a.pfad);
      await page.evaluate(() => document.fonts.ready);
      const l = await page.evaluate(kopfLage);
      expect([...l.fenster, l.scrollY], 'viewport, not scrolled (control)').toEqual([HANDY.width, HANDY.height, 0]);

      // one row, right after the H1, with the two buttons of the order and nothing else
      expect({ reihen: l.reihen, nachH1: l.reiheNachH1 }, 'the row of buttons').toEqual({ reihen: 1, nachH1: true });
      expect(
        l.knoepfe.map((k) => [k.tag, k.klassen, k.text, k.href]),
        'the buttons: element, classes, text, target',
      ).toEqual(
        a.knoepfe.map((k, i) => [
          'a',
          i === 0 ? 'knopf' : 'knopf knopf-zweit',
          k.text,
          k.ziel.startsWith('#') ? k.ziel : new URL(k.ziel, baseURL!.replace(/\/?$/, '/')).pathname,
        ]),
      );

      // filled and outlined: the first with a background of its own, the second without one and with an inset outline
      const [erster, zweiter] = l.knoepfe;
      expect(
        {
          ersterGefuellt: alpha(erster.hintergrund) === 1 && erster.hintergrund !== l.seite,
          zweiterOhneFlaeche: alpha(zweiter.hintergrund) === 0,
          zweiterUmrandet: /inset/.test(zweiter.schatten) && /\b[1-9]\d*(?:\.\d+)?px\b/.test(zweiter.schatten),
        },
        `backgrounds ${erster.hintergrund} / ${zweiter.hintergrund} on ${l.seite}, outline ${zweiter.schatten}`,
      ).toEqual({ ersterGefuellt: true, zweiterOhneFlaeche: true, zweiterUmrandet: true });

      // size and place: at least 44 px, side by side, inside the row, the row inside the head, on the first screen
      const r = l.reihe!;
      const k = l.kopf!;
      expect(
        l.knoepfe.map((x) => ({
          text: x.text,
          gross: x.kasten.hoehe >= MIN - 0.01 && x.kasten.breite >= MIN - 0.01,
          inReihe: x.kasten.links >= r.links - 0.5 && x.kasten.rechts <= r.rechts + 0.5,
          imErstenBildschirm: x.kasten.oben >= 0 && x.kasten.unten <= HANDY.height,
        })),
        `boxes ${JSON.stringify(l.knoepfe.map((x) => x.kasten))} in the row ${JSON.stringify(r)}`,
      ).toEqual(l.knoepfe.map((x) => ({ text: x.text, gross: true, inReihe: true, imErstenBildschirm: true })));
      expect(Math.abs(erster.kasten.oben - zweiter.kasten.oben), 'side by side: the same top').toBeLessThan(1);
      expect(erster.kasten.rechts <= zweiter.kasten.links, 'the first left of the second').toBe(true);
      expect(r.links >= k.links - 0.5 && r.rechts <= k.rechts + 0.5, 'the row inside the head').toBe(true);
      expect(l.ueberstand, 'page scrolls sideways, px').toBe(0);

      // the spacing between the head and the text
      if (a.eng) {
        expect(l.mit.px, `tighter than without the buttons (${JSON.stringify(l.ohne)})`).toBeLessThan(l.ohne.px);
        const space3 = parseFloat(l.space3) * l.wurzel;
        expect(
          { kopf: l.mit.kopf, kennzeichnung: l.mit.kennzeichnung, erstes: l.mit.erstes },
          'the tight spacing',
        ).toEqual({ kopf: '0px', kennzeichnung: '0px', erstes: `h2 ${space3}px` });
      } else expect(l.mit, 'the spacing to the text as without the buttons').toEqual(l.ohne);

      if (a.eng) return;
      // From the keyboard: an anchor first, then the page target (it leaves the page).
      const reihenfolge = [...a.knoepfe.keys()].sort(
        (i, j) => Number(!a.knoepfe[i].ziel.startsWith('#')) - Number(!a.knoepfe[j].ziel.startsWith('#')),
      );
      for (const i of reihenfolge) {
        const knopf = a.knoepfe[i];
        const link = page.locator('main .artikel-kopf > .sprungknoepfe > a').nth(i);
        await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
        await link.focus();
        await expect(link, `${knopf.text}: focused`).toBeFocused();
        await expect.poll(() => ruhig(page), `${knopf.text}: scrolled`).toBe(true);
        await page.keyboard.press('Enter');
        if (knopf.ziel.startsWith('#')) {
          const id = knopf.ziel.slice(1);
          await expect
            .poll(() => page.evaluate(() => decodeURIComponent(location.hash)), `${knopf.text}: address`)
            .toBe(knopf.ziel);
          const ziel = page.locator(`[id="${id}"]`);
          await expect(ziel, `${knopf.text}: one target`).toHaveCount(1);
          const ueberschrift = (await ziel.evaluate((el) => el.localName)) === 'section' ? ziel.locator('h2') : ziel;
          await expect(ueberschrift, `${knopf.text}: the heading of the target`).toHaveText(knopf.ueberschrift);
          await expect(ueberschrift, `${knopf.text}: the target in view`).toBeInViewport();
        } else {
          await expect(page, `${knopf.text}: the page`).toHaveURL(
            new URL(knopf.ziel, baseURL!.replace(/\/?$/, '/')).href,
          );
          await expect(page.locator('h1'), `${knopf.text}: its H1`).toHaveText(knopf.ueberschrift);
        }
      }
    });
  });
}

test(
  'the row of buttons on exactly the eight article pages, and in no Markdown version',
  EIN_PROJEKT.de,
  async ({ request }) => {
    const holen = async (pfad: string) => {
      const antwort = await request.get(pfad);
      expect(antwort.status(), pfad).toBe(200);
      return antwort.text();
    };
    const artikel = (['de', 'en'] as const).flatMap((s) => veroeffentlichte(s));
    expect(artikel.length, 'published articles (control)').toBeGreaterThan(ARTIKEL.length);
    const mitReihe: string[] = [];
    for (const x of artikel) {
      const html = await holen(artikelPfad(x));
      if (/<div class="sprungknoepfe[ "]/.test(html)) mitReihe.push(artikelPfad(x));
    }
    expect(mitReihe.sort(), 'article pages with the row').toEqual(ARTIKEL.map((x) => x.pfad).sort());
    for (const x of ARTIKEL) {
      const quelle = artikel.find((y) => artikelPfad(y) === x.pfad)!;
      const md = await holen(markdownPfad(quelle)!);
      const links = [...md.matchAll(/\[([^\]\n]+)\]\(/g)].map((m) => m[1].trim());
      expect(
        links.filter((t) => x.knoepfe.some((k) => k.text === t)),
        `${markdownPfad(quelle)}: links with the text of a button`,
      ).toEqual([]);
      expect(md, markdownPfad(quelle)).not.toContain('sprungknoepfe');
    }
  },
);

test.describe('the buttons with large type on a narrow screen', SCHMAL_GROSS, () => {
  const schrift = browserSchrift(DOPPELTE_WURZEL, ' (200 % text zoom)');
  for (const a of ARTIKEL) {
    test(`/${a.pfad} at 320 px with ${schrift.name}: nothing of the row past its edge, outside the viewport or cut off`, async ({
      page,
    }) => {
      await laden(page, schrift, { pfad: a.pfad, breite: 320 });
      const l = await page.evaluate(seitenlage, { rahmen: '.sprungknoepfe' });
      expect([l.viewport, l.wurzel], 'viewport and root font size (control)').toEqual([320, DOPPELTE_WURZEL]);
      expect(l.rahmen, 'the row').toHaveLength(1);
      const [reihe] = l.rahmen;
      expect(
        { ueberRand: reihe.ueberRand, ausserhalb: reihe.ausserhalb, abgeschnitten: reihe.abgeschnitten },
        'the row and its buttons',
      ).toEqual({ ueberRand: [], ausserhalb: [], abgeschnitten: [] });
      expect(l.scrollWidth - l.viewport, 'page scrolls sideways, px').toBe(0);
      const hoehen = await page
        .locator('.sprungknoepfe > a')
        .evaluateAll((as) => as.map((x) => Math.round(x.getBoundingClientRect().height * 10) / 10));
      expect(hoehen.length, 'buttons').toBe(2);
      expect(
        hoehen.filter((h) => h < MIN),
        `heights ${hoehen.join(', ')} px`,
      ).toEqual([]);
    });
  }
});
