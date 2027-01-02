// The operator's graphics of 23 December 2026 against the product data (src/content/produkte), on the sources and
// rendered with the Astro container, no build.
// - „Wie lang ist der Griff?“ / "How long is the handle?" (src/assets/bilder/striker-griff-auswahl.svg and -en.svg): its
//   values stand fixed in the files. Each bar names one striker file (`name`, in English `name_en` where it has one),
//   its label is that striker's `nutzbarer_griff_cm` with one decimal in the language („3,0 cm“, "3.0 cm"), and its bar
//   is that long: every track is cut into equal segments, the footer says one segment is 1 cm, and the bar is the
//   value in segments long (starting with its track, as high as it, the label at the end of the track). Track and bar
//   of a row follow its name. The footer names the date of the handles (`messungen.stand.griffe` of those strikers,
//   „22.11.2026“, "22 November 2026") and no other date; the title is the one of docs/glossar.md.
// - The buying article (blog/feuerstahl-worauf-achten.md) and its English translation (buying-a-ferro-rod.md) are the
//   only articles with the chart, each with the file of its language (not the striker article): in the section „Was
//   brauchst du außer dem Stab?“ / "What do you need besides the rod?", in the list item of the striker. Its alt text
//   names the number of strikers and every striker with its value, in the order of the chart; the line below it says
//   „Eine Auswahl aus meinen Messungen. Alle elf Striker stehen als Diagramm und Tabelle im Striker-Artikel.“ (operator,
//   2 January 2027, since the table there is folded) with the number of striker files as a word and the link to the
//   section of the striker article with its chart of the handles and the folded table of every striker; the table in
//   the folded block below
//   names the same strikers with the same values, its title the number of strikers and the date of the handles as the
//   pages write dates. Both articles carry `messungen: true` (own measurements, no ignition tests).
// - „Wie viel Stab bleibt übrig?“ / "How much of the rod is left?" (StabUebrig.astro): the measured rod (Beast 8) with its
//   name, total length, handle, length for scraping, the share for scraping (rounded per cent) and the date of its
//   lengths, all from its data, with the unit kept on the line of its number; handle and scraping length add up to the
//   total (the drawing shows them as its two parts), and the dashed line of the drawing stands where the handle ends,
//   in proportion. With changed data the box follows them; without the rod or one of its values it is not there. On the
//   calculators pages it stands once, inside the lifetime calculator after its result and before „So rechnet der
//   Rechner“, so inputs and result stay where they were.
// The chart against the table of its article and the English chart against the German one: diagramm-tabelle.test.ts;
// the delivered pages (layout, axe, units): tests/e2e/seiten.spec.ts, einheiten.spec.ts, betreiber-bilder.spec.ts.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { absoluteUrl, url } from '../../src/lib/url';
import StabUebrig from '../../src/components/StabUebrig.astro';
import Rechner from '../../src/pages/rechner.astro';
import Calculators from '../../src/pages/en/calculators.astro';
import { quellartikel } from '../e2e/artikelquellen';
import { abschnitte, anker } from './abschnitte';
import type { Sprache } from '../e2e/hilfen';
import { entitaeten } from '../e2e/ich-form';
import { datumErwartet } from '../e2e/sprachen';
import { produkteAusDateien, type Produkt } from './produktquellen';

/** Products for getCollection('produkte'): those of the source files, or changed ones a test sets (reset after it). */
const PRODUKTE = vi.hoisted(() => ({ geaendert: undefined as unknown[] | undefined }));

/** getCollection() in vitest reads a stale or missing data store (sammlungen.ts): articles and products from files. */
vi.mock('astro:content', async (original) => {
  const { sammlungAusDateien } = await import('./sammlungen');
  const { produkteAusDateien } = await import('./produktquellen');
  return {
    ...(await original<typeof import('astro:content')>()),
    getCollection: async (name: string, filter?: (eintrag: unknown) => unknown) => {
      const eintraege: unknown[] =
        name === 'blog' || name === 'blog-en'
          ? sammlungAusDateien(name)
          : name === 'produkte'
            ? (PRODUKTE.geaendert ?? produkteAusDateien())
            : [];
      return eintraege.filter((e) => !filter || filter(e));
    },
  };
});

afterEach(() => {
  PRODUKTE.geaendert = undefined;
});

