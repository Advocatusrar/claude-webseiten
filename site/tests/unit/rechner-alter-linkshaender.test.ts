// The note for left-handed people in the age calculator (RechnerAlter.astro; with sprache="en", text in
// RechnerAlterEn.astro), English since 219533e. RechnerAlter picks the German article for left-handers (the newest
// published one with the topic striker, otherwise the newest) and the English calculator says, after "For left-handed
// people: The rod size guide values do not distinguish between handedness.":
// - with a published English counterpart of that article (src/lib/artikelpaare.ts): "What matters for the striker and
//   the handle is covered in the article ‘<English title>’.", the title a link to the English article page;
// - without one (no translation, or a draft): "The English article for left-handed people is not yet available.";
// - without a published German article for left-handers: "I have not yet published an article for left-handed people."
// In no case does the English note link a German page. The German calculator says, after "Für Linkshänder: Die
// Richtwerte zur Stabgröße unterscheiden nicht nach Händigkeit.", either "Worauf es bei Striker und Griff ankommt,
// steht im Artikel „<title>“." with the title a link, or "Einen Artikel für Linkshänder habe ich noch nicht
// veröffentlicht."
// Each note is compared whole, so the single space between its two sentences is checked as well (Astro drops the white
// space between a sentence at the end of a line and a following {...} expression unless the component writes {' '}).
// The real articles come from their source files (sammlungen.ts; vitest cannot read Astro's data store, see there), the
// three cases from synthetic collections, so each is checked whatever the real articles are. Pairs are read from the
// files (tests/e2e/artikelquellen.ts), not from artikelpaare.ts, which is under test here as well. The note's
// visibility (shown only for "Left") is checked in the browser (tests/e2e/rechner-zustaende.ts).
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import RechnerAlter from '../../src/components/RechnerAlter.astro';
import { collections } from '../../src/content.config';
import type { Artikel, ArtikelEn } from '../../src/lib/blog';
import type { Thema, Zielgruppe } from '../../src/lib/labels';
import { url } from '../../src/lib/url';
import { paareAusSammlungen, veroeffentlichte } from '../e2e/artikelquellen';
import { entitaeten } from '../e2e/ich-form';
import { tags } from '../e2e/sprachen';

/** Synthetic collections a test sets; null: the entries of the source files. Reset after each test. */
const sammlung = vi.hoisted(() => ({ blog: null as unknown[] | null, 'blog-en': null as unknown[] | null }));

vi.mock('astro:content', async (original) => {
  const echt = await original<typeof import('astro:content')>();
  return {
    ...echt,
    getCollection: async (name: string, filter?: (eintrag: Artikel | ArtikelEn) => unknown) => {
      if (name !== 'blog' && name !== 'blog-en') return echt.getCollection(name as never, filter as never);
      const eintraege = sammlung[name] as (Artikel | ArtikelEn)[] | null;
      if (eintraege === null) return (await import('./sammlungen')).getCollectionAusDateien(name, filter);
      return eintraege.filter((e) => !filter || filter(e));
    },
  };
});

afterEach(() => {
  sammlung.blog = null;
  sammlung['blog-en'] = null;
});

interface Daten {
  title: string;
  themen: Thema[];
  zielgruppen: Zielgruppe[];
  pubDate: string;
  draft?: boolean;
  original?: string;
}

/** An entry as getCollection gives it: the data through the schema of the collection. */
function eintrag<S extends 'blog' | 'blog-en'>(
  name: S,
  id: string,
  daten: Daten,
): S extends 'blog' ? Artikel : ArtikelEn {
  const schema = collections[name].schema as unknown as { parse: (wert: unknown) => unknown };
  return {
    id,
    collection: name,
    body: 'A paragraph.',
    filePath: `src/content/${name}/${id}.md`,
    data: schema.parse({
      description: 'A synthetic article for the test of the note for left-handed people, long enough for the schema.',
      stand: '2026-11-30',
      quellen: [{ titel: 'Source', url: 'https://www.example.org/source/', abgerufen: '2026-11-30' }],
      ...daten,
    }),
  } as unknown as S extends 'blog' ? Artikel : ArtikelEn;
}

/** The whole note: its first sentence, the same in every case, a single space, the second sentence of the case. */
const HINWEIS = {
  de: (satz: string) => `Für Linkshänder: Die Richtwerte zur Stabgröße unterscheiden nicht nach Händigkeit. ${satz}`,
  en: (satz: string) =>
    `For left-handed people: The rod size guide values do not distinguish between handedness. ${satz}`,
};
const MIT_LINK = (titel: string) => `What matters for the striker and the handle is covered in the article ‘${titel}’.`;
const NICHT_UEBERSETZT = 'The English article for left-handed people is not yet available.';
const KEIN_ARTIKEL = 'I have not yet published an article for left-handed people.';
const MIT_LINK_DE = (titel: string) => `Worauf es bei Striker und Griff ankommt, steht im Artikel „${titel}“.`;
const KEIN_ARTIKEL_DE = 'Einen Artikel für Linkshänder habe ich noch nicht veröffentlicht.';

/** The text of an HTML fragment: tags removed, character references decoded, white space collapsed. */
const text = (fragment: string) =>
  entitaeten(fragment.replace(/<[^>]+>/g, ''))
    .replace(/\s+/g, ' ')
    .trim();

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

/**
 * The calculator in one language: the text and links of its note for left-handed people, and the internal links of the
 * whole calculator (hrefs starting with "/"; the sources in the table link external pages).
 */
