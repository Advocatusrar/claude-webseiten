// Site header and footer as Base.astro renders them (Astro container), German and English: the entries of the main
// navigation in their order (Start / Home, comparison, set finder, calculators, blog, "Unnützes Wissen" / "Trivia" (since
// 28 December 2026), about me; written out in tests/e2e/hauptnavigation.ts and held against SEITEN there), which of them is marked
// current (the calculators on their own page, /rechner/ and /en/calculators/, the set finder on /set-finder/ and
// /en/set-finder/; none on the contact page, which left the menu for the footer by the operator's decision of
// 14 December 2026, nor on the legal pages), the menu button for small screens with the navigation it controls, the
// language switcher behind the navigation, the script in
// <head> that marks the page before it is drawn (src/lib/mit-skript.js), and the footer with calculators, the test method
// ("So teste ich" / "How I test", the name from src/lib/ui.ts, since the operator's decision of 17 December 2026), about
// me and contact before the legal pages, and no link to llms.txt (removed 7 December 2026); in the footer only the link to
// the test method is marked current, on the test method page itself (aria-current="page"), and no other link on any
// page. That every built page links the contact page in its footer and none in its menu: tests/e2e/sprachen.spec.ts.
// How the menu behaves in the browser is checked in tests/e2e/kopf-menue.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import Base from '../../src/layouts/Base.astro';
import { url } from '../../src/lib/url';
import { SEITEN, type Sprache } from '../../src/lib/sprache';
import { UI } from '../../src/lib/ui';
import { sollEintraege } from '../e2e/hauptnavigation';
import { tags } from '../e2e/sprachen';

const SITE_URL = 'https://www.example.org';
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
});

const seite = (pfad: string) =>
  container.renderToString(Base, {
    request: new Request(new URL(url(pfad), SITE_URL)),
    props: { title: 'Titel', description: 'Beschreibung' },
    slots: { default: '<h1>Titel</h1>' },
  });

/**
 * The entries each navigation must have, as [text, path]: written out in hauptnavigation.ts, the entries whose page
 * exists in the language (it throws if SEITEN disagrees with what it writes out).
 */
const NAVIGATION = (sprache: Sprache): [string, string][] =>
  sollEintraege(SEITEN, sprache).map((e) => [e.text, e.pfad]);

/** The address of the test method page per language, the one footer link that is marked current on its own page. */
const TESTMETHODE: Record<Sprache, string> = { de: 'testmethode/', en: 'en/test-method/' };

const FUSS: Record<Sprache, [string, string][]> = {
  de: [
    ['Rechner', 'rechner/'],
    [UI.de.seiten.testmethode, TESTMETHODE.de],
    ['Über mich', 'ueber-mich/'],
    ['Kontakt', 'kontakt/'],
    ['Impressum', 'impressum/'],
    ['Datenschutz', 'datenschutz/'],
  ],
  en: [
    ['Calculators', 'en/calculators/'],
    [UI.en.seiten.testmethode, TESTMETHODE.en],
    ['About me', 'en/about/'],
    ['Contact', 'en/contact/'],
    ['Legal notice', 'en/legal-notice/'],
    ['Privacy', 'en/privacy/'],
  ],
};

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** The part of the page between the opening tag matched by `start` and its closing tag `</name>` (not nested). */
function teil(html: string, start: RegExp, name: string): string {
  const m = start.exec(html);
  expect(m, `${start}`).not.toBeNull();
  const ende = html.indexOf(`</${name}>`, m!.index);
  expect(ende, `</${name}>`).toBeGreaterThan(m!.index);
  return html.slice(m!.index, ende);
}

/** Links of a part of the page as [text, href, aria-current]. */
function links(html: string): [string, string, string | undefined][] {
  return [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attrs, inhalt]) => {
    const [a] = tags(`<a${attrs}>`, 'a');
    return [text(inhalt), a.href, a['aria-current']];
  });
}

const kopf = (html: string) => teil(html, /<header\b/, 'header');
const navigation = (html: string) => teil(kopf(html), /<nav\b[^>]*\bid="hauptmenue"/, 'nav');

describe('main navigation', () => {
  it.each([
    // [path, language, entry marked current, its value]
    ['', 'de', 'Start', 'page'],
    ['vergleichstest/', 'de', 'Vergleichstest', 'page'],
    ['set-finder/', 'de', 'Set-Finder', 'page'],
    ['rechner/', 'de', 'Rechner', 'page'],
    ['blog/', 'de', 'Blog', 'page'],
    ['blog/feuerstahl-mit-kindern/', 'de', 'Blog', 'true'],
    ['unnuetzes-wissen/', 'de', 'Unnützes Wissen', 'page'],
    ['ueber-mich/', 'de', 'Über mich', 'page'],
    ['kontakt/', 'de', undefined, undefined],
    ['impressum/', 'de', undefined, undefined],
    ['en/', 'en', 'Home', 'page'],
    ['en/comparison/', 'en', 'Comparison', 'page'],
    ['en/set-finder/', 'en', 'Set finder', 'page'],
    ['en/calculators/', 'en', 'Calculators', 'page'],
    ['en/blog/', 'en', 'Blog', 'page'],
    ['en/blog/how-to-use-a-ferro-rod/', 'en', 'Blog', 'true'],
    ['en/blog/audience/beginners/', 'en', 'Blog', 'true'],
    ['en/useless-knowledge/', 'en', 'Trivia', 'page'],
    ['en/about/', 'en', 'About me', 'page'],
    ['en/contact/', 'en', undefined, undefined],
    ['en/privacy/', 'en', undefined, undefined],
  ] as const)(
    'on /%s lists the %s entries in order and marks %j as %j, and no other entry',
    async (pfad, sprache, aktuell, wert) => {
      const eintraege = links(navigation(await seite(pfad)));
      expect(eintraege.map(([t, h]) => [t, h])).toEqual(NAVIGATION(sprache).map(([t, p]) => [t, url(p)]));
      expect(eintraege.filter(([, , c]) => c !== undefined).map(([t, , c]) => [t, c])).toEqual(
        aktuell === undefined ? [] : [[aktuell, wert]],
      );
    },
  );
});