const SPRACHEN: Sprache[] = ['de', 'en'];
const PRODUKTORDNER = new URL('../../src/content/produkte/', import.meta.url);
const BILDER = new URL('../../src/assets/bilder/', import.meta.url);

interface Striker {
  datei: string;
  name: string;
  name_en?: string;
  messungen: { nutzbarer_griff_cm: number; stand?: { griffe?: string } };
}

/** Every striker file as it lies in src/content/produkte. */
const STRIKER: Striker[] = readdirSync(fileURLToPath(PRODUKTORDNER))
  .filter((f) => /^striker-.*\.json$/.test(f))
  .sort()
  .map(
    (datei) => ({ datei, ...(JSON.parse(readFileSync(new URL(datei, PRODUKTORDNER), 'utf8')) as object) }) as Striker,
  );

/** Number words as the texts write them, by value. */
const ZAHLWORT: Record<Sprache, string[]> = {
  de: ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'],
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'],
};

/** A length in cm as the chart and the table write it: one decimal at least, comma in German, point in English. */
const cm = (wert: number, sprache: Sprache) => {
  const zahl = Number.isInteger(wert * 10) ? wert.toFixed(1) : String(wert);
  return `${sprache === 'de' ? zahl.replace('.', ',') : zahl} cm`;
};

/** A German date with points, as the chart writes it: „22.11.2026“. */
const kurzesDatum = (iso: string) => iso.split('-').reverse().join('.');

/** Every date in a text, short German („22.11.2026“) or written out in either language. */
const DATUM = /\b\d{1,2}\.\d{1,2}\.\d{4}\b|\b\d{1,2}\.? [A-ZÄÖÜ][a-zäöü]+ \d{4}\b/g;

// --- The chart ---------------------------------------------------------------------------------------------------------

const DIAGRAMM: Record<Sprache, string> = { de: 'striker-griff-auswahl.svg', en: 'striker-griff-auswahl-en.svg' };
const TITEL: Record<Sprache, string> = { de: 'Wie lang ist der Griff?', en: 'How long is the handle?' };

type Kasten = { x: number; y: number; breite: number; hoehe: number };
type Zeile = { name: string; wert: string; nameY: number; wertX: number; spur?: Kasten; balken?: Kasten };

/** Visible text of an SVG element: tags removed, entities decoded, white space collapsed. */
const sichtbar = (roh: string) =>
  entitaeten(roh.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
const attr = (attribute: string, name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(attribute)?.[1];
const zahl = (attribute: string, name: string) => Number(attr(attribute, name));

/** The chart read in document order: each name starts a row, the label, track and bar after it belong to that row. */
function lesen(svg: string) {
  const zeilen: Zeile[] = [];
  const texte: Record<string, string[]> = {};
  for (const m of svg.matchAll(/<(text|rect)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/g)) {
    const [, element, a, inhalt = ''] = m;
    const klasse = attr(a, 'class') ?? '';
    if (element === 'text') {
      (texte[klasse] ??= []).push(sichtbar(inhalt));
      if (klasse === 'name') zeilen.push({ name: sichtbar(inhalt), wert: '', nameY: zahl(a, 'y'), wertX: NaN });
      else if (klasse === 'wert' && zeilen.length)
        Object.assign(zeilen.at(-1)!, { wert: sichtbar(inhalt), wertX: zahl(a, 'x') });
    } else if ((klasse === 'spur' || klasse === 'balken') && zeilen.length) {
      zeilen.at(-1)![klasse] = { x: zahl(a, 'x'), y: zahl(a, 'y'), breite: zahl(a, 'width'), hoehe: zahl(a, 'height') };
    }
  }
  /** The segment marks: x of every vertical stroke of path.teil, by its top y. */
  const marken = new Map<number, number[]>();
  const teil = /<path\b[^>]*\bclass="teil"[^>]*\bd="([^"]*)"/.exec(svg)?.[1] ?? '';
  for (const [, x, y] of teil.matchAll(/M\s*([\d.]+)[\s,]+([\d.]+)\s*v/g))
    marken.set(
      Number(y),
      [...(marken.get(Number(y)) ?? []), Number(x)].sort((p, q) => p - q),
    );
  const titel = sichtbar(/<title>([\s\S]*?)<\/title>/.exec(svg)?.[1] ?? '');
  return { zeilen, texte, marken, titel };
}

