// Only for the production web server (Docker image): status codes, security headers,
// caching. Skipped against "astro preview", which does not set these headers.
import { expect, test, type APIRequestContext, type APIResponse } from '@playwright/test';
import { cspAusNginx, direktiven } from './csp';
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
