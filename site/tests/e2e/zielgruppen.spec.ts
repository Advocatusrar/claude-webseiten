// Target groups: besides the six original ones there are "Einsteiger" and "Hersteller". The home
// page shows one card per group under "Einstieg nach Zielgruppe", beginners first and
// manufacturers last. A group page without published articles stays reachable, but is noindex
// and missing from the sitemap and llms.txt; for manufacturers it says that contents follow with
// the first test results, other empty groups keep the generic hint. A group with published
// articles is indexable, in the sitemap and lists exactly its published articles, no drafts.
//
// Which groups are empty is read from the article sources (src/content/blog), not hard-wired:
// publishing or withdrawing an article changes which group is empty, not the expected behaviour.
// The test "the article sources match the sitemap" guards that reading.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type APIResponse, type Page, type Response } from '@playwright/test';
import { frontmatterVon, istEntwurf } from '../../entwurf.mjs';
import { seitenAusSitemap } from './hilfen';
import { SCHMAL_GROSS } from './projekte';
import { laden, ZIELGRUPPE_KOPF } from './schriftgroesse';

/** All target groups with their display names, as ordered (id = last segment of /blog/zielgruppe/<id>/). */
const ZIELGRUPPEN = {
  einsteiger: 'Einsteiger',
  outdoor: 'Outdoor',
  bushcraft: 'Bushcraft',
  selbstversorger: 'Selbstversorger',
  survival: 'Survival',
  'eltern-kinder': 'Eltern und Kinder',
  linkshaender: 'Linkshänder',
  hersteller: 'Hersteller',
} as const;
type Id = keyof typeof ZIELGRUPPEN;
const IDS = Object.keys(ZIELGRUPPEN) as Id[];
const istId = (z: string): z is Id => Object.hasOwn(ZIELGRUPPEN, z);

/** The generic hint on an empty group page, worded as before the new groups, in the first person (decision 4). */
const ALLGEMEIN =
  'Für diese Zielgruppe gibt es noch keine Artikel. Ich arbeite daran. Bis dahin findest du alle bisherigen Artikel im Blog.';
const ALLGEMEIN_ANFANG = 'Für diese Zielgruppe gibt es noch keine Artikel.';
/** Manufacturers: contents follow with the first test results (wording may vary slightly). */
const HERSTELLER_LEER = /Inhalte\b[^.]*\bfolgen\b[^.]*\bersten Testergebnissen\b/;

/** Path of an article page; target group pages are not articles. */
const ARTIKEL = /\/blog\/(?!zielgruppe\/)([^/]+)\/$/;
const ZIELGRUPPE = /\/blog\/zielgruppe\/([^/]+)\/$/;
const seite = (id: Id) => `blog/zielgruppe/${id}/`;

// --- article sources --------------------------------------------------------------
interface Quelle {
  datei: string;
  slug: string;
  titel: string;
  draft: boolean;
  zielgruppen: string[];
}

const BLOG = fileURLToPath(new URL('../../src/content/blog/', import.meta.url));

function dateien(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? dateien(p) : [p];
  });
}

