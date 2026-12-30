// The section „Der Striker ist der Hauptakteur“ / "The striker plays the leading role" on both start pages (operator's
// decision of 30 December 2026), in the browser: what the unit test (tests/unit/startseite-hauptakteur.test.ts: markup,
// wording, place in the document, link) cannot see. At 320 px, the narrowest width the site is laid out for, as loaded
// (not scrolled, nothing opened), one page load per language:
// - Shown, not collapsed: the section, its heading, sentence, points and button render with a box, visible, nothing in
//   it cut off by a height limit; on the screen below the hero and above the proof strip, in the same column as the strip.
// - The existing info box, clearly but calmly set off: its background is --info-bg, unlike what lies behind it, its
//   borders --info-border, the left one 6 px wide and the others 1 px, its text in --text; in the light and in the dark
//   scheme (the second emulated in the same page load). No image (element, background or list image), no animation.
// - The heading larger than the sentence and bold, the strong part of each point bold, the rest of it not.
// - The button a touch target like the hero buttons: at least 44 × 44 px, and the computed styles of a button (type,
//   padding, height, corners, outline, colours) those of the hero's secondary button, in both schemes.
// - Nothing inside the box reaches past its inner edge sideways: no element and no character.
// - The accessible name of the region is its heading.
// That no page scrolls sideways at 320 and 360 px, also with larger type, is checked for every page by
// schriftgroesse-alle-seiten.spec.ts, the contrast of the text in both schemes by axe in seiten.spec.ts (both projects).
// The test sets the viewport and the colour scheme itself, so each page runs in one project (EIN_PROJEKT, projekte.ts).
import { expect, test, type Page } from '@playwright/test';
import { STARTSEITEN, type Sprache } from './hilfen';
import { EIN_PROJEKT } from './projekte';

const TITEL: Record<Sprache, string> = {
  de: 'Der Striker ist der Hauptakteur',
  en: 'The striker plays the leading role',
};
const NAME: Record<Sprache, string> = { de: 'German', en: 'English' };
const BREITE = 320;
const HOEHE = 800;

/** Where the section lies, what shows of it, what reaches past its inner edge, its type and what would make it busy. */
function lage() {
  const s = document.querySelector<HTMLElement>('section.hauptakteur')!;
  const kasten = (el: Element | null) => {
    const r = el?.getBoundingClientRect();
    return r
      ? { oben: r.top, unten: r.bottom, links: r.left, rechts: r.right, breite: r.width, hoehe: r.height }
      : null;
  };
  const name = (el: Element) =>
    `${el.localName}${el.classList.length ? `.${[...el.classList].join('.')}` : ''} „${(el.textContent ?? '').trim().slice(0, 30)}“`;
  const sichtbar = (el: Element | null) => {
    const r = el?.getBoundingClientRect();
    return (
      !!el &&
      !!r &&
      r.width > 0 &&
      r.height > 0 &&
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    );
  };
  const h2 = s.querySelector(':scope > h2');
  const satz = s.querySelector(':scope > p');
  const punkte = [...s.querySelectorAll(':scope > ul > li')];
  const knopf = s.querySelector('a');

  // The inner edge of the box: inside its border and padding.
  const st = getComputedStyle(s);
  const rs = s.getBoundingClientRect();
  const innen = {
    links: rs.left + parseFloat(st.borderLeftWidth) + parseFloat(st.paddingLeft),
    rechts: rs.right - parseFloat(st.borderRightWidth) - parseFloat(st.paddingRight),
  };
  const draussen = (l: number, r: number) => l < innen.links - 0.5 || r > innen.rechts + 0.5;
  const ueberRand: string[] = [];
  for (const el of s.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (draussen(r.left, r.right)) ueberRand.push(`${name(el)}: ${r.left.toFixed(1)} to ${r.right.toFixed(1)}`);
  }
  // Text: the lines first, the characters only of a line that reaches out (a space hanging at its end is not seen).
  const gaenger = document.createTreeWalker(s, NodeFilter.SHOW_TEXT);
  for (let n = gaenger.nextNode(); n; n = gaenger.nextNode()) {
    const inhalt = n.textContent ?? '';
    if (!inhalt.trim()) continue;
    const bereich = document.createRange();
    bereich.selectNodeContents(n);
    if (![...bereich.getClientRects()].some((z) => z.width > 0 && draussen(z.left, z.right))) continue;
    for (let i = 0; i < inhalt.length; i++) {
      if (/\s/.test(inhalt[i])) continue;
      bereich.setStart(n, i);
      bereich.setEnd(n, i + 1);
      const z = bereich.getBoundingClientRect();
      if (z.width > 0 && draussen(z.left, z.right))
        ueberRand.push(
          `„${inhalt[i]}“ in „${inhalt.trim().slice(0, 30)}“: ${z.left.toFixed(1)} to ${z.right.toFixed(1)}`,
        );
    }
  }

  const gewicht = (el: Element) => Number(getComputedStyle(el).fontWeight);
  return {
    sichtbar: {
      abschnitt: sichtbar(s),
      titel: sichtbar(h2),
      satz: sichtbar(satz),
      punkte: punkte.map(sichtbar),
      knopf: sichtbar(knopf),
    },
    /** Content the box hides by a height limit, px. */
    verdeckt: s.scrollHeight - s.clientHeight,
    abschnitt: kasten(s),
    hero: kasten(document.querySelector('section.hero')),
    streifen: kasten(document.querySelector('section.nachweis')),
    teile: [h2, satz, ...punkte, knopf].map(kasten),
    ueberRand,
    knopf: kasten(knopf),
    schrift: {
      titel: { groesse: parseFloat(getComputedStyle(h2!).fontSize), gewicht: gewicht(h2!) },
      satz: parseFloat(getComputedStyle(satz!).fontSize),
      punkte: punkte.map((li) => ({
        li: gewicht(li),
        strong: li.querySelector('strong') ? gewicht(li.querySelector('strong')!) : 0,
      })),
    },
    // Images: elements, backgrounds of the section and of anything in it (with its pseudo-elements), list images.
    bilder: [s, ...s.querySelectorAll('*')].flatMap((el) => {
      const funde: string[] = [];
      if (el.matches('img, picture, svg, canvas, video, object, embed, iframe')) funde.push(name(el));
      for (const p of [null, '::before', '::after'])
        if (getComputedStyle(el, p).backgroundImage !== 'none') funde.push(`${name(el)}${p ?? ''}: background`);
      if (getComputedStyle(el).listStyleImage !== 'none') funde.push(`${name(el)}: list image`);
      return funde;
    }),
    animationen: s.getAnimations({ subtree: true }).length,
  };
}