const diagramm = (sprache: Sprache) => lesen(readFileSync(new URL(DIAGRAMM[sprache], BILDER), 'utf8'));

/** The striker of a name in the chart of the language (English: `name_en` where the striker has one). */
const strikerNamens = (name: string, sprache: Sprache) =>
  STRIKER.filter((s) => (sprache === 'en' ? (s.name_en ?? s.name) : s.name) === name);

/** What differs between the chart of a language and the product data; empty if nothing. */
function diagrammFehler(d: ReturnType<typeof lesen>, sprache: Sprache): string[] {
  const fehler: string[] = [];
  if (d.zeilen.length === 0) return ['no bar (text.name) in the chart'];
  const namen = d.zeilen.map((z) => z.name);
  if (new Set(namen).size !== namen.length) fehler.push(`a striker twice: ${namen.join(', ')}`);
  const erste = d.zeilen[0].spur;
  for (const z of d.zeilen) {
    const treffer = strikerNamens(z.name, sprache);
    if (treffer.length !== 1) {
      fehler.push(`${z.name}: ${treffer.length} striker files of that name`);
      continue;
    }
    const wert = treffer[0].messungen.nutzbarer_griff_cm;
    if (z.wert !== cm(wert, sprache)) fehler.push(`${z.name}: label „${z.wert}“, data ${cm(wert, sprache)}`);
    const { spur, balken } = z;
    if (!spur || !balken) {
      fehler.push(`${z.name}: no track or no bar after the name`);
      continue;
    }
    if (erste && (spur.x !== erste.x || spur.breite !== erste.breite))
      fehler.push(`${z.name}: track ${spur.x}/${spur.breite}, the first ${erste.x}/${erste.breite}`);
    if (!(spur.y > z.nameY)) fehler.push(`${z.name}: track at y ${spur.y} not below its name (y ${z.nameY})`);
    if (balken.x !== spur.x || balken.y !== spur.y || balken.hoehe !== spur.hoehe)
      fehler.push(`${z.name}: bar ${JSON.stringify(balken)} not on its track ${JSON.stringify(spur)}`);
    if (Math.abs(z.wertX - (spur.x + spur.breite)) > 0.01)
      fehler.push(`${z.name}: label at x ${z.wertX}, the track ends at ${spur.x + spur.breite}`);
    // The segments of this track: equal, from its start to its end; one segment is 1 cm (footer).
    const marken = d.marken.get(spur.y) ?? [];
    const grenzen = [spur.x, ...marken, spur.x + spur.breite];
    const abschnitte = grenzen.slice(1).map((g, i) => g - grenzen[i]);
    const abschnitt = spur.breite / abschnitte.length;
    if (marken.length === 0 || abschnitte.some((a) => Math.abs(a - abschnitt) > 0.01))
      fehler.push(`${z.name}: segments ${abschnitte.map((a) => a.toFixed(2)).join(', ')} not equal`);
    if (Math.abs(balken.breite - wert * abschnitt) > 0.01)
      fehler.push(
        `${z.name}: bar ${balken.breite} long, ${wert} cm are ${(wert * abschnitt).toFixed(2)} (segment ${abschnitt.toFixed(2)})`,
      );
  }
  return fehler;
}

/** The date of the handles of the strikers in the chart: one for all of them. */
const griffDatum = (d: ReturnType<typeof lesen>, sprache: Sprache) => {
  const daten = [
    ...new Set(d.zeilen.flatMap((z) => strikerNamens(z.name, sprache).map((s) => s.messungen.stand?.griffe))),
  ];
  expect(daten, 'messungen.stand.griffe of the strikers in the chart').toHaveLength(1);
  expect(daten[0], 'messungen.stand.griffe').toMatch(/^\d{4}-\d{2}-\d{2}$/);
  return daten[0]!;
};

