// Only for the production web server (Docker image): status codes, security headers,
// caching. Skipped against "astro preview", which does not set these headers.
import { expect, test, type APIRequestContext, type APIResponse } from '@playwright/test';
import { markdownPfad, veroeffentlichte } from './artikelquellen';
import { cspAusNginx, direktiven } from './csp';
import { ohneBasisPfad } from './hilfen';
import { NUR_DESKTOP_DUNKEL } from './projekte';
import { tags } from './sprachen';
import { erwarteterCommit, inCi, versionTxtSkipGrund } from './version-txt';

test.skip(!process.env.E2E_BASE_URL, 'nur gegen den Webserver im Docker-Image');

test('sends security headers', async ({ request }) => {
  const antwort = await request.get('');
  expect(antwort.status()).toBe(200);
  const h = antwort.headers();
  // Exactly the policy trusted-types.spec.ts enforces on astro preview.
  expect(h['content-security-policy']).toBe(cspAusNginx());
  const csp = direktiven(h['content-security-policy'] ?? '');
  expect(csp.get('default-src')).toBe("'self'");
  // Trusted Types: the scripts of the site may hand no plain string to a DOM sink (trusted-types.spec.ts).
  expect(csp.get('require-trusted-types-for')).toBe("'script'");
  expect(h['x-content-type-options']).toBe('nosniff');
  expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(h['permissions-policy']).toBeTruthy();
  expect(h['server'] ?? '').not.toMatch(/\d/);
});

test('answers unknown paths with the 404 page', async ({ request }) => {
  const antwort = await request.get('gibt-es-nicht/');
  expect(antwort.status()).toBe(404);
  expect(await antwort.text()).toContain('<h1');
});

test('serves Markdown, llms.txt and the health check with the right types', async ({ request }) => {
  expect((await request.get('llms.txt')).headers()['content-type']).toMatch(/^text\/plain/);
  const artikel = (await (await request.get('llms.txt')).text()).match(/\((https?:\/\/[^)]+\.md)\)/);
  if (artikel) {
    const md = await request.get(new URL(artikel[1]).pathname);
    expect(md.headers()['content-type']).toMatch(/^text\/markdown/);
  }
  expect((await request.get('healthz')).status()).toBe(200);
});

test('caches fingerprinted assets for a long time and pages not', async ({ request }) => {
  const html = await (await request.get('')).text();
  const asset = html.match(/(?:href|src)="([^"]*\/_astro\/[^"]+)"/);
  test.skip(!asset, 'keine Assets unter /_astro/');
  const a = await request.get(asset![1]);
  expect(a.headers()['cache-control']).toContain('immutable');
  expect((await request.get('')).headers()['cache-control']).toContain('no-cache');
});

// The image serves the commit it was built from (docs/ci-cd.md, "Version der ausgelieferten
// Seite"). Expected commit: E2E_COMMIT, otherwise GITHUB_SHA, which GitHub sets in every job of
// the run, so the job "Browser tests against the image" sees the github.sha the image got.
// An image built without --build-arg GIT_COMMIT answers 404, locally the normal case: only
// then, outside the CI and without an expected commit, the next two tests skip
// (tests/e2e/version-txt.ts). In the CI they never skip.
const commit = erwarteterCommit(process.env);

/** GET /version.txt; skips the test only in the case versionTxtSkipGrund() allows. */
async function versionTxt(request: APIRequestContext): Promise<APIResponse> {
  const antwort = await request.get('version.txt');
  const grund = versionTxtSkipGrund(process.env, antwort.status());
  test.skip(grund !== undefined, grund);
  return antwort;
}

test('serves the full commit of the image as /version.txt', async ({ request }) => {
  if (inCi(process.env)) expect(commit, 'in der CI muss GITHUB_SHA oder E2E_COMMIT gesetzt sein').not.toBe('');
  const antwort = await versionTxt(request);
  expect(antwort.status()).toBe(200);
  expect(antwort.headers()['content-type']).toMatch(/^text\/plain(;|$)/);
  const inhalt = await antwort.text();
  expect(inhalt).toMatch(/^[0-9a-f]{40}\n$/);
  if (commit !== '') expect(inhalt).toBe(`${commit}\n`);
});

test('revalidates /version.txt on every request', async ({ request }) => {
  const antwort = await versionTxt(request);
  expect(antwort.status()).toBe(200);
  expect(antwort.headers()['cache-control']).toBe('no-cache');
});

test('lists /version.txt in no sitemap', async ({ request }) => {
  const index = await (await request.get('sitemap-index.xml')).text();
  const sitemaps = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, adresse]) => new URL(adresse).pathname);
  expect(sitemaps.length).toBeGreaterThan(0);
  expect(index).not.toContain('version.txt');
  for (const sitemap of sitemaps) {
    const antwort = await request.get(sitemap);
    expect(antwort.status(), sitemap).toBe(200);
    expect(await antwort.text(), sitemap).not.toContain('version.txt');
  }
});

