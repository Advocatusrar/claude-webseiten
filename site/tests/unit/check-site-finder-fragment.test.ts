// check-site and links that carry a choice of the set finder as their fragment („/set-finder/#alter=ab18&hand=links&
// zweck=anfaenger“, the box on the page for left-handers since 1 January 2027; src/lib/finder-fragment.ts): such a
// fragment is no anchor, and check-site lets it pass only where the target page offers the choice, narrowly: every name
// is the `data-feld` of a dropdown of the target page and every value one of the options of that very dropdown. Anything
// else stays what it was, an anchor missing on the target page: an unknown value or field, a value of another dropdown,
// an option outside the dropdowns (a datalist after them), a field without `data-feld`, a choice on a page without a set
// finder, an empty name; and a plain anchor missing on the set finder page itself. Real anchors on that page (also one
// with umlauts, written as they are or percent-encoded: compared decoded, as before) and the `&amp;` the build writes
// into the attribute still pass. The choice is read from the raw fragment, as the set finder in the browser reads
// location.hash (leseFinderFragment, URLSearchParams on the fragment as it stands, 2 January 2027): a percent-encoded
// letter inside a name or value is decoded there and passes, but „%26“ and „%3D“ separate nothing, so
// „#alter=ab18%26hand%3Dlinks“ (one field `alter` with the value „ab18&hand=links“) and „#alter%3Dab18“ (a name without
// value) are missing anchors, reported under the decoded fragment. What the set finder makes of the same fragments is
// checked here as well, on dropdowns like the synthetic ones. That check-site takes a choice only on the set finder
// pages (not on another page with the same dropdowns), each field once, no empty part or value, in the Markdown
// versions as well, and the purpose links of the buying guide: check-site-finder.test.ts. check-site always checks the
// dist/ next to its own directory, so it runs as a copy in a temporary project with a minimal synthetic dist/, as in
// check-site-anker.test.ts.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { leseFinderFragment } from '../../src/lib/finder-fragment';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));

// Synthetic values.
const ADDRESS = 'https://www.seite.test';
const FINDER = 'set-finder/';
const ZIEL = 'blog/zielgruppe/linkshaender/';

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

/** The dropdowns of the synthetic set finder, as the real one has them (data-feld, options), and an id of its own. */
const DROPDOWNS =
  '<label for="sf-alter">Alter</label><select id="sf-alter" name="alter" data-feld="alter">' +
  '<option value="15-17">15 bis 17 Jahre</option><option value="ab18" selected>ab 18 Jahren</option></select>' +
  '<label for="sf-hand">Hand</label><select id="sf-hand" name="hand" data-feld="hand">' +
  '<option value="rechts" selected>Rechtshänder</option><option value="links">Linkshänder</option></select>' +
  '<label for="sf-zweck">Zweck</label><select id="sf-zweck" name="zweck" data-feld="zweck">' +
  '<option value="anfaenger" selected>Für Anfänger</option><option value="camping">Camping</option></select>' +
  '<h2 id="ergebnis">Ergebnis</h2>';

/** A heading with umlauts in its id, after the dropdowns (Astro keeps umlauts in the ids of headings). */
const UMLAUT_ANKER = '<h2 id="größe">Größe</h2>';

/** A choice with a letter of a name and one of a value percent-encoded („h%61nd“ = „hand“, „15%2D17“ = „15-17“). */
const PROZENT_KODIERT = 'alter=15%2D17&amp;h%61nd=links';
/** „&“ and „=“ percent-encoded: decoded the choice of the page for left-handers, as it stands one field `alter`. */
const ROH_NICHT_GETRENNT = 'alter=ab18%26hand%3Dlinks';
/** „=“ percent-encoded: decoded a choice, as it stands a name without value. */
const ROH_OHNE_WERT = 'alter%3Dab18';

/**
 * check-site on a dist/ with a set finder page (its dropdowns, then `nachher`) and a page that links `hrefs` (each
 * written into the attribute as given); removed afterwards.
 */
