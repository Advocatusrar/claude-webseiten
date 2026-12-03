// check-site and same-page anchors in the Markdown versions (dist/**/*.md): every `](#x)`, `[ref]: #x` and
// `href="#x"` needs a target in the same file, either a heading (id as github-slugger forms it, which Astro uses for
// the HTML page: lowercase, umlauts kept, punctuation removed, spaces to hyphens, repeated headings numbered -1, -2 …)
// or an id/name attribute in raw HTML. Anchors and headings in code are ignored. check-site always checks the dist/
// next to its own directory, so it runs as a copy in a temporary project with a minimal synthetic dist/, as in
// tests/unit/check-site-feed.test.ts.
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

/** check-site on a dist/ that passes apart from the given Markdown version of the article; removed afterwards. */
function checkSite(markdown: string): Run {
  const files: Record<string, string> = {
    'index.html': page('Start', '<a href="/blog/">Blog</a>'),
    'blog/index.html': page('Blog', `<a href="/${ARTICLE}">Testartikel</a>`),
    [`${ARTICLE}index.html`]: page('Testartikel', '<a href="/blog/testartikel.md">Markdown-Fassung</a>'),
    [MD]: markdown,
    'llms.txt': `# Testseite\n\n- [Start](${ADDRESS}/)\n`,
    'sitemap-index.xml':
      '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      `<sitemap><loc>${ADDRESS}/sitemap-0.xml</loc></sitemap></sitemapindex>\n`,
    'sitemap-0.xml':
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      ['', 'blog/', ARTICLE].map((p) => `<url><loc>${ADDRESS}/${p}</loc></url>`).join('') +
      '</urlset>\n',
  };
  const dir = mkdtempSync(join(tmpdir(), 'check-site-anker-'));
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

/** A Markdown version as the build writes it: "# " title, author line, then the given body. */
const md = (body: string) => `# Testartikel\n\nAutor: Test Person\n\n${body.trim()}\n`;

function expectPasses(run: Run): void {
  expect(run.status, describeRun(run)).toBe(0);
  expect(run.stdout, describeRun(run)).toContain('Keine Fehler gefunden');
  expect(errors(run), describeRun(run)).toEqual([]);
}

/** check-site failed with exactly these missing anchors, each reported once for the Markdown version. */
function expectMissing(run: Run, anchors: string[]): void {
  expect(run.status, describeRun(run)).toBe(1);
  expect(errors(run), describeRun(run)).toEqual(
    anchors.map((a) =>
      expect.stringMatching(new RegExp(`✗ ${MD}: Link ".*": Anker #${a} fehlt in dieser Markdown-Fassung$`)),
    ),
  );
}

describe('check-site: same-page anchors in the Markdown versions', () => {
  it('passes anchors to headings with umlauts and punctuation, in all three link forms, also percent-encoded', () => {
    const run = checkSite(
      md(`
Zuerst [die Zusammenfassung](#kurz-zusammengefasst-zündung-über-späne), dann [mehr][],
<a href="#feuerstahl--striker-was-hilft">die Frage</a> und [die Größe](#gr%C3%B6%C3%9Fe-in-mm).

[mehr]: #sicher-mit-kindern

## Kurz zusammengefasst: Zündung über Späne

## Feuerstahl & Striker: Was hilft?

### Größe (in mm) ###

## **Sicher** mit [Kindern](../)
`),
    );
    expectPasses(run);
  });

  it('numbers repeated headings like github-slugger: -1 for the second, a numbered heading gets -1-1', () => {
    const body = (extra: string) =>
      md(`
[erste](#schritte), [zweite](#schritte-1), [dritte](#schritte-1-1)${extra}

## Schritte

## Schritte

## Schritte 1
`);
    expectPasses(checkSite(body('')));
    // a third "Schritte" does not exist, so -2 has no target
    expectMissing(checkSite(body(', [vierte](#schritte-2)')), ['schritte-2']);
  });

  it.each([
    ['an inline link', '[weiter](#gibt-es-nicht)'],
    ['a reference definition', '[weiter][w]\n\n[w]: #gibt-es-nicht'],
    ['an href in raw HTML', '<a href="#gibt-es-nicht">weiter</a>'],
  ])('reports a missing anchor in %s', (_, link) => {
    expectMissing(checkSite(md(`${link}\n\n## Vorhanden`)), ['gibt-es-nicht']);
  });

  it('reports an anchor whose case differs from the heading id', () => {
    const run = checkSite(md('[Abschnitt](#Kurz-zusammengefasst)\n\n## Kurz zusammengefasst'));
    expectMissing(run, ['Kurz-zusammengefasst']);
  });

  it('ignores anchors in code and does not count headings in code as targets', () => {
    const code = `
\`\`\`markdown
[Beispiel](#nur-ein-beispiel)
<a href="#auch-ein-beispiel">x</a>
# Nur im Code
\`\`\`

Inline: \`[x](#inline-beispiel)\`

## Vorhanden
`;
    expectPasses(checkSite(md(code)));
    // the heading inside the fence is no target
    expectMissing(checkSite(md(`[Code](#nur-im-code)\n${code}`)), ['nur-im-code']);
  });

  it('passes anchors to id and name attributes in raw HTML', () => {
    const run = checkSite(
      md(`
[Tabelle](#tabelle-maße) und [alt](#alter-anker)

<table id="tabelle-maße"><tr><td>1</td></tr></table>

<a name="alter-anker"></a>
`),
    );
    expectPasses(run);
  });
});
