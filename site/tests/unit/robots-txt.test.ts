// robots.txt after the operator decision of 2026-12-01 (docs/zieldefinition.md, "Entscheidung des
// Betreibers zu KI-Crawlern"): the AI training crawlers GPTBot, ClaudeBot, Google-Extended,
// Applebot-Extended, CCBot and meta-externalagent are blocked completely (Disallow: /), every other
// crawler may fetch everything, the sitemap line points to <SITE_URL>/sitemap-index.xml. The file is
// checked by what crawlers make of it (evaluator in tests/e2e/robots-txt.ts, checked first below),
// not by its exact wording. The built file is checked in tests/e2e/robots-txt.spec.ts.
import { describe, expect, it } from 'vitest';
import { BASE_PATH, SITE_URL } from '../../adresse.mjs';
import { GET, robotsTxt } from '../../src/pages/robots.txt';
import {
  ALT,
  alleAgents,
  ERLAUBTE_CRAWLER,
  erlaubt,
  gruppenFuer,
  KI_TRAINING_CRAWLER,
  LESARTEN,
  musterPasst,
  parseRobots,
  PFADE,
  RFC9309,
  schreibweisen,
  WEITERE_CRAWLER,
  type Robots,
} from '../e2e/robots-txt';

/** Decision for each path, so a failure names the path. */
const entscheidungen = (text: string, crawler: string, lesart = RFC9309, pfade: readonly string[] = PFADE) =>
  Object.fromEntries(pfade.map((p) => [p, erlaubt(text, crawler, p, lesart)]));
const ueberall = (wert: boolean, pfade: readonly string[] = PFADE) => Object.fromEntries(pfade.map((p) => [p, wert]));
/** Groups without line numbers, to compare two readings of the same file. */
const gruppen = (robots: Robots) =>
  robots.gruppen.map(({ agents, regeln }) => ({ agents, regeln: regeln.map(({ art, muster }) => ({ art, muster })) }));