describe('menu button and language switcher in the header', () => {
  it.each([
    ['', 'Menü', 'Hauptnavigation', 'Sprache'],
    ['en/', 'Menu', 'Main navigation', 'Language'],
  ])(
    'on /%s: a button "%s", closed, that controls the navigation "%s"; the switcher "%s" after it',
    async (pfad, name, nav, wahl) => {
      const html = kopf(await seite(pfad));
      const knoepfe = tags(html, 'button');
      expect(knoepfe).toHaveLength(1);
      const [knopf] = knoepfe;
      expect(knopf).toEqual(
        expect.objectContaining({ type: 'button', 'aria-expanded': 'false', 'aria-controls': 'hauptmenue' }),
      );
      expect(text(teil(html, /<button\b/, 'button'))).toBe(name);
      const navs = tags(html, 'nav');
      expect(navs.filter((n) => n.id === knopf['aria-controls']).map((n) => n['aria-label'])).toEqual([nav]);
      // The button stands before the navigation it opens, the switcher after it (at the right end of the row).
      const knopfStelle = html.indexOf('<button');
      const navStelle = html.indexOf('id="hauptmenue"');
      const wahlStelle = html.indexOf(`aria-label="${wahl}"`);
      expect(knopfStelle).toBeGreaterThan(-1);
      expect(navStelle).toBeGreaterThan(knopfStelle);
      expect(wahlStelle).toBeGreaterThan(navStelle);
    },
  );
});

describe('script in <head> that marks the page before it is drawn', () => {
  it('is the first script of the head, a classic blocking one from the site itself, so it runs before the body', async () => {
    const html = await seite('');
    const head = teil(html, /<head\b/, 'head');
    const skripte = tags(head, 'script');
    expect(skripte.length).toBeGreaterThan(0);
    const [erstes] = skripte;
    // No module, no async, no defer: those would run only after the first frame.
    expect(Object.keys(erstes).sort()).toEqual(['src']);
    expect(erstes.src).toMatch(/^\/(?!\/)[^?#]*mit-skript[^/]*\.js$/);
    // Not inline: the Content-Security-Policy allows scripts from the site itself only.
    expect(head).toMatch(/<script src="[^"]+"><\/script>/);
    expect(html.indexOf('<body')).toBeGreaterThan(html.indexOf(erstes.src));
  });
});

describe('footer', () => {
  it('has the approved name of the test method link in ui.ts: "So teste ich" / "How I test" (control of the source)', () => {
    expect([UI.de.seiten.testmethode, UI.en.seiten.testmethode]).toEqual(['So teste ich', 'How I test']);
  });

  it.each([
    // [path, language, name of the footer navigation]; the test method page marks its own link as current
    ['', 'de', 'Weitere Seiten'],
    ['en/', 'en', 'More pages'],
    ['testmethode/', 'de', 'Weitere Seiten'],
    ['en/test-method/', 'en', 'More pages'],
    ['vergleichstest/', 'de', 'Weitere Seiten'],
    ['rechner/', 'de', 'Weitere Seiten'],
    ['en/calculators/', 'en', 'More pages'],
    ['ueber-mich/', 'de', 'Weitere Seiten'],
    ['kontakt/', 'de', 'Weitere Seiten'],
    ['en/privacy/', 'en', 'More pages'],
  ] as const)(
    'on /%s links the calculators, the test method, the page about me and the contact page before the legal pages, marks only the test method on its own page, and not llms.txt',
    async (pfad, sprache, name) => {
      const html = await seite(pfad);
      const fuss = teil(html, /<footer\b/, 'footer');
      expect(tags(fuss, 'nav').map((n) => n['aria-label'])).toEqual([name]);
      expect(links(fuss)).toEqual(
        FUSS[sprache].map(([t, p]) => [t, url(p), p === pfad && p === TESTMETHODE[sprache] ? 'page' : undefined]),
      );
      // aria-current nowhere else in the footer (not on the list, the items or the navigation)
      expect(fuss.match(/aria-current/g)?.length ?? 0, 'aria-current in the footer').toBe(
        pfad === TESTMETHODE[sprache] ? 1 : 0,
      );
      // llms.txt is linked from no part of the footer, neither as link target nor as text
      expect(tags(fuss, 'a').filter((a) => /llms/i.test(a.href ?? ''))).toEqual([]);
      expect(fuss).not.toMatch(/llms/i);
    },
  );
});
