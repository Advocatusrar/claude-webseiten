// Number and unit on one line (operator decision of 22 December 2026, site/CLAUDE.md), on the pages as the built site
// serves them (astro preview of dist/, or the Docker image with E2E_BASE_URL), per language:
// - visible text: on every page of the sitemap, in the whole body (header, navigation, main content, footer, text only
//   seen by screen readers, and the results of the set finder in their <template>s, which its script copies into the
//   page), no number is followed by a normal space or line break and a unit, also not with inline markup (bold, a link
//   …) between them. Code is left out. The one exception: the entries (<option>) of the dropdowns of the calculators
//   ("Welcher Stab?" / "Which rod?"), on the calculators pages and wherever a calculator stands (section.rechner
//   [data-rechner], the cord calculator in its article since 27 December 2026: „Forest Fundamentals Beast 8 Zoll“, and
//   in its English translation since 28 December 2026: „Forest Fundamentals Beast 8 (8 inch)“);
//   the dropdowns of other components (the set finder) are not excepted. The texts the scripts of the calculators and
//   the set finder write after a change: rechner.spec.ts, comparison-rechner.spec.ts, setfinder.spec.ts,
//   rechner-schnur.spec.ts.
// - unchanged: the head (title, meta tags, JSON-LD), the attributes of every tag in the body (alt, aria-label,
//   data-label, data-zeile, href, id …), the Markdown versions of the articles and llms.txt have no no-break space
//   between a number and a unit.
// - the scripts the pages load, and every script they import: none uses a lookbehind ("(?<=", "(?<!"), which Safari
//   before 16.4 cannot read (src/lib/einheiten.ts is loaded by the calculators in the browser).
// Each check must see something: protected units on each page named in the decision (comparison with the measurements,
//   calculators, set finder also in its templates, after the fire-lighting course; for the about page, which lists the
//   measuring instruments no more since 23 December 2026 and has no number with a unit, the test method page, where they
//   are, "0,01 g" among them) and on every product page,
//   entries of the calculators' dropdowns (in each language also those of the cord calculator in its article, with a
//   number and its unit among them), units after a normal space in the head, the attributes, the Markdown versions and
//   llms.txt, and the module with the list of units among the scripts.
// The units: einheiten.ts (written out, not read from src/lib/einheiten.ts); the rule case by case:
// tests/unit/einheiten.test.ts. The tests only fetch files (no browser page) and run in one project per language.
import { expect, test, type APIRequestContext } from '@playwright/test';
import { GESCHUETZT, NB, OFFEN, treffer } from './einheiten';
import { ohneBasisPfad, seitenAusSitemap, spracheAusPfad, type Sprache } from './hilfen';
import { EIN_PROJEKT } from './projekte';

