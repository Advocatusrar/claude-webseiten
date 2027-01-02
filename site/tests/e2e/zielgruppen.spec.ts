// Target groups: besides the six original ones there are "Einsteiger" and "Hersteller". The home
// page shows one chip per group under the H3 "Einstieg nach Zielgruppe" in the section "Was suchst du?" (operator's
// decision of 29 December 2026; before, a section of its own with that H2), beginners first and
// manufacturers last: a link to the group page if the group has published articles, otherwise
// plain text "<name> (noch keine Artikel)" and no link; since 1 January 2027 (operator) „Hersteller (noch keine Artikel)“
// is a link to its page all the same, styled as the other links (border, background, type and height of a linked chip,
// not those of a plain one). A group page without published articles stays reachable, but is noindex
// and missing from the sitemap and llms.txt; for manufacturers it says, since 1 January 2027 (the operator's text),
// „Wie ich messe und mit gestellten Mustern umgehe, steht unter So teste ich. Alle bisherigen Artikel findest du im
// Blog.“, its links to the test method and the blog, and nothing about test results (operator's decision of
// 17 December 2026: no sentence reports the state of the ignition tests). A group with published articles lists exactly its published articles, no drafts; it is
// indexable and in the sitemap only if it stays in search (operator's decision of 1 January 2027: Einsteiger and
// Linkshänder, ZIELGRUPPEN_IN_SUCHE in artikelquellen.ts), otherwise noindex without canonical and not in the sitemap.
// Every page keeps its title „Feuerstahl und Striker für <Name>“; the H1 of a group in search is that title, the others
// keep „Zielgruppe: <Name>“. llms.txt names under „Zielgruppen“ exactly the groups in search with published articles
// (operator's yes of 1 January 2027), in the order of the groups, and links no other target group page. The blog overview still links every group page as its filter, in both languages (the
// English one every group with an English page). Their switcher without hreflang: sprachen.spec.ts; axe on the pages
// out of search: seiten.spec.ts.
// The generic hint of the other empty groups is checked together with noindex on pages rendered from synthetic articles
// (tests/unit/zielgruppen-leer.test.ts), whatever the real articles are: since the striker article was published
// (1fbdf1f) no group but Hersteller is empty, so a browser test of it here would never run.
//
// Which groups are empty is read from the article sources (src/content/blog), not hard-wired:
// publishing or withdrawing an article changes which group is empty, not the expected behaviour.
// The test "the article sources match the sitemap" guards that reading.
// English (site/CLAUDE.md, "Englische Fassung"): /en/blog/audience/<id-en>/ exists exactly for the groups with at
// least one published English article (src/content/blog-en, read by artikelquellen.ts), is indexable and in the sitemap
// only for the groups in search (otherwise noindex, not in the sitemap), names the group in English (title in sentence
// case with the name lowercased, which is the h1 for the groups in search; the other h1s „Audience: <Name>“ and the
// breadcrumb capitalised) and lists exactly its published English articles; for the other groups the address answers
// 404. On the beginners page the four
// sentences of orientation (since 28 December 2026) have the weight 650, the description after each 400. Those checks
// run in one project (EIN_PROJEKT.en).
// The page for left-handers (operator, 1 January 2027): the link in its box opens the set finder of its language with
// the choice of its fragment shown, „ab 18 Jahren“, „Linkshänder“, „Für Anfänger“ (English likewise), and the sets of
// that combination (setfinder-erwartung.ts), in both languages, without a script error. Behaviour only: one project.
// Its wording and the list of strikers: tests/unit/zielgruppe-linkshaender.test.ts.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type APIResponse, type Page, type Response } from '@playwright/test';
import { frontmatterVon, istEntwurf } from '../../entwurf.mjs';
import {
  veroeffentlichte,
  quellartikel,
  ZIELGRUPPEN_IN_SUCHE,
  zielgruppenMitEnglischerSeite,
  zielgruppenPfad,
  zielgruppenVon,
} from './artikelquellen';
import { ohneBasisPfad, seitenAusSitemap } from './hilfen';
import { EIN_PROJEKT, NUR_MOBIL_HELL, SCHMAL_GROSS } from './projekte';
import { AUSWAHL_TEXTE, erwartung, rohSets, type Kombination } from './setfinder-erwartung';
import { tags } from './sprachen';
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
/** The groups whose pages stay in search (decision of 1 January 2027). */
const inSuche = (id: Id) => ZIELGRUPPEN_IN_SUCHE.includes(id);
/** The title of a group page without the site name, the H1 of a group in search. */
const TITEL = (id: Id) => `Feuerstahl und Striker für ${ZIELGRUPPEN[id]}`;

