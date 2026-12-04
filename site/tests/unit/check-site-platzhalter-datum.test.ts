// check-site (g) link placeholders and (j) publication dates in the future (4 December 2026).
// (g) An editorial link placeholder in round brackets, (Verlinkung), (Link), (Link folgt), (Link einfügen), (Verweis) and
// (link), in any case, in the visible text of an HTML page (also when tags split it) or in a Markdown version (.md), is a
// hint without CHECK_LIVE and an error with CHECK_LIVE=1, as the other placeholders. Not reported: the rendered markers
// (Artikel folgt) and (coming soon), other words and prose in brackets ((Links), (Linkshänder), (Link zum Hersteller)),
// the target of a Markdown link such as [Doku](link), and what is no visible text (an attribute, a comment).
// (j) For every JSON-LD object of @type BlogPosting, nested ones included (the blog list nests its posts in a Blog, a
// page may use @graph), datePublished and, if present, dateModified must not be later than today in Europe/Berlin. A
// date equal to today passes, a value that is no date is an error, both with and without CHECK_LIVE. A date in the
// future gets the advice of its field: for datePublished to set pubDate to the publication date, for dateModified that
// it is the later of updatedDate (or stand, if it is missing) and pubDate, so it names all three: updatedDate or stand
// as the date of the revision or of the last fact check, pubDate as the publication date, none of them in the future
// (site/CLAUDE.md, "Datumsanzeige"). Other types with datePublished (a Review) are not checked, and a BlogPosting without dates (as the
// target group pages list their articles) passes. CHECK_HEUTE=YYYY-MM-DD overrides today; a malformed value stops
// check-site with exit 1 before it checks anything. Without CHECK_HEUTE today is the calendar date in Europe/Berlin,
// not the one in UTC (the CI runs in UTC): those runs fix the clock of the check-site process with a preloaded module
// and TZ=UTC, just after and just before midnight in Berlin, in winter (UTC+1) and in summer (UTC+2).
// To stay fast, one dist/ holds all cases of (g) and (j) and is checked twice, without and with CHECK_LIVE=1; CHECK_HEUTE
// lies in the past, so a check-site that ignored it would let the dates of "tomorrow" pass. check-site always checks the
// dist/ next to its own directory, so it runs as a copy in a temporary project with a minimal synthetic dist/, as in
// tests/unit/check-site-bilder.test.ts.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));

// Synthetic values.
const ADDRESS = 'https://www.seite.test';
const COMMIT = '0123456789abcdef0123456789abcdef01234567';
/** Today for the runs with CHECK_HEUTE; the dates of "tomorrow" below are one day later. */
const HEUTE = '2025-03-30';

type Files = Record<string, string>;
type Env = Record<string, string>;

interface Run {
  status: number | null;
  stdout: string;
  stderr: string;
}

/** A German page that passes check-site (c): lang, one h1, one description; `ld` becomes its JSON-LD. */
function page(title: string, body = '', ld?: unknown): string {
  const skript = ld === undefined ? '' : `<script type="application/ld+json">${JSON.stringify(ld)}</script>`;
  return (
    `<!doctype html><html lang="de-DE"><head><meta charset="utf-8"><title>${title}</title>` +
    `<meta name="description" content="Beschreibung der Seite ${title}">${skript}</head>` +
    `<body><h1>${title}</h1>${body}</body></html>\n`
  );
}

/** A dist/ with the given pages (path such as 'blog/' to HTML) and files, llms.txt, version.txt and sitemaps of all pages. */
function dist(seiten: Files, dateien: Files = {}): Files {
  const alle: Files = { '': page('Start', '<p>Willkommen.</p>'), ...seiten };
  return {
    ...Object.fromEntries(Object.entries(alle).map(([pfad, html]) => [`${pfad}index.html`, html])),
    ...dateien,
    'llms.txt': `# Testseite\n\n- [Start](${ADDRESS}/)\n`,
    // check-site (h) needs it with CHECK_LIVE=1
    'version.txt': `${COMMIT}\n`,
    'sitemap-index.xml':
      '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      `<sitemap><loc>${ADDRESS}/sitemap-0.xml</loc></sitemap></sitemapindex>\n`,
    'sitemap-0.xml':
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      Object.keys(alle)
        .map((pfad) => `<url><loc>${ADDRESS}/${pfad}</loc></url>`)
        .join('') +
      '</urlset>\n',
  };
}

/**
 * Preloaded into check-site with `uhr`: `new Date()` and `Date.now()` give that instant, any other date stays as it is.
 * Intl.DateTimeFormat formats the date it is given, so check-site's "today" follows this clock.
 */