describe('robots.txt evaluator of the tests', () => {
  it('joins consecutive user-agent lines into one group and ends it at a user-agent line after rules', () => {
    const text = 'User-agent: ExampleBot\nUser-agent: OtherBot\nDisallow: /x\nUser-agent: ThirdBot\nDisallow: /y\n';
    expect(parseRobots(text).gruppen.map((g) => g.agents)).toEqual([['ExampleBot', 'OtherBot'], ['ThirdBot']]);
    expect(entscheidungen(text, 'ExampleBot', RFC9309, ['/x', '/y'])).toEqual({ '/x': false, '/y': true });
    expect(entscheidungen(text, 'OtherBot', RFC9309, ['/x', '/y'])).toEqual({ '/x': false, '/y': true });
    expect(entscheidungen(text, 'ThirdBot', RFC9309, ['/x', '/y'])).toEqual({ '/x': true, '/y': false });
  });

  it.each(LESARTEN)('matches tokens and field names without regard to case ($name)', (lesart) => {
    const text = 'user-AGENT: ExampleBot\nDISALLOW: /\n';
    for (const crawler of ['ExampleBot', 'examplebot', 'EXAMPLEBOT'])
      expect(erlaubt(text, crawler, '/', lesart)).toBe(false);
    expect(erlaubt(text, 'OtherBot', '/', lesart)).toBe(true);
  });

  it.each(LESARTEN)('prefers the group naming the crawler over "*", wherever it stands ($name)', (lesart) => {
    const text = 'User-agent: *\nDisallow: /\n\nUser-agent: ExampleBot\nAllow: /\n';
    expect(erlaubt(text, 'ExampleBot', '/blog/', lesart)).toBe(true);
    expect(erlaubt(text, 'OtherBot', '/blog/', lesart)).toBe(false);
  });

  it('combines all groups naming the crawler under RFC 9309, the older reading takes the first', () => {
    const text = 'User-agent: ExampleBot\nDisallow: /x\n\nUser-agent: examplebot\nDisallow: /y\n';
    expect(entscheidungen(text, 'ExampleBot', RFC9309, ['/x', '/y'])).toEqual({ '/x': false, '/y': false });
    expect(entscheidungen(text, 'ExampleBot', ALT, ['/x', '/y'])).toEqual({ '/x': false, '/y': true });
  });

  it('lets the longest pattern win under RFC 9309 and allow win a tie, the older reading the first rule', () => {
    const text =
      'User-agent: *\nDisallow: /\nAllow: /blog/\nDisallow: /blog/intern\nAllow: /gleich\nDisallow: /gleich\n';
    const pfade = ['/', '/blog/', '/blog/intern/', '/gleich'];
    expect(entscheidungen(text, 'ExampleBot', RFC9309, pfade)).toEqual({
      '/': false,
      '/blog/': true,
      '/blog/intern/': false,
      '/gleich': true,
    });
    expect(entscheidungen(text, 'ExampleBot', ALT, pfade)).toEqual(ueberall(false, pfade));
  });

  it.each(LESARTEN)('allows everything without a matching group, rule or value ($name)', (lesart) => {
    expect(erlaubt('', 'ExampleBot', '/', lesart)).toBe(true);
    expect(erlaubt('User-agent: OtherBot\nDisallow: /\n', 'ExampleBot', '/', lesart)).toBe(true);
    expect(erlaubt('User-agent: *\nDisallow:\n', 'ExampleBot', '/', lesart)).toBe(true);
    expect(erlaubt('User-agent: *\nDisallow: /intern/\n', 'ExampleBot', '/blog/', lesart)).toBe(true);
  });

  it('reads "*" as any characters and a final "$" as the end of the path', () => {
    expect(musterPasst('/*.md$', '/blog/artikel.md')).toBe(true);
    expect(musterPasst('/*.md$', '/blog/artikel.mdx')).toBe(false);
    expect(musterPasst('/blog', '/blog/')).toBe(true);
    expect(musterPasst('/blog/', '/blog')).toBe(false);
    expect(musterPasst('', '/')).toBe(false);
  });

  it('skips comments and keeps sitemaps, rules outside a group and unknown lines apart', () => {
    const text =
      'Disallow: /frueh\n# Kommentar\nUser-agent: * # alle\nAllow: / # alles\nSitemap: https://a.test/s.xml\nDissallow: /\n';
    const robots = parseRobots(text);
    expect(robots.gruppen.map((g) => g.agents)).toEqual([['*']]);
    expect(robots.gruppen[0].regeln).toEqual([{ art: 'allow', muster: '/', zeile: 4 }]);
    expect(robots.sitemaps).toEqual(['https://a.test/s.xml']);
    expect(robots.verwaist).toEqual([1]);
    expect(robots.unbekannt).toEqual(['Dissallow: /']);
  });

  it('ends a record only at a blank line in the older reading', () => {
    const text = 'User-agent: ExampleBot\nDisallow: /\nUser-agent: *\nAllow: /\n';
    expect(parseRobots(text, ALT).gruppen.map((g) => g.agents)).toEqual([['ExampleBot', '*']]);
    expect(erlaubt(text, 'OtherBot', '/', RFC9309)).toBe(true);
    expect(erlaubt(text, 'OtherBot', '/', ALT)).toBe(false);
    const getrennt = 'User-agent: ExampleBot\nDisallow: /\n\nUser-agent: *\nAllow: /\n';
    expect(parseRobots(getrennt, ALT).gruppen.map((g) => g.agents)).toEqual([['ExampleBot'], ['*']]);
    expect(erlaubt(getrennt, 'OtherBot', '/', ALT)).toBe(true);
  });

  it('matches a value as part of the crawler name in the older reading only', () => {
    const text = 'User-agent: Claude\nDisallow: /\n';
    expect(erlaubt(text, 'Claude-User', '/', RFC9309)).toBe(true);
    expect(erlaubt(text, 'Claude-User', '/', ALT)).toBe(false);
    expect(gruppenFuer(parseRobots(text, ALT), 'Claude-User', ALT)).toHaveLength(1);
  });
});

const antwort = await GET({} as Parameters<typeof GET>[0]);
const TEXT = await antwort.text();
const SITEMAP = `${SITE_URL}${BASE_PATH}sitemap-index.xml`;
const ALLE_ERLAUBTEN = [...ERLAUBTE_CRAWLER, ...WEITERE_CRAWLER];
/** Further paths: files, an article and its Markdown version, deep English pages. */
const WEITERE_PFADE = ['/llms.txt', '/sitemap-index.xml', '/blog/feuerstahl-worauf-achten.md', '/en/privacy/', '/x'];