describe.each(SPRACHEN)('„Wie lang ist der Griff?“ (%s) against the product data', (sprache) => {
  const d = diagramm(sprache);

  it('every bar a striker file, its label that striker’s usable handle and its bar that long in 1-cm segments', () => {
    expect(d.zeilen.length, 'bars').toBeGreaterThan(0);
    expect(diagrammFehler(d, sprache)).toEqual([]);
  });

  it('the footer names the date of the handles and no other date; the title is that of the glossary', () => {
    const datum = griffDatum(d, sprache);
    const fuss = (d.texte.fuss ?? []).join(' ');
    const soll = sprache === 'de' ? kurzesDatum(datum) : datumErwartet(datum, 'en');
    expect(fuss.match(DATUM) ?? [], `dates in the footer „${fuss}“`).toEqual([soll]);
    expect(fuss, 'footer').toMatch(sprache === 'de' ? /Ein Abschnitt entspricht 1 cm\./ : /One segment = 1 cm\./);
    expect([d.titel, ...(d.texte.titel ?? [])]).toEqual([TITEL[sprache], TITEL[sprache]]);
  });
});

describe('the check of the chart against the data, with a changed chart', () => {
  const svg = readFileSync(new URL(DIAGRAMM.de, BILDER), 'utf8');
  const fehler = (geaendert: string) => {
    expect(geaendert, 'the change applies').not.toBe(svg);
    return diagrammFehler(lesen(geaendert), 'de').join('\n');
  };

  it.each([
    ['a label other than the data', svg.replace('>4,5 cm<', '>4,0 cm<'), /Wildo Fire-Flash Pro Large: label „4,0 cm“/],
    ['a bar too short', svg.replace('width="142.2"', 'width="126.4"'), /Wildo Fire-Flash Pro Large: bar 126.4 long/],
    ['a striker without data', svg.replace('>Sharpal 129N<', '>Sharpal 130N<'), /Sharpal 130N: 0 striker files/],
    [
      'a bar off its track',
      svg.replace(/(class="balken" x=")12(" y="267")/, '$114$2'),
      /Sharpal 129N: bar .* not on its track/,
    ],
    ['a missing segment mark', svg.replace('M106.8 179v11', ''), /Exotac polySTRIKER XL: segments .* not equal/],
  ])('fails for %s', (_, geaendert, muster) => {
    expect(fehler(geaendert)).toMatch(muster);
  });
});

// --- The buying article ------------------------------------------------------------------------------------------------

/** Every article of both languages, drafts included, that shows one of the two charts. */
const MIT_DIAGRAMM = SPRACHEN.flatMap((sprache) =>
  quellartikel(sprache)
    .map((a) => ({ ...a, text: readFileSync(a.url, 'utf8') }))
    .filter((a) => /striker-griff-auswahl/.test(a.text)),
);

const ARTIKEL: Record<
  Sprache,
  { datei: string; abschnitt: string; zeile: (anzahl: string) => string; striker: string; anker: string }
> = {
  de: {
    datei: 'feuerstahl-worauf-achten.md',
    abschnitt: '## Was brauchst du außer dem Stab?',
    striker: 'striker-worauf-achten',
    anker: 'was-zeigen-meine-messungen-an-elf-strikern',
    zeile: (anzahl) =>
      `Eine Auswahl aus meinen Messungen. Alle ${anzahl} Striker stehen als Diagramm und Tabelle im [Striker-Artikel](../striker-worauf-achten/#was-zeigen-meine-messungen-an-elf-strikern).`,
  },
  en: {
    datei: 'buying-a-ferro-rod.md',
    abschnitt: '## What do you need besides the rod?',
    striker: 'buying-a-striker',
    anker: 'what-do-my-measurements-of-eleven-strikers-show',
    zeile: (anzahl) =>
      `A selection from my measurements. All ${anzahl} strikers are shown as a chart and a table in the [striker article](../buying-a-striker/#what-do-my-measurements-of-eleven-strikers-show).`,
  },
};

/** The words of the alt text, the table title and the summary of the folded block, by language. */
const WORTE: Record<
  Sprache,
  { alt: (n: string) => string; titel: (n: string) => RegExp; summary: (n: string) => string }
> = {
  de: {
    alt: (n) => `Balkendiagramm: nutzbarer Striker-Griff ohne Schnur, eine Auswahl von ${n} Strikern.`,
    titel: (n) => new RegExp(`^Tabelle: Nutzbarer Griff an ${n} Strikern, eigene Messungen \\(Datenstand (.+)\\)$`),
    summary: (n) => `Die ${n} Werte als Tabelle`,
  },
  en: {
    alt: (n) => `Bar chart: usable striker handle without cord, a selection of ${n} strikers.`,
    titel: (n) => new RegExp(`^Table: Usable handle on ${n} strikers, my own measurements \\(data as of (.+)\\)$`),
    summary: (n) => `The ${n} values as a table`,
  },
};