/** Start of the generic hint on an empty group page (tests/unit/zielgruppen-leer.test.ts checks it in full). */
const ALLGEMEIN_ANFANG = 'Für diese Zielgruppe gibt es noch keine Artikel.';
/**
 * Manufacturers: the first paragraph of the hint box, exactly the operator's text of 1 January 2027
 * (tests/unit/zielgruppen-leer.test.ts checks it with synthetic articles as well), and its links.
 */
const HERSTELLER_LEER =
  /^\s*Wie ich messe und mit gestellten Mustern umgehe, steht unter\s+So teste ich\s*\.\s+Alle bisherigen Artikel findest du im\s+Blog\s*\.\s*$/;
const HERSTELLER_LINKS = [
  ['So teste ich', 'testmethode/'],
  ['Blog', 'blog/'],
];

/** English names of the groups (docs/glossar.md), written out. */
const ZIELGRUPPEN_EN: Record<Id, string> = {
  einsteiger: 'Beginners',
  outdoor: 'Outdoor',
  bushcraft: 'Bushcraft',
  selbstversorger: 'Smallholders',
  survival: 'Survival',
  'eltern-kinder': 'Parents and children',
  linkshaender: 'Left-handers',
  hersteller: 'Manufacturers',
};

/** Path of a German article page; target group pages and English articles are not German articles. */
const ARTIKEL = /(?<!\/en)\/blog\/(?!zielgruppe\/)([^/]+)\/$/;
/** Path of an English article page; the target group pages under en/blog/audience/ are not articles. */
const ARTIKEL_EN = /\/en\/blog\/(?!audience\/)([^/]+)\/$/;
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
/** English articles (src/content/blog-en), drafts included. */
const QUELLEN_EN = quellartikel('en');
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

/**
 * Slugs of the articles of `sprache` linked in the main content, sorted, each once; an article of the other language
 * appears with its language in front ("en/slug", "de/slug"), so it fails any expectation.
 */
