// The entries of the nginx map $link_canonical (site/scripts/nginx-canonical.mjs; the Dockerfile runs it after the Astro
// build and copies its output to /etc/nginx/canonical.map, which docker/nginx.conf includes). Decision of 31 December
// 2026 (M31): every Markdown version of an article sends `Link: <address>; rel="canonical"` with the address of its
// page, absolute, from the build (SITE_URL and BASE_PATH), never from the request. So the script prints one entry per
// .md file in dist/ (German and English), keyed by its path in dist/ (the $uri nginx serves it under), the value the
// canonical address the built page names, in a stable order; nothing for other files. A build without SITE_URL (the
// placeholder) or with a base path keeps working, with exactly the address the page names. It fails (exit code not 0)
// instead of writing a map nginx would read wrongly: a Markdown version without its page, a page without canonical,
// an address that is not absolute (http or https with a host; since round 2 of 31 December 2026), an address or a file
// name with a character that would need escaping in the nginx configuration.
// The script runs on a dist/ of its own, in a temporary copy of the folder layout (scripts/ next to dist/).
// What the image sends: tests/e2e/server.spec.ts (only against the image, in the CI). The nginx configuration itself
// is checked below: no add_header inside a location, where it would drop the security headers of the server level.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

const SKRIPT = fileURLToPath(new URL('../../scripts/nginx-canonical.mjs', import.meta.url));
const NGINX_CONF = fileURLToPath(new URL('../../docker/nginx.conf', import.meta.url));

const ordner: string[] = [];
afterEach(() => {
  for (const o of ordner.splice(0)) rmSync(o, { recursive: true, force: true });
});

/** A page as Astro builds it: the canonical link in the head (none for `undefined`). */
const seite = (canonical: string | undefined) =>
  `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8">${
    canonical === undefined ? '' : `<link rel="canonical" href="${canonical}">`
  }<link rel="alternate" type="text/markdown" href="/x.md"></head><body><h1>x</h1></body></html>`;

/** Runs the script on a dist/ with these files (path in dist/ -> content). */
function lauf(dateien: Record<string, string>) {
  const wurzel = mkdtempSync(join(tmpdir(), 'nginx-canonical-'));
  ordner.push(wurzel);
  mkdirSync(join(wurzel, 'scripts'));
  cpSync(SKRIPT, join(wurzel, 'scripts', 'nginx-canonical.mjs'));
  for (const [pfad, inhalt] of Object.entries(dateien)) {
    mkdirSync(dirname(join(wurzel, 'dist', pfad)), { recursive: true });
    writeFileSync(join(wurzel, 'dist', pfad), inhalt);
  }
  const r = spawnSync(process.execPath, [join(wurzel, 'scripts', 'nginx-canonical.mjs')], { encoding: 'utf8' });
  return { status: r.status, zeilen: r.stdout.split('\n').filter((z) => z !== ''), fehler: r.stderr };
}

/** The entry for a file, as nginx reads it: key and quoted value with escaped quotes. */
const eintrag = (pfad: string, adresse: string) => `"/${pfad}" "<${adresse}>; rel=\\"canonical\\"";`;

