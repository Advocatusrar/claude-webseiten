// The striker article (blog/striker-worauf-achten.md) and its translation (blog-en/buying-a-striker.md) in the structure
// the operator approved on 2 January 2027 (.claude/rules/artikel.md, „Aufbau des Striker-Artikels“; his list of sentence
// changes, no. 3 left out), on the Markdown sources (sammlungen.ts) and the article page rendered in the Astro container:
// (1) the ## headings exactly, in this order: the choice, the measurements, good and bad, the three best, striker and
//     rod, how to hold it (new), beginners; no FAQ and no other heading.
// (2) The section on the measurements: its answer first („Sieben von elf Strikern …“ / "Seven of the eleven strikers …"),
//     then each chart with its text, edges first (the chart of the edges, „Viele Kanten heißt nicht lange Kanten.“, the
//     practical test), then the handle (its chart, „Der nutzbare Griff reicht von 3,0 cm bis 9,0 cm.“), then the two
//     folded blocks; both charts stand once in the file and outside every folded block, their alt texts point to the
//     folded table.
// (3) The folded blocks: exactly two in the article, both at the end of that section, <details class="aufklapp"> with the
//     summaries „Alle elf Striker als Tabelle“ and „So habe ich den Griff gemessen“ / "All eleven strikers as a table"
//     and "How I measured the handle", each wrapping its text in <div class="aufklapp-inhalt">; the first holds the
//     title of the table and the table of the eleven strikers and nothing else, the second the way of measuring and no
//     table or image; no table line of the article outside the first, the way of measuring once in the file.
// (4) No FAQ (the question on left-handers is answered under the choice and the measurements): none in the front
//     matter; the page has no section.faq, no heading „Häufige Fragen“ / "Frequently asked questions" and no FAQPage in
//     its JSON-LD, the Markdown version no FAQ heading. Control: with one question added to the same data, all three
//     appear.
// (5) The new section „Wie hältst du den Striker richtig?“ / "How do you hold the striker correctly?": the two angles as
//     the two points of a list, the flat striker with a pronounced burr between 20° and 30°, the striker with a 90° edge
//     between 60° and 70° (the operator's angles of 1 January 2027), the technique of the operator's decision of
//     23 December 2026 word for word (children and beginners pull the rod back, the experienced push the striker away
//     from the body), and the two links into the article on using a rod of the language, to the H3 „Welcher Winkel passt
//     zu deinem Striker?“ and to the numbered steps, each anchor a heading of that article. The sentence around the
//     first link is one the operator has still to decide on (photos of the angle in this section): only the link is
//     checked, not its sentence, and photos would not break this check.
// (6) The old names of the rod (no. 4, 5, 8, 17, 33 of the list: „Ferrocerium-Stab“, „Mischmetallstab“, „Feuerstab“,
//     "ferrocerium rod", "mischmetal rod") and every other name of the chart of the names that means the same
//     (namen-grafik.ts, and „Ferro-Stab“) stand nowhere in the article of either language, body and front matter but the
//     sources, as the start of a word in any case and ending. Control: the patterns catch the old wording.
// Left to other tests: the table against the product data (striker-tabelle.test.ts), the charts against the table
// (diagramm-tabelle.test.ts), the sentence on children (striker-kinder.test.ts), the title and the links that name it
// (linktitel.test.ts), the photo and its caption (tests/e2e/bilder.spec.ts), the table in its block on wide screens
// (tests/e2e/tabellen-breite.spec.ts).
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { createComponent, markHTMLString, render as vorlage } from 'astro/runtime/server/index.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Artikel, ArtikelEn } from '../../src/lib/blog';
import { artikelAlsMarkdown } from '../../src/lib/markdown';
import { veroeffentlichte } from '../e2e/artikelquellen';
import { abschnitte, anker } from './abschnitte';
import { EIGENE_NAMEN } from './namen-grafik';
import { sammlungAusDateien } from './sammlungen';

type Sprache = 'de' | 'en';
const SITE_URL = 'https://www.example.org';

interface Fassung {
  sammlung: 'blog' | 'blog-en';
  id: string;
  h2: string[];
  /** The section on the measurements: its first line, the starts of the texts of the charts, the two charts. */
  messungen: { erste: string; nachKanten: string; praxistest: string; nachGriff: string; diagramme: [string, string] };
  /** The words of the alt texts for the folded table. */
  altTabelle: string;
  /** The summaries of the two folded blocks, the start of the title of the table, the start of the way of measuring. */
  klappen: [string, string];
  tabellentitel: string;
  messweise: string;
  faq: string;
  /** The new section: its H2, the two points on the angle, the technique, the two links into the article on using a rod. */
  halten: {
    h2: string;
    punkte: [string, string];
    technik: string;
    ziel: string;
    links: [text: string, anker: string][];
  };
  /** The old names and the other names of the chart of the names; a sample of each in the old wording (control). */
  alteNamen: string[];
  alteStellen: string[];
}

