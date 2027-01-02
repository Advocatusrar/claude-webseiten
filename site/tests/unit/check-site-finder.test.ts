// check-site and a choice of the set finder in the fragment of a link (since 2 January 2027 the purpose links of the
// buying article, `../../set-finder/#zweck=camping`; set-finder.md, „Auswahl im Fragment“): such a fragment is no
// anchor, and check-site accepts it only
// - on the set finder page of either language (set-finder/index.html, en/set-finder/index.html), on no other page, not
//   even on one with dropdowns of the same fields;
// - with fields and values that the dropdowns of that target page offer: each part `feld=wert`, `feld` the data-feld of
//   a <select> of the page, `wert` the value of one of its <option>s, read from the target page itself (an option only
//   on the German page does not count on the English one; an option in an HTML comment does not count);
// - each field at most once, no empty part, no empty value, no second „=“; case counts;
// in the links of the HTML pages (also with &amp; in the attribute) and in the Markdown versions (relative and absolute
// own-site links). Any other fragment on the set finder page is an anchor as before: an id of the page passes, a
// missing one fails. A failure is reported as the missing anchor of the target page, once per link. In the HTML, the
// value of another field, a bad part after a good one and a choice on a page without dropdowns fail in
// check-site-finder-fragment.test.ts (with the choice of the page for left-handers, percent-encoding and options
// outside the dropdowns), not twice here. check-site always checks the dist/ next to its own directory, so it runs as a
// copy in a temporary project with a minimal synthetic dist/, as in check-site-anker.test.ts.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const ADDRESS = 'https://www.seite.test';
const ARTICLE = 'blog/testartikel/';
const MD = 'blog/testartikel.md';

interface Run {
  status: number | null;
  stdout: string;
  stderr: string;
}

/** A page that passes check-site (c): lang by its folder, one h1, one description. */
function page(title: string, body = '', lang = 'de-DE'): string {
  return (
    `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${title}</title>` +
    `<meta name="description" content="Beschreibung der Seite ${title}"></head>` +
    `<body><h1>${title}</h1>${body}</body></html>\n`
  );
}

/** Three dropdowns as the set finder has them; `ohne` leaves out options (by value). */
function dropdowns(ohne: string[] = []): string {
  const felder: Record<string, string[]> = {
    alter: ['5-8', '9-11', '12-14', '15-17', 'ab18'],
    hand: ['rechts', 'links'],
    zweck: ['anfaenger', 'fluchtrucksack', 'handschuhe', 'camping'],
  };
  return Object.entries(felder)
    .map(
      ([feld, werte]) =>
        `<label for="sf-${feld}">${feld}</label><select id="sf-${feld}" name="${feld}" data-feld="${feld}">` +
        werte
          .filter((w) => !ohne.includes(w))
          .map((w) => `<option value="${w}">${w}</option>`)
          .join('') +
        '</select>',
    )
    .join('');
}

/**
 * check-site on a dist/ that passes apart from the given links: `html` in the article page, `markdown` as the body of its
 * Markdown version. The English set finder lacks the option „camping“ and has a commented-out option „alt“; the page
 * rechner/ has the same dropdowns but is no set finder. Removed afterwards.
 */