async function verlinkteArtikel(page: Page, sprache: 'de' | 'en' = 'de'): Promise<string[]> {
  const hrefs = await page.locator('main a[href]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  const slugs = hrefs.flatMap((h) => {
    const pfad = new URL(h).pathname;
    const en = pfad.match(ARTIKEL_EN)?.[1];
    if (en) return [sprache === 'en' ? en : `en/${en}`];
    const de = pfad.match(ARTIKEL)?.[1];
    return de ? [sprache === 'de' ? de : `de/${de}`] : [];
  });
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
    // English articles: valid target groups, and the published ones are the English articles in the sitemap
    for (const q of QUELLEN_EN)
      expect(
        zielgruppenVon(q).filter((z) => !istId(z)),
        `src/content/blog-en/${q.datei}: unbekannte oder fehlende Zielgruppe`,
      ).toEqual([]);
    const englischImSitemap = sitemap.map((p) => p.match(ARTIKEL_EN)?.[1]).filter((s): s is string => !!s);
    expect(englischImSitemap.sort(), 'veröffentlichte englische Artikel').toEqual(
      QUELLEN_EN.filter((q) => !q.entwurf)
        .map((q) => q.id)
        .sort(),
    );
  });

  test('every target group has its own page, the previous ones and Einsteiger and Hersteller', async ({ page }) => {
    for (const id of IDS) {
      await test.step(id, async () => {
        const antwort = await page.goto(seite(id));
        expect(antwort?.status(), id).toBe(200);
        await expect(page.locator('h1'), id).toHaveCount(1);
        await expect(page.locator('h1'), id).toHaveText(inSuche(id) ? TITEL(id) : `Zielgruppe: ${ZIELGRUPPEN[id]}`);
        await expect(page, id).toHaveTitle(`${TITEL(id)} | Funken & Stahl`);
      });
    }
  });

  test('the home page shows one chip per target group, Einsteiger first and Hersteller last; it links the group page only if the group has published articles, and that of Hersteller always, styled as the other links', async ({
    page,
    request,
  }) => {
    await page.goto('');
    const abschnitt = page.getByRole('region', { name: 'Was suchst du?', exact: true });
    await expect(abschnitt).toHaveCount(1);
    const titel = abschnitt.getByRole('heading', { level: 3, name: 'Einstieg nach Zielgruppe', exact: true });
    await expect(titel).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'Einstieg nach Zielgruppe', exact: true })).toHaveCount(1);
    // the list right after that heading
    const chips = titel.locator('xpath=following-sibling::*[1][self::ul]').getByRole('listitem');
    await expect(chips).toHaveCount(IDS.length);

    // Per chip its text and its links (path and text).
    const inhalt = await chips.evaluateAll((lis) =>
      lis.map((li) => ({
        text: li.textContent?.replace(/\s+/g, ' ').trim() ?? '',
        links: [...li.querySelectorAll('a')].map((a) => ({
          pfad: new URL(a.href).pathname,
          name: a.textContent?.replace(/\s+/g, ' ').trim() ?? '',
        })),
      })),
    );
    const gefunden: { id: Id; pfad: string | null }[] = inhalt.map((chip, i) => {
      if (chip.links.length === 0) {
        // Plain text: the name of a group and the note that it has no articles yet.
        const id = IDS.find((z) => chip.text === `${ZIELGRUPPEN[z]} (noch keine Artikel)`);
        expect(id, `Chip ${i + 1} ohne Link: "${chip.text}"`).toBeDefined();
        return { id: id!, pfad: null };
      }
      expect(chip.links, `Chip ${i + 1}: genau ein Link`).toHaveLength(1);
      const [{ pfad, name }] = chip.links;
      const id = pfad.match(ZIELGRUPPE)?.[1] ?? '';
      expect(istId(id), `Chip ${i + 1}: Link auf eine Zielgruppenseite (${pfad})`).toBe(true);
      // Hersteller without articles: linked all the same, with the note (operator, 1 January 2027)
      expect(name, id).toBe(
        id === 'hersteller' && LEER.includes(id) ? `${ZIELGRUPPEN[id]} (noch keine Artikel)` : ZIELGRUPPEN[id as Id],
      );
      expect(chip.text, `Chip ${i + 1}: nichts außer dem Link`).toBe(name);
      return { id: id as Id, pfad };
    });

    expect(gefunden.map((k) => k.id).sort(), 'ein Chip je Zielgruppe').toEqual([...IDS].sort());
    expect(
      gefunden.filter((k) => k.pfad).map((k) => k.id),
      'Chips mit Link: die Gruppen mit Artikeln und Hersteller',
    ).toEqual(IDS.filter((z) => MIT_ARTIKELN.includes(z) || z === 'hersteller'));
    expect(
      gefunden.filter((k) => !k.pfad).map((k) => k.id),
      'Chips ohne Link: die Gruppen ohne Artikel außer Hersteller',
    ).toEqual(IDS.filter((z) => LEER.includes(z) && z !== 'hersteller'));
    // The linked chip of Hersteller looks like the other linked chips (class, border, background, type, padding,
    // height), not like a plain one. A plain chip to compare with is added to the list for the measurement (the real
    // data may have none), built with DOM methods as the page builds one.
    const aussehen = await chips.evaluateAll((lis) => {
      const stil = (el: HTMLElement) => {
        const s = getComputedStyle(el);
        return [
          s.borderTopStyle,
          s.borderTopWidth,
          s.borderTopColor,
          s.backgroundColor,
          s.color,
          s.fontSize,
          s.fontWeight,
          s.paddingTop,
          s.paddingLeft,
          s.borderRadius,
          s.display,
        ].join(' ');
      };
      const probeLi = document.createElement('li');
      const probe = document.createElement('span');
      probe.className = 'tag tag-leer';
      probe.textContent = 'Probe (noch keine Artikel)';
      probeLi.append(probe);
      lis[0].parentElement!.append(probeLi);
      const ohneLink = stil(probe);
      probeLi.remove();
      return {
        ohneLink,
        chips: lis.map((li) => {
          const el = li.firstElementChild as HTMLElement;
          return {
            link: el.localName === 'a',
            klasse: el.className,
            stil: stil(el),
            hoehe: Math.round(el.getBoundingClientRect().height * 10) / 10,
          };
        }),
      };
    });
    const hersteller = aussehen.chips[gefunden.findIndex((k) => k.id === 'hersteller')];
    const andereLinks = aussehen.chips.filter((a, i) => a.link && gefunden[i].id !== 'hersteller');
    expect(andereLinks.length, 'linked chips of other groups (control)').toBeGreaterThan(0);
    expect(hersteller.link, 'Hersteller: a link').toBe(true);
    for (const a of andereLinks)
      expect(
        { klasse: hersteller.klasse, stil: hersteller.stil, hoehe: hersteller.hoehe },
        'Hersteller as the other links',
      ).toEqual({ klasse: a.klasse, stil: a.stil, hoehe: a.hoehe });
    expect(hersteller.stil, 'Hersteller not as a plain chip').not.toBe(aussehen.ohneLink);
    for (const k of gefunden) if (k.pfad) expect((await request.get(k.pfad)).status(), k.pfad).toBe(200);
    expect(gefunden[0].id, 'erster Chip').toBe('einsteiger');
    expect(gefunden.at(-1)?.id, 'letzter Chip').toBe('hersteller');

    // The visual order matches the document order (no CSS reordering): row by row, left to right.
    const boxen: { y: number; x: number }[] = [];
    for (const chip of await chips.all()) {
      const box = await chip.boundingBox();
      boxen.push({ y: Math.round(box?.y ?? NaN), x: Math.round(box?.x ?? NaN) });
    }
    for (let i = 1; i < boxen.length; i++) {
      const vorher = boxen[i - 1];
      const jetzt = boxen[i];
      expect(
        jetzt.y > vorher.y || (jetzt.y === vorher.y && jetzt.x > vorher.x),
        `Chip ${gefunden[i].id} steht sichtbar nach ${gefunden[i - 1].id}`,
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

  test('the empty Hersteller page points to the test method and the blog, nothing about test results', async ({
    page,
    baseURL,
  }) => {
    // Once Hersteller has a published article, tests/unit/zielgruppen-leer.test.ts still checks the text with synthetic
    // articles.
    test.skip(
      !LEER.includes('hersteller'),
      'Hersteller hat veröffentlichte Artikel: der Hinweis für leere Seiten entfällt.',
    );
    await page.goto(seite('hersteller'));
    const inhalt = page.locator('main');
    const absatz = inhalt.locator('.box-info p').first();
    await expect(absatz).toHaveText(HERSTELLER_LEER);
    expect(
      await absatz
        .getByRole('link')
        .evaluateAll((as) => as.map((a) => [a.textContent?.trim(), (a as HTMLAnchorElement).href])),
      'links of the paragraph',
    ).toEqual(HERSTELLER_LINKS.map(([t, p]) => [t, new URL(p, baseURL!.replace(/\/?$/, '/')).href]));
    await expect(inhalt).not.toContainText(ALLGEMEIN_ANFANG);
    await expect(inhalt).not.toContainText('Inhalte für Hersteller folgen.');
    await expect(inhalt).not.toContainText(/Testergebnis/i);
  });

  test('a target group with published articles lists exactly its articles; indexable and in the sitemap only if it stays in search', async ({
    page,
    request,
  }) => {
    test.skip(MIT_ARTIKELN.length === 0, 'Noch keine Artikel veröffentlicht.');
    const sitemap = await seitenAusSitemap(request);
    // both kinds occur: the groups in search have articles (since 1fbdf1f), and so have groups out of it
    expect(
      MIT_ARTIKELN.filter((id) => inSuche(id)),
      'Zielgruppen mit Artikeln in der Suche',
    ).toEqual(ZIELGRUPPEN_IN_SUCHE);
    expect(
      MIT_ARTIKELN.filter((id) => !inSuche(id)).length,
      'Zielgruppen mit Artikeln außerhalb der Suche',
    ).toBeGreaterThan(0);

    for (const id of MIT_ARTIKELN) {
      await test.step(id, async () => {
        const antwort = await page.goto(seite(id));
        expect(antwort?.status(), id).toBe(200);
        expect(await hatNoindex(page, antwort), `${id}: noindex`).toBe(!inSuche(id));
        const kanonisch = await page
          .locator('link[rel="canonical"]')
          .evaluateAll((ls) => ls.map((l) => new URL((l as HTMLLinkElement).href).pathname));
        if (inSuche(id)) {
          expect(kanonisch, `${id}: canonical`).toHaveLength(1);
          expect(kanonisch[0], `${id}: canonical`).toMatch(new RegExp(`/blog/zielgruppe/${id}/$`));
        } else expect(kanonisch, `${id}: canonical`).toEqual([]);
        expect(inSitemap(sitemap, id), `${id}: in der Sitemap`).toBe(inSuche(id));

        expect(await verlinkteArtikel(page), `${id}: verlinkte Artikel`).toEqual(artikelFuer(id));
        for (const entwurf of entwuerfeFuer(id)) {
          await expect(page.locator('main'), `${id}: Entwurf ${entwurf.datei}`).not.toContainText(entwurf.titel);
        }
      });
    }
  });
});

