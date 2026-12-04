// check-site (f): a draft leaves no trace in dist, and what a draft is decides entwurf.mjs exactly as the blog collection
// (3 December 2026). The same for English articles in src/content/blog-en (collection blog-en, 4 December 2026): their
// drafts are reported by their slug with their file, also when src/content/blog holds none. One run with an article in src/content/blog for every spelling of tests/unit/entwurf-schreibweisen.ts
// (case by case against the collection: tests/unit/entwurf.test.ts) and a page that names all their slugs: check-site
// reports exactly the drafts and the articles the collection refuses (the safe side), each by its slug, a slug from the
// front matter (slug:) instead of the file name, and never a published article or a template (_name.md).
// check-site loads entwurf.mjs (and with it astro/markdown) only when src/content/blog holds an article, so a dist/ can be
// checked without the sources: with only a template in src/content/blog it runs without entwurf.mjs and node_modules.
// Without src/content/blog at all every other check-site test runs that way (check-site-anker, -feed, -bilder,
// version-txt: they copy only check-site.mjs and adresse.mjs). check-site always checks the dist/ next to its own
// directory, so it runs as a copy in a temporary project with a minimal synthetic dist/, as in
// tests/unit/check-site-feed.test.ts.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { artikel, SCHREIBWEISEN } from './entwurf-schreibweisen';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));

// Synthetic values.
const ADDRESS = 'https://www.seite.test';

type Files = Record<string, string>;

interface Run {
  status: number | null;
  stdout: string;
  stderr: string;
}

/** A German page that passes check-site (c): lang, one h1, one description. */
function page(title: string, body = ''): string {
  return (
    `<!doctype html><html lang="de-DE"><head><meta charset="utf-8"><title>${title}</title>` +
    `<meta name="description" content="Beschreibung der Seite ${title}"></head>` +
    `<body><h1>${title}</h1>${body}</body></html>\n`
  );
}

/** A dist/ that passes check-site; the start page names the given words as text. */
function dist(woerter: string[]): Files {
  return {
    'index.html': page('Start', `<p>${woerter.join(' ')}</p>`),
    'llms.txt': `# Testseite\n\n- [Start](${ADDRESS}/)\n`,
    'sitemap-index.xml':
      '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      `<sitemap><loc>${ADDRESS}/sitemap-0.xml</loc></sitemap></sitemapindex>\n`,
    'sitemap-0.xml':
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      `<url><loc>${ADDRESS}/</loc></url></urlset>\n`,
  };
}

/**
 * check-site in a temporary project with the given dist/, articles in src/content/blog and English articles in
 * src/content/blog-en (folder only created if `englisch` is given); with `mitEntwurf`, entwurf.mjs beside it and
 * node_modules of the site (for astro/markdown), as in the site. Removed afterwards.
 */
