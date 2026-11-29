// Operator decision: no clickable e-mail anywhere on the site (makes harvesting harder), but the
// operator address from SITE.betreiber stays readable as plain text on Kontakt, Impressum and
// Datenschutz. It belongs in no structured or machine-read place (JSON-LD, meta tags, llms.txt,
// sitemaps). Markdown turns a bare address into a mailto link on its own; only those links are
// unwrapped, every other link in the Markdown texts stays a link.
// The address is read from src/site.ts on purpose: it is real personal data and is not copied into
// the tests. The placeholder case (hint instead of address) is covered in tests/unit/email.test.ts.
import { readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import { istPlatzhalter, SITE } from '../../src/site';
import { htmlSeiten, pfad, test } from './crawl';

const EMAIL = SITE.betreiber.email;
const regexText = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const [lokal, domain] = EMAIL.split('@');

/** "mailto:", also with the colon written as an entity or percent-encoded (a browser decodes it in href). */
const MAILTO = /mailto(?::|&#0*58;|&#x0*3a;|&colon;|%3a)/gi;
/** The operator address, also with the @ written as an entity or percent-encoded. */
const ADRESSE_KODIERT = new RegExp(`${regexText(lokal)}(?:@|&#0*64;|&#x0*40;|&commat;|%40)${regexText(domain)}`, 'gi');
/** Same as ADRESSE_KODIERT, without the global flag (no lastIndex state between tests). */
const enthaeltAdresse = (s: string) => new RegExp(ADRESSE_KODIERT.source, 'i').test(s);
/** The exact address as a whole: not part of a longer address (a trailing sentence dot is fine). */
const ADRESSE_GENAU = new RegExp(`(?<![\\w.+-])${regexText(EMAIL)}(?![\\w-]|\\.\\w)`);

/** Pages that must show the address, with the Markdown text they are built from (null: no Markdown). */
const SEITEN_MIT_ADRESSE: [string, string | null][] = [
  ['kontakt/', null],
  ['impressum/', 'impressum.md'],
  ['datenschutz/', 'datenschutz.md'],
];
/** Pages rendered from Markdown through Ueberschriften.astro without an article list. */
const MARKDOWN_SEITEN: [string, string][] = [
  ['impressum/', 'impressum.md'],
  ['datenschutz/', 'datenschutz.md'],
  ['vergleichstest/', 'testmethodik.md'],
];

/** The operator address masked in failure messages (it is personal data, CI logs are kept). */
const maskiert = (text: string) => text.replace(new RegExp(ADRESSE_KODIERT.source, 'gi'), '<SITE.betreiber.email>');
const ausschnitt = (text: string, index: number) =>
  `…${maskiert(text.slice(Math.max(0, index - 40), index + 60)).replace(/\s+/g, ' ')}…`;

/** All [text](target) links of a Markdown source (no images). */
function markdownLinks(datei: string): { text: string; ziel: string }[] {
  const md = readFileSync(new URL(`../../src/texte/${datei}`, import.meta.url), 'utf8');
  return [...md.matchAll(/(?<!!)\[([^\]]+)\]\(\s*([^)\s]+)\s*\)/g)].map((m) => ({ text: m[1], ziel: m[2] }));
}

/** Every element carrying a link target in the live page (also ones added by scripts). */
async function linkZiele(page: Page): Promise<string[]> {
  return page
    .locator('[href], [action], [formaction]')
    .evaluateAll((els) =>
      els.map((el) => el.getAttribute('href') ?? el.getAttribute('action') ?? el.getAttribute('formaction') ?? ''),
    );
}