describe('the chart in the articles', () => {
  it('stands only in the buying article and its English translation, each with the file of its language', () => {
    expect(
      MIT_DIAGRAMM.map(
        (a) => `${a.sprache}/${a.datei}: ${[...a.text.matchAll(/striker-griff-auswahl[\w-]*\.svg/g)].join(', ')}`,
      ),
    ).toEqual([`de/${ARTIKEL.de.datei}: ${DIAGRAMM.de}`, `en/${ARTIKEL.en.datei}: ${DIAGRAMM.en}`]);
    const en = MIT_DIAGRAMM.find((a) => a.sprache === 'en');
    expect(en?.daten.original, 'the English article translates the German one').toBe(
      ARTIKEL.de.datei.replace(/\.md$/, ''),
    );
  });
});

describe.each(SPRACHEN)('the buying article (%s): chart, line below and table', (sprache) => {
  const soll = ARTIKEL[sprache];
  const artikel = MIT_DIAGRAMM.find((a) => a.sprache === sprache && a.datei === soll.datei)!;
  const zeilen = (artikel?.text ?? '').split(/\r?\n/);
  const bild = zeilen.findIndex((z) => z.includes(DIAGRAMM[sprache]));
  const d = diagramm(sprache);
  const anzahl = ZAHLWORT[sprache][d.zeilen.length];

  it('in the section on what you need besides the rod, in the list item of the striker', () => {
    expect(artikel, soll.datei).toBeDefined();
    const abschnitt = zeilen.indexOf(soll.abschnitt);
    expect(abschnitt, soll.abschnitt).toBeGreaterThanOrEqual(0);
    const naechster = zeilen.findIndex((z, i) => i > abschnitt && z.startsWith('## '));
    expect(bild, 'the chart after the heading').toBeGreaterThan(abschnitt);
    expect(bild, 'the chart before the next H2').toBeLessThan(naechster < 0 ? zeilen.length : naechster);
    const punkt = zeilen.slice(0, bild).findLast((z) => /^- /.test(z));
    expect(punkt, 'the list item of the chart').toMatch(/^- \*\*Striker:\*\*/);
    expect(zeilen[bild], 'the chart indented into the list item').toMatch(/^ {2}!\[/);
  });

  it('the alt text names the number of strikers and each striker with its value, in the order of the chart', () => {
    const alt = /!\[([^\]]*)\]/.exec(zeilen[bild])?.[1] ?? '';
    const werte = d.zeilen.map((z) => `${z.name} ${z.wert}`).join(', ');
    expect(alt).toBe(`${WORTE[sprache].alt(anzahl)} ${werte}.`);
    // the values themselves against the data (the chart is checked above; here the alt text on its own)
    for (const z of d.zeilen)
      expect(alt, z.name).toContain(
        `${z.name} ${cm(strikerNamens(z.name, sprache)[0].messungen.nutzbarer_griff_cm, sprache)}`,
      );
  });

  it('the line below it names every striker file as a number word and links chart and table of the striker article', () => {
    const naechste = zeilen.slice(bild + 1).find((z) => z.trim() !== '');
    expect(naechste?.trim()).toBe(soll.zeile(ZAHLWORT[sprache][STRIKER.length]));
    // the link goes to the striker article of the language, to the H2 of the section with its chart of the handles and
    // the folded table of every striker
    const striker = quellartikel(sprache).find((a) => a.id === soll.striker);
    expect(striker && !striker.entwurf, `${soll.striker} published`).toBe(true);
    expect(soll.anker).toContain(sprache === 'de' ? 'elf-strikern' : 'eleven-strikers');
    const ziel = abschnitte(readFileSync(striker!.url, 'utf8')).filter((a) => anker(a.titel) === soll.anker);
    expect(ziel, `the section #${soll.anker}`).toHaveLength(1);
    expect(ziel[0].text, 'its chart of the handles').toContain(
      `../../assets/bilder/striker-griff${sprache === 'en' ? '-en' : ''}.svg)`,
    );
    const klappe = /<details class="aufklapp">([\s\S]*?)<\/details>/.exec(ziel[0].text)?.[1] ?? '';
    const reihen = klappe.split('\n').filter((z) => z.startsWith('|'));
    expect(reihen.length, 'its folded table: head, divider and one row per striker file').toBe(STRIKER.length + 2);
  });

  it('the table in the folded block below: the strikers and values of the data, its title with number and date of the handles', () => {
    const rest = zeilen.slice(bild + 1);
    const auf = rest.findIndex((z) => z.trim() === '<details class="aufklapp">');
    const zu = rest.findIndex((z) => z.trim() === '</details>');
    expect(auf, 'folded block after the chart').toBeGreaterThanOrEqual(0);
    expect(zu, 'end of the folded block').toBeGreaterThan(auf);
    const block = rest
      .slice(auf + 1, zu)
      .map((z) => z.trim())
      .filter(Boolean);
    expect(block[0], 'summary').toBe(`<summary>${WORTE[sprache].summary(anzahl)}</summary>`);
    const titel = WORTE[sprache].titel(anzahl).exec(block[1] ?? '');
    expect(titel, `table title „${block[1]}“`).not.toBeNull();
    expect(titel![1], 'date of the table').toBe(datumErwartet(griffDatum(d, sprache), sprache));
    const tabelle = block.slice(2).filter((z) => z.startsWith('|'));
    expect(tabelle.slice(0, 2), 'head of the table').toEqual([
      sprache === 'de' ? '| Striker | Nutzbarer Griff |' : '| Striker | Usable handle |',
      '| --- | --- |',
    ]);
    const reihen = tabelle.slice(2).map((z) =>
      z
        .replace(/^\||\|$/g, '')
        .split('|')
        .map((c) => c.trim()),
    );
    expect(reihen, 'rows: the strikers of the chart in its order').toEqual(d.zeilen.map((z) => [z.name, z.wert]));
    for (const [name, wert] of reihen)
      expect(wert, name).toBe(cm(strikerNamens(name, sprache)[0]?.messungen.nutzbarer_griff_cm ?? NaN, sprache));
  });

  it('is marked as an article with own measurements', () => {
    expect(artikel.daten.messungen === true || artikel.daten.testbasiert === true, 'messungen: true').toBe(true);
  });
});

