// check-site (i): every image file in dist/_astro (svg, jpg, jpeg, png, webp, avif, gif, also in capitals) is referenced
// by another delivered file, otherwise the build fails with a German message. Astro leaves the source file of an image
// there that it did not convert, so the chart or photo of a draft would be public (3 December 2026: striker-kanten.svg
// and striker-griff.svg of a draft). A reference counts in an img src, only in a srcset, in CSS, in JavaScript and only
// in the Markdown version; the source copy of a chart counts if one of its size variants (<name>.<hash>_<variant>.svg)
// is linked, a source copy of the same name with another hash does not. An image that names itself only is not
// referenced, and images outside dist/_astro (files of public/) are not checked here. check-site always checks the dist/
// next to its own directory, so it runs as a copy in a temporary project with a minimal synthetic dist/, as in
// tests/unit/check-site-feed.test.ts. That the real build has no such file is checked by check-site itself in `npm test`.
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
const MD = 'blog/testartikel.md';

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

const svg = (inhalt = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/>${inhalt}</svg>\n`;

/** Images that a delivered file references, each in another way. */
const VERLINKT: Files = {
  '_astro/im-src.A1b2C3d4.svg': svg(),
  '_astro/nur-srcset.E5f6G7h8.webp': 'webp',
  '_astro/in-css.V1w2X3y4.png': 'png',
  '_astro/in-js.M1n2O3p4.avif': 'avif',
  '_astro/nur-md.R7s8T9u0.svg': svg(),
  // a chart of a published article: the page links only its size variant, the source copy stays beside it
  '_astro/diagramm.J9k0L1m2.svg': svg(),
  '_astro/diagramm.J9k0L1m2_Z1abcd.svg': svg(),
};

/** Images no delivered file references; each must be reported. */
const UNVERLINKT: Files = {
  // the source copies of the draft charts as the build left them before vite-bilder.mjs
  '_astro/striker-kanten.rGWvyCEO.svg': svg(),
  '_astro/striker-griff.C76EBbtq.svg': svg(),
  // same name as the linked chart, other content (other hash): its variants do not count for it
  '_astro/diagramm.Q1w2E3r4.svg': svg(),
  // names itself only
  '_astro/selbst.S1t2U3v4.svg': svg('<!-- selbst.S1t2U3v4.svg -->'),
  '_astro/entwurf-foto.F1o2T3o4.jpg': 'jpg',
  '_astro/b.B1b2B3b4.jpeg': 'jpeg',
  '_astro/c.C1c2C3c4.png': 'png',
  '_astro/d.D1d2D3d4.webp': 'webp',
  '_astro/e.E1e2E3e4.avif': 'avif',
  '_astro/f.F1f2F3f4.gif': 'gif',
  '_astro/GROSS.G1g2G3g4.SVG': svg(),
};

/** A dist/ that passes check-site: start page, blog overview, one article and its Markdown version, llms.txt, sitemaps. */
function dist(extra: Files = {}): Files {
  return {
    'index.html': page(
      'Start',
      '<link rel="stylesheet" href="/_astro/stil.N3o4P5q6.css"><script type="module" src="/_astro/app.H1i2J3k4.js"></script>' +
        '<a href="/blog/">Blog</a>' +
        '<img src="/_astro/im-src.A1b2C3d4.svg" alt="Eins">' +
        '<img src="/_astro/im-src.A1b2C3d4.svg" srcset="/_astro/im-src.A1b2C3d4.svg 1x, /_astro/nur-srcset.E5f6G7h8.webp 2x" alt="Zwei">' +
        '<img src="/_astro/diagramm.J9k0L1m2_Z1abcd.svg" alt="Diagramm">',
    ),
    'blog/index.html': page('Blog', `<a href="/${ARTICLE}">Testartikel</a>`),
    [`${ARTICLE}index.html`]: page('Testartikel', `<a href="/${MD}">Markdown-Fassung</a>`),
    [MD]: `# Testartikel\n\nAutor: Test Person\n\n![Diagramm](${ADDRESS}/_astro/nur-md.R7s8T9u0.svg)\n`,
    '_astro/stil.N3o4P5q6.css': '.kopf{background:url(/_astro/in-css.V1w2X3y4.png) no-repeat}\n',
    '_astro/app.H1i2J3k4.js': 'const bild = "/_astro/in-js.M1n2O3p4.avif";\nexport { bild };\n',
    ...VERLINKT,
    // a file of public/ that no page links (e.g. logo.png for other sites): not part of (i)
    'frei.png': 'png',
    'llms.txt': `# Testseite\n\n- [Start](${ADDRESS}/)\n`,
    'sitemap-index.xml':
      '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      `<sitemap><loc>${ADDRESS}/sitemap-0.xml</loc></sitemap></sitemapindex>\n`,
    'sitemap-0.xml':
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      ['', 'blog/', ARTICLE].map((p) => `<url><loc>${ADDRESS}/${p}</loc></url>`).join('') +
      '</urlset>\n',
    ...extra,
  };
}

/** check-site on the given dist/ in a temporary project; removed afterwards. */
function checkSite(files: Files): Run {
  const dir = mkdtempSync(join(tmpdir(), 'check-site-bilder-'));
  try {
    mkdirSync(join(dir, 'scripts'));
    copyFileSync(join(ROOT, 'site/scripts/check-site.mjs'), join(dir, 'scripts/check-site.mjs'));
    copyFileSync(join(ROOT, 'site/adresse.mjs'), join(dir, 'adresse.mjs'));
    for (const [name, content] of Object.entries(files)) {
      const file = join(dir, 'dist', name);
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

/** The message of (i) for an image, as check-site prints it. */
const MELDUNG =
  'Bild-Datei, auf die keine ausgelieferte Datei verweist (HTML, Markdown, CSS, JS, XML, txt, webmanifest, SVG). ' +
  'Vermutlich gehört das Bild nur zu einem Entwurf oder wird nirgends benutzt und wäre nach dem Deploy trotzdem abrufbar. ' +
  'Bild aus dem Build nehmen (siehe vite-bilder.mjs) oder einbinden.';

describe('check-site (i): image files in dist/_astro that nothing references', () => {
  it('passes images referenced in src, only in a srcset, in CSS, in JavaScript, only in the Markdown version, and the source copy of a linked chart variant', () => {
    const run = checkSite(dist());
    expect(run.status, describeRun(run)).toBe(0);
    expect(run.stdout, describeRun(run)).toContain('Keine Fehler gefunden');
    expect(errors(run), describeRun(run)).toEqual([]);
  });

  it('fails for every image no other delivered file references, each named once with the German message', () => {
    const run = checkSite(dist(UNVERLINKT));
    expect(run.status, describeRun(run)).toBe(1);
    expect(errors(run).sort(), describeRun(run)).toEqual(
      Object.keys(UNVERLINKT)
        .map((name) => `  ✗ ${name}: ${MELDUNG}`)
        .sort(),
    );
  });
});