async function rendern(sprache: 'de' | 'en') {
  const html = await container.renderToString(RechnerAlter, { props: { sprache } });
  const hinweise = [...html.matchAll(/<p\b[^>]*\bdata-linkshaender-hinweis\b[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1]);
  expect(hinweise, `${sprache}: one note for left-handed people`).toHaveLength(1);
  return {
    hinweis: text(hinweise[0]),
    links: tags(hinweise[0], 'a').map((a) => a.href),
    intern: tags(html, 'a')
      .map((a) => a.href)
      .filter((href) => href.startsWith('/')),
  };
}

/** Renders the English calculator and checks that none of its internal links leads to a German page. */
async function englisch() {
  const en = await rendern('en');
  for (const href of en.intern)
    expect(href.startsWith(url('en/')), `internal link ${href} of the English calculator`).toBe(true);
  return en;
}

/** German articles for left-handers: one on strikers, one newer one without that topic; an article for others. */
const STRIKER_DE = eintrag('blog', 'striker-fuer-linke', {
  title: 'Striker für Linkshänder',
  themen: ['striker'],
  zielgruppen: ['linkshaender', 'outdoor'],
  pubDate: '2026-11-01',
});
const NEUER_DE = eintrag('blog', 'feuerstahl-fuer-linke', {
  title: 'Feuerstahl für Linkshänder',
  themen: ['feuerstahl'],
  zielgruppen: ['linkshaender'],
  pubDate: '2026-11-20',
});
const ANDERER_DE = eintrag('blog', 'feuerstahl-fuer-draussen', {
  title: 'Feuerstahl für draußen',
  themen: ['feuerstahl'],
  zielgruppen: ['outdoor'],
  pubDate: '2026-11-25',
});

/** English translation of a German entry under its own id and title. */
const uebersetzung = (de: Artikel, id: string, title: string, mehr: Partial<Daten> = {}) =>
  eintrag('blog-en', id, {
    title,
    themen: de.data.themen,
    zielgruppen: de.data.zielgruppen,
    pubDate: '2026-12-01',
    original: de.id,
    ...mehr,
  });
const STRIKER_EN = uebersetzung(STRIKER_DE, 'strikers-for-left-handers', 'Strikers & handles for left-handed people');
const NEUER_EN = uebersetzung(NEUER_DE, 'ferro-rods-for-left-handers', 'Ferro rods for left-handed people');
const ANDERER_EN = uebersetzung(ANDERER_DE, 'ferro-rods-outdoors', 'Ferro rods outdoors');

describe('note for left-handed people in the age calculator', () => {
  it('real articles: links the English counterpart of the article the German calculator links', async () => {
    const de = await rendern('de');
    expect(de.links, 'German calculator: one link to a German article').toHaveLength(1);
    const paar = paareAusSammlungen().find((p) => url(p.de) === de.links[0]);
    // since 219533e: striker-worauf-achten is translated as buying-a-striker
    expect(paar, `English counterpart of ${de.links[0]}`).toBeDefined();
    const titel = veroeffentlichte('en').find((a) => `en/blog/${a.id}/` === paar!.en)?.daten.title;
    expect(typeof titel, `title of ${paar!.en}`).toBe('string');
    const en = await englisch();
    expect(en.links).toEqual([url(paar!.en)]);
    expect(en.hinweis).toBe(HINWEIS.en(MIT_LINK(titel as string)));
  });

  it('with an English counterpart: links it, for the article the German calculator links (topic striker first)', async () => {
    // the newest German article for left-handers has no striker topic; English ids and titles differ from the German ones
    sammlung.blog = [NEUER_DE, STRIKER_DE, ANDERER_DE];
    sammlung['blog-en'] = [ANDERER_EN, NEUER_EN, STRIKER_EN];
    const de = await rendern('de');
    expect(de.links).toEqual([url('blog/striker-fuer-linke/')]);
    expect(de.hinweis).toBe(HINWEIS.de(MIT_LINK_DE('Striker für Linkshänder')));
    const en = await englisch();
    expect(en.links).toEqual([url('en/blog/strikers-for-left-handers/')]);
    expect(en.hinweis).toBe(HINWEIS.en(MIT_LINK('Strikers & handles for left-handed people')));
  });

  it('without an English counterpart (none, a draft, or only translations of other articles): "not yet available", no link', async () => {
    sammlung.blog = [STRIKER_DE, ANDERER_DE];
    const faelle: Record<string, ArtikelEn[]> = {
      'no English articles': [],
      'translation is a draft': [
        uebersetzung(STRIKER_DE, 'strikers-for-left-handers', 'Strikers for left-handed people', { draft: true }),
      ],
      'only another article translated': [ANDERER_EN],
    };
    for (const [fall, en] of Object.entries(faelle)) {
      sammlung['blog-en'] = en;
      const ergebnis = await englisch();
      expect(ergebnis.links, fall).toEqual([]);
      expect(ergebnis.hinweis, fall).toBe(HINWEIS.en(NICHT_UEBERSETZT));
    }
  });

  it('without a published German article for left-handed people (a draft only): "not yet published", no link', async () => {
    sammlung.blog = [{ ...STRIKER_DE, data: { ...STRIKER_DE.data, draft: true } }, ANDERER_DE];
    sammlung['blog-en'] = [ANDERER_EN];
    const de = await rendern('de');
    expect(de.links).toEqual([]);
    expect(de.hinweis).toBe(HINWEIS.de(KEIN_ARTIKEL_DE));
    const en = await englisch();
    expect(en.links).toEqual([]);
    expect(en.hinweis).toBe(HINWEIS.en(KEIN_ARTIKEL));
  });
});
