// Operator decision: no clickable e-mail anywhere on the site (makes harvesting harder), but the
// operator address from SITE.betreiber stays readable as plain text on Kontakt, Impressum and
// Datenschutz. It belongs in no structured or machine-read place (JSON-LD, meta tags, llms.txt,
// sitemaps). Markdown turns a bare address into a mailto link on its own; only those links are
// unwrapped, every other link in the Markdown texts stays a link.
//
// The address is read from src/site.ts on purpose: it is real personal data and is not copied into
// the tests. While it is a placeholder, the address checks are skipped and the mailto checks still
// run; the placeholder hint on the contact page is covered in tests/unit/email.test.ts.
// Masking: the failure messages of these tests replace the operator address with
// <SITE.betreiber.email>, and the address checks hand only booleans, counts and masked strings to
// expect(), so Playwright's matcher output does not repeat it either. Traces and screenshots of a
// failed run still show the pages themselves (which are public).
import { readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import { istPlatzhalter, SITE } from '../../src/site';
import { htmlSeiten, pfad, test, type Abruf, type Crawl } from './crawl';

const regexText = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// --- Patterns (pure functions, checked with synthetic data in the first test) ---------

/** An e-mail address in running text. */
const EMAIL_MUSTER = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;

/** The address, also with the @ written as an entity or percent-encoded. */
function adresseKodiert(adresse: string): RegExp {
  const [lokal, domain] = adresse.split('@');
  return new RegExp(`${regexText(lokal)}(?:@|&#0*64;|&#x0*40;|&commat;|%40)${regexText(domain)}`, 'gi');
}

/** The exact address as a whole: not part of a longer address (a trailing sentence dot is fine). */
function adresseGenau(adresse: string): RegExp {
  return new RegExp(`(?<![\\w.+-])${regexText(adresse)}(?![\\w-]|\\.\\w)`);
}

/** Edit distance (Levenshtein). */
function abstand(a: string, b: string): number {
  const d = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = d[0];
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const oben = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = oben;
    }
  }
  return d[b.length];
}

/**
 * A different address that looks like a stale or mistyped copy of the operator address: same local
 * part, same domain, or at most three characters apart. Unrelated addresses (supervisory authority,
 * hoster) are fine.
 */
function verwechselbar(a: string, adresse: string): boolean {
  if (a === adresse) return false;
  const [l1, d1] = a.toLowerCase().split('@');
  const [l2, d2] = adresse.toLowerCase().split('@');
  return l1 === l2 || d1 === d2 || abstand(a.toLowerCase(), adresse.toLowerCase()) <= 3;
}

const ENTITAETEN: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  colon: ':',
  commat: '@',
  sol: '/',
  tab: '\t',
  newline: '\n',
};

/** A link attribute value as the browser uses it: entities decoded, tabs and newlines removed, trimmed. */
function linkWert(roh: string): string {
  return roh
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);?/gi, (m, e: string) => {
      if (e[0] !== '#') return ENTITAETEN[e.toLowerCase()] ?? m;
      const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    })
    .replace(/[\t\n\r]/g, '')
    .replace(/^[\u0000- ]+|[\u0000- ]+$/g, '');
}