// --- „Wie viel Stab bleibt übrig?“ ----------------------------------------------------------------------------------

const STAB = 'stab-forest-fundamentals-beast-8-zoll';
const ORIGIN = new URL(absoluteUrl('')).origin;
const SEITE: Record<Sprache, { pfad: string; seite: typeof Rechner }> = {
  de: { pfad: 'rechner/', seite: Rechner },
  en: { pfad: 'en/calculators/', seite: Calculators },
};
const STAB_WORTE: Record<
  Sprache,
  { titel: string; gesamt: string; griff: string; schaben: string; anteil: string; stand: string }
> = {
  de: {
    titel: 'Wie viel Stab bleibt übrig?',
    gesamt: 'insgesamt',
    griff: 'als Griff',
    schaben: 'zum Schaben',
    anteil: 'bleiben mir zum Schaben. Dein Griff kann abweichen.',
    stand: 'Eigene Messung, Stand',
  },
  en: {
    titel: 'How much of the rod is left?',
    gesamt: 'in total',
    griff: 'as a handle',
    schaben: 'for scraping',
    anteil: 'is left for me to scrape. Your grip may differ.',
    stand: 'My own measurement, data as of',
  },
};

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create({ astroConfig: { site: ORIGIN } });
});
const anfrage = (pfad: string) => ({ request: new Request(new URL(url(pfad), ORIGIN)) });

/** Text of a piece of HTML with its no-break spaces kept: tags a space, entities decoded, other white space collapsed. */
const textNbsp = (html: string) =>
  entitaeten(html.replace(/<[^>]*>/g, ' '))
    .replace(/[ \t\r\n]+/g, ' ')
    .replace(/ (?=[.,?:])/g, '')
    .trim();
/** The inner HTML of the first element of the class (not nested in itself). */
const element = (html: string, klasse: string, tag = '[a-z0-9]+') =>
  new RegExp(`<(${tag})\\b[^>]*\\bclass="${klasse}"[^>]*>([\\s\\S]*?)</\\1>`).exec(html)?.[2];

