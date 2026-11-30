// Components that behave per language, rendered with the Astro container at a German or an English
// address (docs/spec-englisch.md and site/CLAUDE.md, "Englische Fassung"):
// - Base.astro: hreflang alternates, og:locale:alternate and language switcher only for a page pair
//   where neither page is noindex (noindex, gegenstueckNoindex);
// - Ueberschriften.astro: table captions and table region names in the language of the page
//   ("Table: …" on English pages, "Tabelle: …" on German ones);
// - Verweis.astro: a link once the target is published in the language of the page, otherwise
//   plain, non-interactive text with "(coming soon)" that keeps its class.
// The delivered pages are checked in tests/e2e/sprachen.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import Base from '../../src/layouts/Base.astro';
import Ueberschriften from '../../src/components/Ueberschriften.astro';
import Verweis from '../../src/components/Verweis.astro';
import { SEITEN } from '../../src/lib/sprache';
import { absoluteUrl, url } from '../../src/lib/url';
import { htmlTextstellen } from '../e2e/ich-form';
import { deutscheStellen, tags } from '../e2e/sprachen';

const SITE_URL = 'https://www.example.org';
let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
});

/** Request for a page path without base, through url() so a base path is respected. */
const anfrage = (pfad: string) => new Request(new URL(url(pfad), SITE_URL));

describe('Base: hreflang and language switcher', () => {
  const seite = (pfad: string, props: Record<string, unknown> = {}) =>
    container.renderToString(Base, {
      request: anfrage(pfad),
      props: { title: 'Titel', description: 'Beschreibung', ...props },
      slots: { default: '<h1>Titel</h1>' },
    });
  const alternates = (html: string) =>
    tags(html, 'link')
      .filter((l) => l.rel === 'alternate' && 'hreflang' in l)
      .map((l) => `${l.hreflang} ${l.href}`);
  const altLocale = (html: string) =>
    tags(html, 'meta')
      .filter((m) => m.property === 'og:locale:alternate')
      .map((m) => m.content);
  const sprachwahl = (html: string) =>
    tags(html, 'nav').filter((n) => n['aria-label'] === 'Sprache' || n['aria-label'] === 'Language');

  it('names both versions, x-default and the other locale on a page with an indexable counterpart, with the switcher', async () => {
    for (const pfad of ['impressum/', 'en/legal-notice/']) {
      const html = await seite(pfad);
      expect(alternates(html), pfad).toEqual([
        `de ${absoluteUrl('impressum/')}`,
        `en ${absoluteUrl('en/legal-notice/')}`,
        `x-default ${absoluteUrl('impressum/')}`,
      ]);
      expect(altLocale(html), pfad).toEqual([pfad.startsWith('en/') ? 'de_DE' : 'en_GB']);
      expect(sprachwahl(html), pfad).toHaveLength(1);
    }
  });

  it('has neither on a noindex page, even if it has a counterpart', async () => {
    const html = await seite('en/legal-notice/', { noindex: true });
    expect(tags(html, 'meta').some((m) => m.name === 'robots' && m.content === 'noindex')).toBe(true);
    expect(alternates(html)).toEqual([]);
    expect(altLocale(html)).toEqual([]);
    expect(sprachwahl(html)).toEqual([]);
  });

  it('has neither on the counterpart of a noindex page (gegenstueckNoindex), which stays indexable', async () => {
    const html = await seite('impressum/', { gegenstueckNoindex: true });
    expect(tags(html, 'link').filter((l) => l.rel === 'canonical')).toHaveLength(1);
    expect(alternates(html)).toEqual([]);
    expect(altLocale(html)).toEqual([]);
    expect(sprachwahl(html)).toEqual([]);
  });

  it('has neither on a page without counterpart', async () => {
    const html = await seite('kontakt/');
    expect(alternates(html)).toEqual([]);
    expect(altLocale(html)).toEqual([]);
    expect(sprachwahl(html)).toEqual([]);
  });
});