test(
  'llms.txt names under „Zielgruppen“ exactly the groups in search with published articles, in their order, and links no other target group page',
  EIN_PROJEKT.de,
  async ({ request }) => {
    // Only the text file: one project.
    const antwort = await request.get('llms.txt');
    expect(antwort.status(), 'llms.txt').toBe(200);
    const inhalt = await antwort.text();
    const zeilen = inhalt.split('\n');
    const start = zeilen.indexOf('## Zielgruppen');
    expect(start, '## Zielgruppen').toBeGreaterThanOrEqual(0);
    const ende = zeilen.findIndex((z, i) => i > start && z.startsWith('#'));
    const eintraege = zeilen.slice(start + 1, ende < 0 ? undefined : ende).filter((z) => z.startsWith('- '));
    const erwartet = IDS.filter((id) => MIT_ARTIKELN.includes(id) && inSuche(id));
    // both groups in search have published articles (since 1fbdf1f); a group out of search has them as well
    expect(erwartet, 'groups in search with articles').toEqual(ZIELGRUPPEN_IN_SUCHE);
    expect(MIT_ARTIKELN.filter((id) => !inSuche(id)).length, 'groups out of search with articles').toBeGreaterThan(0);
    expect(
      eintraege.map((z) => {
        const m = z.match(/^- \[([^\]]+)\]\((https?:\/\/[^)\s]+)\): \S/);
        return m ? [m[1], new URL(m[2]).pathname.match(ZIELGRUPPE)?.[1]] : z;
      }),
      'entries of the section',
    ).toEqual(erwartet.map((id) => [ZIELGRUPPEN[id], id]));
    const verlinkt = [...new Set([...inhalt.matchAll(/\/blog\/zielgruppe\/([^/)\s]+)\//g)].map((m) => m[1]))];
    expect(verlinkt.sort(), 'target group pages linked anywhere in llms.txt').toEqual([...erwartet].sort());
  },
);

test(
  'the blog overview keeps every target group page as its filter, in search or not, and each answers 200; the English one every group with an English page',
  EIN_PROJEKT.de,
  async ({ request, baseURL }) => {
    // Only HTML, no layout: one project. The filter of the blog overview (nav "Zielgruppen" / "Audiences"), in its order.
    const filter = async (pfad: string, name: string) => {
      const antwort = await request.get(pfad);
      expect(antwort.status(), pfad).toBe(200);
      const html = await antwort.text();
      const nav = [...html.matchAll(/<nav\b([^>]*)>([\s\S]*?)<\/nav>/g)].filter(
        (m) => tags(`<nav${m[1]}>`, 'nav')[0]['aria-label'] === name,
      );
      expect(nav, `/${pfad}: nav "${name}"`).toHaveLength(1);
      return tags(nav[0][2], 'a').map((a) => ohneBasisPfad(new URL(a.href, antwort.url()).href, baseURL!));
    };
    const de = await filter('blog/', 'Zielgruppen');
    expect(de, 'Filter der Blog-Übersicht').toEqual(IDS.map(seite));
    const en = await filter('en/blog/', 'Audiences');
    const mitEnglisch = zielgruppenMitEnglischerSeite();
    expect(en, 'Filter der englischen Blog-Übersicht').toEqual(
      IDS.filter((id) => mitEnglisch.includes(id)).map((id) => zielgruppenPfad(id, 'en')),
    );
    // the pages out of search are among them, and every target answers itself
    expect(
      IDS.filter((id) => !inSuche(id) && mitEnglisch.includes(id)).length,
      'Zielgruppen außerhalb der Suche im englischen Filter',
    ).toBeGreaterThan(0);
    for (const p of [...de, ...en]) expect((await request.get(p, { maxRedirects: 0 })).status(), `/${p}`).toBe(200);
  },
);

test.describe('English target groups', EIN_PROJEKT.en, () => {
  const englisch = veroeffentlichte('en');
  const englischFuer = (id: Id) =>
    englisch
      .filter((a) => zielgruppenVon(a).includes(id))
      .map((a) => a.id)
      .sort();

  test('an English target group page exists exactly for the groups with a published English article: indexable and in the sitemap only in search, the title as h1 there and the English name in the others, exactly its English articles; the others answer 404', async ({
    page,
    request,
  }) => {
    const mit = IDS.filter((id) => englischFuer(id).length > 0);
    test.skip(mit.length === 0, 'Noch kein englischer Artikel veröffentlicht.');
    const sitemap = await seitenAusSitemap(request);
    const inSitemapEn = (id: Id) => sitemap.some((p) => p.endsWith(`/${zielgruppenPfad(id, 'en')}`));
    for (const id of IDS) {
      await test.step(id, async () => {
        const pfad = zielgruppenPfad(id, 'en');
        if (!mit.includes(id)) {
          expect((await request.get(pfad, { maxRedirects: 0 })).status(), `/${pfad}`).toBe(404);
          expect(inSitemapEn(id), `/${pfad} in der Sitemap`).toBe(false);
          return;
        }
        const antwort = await page.goto(pfad);
        expect(antwort?.status(), pfad).toBe(200);
        expect(await hatNoindex(page, antwort), `${pfad}: noindex`).toBe(!inSuche(id));
        const kanonisch = await page
          .locator('link[rel="canonical"]')
          .evaluateAll((ls) => ls.map((l) => new URL((l as HTMLLinkElement).href).pathname));
        expect(kanonisch, `${pfad}: canonical`).toEqual(inSuche(id) ? [new URL(page.url()).pathname] : []);
        expect(inSitemapEn(id), `/${pfad} in der Sitemap`).toBe(inSuche(id));
        // Title in British sentence case, the group name lowercased; h1 and breadcrumb keep the capitalised name
        // (toContainText and toHaveText compare case-sensitively).
        const name = ZIELGRUPPEN_EN[id];
        await expect(page, `${pfad}: title`).toHaveTitle(
          `Ferro rods and strikers for ${name.toLowerCase()} | Sparks & Steel`,
        );
        await expect(page.locator('h1')).toHaveCount(1);
        await expect(page.locator('h1'), `${pfad}: h1`).toHaveText(
          inSuche(id) ? `Ferro rods and strikers for ${name.toLowerCase()}` : `Audience: ${name}`,
        );
        await expect(
          page.getByRole('navigation', { name: 'Breadcrumb', exact: true }).locator('li[aria-current="page"]'),
          `${pfad}: breadcrumb`,
        ).toHaveText(name);
        expect(await verlinkteArtikel(page, 'en'), `${pfad}: verlinkte Artikel`).toEqual(englischFuer(id));
        // The sentences of orientation of the beginners page (their text and cards: tests/unit/zielgruppen-reihenfolge):
        // set off from the description after them by weight (global.css, 28 December 2026); the same stylesheet in
        // both languages, so measured here once.
        if (id === 'einsteiger')
          expect(
            await page.locator('main .artikel-liste > li > p.orientierung').evaluateAll((saetze) =>
              saetze.map((p) => ({
                satz: getComputedStyle(p).fontWeight,
                beschreibung: p.nextElementSibling?.matches('p:not([class])')
                  ? getComputedStyle(p.nextElementSibling).fontWeight
                  : null,
              })),
            ),
            `${pfad}: weight of each sentence of orientation and of the description after it`,
          ).toEqual(Array.from({ length: 4 }, () => ({ satz: '650', beschreibung: '400' })));
        for (const entwurf of QUELLEN_EN.filter((q) => q.entwurf && zielgruppenVon(q).includes(id)))
          await expect(page.locator('main')).not.toContainText(String(entwurf.daten.title ?? entwurf.id));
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

test(
  'the box of the page for left-handers opens the set finder of its language with „Linkshänder“ chosen, from 18 and for beginners, and the sets of that choice (operator, 1 January 2027)',
  { tag: NUR_MOBIL_HELL },
  async ({ page }) => {
    const roh = rohSets();
    const wahl: Kombination = { alter: 'ab18', hand: 'links', zweck: 'anfaenger' };
    const seiten = [
      { pfad: seite('linkshaender'), sprache: 'de', link: 'Set-Finder für Linkshänder', finder: 'set-finder/' },
      {
        pfad: 'en/blog/audience/left-handers/',
        sprache: 'en',
        link: 'set finder for left-handers',
        finder: 'en/set-finder/',
      },
    ] as const;
    for (const { pfad, sprache, link, finder } of seiten) {
      await test.step(pfad, async () => {
        const fehler: string[] = [];
        page.removeAllListeners('pageerror');
        page.on('pageerror', (e) => fehler.push(e.message));
        await page.goto(pfad);
        await page.getByRole('main').getByRole('link', { name: link, exact: true }).click();
        await expect(page).toHaveURL(new RegExp(`/${finder}#alter=ab18&hand=links&zweck=anfaenger$`));
        const t = AUSWAHL_TEXTE[sprache];
        await expect
          .poll(
            () =>
              page
                .locator('[data-setfinder] select')
                .evaluateAll((s) => s.map((x) => (x as HTMLSelectElement).selectedOptions[0]?.textContent?.trim())),
            'the dropdowns',
          )
          .toEqual([t.alter[wahl.alter], t.hand[wahl.hand], t.zweck[wahl.zweck]]);
        const sets = erwartung(roh, wahl, sprache).treffer.map((x) => x.name[sprache]);
        expect(sets.length, 'sets for left-handers from 18 for beginners (control)').toBeGreaterThan(0);
        await expect(
          page.getByRole('main').locator('[data-setfinder] [aria-live] .sf-name').getByRole('link'),
          'the sets shown',
        ).toHaveText(sets);
        expect(fehler, 'script errors').toEqual([]);
      });
    }
  },
);
