// check-site and RSS feeds: a feed in dist that no page announces with <link rel="alternate"
// type="application/rss+xml"> is an error (an English feed before English articles exist, decision of
// 2 December 2026), links of a feed to targets that do not exist are an error, and a dist without any
// feed passes. check-site always checks the dist/ next to its own directory, so it runs as a copy in a
// temporary project with a minimal synthetic dist/, as in tests/unit/version-txt.test.ts.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));

// Synthetic values.
const ADDRESS = 'https://www.seite.test';
const ARTICLE = 'blog/testartikel/';

type Files = Record<string, string>;
type Env = Record<string, string | undefined>;

interface Run {
  status: number | null;
  stdout: string;
  stderr: string;
}

/** Head link announcing a feed, as the German pages carry it. */
const announce = (href: string) =>
  `<link rel="alternate" type="application/rss+xml" title="Testseite: Blog" href="${href}">`;

/** A German page that passes check-site (c): lang, one h1, one description; `head` goes into <head>. */
function page(title: string, head = '', body = ''): string {
  return (
    `<!doctype html><html lang="de-DE"><head><meta charset="utf-8"><title>${title}</title>` +
    `<meta name="description" content="Beschreibung der Seite ${title}">${head}</head>` +
    `<body><h1>${title}</h1>${body}</body></html>\n`
  );
}

/** An RSS feed with the given channel link, self link and item links (base is part of the addresses). */
function feed(base: string, items: string[] = [ARTICLE], self = 'rss.xml', channel = 'blog/'): string {
  const a = (p: string) => `${ADDRESS}${base}${p}`;
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>Testseite</title>',
    `    <link>${a(channel)}</link>`,
    '    <description>Neue Artikel der Testseite</description>',
    '    <language>de-DE</language>',
    `    <atom:link href="${a(self)}" rel="self" type="application/rss+xml"/>`,
    ...items.map(
      (p) =>
        `    <item><title>Testartikel</title><link>${a(p)}</link><guid isPermaLink="true">${a(p)}</guid>` +
        '<pubDate>Thu, 22 Oct 2026 00:00:00 GMT</pubDate><description>Ein synthetischer Testartikel.</description></item>',
    ),
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}

/**
 * A dist/ that passes check-site: start page, blog overview, one article, llms.txt, two sitemaps.
 * With `withFeed` every page announces /rss.xml in the head and dist/rss.xml exists, as in the build.
 */
function dist({ withFeed = true, base = '/' }: { withFeed?: boolean; base?: string } = {}): Files {
  const head = withFeed ? announce(`${base}rss.xml`) : '';
  const pages = ['', 'blog/', ARTICLE];
  const files: Files = {
    'index.html': page('Start', head, `<a href="${base}blog/">Blog</a>`),
    'blog/index.html': page(
      'Blog',
      head,
      `<a href="${base}${ARTICLE}">Testartikel</a>${withFeed ? `<p><a href="${base}rss.xml">RSS-Feed</a></p>` : ''}`,
    ),
    [`${ARTICLE}index.html`]: page('Testartikel', head),
    'llms.txt': `# Testseite\n\n- [Start](${ADDRESS}${base})\n`,
    'sitemap-index.xml':
      '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      `<sitemap><loc>${ADDRESS}${base}sitemap-0.xml</loc></sitemap></sitemapindex>\n`,
    'sitemap-0.xml':
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      pages.map((p) => `<url><loc>${ADDRESS}${base}${p}</loc></url>`).join('') +
      '</urlset>\n',
  };
  if (withFeed) files['rss.xml'] = feed(base);
  return files;
}