function checkSite(files: Files, artikelDateien: Files, mitEntwurf: boolean, englisch: Files = {}): Run {
  const dir = mkdtempSync(join(tmpdir(), 'check-site-entwurf-'));
  try {
    mkdirSync(join(dir, 'scripts'));
    copyFileSync(join(ROOT, 'site/scripts/check-site.mjs'), join(dir, 'scripts/check-site.mjs'));
    copyFileSync(join(ROOT, 'site/adresse.mjs'), join(dir, 'adresse.mjs'));
    if (mitEntwurf) {
      copyFileSync(join(ROOT, 'site/entwurf.mjs'), join(dir, 'entwurf.mjs'));
      symlinkSync(join(ROOT, 'site/node_modules'), join(dir, 'node_modules'), 'dir');
    }
    const alle: Files = {
      ...Object.fromEntries(Object.entries(files).map(([n, c]) => [join('dist', n), c])),
      ...Object.fromEntries(Object.entries(artikelDateien).map(([n, c]) => [join('src/content/blog', n), c])),
      ...Object.fromEntries(Object.entries(englisch).map(([n, c]) => [join('src/content/blog-en', n), c])),
    };
    for (const [name, content] of Object.entries(alle)) {
      const file = join(dir, name);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, content);
    }
    const result = spawnSync(process.execPath, ['scripts/check-site.mjs'], {
      cwd: dir,
      env: {
        PATH: [dirname(process.execPath), process.env.PATH ?? '/usr/bin:/bin'].join(delimiter),
        HOME: dir,
        LANG: 'C.UTF-8',
        SITE_URL: ADDRESS,
      },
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
/** The error of (f) for a draft named on the start page. */
const gemeldet = (slug: string, datei: string, ordner = 'src/content/blog') =>
  `  ✗ index.html: Entwurf "${slug}" (${ordner}/${datei}, draft: true) wird erwähnt oder verlinkt`;

describe('check-site (f): drafts as the blog collection decides them', () => {
  it('reports exactly the drafts and the refused articles named in dist, by their slug; never a published article or a template', () => {
    const artikelDateien: Files = {
      ...Object.fromEntries(SCHREIBWEISEN.map((s) => [`${s.id}.md`, s.text('Ein Absatz.')])),
      // a draft with a slug of its own: its URL would carry that slug, not the file name
      'mit-slug.md': artikel(['slug: eigener-entwurf', 'draft: true'], 'Ein Absatz.'),
      // a template is no article, even with draft: true
      '_vorlage.md': artikel(['draft: true'], 'Ein Absatz.'),
    };
    const run = checkSite(
      dist([...SCHREIBWEISEN.map((s) => s.id), 'eigener-entwurf', 'mit-slug', '_vorlage']),
      artikelDateien,
      true,
    );
    expect(run.status, describeRun(run)).toBe(1);
    expect(errors(run).sort(), describeRun(run)).toEqual(
      [
        ...SCHREIBWEISEN.filter((s) => s.sammlung !== 'veroeffentlicht').map((s) => gemeldet(s.id, `${s.id}.md`)),
        gemeldet('eigener-entwurf', 'mit-slug.md'),
      ].sort(),
    );
  });

  it('runs without entwurf.mjs and node_modules when src/content/blog holds no article (only a template and other files)', () => {
    const run = checkSite(
      dist(['_vorlage', 'notiz']),
      { '_vorlage.md': artikel(['draft: true'], 'Ein Absatz.'), 'notiz.txt': 'draft: true\n' },
      false,
    );
    expect(run.status, describeRun(run)).toBe(0);
    expect(run.stdout, describeRun(run)).toContain('Keine Fehler gefunden');
    expect(errors(run), describeRun(run)).toEqual([]);
  });
});

describe('check-site (f): English drafts (src/content/blog-en)', () => {
  it('reports the English drafts named in dist by their slug and file, never a published English article or a template', () => {
    const englisch: Files = {
      'english-draft.md': artikel(['original: "veroeffentlicht"', 'draft: true'], 'A paragraph.'),
      'english-draft-quoted.md': artikel(['"draft": true'], 'A paragraph.'),
      'own-slug.md': artikel(['slug: english-own-slug', 'draft: true'], 'A paragraph.'),
      'published-english.md': artikel(['original: "veroeffentlicht"', 'draft: false'], 'A paragraph.'),
      'reihe/part-one.md': artikel(['draft: true'], 'A paragraph.'),
      '_vorlage.md': artikel(['draft: true'], 'A paragraph.'),
    };
    const run = checkSite(
      dist([
        'english-draft',
        'english-draft-quoted',
        'english-own-slug',
        'own-slug',
        'published-english',
        'reihe/part-one',
        '_vorlage',
        'veroeffentlicht',
        'deutscher-entwurf',
      ]),
      {
        'veroeffentlicht.md': artikel([], 'Ein Absatz.'),
        'deutscher-entwurf.md': artikel(['draft: true'], 'Ein Absatz.'),
      },
      true,
      englisch,
    );
    expect(run.status, describeRun(run)).toBe(1);
    expect(errors(run).sort(), describeRun(run)).toEqual(
      [
        gemeldet('english-draft', 'english-draft.md', 'src/content/blog-en'),
        gemeldet('english-draft-quoted', 'english-draft-quoted.md', 'src/content/blog-en'),
        gemeldet('english-own-slug', 'own-slug.md', 'src/content/blog-en'),
        gemeldet('reihe/part-one', 'reihe/part-one.md', 'src/content/blog-en'),
        gemeldet('deutscher-entwurf', 'deutscher-entwurf.md'),
      ].sort(),
    );
  });

  it('checks the English drafts also when src/content/blog holds no article', () => {
    const run = checkSite(dist(['english-draft']), {}, true, {
      'english-draft.md': artikel(['draft: true'], 'A paragraph.'),
    });
    expect(run.status, describeRun(run)).toBe(1);
    expect(errors(run), describeRun(run)).toEqual([
      gemeldet('english-draft', 'english-draft.md', 'src/content/blog-en'),
    ]);
  });

  it('passes when no English draft is named in dist', () => {
    const run = checkSite(dist(['published-english']), {}, true, {
      'published-english.md': artikel([], 'A paragraph.'),
      'english-draft.md': artikel(['draft: true'], 'A paragraph.'),
    });
    expect(run.status, describeRun(run)).toBe(0);
    expect(errors(run), describeRun(run)).toEqual([]);
  });
});