/** A length as the box writes it, read back: the number in the language and the unit after a no-break space. */
function laenge(text: string | undefined, sprache: Sprache): number {
  const m = /^(\d+(?:[.,]\d+)?)\u00a0cm\b/.exec(text ?? '');
  expect(m, `„${text}“: number, no-break space, cm`).not.toBeNull();
  expect(m![1], `„${m![1]}“: decimal ${sprache === 'de' ? 'comma' : 'point'}`).not.toContain(
    sprache === 'de' ? '.' : ',',
  );
  return Number(m![1].replace(',', '.'));
}

/** The box as rendered for a language, read: its texts and the x of the lines of its drawing. */
async function stabBox(sprache: Sprache) {
  const html = await container.renderToString(StabUebrig, { props: { sprache }, ...anfrage(SEITE[sprache].pfad) });
  const teil = (k: string, tag?: string) =>
    element(html, k, tag) === undefined ? undefined : textNbsp(element(html, k, tag)!);
  const pfad = (k: string) =>
    /\bd="([^"]*)"/.exec(new RegExp(`<path\\b[^>]*class="${k}"[^>]*>`).exec(html)?.[0] ?? '')?.[1];
  return {
    html,
    h3: /<h3 id="stab-uebrig">([\s\S]*?)<\/h3>/.exec(html)?.[1],
    name: teil('stab-name'),
    gesamt: teil('stab-gesamt'),
    griff: teil('stab-griff'),
    schaben: teil('stab-schaben'),
    prozent: teil('stab-prozent'),
    anteil: teil('stab-anteil'),
    stand: teil('stab-stand'),
    datetime: /<time datetime="([^"]*)"/.exec(html)?.[1],
    trenn: pfad('s-trenn'),
    griffLinie: pfad('s-griff'),
    schabenLinie: pfad('s-schaben'),
  };
}

/** The rod in the product data as getCollection gives it, and its values. */
const beast = (produkte: Produkt[]) => produkte.find((p) => p.id === STAB)!;

/** The checks of the box against the data of the rod; throws on the first that fails. */
async function pruefeStabBox(sprache: Sprache, produkt: Produkt) {
  const w = STAB_WORTE[sprache];
  const m = produkt.data.messungen!;
  const [gesamt, griff, schaben] = [m.gesamtlaenge_cm!, m.nutzbare_grifflaenge_cm!, m.nutzbare_stablaenge_cm!];
  const box = await stabBox(sprache);
  expect(box.h3, 'heading h3#stab-uebrig').toBe(w.titel);
  // the name with its unit kept on the line of its number („8\u00a0Zoll“), as every visible unit
  expect(box.name?.replace(/\u00a0/g, ' '), 'name of the rod').toBe(
    sprache === 'en' ? (produkt.data.name_en ?? produkt.data.name) : produkt.data.name,
  );
  expect(laenge(box.gesamt, sprache), 'total length').toBe(gesamt);
  expect(box.gesamt).toMatch(new RegExp(` ${w.gesamt}$`));
  expect(laenge(box.griff, sprache), 'handle').toBe(griff);
  expect(box.griff).toMatch(new RegExp(` ${w.griff}$`));
  expect(laenge(box.schaben, sprache), 'for scraping').toBe(schaben);
  expect(box.schaben).toMatch(new RegExp(` ${w.schaben}$`));
  expect(box.prozent, 'share for scraping').toBe(`${Math.round((100 * schaben) / gesamt)}\u00a0%`);
  expect(box.anteil).toBe(`${box.prozent} ${w.anteil}`);
  const stand = m.stand?.laengen;
  expect(stand, 'messungen.stand.laengen').toBeInstanceOf(Date);
  const iso = stand!.toISOString().slice(0, 10);
  expect(box.datetime, 'datetime of the date').toBe(iso);
  expect(box.stand).toBe(`${w.stand} ${datumErwartet(iso, sprache)}`);
  // The drawing: the rod from x 56 to 664, the dashed line where the handle ends, the two parts on either side of it.
  const trenn = Math.round(56 + (608 * griff) / gesamt);
  expect(box.trenn, 'dashed line').toBe(`M${trenn} 305V423`);
  expect(box.griffLinie, 'line of the handle').toMatch(new RegExp(`^M56 420H${trenn}(?![\\d.])`));
  expect(box.schabenLinie, 'line for scraping').toMatch(new RegExp(`^M${trenn} 420H664(?![\\d.])`));
}