const UHR_MODUL = `const jetzt = Date.parse(process.env.TEST_UHR);
const Echt = Date;
globalThis.Date = class extends Echt {
  constructor(...werte) {
    if (werte.length === 0) super(jetzt);
    else super(...werte);
  }
  static now() {
    return jetzt;
  }
};
`;

/**
 * check-site on the given dist/ in a temporary project; removed afterwards. The environment holds only PATH, HOME, LANG,
 * SITE_URL and `env`, so never a CHECK_HEUTE or CHECK_LIVE of the caller. With `uhr` (an ISO instant) the clock of the
 * process stands at that instant, in TZ=UTC as in the CI.
 */
function checkSite(files: Files, env: Env = {}, uhr?: string): Run {
  const dir = mkdtempSync(join(tmpdir(), 'check-site-platzhalter-datum-'));
  try {
    mkdirSync(join(dir, 'scripts'));
    copyFileSync(join(ROOT, 'site/scripts/check-site.mjs'), join(dir, 'scripts/check-site.mjs'));
    copyFileSync(join(ROOT, 'site/adresse.mjs'), join(dir, 'adresse.mjs'));
    for (const [name, content] of Object.entries(files)) {
      const file = join(dir, 'dist', name);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, content);
    }
    const args = ['scripts/check-site.mjs'];
    const uhrEnv: Env = {};
    if (uhr !== undefined) {
      writeFileSync(join(dir, 'uhr.mjs'), UHR_MODUL);
      args.unshift(`--import=${pathToFileURL(join(dir, 'uhr.mjs')).href}`);
      Object.assign(uhrEnv, { TEST_UHR: uhr, TZ: 'UTC' });
    }
    const result = spawnSync(process.execPath, args, {
      cwd: dir,
      env: {
        PATH: [dirname(process.execPath), process.env.PATH ?? '/usr/bin:/bin'].join(delimiter),
        HOME: dir,
        LANG: 'C.UTF-8',
        SITE_URL: ADDRESS,
        ...uhrEnv,
        ...env,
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
const errors = (run: Run) => run.stderr.split('\n').filter((line) => line.startsWith('  ✗ '));
const hints = (run: Run) => run.stderr.split('\n').filter((line) => line.startsWith('  ! '));
const istPlatzhalter = (line: string) => line.includes(': Platzhalter ');
/** An error of (j) without its advice: "… liegt in der Zukunft (heute …, Europe/Berlin)." */
const ohneRat = (line: string) => line.replace(/(\(heute [^)]*\)\.) .*$/, '$1');
/**
 * The advice after an error of (j) on a date in the future, one per field: the publication date belongs only in pubDate;
 * dateModified is the later of updatedDate (or stand) and pubDate (zuletztGeaendert() in src/lib/blog.ts), so its
 * advice names all three sources of the date and what each of them must hold.
 */
const RAT = {
  datePublished: 'Setze pubDate auf das Veröffentlichungsdatum (Entwürfe behalten 2099-12-31 nur mit draft: true).',
  dateModified:
    'dateModified ist das spätere Datum aus updatedDate (oder, falls es fehlt, stand) und pubDate: ' +
    'updatedDate oder stand muss das Datum der Überarbeitung oder der letzten Faktenprüfung sein, ' +
    'pubDate das Veröffentlichungsdatum, keines davon darf in der Zukunft liegen.',
};
/** The field of an error of (j) on a date in the future, or undefined for any other line. */
const zukunftsfeld = (line: string) =>
  / BlogPosting: (datePublished|dateModified) \S+ liegt in der Zukunft /.exec(line)?.[1] as
    keyof typeof RAT | undefined;

// --- (g) link placeholders -------------------------------------------------------------------------------------------

/** Where a link placeholder stands, and what check-site must name there, in this order. */
interface Fundort {
  datei: string;
  funde: string[];
}

const PLATZHALTER_SEITEN: Files = {
  'platzhalter/': page(
    'Platzhalter',
    '<p>Wie du den Stab pflegst, steht im Artikel zur Pflege (Verlinkung).</p>' +
      '<p>Die Anleitung des Herstellers (Link) zeigt den Winkel.</p>' +
      // set in italics in Markdown: the visible text is "(Link folgt)", the HTML splits it with tags
      '<p>Das Messprotokoll (<em>Link folgt</em>) nennt die Werte.</p>' +
      '<p>Die Norm (Link einfügen) regelt das.</p>' +
      '<p>Mehr dazu weiter unten (Verweis).</p>' +
      '<p>Siehe die Tabelle der Hersteller (link).</p>',
  ),
  'platzhalter-schreibweisen/': page(
    'Schreibweisen',
    '<p>Pflege (VERLINKUNG), Messprotokoll (Link Folgt), Norm (LINK EINFÜGEN), Tabelle (vErWeIs).</p>',
  ),
};
const PLATZHALTER_DATEIEN: Files = {
  'blog/platzhalter.md':
    '# Platzhalter\n\n' +
    'Wie du den Stab pflegst, steht im Artikel zur Pflege (Verlinkung).\n' +
    'Die Anleitung des Herstellers (Link) zeigt den Winkel.\n' +
    'Das Messprotokoll (Link folgt) nennt die Werte.\n' +
    'Die Norm (Link einfügen) regelt das.\n' +
    'Mehr dazu weiter unten (Verweis).\n' +
    'Siehe die Tabelle der Hersteller (link).\n',
};
const PLATZHALTER: Fundort[] = [
  {
    datei: 'platzhalter/index.html',
    funde: ['(Verlinkung)', '(Link)', '(Link folgt)', '(Link einfügen)', '(Verweis)', '(link)'],
  },
  {
    datei: 'platzhalter-schreibweisen/index.html',
    funde: ['(VERLINKUNG)', '(Link Folgt)', '(LINK EINFÜGEN)', '(vErWeIs)'],
  },
  {
    datei: 'blog/platzhalter.md',
    funde: ['(Verlinkung)', '(Link)', '(Link folgt)', '(Link einfügen)', '(Verweis)', '(link)'],
  },
];

/** Brackets that are no link placeholder; nothing here may be reported. */
const ERLAUBT_SEITEN: Files = {
  'erlaubt/': page(
    'Erlaubt',
    // the markers the site renders itself (src/lib/verweise.ts, Verweis.astro)
    '<p>Feuerstahl kaufen (Artikel folgt). The calculator (coming soon).</p>' +
      // other words and prose in brackets
      '<p>Alle Links (Links) für Linkshänder (Linkshänder) mit Verlinkungen (Verlinkungen) und Verweisen (Verweise).</p>' +
      '<p>Die Hersteller (Link zum Hersteller unten), die Liste (Link-Liste) und (siehe Verweis oben).</p>' +
      // the target of a Markdown link, shown as code
      '<p>So schreibst du Links: <code>[Doku](link)</code>, <code>[Pflege](Verlinkung)</code>, <code>[Norm](Verweis)</code>.</p>' +
      // no visible text: an attribute and a comment
      '<p><a href="/" title="(Link)">Start</a></p><!-- (Verlinkung) -->',
  ),
};
const ERLAUBT_DATEIEN: Files = {
  'blog/erlaubt.md':
    '# Erlaubt\n\n' +
    'Feuerstahl kaufen (Artikel folgt). The calculator (coming soon).\n' +
    'Alle Links (Links) für Linkshänder (Linkshänder) mit Verlinkungen (Verlinkungen) und Verweisen (Verweise).\n' +
    'Die Hersteller (Link zum Hersteller unten), die Liste (Link-Liste) und (siehe Verweis oben).\n' +
    // inline code, so that check-site (a) does not follow the link targets
    'So schreibst du Links: `[Doku](link)`, `[Pflege](Verlinkung)`, `[Norm](Verweis)`.\n',
};

// --- (j) publication dates ---------------------------------------------------------------------------------------------

const KONTEXT = 'https://schema.org';
const KRUMEN = { '@context': KONTEXT, '@type': 'BreadcrumbList', itemListElement: [] };
const beitrag = (felder: Record<string, unknown>) => ({
  '@type': 'BlogPosting',
  headline: 'Ein Testartikel',
  url: `${ADDRESS}/blog/testartikel/`,
  ...felder,
});

/** BlogPosting dates check-site must refuse with CHECK_HEUTE=2025-03-30. */
const ZUKUNFT_SEITEN: Files = {
  // an article page as the site builds it: [BlogPosting, BreadcrumbList]
  'artikel-morgen/': page('Morgen', '', [
    { '@context': KONTEXT, ...beitrag({ datePublished: '2025-03-31', dateModified: '2025-03-30' }) },
    KRUMEN,
  ]),
  // only the change lies in the future
  'artikel-geaendert/': page('Geändert', '', {
    '@context': KONTEXT,
    ...beitrag({ datePublished: '2025-03-01', dateModified: '2025-03-31' }),
  }),
  // the blog list as the site builds it: the posts nested in a Blog, one of them with the placeholder of a draft
  'blog/': page('Blog', '', [
    {
      '@context': KONTEXT,
      '@type': 'Blog',
      name: 'Blog',
      blogPost: [
        beitrag({ datePublished: '2025-03-01', dateModified: '2025-03-30' }),
        beitrag({ datePublished: '2099-12-31', dateModified: '2099-12-31' }),
      ],
    },
    KRUMEN,
  ]),
  // nested in @graph, @type as a list, with a time
  'graph/': page('Graph', '', {
    '@context': KONTEXT,
    '@graph': [
      { '@type': 'WebPage', name: 'Graph' },
      { '@type': ['BlogPosting', 'Article'], headline: 'Ein Testartikel', datePublished: '2025-03-31T08:00:00+02:00' },
    ],
  }),
  // values that are no date
  'kein-datum/': page('Kein Datum', '', [
    beitrag({ datePublished: '31.03.2025', dateModified: null }),
    beitrag({ datePublished: 20250330, dateModified: '' }),
  ]),
};
const zukunft = (datei: string, feld: string, datum: string, heute = HEUTE) =>
  `  ✗ ${datei}: BlogPosting: ${feld} ${datum} liegt in der Zukunft (heute ${heute}, Europe/Berlin).`;
const keinDatum = (datei: string, feld: string, wert: unknown) =>
  `  ✗ ${datei}: BlogPosting: ${feld} ist kein Datum (${JSON.stringify(wert)})`;
const ZUKUNFT_FEHLER = [
  zukunft('artikel-morgen/index.html', 'datePublished', '2025-03-31'),
  zukunft('artikel-geaendert/index.html', 'dateModified', '2025-03-31'),
  zukunft('blog/index.html', 'datePublished', '2099-12-31'),
  zukunft('blog/index.html', 'dateModified', '2099-12-31'),
  zukunft('graph/index.html', 'datePublished', '2025-03-31'),
  keinDatum('kein-datum/index.html', 'datePublished', '31.03.2025'),
  keinDatum('kein-datum/index.html', 'dateModified', null),
  keinDatum('kein-datum/index.html', 'datePublished', 20250330),
  keinDatum('kein-datum/index.html', 'dateModified', ''),
].sort();

/** Dates check-site must pass with CHECK_HEUTE=2025-03-30. */
const HEUTE_SEITEN: Files = {
  // equal to today, and one without dateModified
  'heute/': page('Heute', '', [
    { '@context': KONTEXT, ...beitrag({ datePublished: '2025-03-30', dateModified: '2025-03-30' }) },
    { '@context': KONTEXT, ...beitrag({ datePublished: '2024-02-29' }) },
  ]),
  // as a target group page lists its articles: BlogPosting without any date
  'zielgruppe/': page('Zielgruppe', '', {
    '@context': KONTEXT,
    '@type': 'CollectionPage',
    hasPart: [beitrag({})],
  }),
  // another type with a date in the future: not checked
  'test/': page('Test', '', {
    '@context': KONTEXT,
    '@type': 'Product',
    name: 'Ein Feuerstahl',
    review: { '@type': 'Review', datePublished: '2099-12-31', author: { '@type': 'Person', name: 'Test Person' } },
  }),
};

/** All cases of (g) and (j) in one dist/. */
const ALLE = dist(
  { ...PLATZHALTER_SEITEN, ...ERLAUBT_SEITEN, ...ZUKUNFT_SEITEN, ...HEUTE_SEITEN },
  { ...PLATZHALTER_DATEIEN, ...ERLAUBT_DATEIEN },
);
/** Only what must pass. */
const SAUBER = dist({ ...ERLAUBT_SEITEN, ...HEUTE_SEITEN }, ERLAUBT_DATEIEN);

describe('check-site (g) link placeholders and (j) publication dates in the future', () => {
  let lokal: Run;
  let live: Run;
  beforeAll(() => {
    lokal = checkSite(ALLE, { CHECK_HEUTE: HEUTE });
    live = checkSite(ALLE, { CHECK_HEUTE: HEUTE, CHECK_LIVE: '1' });
  });

  it('(g) names every link placeholder in the visible text of a page and in a .md file, in any case, as a hint without CHECK_LIVE', () => {
    expect(hints(lokal).sort(), describeRun(lokal)).toEqual(
      PLATZHALTER.map(
        (p) =>
          `  ! ${p.datei}: Platzhalter (vor dem Livegang ersetzen, mit CHECK_LIVE=1 ein Fehler): ${p.funde.join(', ')}`,
      ).sort(),
    );
    expect(errors(lokal).filter(istPlatzhalter), describeRun(lokal)).toEqual([]);
  });

  it('(g) with CHECK_LIVE=1 the same link placeholders are errors', () => {
    expect(errors(live).filter(istPlatzhalter).sort(), describeRun(live)).toEqual(
      PLATZHALTER.map((p) => `  ✗ ${p.datei}: Platzhalter vor dem Livegang ersetzen: ${p.funde.join(', ')}`).sort(),
    );
    expect(hints(live), describeRun(live)).toEqual([]);
  });

  it('(j) refuses exactly the future dates and the non-dates of BlogPosting objects, nested ones too, with and without CHECK_LIVE', () => {
    for (const run of [lokal, live]) {
      expect(run.status, describeRun(run)).toBe(1);
      expect(
        errors(run)
          .filter((line) => !istPlatzhalter(line))
          .map(ohneRat)
          .sort(),
        describeRun(run),
      ).toEqual(ZUKUNFT_FEHLER);
    }
  });

  it('(j) gives each field its own advice: pubDate for datePublished; for dateModified updatedDate, stand and pubDate, of which it is the later date', () => {
    // the errors on future dates of ZUKUNFT_FEHLER, each with the advice for its field
    const erwartet = ZUKUNFT_FEHLER.flatMap((line) => {
      const feld = zukunftsfeld(line);
      return feld === undefined ? [] : [`${line} ${RAT[feld]}`];
    }).sort();
    expect(erwartet.map(zukunftsfeld).sort(), 'ZUKUNFT_FEHLER holds both fields').toEqual([
      'dateModified',
      'dateModified',
      'datePublished',
      'datePublished',
      'datePublished',
    ]);
    for (const run of [lokal, live]) {
      const zeilen = errors(run).filter((line) => zukunftsfeld(line) !== undefined);
      expect(zeilen.sort(), describeRun(run)).toEqual(erwartet);
      // whatever the wording: the advice on a change names every field dateModified comes from, pubDate included,
      // because a pubDate in the future makes dateModified a future date as well
      for (const line of zeilen.filter((l) => zukunftsfeld(l) === 'dateModified')) {
        const rat = line.slice(ohneRat(line).length);
        expect(rat, line).toMatch(/\bupdatedDate\b/);
        expect(rat, line).toMatch(/\bstand\b/);
        expect(rat, line).toMatch(/\bpubDate\b/);
      }
    }
  });

  it('passes with CHECK_LIVE=1 what is no link placeholder and the dates up to today, a BlogPosting without dates and a Review in the future', () => {
    const run = checkSite(SAUBER, { CHECK_HEUTE: HEUTE, CHECK_LIVE: '1' });
    expect(run.status, describeRun(run)).toBe(0);
    expect(run.stdout, describeRun(run)).toContain('Keine Fehler gefunden');
    expect(errors(run), describeRun(run)).toEqual([]);
    expect(hints(run), describeRun(run)).toEqual([]);
  });

  it.each(['2025-3-30', '30.03.2025', 'heute', ''])(
    'CHECK_HEUTE=%j stops check-site with exit 1 before it checks anything',
    (wert) => {
      const run = checkSite(SAUBER, { CHECK_HEUTE: wert });
      expect(run.status, describeRun(run)).toBe(1);
      expect(run.stderr, describeRun(run)).toContain(`CHECK_HEUTE muss JJJJ-MM-TT sein, ist ${JSON.stringify(wert)}.`);
      expect(run.stdout, describeRun(run)).not.toContain('check-site:');
    },
  );
});

describe('check-site (j) without CHECK_HEUTE: today is the calendar date in Europe/Berlin, not in UTC', () => {
  const UHR_DIST = dist({
    'winter/': page('Winter', '', beitrag({ datePublished: '2021-01-01' })),
    'sommer/': page('Sommer', '', beitrag({ datePublished: '2020-07-01' })),
  });

  it.each([
    // UTC still says 31 December 2020
    ['2020-12-31T23:30:00Z', 'Berlin 1 January 2021, 00:30 (UTC+1)', []],
    [
      '2020-12-31T22:59:59Z',
      'Berlin 31 December 2020, 23:59 (UTC+1)',
      [zukunft('winter/index.html', 'datePublished', '2021-01-01', '2020-12-31')],
    ],
    // UTC still says 30 June 2020, UTC+1 as well
    [
      '2020-06-30T22:30:00Z',
      'Berlin 1 July 2020, 00:30 (UTC+2)',
      [zukunft('winter/index.html', 'datePublished', '2021-01-01', '2020-07-01')],
    ],
  ])('clock at %s (%s)', (uhr, _, erwartet) => {
    const run = checkSite(UHR_DIST, {}, uhr);
    expect(errors(run).map(ohneRat), describeRun(run)).toEqual(erwartet);
    expect(run.status, describeRun(run)).toBe(erwartet.length === 0 ? 0 : 1);
  });
});