function checkSite(html: string, markdown = ''): Run {
  const sitemap = ['', 'blog/', ARTICLE, 'set-finder/', 'en/set-finder/', 'rechner/'];
  const files: Record<string, string> = {
    'index.html': page('Start', '<a href="/blog/">Blog</a>'),
    'blog/index.html': page('Blog', `<a href="/${ARTICLE}">Testartikel</a>`),
    [`${ARTICLE}index.html`]: page('Testartikel', `<a href="/${MD}">Markdown-Fassung</a>${html}`),
    [MD]: `# Testartikel\n\nAutor: Test Person\n\n${markdown.trim()}\n`,
    'set-finder/index.html': page('Set-Finder', `<div data-setfinder>${dropdowns()}</div>`),
    'en/set-finder/index.html': page(
      'Set finder',
      `<div data-setfinder>${dropdowns(['camping']).replace('</select>', '<!-- <option value="alt">alt</option> --></select>')}</div>`,
      'en-GB',
    ),
    'rechner/index.html': page('Rechner', dropdowns()),
    'llms.txt': `# Testseite\n\n- [Start](${ADDRESS}/)\n`,
    'sitemap-index.xml':
      '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      `<sitemap><loc>${ADDRESS}/sitemap-0.xml</loc></sitemap></sitemapindex>\n`,
    'sitemap-0.xml':
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      sitemap.map((p) => `<url><loc>${ADDRESS}/${p}</loc></url>`).join('') +
      '</urlset>\n',
  };
  const dir = mkdtempSync(join(tmpdir(), 'check-site-finder-'));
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
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function expectPasses(run: Run): void {
  expect(run.status, describeRun(run)).toBe(0);
  expect(run.stdout, describeRun(run)).toContain('Keine Fehler gefunden');
  expect(errors(run), describeRun(run)).toEqual([]);
}

/** check-site failed with exactly these links, each reported once as a missing anchor of its target page. */
function expectMissing(run: Run, faelle: { datei: string; link: string; anker: string }[]): void {
  expect(run.status, describeRun(run)).toBe(1);
  expect(errors(run), describeRun(run)).toEqual(
    faelle.map(({ datei, link, anker }) =>
      expect.stringMatching(
        new RegExp(`✗ ${esc(datei)}: Link "${esc(link)}"( in <a>)?: Anker #${esc(anker)} fehlt auf der Zielseite$`),
      ),
    ),
  );
}

/** Links as anchors in the HTML of the article page. */
const a = (...hrefs: string[]) => hrefs.map((h) => `<a href="${h}">Link</a>`).join(' ');
/** Links in the Markdown version. */
const md = (...ziele: string[]) => ziele.map((z, i) => `[Link ${i}](${z})`).join('\n\n');

describe('check-site: a choice of the set finder in the fragment of a link', () => {
  it('passes choices the dropdowns of the target page offer, in HTML and Markdown, relative and absolute', () => {
    expectPasses(
      checkSite(
        a(
          '../../set-finder/#zweck=camping',
          '/set-finder/#zweck=fluchtrucksack',
          '../../set-finder/#alter=9-11&amp;hand=links',
          '/en/set-finder/#alter=ab18&amp;hand=rechts&amp;zweck=handschuhe',
          '/set-finder/#sf-zweck',
        ),
        md(
          '../../set-finder/#zweck=handschuhe',
          `${ADDRESS}/set-finder/#zweck=camping`,
          `${ADDRESS}/en/set-finder/#hand=links&zweck=anfaenger`,
          '../../en/set-finder/#zweck=fluchtrucksack',
        ),
      ),
    );
  });

  it.each([
    ['a misspelt value', '/set-finder/#zweck=campen', 'zweck=campen'],
    ['a misspelt field', '/set-finder/#zwek=camping', 'zwek=camping'],
    ['a value in the wrong case', '/set-finder/#zweck=Camping', 'zweck=Camping'],
    ['a field twice', '/set-finder/#zweck=camping&amp;zweck=handschuhe', 'zweck=camping&zweck=handschuhe'],
    ['an empty value', '/set-finder/#zweck=', 'zweck='],
    ['an empty part at the end', '/set-finder/#zweck=camping&amp;', 'zweck=camping&'],
    ['a second „=“', '/set-finder/#zweck=camping=1', 'zweck=camping=1'],
    ['a value only on the other language’s page', '/en/set-finder/#zweck=camping', 'zweck=camping'],
    ['a value only in an HTML comment', '/en/set-finder/#alter=alt', 'alter=alt'],
    ['a choice on a page with the same dropdowns that is no set finder', '/rechner/#zweck=camping', 'zweck=camping'],
    ['a missing anchor on the set finder page', '/set-finder/#zweck', 'zweck'],
  ])('fails for %s in the HTML', (_, href, anker) => {
    const link = href.replace(/&amp;/g, '&');
    expectMissing(checkSite(a(href)), [{ datei: `${ARTICLE}index.html`, link, anker }]);
  });

  it.each([
    ['a misspelt value, relative', '../../set-finder/#zweck=campen', 'zweck=campen'],
    ['a misspelt field, absolute', `${ADDRESS}/set-finder/#zwek=camping`, 'zwek=camping'],
    ['a value only on the German page, absolute', `${ADDRESS}/en/set-finder/#zweck=camping`, 'zweck=camping'],
    ['a choice on another page', '../../blog/#zweck=camping', 'zweck=camping'],
  ])('fails for %s in the Markdown version', (_, ziel, anker) => {
    expectMissing(checkSite('', md(ziel)), [{ datei: MD, link: ziel, anker }]);
  });

  it('control: the same synthetic dist passes without the links', () => {
    expectPasses(checkSite(''));
  });
});