// Search engines (decision of 31 December 2026, M31): every Markdown version of an article names the article's page as
// the main version in the HTTP header `Link: <address>; rel="canonical"`, with exactly the absolute address the page
// names in its <link rel="canonical"> and the sitemap lists (the SITE_URL of the build, never the Host of the request);
// llms.txt sends `X-Robots-Tag: noindex`, and so does /en/llms.txt once it exists. Neither header on any other answer,
// none on a 404 or a redirect. The security headers stay on every one of these answers, written out here so that
// none can quietly go. Requests only, so in one project.

/** The security headers of every answer, error pages included (CSP as in docker/nginx.conf, the rest written out). */
const SICHERHEIT: Record<string, string> = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'cross-origin-opener-policy': 'same-origin',
};

/** All values of a header of the answer (headers() would join two of them). */
const werte = (antwort: APIResponse, name: string) =>
  antwort
    .headersArray()
    .filter((h) => h.name.toLowerCase() === name)
    .map((h) => h.value);

/** The security headers and Cache-Control, each exactly once with its value. */
function pruefeSicherheit(antwort: APIResponse, wo: string) {
  expect(werte(antwort, 'content-security-policy'), `${wo}: Content-Security-Policy`).toEqual([cspAusNginx()]);
  for (const [name, wert] of Object.entries(SICHERHEIT)) expect(werte(antwort, name), `${wo}: ${name}`).toEqual([wert]);
  expect(werte(antwort, 'cache-control'), `${wo}: Cache-Control`).toHaveLength(1);
}

/** Every page address of the sitemaps, absolute as listed (with the SITE_URL of the build). */
async function sitemapAdressen(request: APIRequestContext): Promise<string[]> {
  const index = await (await request.get('sitemap-index.xml')).text();
  const adressen: string[] = [];
  for (const [, sitemap] of index.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const text = await (await request.get(new URL(sitemap).pathname)).text();
    for (const [, seite] of text.matchAll(/<loc>([^<]+)<\/loc>/g)) adressen.push(seite);
  }
  return adressen;
}

interface Fassung {
  /** Address of the Markdown version on the test server, and its path without base. */
  md: string;
  mdPfad: string;
  /** The page as the sitemap lists it, and the address its <link rel="canonical"> names. */
  seite: string;
  canonical: string | undefined;
}

/** The Markdown versions the pages of the sitemap name (<link rel="alternate" type="text/markdown">). */
async function markdownFassungen(request: APIRequestContext, baseURL: string): Promise<Fassung[]> {
  const fassungen: Fassung[] = [];
  for (const seite of await sitemapAdressen(request)) {
    const pfad = new URL(seite).pathname;
    const links = tags(await (await request.get(pfad)).text(), 'link');
    const canonical = links.filter((l) => l.rel === 'canonical').map((l) => l.href);
    for (const l of links.filter((l) => l.rel === 'alternate' && l.type === 'text/markdown')) {
      const md = new URL(l.href, new URL(pfad, baseURL)).href;
      expect(canonical, `${pfad}: one <link rel="canonical">`).toHaveLength(1);
      fassungen.push({ md, mdPfad: ohneBasisPfad(md, baseURL), seite, canonical: canonical[0] });
    }
  }
  return fassungen;
}