describe.each(SPRACHEN)('„Wie viel Stab bleibt übrig?“ (%s) against the product data', (sprache) => {
  it('shows the measured rod with total, handle, scraping length, share and date as in its data', async () => {
    await pruefeStabBox(sprache, beast(produkteAusDateien()));
  });

  it('follows changed data of the rod', async () => {
    const produkte = produkteAusDateien();
    const m = beast(produkte).data.messungen!;
    Object.assign(m, { gesamtlaenge_cm: 21.4, nutzbare_grifflaenge_cm: 9.1, nutzbare_stablaenge_cm: 12.3 });
    m.stand = { ...m.stand, laengen: new Date('2027-01-05') };
    PRODUKTE.geaendert = produkte;
    await pruefeStabBox(sprache, beast(produkte));
    const box = await stabBox(sprache);
    // written out, as a control of the check above
    expect([box.gesamt, box.prozent, box.datetime]).toEqual([
      sprache === 'de' ? '21,4\u00a0cm insgesamt' : '21.4\u00a0cm in total',
      '57\u00a0%',
      '2027-01-05',
    ]);
  });

  it('is not there without the rod or without one of its values', async () => {
    for (const weg of ['stab', 'gesamtlaenge_cm', 'nutzbare_grifflaenge_cm', 'nutzbare_stablaenge_cm', 'laengen']) {
      const produkte = produkteAusDateien();
      const m = beast(produkte).data.messungen!;
      if (weg === 'laengen') m.stand = { ...m.stand, laengen: undefined };
      else if (weg !== 'stab') delete (m as Record<string, unknown>)[weg];
      PRODUKTE.geaendert = weg === 'stab' ? produkte.filter((p) => p.id !== STAB) : produkte;
      expect((await stabBox(sprache)).html.trim(), weg).toBe('');
    }
  });
});

describe('the measured rod of „Wie viel Stab bleibt übrig?“', () => {
  it('its handle and its length for scraping add up to its total length, as the drawing shows them', () => {
    const m = beast(produkteAusDateien()).data.messungen!;
    const [gesamt, griff, schaben] = [m.gesamtlaenge_cm!, m.nutzbare_grifflaenge_cm!, m.nutzbare_stablaenge_cm!];
    expect(Math.abs(griff + schaben - gesamt), `${griff} + ${schaben} against ${gesamt}`).toBeLessThanOrEqual(0.05);
  });
});

describe.each(SPRACHEN)('the calculators page (%s): „Wie viel Stab bleibt übrig?“ in its place', (sprache) => {
  it('once, in the lifetime calculator after its result and its note, before the folded blocks', async () => {
    const html = await container.renderToString(SEITE[sprache].seite, anfrage(SEITE[sprache].pfad));
    expect(html.match(/id="stab-uebrig"/g), 'id stab-uebrig on the page').toHaveLength(1);
    expect(html.match(/class="stab-uebrig"/g), 'boxes on the page').toHaveLength(1);
    const start = html.search(/<section\b[^>]*data-rechner="lebensdauer"/);
    const ende = html.indexOf('</section>', start);
    const box = html.indexOf('class="stab-uebrig"');
    expect(start, 'lifetime calculator').toBeGreaterThanOrEqual(0);
    expect(box, 'the box inside the lifetime calculator').toBeGreaterThan(start);
    expect(box, 'the box inside the lifetime calculator').toBeLessThan(ende);
    const vorher = html.slice(start, box);
    const nachher = html.slice(box, ende);
    for (const [was, muster] of [
      ['the choice of the rod', /<select\b[^>]*data-stab/],
      ['the inputs', /<input\b[^>]*type="range"/],
      ['the result tiles', /<dl class="kacheln/],
      ['the note on the estimate', /class="box box-hinweis klein" role="note"/],
    ] as const)
      expect(vorher, `${was} before the box`).toMatch(muster);
    expect(nachher, 'no input after the box').not.toMatch(/<input\b|<select\b|<dl class="kacheln/);
    expect(nachher.search(/<details class="aufklapp"/), 'a folded block after the box').toBeGreaterThan(0);
    expect(vorher, 'no folded block before the box').not.toMatch(/<details class="aufklapp"/);
  });
});