const FASSUNGEN: Record<Sprache, Fassung> = {
  de: {
    sammlung: 'blog',
    id: 'striker-worauf-achten',
    h2: [
      'Worauf solltest du bei der Auswahl deines Strikers achten?',
      'Was zeigen meine Messungen an elf Strikern?',
      'Was unterscheidet einen guten Striker von einem schlechten?',
      'Meine drei besten Striker im Vergleich mit einem günstigen Multitool-Striker',
      'Passt jeder Striker zu jedem Stab?',
      'Wie hältst du den Striker richtig?',
      'Brauchen Anfänger einen anderen Striker als Geübte?',
    ],
    messungen: {
      erste: 'Sieben von elf Strikern haben zwei oder vier scharfe Kanten, vier haben nur eine.',
      nachKanten: 'Viele Kanten heißt nicht lange Kanten.',
      praxistest: 'Meinen Praxistest mit Kindern von 5 bis 10 Jahren',
      nachGriff: 'Der nutzbare Griff reicht von 3,0 cm bis 9,0 cm.',
      diagramme: ['striker-kanten.svg', 'striker-griff.svg'],
    },
    altTabelle: 'aufklappbaren Tabelle',
    klappen: ['Alle elf Striker als Tabelle', 'So habe ich den Griff gemessen'],
    tabellentitel: 'Tabelle: Kanten und Griff an elf Strikern',
    messweise: 'Alle Griffmaße habe ich mit dem Maßstab gemessen.',
    faq: 'Häufige Fragen',
    halten: {
      h2: 'Wie hältst du den Striker richtig?',
      punkte: [
        '- Flacher Striker mit ausgeprägtem Grat: zwischen 20° und 30°',
        '- Striker mit 90°-Kante: zwischen 60° und 70°',
      ],
      technik:
        'Kinder und Anfänger halten den Striker ruhig und ziehen den Stab zurück, Geübte schieben den Striker am Stab entlang, vom Körper weg.',
      ziel: 'feuerstahl-benutzen',
      links: [
        ['Welcher Winkel passt zu deinem Striker?', 'welcher-winkel-passt-zu-deinem-striker'],
        ['Anleitung Schritt für Schritt', 'feuerstahl-benutzen-schritt-für-schritt'],
      ],
    },
    alteNamen: [...EIGENE_NAMEN.namen.slice(1).map((n) => n[0]), 'Ferro-Stab', 'Ferrocerium-Stab', 'Mischmetall-Stab'],
    alteStellen: [
      'der Striker oder der Ferrocerium-Stab?',
      'spielt die Wahl des Mischmetallstabs',
      'härter sein als der Mischmetallstab.',
      'Zusätzlich habe ich den Feuerstab in meine Hand gelegt',
      'die Länge des Feuerstabes',
    ],
  },
  en: {
    sammlung: 'blog-en',
    id: 'buying-a-striker',
    h2: [
      'What should you look for when choosing your striker?',
      'What do my measurements of eleven strikers show?',
      'What distinguishes a good striker from a bad one?',
      'My three best strikers compared with a cheap multi-tool striker',
      'Does every striker suit every rod?',
      'How do you hold the striker correctly?',
      'Do beginners need a different striker from experienced users?',
    ],
    messungen: {
      erste: 'Seven of the eleven strikers have two or four sharp edges, four have only one.',
      nachKanten: 'Many edges does not mean long edges.',
      praxistest: 'I deliberately designed my practical test with children aged 5 to 10',
      nachGriff: 'The usable handle ranges from 3.0 cm to 9.0 cm.',
      diagramme: ['striker-kanten-en.svg', 'striker-griff-en.svg'],
    },
    altTabelle: 'expandable table',
    klappen: ['All eleven strikers as a table', 'How I measured the handle'],
    tabellentitel: 'Table: Edges and handle on eleven strikers',
    messweise: 'I measured all handle dimensions with the ruler.',
    faq: 'Frequently asked questions',
    halten: {
      h2: 'How do you hold the striker correctly?',
      punkte: [
        '- Flat striker with a pronounced burr: between 20° and 30°',
        '- Striker with a 90° edge: between 60° and 70°',
      ],
      technik:
        'Children and beginners hold the striker still and pull the rod back; experienced users push the striker along the rod, away from their body.',
      ziel: 'how-to-use-a-ferro-rod',
      links: [
        ['Which angle suits your striker?', 'which-angle-suits-your-striker'],
        ['step-by-step instructions', 'how-to-use-a-ferro-rod-step-by-step'],
      ],
    },
    alteNamen: EIGENE_NAMEN.namen.slice(1).map((n) => n[1]),
    alteStellen: [
      'the striker or the [ferrocerium rod](../buying-a-ferro-rod/)?',
      'the choice of mischmetal rod usually plays a smaller role',
      'its material must be harder than the mischmetal rod.',
      'A longer handle also helps you to put more force onto the ferrocerium rod.',
    ],
  },
};