test.describe('search engines: Markdown versions and llms.txt', { tag: NUR_DESKTOP_DUNKEL }, () => {
  test('every Markdown version names its page as the main version: Link rel="canonical" with the address the page and the sitemap name, on GET, HEAD, with a query and with a foreign Host; security headers stay', async ({
    request,
    baseURL,
  }) => {
    const fassungen = await markdownFassungen(request, baseURL!);
    // control: exactly the Markdown versions of the published articles, German and English, each once
    const erwartet = [...veroeffentlichte('de'), ...veroeffentlichte('en')]
      .map(markdownPfad)
      .filter((p): p is string => p !== undefined)
      .sort();
    expect(erwartet.filter((p) => p.startsWith('en/')).length, 'englische Markdown-Fassungen').toBeGreaterThan(0);
    expect(erwartet.filter((p) => p.startsWith('blog/')).length, 'deutsche Markdown-Fassungen').toBeGreaterThan(0);
    expect(fassungen.map((f) => f.mdPfad).sort(), 'Markdown-Fassungen der Seiten').toEqual(erwartet);
    // the ones llms.txt links are among them
    const llms = await (await request.get('llms.txt')).text();
    const inLlms = [...llms.matchAll(/\((https?:\/\/[^)\s]+\.md)\)/g)].map((m) => ohneBasisPfad(m[1], baseURL!));
    expect(inLlms.length, 'Markdown-Fassungen in llms.txt').toBeGreaterThan(0);
    expect(erwartet, 'Markdown-Fassungen in llms.txt').toEqual(expect.arrayContaining(inLlms));

    for (const f of fassungen) {
      // the page names itself, absolute, exactly as the sitemap lists it
      expect(f.canonical, `${f.mdPfad}: canonical der Seite`).toBe(f.seite);
      expect(f.canonical, `${f.mdPfad}: absolute Adresse`).toMatch(/^https?:\/\/[^/]+\//);
      const fremd = { host: 'fremd.example', 'x-forwarded-host': 'fremd.example' };
      const antworten: [string, APIResponse][] = [
        ['GET', await request.get(f.md)],
        ['HEAD', await request.head(f.md)],
        ['GET ?utm_source=x', await request.get(`${f.md}?utm_source=x`)],
        ['GET mit fremdem Host', await request.get(f.md, { headers: fremd })],
      ];
      for (const [art, antwort] of antworten) {
        const wo = `${f.mdPfad} (${art})`;
        expect(antwort.status(), wo).toBe(200);
        expect(antwort.headers()['content-type'], wo).toMatch(/^text\/markdown/);
        expect(werte(antwort, 'link'), `${wo}: Link`).toEqual([`<${f.canonical}>; rel="canonical"`]);
        expect(werte(antwort, 'x-robots-tag'), `${wo}: X-Robots-Tag`).toEqual([]);
        pruefeSicherheit(antwort, wo);
      }
    }
  });

  test('llms.txt stays out of the index: X-Robots-Tag noindex on GET and HEAD, no Link; /en/llms.txt the same once it exists; security headers stay', async ({
    request,
  }) => {
    for (const pfad of ['llms.txt', 'en/llms.txt']) {
      const get = await request.get(pfad);
      if (pfad === 'en/llms.txt' && get.status() === 404) {
        // not there (yet): a plain 404 without either header
        expect(werte(get, 'x-robots-tag'), `/${pfad} (404): X-Robots-Tag`).toEqual([]);
        expect(werte(get, 'link'), `/${pfad} (404): Link`).toEqual([]);
        pruefeSicherheit(get, `/${pfad} (404)`);
        continue;
      }
      for (const [art, antwort] of [
        ['GET', get],
        ['HEAD', await request.head(pfad)],
      ] as const) {
        const wo = `/${pfad} (${art})`;
        expect(antwort.status(), wo).toBe(200);
        expect(antwort.headers()['content-type'], wo).toMatch(/^text\/plain/);
        expect(werte(antwort, 'x-robots-tag'), `${wo}: X-Robots-Tag`).toEqual(['noindex']);
        expect(werte(antwort, 'link'), `${wo}: Link`).toEqual([]);
        pruefeSicherheit(antwort, wo);
      }
    }
  });

  test('no other answer carries either header, neither a 404 nor a redirect; security headers on all of them', async ({
    request,
    baseURL,
  }) => {
    const [artikel] = veroeffentlichte('de');
    expect(artikel, 'ein veröffentlichter Artikel').toBeDefined();
    const md = markdownPfad(artikel)!;
    const seite = md.replace(/\.md$/, '/');
    const html = await (await request.get('')).text();
    const asset = html.match(/(?:href|src)="([^"]*\/_astro\/[^"]+)"/)?.[1];
    expect(asset, 'ein Asset unter /_astro/').toBeDefined();
    const faelle: [string, number][] = [
      ['', 200],
      [seite, 200],
      [`${seite}index.html`, 200],
      ['blog/', 200],
      ['sitemap-index.xml', 200],
      ['robots.txt', 200],
      ['rss.xml', 200],
      ['healthz', 200],
      [ohneBasisPfad(new URL(asset!, baseURL).href, baseURL!), 200],
      [seite.replace(/\/$/, ''), 301],
      ['blog/gibt-es-nicht.md', 404],
      ['en/blog/gibt-es-nicht.md', 404],
      [`${md}/`, 404],
      [md.toUpperCase(), 404],
      ['llms.txt/', 404],
      ['gibt-es-nicht/', 404],
    ];
    for (const [pfad, status] of faelle) {
      const antwort = await request.get(pfad, { maxRedirects: 0 });
      const wo = `/${pfad}`;
      expect(antwort.status(), wo).toBe(status);
      expect(werte(antwort, 'link'), `${wo}: Link`).toEqual([]);
      expect(werte(antwort, 'x-robots-tag'), `${wo}: X-Robots-Tag`).toEqual([]);
      pruefeSicherheit(antwort, wo);
    }
  });
});