describe('robots.txt (operator decision of 2026-12-01)', () => {
  it('is served as UTF-8 plain text with LF line endings and a final newline', () => {
    expect(antwort.headers.get('content-type')).toBe('text/plain; charset=utf-8');
    expect(TEXT.length).toBeGreaterThan(0);
    expect(TEXT.startsWith('﻿')).toBe(false);
    expect(TEXT).not.toContain('\r');
    expect(TEXT.endsWith('\n')).toBe(true);
  });

  describe.each(LESARTEN)('read by $name', (lesart) => {
    it.each(KI_TRAINING_CRAWLER)('blocks %s on /, /blog/ and /en/', (crawler) => {
      expect(entscheidungen(TEXT, crawler, lesart)).toEqual(ueberall(false));
    });

    it.each(ALLE_ERLAUBTEN)('allows %s on /, /blog/ and /en/', (crawler) => {
      expect(entscheidungen(TEXT, crawler, lesart)).toEqual(ueberall(true));
    });

    it('decides the same for every spelling of a token (lower and upper case)', () => {
      for (const token of KI_TRAINING_CRAWLER)
        for (const crawler of schreibweisen(token))
          expect(entscheidungen(TEXT, crawler, lesart), crawler).toEqual(ueberall(false));
      for (const token of ALLE_ERLAUBTEN)
        for (const crawler of schreibweisen(token))
          expect(entscheidungen(TEXT, crawler, lesart), crawler).toEqual(ueberall(true));
    });

    it('blocks the training crawlers on further paths too and allows them to all others', () => {
      for (const crawler of KI_TRAINING_CRAWLER)
        expect(entscheidungen(TEXT, crawler, lesart, WEITERE_PFADE), crawler).toEqual(ueberall(false, WEITERE_PFADE));
      for (const crawler of ALLE_ERLAUBTEN)
        expect(entscheidungen(TEXT, crawler, lesart, WEITERE_PFADE), crawler).toEqual(ueberall(true, WEITERE_PFADE));
    });
  });

  it("names exactly the six training tokens, each once and in the providers' spelling", () => {
    const benannt = alleAgents(parseRobots(TEXT)).filter((a) => a !== '*');
    expect([...benannt].sort()).toEqual([...KI_TRAINING_CRAWLER].sort());
  });

  it('blocks the training crawlers completely: their groups disallow "/" and allow nothing', () => {
    const robots = parseRobots(TEXT);
    for (const crawler of KI_TRAINING_CRAWLER) {
      const regeln = gruppenFuer(robots, crawler).flatMap((g) => g.regeln);
      expect(
        regeln.map((r) => `${r.art}: ${r.muster}`),
        crawler,
      ).toEqual(['disallow: /']);
      expect(
        gruppenFuer(robots, crawler).some((g) => g.agents.includes('*')),
        crawler,
      ).toBe(false);
    }
  });

  it('has no duplicate, empty or unreadable group and no stray line', () => {
    const robots = parseRobots(TEXT);
    expect(robots.gruppen.length).toBeGreaterThan(0);
    for (const g of robots.gruppen) {
      expect(g.agents.length, `Gruppe ab Zeile ${g.zeile}`).toBeGreaterThan(0);
      expect(g.agents, `Gruppe ab Zeile ${g.zeile}`).not.toContain('');
      expect(g.regeln.length, `Gruppe ab Zeile ${g.zeile} ohne Regel`).toBeGreaterThan(0);
    }
    const tokens = alleAgents(robots).map((a) => a.toLowerCase());
    expect(
      tokens.filter((t, i) => tokens.indexOf(t) !== i),
      'doppelte User-agent-Werte',
    ).toEqual([]);
    expect(robots.verwaist, 'Regeln außerhalb einer Gruppe (Zeilen)').toEqual([]);
    expect(robots.unbekannt, 'unbekannte Zeilen').toEqual([]);
  });

  it('has exactly one group "*", on its own, and it blocks nothing', () => {
    const allgemein = parseRobots(TEXT).gruppen.filter((g) => g.agents.includes('*'));
    expect(allgemein).toHaveLength(1);
    expect(allgemein[0].agents).toEqual(['*']);
    expect(allgemein[0].regeln.filter((r) => r.art === 'disallow' && r.muster !== '')).toEqual([]);
    for (const lesart of LESARTEN)
      expect(entscheidungen(TEXT, 'Irgendein-Neuer-Bot', lesart, [...PFADE, ...WEITERE_PFADE]), lesart.name).toEqual(
        ueberall(true, [...PFADE, ...WEITERE_PFADE]),
      );
  });

  it('separates the groups by blank lines and has none inside a group, so both readings see the same groups', () => {
    expect(gruppen(parseRobots(TEXT, ALT))).toEqual(gruppen(parseRobots(TEXT, RFC9309)));
  });

  it('has exactly one sitemap line, the absolute address <SITE_URL>/sitemap-index.xml', () => {
    expect(TEXT.match(/^\s*sitemap\s*:/gim) ?? []).toHaveLength(1);
    const [sitemap] = parseRobots(TEXT).sitemaps;
    expect(URL.canParse(sitemap), sitemap).toBe(true);
    expect(new URL(sitemap).protocol).toMatch(/^https?:$/);
    expect(sitemap).toBe(SITEMAP);
    if (process.env.SITE_URL === undefined && process.env.BASE_PATH === undefined)
      expect(sitemap).toBe('https://www.example.org/sitemap-index.xml');
  });

  it('robotsTxt() writes the given sitemap address once and keeps the groups', () => {
    const andere = 'https://www.seite.test/unter/sitemap-index.xml';
    const text = robotsTxt(andere);
    expect(parseRobots(text).sitemaps).toEqual([andere]);
    expect(text.match(/^\s*sitemap\s*:/gim) ?? []).toHaveLength(1);
    expect(gruppen(parseRobots(text))).toEqual(gruppen(parseRobots(TEXT)));
  });
});