/** The colours of the box, the tokens it should take them from, and the styles of its button and of the hero's. */
function farben() {
  const s = document.querySelector<HTMLElement>('section.hauptakteur')!;
  const probe = document.createElement('div');
  probe.style.cssText =
    'position: absolute; visibility: hidden; background-color: var(--info-bg); border: 1px solid var(--info-border); color: var(--text)';
  document.body.append(probe);
  const p = getComputedStyle(probe);
  const token = { infoBg: p.backgroundColor, infoRand: p.borderTopColor, text: p.color };
  probe.remove();
  // What lies behind the box: the nearest ancestor with a background colour of its own.
  let hinter: Element | null = s.parentElement;
  while (hinter && getComputedStyle(hinter).backgroundColor === 'rgba(0, 0, 0, 0)') hinter = hinter.parentElement;
  const st = getComputedStyle(s);
  const STIL = [
    'fontFamily',
    'fontSize',
    'fontWeight',
    'lineHeight',
    'minHeight',
    'paddingTop',
    'paddingRight',
    'paddingBottom',
    'paddingLeft',
    'borderTopLeftRadius',
    'borderBottomRightRadius',
    'boxShadow',
    'backgroundColor',
    'color',
    'textDecorationLine',
  ] as const;
  const stil = (el: Element | null) => {
    const c = el ? getComputedStyle(el) : null;
    return Object.fromEntries(STIL.map((k) => [k, c?.[k] ?? null]));
  };
  return {
    dunkel: matchMedia('(prefers-color-scheme: dark)').matches,
    token,
    hinter: hinter ? getComputedStyle(hinter).backgroundColor : null,
    hintergrund: st.backgroundColor,
    raender: (['Left', 'Top', 'Right', 'Bottom'] as const).map((seite) => [
      seite,
      st[`border${seite}Width`],
      st[`border${seite}Style`],
      st[`border${seite}Color`],
    ]),
    textfarben: [
      ...new Set([s, ...s.querySelectorAll('h2, p, li, strong, a')].map((el) => getComputedStyle(el).color)),
    ],
    knopf: stil(s.querySelector('a')),
    heroKnopf: stil(document.querySelector('section.hero .hero-knoepfe a.knopf-zweit')),
  };
}