test.describe('E-Mail ohne Link', () => {
  test('the patterns find mailto and the address also when encoded, but not longer addresses', () => {
    const mailto = (s: string) => s.match(MAILTO) ?? [];
    for (const s of [
      'href="mailto:a@b.de"',
      'MAILTO:a',
      'mailto&#58;a',
      'mailto&#x3A;a',
      'mailto%3Aa',
      'mailto&colon;a',
    ])
      expect(mailto(s), s).toHaveLength(1);
    expect(mailto('Schreib uns eine Mail')).toEqual([]);

    const kodiert = (s: string) => s.match(ADRESSE_KODIERT) ?? [];
    for (const at of ['@', '&#64;', '&#064;', '&#x40;', '&commat;', '%40'])
      expect(kodiert(`"${lokal}${at}${domain}"`), at).toHaveLength(1);
    expect(kodiert(EMAIL.toUpperCase())).toHaveLength(1);

    expect(`E-Mail an ${EMAIL}.`).toMatch(ADRESSE_GENAU);
    expect(`E-Mail: ${EMAIL}`).toMatch(ADRESSE_GENAU);
    expect(`x${EMAIL}`).not.toMatch(ADRESSE_GENAU);
    expect(`${EMAIL}x`).not.toMatch(ADRESSE_GENAU);
    expect(`${EMAIL}.com`).not.toMatch(ADRESSE_GENAU);
  });

  test('no mailto anywhere in the delivered output: pages, Markdown, llms.txt, sitemaps, scripts', async ({
    crawl,
  }) => {
    // the crawl must cover every kind of output, or the search below would prove nothing
    const pfade = crawl.abrufe.filter((a) => a.text !== null).map((a) => pfad(a.url));
    for (const seite of SEITEN_MIT_ADRESSE) expect(pfade, seite[0]).toContain(`/${seite[0]}`);
    expect(pfade.filter((p) => p.endsWith('.md')).length, 'Markdown-Fassungen').toBeGreaterThan(0);
    expect(pfade, 'llms.txt').toContain('/llms.txt');
    expect(pfade, 'Sitemap-Index').toContain('/sitemap-index.xml');
    expect(pfade.filter((p) => /\/sitemap-\d+\.xml$/.test(p)).length, 'Sitemaps').toBeGreaterThan(0);
    expect(pfade.filter((p) => /\.m?js$/.test(p)).length, 'Skripte').toBeGreaterThan(0);

    const funde: string[] = [];
    for (const a of crawl.abrufe) {
      const text = maskiert(a.text ?? '');
      for (const m of text.matchAll(MAILTO)) funde.push(`${pfad(a.url)}: ${ausschnitt(text, m.index)}`);
    }
    expect(funde).toEqual([]);
  });

  test('no page has a mailto link in the browser, also none added by a script', async ({ page, crawl }) => {
    test.setTimeout(120_000);
    for (const seite of htmlSeiten(crawl)) {
      await page.goto(seite.url);
      const mailto = (await linkZiele(page)).filter((ziel) => /^\s*mailto:/i.test(ziel));
      expect(mailto, pfad(seite.url)).toEqual([]);
    }
  });

  for (const [seite] of SEITEN_MIT_ADRESSE) {
    test(`${seite} shows the operator address as visible plain text, not as a link`, async ({ page }) => {
      test.skip(
        istPlatzhalter(EMAIL),
        'Die Adresse in src/site.ts ist noch ein Platzhalter; den Hinweis prüft tests/unit/email.test.ts.',
      );
      await page.goto(seite);
      const treffer = page.locator('main').getByText(ADRESSE_GENAU);
      expect(await treffer.count(), 'Adresse im Hauptinhalt').toBeGreaterThan(0);
      for (const t of await treffer.all()) {
        await expect(t).toBeVisible();
        // not inside a link or button; other links in the same paragraph (e.g. a source) are fine,
        // but the address must still be there once every link and button is taken out
        expect(await t.evaluate((el) => el.closest('a, button, [role="link"], [role="button"]') === null)).toBe(true);
        const ohneLinks = await t.evaluate((el) => {
          const kopie = el.cloneNode(true) as HTMLElement;
          kopie.querySelectorAll('a, button, [role="link"], [role="button"]').forEach((x) => x.remove());
          return kopie.textContent ?? '';
        });
        expect(ohneLinks).toMatch(ADRESSE_GENAU);
      }
      // nowhere on the page (header, footer included) is the address a link or link target
      await expect(page.locator('a, button, [role="link"]').filter({ hasText: EMAIL })).toHaveCount(0);
      const ziele = (await linkZiele(page)).filter((ziel) => enthaeltAdresse(ziel) || /mailto:/i.test(ziel));
      expect(ziele).toEqual([]);
    });
  }

  test('every e-mail address shown on these pages is exactly the one from SITE.betreiber', async ({ page }) => {
    // Impressum and Datenschutz write the address into their Markdown texts instead of reading it from
    // src/site.ts; a stale or mistyped copy next to a correct one must not go unnoticed.
    test.skip(istPlatzhalter(EMAIL), 'Die Adresse in src/site.ts ist noch ein Platzhalter.');
    const abweichend: string[] = [];
    for (const [seite] of SEITEN_MIT_ADRESSE) {
      await page.goto(seite);
      const text = await page.locator('main').innerText();
      const gefunden = text.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? [];
      expect(gefunden.length, `${seite}: Adressen im Hauptinhalt`).toBeGreaterThan(0);
      for (const a of gefunden) if (a !== EMAIL) abweichend.push(`${seite}: ${maskiert(a)}`);
    }
    expect(abweichend, 'Adressen, die nicht SITE.betreiber.email sind').toEqual([]);
  });

  test('the address appears in no JSON-LD, meta tag, title, llms.txt, robots.txt or sitemap', async ({ crawl }) => {
    const funde: string[] = [];
    let ldBloecke = 0;
    let metaTags = 0;
    const suche = (wo: string, text: string) => {
      for (const m of text.matchAll(ADRESSE_KODIERT)) funde.push(`${wo}: ${ausschnitt(text, m.index)}`);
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
    test(`${seite}: the other Markdown links (${datei}) are still links`, async ({ page, baseURL }) => {
      const links = markdownLinks(datei).filter((l) => !/^mailto:/i.test(l.ziel));
      expect(links.length, `Links in ${datei}`).toBeGreaterThan(0);
      await page.goto(seite);
      const seitenUrl = new URL(seite, baseURL!.replace(/\/?$/, '/')).href;
      const vorhanden = await page
        .locator('main a[href]')
        .evaluateAll((els) => els.map((a) => ({ href: (a as HTMLAnchorElement).href, text: a.textContent ?? '' })));
      const norm = (s: string) => s.replace(/\s+/g, ' ').trim();
      const fehlend = links.filter(
        (l) => !vorhanden.some((v) => v.href === new URL(l.ziel, seitenUrl).href && norm(v.text) === norm(l.text)),
      );
      expect(
        fehlend.map((l) => `[${l.text}](${l.ziel})`),
        'Markdown-Links ohne <a> auf der Seite',
      ).toEqual([]);
    });
  }

  test('links from the Markdown versions of the articles are still links on the article pages', async ({
    page,
    crawl,
  }) => {
    test.setTimeout(60_000);
    const fassungen = crawl.abrufe.filter((a) => a.status === 200 && pfad(a.url).endsWith('.md'));
    expect(fassungen.length).toBeGreaterThan(0);
    // the configured site address (absolute links in the Markdown versions) and the test server
    const index = crawl.abrufe.find((a) => pfad(a.url) === '/sitemap-index.xml')?.text ?? '';
    const konfiguriert = new URL(index.match(/<loc>([^<]+)<\/loc>/)?.[1] ?? crawl.start).origin;
    const testServer = new URL(crawl.start).origin;
    for (const md of fassungen) {
      await test.step(pfad(md.url), async () => {
        const seite = md.url.replace(/\.md$/, '/');
        await page.goto(seite);
        const hrefs = new Set(
          await page.locator('main a[href]').evaluateAll((els) => els.map((a) => (a as HTMLAnchorElement).href)),
        );
        // absolute links to the configured site address point to the test server in the browser
        const ziele = [...(md.text ?? '').matchAll(/(?<!!)\[[^\]]+\]\(\s*([^)\s]+)\s*\)/g)].map((m) => m[1]);
        expect(ziele.length).toBeGreaterThan(0);
        const fehlend = ziele.filter((z) => {
          if (/^mailto:/i.test(z)) return false;
          const u = new URL(z, seite);
          const ziel = u.origin === konfiguriert ? new URL(u.pathname + u.search + u.hash, testServer).href : u.href;
          return !hrefs.has(ziel);
        });
        expect(fehlend, 'Ziele aus der Markdown-Fassung ohne Link auf der Seite').toEqual([]);
      });
    }
  });
});