/** Markdown without fenced code blocks, inline code and HTML comments (no links in there). */
const ohneCode = (md: string) =>
  md
    .replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, ' ')
    .replace(/(`+)[\s\S]*?\1/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');

/** A start tag with its attribute part (quoted values may contain ">"). */
const TAG = /<([a-z][a-z0-9:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/gi;
/** One attribute in the attribute part of a tag, with any quoting (quoted values are consumed whole). */
const ATTRIBUT = /([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
const LINK_ATTRIBUTE = /^(?:href|xlink:href|action|formaction|src|data)$/i;

/** Values of link attributes in the tags of an HTML, SVG, XML or Markdown text (not in comments, scripts, styles). */
function linkAttribute(text: string): string[] {
  const ohne = text.replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ');
  const werte: string[] = [];
  for (const tag of ohne.matchAll(TAG)) {
    for (const a of tag[2].matchAll(ATTRIBUT)) {
      const wert = a[2] ?? a[3] ?? a[4];
      if (wert !== undefined && LINK_ATTRIBUTE.test(a[1])) werte.push(wert);
    }
  }
  return werte;
}

/**
 * mailto targets in link contexts of a delivered text: link attributes in tags and sitemap <loc>
 * in HTML/SVG/XML; in Markdown/plain text additionally every Markdown link (see markdownZiele),
 * code excluded. Prose, code examples and scripts that merely mention "mailto:" do not count.
 */
function mailtoZiele(text: string, markdown: boolean): string[] {
  const quelle = markdown ? ohneCode(text) : text;
  const werte = linkAttribute(quelle);
  for (const m of quelle.matchAll(/<loc>([^<]*)<\/loc>/gi)) werte.push(m[1]);
  if (markdown) werte.push(...markdownZiele(quelle, false));
  return werte.filter((w) => /^mailto:/i.test(linkWert(w)));
}

/**
 * Link targets of a Markdown text, once per link: inline links (also with title), reference links
 * (full, collapsed, shortcut), autolinks and, with `nackteUrls`, bare web addresses (GFM autolinks).
 * Images, code blocks, inline code and HTML comments do not count.
 * Not covered: links in raw HTML blocks, "www." autolinks without scheme.
 */
function markdownZiele(md: string, nackteUrls: boolean): string[] {
  const ziele: string[] = [];
  let rest = ohneCode(md);
  const definitionen = new Map<string, string>();
  const label = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();
  rest = rest.replace(/^ {0,3}\[([^\]]+)\]:\s*<?([^\s>]+)>?.*$/gm, (_, l: string, ziel: string) => {
    if (!definitionen.has(label(l))) definitionen.set(label(l), ziel);
    return ' ';
  });
  const text = String.raw`(?:[^\[\]\\]|\\.|\[[^\]]*\])*`;
  rest = rest.replace(
    new RegExp(String.raw`(!?)\[${text}\]\(\s*<?([^)\s>]*)>?(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)`, 'g'),
    (_, bild: string, ziel: string) => {
      if (!bild) ziele.push(ziel);
      return ' ';
    },
  );
  rest = rest.replace(/(!?)\[((?:[^[\]\\]|\\.)*)\]\[([^\]]*)\]/g, (ganz, bild: string, t: string, l: string) => {
    const ziel = definitionen.get(label(l || t));
    if (ziel === undefined) return ganz;
    if (!bild) ziele.push(ziel);
    return ' ';
  });
  rest = rest.replace(/(!?)\[((?:[^[\]\\]|\\.)+)\](?![([:])/g, (ganz, bild: string, t: string) => {
    const ziel = definitionen.get(label(t));
    if (ziel === undefined) return ganz;
    if (!bild) ziele.push(ziel);
    return ' ';
  });
  rest = rest.replace(/<([a-z][a-z0-9+.-]*:[^\s<>]*)>/gi, (_, ziel: string) => {
    ziele.push(ziel);
    return ' ';
  });
  if (nackteUrls) {
    for (const m of rest.matchAll(/https?:\/\/[^\s<>()[\]"']+/g)) ziele.push(m[0].replace(/[.,;:!?]+$/, ''));
  }
  return ziele;
}

// --- Operator address -----------------------------------------------------------------

const EMAIL: string = SITE.betreiber.email;
/** False while src/site.ts holds a placeholder (or anything that is not an address). */
const ADRESSE_GESETZT = !istPlatzhalter(EMAIL) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(EMAIL);
const OHNE_ADRESSE =
  'Keine Betreiber-Adresse in src/site.ts (Platzhalter); den Hinweis prüft tests/unit/email.test.ts.';
const ADRESSE_KODIERT = ADRESSE_GESETZT ? adresseKodiert(EMAIL) : null;
const ADRESSE_GENAU = ADRESSE_GESETZT ? adresseGenau(EMAIL) : null;
const MASKE = '<SITE.betreiber.email>';

/** The operator address masked (also when encoded); unchanged while there is no address. */
const maskiert = (text: string) =>
  ADRESSE_KODIERT ? text.replace(new RegExp(ADRESSE_KODIERT.source, 'gi'), MASKE) : text;

/** Pages that must show the address. */
const SEITEN_MIT_ADRESSE = ['kontakt/', 'impressum/', 'datenschutz/'];
/** Pages rendered from Markdown through Ueberschriften.astro without an article list. */
const MARKDOWN_SEITEN: [string, string][] = [
  ['impressum/', 'impressum.md'],
  ['datenschutz/', 'datenschutz.md'],
  ['testmethode/', 'testmethodik.md'],
];

/** Responses searched for mailto: pages, Markdown, plain text, XML and SVG (no scripts or styles). */
const durchsuchbar = (a: Abruf) =>
  a.text !== null &&
  (/^(text\/(html|markdown|plain|xml)|application\/xml|image\/svg\+xml)/.test(a.typ) ||
    /\.(md|txt|xml|svg)$/.test(pfad(a.url)));
const istMarkdown = (a: Abruf) => !a.typ.startsWith('text/html') && !/xml|svg/.test(a.typ);

/** Every link target in the live page, also ones added by scripts. */
async function linkZiele(page: Page): Promise<string[]> {
  return page
    .locator('[href], [action], [formaction]')
    .evaluateAll((els) =>
      els.map((el) => el.getAttribute('href') ?? el.getAttribute('action') ?? el.getAttribute('formaction') ?? ''),
    );
}

/** Configured site origin (absolute links in sitemaps and Markdown versions) and test server origin. */
function origins(crawl: Crawl): { konfiguriert: string; testServer: string } {
  const index = crawl.abrufe.find((a) => pfad(a.url) === '/sitemap-index.xml')?.text ?? '';
  return {
    konfiguriert: new URL(index.match(/<loc>([^<]+)<\/loc>/)?.[1] ?? crawl.start).origin,
    testServer: new URL(crawl.start).origin,
  };
}

/**
 * Compares the link targets of a Markdown text with the links in <main>: every target must be a link
 * at least as often as it occurs in the Markdown. Link texts are not compared (typographic
 * replacements change them). Returns the shortfalls.
 */
async function fehlendeLinks(page: Page, ziele: string[], seitenUrl: string, o: ReturnType<typeof origins>) {
  const imBrowser = (ziel: string) => {
    const u = new URL(ziel, seitenUrl);
    return u.origin === o.konfiguriert ? new URL(u.pathname + u.search + u.hash, o.testServer).href : u.href;
  };
  const soll = new Map<string, number>();
  for (const z of ziele.filter((z) => !/^mailto:/i.test(z))) soll.set(imBrowser(z), (soll.get(imBrowser(z)) ?? 0) + 1);
  const hrefs = await page.locator('main a[href]').evaluateAll((els) => els.map((a) => (a as HTMLAnchorElement).href));
  const fehlend: string[] = [];
  for (const [ziel, anzahl] of soll) {
    const vorhanden = hrefs.filter((h) => h === ziel).length;
    if (vorhanden < anzahl) fehlend.push(`${ziel} (${anzahl}× im Markdown, ${vorhanden}× als Link)`);
  }
  return { fehlend, anzahl: soll.size };
}

test.describe('E-Mail ohne Link', () => {
  test('the patterns work (synthetic data)', () => {
    const a = 'post@example.invalid';
    for (const at of ['@', '&#64;', '&#064;', '&#x40;', '&commat;', '%40'])
      expect(`"post${at}example.invalid"`.match(adresseKodiert(a))?.length, at).toBe(1);
    expect(a.toUpperCase().match(adresseKodiert(a))?.length).toBe(1);
    expect(adresseGenau(a).test(`E-Mail an ${a}.`)).toBe(true);
    expect(adresseGenau(a).test(`E-Mail: ${a}`)).toBe(true);
    for (const s of [`x${a}`, `${a}x`, `${a}.com`]) expect(adresseGenau(a).test(s), s).toBe(false);

    for (const s of [
      `x${a}`,
      'post@example.org',
      'kontakt@example.invalid',
      'Post@example.invalid',
      'posst@exampel.invalid',
    ])
      expect(verwechselbar(s, a), s).toBe(true);
    for (const s of [a, 'poststelle@lda.bayern.de', 'privacy@hostinger.com'])
      expect(verwechselbar(s, a), s).toBe(false);

    const html = [
      '<a href="mailto:a@b.de">1</a>',
      "<a href='MAILTO:a@b.de'>2</a>",
      '<a href=mailto:a@b.de>3</a>',
      '<a href = "mailto:a@b.de">4</a>',
      '<a title="a>b" href="&#109;ailto:a@b.de">5</a>',
      '<a href="mailto&colon;a@b.de">6</a>',
      '<a href=" mail&#9;to:a@b.de">7</a>',
      '<form action="mailto:a@b.de"></form>',
      '<url><loc>mailto:a@b.de</loc></url>',
    ];
    for (const h of html) expect(mailtoZiele(h, false).length, h).toBe(1);
    for (const h of [
      '<p>Schreib nie mailto:a@b.de in den Text</p>',
      '<code>&lt;a href="mailto:x"&gt;</code>',
      '<a title="mailto:x" href="https://www.example.org/">x</a>',
      '<a href="https://www.example.org/?q=mailto:x">x</a>',
      '<a title="x href=mailto:y" href="https://www.example.org/">x</a>',
      '<!-- <a href="mailto:x">x</a> -->',
      '<script>var s = \'<a href="mailto:x">\';</script>',
    ])
      expect(mailtoZiele(h, false), h).toEqual([]);
    for (const m of ['[x](mailto:a@b.de)', '[x]( <mailto:a@b.de> )', '<mailto:a@b.de>', '[x][r]\n[r]: mailto:a@b.de'])
      expect(mailtoZiele(m, true).length, m).toBe(1);
    for (const m of [
      'Ein Text über mailto: und a@b.de',
      '`[x](mailto:a@b.de)`',
      '```\n<a href="mailto:a@b.de">x</a>\n```',
    ])
      expect(mailtoZiele(m, true), m).toEqual([]);

    const md = [
      'Siehe [Quelle **fett**](https://a.example/x "Titel") und [Ref][r1], [Kurz][], [r2] sowie <https://c.example/>.',
      'Bild ![alt](https://bild.example/b.png) zählt nicht, `[code](https://code.example/)` auch nicht.',
      'Verlinktes Bild [![alt](https://bild.example/c.png)](https://d.example/) und [Anker](#rechner).',
      'Nackt: https://nackt.example/pfad. [nicht definiert] bleibt Text.',
      '```',
      '[im Codeblock](https://code.example/block)',
      '```',
      '[r1]: https://b.example/ref "Titel"',
      '[kurz]: <https://kurz.example/>',
      '[R2]: ../relativ/',
    ].join('\n');
    const erwartet = [
      'https://a.example/x',
      'https://d.example/',
      '#rechner',
      'https://b.example/ref',
      'https://kurz.example/',
      '../relativ/',
      'https://c.example/',
    ];
    expect(markdownZiele(md, false).sort()).toEqual([...erwartet].sort());
    expect(markdownZiele(md, true).sort()).toEqual([...erwartet, 'https://nackt.example/pfad'].sort());
  });

  test('no mailto link target in the delivered pages, Markdown versions, llms.txt or sitemaps', async ({ crawl }) => {
    // the crawl must cover every kind of output, or the search below would prove nothing
    const pfade = crawl.abrufe.filter(durchsuchbar).map((a) => pfad(a.url));
    for (const seite of SEITEN_MIT_ADRESSE) expect(pfade, seite).toContain(`/${seite}`);
    expect(pfade.filter((p) => p.endsWith('.md')).length, 'Markdown-Fassungen').toBeGreaterThan(0);
    expect(pfade, 'llms.txt').toContain('/llms.txt');
    expect(pfade, 'Sitemap-Index').toContain('/sitemap-index.xml');
    expect(pfade.filter((p) => /\/sitemap-\d+\.xml$/.test(p)).length, 'Sitemaps').toBeGreaterThan(0);

    const funde: string[] = [];
    for (const a of crawl.abrufe.filter(durchsuchbar)) {
      for (const ziel of mailtoZiele(a.text!, istMarkdown(a))) funde.push(`${pfad(a.url)}: ${maskiert(ziel)}`);
    }
    expect(funde).toEqual([]);
  });

  test('no page has a mailto link in the browser, also none added by a script', async ({ page, crawl }) => {
    test.setTimeout(120_000);
    for (const seite of htmlSeiten(crawl)) {
      await page.goto(seite.url);
      const mailto = (await linkZiele(page)).filter((ziel) => /^mailto:/i.test(linkWert(ziel)));
      expect(mailto.map(maskiert), pfad(seite.url)).toEqual([]);
    }
  });

  for (const seite of SEITEN_MIT_ADRESSE) {
    test(`${seite} shows the operator address as visible plain text, not as a link`, async ({ page }) => {
      test.skip(!ADRESSE_GESETZT, OHNE_ADRESSE);
      await page.goto(seite);
      // innermost elements of <main> whose text contains the address; marked so the locators below
      // do not need the address itself
      const treffer = await page.locator('main').evaluate(
        (main, [quelle, flags]) => {
          const re = new RegExp(quelle, flags);
          const kandidaten = [...main.querySelectorAll('*')].filter((el) => re.test(el.textContent ?? ''));
          const innerste = kandidaten.filter((el) => ![...el.children].some((k) => re.test(k.textContent ?? '')));
          const klickbar = 'a, button, [role="link"], [role="button"]';
          return innerste.map((el, i) => {
            el.setAttribute('data-test-adresse', String(i));
            const kopie = el.cloneNode(true) as HTMLElement;
            kopie.querySelectorAll(klickbar).forEach((x) => x.remove());
            return { inLink: el.closest(klickbar) !== null, ohneLinks: re.test(kopie.textContent ?? '') };
          });
        },
        [ADRESSE_GENAU!.source, ADRESSE_GENAU!.flags],
      );
      expect(treffer.length, 'Stellen mit der Adresse im Hauptinhalt').toBeGreaterThan(0);
      for (const [i, t] of treffer.entries()) {
        await expect(page.locator(`[data-test-adresse="${i}"]`), `Stelle ${i + 1} sichtbar`).toBeVisible();
        expect(t.inLink, `Stelle ${i + 1} steht in einem Link oder Button`).toBe(false);
        // other links in the same paragraph (e.g. a source) are fine, the address itself is not one
        expect(t.ohneLinks, `Stelle ${i + 1}: Adresse auch ohne die Links im Element lesbar`).toBe(true);
      }
      // nowhere on the page (header, footer included) is the address a link, button or link target
      const klickbareMitAdresse = await page
        .locator('a, button, [role="link"], [role="button"]')
        .evaluateAll((els, email) => els.filter((el) => (el.textContent ?? '').includes(email)).length, EMAIL);
      expect(klickbareMitAdresse, 'Links oder Buttons mit der Adresse als Text').toBe(0);
      const ziele = (await linkZiele(page)).filter(
        (ziel) => new RegExp(ADRESSE_KODIERT!.source, 'i').test(linkWert(ziel)) || /^mailto:/i.test(linkWert(ziel)),
      );
      expect(ziele.map(maskiert), 'Linkziele mit der Adresse oder mailto').toEqual([]);
    });
  }

  test('the operator address is shown consistently: no mistyped or stale copy next to it', async ({ page }) => {
    // Impressum and Datenschutz write the address into their Markdown texts instead of reading it from
    // src/site.ts. Other addresses (authority, hoster) are allowed; only a copy that looks like the
    // operator address but differs fails (see verwechselbar).
    test.skip(!ADRESSE_GESETZT, OHNE_ADRESSE);
    const abweichend: string[] = [];
    for (const seite of SEITEN_MIT_ADRESSE) {
      await page.goto(seite);
      const gefunden: string[] = (await page.locator('main').innerText()).match(EMAIL_MUSTER) ?? [];
      expect(gefunden.includes(EMAIL), `${seite}: Betreiber-Adresse vorhanden`).toBe(true);
      for (const a of gefunden) if (verwechselbar(a, EMAIL)) abweichend.push(`${seite}: ${maskiert(a)}`);
    }
    expect(abweichend, 'Abweichende Kopien der Betreiber-Adresse').toEqual([]);
  });

  test('the address appears in no JSON-LD, meta tag, title, llms.txt, robots.txt or sitemap', async ({ crawl }) => {
    test.skip(!ADRESSE_GESETZT, OHNE_ADRESSE);
    const funde: string[] = [];
    let ldBloecke = 0;
    let metaTags = 0;
    const suche = (wo: string, roh: string) => {
      const text = maskiert(roh);
      for (const m of text.matchAll(new RegExp(regexText(MASKE), 'g')))
        funde.push(`${wo}: …${text.slice(Math.max(0, m.index - 40), m.index + 60).replace(/\s+/g, ' ')}…`);
    };
    for (const seite of htmlSeiten(crawl)) {
      const html = seite.text ?? '';
      const ort = pfad(seite.url);
      for (const m of html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
        ldBloecke += 1;
        suche(`${ort} JSON-LD`, m[1]);
        suche(`${ort} JSON-LD (dekodiert)`, JSON.stringify(JSON.parse(m[1])));
      }
      for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
        metaTags += 1;
        suche(`${ort} meta`, m[0]);
      }
      suche(`${ort} head`, html.match(/<head\b[\s\S]*?<\/head>/i)?.[0] ?? '');
    }
    const maschinell = crawl.abrufe.filter((a) => /\/(llms\.txt|robots\.txt|sitemap[^/]*\.xml)$/.test(pfad(a.url)));
    expect(maschinell.map((a) => pfad(a.url))).toEqual(
      expect.arrayContaining(['/llms.txt', '/robots.txt', '/sitemap-index.xml']),
    );
    for (const a of maschinell) suche(pfad(a.url), a.text ?? '');

    expect(ldBloecke, 'JSON-LD-Blöcke geprüft').toBeGreaterThan(0);
    expect(metaTags, 'Meta-Tags geprüft').toBeGreaterThan(0);
    expect(funde).toEqual([]);
  });

  for (const [seite, datei] of MARKDOWN_SEITEN) {
    test(`${seite}: the other Markdown links (${datei}) are still links`, async ({ page, baseURL, crawl }) => {
      const md = readFileSync(new URL(`../../src/texte/${datei}`, import.meta.url), 'utf8');
      await page.goto(seite);
      const seitenUrl = new URL(seite, baseURL!.replace(/\/?$/, '/')).href;
      const { fehlend, anzahl } = await fehlendeLinks(page, markdownZiele(md, true), seitenUrl, origins(crawl));
      expect(anzahl, `Linkziele in ${datei}`).toBeGreaterThan(0);
      expect(fehlend, 'Linkziele aus dem Markdown ohne <a> auf der Seite').toEqual([]);
    });
  }

  test('links from the Markdown versions of the articles are still links on the article pages', async ({
    page,
    crawl,
  }) => {
    test.setTimeout(60_000);
    const fassungen = crawl.abrufe.filter((a) => a.status === 200 && pfad(a.url).endsWith('.md'));
    expect(fassungen.length).toBeGreaterThan(0);
    const o = origins(crawl);
    for (const md of fassungen) {
      await test.step(pfad(md.url), async () => {
        const seite = md.url.replace(/\.md$/, '/');
        await page.goto(seite);
        // no bare addresses: the Markdown version names the original page as text, not as a link
        const { fehlend, anzahl } = await fehlendeLinks(page, markdownZiele(md.text ?? '', false), seite, o);
        expect(anzahl).toBeGreaterThan(0);
        // Where the page has the cord calculator, the Markdown version links to it: the page has the calculator itself,
        // and a link to it only in the button under the title, where the article has one (Sprungknoepfe.astro, since
        // 30 December 2026; the buttons are not in the Markdown version).
        const rechner = (await page.locator('main [data-rechner] #rechner-schnur').count()) === 1;
        const knopf = (await page.locator('main .artikel-kopf .sprungknoepfe a[href="#rechner-schnur"]').count()) > 0;
        const erlaubt = rechner && !knopf ? [`${seite}#rechner-schnur (1× im Markdown, 0× als Link)`] : [];
        expect(fehlend, 'Linkziele aus der Markdown-Fassung ohne Link auf der Seite').toEqual(erlaubt);
      });
    }
  });
});