describe('nginx-canonical.mjs: the map of the canonical addresses of the Markdown versions', () => {
  it('one entry per Markdown version, German and English, with the address its page names, sorted; nothing for other files', () => {
    const r = lauf({
      'blog/zweiter.md': '# Zweiter',
      'blog/zweiter/index.html': seite('https://funkenundstahl.de/blog/zweiter/'),
      'blog/erster.md': '# Erster',
      'blog/erster/index.html': seite('https://funkenundstahl.de/blog/erster/'),
      'en/blog/first.md': '# First',
      'en/blog/first/index.html': seite('https://funkenundstahl.de/en/blog/first/'),
      'blog/ohne-md/index.html': seite('https://funkenundstahl.de/blog/ohne-md/'),
      'index.html': seite('https://funkenundstahl.de/'),
      'llms.txt': '# Funken & Stahl',
      'sitemap-0.xml': '<urlset/>',
    });
    expect(r.fehler).toBe('');
    expect(r.status).toBe(0);
    expect(r.zeilen).toEqual([
      eintrag('blog/erster.md', 'https://funkenundstahl.de/blog/erster/'),
      eintrag('blog/zweiter.md', 'https://funkenundstahl.de/blog/zweiter/'),
      eintrag('en/blog/first.md', 'https://funkenundstahl.de/en/blog/first/'),
    ]);
  });

  it.each([
    ['without SITE_URL (the placeholder)', 'https://www.example.org/blog/a/'],
    ['with a base path', 'https://www.example.org/unter/pfad/blog/a/'],
    ['with a percent-encoded character', 'https://www.example.org/blog/a%C3%BC/'],
    ['with http and a port (a local build)', 'http://localhost:4321/blog/a/'],
  ])('%s: the address exactly as the page names it', (_, adresse) => {
    const r = lauf({ 'blog/a.md': '# A', 'blog/a/index.html': seite(adresse) });
    expect(r.status, r.fehler).toBe(0);
    expect(r.zeilen).toEqual([eintrag('blog/a.md', adresse)]);
  });

  it('without any Markdown version: no entry, no error', () => {
    const r = lauf({ 'index.html': seite('https://www.example.org/'), 'llms.txt': '# x' });
    expect(r.status).toBe(0);
    expect(r.zeilen).toEqual([]);
  });

  it.each<[string, Record<string, string>]>([
    ['a Markdown version without its page', { 'blog/a.md': '# A' }],
    ['a page without canonical', { 'blog/a.md': '# A', 'blog/a/index.html': seite(undefined) }],
    ['an empty canonical', { 'blog/a.md': '# A', 'blog/a/index.html': seite('') }],
    // not absolute (http or https with a host): a search engine would read it against the address of the .md file
    ...[
      ['a relative address', '/blog/a/'],
      ['a relative address without the leading slash', 'blog/a/'],
      ['a protocol-relative address', '//www.example.org/blog/a/'],
      ['an address without host', 'https:///blog/a/'],
      ['only the scheme', 'https:'],
      ['another scheme', 'ftp://www.example.org/blog/a/'],
      ['a scheme in the middle', '/weiter/https://www.example.org/blog/a/'],
    ].map(([was, adresse]): [string, Record<string, string>] => [
      `${was} (${adresse})`,
      { 'blog/a.md': '# A', 'blog/a/index.html': seite(adresse) },
    ]),
    ...[' ', ';', '$', '{', '}', "'", '\\', '<', '>'].map((zeichen): [string, Record<string, string>] => [
      `an address with ${JSON.stringify(zeichen)}`,
      { 'blog/a.md': '# A', 'blog/a/index.html': seite(`https://www.example.org/blog/a${zeichen}x/`) },
    ]),
    [
      'a file name with a space',
      { 'blog/a b.md': '# A', 'blog/a b/index.html': seite('https://www.example.org/blog/a%20b/') },
    ],
    [
      'a file name with "$"',
      { 'blog/a$b.md': '# A', 'blog/a$b/index.html': seite('https://www.example.org/blog/ab/') },
    ],
  ])('fails instead of writing a broken map: %s', (_, dateien) => {
    const r = lauf(dateien);
    expect(r.status, r.zeilen.join('\n')).not.toBe(0);
    expect(r.fehler, 'the error names the file').toContain('blog/a');
    expect(
      r.zeilen.filter((z) => z.includes('blog/a')),
      'no entry for the file',
    ).toEqual([]);
  });
});

describe('docker/nginx.conf: the two headers on the server level', () => {
  const conf = readFileSync(NGINX_CONF, 'utf8')
    .split('\n')
    .map((z) => z.replace(/#.*$/, ''))
    .join('\n');

  it('no add_header inside a location (it would drop every header of the server level there)', () => {
    const locations: string[] = [];
    for (const m of conf.matchAll(/\blocation\b[^{]*\{/g)) {
      let tiefe = 0;
      for (let i = m.index + m[0].length - 1; i < conf.length; i++) {
        if (conf[i] === '{') tiefe++;
        else if (conf[i] === '}' && --tiefe === 0) {
          locations.push(conf.slice(m.index, i + 1));
          break;
        }
      }
    }
    expect(locations.length, 'location blocks').toBeGreaterThan(0);
    expect(locations.filter((l) => /\badd_header\b/.test(l))).toEqual([]);
  });

  it('takes no address from the request (Host, X-Forwarded-Host, scheme): the canonical address is the one of the build', () => {
    expect(conf).toMatch(/^\s*add_header Link \$link_canonical;$/m);
    expect(conf).not.toMatch(/\$(?:host|http_host|http_x_forwarded_host|http_x_forwarded_proto|scheme|server_name)\b/);
  });
});