const ohneKommentar = (wert: string) => wert.replace(/\s+#.*$/, '').trim();
const ohneAnfuehrung = (wert: string) => wert.replace(/^(["'])(.*)\1$/, '$2');

/** A YAML list in the front matter: flow style [a, "b"] or block style (- a). */
function liste(zeilen: string[], schluessel: string): string[] {
  const i = zeilen.findIndex((z) => z.startsWith(`${schluessel}:`));
  if (i < 0) return [];
  const rest = ohneKommentar(zeilen[i].slice(schluessel.length + 1));
  if (rest.startsWith('[')) {
    return rest
      .replace(/^\[|\]$/g, '')
      .split(',')
      .map((s) => ohneAnfuehrung(s.trim()))
      .filter(Boolean);
  }
  const out: string[] = [];
  for (const z of zeilen.slice(i + 1)) {
    if (/^\s*(#.*)?$/.test(z)) continue;
    const m = z.match(/^\s+-\s*(.+)$/);
    if (!m) break;
    out.push(ohneAnfuehrung(ohneKommentar(m[1])));
  }
  return out;
}

function wert(zeilen: string[], schluessel: string): string | undefined {
  const z = zeilen.find((zeile) => zeile.startsWith(`${schluessel}:`));
  return z === undefined ? undefined : ohneAnfuehrung(ohneKommentar(z.slice(schluessel.length + 1)));
}

/**
 * Articles as the content collection sees them: files not starting with "_", id from slug or path, a draft as entwurf.mjs
 * decides it (the one definition the blog collection, vite-bilder.mjs and check-site follow, so "draft": true,
 * draft : true and draft: True are drafts here as well).
 */
function artikelQuellen(): Quelle[] {
  return dateien(BLOG)
    .filter((d) => d.endsWith('.md') && !basename(d).startsWith('_'))
    .map((datei) => {
      const text = readFileSync(datei, 'utf8');
      const kopf = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
      const zeilen = kopf.split(/\r?\n/);
      return {
        datei: relative(BLOG, datei),
        slug: wert(zeilen, 'slug') || relative(BLOG, datei).split(sep).join('/').replace(/\.md$/, '').toLowerCase(),
        titel: wert(zeilen, 'title') ?? '',
        draft: istEntwurf(frontmatterVon(text)),
        zielgruppen: liste(zeilen, 'zielgruppen'),
      };
    });
}

const QUELLEN = artikelQuellen();
const VEROEFFENTLICHT = QUELLEN.filter((q) => !q.draft);
const artikelFuer = (id: Id) =>
  VEROEFFENTLICHT.filter((q) => q.zielgruppen.includes(id))
    .map((q) => q.slug)
    .sort();
const entwuerfeFuer = (id: Id) => QUELLEN.filter((q) => q.draft && q.zielgruppen.includes(id));
/** Groups without a published article; a group with drafts only is empty as well. */
const LEER = IDS.filter((id) => artikelFuer(id).length === 0);
const MIT_ARTIKELN = IDS.filter((id) => artikelFuer(id).length > 0);

// --- page helpers -------------------------------------------------------------------
/** noindex via robots meta tag or X-Robots-Tag header. */
async function hatNoindex(page: Page, antwort: Response | APIResponse | null): Promise<boolean> {
  const meta = await page
    .locator('meta[name="robots" i]')
    .evaluateAll((ms) => ms.map((m) => m.getAttribute('content') ?? ''));
  return meta.some((c) => /noindex/i.test(c)) || /noindex/i.test(antwort?.headers()['x-robots-tag'] ?? '');
}

/** Slugs of the articles linked in the main content, sorted, each once. */
async function verlinkteArtikel(page: Page): Promise<string[]> {
  const hrefs = await page.locator('main a[href]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  const slugs = hrefs.map((h) => new URL(h).pathname.match(ARTIKEL)?.[1]).filter((s): s is string => !!s);
  return [...new Set(slugs)].sort();
}

const inSitemap = (sitemap: string[], id: Id) => sitemap.some((p) => p.endsWith(`/blog/zielgruppe/${id}/`));

// --- tests ----------------------------------------------------------------------------
test.describe('Zielgruppen', () => {
  test('the article sources match the sitemap (guards the reading of the sources)', async ({ request }) => {
    expect(QUELLEN.length, `keine Artikel in ${BLOG} gelesen`).toBeGreaterThan(0);
    for (const q of QUELLEN) {
      expect(q.zielgruppen.length, `${q.datei}: zielgruppen nicht gelesen`).toBeGreaterThan(0);
      expect(
        q.zielgruppen.filter((z) => !istId(z)),
        `${q.datei}: unbekannte Zielgruppe`,
      ).toEqual([]);
    }
    const sitemap = await seitenAusSitemap(request);
    const artikelImSitemap = sitemap.map((p) => p.match(ARTIKEL)?.[1]).filter((s): s is string => !!s);
    expect(artikelImSitemap.sort(), 'veröffentlichte Artikel (Quellen ohne draft: true)').toEqual(
      VEROEFFENTLICHT.map((q) => q.slug).sort(),
    );
  });

  test('every target group has its own page, the previous ones and Einsteiger and Hersteller', async ({ page }) => {
    for (const id of IDS) {
      await test.step(id, async () => {
        const antwort = await page.goto(seite(id));
        expect(antwort?.status(), id).toBe(200);
        await expect(page.locator('h1'), id).toHaveCount(1);
        await expect(page.locator('h1'), id).toContainText(ZIELGRUPPEN[id]);
      });
    }
  });

  test('the home page shows one card per target group, Einsteiger first and Hersteller last', async ({
    page,
    request,
  }) => {
    await page.goto('');
    const abschnitt = page.locator('section').filter({
      has: page.getByRole('heading', { level: 2, name: 'Einstieg nach Zielgruppe', exact: true }),
    });
    await expect(abschnitt).toHaveCount(1);
    const karten = abschnitt.getByRole('listitem');
    await expect(karten).toHaveCount(IDS.length);

    const gefunden: { id: string; name: string; pfad: string }[] = [];
    for (const [i, karte] of (await karten.all()).entries()) {
      const links = await karte
        .getByRole('link')
        .evaluateAll((as) =>
          as.map((a) => ({ pfad: new URL((a as HTMLAnchorElement).href).pathname, name: a.textContent?.trim() ?? '' })),
        );
      const zuGruppe = links.filter((l) => ZIELGRUPPE.test(l.pfad));
      expect(zuGruppe, `Karte ${i + 1}: genau ein Link auf eine Zielgruppenseite`).toHaveLength(1);
      gefunden.push({ ...zuGruppe[0], id: zuGruppe[0].pfad.match(ZIELGRUPPE)![1] });
    }

    expect(gefunden.map((k) => k.id).sort(), 'eine Karte je Zielgruppe').toEqual([...IDS].sort());
    for (const k of gefunden) {
      expect(k.name, k.id).toBe(istId(k.id) ? ZIELGRUPPEN[k.id] : '');
      expect((await request.get(k.pfad)).status(), k.pfad).toBe(200);
    }
    expect(gefunden[0].id, 'erste Karte').toBe('einsteiger');
    expect(gefunden.at(-1)?.id, 'letzte Karte').toBe('hersteller');

    // The visual order matches the document order (no CSS reordering): row by row, left to right.
    const boxen: { y: number; x: number }[] = [];
    for (const karte of await karten.all()) {
      const box = await karte.boundingBox();
      boxen.push({ y: Math.round(box?.y ?? NaN), x: Math.round(box?.x ?? NaN) });
    }
    for (let i = 1; i < boxen.length; i++) {
      const vorher = boxen[i - 1];
      const jetzt = boxen[i];
      expect(
        jetzt.y > vorher.y || (jetzt.y === vorher.y && jetzt.x > vorher.x),
        `Karte ${gefunden[i].id} steht sichtbar nach ${gefunden[i - 1].id}`,
      ).toBe(true);
    }
  });

  test('a target group without published articles is noindex, missing from the sitemap and llms.txt', async ({
    page,
    request,
  }) => {
    test.skip(LEER.length === 0, 'Jede Zielgruppe hat veröffentlichte Artikel: keine leere Zielgruppenseite.');
    const sitemap = await seitenAusSitemap(request);
    expect(sitemap.length).toBeGreaterThan(0);
    const llms = await request.get('llms.txt');
    expect(llms.status(), 'llms.txt').toBe(200);
    const llmsText = await llms.text();

    for (const id of LEER) {
      await test.step(id, async () => {
        const antwort = await page.goto(seite(id));
        expect(antwort?.status(), id).toBe(200);
        expect(await hatNoindex(page, antwort), `${id}: noindex`).toBe(true);
        expect(inSitemap(sitemap, id), `${id}: in der Sitemap`).toBe(false);
        expect(llmsText, `${id}: in llms.txt`).not.toMatch(new RegExp(`/blog/zielgruppe/${id}(?![\\w-])`));
        expect(await verlinkteArtikel(page), `${id}: verlinkte Artikel`).toEqual([]);

        // Not in the sitemap, so the axe run in seiten.spec.ts does not reach this page.
        const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        expect(
          axe.violations.map((v) => `${v.id} (${v.nodes.length}x): ${v.help}`),
          id,
        ).toEqual([]);
      });
    }
  });

  test('the empty Hersteller page says that contents follow with the first test results', async ({ page }) => {
    test.skip(
      !LEER.includes('hersteller'),
      'Hersteller hat veröffentlichte Artikel: der Hinweis für leere Seiten entfällt.',
    );
    await page.goto(seite('hersteller'));
    const inhalt = page.locator('main');
    await expect(inhalt).toContainText(HERSTELLER_LEER);
    await expect(inhalt).not.toContainText(ALLGEMEIN_ANFANG);
  });

  test('other target groups without published articles keep the generic hint', async ({ page }) => {
    const andere = LEER.filter((id) => id !== 'hersteller');
    test.skip(andere.length === 0, 'Außer Hersteller hat jede Zielgruppe veröffentlichte Artikel.');
    for (const id of andere) {
      await test.step(id, async () => {
        await page.goto(seite(id));
        const inhalt = page.locator('main');
        await expect(inhalt, id).toContainText(ALLGEMEIN);
        await expect(inhalt, id).not.toContainText(HERSTELLER_LEER);
      });
    }
  });

  test('a target group with published articles is indexable, in the sitemap and lists exactly its articles', async ({
    page,
    request,
  }) => {
    test.skip(MIT_ARTIKELN.length === 0, 'Noch keine Artikel veröffentlicht.');
    const sitemap = await seitenAusSitemap(request);

    for (const id of MIT_ARTIKELN) {
      await test.step(id, async () => {
        const antwort = await page.goto(seite(id));
        expect(antwort?.status(), id).toBe(200);
        expect(await hatNoindex(page, antwort), `${id}: noindex`).toBe(false);
        for (const href of await page
          .locator('link[rel="canonical"]')
          .evaluateAll((ls) => ls.map((l) => (l as HTMLLinkElement).href))) {
          expect(new URL(href).pathname, `${id}: canonical`).toMatch(new RegExp(`/blog/zielgruppe/${id}/$`));
        }
        expect(inSitemap(sitemap, id), `${id}: in der Sitemap`).toBe(true);

        expect(await verlinkteArtikel(page), `${id}: verlinkte Artikel`).toEqual(artikelFuer(id));
        for (const entwurf of entwuerfeFuer(id)) {
          await expect(page.locator('main'), `${id}: Entwurf ${entwurf.datei}`).not.toContainText(entwurf.titel);
        }
      });
    }
  });
});

test(
  'target group page at twice the root size and 640 px: the photo column 224 px beside the title, the title in no more lines than its words need',
  SCHMAL_GROSS,
  async ({ page }) => {
    // The photo column is in px so that it does not squeeze the title. How many lines the title takes depends on the
    // font (in Inter and Liberation Sans three, in DejaVu Sans, the system font of the CI, four, as "Zielgruppe:" is
    // wider than the title column there and gets hyphenated). So the bound is the lines its words need at the width
    // of the title column: per word its unbroken width divided by that width, rounded up.
    await laden(page, ZIELGRUPPE_KOPF.schrift, { pfad: ZIELGRUPPE_KOPF.pfad, breite: ZIELGRUPPE_KOPF.breite });
    const m = await page.evaluate(() => {
      const kopf = document.querySelector('.seiten-kopf-bild')!;
      const h1 = kopf.querySelector('h1')!;
      const bild = kopf.querySelector('.seitenbild')!;
      const bereich = document.createRange();
      bereich.selectNodeContents(h1);
      const zeilen = new Set([...bereich.getClientRects()].map((r) => Math.round(r.bottom))).size;
      const t = h1.getBoundingClientRect();
      const b = bild.getBoundingClientRect();
      const stil = getComputedStyle(kopf);
      const innen = kopf.clientWidth - parseFloat(stil.paddingLeft) - parseFloat(stil.paddingRight);
      const probe = document.createElement('span');
      probe.style.cssText = 'position: absolute; white-space: nowrap; hyphens: none; visibility: hidden';
      h1.append(probe);
      let noetig = 0;
      for (const wort of (h1.textContent ?? '').trim().split(/\s+/)) {
        probe.textContent = wort;
        noetig += Math.ceil(probe.getBoundingClientRect().width / t.width);
      }
      probe.remove();
      return {
        wurzel: getComputedStyle(document.documentElement).fontSize,
        zeilen,
        noetig,
        titel: { rechts: t.right, breite: t.width },
        rest: innen - 224 - parseFloat(stil.columnGap),
        bild: b,
      };
    });
    expect(m.wurzel, 'Wurzelschrift').toBe('32px');
    expect(m.bild.width, 'Fotospalte').toBeCloseTo(224, 0);
    expect(m.bild.left, 'Foto rechts neben der Überschrift').toBeGreaterThanOrEqual(m.titel.rechts);
    expect(m.titel.breite, 'Überschrift bekommt den Rest neben der Fotospalte').toBeCloseTo(m.rest, 0);
    expect(m.noetig, 'Zeilen, die die Wörter der Überschrift brauchen').toBeLessThanOrEqual(4);
    expect(m.zeilen, 'Zeilen der Überschrift').toBeLessThanOrEqual(m.noetig);
  },
);
