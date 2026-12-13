// The 404 page (src/pages/404.astro), rendered with the Astro container: in the list of ways on, the link to the start
// page is labelled "Start", as in the main navigation (kopf-fuss.test.ts), and no longer "Basecamp" (changed
// 7 December 2026). The word "Basecamp" appears nowhere on the page, neither in the text nor in the title, the
// description or other meta data. That the page lists the calculators page is checked in rechner-seite.test.ts.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, it } from 'vitest';
import NichtGefunden from '../../src/pages/404.astro';
import { url } from '../../src/lib/url';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';

const SITE_URL = 'https://www.example.org';

it('links the start page as "Start" and never says "Basecamp"', async () => {
  const container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
  const html = await container.renderToString(NichtGefunden, {
    request: new Request(new URL(url('seite-gibt-es-nicht/'), SITE_URL)),
  });

  const anfang = html.search(/<main\b/);
  expect(anfang, '<main>').toBeGreaterThan(-1);
  const inhalt = html.slice(anfang, html.indexOf('</main>', anfang));
  const links = [...inhalt.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attrs, t]) => ({
    href: tags(`<a${attrs}>`, 'a')[0].href,
    text: entitaeten(t.replace(/<[^>]*>/g, ' '))
      .replace(/\s+/g, ' ')
      .trim(),
  }));
  expect(links.filter((a) => a.href === url(''))).toEqual([{ href: url(''), text: 'Start' }]);

  expect(entitaeten(html)).not.toMatch(/basecamp/i);
});