const eintrag = (f: Fassung) => {
  const e = sammlungAusDateien(f.sammlung).find((a) => a.id === f.id);
  if (!e) throw new Error(`${f.sammlung}/${f.id}: not in the collection`);
  return e;
};
/** The non-empty lines of a text, trimmed. */
const zeilen = (text: string) =>
  text
    .split(/\r?\n/)
    .map((z) => z.trim())
    .filter((z) => z !== '');
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The folded blocks of a text: where they start and end (line numbers of zeilen()), their summary and their lines. */
function klappen(z: string[]) {
  const bloecke: { von: number; bis: number; summary: string; innen: string[] }[] = [];
  z.forEach((zeile, i) => {
    if (!zeile.startsWith('<details')) return;
    const bis = z.indexOf('</details>', i);
    bloecke.push({ von: i, bis, summary: z[i + 1] ?? '', innen: z.slice(i + 2, bis < 0 ? undefined : bis) });
  });
  return bloecke;
}

describe.each(['de', 'en'] as const)('the striker article (%s) in the structure of 2 January 2027', (sprache) => {
  const f = FASSUNGEN[sprache];
  const a = eintrag(f);
  const body = a.body ?? '';
  const teile = abschnitte(body);
  const alle = zeilen(body);

  it('(1) the ## headings exactly, in this order, no FAQ among them', () => {
    expect(teile.map((t) => t.titel)).toEqual(f.h2);
    expect(
      alle.filter((z) => /^#{2,6}\s/.test(z) && z.includes(f.faq)),
      'an FAQ heading in the text',
    ).toEqual([]);
  });

  it('(2) the measurements: the answer first, each chart with its text (edges, then handle), then the two folded blocks; the charts outside of them', () => {
    const m = f.messungen;
    const z = zeilen(teiler(teile, f.h2[1]));
    const bild = (datei: string) =>
      z.findIndex((x) => x.startsWith('![') && x.endsWith(`../../assets/bilder/${datei})`));
    const beginnt = (anfang: string) => z.findIndex((x) => x.startsWith(anfang));
    const reihe = {
      antwort: z.indexOf(m.erste),
      kanten: bild(m.diagramme[0]),
      nachKanten: beginnt(m.nachKanten),
      praxistest: beginnt(m.praxistest),
      griff: bild(m.diagramme[1]),
      nachGriff: beginnt(m.nachGriff),
      klappe: beginnt('<details'),
    };
    expect(reihe.antwort, 'the answer, the first line of the section').toBe(0);
    const stellen = Object.values(reihe);
    expect(
      stellen.every((s) => s >= 0),
      `all found: ${JSON.stringify(reihe)}`,
    ).toBe(true);
    expect(
      [...stellen].sort((x, y) => x - y),
      `in this order: ${JSON.stringify(reihe)}`,
    ).toEqual(stellen);
    expect(reihe.kanten + 1, 'its text right after the chart of the edges').toBe(reihe.nachKanten);
    expect(reihe.griff + 1, 'its text right after the chart of the handle').toBe(reihe.nachGriff);
    expect(reihe.nachGriff + 1, 'the folded blocks right after the text of the chart of the handle').toBe(reihe.klappe);
    // each chart once in the file, outside every folded block, its alt text pointing to the folded table
    const bloecke = klappen(alle);
    for (const datei of m.diagramme) {
      const mit = alle.map((x, i) => [x, i] as const).filter(([x]) => x.includes(`/${datei})`));
      expect(mit, `${datei} once in the text`).toHaveLength(1);
      const [zeile, i] = mit[0];
      expect(
        bloecke.filter((b) => i > b.von && i < b.bis),
        `${datei} in a folded block`,
      ).toEqual([]);
      expect(/^!\[([^\]]*)\]/.exec(zeile)?.[1], `alt text of ${datei}`).toContain(f.altTabelle);
    }
  });

  it('(3) two folded blocks at the end of the measurements: the table of the eleven strikers with its title, then the way of measuring; no table outside the first', () => {
    const bloecke = klappen(alle);
    expect(
      bloecke.map((b) => b.summary),
      'the folded blocks of the article, by their summary',
    ).toEqual(f.klappen.map((s) => `<summary>${s}</summary>`));
    for (const b of bloecke) {
      expect(alle[b.von], 'the block').toBe('<details class="aufklapp">');
      expect(b.bis, 'closed').toBeGreaterThan(b.von);
      expect([b.innen[0], b.innen.at(-1)], `${b.summary}: its text in .aufklapp-inhalt`).toEqual([
        '<div class="aufklapp-inhalt">',
        '</div>',
      ]);
    }
    // both in the section on the measurements, the second right after the first and last in it
    const messungen = zeilen(teiler(teile, f.h2[1]));
    const [tabelle, messweise] = bloecke;
    const inMessungen = (b: (typeof bloecke)[number]) => alle.slice(b.von, b.bis + 1).join('\n');
    expect(messungen.join('\n'), 'the two blocks, the end of the section on the measurements').toMatch(
      new RegExp(`${esc(inMessungen(tabelle))}\\n${esc(inMessungen(messweise))}$`),
    );
    // the first: the title of the table and the table, nothing else
    const [titel, ...tabellenzeilen] = tabelle.innen.slice(1, -1);
    expect(titel.startsWith(`${f.tabellentitel}, `), `title of the table: „${titel}“`).toBe(true);
    expect(
      tabellenzeilen.filter((z) => !z.startsWith('|')),
      'nothing but the table after its title',
    ).toEqual([]);
    expect(tabellenzeilen.length, 'head, divider and eleven rows').toBe(13);
    // no table line of the article outside it
    expect(
      alle.filter((z, i) => z.startsWith('|') && !(i > tabelle.von && i < tabelle.bis)),
      'table lines outside the block of the table',
    ).toEqual([]);
    // the second: the way of measuring, no table or image; the way of measuring once in the file
    const text = messweise.innen.slice(1, -1);
    expect(text[0]?.startsWith(f.messweise), `the way of measuring: „${text[0]}“`).toBe(true);
    expect(
      text.filter((z) => z.startsWith('|') || z.includes('![')),
      'table or image in the way of measuring',
    ).toEqual([]);
    expect(body.split(f.messweise).length - 1, 'the way of measuring once in the file').toBe(1);
  });

  it('(5) „Wie hältst du den Striker richtig?“: the two angles as a list, the technique, the links to the angle and to the steps in the article on using a rod', () => {
    const h = f.halten;
    const text = teiler(teile, h.h2);
    expect(
      zeilen(text).filter((z) => /^(?:[-*+]|\d+[.)])\s/.test(z)),
      'the two angles, the only list of the section',
    ).toEqual(h.punkte);
    expect(
      zeilen(text).filter((z) => z.includes(h.technik)),
      'the technique, in a paragraph',
    ).toHaveLength(1);
    const ziel = sammlungAusDateien(f.sammlung).find((x) => x.id === h.ziel);
    expect(ziel && ziel.data.draft !== true, `${h.ziel} published`).toBe(true);
    const koepfe = [...(ziel!.body ?? '').matchAll(/^#{2,6}[ \t]+(.+?)[ \t]*$/gm)].map((m) => anker(m[1]));
    for (const [linktext, zielAnker] of h.links) {
      expect(text, `the link „${linktext}“`).toContain(`[${linktext}](../${h.ziel}/#${zielAnker})`);
      expect(koepfe, `#${zielAnker}: a heading of ${h.ziel}`).toContain(zielAnker);
    }
  });

  it('(6) no old name of the rod and no other name of the chart of the names, in the text or the front matter but the sources (control: the patterns catch the old wording)', () => {
    const muster = f.alteNamen.map(
      (n) =>
        new RegExp(
          `(?<![\\p{L}\\p{N}])${esc(n)
            .replace(/st[aä]b/giu, 'st[aä]b')
            .replace(/[ -]/g, '[\\s-]?')}`,
          'iu',
        ),
    );
    for (const stelle of f.alteStellen)
      expect(
        muster.some((m) => m.test(stelle)),
        `control: „${stelle}“ caught`,
      ).toBe(true);
    const daten = { ...(a.data as unknown as Record<string, unknown>), quellen: undefined };
    const texte = [
      body,
      ...Object.values(daten).flatMap(function strings(w: unknown): string[] {
        if (typeof w === 'string') return [w];
        if (Array.isArray(w)) return w.flatMap(strings);
        if (w && typeof w === 'object' && !(w instanceof Date)) return Object.values(w).flatMap(strings);
        return [];
      }),
    ];
    expect(texte.length, 'texts read (control)').toBeGreaterThan(3);
    const funde = texte.flatMap((t) => muster.flatMap((m) => (m.exec(t) ? [`${m.source}: „${m.exec(t)![0]}…“`] : [])));
    expect(funde).toEqual([]);
  });
});

/** The text of the ## section with this heading (exactly one). */
function teiler(teile: ReturnType<typeof abschnitte>, titel: string): string {
  const mit = teile.filter((t) => t.titel === titel);
  expect(mit, `the section „${titel}“`).toHaveLength(1);
  return mit[0].text;
}

// --- (4) No FAQ --------------------------------------------------------------------------------------------------------

afterEach(() => {
  vi.doUnmock('astro:content');
  vi.resetModules();
});

/** The article page of the language for the entry, the Markdown text a paragraph (its FAQ comes from the data). */
async function seite(e: Artikel | ArtikelEn, sprache: Sprache): Promise<string> {
  const Inhalt = createComponent(() => vorlage`${markHTMLString('<p>Ein Absatz.</p>')}`);
  vi.resetModules();
  vi.doMock('astro:content', async (original) => ({
    ...(await original<typeof import('astro:content')>()),
    getCollection: async () => [],
    render: async () => ({ Content: Inhalt, headings: [], remarkPluginFrontmatter: {} }),
  }));
  const container = await AstroContainer.create({ astroConfig: { site: SITE_URL } });
  const { default: Artikelseite } =
    sprache === 'de'
      ? await import('../../src/pages/blog/[...slug].astro')
      : await import('../../src/pages/en/blog/[...slug].astro');
  return container.renderToString(Artikelseite, {
    props: { eintrag: e, verwandte: [], ...(sprache === 'de' ? { ids: [e.id] } : {}) },
    params: { slug: e.id },
    request: new Request(`${SITE_URL}/${sprache === 'de' ? '' : 'en/'}blog/${e.id}/`),
  });
}

/** What the page and the Markdown version show of an FAQ. */
async function faqAuf(e: Artikel | ArtikelEn, sprache: Sprache) {
  const html = await seite(e, sprache);
  const typen = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(
    (m) => {
      const j = JSON.parse(m[1]) as unknown;
      return (Array.isArray(j) ? j : [j]).map((k) => (k as { '@type'?: string })['@type']);
    },
  );
  const md = artikelAlsMarkdown(
    e,
    veroeffentlichte(sprache).map((q) => q.id),
    {},
    sprache,
  );
  return {
    jsonLd: typen,
    abschnitt: /<section\b[^>]*class="faq"/.test(html),
    ueberschrift: html.includes(`>${FASSUNGEN[sprache].faq}</h2>`),
    markdown: md.split('\n').some((z) => z === `## ${FASSUNGEN[sprache].faq}`),
  };
}

describe.each(['de', 'en'] as const)('(4) the striker article (%s) has no FAQ', (sprache) => {
  const f = FASSUNGEN[sprache];

  it('none in the front matter; the page no FAQ section, heading or FAQPage, the Markdown version no FAQ heading; with one question added all of them appear (control)', async () => {
    const e = eintrag(f);
    expect(e.data.faq, 'faq of the article').toEqual([]);
    const ohne = await faqAuf(e, sprache);
    expect(ohne.jsonLd, 'JSON-LD of the page (control: the article itself)').toContain('BlogPosting');
    expect({ ...ohne, jsonLd: ohne.jsonLd.includes('FAQPage') }, 'FAQPage, section, heading, Markdown').toEqual({
      jsonLd: false,
      abschnitt: false,
      ueberschrift: false,
      markdown: false,
    });
    const mit = await faqAuf(
      { ...e, data: { ...e.data, faq: [{ frage: 'Eine Frage?', antwort: 'Eine Antwort.' }] } } as typeof e,
      sprache,
    );
    expect({ ...mit, jsonLd: mit.jsonLd.includes('FAQPage') }, 'with one question (control)').toEqual({
      jsonLd: true,
      abschnitt: true,
      ueberschrift: true,
      markdown: true,
    });
  });
});