/** check-site in a fresh temporary project with the given dist/; removed afterwards. */
function checkSite(files: Files, env: Env = {}): Run {
  const dir = mkdtempSync(join(tmpdir(), 'check-site-feed-'));
  try {
    mkdirSync(join(dir, 'scripts'));
    copyFileSync(join(ROOT, 'site/scripts/check-site.mjs'), join(dir, 'scripts/check-site.mjs'));
    copyFileSync(join(ROOT, 'site/adresse.mjs'), join(dir, 'adresse.mjs'));
    for (const [name, content] of Object.entries(files)) {
      const file = join(dir, 'dist', name);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, content);
    }
    const environment: Record<string, string> = {
      PATH: [dirname(process.execPath), process.env.PATH ?? '/usr/bin:/bin'].join(delimiter),
      HOME: dir,
      LANG: 'C.UTF-8',
      SITE_URL: ADDRESS,
    };
    for (const [name, value] of Object.entries(env)) if (value !== undefined) environment[name] = value;
    const result = spawnSync(process.execPath, ['scripts/check-site.mjs'], {
      cwd: dir,
      env: environment,
      encoding: 'utf8',
      timeout: 30_000,
    });
    if (result.error) throw result.error;
    return { status: result.status, stdout: result.stdout, stderr: result.stderr };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const describeRun = (run: Run): string => `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}`;
const errors = (run: Run) => run.stderr.split('\n').filter((line) => line.includes('✗'));

function expectPasses(run: Run): void {
  expect(run.status, describeRun(run)).toBe(0);
  expect(run.stdout, describeRun(run)).toContain('check-site: 3 HTML-Seiten');
  expect(run.stdout, describeRun(run)).toContain('Keine Fehler gefunden');
  expect(errors(run), describeRun(run)).toEqual([]);
}

/** check-site failed, and every error line is about `file` and matches `detail`. */
function expectErrorsIn(run: Run, file: string, detail: RegExp): void {
  expect(run.status, describeRun(run)).toBe(1);
  expect(run.stdout, describeRun(run)).toContain('check-site: 3 HTML-Seiten');
  const lines = errors(run);
  expect(lines.length, describeRun(run)).toBeGreaterThan(0);
  for (const line of lines) {
    expect(line, describeRun(run)).toContain(`✗ ${file}: `);
    expect(line, describeRun(run)).toMatch(detail);
  }
}

describe('check-site: RSS feeds', () => {
  it('passes a dist whose feed every page announces and whose links all exist', () => {
    expectPasses(checkSite(dist()));
  });

  it('passes a dist without any feed and without any announcement', () => {
    expectPasses(checkSite(dist({ withFeed: false })));
  });

  it('passes a feed announced by a single page only, also with a relative address', () => {
    const files = dist();
    files['blog/index.html'] = page('Blog', '', `<a href="/${ARTICLE}">Testartikel</a>`);
    files[`${ARTICLE}index.html`] = page('Testartikel');
    files['index.html'] = page('Start', announce('rss.xml'), '<a href="/blog/">Blog</a>');
    expectPasses(checkSite(files));
  });

  it('reports a feed that no page announces', () => {
    const files = { ...dist({ withFeed: false }), 'rss.xml': feed('/') };
    expectErrorsIn(checkSite(files), 'rss.xml', /angekündigt/);
  });

  it('reports a feed that pages only link visibly, without the announcement in the head', () => {
    const files = dist({ withFeed: false });
    files['rss.xml'] = feed('/');
    files['blog/index.html'] = page(
      'Blog',
      '',
      `<a href="/${ARTICLE}">Testartikel</a><p><a href="/rss.xml">RSS-Feed</a></p>`,
    );
    expectErrorsIn(checkSite(files), 'rss.xml', /angekündigt/);
  });

  it('reports an English feed en/rss.xml next to the announced German one', () => {
    const files = { ...dist(), 'en/rss.xml': feed('/', [ARTICLE], 'en/rss.xml') };
    const run = checkSite(files);
    expectErrorsIn(run, 'en/rss.xml', /angekündigt/);
    expect(errors(run), describeRun(run)).toHaveLength(1);
  });

  it.each([
    ['an item link to a page that does not exist', feed('/', ['blog/gibt-es-nicht/']), /Ziel existiert nicht/],
    ['an item link without the trailing slash', feed('/', ['blog/testartikel']), /Schrägstrich/],
    ['a channel link to a page that does not exist', feed('/', [ARTICLE], 'rss.xml', 'blogg/'), /Ziel existiert nicht/],
    ['a self link to a feed that does not exist', feed('/', [ARTICLE], 'feed.xml'), /Ziel existiert nicht/],
  ])('reports %s in the feed', (_, content, detail) => {
    const run = checkSite({ ...dist(), 'rss.xml': content });
    expectErrorsIn(run, 'rss.xml', detail);
  });

  it('reports a broken link in the feed together with an unrelated broken page link (both counted)', () => {
    const files: Files = { ...dist(), 'rss.xml': feed('/', ['blog/gibt-es-nicht/']) };
    files['index.html'] = page('Start', announce('/rss.xml'), '<a href="/fehlt/">x</a>');
    const run = checkSite(files);
    expect(run.status, describeRun(run)).toBe(1);
    expect(run.stderr).toMatch(/^2 Fehler:$/m);
    expect(run.stderr).toMatch(
      /✗ rss\.xml: Link "https:\/\/www\.seite\.test\/blog\/gibt-es-nicht\/": Ziel existiert nicht/,
    );
    expect(run.stderr).toMatch(/✗ index\.html: Link "\/fehlt\/"/);
  });

  it('reports an announcement whose feed is missing in dist', () => {
    const files = dist();
    delete files['rss.xml'];
    const run = checkSite(files);
    expect(run.status, describeRun(run)).toBe(1);
    const lines = errors(run);
    expect(lines.length, describeRun(run)).toBeGreaterThan(0);
    for (const line of lines)
      expect(line, describeRun(run)).toMatch(/: Link "\/rss\.xml" in <(link|a)>: Ziel existiert nicht/);
    expect(
      lines.some((l) => /✗ index\.html: Link "\/rss\.xml" in <link>/.test(l)),
      describeRun(run),
    ).toBe(true);
  });

  describe('with a base path', () => {
    const base = '/unter/';
    const env = { CHECK_BASE: base };

    it('passes a feed announced under the base path whose links include the base path', () => {
      expectPasses(checkSite(dist({ base }), env));
    });

    it('reports a feed announced without the base path', () => {
      const files = dist({ base });
      for (const name of ['index.html', 'blog/index.html', `${ARTICLE}index.html`])
        files[name] = files[name].replace(announce(`${base}rss.xml`), announce('/rss.xml'));
      const run = checkSite(files, env);
      expect(run.status, describeRun(run)).toBe(1);
      expect(
        errors(run).some((l) => l.includes('✗ rss.xml: ') && /angekündigt/.test(l)),
        describeRun(run),
      ).toBe(true);
    });

    it('reports a link in the feed to a page under the base path that does not exist', () => {
      const run = checkSite({ ...dist({ base }), 'rss.xml': feed(base, ['blog/gibt-es-nicht/']) }, env);
      expectErrorsIn(run, 'rss.xml', /Ziel existiert nicht/);
    });
  });
});
