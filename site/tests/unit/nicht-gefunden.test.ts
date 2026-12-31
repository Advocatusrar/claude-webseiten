// The 404 page (src/pages/404.astro), rendered with the Astro container: in the list of ways on, the link to the start
// page is labelled "Start", as in the main navigation (kopf-fuss.test.ts), and no longer "Basecamp" (changed
// 7 December 2026). The word "Basecamp" appears nowhere on the page, neither in the text nor in the title, the
// description or other meta data. That the page lists the calculators page is checked in rechner-seite.test.ts. The
// comparison page is described by its measured sets, no longer with the test method (which left that page for a link
// on 17 December 2026): "Vergleichstest: gemessene Sets", and the page names no test method. The calculators page is
// described by what it calculates: "Rechner: Lebensdauer und Länge" (changed 26 December 2026, before "Lebensdauer und
// Stabgröße"). Since 31 December 2026 (M42) a wrong address under /en/ also gets a way to the English start page: below
// the list one paragraph in English (lang="en"), „This page does not exist. Go to the English start page.“, whose one
// link is its second sentence and leads to /en/ with hreflang="en" (round 2 of 31 December 2026), the full stop right
// behind it; nothing else on the page is marked English. In the browser: tests/e2e/sprachen.spec.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, it } from 'vitest';
import NichtGefunden from '../../src/pages/404.astro';
import { pfadeEn, url } from '../../src/lib/url';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';

const SITE_URL = 'https://www.example.org';

/** The page as rendered and the content of its <main>. */
async function seite() {
  const container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
  const html = await container.renderToString(NichtGefunden, {
    request: new Request(new URL(url('seite-gibt-es-nicht/'), SITE_URL)),
  });
  const anfang = html.search(/<main\b/);
  expect(anfang, '<main>').toBeGreaterThan(-1);
  return { html, inhalt: html.slice(anfang, html.indexOf('</main>', anfang)) };
}

/** Text of a piece of HTML: tags as spaces, entities decoded, white space collapsed. */
const text = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();

it('links the start page as "Start" and never says "Basecamp"', async () => {
  const { html, inhalt } = await seite();
  const links = [...inhalt.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attrs, t]) => ({
    href: tags(`<a${attrs}>`, 'a')[0].href,
    text: text(t),
  }));
  expect(links.filter((a) => a.href === url(''))).toEqual([{ href: url(''), text: 'Start' }]);

  expect(entitaeten(html)).not.toMatch(/basecamp/i);
});

/** The list entries in <main>: the targets of their links and their text, without the space before a colon. */
const punkteVon = (inhalt: string) =>
  [...inhalt.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((m) => ({
    hrefs: tags(m[1], 'a').map((a) => a.href),
    text: text(m[1]).replace(/ :/g, ':'),
  }));

it('describes the comparison page by its measured sets, without the test method', async () => {
  const { inhalt } = await seite();
  const punkte = punkteVon(inhalt);
  expect(punkte.filter((p) => p.hrefs.includes(url('vergleichstest/')))).toEqual([
    { hrefs: [url('vergleichstest/')], text: 'Vergleichstest: gemessene Sets' },
  ]);
  expect(text(inhalt)).not.toMatch(/Testmethode/);
});

it('describes the calculators page as "Rechner: Lebensdauer und Länge"', async () => {
  const { inhalt } = await seite();
  expect(punkteVon(inhalt).filter((p) => p.hrefs.includes(url('rechner/')))).toEqual([
    { hrefs: [url('rechner/')], text: 'Rechner: Lebensdauer und Länge' },
  ]);
});

it('below the list one English line, lang="en", whose one link leads to the English start page', async () => {
  const { html, inhalt } = await seite();
  const englisch = [...html.matchAll(/<(\w+)\b[^>]*\slang="([^"]*)"[^>]*>/g)].filter(([, name]) => name !== 'html');
  expect(
    englisch.map(([, name, lang]) => [name, lang]),
    'elements with a lang of their own',
  ).toEqual([['p', 'en']]);
  const absatz = /<p\b[^>]*\slang="en"[^>]*>([\s\S]*?)<\/p>/.exec(inhalt);
  expect(absatz, '<p lang="en"> in <main>').not.toBeNull();
  expect(text(absatz![1]).replace(/ \./g, '.')).toBe('This page does not exist. Go to the English start page.');
  const links = [...absatz![1].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attrs, t]) => ({
    href: tags(`<a${attrs}>`, 'a')[0].href,
    hreflang: tags(`<a${attrs}>`, 'a')[0].hreflang,
    text: text(t),
  }));
  // hreflang="en" like every other link into the other language (Sprachwahl.astro, Uebersetzungshinweis.astro)
  expect(links).toEqual([{ href: url(pfadeEn.start), hreflang: 'en', text: 'Go to the English start page' }]);
  // the full stop right behind the link, no space before it (the link and the stop stand on lines of their own in the
  // source)
  expect(absatz![1], 'full stop right after the link').toMatch(/<\/a>\.\s*$/);
  expect(url(pfadeEn.start), 'the English start page').toBe(url('en/'));
  // below the list of ways on, the last thing of the page's text
  expect(absatz!.index, 'after the list').toBeGreaterThan(inhalt.lastIndexOf('</ul>'));
  expect(text(inhalt.slice(absatz!.index + absatz![0].length)), 'nothing after it').toBe('');
});