async function laden(page: Page, sprache: Sprache) {
  await page.setViewportSize({ width: BREITE, height: HOEHE });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(STARTSEITEN[sprache]);
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

for (const sprache of ['de', 'en'] as const) {
  test(
    `${NAME[sprache]} start page: the striker section shows below the hero and above the proof strip as an info box in the design tokens, light and dark, its button a touch target like the hero buttons, nothing past its edge at ${BREITE} px`,
    EIN_PROJEKT[sprache],
    async ({ page }) => {
      await laden(page, sprache);
      const region = page.getByRole('region', { name: TITEL[sprache], exact: true });
      await expect(region, 'the region named by its heading').toHaveCount(1);
      expect(await region.evaluate((el) => el.matches('section.hauptakteur')), 'that region is the section').toBe(true);

      const l = await page.evaluate(lage);
      const info = JSON.stringify(l);
      expect(l.sichtbar, 'what shows of the section').toEqual({
        abschnitt: true,
        titel: true,
        satz: true,
        punkte: [true, true, true],
        knopf: true,
      });
      expect(l.verdeckt, 'content hidden by a height limit (px)').toBeLessThanOrEqual(1);
      const a = l.abschnitt!;
      for (const [i, t] of l.teile.entries()) {
        expect(t!.oben, `part ${i + 1} inside the box (top); ${info}`).toBeGreaterThanOrEqual(a.oben - 0.5);
        expect(t!.unten, `part ${i + 1} inside the box (bottom); ${info}`).toBeLessThanOrEqual(a.unten + 0.5);
      }
      // On the screen: below the hero, above the proof strip, in its column.
      expect(a.oben, `top of the section against the bottom of the hero; ${info}`).toBeGreaterThanOrEqual(
        l.hero!.unten - 0.5,
      );
      expect(a.unten, `bottom of the section against the top of the proof strip; ${info}`).toBeLessThanOrEqual(
        l.streifen!.oben + 0.5,
      );
      expect(Math.abs(a.links - l.streifen!.links), `left edge as the proof strip; ${info}`).toBeLessThanOrEqual(0.5);
      expect(Math.abs(a.rechts - l.streifen!.rechts), `right edge as the proof strip; ${info}`).toBeLessThanOrEqual(
        0.5,
      );
      expect(l.ueberRand, 'past the inner edge of the box').toEqual([]);
      // Type: the heading larger than the sentence and bold; the strong parts bold, the rest of each point not.
      expect(l.schrift.titel.groesse, 'size of the heading against the sentence (px)').toBeGreaterThan(l.schrift.satz);
      expect(l.schrift.titel.gewicht, 'weight of the heading').toBeGreaterThanOrEqual(700);
      for (const [i, p] of l.schrift.punkte.entries()) {
        expect(p.strong, `weight of the strong part of point ${i + 1}`).toBeGreaterThanOrEqual(600);
        expect(p.li, `weight of the rest of point ${i + 1}`).toBeLessThanOrEqual(500);
      }
      expect(l.bilder, 'images in the section').toEqual([]);
      expect(l.animationen, 'animations in the section').toBe(0);
      // The button: a touch target.
      expect(l.knopf!.hoehe, 'height of the button (px)').toBeGreaterThanOrEqual(44);
      expect(l.knopf!.breite, 'width of the button (px)').toBeGreaterThanOrEqual(44);

      for (const schema of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme: schema });
        const f = await page.evaluate(farben);
        const fInfo = `${schema}: ${JSON.stringify(f)}`;
        expect(f.dunkel, `the scheme emulated (${schema})`).toBe(schema === 'dark');
        expect(f.hintergrund, `background of the box is --info-bg; ${fInfo}`).toBe(f.token.infoBg);
        expect(f.hintergrund, `background of the box unlike what lies behind it; ${fInfo}`).not.toBe(f.hinter);
        expect(f.raender, `borders of the box; ${fInfo}`).toEqual([
          ['Left', '6px', 'solid', f.token.infoRand],
          ['Top', '1px', 'solid', f.token.infoRand],
          ['Right', '1px', 'solid', f.token.infoRand],
          ['Bottom', '1px', 'solid', f.token.infoRand],
        ]);
        expect(f.textfarben, `colours of the text in the box are --text; ${fInfo}`).toEqual([f.token.text]);
        expect(f.heroKnopf.minHeight, `the hero's secondary button found; ${fInfo}`).not.toBeNull();
        expect(f.knopf, `the button styled as the hero's secondary button (${schema})`).toEqual(f.heroKnopf);
      }
    },
  );
}