function checkSite(hrefs: string[], nachher = ''): Run {
  const verweise = hrefs.map((h, i) => `<p><a href="${h}">Link ${i}</a></p>`).join('');
  const files: Record<string, string> = {
    'index.html': page('Start', `<a href="/${FINDER}">Set-Finder</a> <a href="/${ZIEL}">Linkshänder</a>`),
    [`${FINDER}index.html`]: page('Set-Finder', DROPDOWNS + nachher),
    [`${ZIEL}index.html`]: page('Linkshänder', verweise),
    'llms.txt': `# Testseite\n\n- [Start](${ADDRESS}/)\n`,
    'sitemap-index.xml':
      '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      `<sitemap><loc>${ADDRESS}/sitemap-0.xml</loc></sitemap></sitemapindex>\n`,
    'sitemap-0.xml':
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      ['', FINDER, ZIEL].map((p) => `<url><loc>${ADDRESS}/${p}</loc></url>`).join('') +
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

function expectPasses(run: Run): void {
  expect(run.status, describeRun(run)).toBe(0);
  expect(run.stdout, describeRun(run)).toContain('Keine Fehler gefunden');
  expect(errors(run), describeRun(run)).toEqual([]);
}

/** check-site failed with exactly these anchors missing, each reported once for the page with the links. */
function expectMissing(run: Run, anchors: string[]): void {
  expect(run.status, describeRun(run)).toBe(1);
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  expect(errors(run), describeRun(run)).toEqual(
    anchors.map((a) =>
      expect.stringMatching(
        new RegExp(`✗ ${escape(`${ZIEL}index.html`)}: Link ".*" in <a>: Anker #${escape(a)} fehlt auf der Zielseite$`),
      ),
    ),
  );
}

describe('check-site: a choice of the set finder as the fragment of a link', () => {
  it('passes the choice of the page for left-handers as the build writes it (&amp;), a part of it, letters of a name and a value percent-encoded, and real anchors of the set finder page, one with umlauts as written and percent-encoded', () => {
    expectPasses(
      checkSite(
        [
          `/${FINDER}#alter=ab18&amp;hand=links&amp;zweck=anfaenger`,
          `/${FINDER}#hand=links`,
          `/${FINDER}#zweck=camping&amp;alter=15-17`,
          `/${FINDER}#${PROZENT_KODIERT}`,
          `/${FINDER}#ergebnis`,
          `/${FINDER}#größe`,
          `/${FINDER}#gr%C3%B6%C3%9Fe`,
        ],
        UMLAUT_ANKER,
      ),
    );
  });

  it('reads the choice from the raw fragment, as the browser does: a percent-encoded „&“ or „=“ separates nothing, so each is reported as a missing anchor under the decoded fragment', () => {
    expectMissing(checkSite([`/${FINDER}#${ROH_NICHT_GETRENNT}`, `/${FINDER}#${ROH_OHNE_WERT}`]), [
      'alter=ab18&hand=links',
      'alter=ab18',
    ]);
  });

  it('reports a value no dropdown offers, an unknown field and a value of another dropdown, each as a missing anchor', () => {
    expectMissing(
      checkSite([
        `/${FINDER}#alter=ab18&amp;hand=mitte`,
        `/${FINDER}#alter=ab18&amp;farbe=rot`,
        `/${FINDER}#hand=ab18`,
        `/${FINDER}#Hand=links`,
      ]),
      ['alter=ab18&hand=mitte', 'alter=ab18&farbe=rot', 'hand=ab18', 'Hand=links'],
    );
  });

  it('reports a choice on a page without a set finder, an empty name and a missing plain anchor on the set finder page', () => {
    expectMissing(checkSite(['/#alter=ab18&amp;hand=links', `/${FINDER}#=`, `/${FINDER}#gibt-es-nicht`]), [
      'alter=ab18&hand=links',
      '=',
      'gibt-es-nicht',
    ]);
  });

  it('counts only the options of a dropdown with data-feld: an option of a datalist after the dropdowns and a dropdown without data-feld give no choice', () => {
    expectMissing(
      checkSite(
        [`/${FINDER}#zweck=mitte`, `/${FINDER}#farbe=rot`],
        '<label for="sf-extra">Extra</label><input id="sf-extra" list="sf-liste"><datalist id="sf-liste">' +
          '<option value="mitte">Mitte</option></datalist>' +
          '<label for="sf-farbe">Farbe</label><select id="sf-farbe" name="farbe"><option value="rot">Rot</option></select>',
      ),
      ['zweck=mitte', 'farbe=rot'],
    );
  });
});

/**
 * The dropdowns of DROPDOWNS as leseFinderFragment sees them: `data-feld`, the option values and the value, the option
 * selected there chosen.
 */
function dropdowns(): HTMLSelectElement[] {
  const felder: [string, string[], string][] = [
    ['alter', ['15-17', 'ab18'], 'ab18'],
    ['hand', ['rechts', 'links'], 'rechts'],
    ['zweck', ['anfaenger', 'camping'], 'anfaenger'],
  ];
  return felder.map(
    ([feld, werte, value]) =>
      ({ dataset: { feld }, options: werte.map((v) => ({ value: v })), value }) as unknown as HTMLSelectElement,
  );
}

describe('the set finder reads the same fragments as check-site judges them', () => {
  // The fragment as the browser gives it in location.hash: the WHATWG URL of the link (the attribute decoded, &amp; to &).
  const fragment = (wert: string) => new URL(`/${FINDER}#${wert.replaceAll('&amp;', '&')}`, ADDRESS).hash;
  const lesen = (wert: string) => {
    const liste = dropdowns();
    const uebernommen = leseFinderFragment(fragment(wert), liste);
    return { uebernommen, werte: liste.map((d) => [d.dataset.feld, d.value]) };
  };

  it('the browser keeps „%26“ and „%3D“ in the fragment as they stand (control)', () => {
    expect(fragment(ROH_NICHT_GETRENNT)).toBe(`#${ROH_NICHT_GETRENNT}`);
    expect(fragment(ROH_OHNE_WERT)).toBe(`#${ROH_OHNE_WERT}`);
  });

  it('takes over both values with the letters percent-encoded, as check-site passes them', () => {
    expect(lesen(PROZENT_KODIERT)).toEqual({
      uebernommen: true,
      werte: [
        ['alter', '15-17'],
        ['hand', 'links'],
        ['zweck', 'anfaenger'],
      ],
    });
  });

  it('takes over nothing from a percent-encoded „&“ or „=“, which check-site reports as missing anchors', () => {
    for (const wert of [ROH_NICHT_GETRENNT, ROH_OHNE_WERT]) {
      expect(lesen(wert), wert).toEqual({
        uebernommen: false,
        werte: [
          ['alter', 'ab18'],
          ['hand', 'rechts'],
          ['zweck', 'anfaenger'],
        ],
      });
    }
  });
});