describe('Ueberschriften: tables in the language of the page', () => {
  const tabelle = (spalte: string) =>
    `<table><thead><tr><th>${spalte}</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table>`;
  const inhalt = (wort: string) =>
    `${tabelle('A')}<h2>Sizes</h2><p>${wort}: Rod sizes</p>${tabelle('B')}${tabelle('C')}`;
  const rendern = (pfad: string, wort: string) =>
    container.renderToString(Ueberschriften, {
      request: anfrage(pfad),
      props: { ab: 2 },
      slots: { default: inhalt(wort) },
    });
  const regionen = (html: string) =>
    tags(html, 'div')
      .filter((d) => d.role === 'region')
      .map((d) => d['aria-label'] ?? `caption ${d['aria-labelledby']}`);
  const captions = (html: string) =>
    [...html.matchAll(/<caption\b[^>]*>([\s\S]*?)<\/caption>/g)].map((m) => m[1].replace(/<[^>]+>/g, ''));

  it('takes "Table: …" as caption on English pages and names the other regions "Table: <heading>" and "Table <n>"', async () => {
    const html = await rendern('en/privacy/', 'Table');
    expect(captions(html)).toEqual(['Rod sizes']);
    expect(html).not.toContain('<p>Table:');
    expect(regionen(html)).toEqual(['Table 1', 'caption md-tabelle-2', 'Table: Sizes']);
    const deutsch = htmlTextstellen(html).flatMap(({ wo, text }) => deutscheStellen(text).map((f) => `${wo}: ${f}`));
    expect(deutsch).toEqual([]);
  });

  it('keeps "Tabelle: …" on German pages', async () => {
    const html = await rendern('datenschutz/', 'Tabelle');
    expect(captions(html)).toEqual(['Rod sizes']);
    expect(html).not.toContain('<p>Tabelle:');
    expect(regionen(html)).toEqual(['Tabelle 1', 'caption md-tabelle-2', 'Tabelle: Sizes']);
  });
});

describe('Verweis: link or "(coming soon)"', () => {
  const vorher = structuredClone(SEITEN.rechner);
  afterEach(() => {
    SEITEN.rechner = { ...vorher };
  });
  const verweis = (pfad: string, props: Record<string, unknown>, text = 'See the calculators') =>
    container.renderToString(Verweis, { request: anfrage(pfad), props, slots: { default: text } });

  it('is plain, non-interactive text with "(coming soon)" that keeps its class, while the page is not translated', async () => {
    expect(SEITEN.rechner.en).toBeUndefined();
    const html = (await verweis('en/', { seite: 'rechner', class: 'knopf' })).trim();
    expect(html).toMatch(/^<span\b[^>]*>[^<]*<\/span>$/);
    const [span] = tags(html, 'span');
    expect(span.class.split(/\s+/).sort()).toEqual(['folgt', 'knopf']);
    // no link, no role, not focusable: nothing to click or tab to
    expect(Object.keys(span).sort()).toEqual(['class']);
    expect(
      html
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
    ).toBe('See the calculators (coming soon)');
  });

  it('is plain text with the class "folgt" only when no class is given', async () => {
    const [span] = tags(await verweis('en/', { seite: 'kontakt' }, 'Contact'), 'span');
    expect(span).toEqual({ class: 'folgt' });
  });

  it('is a link with its class to the page in the language of the page once it exists there', async () => {
    expect(tags(await verweis('en/', { seite: 'datenschutz', class: 'knopf' }, 'Privacy'), 'a')).toEqual([
      { class: 'knopf', href: url('en/privacy/') },
    ]);
    expect(tags(await verweis('', { seite: 'rechner', class: 'knopf' }, 'Zu den Rechnern'), 'a')).toEqual([
      { class: 'knopf', href: url('vergleichstest/#rechner') },
    ]);
  });

  it('becomes a link as soon as the target gets its English path in SEITEN', async () => {
    SEITEN.rechner.en = 'en/comparison/#calculators';
    const html = await verweis('en/', { seite: 'rechner', class: 'knopf' });
    expect(tags(html, 'a')).toEqual([{ class: 'knopf', href: url('en/comparison/#calculators') }]);
    expect(html).not.toContain('coming soon');
  });
});