/** The no-break space also when written as an entity or as a JSON escape. */
const mitNb = (text: string) => text.replace(/&nbsp;|&#160;|&#x0*a0;|\\u00a0/gi, NB);

/** Elements that do not separate the words around them. */
const INLINE = 'a|abbr|b|bdi|bdo|cite|data|dfn|em|i|mark|q|s|small|span|strong|sub|sup|time|u|var';
const TAG = String.raw`(?:[^>"']|"[^"]*"|'[^']*')*>`;
/** Elements whose content is not text of the page. */
const KEIN_TEXT = /<(script|style|code|pre|kbd|samp)\b[\s\S]*?<\/\1>/gi;

/**
 * Visible text of HTML: without comments, scripts, styles and code; the content of <template> kept; inline tags
 * dropped, every other tag a separator ("|").
 */
const sichtbarerText = (html: string) =>
  mitNb(
    html
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(KEIN_TEXT, '|')
      .replace(new RegExp(String.raw`<\/?(?:${INLINE})\b${TAG}`, 'gi'), '')
      .replace(new RegExp(`<${TAG}`, 'g'), '|'),
  );

/** All quoted attribute values of the tags in HTML (scripts and styles left out). */
const attribute = (html: string) =>
  mitNb(
    [
      ...html
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(KEIN_TEXT, '')
        .matchAll(/<[a-zA-Z][\w:-]*((?:[^>"']|"[^"]*"|'[^']*')*)>/g),
    ]
      .flatMap((tag) => [...tag[1].matchAll(/\s[\w:-]+\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((m) => m[1] ?? m[2]))
      .join('\n'),
  );

/** Pages per language, paths without base. */
const SEITEN: Record<
  Sprache,
  {
    artikel: RegExp;
    produkte: RegExp;
    markdown: string[];
    rechner: string;
    /** The article with the cord calculator and a dropdown entry of it with a number and its unit. */
    schnur: { pfad: string; eintrag: string };
    setfinder: string;
    mitEinheit: string[];
  }
> = {
  de: {
    artikel: /^blog\/(?!zielgruppe\/)[^/]+\/$/,
    produkte: /^vergleichstest\/[^/]+\/$/,
    markdown: ['testmethode/', 'datenschutz/', 'impressum/'],
    rechner: 'rechner/',
    schnur: { pfad: 'blog/verbindung-shockcord-worauf-achten/', eintrag: 'Forest Fundamentals Beast 8 Zoll' },
    setfinder: 'set-finder/',
    mitEinheit: ['vergleichstest/', 'rechner/', 'set-finder/', 'nach-dem-feuerkurs/', 'testmethode/'],
  },
  en: {
    artikel: /^en\/blog\/(?!audience\/)[^/]+\/$/,
    produkte: /^en\/comparison\/[^/]+\/$/,
    markdown: ['en/test-method/', 'en/privacy/', 'en/legal-notice/'],
    rechner: 'en/calculators/',
    schnur: { pfad: 'en/blog/paracord-or-shock-cord/', eintrag: 'Forest Fundamentals Beast 8 (8 inch)' },
    setfinder: 'en/set-finder/',
    mitEinheit: [
      'en/comparison/',
      'en/calculators/',
      'en/set-finder/',
      'en/after-the-fire-lighting-course/',
      'en/test-method/',
    ],
  },
};

/** A lookbehind in a regular expression, as a literal or in a string. */
const LOOKBEHIND = /\(\?<[=!]/;

async function holen(request: APIRequestContext, pfad: string) {
  const antwort = await request.get(pfad);
  expect(antwort.status(), pfad).toBe(200);
  return antwort.text();
}

for (const sprache of ['de', 'en'] as const) {
  test(
    `${sprache}: number and unit stay together in the visible text of every page (dropdown entries of the calculators excepted); head, attributes, Markdown versions and llms.txt keep the space; no script uses a lookbehind`,
    EIN_PROJEKT[sprache],
    async ({ request, baseURL }) => {
      const s = SEITEN[sprache];
      const alle = (await seitenAusSitemap(request))
        .map((p) => ohneBasisPfad(p, baseURL!))
        .filter((p) => spracheAusPfad(p) === sprache);
      const pfade = [...new Set([...alle, ...s.markdown, ...s.mitEinheit])];
      const seiten = await Promise.all(pfade.map(async (pfad) => ({ pfad, html: await holen(request, pfad) })));

      const fehler: string[] = [];
      const gesehen = { kopf: 0, attribute: 0, markdown: 0, llms: 0, vorlagen: 0, optionen: 0 };
      /** Pages other than the calculators page with a calculator and its dropdown (the exception there too). */
      const optionenWoanders = new Set<string>();
      /** The dropdown entries of the calculators, per page. */
      const optionenJeSeite = new Map<string, string[]>();
      /** Protected units in the visible text, per page. */
      const geschuetzt = new Map<string, number>();
      const markdownPfade = new Set<string>();
      let artikel = 0;
      const unveraendert = (wo: string, text: string, zaehler: keyof typeof gesehen) => {
        const t = mitNb(text);
        for (const x of treffer(t, GESCHUETZT)) fehler.push(`${wo}: geschütztes Leerzeichen in ${x}`);
        gesehen[zaehler] += treffer(t, OFFEN).length;
      };

      for (const { pfad, html } of seiten) {
        const kopf = (html.match(/<head\b[\s\S]*?<\/head>/) ?? [''])[0];
        const ld = /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g;
        const jsonLd = [...html.matchAll(ld)].map((m) => m[1]).join('\n');
        unveraendert(`${pfad} (Kopf, JSON-LD)`, `${kopf.replace(ld, '')}\n${jsonLd}`, 'kopf');

        const body = html.match(/<body\b[^>]*>([\s\S]*)<\/body>/)?.[1];
        expect(body, `${pfad}: <body>`).toBeTruthy();
        unveraendert(`${pfad} (Attribute)`, attribute(body!), 'attribute');
        let text = body!;
        // the entries of the dropdowns inside a calculator (it holds no section of its own)
        text = text.replace(/<section\b[^>]*\sdata-rechner="[^"]*"[^>]*>[\s\S]*?<\/section>/g, (rechner) => {
          const optionen = rechner.match(/<option\b[^>]*>[\s\S]*?<\/option>/g) ?? [];
          gesehen.optionen += optionen.length;
          optionenJeSeite.set(pfad, [
            ...(optionenJeSeite.get(pfad) ?? []),
            ...optionen.map((o) => o.replace(/<[^>]*>/g, '').trim()),
          ]);
          if (pfad !== s.rechner) optionenWoanders.add(pfad);
          return rechner.replace(/<option\b[^>]*>[\s\S]*?<\/option>/g, '|');
        });
        const sichtbar = sichtbarerText(text);
        for (const t of treffer(sichtbar, OFFEN)) fehler.push(`${pfad}: normales Leerzeichen in ${t}`);
        geschuetzt.set(pfad, treffer(sichtbar, GESCHUETZT).length);
        if (pfad === s.setfinder) {
          const vorlagen = [...text.matchAll(/<template\b[^>]*>([\s\S]*?)<\/template>/g)].map((m) => m[1]).join('|');
          gesehen.vorlagen += treffer(sichtbarerText(vorlagen), GESCHUETZT).length;
        }

        if (s.artikel.test(pfad)) {
          artikel += 1;
          const md = kopf.match(/<link rel="alternate" type="text\/markdown" href="([^"]+)"/)?.[1];
          expect(md, `${pfad}: Markdown-Fassung im Kopf`).toBeTruthy();
          markdownPfade.add(ohneBasisPfad(md!, baseURL!));
        }
      }

      for (const md of markdownPfade) unveraendert(md, await holen(request, md), 'markdown');
      if (sprache === 'de') unveraendert('llms.txt', await holen(request, 'llms.txt'), 'llms');

      // The scripts of the pages and every script they import (static and dynamic imports, followed to the end).
      const basis = baseURL!.replace(/\/?$/, '/');
      const offen = seiten.flatMap(({ pfad, html }) =>
        [...html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g)].map((m) => new URL(m[1], new URL(pfad, basis)).href),
      );
      const skripte = new Map<string, string>();
      for (let adresse = offen.pop(); adresse !== undefined; adresse = offen.pop()) {
        const pfad = ohneBasisPfad(adresse, baseURL!);
        if (skripte.has(pfad)) continue;
        const js = await holen(request, pfad);
        skripte.set(pfad, js);
        for (const m of js.matchAll(/\b(?:from|import)\s*\(?\s*["']([^"']+\.m?js)["']/g))
          offen.push(new URL(m[1], adresse).href);
      }

      expect(fehler).toEqual([]);
      const ohne = [...s.mitEinheit, ...pfade.filter((p) => s.produkte.test(p))].filter((p) => !geschuetzt.get(p));
      expect(ohne, 'Seiten ohne geschützte Einheit im sichtbaren Text').toEqual([]);
      expect(
        pfade.filter((p) => s.produkte.test(p)),
        'Produktseiten',
      ).not.toEqual([]);
      expect(artikel, 'Artikel').toBeGreaterThan(0);
      expect(markdownPfade.size, 'Markdown-Fassungen').toBe(artikel);
      expect(gesehen.vorlagen, 'geschützte Einheiten in den Vorlagen des Set-Finders').toBeGreaterThan(0);
      expect(gesehen.optionen, 'Einträge der Auswahl im Rechner (die Ausnahme)').toBeGreaterThan(0);
      // control: the cord calculator in its article is excepted too, in each language (English since 28 December 2026),
      // with an entry where a normal space stands between a number and its unit
      expect([...optionenWoanders], 'Seiten mit Rechner außerhalb der Rechnerseite').toContain(s.schnur.pfad);
      const eintraege = optionenJeSeite.get(s.schnur.pfad) ?? [];
      expect(eintraege, `${s.schnur.pfad}: Einträge der Auswahl`).toContain(s.schnur.eintrag);
      expect(
        treffer(mitNb(s.schnur.eintrag), OFFEN),
        `${s.schnur.eintrag}: Zahl und Einheit mit normalem Leerzeichen`,
      ).not.toEqual([]);
      expect(gesehen.kopf, 'Einheiten nach normalem Leerzeichen im Kopf').toBeGreaterThan(0);
      expect(gesehen.attribute, 'Einheiten nach normalem Leerzeichen in Attributen').toBeGreaterThan(0);
      expect(gesehen.markdown, 'Einheiten nach normalem Leerzeichen in den Markdown-Fassungen').toBeGreaterThan(0);
      if (sprache === 'de') expect(gesehen.llms, 'Einheiten nach normalem Leerzeichen in llms.txt').toBeGreaterThan(0);

      expect(
        [...skripte].filter(([, js]) => LOOKBEHIND.test(js)).map(([pfad]) => pfad),
        'Skripte mit Lookbehind',
      ).toEqual([]);
      expect(
        [...skripte.keys()].filter((p) => /^_astro\/[^/]+\.js$/.test(p)).length,
        'Skripte unter _astro/',
      ).toBeGreaterThan(0);
      expect(
        [...skripte].filter(([, js]) => js.includes('inches|inch|Zoll')).length,
        'das Modul mit der Liste der Einheiten unter den Skripten',
      ).toBe(1);
    },
  );
}
